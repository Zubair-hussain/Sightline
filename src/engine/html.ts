import * as vm from 'node:vm';
import * as cheerio from 'cheerio';
import type { CheerioAPI } from 'cheerio';

// A page can be written so that reading it takes minutes: thousands of nested
// tags, thousands of attributes on one tag, or one very long list. JavaScript
// runs one thing at a time, so a single page like that would stop the server
// for everybody. These limits end the work instead.

/** Browsers stop nesting at 512 levels, so no real page comes near this. */
const MAX_DEPTH = 1000;
/** Tags plus pieces of text. A long real article has a few thousand. */
const MAX_NODES = 150_000;
const PARSE_MS = 3000;

export class PageTooComplexError extends Error {
  constructor(why: string) {
    super(`This page is too complex to audit safely: ${why}.`);
    this.name = 'PageTooComplexError';
  }
}

const script = new vm.Script('work()');
const context = vm.createContext({ work: () => undefined }) as { work: () => void };

/**
 * Runs work that never waits, and stops it once `ms` has passed. A normal timer
 * cannot do this, because it only fires after the work is done. The vm timeout
 * is used for the clock alone. It is not a sandbox and `fn` is our own code.
 */
export function withinCpuLimit<T>(ms: number, fn: () => T): T {
  let result: { value: T } | undefined;
  context.work = () => { result = { value: fn() }; };
  try {
    script.runInContext(context as vm.Context, { timeout: ms });
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') throw new PageTooComplexError(`reading it took more than ${ms / 1000} seconds`);
    if (err instanceof RangeError && /call stack/i.test(err.message)) throw new PageTooComplexError('its tags are nested too deeply');
    throw err;
  }
  return result!.value;
}

type Tree = { children?: Tree[] };

/** Checks one level at a time, since a function that calls itself would overflow on a deep tree. */
function checkSize(root: Tree): void {
  let level: Tree[] = [root];
  let nodes = 0;
  for (let depth = 0; level.length; depth++) {
    if (depth > MAX_DEPTH) throw new PageTooComplexError('its tags are nested too deeply');
    const next: Tree[] = [];
    for (const node of level) if (node.children) for (const child of node.children) next.push(child);
    nodes += next.length;
    if (nodes > MAX_NODES) throw new PageTooComplexError(`it has more than ${MAX_NODES.toLocaleString('en-US')} elements`);
    level = next;
  }
}

/**
 * A copy of the page body, or of `root`, to cut pieces out of. It sits inside one extra element
 * because find() compares every direct child with every other one, which takes
 * minutes on a body with tens of thousands of them.
 */
export function copyOf($: CheerioAPI, root: ReturnType<CheerioAPI> = $('body')): ReturnType<CheerioAPI> {
  return $('<div></div>').append(root.clone()) as unknown as ReturnType<CheerioAPI>;
}

/** Parses HTML from a site we do not control. Throws PageTooComplexError when it would tie up the process. */
export function loadHtml(html: string): CheerioAPI {
  return withinCpuLimit(PARSE_MS, () => {
    const $ = cheerio.load(html);
    checkSize($.root()[0] as unknown as Tree);
    return $;
  });
}
