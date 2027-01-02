/** Everything the film says, and when. 30 frames a second, 120 beats a minute: one beat is 15 frames. */
const LENGTH = 840;
const CUE = { chart: 240, fix: 420, ways: 600, logo: 720 } as const;

/** [title, first frame, last frame]. The first is already on screen at frame 0: it is the thumbnail. */
const TITLES: [string, number, number][] = [
  ['What is your website hiding?', -30, 54],
  ['Ten audits, one address', 60, 232],
  ['Each one gets a score', 250, 412],
  ['See what to fix, and how', 430, 592],
  ['Use it where you work', 608, 708],
];

/**
 * Real Sightline audit of https://sightaud.com on 26 December 2026; the same scores as video-features/src/data.ts.
 * Listed in the order they arrive. 90 and up counts as healthy, the same line the report draws.
 */
interface Audit { name: string; icon: string; score: number }
const AUDITS: Audit[] = [
  { name: 'SEO', icon: 'search', score: 100 },
  { name: 'Links', icon: 'link', score: 82 },
  { name: 'Performance', icon: 'pulse', score: 96 },
  { name: 'Exposed secrets', icon: 'lock', score: 100 },
  { name: 'iPhone & iPad', icon: 'phone', score: 71 },
  { name: 'Memory leaks', icon: 'memory', score: 100 },
  { name: 'Cloudflare & DNS', icon: 'cloud', score: 77 },
  { name: 'Website health', icon: 'globe', score: 92 },
  { name: 'Code coverage', icon: 'code', score: 79 },
  { name: 'Cloudflare security', icon: 'shield', score: 62 },
];
const HEALTHY = 90;
const SITE = 'sightaud.com';
const SOURCE = 'Real audit of sightaud.com, 26 Dec 2026';

/** The order the rows light up in, and the frame each dot leaves its icon. */
const ORDER = [0, 4, 2, 8, 5, 1, 7, 3, 9, 6];
const LEAVE = (k: number) => 54 + k * 15;
const TRAVEL = 30;

/** A real finding from the "Cloudflare security" audit (check sec.security-txt), in the report's own terms. */
const FINDING: { label: string; text: string[]; at: number }[] = [
  { label: 'WHAT IS WRONG', text: ['No security.txt file'], at: 465 },
  { label: 'WHY IT MATTERS', text: ['People who find a vulnerability', 'do not know how to report it'], at: 495 },
  { label: 'HOW TO FIX IT', text: ['Publish security.txt with', 'a contact address'], at: 525 },
];

const WAYS: { name: string; sub: string[]; icon: string }[] = [
  { name: 'Browser', sub: ['Nothing to install'], icon: 'globe' },
  { name: 'Desktop app', sub: ['All 10 audits', 'Windows, Mac, Linux'], icon: 'monitor' },
  { name: 'AI apps', sub: ['Claude, Cursor, VS Code'], icon: 'terminal' },
];
const WAY_AT = [630, 645, 660];

/** Icon paths come from web/components/Visuals.tsx. */
const ICONS: Record<string, string> = {
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  pulse: 'M3 12h4l2-6 4 12 2-6h6',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
  memory: 'M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',
  phone: 'M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4',
  cloud: 'M7 18a5 5 0 01-.6-10A6 6 0 0118 9a4.5 4.5 0 01-.5 9z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4M12 15v2',
  monitor: 'M3 4h18v12H3zM8 20h8M12 16v4',
  terminal: 'M4 4h16v16H4zM8 9l3 3-3 3M13 15h3',
};
