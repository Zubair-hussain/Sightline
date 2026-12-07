const SKIN = ['#f1c9a5', '#e0a97d', '#c68a5b', '#8d5a3b', '#f6d6bd', '#a8714a'];
const HAIR = ['#2b2118', '#4a3322', '#8a5a2b', '#c9a15b', '#1b1b1d', '#6b3f2a'];
const SHIRT = ['#2997ff', '#30d158', '#ff9f0a', '#bf5af2', '#ff6961', '#5ac8fa', '#64d2ff', '#ffd60a'];

/** Illustrated, fictional portrait drawn from the comment number. No real person is depicted. */
export function Avatar({ seed, size = 40 }: { seed: number; size?: number }) {
  const skin = SKIN[seed % SKIN.length];
  const hair = HAIR[(seed * 3 + 1) % HAIR.length];
  const shirt = SHIRT[(seed * 5 + 2) % SHIRT.length];
  const style = seed % 4;
  const bg = ['#e8f1ff', '#e9f8ee', '#fff1dc', '#f3e9ff'][seed % 4];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Illustrated portrait" className="avatar">
      <rect width="64" height="64" fill={bg} />
      <path d={`M10 64c2-14 12-20 22-20s20 6 22 20z`} fill={shirt} />
      <rect x="28" y="36" width="8" height="10" rx="3" fill={skin} />
      {style === 1 && <path d="M16 34c-2-18 8-24 16-24s18 6 16 24c-2-6-4-8-4-8H20s-2 2-4 8z" fill={hair} />}
      {style === 2 && <path d="M18 30c0-14 7-20 14-20s14 6 14 20c0 4-2 6-2 6l-2-12H22l-2 12s-2-2-2-6z" fill={hair} />}
      <ellipse cx="32" cy="28" rx="11" ry="13" fill={skin} />
      {style === 0 && <path d="M20 26c0-10 6-15 12-15s12 5 12 15c-3-5-7-7-12-7s-9 2-12 7z" fill={hair} />}
      {style === 3 && <path d="M21 22c2-8 6-11 11-11s9 3 11 11c-4-3-7-4-11-4s-7 1-11 4z" fill={hair} />}
      <circle cx="27.500" cy="29" r="1.200" fill="#1d1d1f" /><circle cx="36.500" cy="29" r="1.200" fill="#1d1d1f" />
      <path d="M28.500 34c2 1.800 5 1.800 7 0" stroke="#1d1d1f" strokeWidth="1.200" fill="none" strokeLinecap="round" />
    </svg>
  );
}
