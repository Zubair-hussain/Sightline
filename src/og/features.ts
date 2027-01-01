/** Turns text into the numbers the model reads. Must stay identical to features() in og-model/training/train.py. */
const utf8 = new TextEncoder();

export function fnv(s: string): number {
  let x = 0x811c9dc5;
  for (const b of utf8.encode(s)) x = Math.imul(x ^ b, 0x01000193) >>> 0;
  return x >>> 0;
}

export function features(text: string): number[] {
  const words = (text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, 60);
  const out: number[] = [];
  words.forEach((w, i) => {
    out.push(fnv(`w:${w}`));
    if (i) out.push(fnv(`b:${words[i - 1]} ${w}`));
    const p = [...`<${w}>`];
    if (p.length > 5) for (let j = 0; j + 5 <= p.length; j++) out.push(fnv(`c:${p.slice(j, j + 5).join('')}`));
  });
  return out;
}
