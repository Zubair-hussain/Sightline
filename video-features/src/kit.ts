/** Drawing kit for the Sightline features film: everything is a pure function of the frame number. */
const W = 1920, H = 1080, FPS = 30;
type Ctx = CanvasRenderingContext2D;
interface Rect { x: number; y: number; w: number; h: number }

const ACC = '#2997ff', NAVY = '#0b3a8f', DEEP = '#0a2463', PAPER = '#f5f6f8', WHITE = '#f5f5f7', GOOD = '#30d158', BAD = '#ff453a', NIGHT = '#04122e';
const cv = document.getElementById('film') as HTMLCanvasElement;
const g: Ctx = cv.getContext('2d', { alpha: false })!;

// ---------- maths ----------
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of frame f between frames a and b. */
const pr = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const outC = (t: number) => 1 - (1 - t) ** 3;
const outX = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const inC = (t: number) => t ** 3;
const io = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const back = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const hash = (i: number, j = 0, s = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

// ---------- offscreen layers ----------
const layers = new Map<string, HTMLCanvasElement>();
function layer(id: string, w = W, h = H, read = false): Ctx {
  let c = layers.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; layers.set(id, c); }
  const x = c.getContext('2d', { willReadFrequently: read })!;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.shadowBlur = 0;
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.clearRect(0, 0, c.width, c.height);
  return x;
}
/** Averages n sub-frames of a full-frame drawing, for real motion blur on fast camera moves. */
function motion(n: number, shutter: number, draw: (c: Ctx, df: number) => void): void {
  for (let k = 0; k < n; k++) {
    const l = layer('mb'); draw(l, (k / n) * shutter);
    g.save(); g.globalAlpha = 1 / (k + 1); g.drawImage(l.canvas, 0, 0); g.restore();
  }
}

// ---------- images ----------
const IMG: Record<string, HTMLImageElement> = {};
let ICONS: Record<string, string> = {};
/** Draws an image so it covers the rectangle; ax/ay pick which part stays in view, z zooms in. */
function cover(c: Ctx, im: CanvasImageSource & { width: number; height: number }, r: Rect, z = 1, ax = 0.5, ay = 0.5): void {
  const s = Math.max(r.w / im.width, r.h / im.height) * z, sw = r.w / s, sh = r.h / s;
  c.drawImage(im, (im.width - sw) * ax, (im.height - sh) * ay, sw, sh, r.x, r.y, r.w, r.h);
}

// ---------- type ----------
const font = (size: number, weight = 500) => `${weight} ${size}px "Inter Film"`;
interface TextStyle { size: number; weight?: number; color?: string; align?: 'left' | 'center' | 'right'; track?: number }
function setText(c: Ctx, o: TextStyle): void {
  c.font = font(o.size, o.weight ?? 500); c.letterSpacing = `${(o.track ?? -0.055) * o.size}px`;
  c.textAlign = o.align ?? 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = o.color ?? WHITE;
}
function text(c: Ctx, s: string, x: number, y: number, o: TextStyle): void { setText(c, o); c.fillText(s, x, y); }
function width(s: string, o: TextStyle): number { g.save(); setText(g, { ...o, align: 'left' }); const w = g.measureText(s).width; g.restore(); return w; }
/** Letters rise out of a clip one by one while solid blocks run ahead of them; the reference film's main title move. */
function reveal(c: Ctx, s: string, x: number, y: number, o: TextStyle, f: number, f0: number, per = 0.9, block = ACC): number {
  let shown = 0;
  for (let i = 0; i < s.length; i++) {
    const p = pr(f, f0 + i * per, f0 + i * per + 5), x0 = x + width(s.slice(0, i), o), w = width(s.slice(0, i + 1), o) - width(s.slice(0, i), o);
    if (p <= 0) continue;
    shown = x0 + w - x;
    c.save(); c.beginPath(); c.rect(x0 - 2, y - o.size * 1.05, w + o.size * 0.1, o.size * 1.4); c.clip();
    text(c, s[i], x0, y + (1 - outC(p)) * o.size * 0.95, o);
    if (p < 0.55 && s[i] !== ' ') { c.globalAlpha = 1 - p * 1.4; c.fillStyle = block; c.fillRect(x0, y - o.size * 0.72 * (1 - p), w, o.size * 0.74); }
    c.restore();
  }
  return shown;
}

// ---------- marks ----------
function icon(c: Ctx, name: string, cx: number, cy: number, size: number, color: string, lw = 1.7): void {
  c.save(); c.translate(cx - size / 2, cy - size / 2); c.scale(size / 24, size / 24);
  c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(ICONS[name])); c.restore();
}
/** The Sightline mark with the same geometry as logo/logo.svg. `box` fades in the dark app-icon tile behind it. */
function mark(c: Ctx, cx: number, cy: number, size: number, o: { ring?: number; check?: number; handle?: number; box?: number; ringColor?: string; ink?: string; track?: string } = {}): void {
  const { ring = 1, check = 1, handle = 1, box = 0, ringColor = ACC, ink = '#ffffff', track = '#3a3a3c' } = o;
  c.save(); c.translate(cx, cy); c.scale(size / 1024, size / 1024); c.translate(-512, -512); c.lineCap = 'round'; c.lineJoin = 'round';
  if (box > 0) {
    c.save(); c.globalAlpha *= box; const gr = c.createLinearGradient(0, 64, 0, 960); gr.addColorStop(0, '#2a2a2c'); gr.addColorStop(1, '#000000');
    c.fillStyle = gr; c.beginPath(); c.roundRect(64, 64, 896, 896, 200); c.fill(); c.restore();
  }
  const T = Math.PI * 2;
  c.lineWidth = 56; c.strokeStyle = track; c.beginPath(); c.arc(470, 470, 230, -T / 4, -T / 4 + T * cl(ring * 1.2)); c.stroke();
  if (ring > 0) { c.strokeStyle = ringColor; c.beginPath(); c.arc(470, 470, 230, -T / 4, -T / 4 + T * 0.75 * ring); c.stroke(); }
  c.strokeStyle = ink;
  if (handle > 0) { c.lineWidth = 72; c.beginPath(); c.moveTo(640, 640); c.lineTo(640 + 160 * handle, 640 + 160 * handle); c.stroke(); }
  if (check > 0) {
    c.lineWidth = 52; c.beginPath(); c.moveTo(385, 478); const a = cl(check * 3), b = cl(check * 1.5 - 0.5);
    c.lineTo(385 + 60 * a, 478 + 60 * a); if (b > 0) c.lineTo(445 + 120 * b, 538 - 128 * b); c.stroke();
  }
  c.restore();
}
function cursor(c: Ctx, x: number, y: number, s: number): void {
  c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
  c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 1.1; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(1, 1); c.lineTo(1, 20); c.lineTo(6.2, 15.4); c.lineTo(9.6, 23); c.lineTo(13, 21.5); c.lineTo(9.7, 14.2); c.lineTo(16.4, 13.8); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.stroke(); c.restore();
}
/** The slanted tick marks that sit either side of a line. */
function hatch(c: Ctx, cx: number, cy: number, color: string, n = 7, h = 34): void { c.save(); c.strokeStyle = color; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < n; i++) { const x = cx + (i - n / 2) * 10; c.moveTo(x + 6, cy - h / 2); c.lineTo(x - 6, cy + h / 2); } c.stroke(); c.restore(); }
/** Small plus signs at the corners of a frame, with the frame's lines running faintly past them. */
function crosses(c: Ctx, r: Rect, color: string): void {
  c.save(); c.strokeStyle = color; c.globalAlpha *= 0.22; c.lineWidth = 1.5; c.beginPath(); for (const x of [r.x, r.x + r.w]) { c.moveTo(x, 0); c.lineTo(x, H); } for (const y of [r.y, r.y + r.h]) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.restore();
  c.save(); c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); for (const x of [r.x, r.x + r.w]) for (const y of [r.y, r.y + r.h]) { c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.moveTo(x, y - 9); c.lineTo(x, y + 9); } c.stroke(); c.restore();
}
function brackets(c: Ctx, r: Rect, len: number, color: string, lw = 2): void {
  c.save(); c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
  for (const [x, y, dx, dy] of [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]]) { c.moveTo(x + dx * len, y); c.lineTo(x, y); c.lineTo(x, y + dy * len); }
  c.stroke(); c.restore();
}
function glowDot(c: Ctx, x: number, y: number, r: number, color: string, a = 1): void {
  c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(color, a)); gr.addColorStop(0.35, rgba(color, a * 0.35)); gr.addColorStop(1, rgba(color, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function square(c: Ctx, x: number, y: number, s: number, color = ACC, glow = 0.55): void {
  if (glow > 0) glowDot(c, x, y, s * 3, color, glow); c.fillStyle = color; c.fillRect(x - s / 2, y - s / 2, s, s);
}

// ---------- stages ----------
/** The dark stage: near-black, a drifting glow, faint construction lines and optional diagonal light beams. */
function stage(c: Ctx, f: number, o: { color?: string; glow?: number; beams?: number; gx?: number; gy?: number; grid?: number } = {}): void {
  const { color = ACC, glow = 0.16, beams = 0, grid = 1 } = o;
  c.fillStyle = '#020307'; c.fillRect(0, 0, W, H);
  const x = o.gx ?? 960 + Math.sin(f * 0.045) * 330, y = o.gy ?? 540 + Math.cos(f * 0.06) * 90;
  c.save(); c.translate(x, y); c.scale(1.65, 1); const gr = c.createRadialGradient(0, 0, 0, 0, 0, 620);
  gr.addColorStop(0, rgba(color, glow)); gr.addColorStop(0.45, rgba(color, glow * 0.38)); gr.addColorStop(1, rgba(color, 0)); c.fillStyle = gr; c.fillRect(-1400, -1200, 2800, 2400); c.restore();
  if (beams > 0) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(960, 540); c.rotate(-0.22);
    for (let i = 0; i < 9; i++) {
      const bx = -1250 + i * 290 + Math.sin(f * 0.03 + i * 2.1) * 90, bw = 110 + hash(i, 3) * 190, b = c.createLinearGradient(bx, 0, bx + bw, 0);
      const a = beams * (0.35 + 0.65 * hash(i, 9)); b.addColorStop(0, rgba(color, 0)); b.addColorStop(0.92, rgba(color, a)); b.addColorStop(1, rgba(color, 0)); c.fillStyle = b; c.fillRect(bx, -900, bw, 1800);
    }
    c.restore();
  }
  if (grid > 0) {
    c.save(); c.strokeStyle = `rgba(160,190,255,${0.05 * grid})`; c.lineWidth = 1; c.beginPath();
    for (let gx = 0; gx <= W; gx += 160) { c.moveTo(gx + 0.5, 0); c.lineTo(gx + 0.5, H); }
    for (let gy = 60; gy <= H; gy += 160) { c.moveTo(0, gy + 0.5); c.lineTo(W, gy + 0.5); }
    c.stroke(); c.restore();
  }
  vignette(c, 0.75);
}
function vignette(c: Ctx, a: number): void {
  c.save(); c.translate(960, 540); c.scale(1.78, 1); const v = c.createRadialGradient(0, 0, 300, 0, 0, 660); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = v; c.fillRect(-1000, -700, 2000, 1400); c.restore();
}
/** The light stage: the website's paper with its fine blue construction lines. */
function paper(c: Ctx): void {
  const v = c.createRadialGradient(960, 520, 0, 960, 540, 1180); v.addColorStop(0, '#fafbfd'); v.addColorStop(0.5, '#f1f4f8'); v.addColorStop(1, '#dbe2ed'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.strokeStyle = rgba(NAVY, 0.045); c.lineWidth = 1; c.beginPath(); for (let x = 40; x < W; x += 80) { c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, H); } for (let y = 60; y < H; y += 80) { c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); } c.stroke();
}
/** The feature's name in the lower left of a full-frame picture. */
function tag(c: Ctx, name: string, ic: string, f: number, f0: number, dark = true, x = 120, y = 940, shade = 0.9): void {
  const o: TextStyle = { size: 84, color: dark ? WHITE : DEEP }, w = width(name, o);
  if (dark) { const gr = c.createLinearGradient(0, 600, 0, H); gr.addColorStop(0, 'rgba(0,4,14,0)'); gr.addColorStop(0.45, `rgba(0,4,14,${0.6 * shade})`); gr.addColorStop(1, `rgba(0,4,14,${cl(0.95 * shade)})`); c.fillStyle = gr; c.fillRect(0, 600, W, H - 600); }
  const p = outC(pr(f, f0, f0 + 5));
  brackets(c, { x: x - 34, y: y - 92, w: (w + 176) * p, h: 128 }, 20, dark ? 'rgba(255,255,255,.65)' : rgba(NAVY, 0.6), 3);
  c.save(); c.globalAlpha = p; icon(c, ic, x + 34, y - 28, 70, dark ? '#6db8ff' : NAVY, 2); c.restore();
  reveal(c, name, x + 98, y, o, f, f0 - 1, 0.28);
}

// ---------- pixels ----------
type Dir = (u: number, v: number) => number;
const LR: Dir = (u) => u, DIAG: Dir = (u, v) => u * 0.62 + v * 0.38, UPR: Dir = (u, v) => (1 - u) * 0.55 + v * 0.45;
/** Builds `src` (a full-frame layer) up out of square blocks inside `r`; p runs 0..1. */
function pixels(c: Ctx, src: CanvasImageSource, r: Rect, cell: number, p: number, dir: Dir, colors: string[], ghost = 0, band = 0.34): void {
  if (p <= 0 && ghost <= 0) return;
  if (p >= 1) { c.drawImage(src, 0, 0); return; }
  const nx = Math.ceil(r.w / cell), ny = Math.ceil(r.h / cell), done = new Path2D(), edge: [number, number, string, number][] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = dir((i + 0.5) / nx, (j + 0.5) / ny) * 0.74 + hash(i, j, 5) * 0.26, a = (p * (1 + band) - d) / band, x = r.x + i * cell, y = r.y + j * cell;
    if (a >= 1) done.rect(x, y, Math.min(cell, r.x + r.w - x) + 0.5, Math.min(cell, r.y + r.h - y) + 0.5);
    else if (a > 0.12) edge.push([x, y, colors[Math.floor(hash(i, j, 8 + Math.floor(a * 3)) * colors.length)], cl(a * 1.6)]);
    else if (ghost > 0 && hash(i, j, 2) > 0.55) edge.push([x, y, '#1a1f29', ghost * hash(i, j, 4)]);
  }
  c.save(); c.clip(done); c.drawImage(src, 0, 0); c.restore();
  c.save(); for (const [x, y, col, a] of edge) { c.globalAlpha = a; c.fillStyle = col; c.fillRect(x, y, cell - 1, cell - 1); } c.restore();
}
/** Tears `src` apart into drifting blocks; t runs 0..1 and the break-up travels right to left. */
function shatter(c: Ctx, src: CanvasImageSource, r: Rect, cell: number, t: number, dir: Dir = (u) => 1 - u): void {
  const nx = Math.ceil(r.w / cell), ny = Math.ceil(r.h / cell), keep = new Path2D(), loose: [number, number, number, number, number][] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = dir((i + 0.5) / nx, (j + 0.5) / ny) * 0.62 + hash(i, j, 3) * 0.12, a = (t * 1.05 - d) / 0.3, x = r.x + i * cell, y = r.y + j * cell;
    if (a <= 0) keep.rect(x, y, cell + 0.5, cell + 0.5);
    else if (a < 1) loose.push([x, y, a, hash(i, j, 6), hash(i, j, 7)]);
  }
  c.save(); c.clip(keep); c.drawImage(src, 0, 0); c.restore();
  for (const [x, y, a, h1, h2] of loose) {
    const s = cell * (1 - a * 0.75), dx = (h1 - 0.35) * 260 * a * a, dy = (h2 - 0.55) * 230 * a * a;
    c.globalAlpha = 1 - a * a;
    if (h1 > 0.72) { c.fillStyle = h2 > 0.6 ? '#ffffff' : h2 > 0.3 ? '#1b2230' : BAD; c.fillRect(x + dx, y + dy, s, s); }
    else c.drawImage(src, x, y, cell, cell, x + dx, y + dy, s, s);
  }
  c.globalAlpha = 1;
}
/** Horizontal strips of `src` pushed sideways: the glitch. */
function slices(c: Ctx, src: CanvasImageSource, y0: number, y1: number, n: number, amp: number, seed: number): void {
  c.drawImage(src, 0, 0, W, y0, 0, 0, W, y0); c.drawImage(src, 0, y1, W, H - y1, 0, y1, W, H - y1);
  const h = (y1 - y0) / n; for (let i = 0; i < n; i++) c.drawImage(src, 0, y0 + i * h, W, h, (hash(i, seed, 1) - 0.5) * 2 * amp, y0 + i * h, W, h + 0.6);
}
/** Clips to the part of the frame left of a slanted edge at x (or right of it) and lights the edge. */
function slant(c: Ctx, x: number, lean: number, left: boolean, draw: () => void): void {
  c.save(); c.beginPath(); const a = x + lean, b = x - lean;
  if (left) { c.moveTo(-10, 0); c.lineTo(a, 0); c.lineTo(b, H); c.lineTo(-10, H); } else { c.moveTo(W + 10, 0); c.lineTo(a, 0); c.lineTo(b, H); c.lineTo(W + 10, H); }
  c.closePath(); c.clip(); draw(); c.restore();
}
function slantEdge(c: Ctx, x: number, lean: number, color = '#bfe0ff', w = 10): void {
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = color; c.shadowColor = color; c.shadowBlur = 40; c.lineWidth = w; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(x + lean, -20); c.lineTo(x - lean, H + 20); c.stroke(); c.restore();
}
