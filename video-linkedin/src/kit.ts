/** Drawing kit: everything is a pure function of the frame number. */
const W = 1080, H = 1350, FPS = 30;
const BG = '#fdfdfd', INK = '#08265f', SOFT = '#5b6f9c', BLUE = '#0b3a8f', ORANGE = '#ff6a1f', IDLE = '#c9ced8', HAIR = '#dfe3ea', BAR = '#e6e8ec';
const cv = document.getElementById('film') as HTMLCanvasElement;
const g = cv.getContext('2d', { alpha: false })!;
interface P { x: number; y: number }

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of frame f between frames a and b. */
const pr = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const out = (t: number) => 1 - (1 - t) ** 3;
const io = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const back = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
function blend(a: string, b: string, t: number): string {
  const p = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const [x, y] = [p(a), p(b)]; return '#' + x.map((v, i) => Math.round(mix(v, y[i], cl(t))).toString(16).padStart(2, '0')).join('');
}
function fade(a: number, draw: () => void): void { if (a <= 0.003) return; g.save(); g.globalAlpha *= cl(a); draw(); g.restore(); }

interface TextStyle { size: number; weight?: number; color?: string; align?: CanvasTextAlign; track?: number; mono?: boolean }
function text(s: string, x: number, y: number, o: TextStyle): number {
  g.font = `${o.weight ?? 500} ${o.size}px "${o.mono ? 'Mono Film' : 'Inter Film'}"`;
  g.letterSpacing = `${(o.track ?? (o.mono ? 0 : -0.03)) * o.size}px`; g.textAlign = o.align ?? 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = o.color ?? INK;
  g.fillText(s, x, y); return g.measureText(s).width;
}
function dot(x: number, y: number, r: number, color: string): void { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function round(x: number, y: number, w: number, h: number, r: number, color: string): void { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
/** A 24-unit line icon centred on x, y. */
function icon(name: string, x: number, y: number, size: number, color: string): void {
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24); g.translate(-12, -12);
  g.strokeStyle = color; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICONS[name])); g.restore();
}

/** The reference's line: level at both ends, one soft S between. */
const sCurve = (a: P, b: P) => (t: number): P => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t * t * (3 - 2 * t)) });
/**
 * Dots every `gap` px along a path, measured from its start, so a path can stretch without its dots sliding.
 * `paint` gives each dot its colour and opacity from its place along the path (0..1).
 */
function dots(path: (t: number) => P, gap: number, r: number, paint: (t: number) => [string, number]): void {
  const N = 160; let last = path(0), travelled = 0, next = 0;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = path(t), d = Math.hypot(p.x - last.x, p.y - last.y);
    while (next <= travelled + d) {
      const k = d ? (next - travelled) / d : 0, [c, a] = paint(cl((i - 1 + k) / N));
      if (a > 0.003) { g.globalAlpha = a; dot(mix(last.x, p.x, k), mix(last.y, p.y, k), r, c); }
      next += gap; if (!d) break;
    }
    travelled += d; last = p;
  }
  g.globalAlpha = 1;
}
