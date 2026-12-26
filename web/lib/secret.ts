/** Compares secrets without revealing how much of a guess was right. Also runs in the edge runtime, which has no node:crypto. */
export function sameSecret(got: string | null, want: string | undefined): boolean {
  if (!got || !want || got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}
