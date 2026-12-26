import 'server-only';
import { Agent, fetch as undiciFetch } from 'undici';
import { publicLookup } from '@engine/public-guard';
import type { EngineFetch } from '@engine/util';

const agent = new Agent({ connect: { lookup: publicLookup } });

/** fetch() whose sockets refuse private addresses at the moment they connect, so a DNS answer cannot change in between. */
export const guardedFetch: EngineFetch = async (url, init) =>
  (await undiciFetch(url, { ...(init as Parameters<typeof undiciFetch>[1]), dispatcher: agent })) as unknown as Response;
