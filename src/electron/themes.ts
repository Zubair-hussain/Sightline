/** What the window itself needs from each theme: its system mode, the title bar colour and the colour shown while loading. */
export const WINDOW_THEMES: Record<Exclude<SL.Settings['theme'], 'system'>, { mode: 'light' | 'dark'; nav: string; canvas: string }> = {
  light: { mode: 'light', nav: '#000000', canvas: '#ffffff' },
  dark: { mode: 'dark', nav: '#000000', canvas: '#000000' },
  studio: { mode: 'dark', nav: '#141414', canvas: '#1e1e1e' },
  'studio-light': { mode: 'light', nav: '#2c2c2c', canvas: '#f8f8f8' },
  crimson: { mode: 'dark', nav: '#a3130c', canvas: '#110c0c' },
  analyst: { mode: 'light', nav: '#0f3fae', canvas: '#ffffff' },
  'analyst-night': { mode: 'dark', nav: '#0b2263', canvas: '#0a1122' },
  forest: { mode: 'dark', nav: '#123a26', canvas: '#0c1510' },
  sand: { mode: 'light', nav: '#4a2f1f', canvas: '#fffaf2' },
  violet: { mode: 'dark', nav: '#3a1d7a', canvas: '#110d1e' },
  slate: { mode: 'dark', nav: '#1b232d', canvas: '#0f141a' },
  contrast: { mode: 'dark', nav: '#000000', canvas: '#000000' },
};

/** Settings are read from a file, so an unknown or damaged value follows the system. Only the Mac has more than Light and Dark. */
export function windowTheme(setting: string, mac: boolean): { mode: 'system' | 'light' | 'dark'; nav: string; canvas: string } {
  return (mac || setting === 'light' || setting === 'dark') && Object.hasOwn(WINDOW_THEMES, setting)
    ? WINDOW_THEMES[setting as keyof typeof WINDOW_THEMES]
    : { mode: 'system', nav: '#000000', canvas: '#f5f5f7' };
}
