/** The cut list: which scene draws which frames. Frame numbers match the reference film's cuts at 30 fps. */
const LAST = 791;
/** Ties the drawing to the reference's cuts: [frame in the film, frame as drawn]. */
const RETIME: ReadonlyArray<readonly [number, number]> = [[0, 0], [14, 14], [21, 20], [27.9, 25.9], [28, 28], [35, 35], [154, 151], [244, 242.8], [245, 245.6], [291, 290], [298, 296.5], [301, 299.5], [310, 309], [363, 361], [370, 368], [382, 382], [400, 395], [409, 407], [423, 421], [436, 434], [464, 462], [476, 475], [510, 509], [515, 513], [523, 521], [560, 559], [573, 571], [586, 585], [600.9, 597.9], [601, 600], [614, 613], [627, 624], [644, 642], [740, 739], [791, 791]];
function retime(f: number): number {
  for (let i = 1; i < RETIME.length; i++) { const [x1, y1] = RETIME[i], [x0, y0] = RETIME[i - 1]; if (f <= x1) return Math.round((y0 + (y1 - y0) * (f - x0) / (x1 - x0)) * 1000) / 1000; }
  return f;
}
function draw(at: number): void {
  const frame = retime(at);
  const f = cl(frame, 0, LAST);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.shadowColor = 'transparent';
  if (f < 14) eyeShot(g, f);
  else if (f < 20) world(g, f, 0, 0.98 + (f - 14) * 0.012, 0);
  else if (f < 26) gallop(g, f);
  else if (f < 38) seoWord(f);
  else if (f < 60.5) button(f);
  else if (f < 82) squareToMark(f);
  else if (f < 114) command(f);
  else if (f < 185) (f > 143 && f < 158 ? motion(4, 0.7, (c, d) => pipeline(c, f + d)) : pipeline(g, f));
  else if (f < 240) error404(f);
  else if (f < 298) (f > 288 ? motion(6, 0.7, (c, d) => fixes(c, f + d)) : fixes(g, f));
  else if (f < 330) brokenFixed(f);
  else if (f < 352) auditReport(f);
  else if (f < 379.5) mosaic(f);
  else if (f < 407) globeRun(f);
  else if (f < 421) riderNeon(f);
  else if (f < 434) riderPixel(f);
  else if (f < 443) riderDots(f);
  else if (f < 463.5) riderColour(f);
  else if (f < 509.5) (f > 500 ? motion(6, 0.7, (c, d) => hundred(c, f + d)) : hundred(g, f));
  else if (f < 556) device(f);
  else if (f < 571) { if (f < 561) { device(f); const x = mix(-420, 2350, io(pr(f, 556, 561))); slant(g, x, -190, true, () => waterShot(g, f)); slantEdge(g, x, -190); } else waterShot(g, f); }
  else if (f < 598) (f < 585 ? motion(4, 0.6, (c, d) => wall(c, f + d)) : wall(g, f));
  else if (f < 645) soon(f);
  else if (f < 705) tagline(f);
  else if (f < 737) sparks(f);
  else logo(f);
  grain(f);
}
/** Fine moving grain keeps the dark gradients from banding. */
function grain(f: number): void {
  let n = layers.get('grain');
  if (!n) { const c = layer('grain', 256, 256), d = c.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = hash(i % 256, i >> 8, 77) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } c.putImageData(d, 0, 0); n = c.canvas; }
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.07; const ox = Math.floor(hash(f, 1) * 256), oy = Math.floor(hash(f, 2) * 256); g.translate(-ox, -oy); g.fillStyle = g.createPattern(n, 'repeat')!; g.fillRect(0, 0, W + 256, H + 256); g.restore();
}
async function ready(): Promise<void> {
  const files: Record<string, string> = { rider: 'rider.png', page: 'page.jpg', og: 'og.jpg', phone: 'phone.jpg', ipad: 'ipad.jpg', sketch: 'ipad-sketch.jpg', perf: 'perf.jpg', memory: 'memory.jpg', 'eng-box': 'eng-box.svg', 'eng-clock': 'eng-clock.svg', 'eng-stack': 'eng-stack.svg' };
  const jobs = Object.entries(files).map(async ([k, file]) => { const im = new Image(); im.src = 'assets/img/' + file; await im.decode(); IMG[k] = im; });
  ICONS = ICON_PATHS;
  await Promise.all([...jobs, ...[400, 500, 550, 600, 750].map((w) => document.fonts.load(font(100, w), 'Aa0'))]);
  initGL();
}
interface FilmWindow extends Window { __hf?: { buildReady?: Record<string, Promise<unknown>> }; __timelines?: Record<string, unknown>; __draw?: (f: number) => void; __ready?: Promise<void> }
const win = window as unknown as FilmWindow;
let live = false, want = 0;
const boot = ready().then(() => { live = true; draw(want); });
win.__ready = boot; win.__draw = (f) => { want = f; if (live) draw(f); };
win.__hf = win.__hf ?? {}; win.__hf.buildReady = { ...(win.__hf.buildReady ?? {}), film: boot };
window.addEventListener('hf-seek', (e) => {
  const d = (e as CustomEvent<{ time: number; waitUntil?: (p: Promise<unknown>) => void }>).detail; want = Math.round(d.time * FPS * 1000) / 1000;
  if (live) draw(want); else d.waitUntil?.(boot);
});
