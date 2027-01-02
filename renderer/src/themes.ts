/* The app's themes (colours, in styles.css) and layouts (arrangement, in layouts.css), under the same ids.
   They are for the Mac: the Mac app, and the web app opened on a Mac. Elsewhere there is Automatic, Light and Dark. */

/** Is this a Mac? An iPad says it is one too, but a Mac has no touch screen. */
export const isMac = (userAgent: string, touchPoints: number): boolean => /Macintosh/.test(userAgent) && touchPoints < 2;
/** Linux computers; Android phones also say "Linux". */
export const isLinux = (userAgent: string): boolean => /Linux/.test(userAgent) && !/Android/.test(userAgent);

/** Themes with their own colours, and whether each is light or dark. */
export const LOOKS = {
  studio: 'dark',
  'studio-light': 'light',
  crimson: 'dark',
  analyst: 'light',
  'analyst-night': 'dark',
  forest: 'dark',
  sand: 'light',
  violet: 'dark',
  slate: 'dark',
  contrast: 'dark',
} as const satisfies Record<string, 'light' | 'dark'>;

const BASIC = ['system', 'light', 'dark'] as const;
export const themesFor = (mac: boolean): readonly SL.Settings['theme'][] => (mac ? [...BASIC, ...(Object.keys(LOOKS) as (keyof typeof LOOKS)[])] : BASIC);

/** What to put on the page for a setting: light or dark, and which look. Anything unknown, or not for this computer, follows the system. */
export function resolveTheme(setting: string | undefined, systemDark: boolean, mac: boolean): { theme: 'light' | 'dark'; look: string } {
  if (mac && setting && Object.hasOwn(LOOKS, setting)) return { theme: LOOKS[setting as keyof typeof LOOKS], look: setting };
  const theme = setting === 'light' || setting === 'dark' ? setting : systemDark ? 'dark' : 'light';
  return { theme, look: theme };
}

/** One shape of a layout's small drawing: x, y, width, height on an 80 by 50 page, and what it stands for. */
type Shape = [x: number, y: number, w: number, h: number, part: 'nav' | 'dark' | 'card' | 'line' | 'soft' | 'btn'];
const TOP: Shape = [0, 0, 80, 6, 'nav'];
const row = (y: number, h: number, n: number, x = 8, w = 64, gap = 2): Shape[] =>
  Array.from({ length: n }, (_, i) => [x + i * ((w + gap) / n), y, (w + gap) / n - gap, h, 'card'] as Shape);

/** Every layout and its drawing in Settings. */
export const LAYOUTS = {
  classic: [TOP, [24, 11, 32, 4, 'line'], [20, 18, 28, 5, 'card'], [50, 18, 10, 5, 'btn'], [0, 28, 80, 22, 'dark'], ...row(33, 11, 4)],
  sidebar: [[0, 0, 18, 50, 'nav'], [36, 8, 26, 4, 'line'], [30, 15, 26, 5, 'card'], [58, 15, 9, 5, 'btn'], ...row(26, 9, 3, 23, 52), ...row(37, 9, 3, 23, 52)],
  panel: [[62, 0, 18, 50, 'nav'], [18, 8, 26, 4, 'line'], [12, 15, 26, 5, 'card'], [40, 15, 9, 5, 'btn'], ...row(26, 9, 3, 5, 52), ...row(37, 9, 3, 5, 52)],
  dock: [[24, 6, 32, 4, 'line'], [20, 13, 28, 5, 'card'], [50, 13, 10, 5, 'btn'], ...row(23, 12, 4), [22, 40, 36, 7, 'nav']],
  floating: [[8, 3, 64, 6, 'nav'], [24, 14, 32, 4, 'line'], [20, 21, 28, 5, 'card'], [50, 21, 10, 5, 'btn'], ...row(32, 13, 4)],
  split: [TOP, [0, 6, 29, 44, 'dark'], [4, 18, 20, 4, 'soft'], [4, 25, 20, 4, 'card'], [4, 31, 10, 4, 'btn'], ...row(10, 10, 2, 33, 43), ...row(23, 10, 2, 33, 43), ...row(36, 10, 2, 33, 43)],
  cards: [TOP, [5, 9, 70, 17, 'card'], [24, 12, 32, 3, 'line'], [32, 18, 16, 4, 'btn'], [5, 28, 70, 10, 'card'], [5, 40, 70, 10, 'card']],
  bento: [TOP, [5, 9, 34, 17, 'card'], [41, 9, 16, 17, 'card'], [59, 9, 16, 17, 'dark'], [5, 28, 16, 18, 'dark'], [23, 28, 16, 18, 'card'], [41, 28, 34, 18, 'card']],
  compact: [TOP, [4, 9, 20, 3, 'line'], [4, 14, 40, 4, 'card'], [46, 14, 8, 4, 'btn'], ...row(21, 6, 6, 4, 72, 1.5), ...row(29, 6, 6, 4, 72, 1.5), ...row(37, 6, 6, 4, 72, 1.5)],
  wide: [TOP, [28, 10, 24, 3, 'line'], ...row(16, 7, 5, 2, 76), ...row(26, 5, 2, 2, 76), ...row(33, 5, 2, 2, 76), ...row(40, 5, 2, 2, 76)],
  focus: [TOP, [24, 13, 24, 4, 'line'], [24, 20, 32, 2, 'soft'], [24, 26, 22, 5, 'card'], [48, 26, 8, 5, 'btn'], ...row(37, 9, 2, 24, 32)],
  magazine: [TOP, [5, 11, 54, 6, 'line'], [5, 19, 40, 6, 'line'], [5, 30, 28, 2, 'soft'], [5, 37, 70, 1, 'line'], [5, 41, 32, 2, 'soft'], [43, 41, 32, 2, 'soft']],
  blueprint: [TOP, [5, 10, 26, 3, 'line'], [5, 17, 44, 6, 'card'], [51, 17, 10, 6, 'btn'], ...row(27, 9, 4, 5, 70, 0), ...row(36, 9, 4, 5, 70, 0)],
} as const satisfies Record<string, Shape[]>;

export type LayoutId = keyof typeof LAYOUTS;

export const resolveLayout = (setting: string | undefined, mac: boolean): LayoutId => (mac && setting && Object.hasOwn(LAYOUTS, setting) ? setting as LayoutId : 'classic');
