"use strict";
const W = 1080, H = 1350, FPS = 30;
const BG = '#fdfdfd', INK = '#08265f', SOFT = '#5b6f9c', BLUE = '#0b3a8f', ORANGE = '#ff6a1f', IDLE = '#c9ced8', HAIR = '#dfe3ea', BAR = '#e6e8ec';
const cv = document.getElementById('film');
const g = cv.getContext('2d', { alpha: false });
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const pr = (f, a, b) => cl((f - a) / (b - a));
const out = (t) => 1 - (1 - t) ** 3;
const io = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
function blend(a, b, t) {
    const p = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
    const [x, y] = [p(a), p(b)];
    return '#' + x.map((v, i) => Math.round(mix(v, y[i], cl(t))).toString(16).padStart(2, '0')).join('');
}
function fade(a, draw) { if (a <= 0.003)
    return; g.save(); g.globalAlpha *= cl(a); draw(); g.restore(); }
function text(s, x, y, o) {
    g.font = `${o.weight ?? 500} ${o.size}px "${o.mono ? 'Mono Film' : 'Inter Film'}"`;
    g.letterSpacing = `${(o.track ?? (o.mono ? 0 : -0.03)) * o.size}px`;
    g.textAlign = o.align ?? 'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = o.color ?? INK;
    g.fillText(s, x, y);
    return g.measureText(s).width;
}
function dot(x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function round(x, y, w, h, r, color) { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function icon(name, x, y, size, color) {
    g.save();
    g.translate(x, y);
    g.scale(size / 24, size / 24);
    g.translate(-12, -12);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(new Path2D(ICONS[name]));
    g.restore();
}
const sCurve = (a, b) => (t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t * t * (3 - 2 * t)) });
function dots(path, gap, r, paint) {
    const N = 160;
    let last = path(0), travelled = 0, next = 0;
    for (let i = 0; i <= N; i++) {
        const t = i / N, p = path(t), d = Math.hypot(p.x - last.x, p.y - last.y);
        while (next <= travelled + d) {
            const k = d ? (next - travelled) / d : 0, [c, a] = paint(cl((i - 1 + k) / N));
            if (a > 0.003) {
                g.globalAlpha = a;
                dot(mix(last.x, p.x, k), mix(last.y, p.y, k), r, c);
            }
            next += gap;
            if (!d)
                break;
        }
        travelled += d;
        last = p;
    }
    g.globalAlpha = 1;
}
