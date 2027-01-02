const LOGO = new Image();
const colourOf = (a: Audit) => (a.score >= HEALTHY ? BLUE : ORANGE);
const place = new Map<number, number>(ORDER.map((row, k) => [row, k]));
/** Rows in the chart: best score first, otherwise in the fan's order. */
const RANKED = AUDITS.map((_, i) => i).sort((a, b) => AUDITS[b].score - AUDITS[a].score || a - b);

const WIN = { x: 72, y: 540, w: 262, h: 330 };
const FAN = { x0: 352, x1: 690, top: 318, step: 92 };
const CHART = { x0: 404, full: 890, top: 336, step: 82 };
const fanY = (i: number) => FAN.top + i * FAN.step;
const rowY = (i: number) => CHART.top + RANKED.indexOf(i) * CHART.step;
const scoreX = (s: number) => mix(CHART.x0, CHART.full, s / 100);
const BARS = [0.62, 0.95, 0.8, 0.7, 1, 0.74, 0.88, 0.66, 0.97, 0.78];

function titles(f: number): void {
  for (const [s, a, b] of TITLES) {
    if (f < a || f > b + 10) continue;
    const i = out(pr(f, a, a + 16)), o = pr(f, b, b + 10);
    fade(i * (1 - o), () => text(s, 72, 196 + (1 - i) * 26, { size: 70, weight: 600, track: -0.045 }));
  }
}

/** The web page. `fill(i)` is how far line i is coloured in. */
function page(x: number, y: number, k: number, fill: (i: number) => number): void {
  g.save(); g.translate(x, y); g.scale(k, k);
  g.strokeStyle = HAIR; g.lineWidth = 2.5; g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(0, 0, WIN.w, WIN.h, 18); g.fill(); g.stroke();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => dot(28 + i * 22, 31, 6.5, c));
  text(SITE, 102, 38, { size: 21, color: SOFT, track: -0.01 });
  g.beginPath(); g.moveTo(0, 62); g.lineTo(WIN.w, 62); g.stroke();
  BARS.forEach((w, i) => {
    const full = w * (WIN.w - 52), by = 84 + i * 23.2, t = fill(i);
    round(26, by, full, 13, 3, BAR);
    if (t > 0) round(26, by, Math.max(6, full * t), 13, 3, colourOf(AUDITS[i]));
  });
  g.restore();
}

/** Scenes 1 and 2: the fan of audits, whose lines then straighten into the score chart. */
function fanAndChart(f: number): void {
  const away = io(pr(f, CUE.chart - 4, CUE.chart + 20)), leaveAll = pr(f, CUE.fix - 4, CUE.fix + 14);
  const arrived = (i: number) => LEAVE(place.get(i)!) + TRAVEL;
  fade(1 - away, () => {
    page(WIN.x + away * 30, WIN.y + away * 30, 1 - away * 0.16, (i) => out(pr(f, arrived(i), arrived(i) + 12)));
    const done = AUDITS.filter((_, i) => f >= arrived(i)), good = done.filter((a) => a.score >= HEALTHY).length;
    ([[good, 'healthy', BLUE, 72], [done.length - good, 'to improve', ORANGE, 196]] as const).forEach(([n, label, c, x]) => {
      text(String(n), x, 950, { size: 60, weight: 500 });
      round(x, 977, 15, 15, 2, c); text(label, x + 24, 992, { size: 25, color: SOFT, track: -0.015 });
    });
  });

  const axis = out(pr(f, CUE.chart + 54, CUE.chart + 74)) * (1 - leaveAll);
  fade(axis, () => {
    const y0 = CHART.top - 50, y1 = CHART.top + 9 * CHART.step + 44;
    g.strokeStyle = HAIR; g.lineWidth = 2; g.beginPath(); g.moveTo(CHART.x0, y1); g.lineTo(CHART.full, y1); g.stroke();
    g.strokeStyle = IDLE; g.setLineDash([2, 8]); g.beginPath(); g.moveTo(scoreX(HEALTHY), y0); g.lineTo(scoreX(HEALTHY), y1); g.stroke(); g.setLineDash([]);
    [0, 50, 90].forEach((s) => text(String(s), scoreX(s), y1 + 38, { size: 22, mono: true, color: SOFT, align: 'center' }));
    text(SOURCE, 72, 1262, { size: 23, mono: true, color: SOFT, track: -0.02 });
  });

  AUDITS.forEach((a, i) => {
    const k = place.get(i)!, t0 = LEAVE(k), c = colourOf(a), r = RANKED.indexOf(i), picked = i === RANKED[RANKED.length - 1];
    const s = CUE.chart + 8 + r * 2.4, m = io(pr(f, s, s + 40));
    const lift = picked ? io(pr(f, CUE.fix + 2, CUE.fix + 32)) : 0;
    const gone = picked ? pr(f, CUE.ways - 2, CUE.ways + 10) : leaveAll;
    if (gone >= 1) return;
    const y = mix(mix(fanY(i), rowY(i), m), 330, lift);
    const from = { x: mix(FAN.x0, CHART.x0, m), y: mix(WIN.y + 90 + i * 23.2, y, m) }, to = { x: mix(FAN.x1 - 36, scoreX(a.score) - 30, m), y };
    const head = 1 - io(pr(f, t0, t0 + TRAVEL)), on = pr(f, t0 - 8, t0 + 2);
    g.save(); const A = 1 - gone;
    dots(sCurve(from, to), 10.5, 2.7, (t) => {
      const lit = on > 0 && t >= head, edge = mix(cl(t / 0.14), 1, m);
      return [lit ? c : IDLE, A * edge];
    });
    g.globalAlpha = A;
    if (f >= t0 && f < t0 + TRAVEL + 3) { const p = sCurve(from, to)(head); dot(p.x - (head === 0 ? 8 : 0), p.y, 7.5, c); }
    const ix = mix(FAN.x1, scoreX(a.score), m), pop = on > 0 && on < 1 ? 1 + Math.sin(on * Math.PI) * 0.22 : 1;
    icon(a.icon, ix, y, mix(42, 38, m) * pop, blend('#b4bac6', c, on));
    const side = pr(f, CUE.chart - 2, CUE.chart + 12), left = pr(m, 0.6, 1);
    fade(1 - side, () => text(a.name, FAN.x1 + 40, y + 11, { size: 31, color: blend('#8d97ab', INK, on), track: -0.025 }));
    fade(left, () => {
      text(a.name, 72, y + 11, { size: 31, track: -0.025 });
      text(String(Math.round(a.score * out(pr(f, s + 18, s + 46)))), ix + 34, y + 12, { size: 34, weight: 600, color: c, track: -0.02 });
    });
    g.restore();
  });
}

const NODE_X = 90, NODE_Y = [520, 740, 990];
const WAY_X = 640, WAY_Y = [460, 720, 980];
const MID = { x: W / 2, y: 520 }, LOGO_SIZE = 300;
/** Where the logo's ring sits inside the artwork (centre 470, radius 230 of 1024). */
const RING = { x: MID.x + (470 / 1024 - 0.5) * LOGO_SIZE, y: MID.y + (470 / 1024 - 0.5) * LOGO_SIZE, r: (230 / 1024) * LOGO_SIZE };

/** Scene 3: the lowest score opens into what is wrong, why it matters and how to fix it. */
function fix(f: number): void {
  const grow = (i: number) => io(pr(f, FINDING[i].at - 22, FINDING[i].at));
  const leave = pr(f, CUE.ways - 4, CUE.ways + 8), nodeC = (i: number) => (i === 2 ? BLUE : ORANGE);
  const top = 388, reach = grow(0) * (NODE_Y[0] - top) + grow(1) * (NODE_Y[1] - NODE_Y[0]) + grow(2) * (NODE_Y[2] - NODE_Y[1]);
  if (reach > 1) dots((t) => ({ x: NODE_X, y: top + reach * t }), 10.5, 2.7, (t) => [top + reach * t > NODE_Y[1] + 24 ? BLUE : ORANGE, 1 - leave]);
  FINDING.forEach((n, i) => {
    const p = pr(f, n.at - 4, n.at + 8), inn = out(pr(f, n.at, n.at + 16)); if (p <= 0) return;
    fade(1 - leave, () => {
      dot(NODE_X, NODE_Y[i], 26 * back(p), BG); dot(NODE_X, NODE_Y[i], 17 * back(p), nodeC(i));
      if (i === 2) { const d = out(pr(f, n.at + 6, n.at + 18)); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.setLineDash([24 * d, 40]); g.beginPath(); g.moveTo(NODE_X - 7, NODE_Y[i]); g.lineTo(NODE_X - 2, NODE_Y[i] + 6); g.lineTo(NODE_X + 8, NODE_Y[i] - 6); if (d > 0) g.stroke(); g.setLineDash([]); }
    });
    fade(inn * (1 - leave), () => {
      const x = 150 + (1 - inn) * 24;
      text(n.label, x, NODE_Y[i] + 8, { size: 24, mono: true, color: i === 2 ? BLUE : SOFT, track: 0.02 });
      n.text.forEach((l, j) => text(l, x, NODE_Y[i] + 68 + j * 60, { size: 50, weight: 500, track: -0.035 }));
    });
  });
}

/** Scenes 4 and 5: the finished report goes out three ways, then every line gathers into the logo. */
function waysAndLogo(f: number): void {
  const inn = out(pr(f, CUE.ways + 4, CUE.ways + 24)), m = io(pr(f, CUE.logo, CUE.logo + 30)), off = pr(f, CUE.logo - 6, CUE.logo + 8);
  fade(inn * (1 - off), () => page(WIN.x - (1 - inn) * 40, WIN.y + 15, 1, () => 1));
  const ringIn = out(pr(f, CUE.logo + 24, CUE.logo + 44)), N = 14;
  WAYS.forEach((w, i) => {
    const d = io(pr(f, WAY_AT[i] - 24, WAY_AT[i])), lit = pr(f, WAY_AT[i] - 4, WAY_AT[i] + 6), path = sCurve({ x: FAN.x0, y: 690 + i * 30 }, { x: WAY_X - 62, y: WAY_Y[i] });
    if (m <= 0) {
      dots(path, 10.5, 2.7, (t) => [t <= d ? BLUE : IDLE, cl(t / 0.14) * inn]);
      if (d > 0 && d < 1) { const p = path(d); dot(p.x, p.y, 7.5, BLUE); }
    } else if (ringIn < 1) {
      for (let j = 0; j < N; j++) {
        const t = (j + 0.5) / N, p = path(t), over = i === 0 || (i === 1 && j % 2 === 0), a = Math.PI + (over ? 1 : -1) * t * Math.PI, q = m;
        g.globalAlpha = 1 - ringIn; dot(mix(p.x, RING.x + Math.cos(a) * RING.r, q), mix(p.y, RING.y + Math.sin(a) * RING.r, q), mix(2.7, 5, q), BLUE); g.globalAlpha = 1;
      }
    }
    fade(inn * (1 - off), () => {
      const s = 1 + Math.sin(lit * Math.PI) * 0.1;
      dot(WAY_X, WAY_Y[i], 46 * s, blend('#eef0f4', BLUE, lit)); icon(w.icon, WAY_X, WAY_Y[i], 46 * s, blend('#9aa3b5', '#ffffff', lit));
      const shown = out(pr(f, WAY_AT[i] - 2, WAY_AT[i] + 14));
      fade(shown, () => { text(w.name, WAY_X + 70, WAY_Y[i] - 2, { size: 40, weight: 600, track: -0.035 }); w.sub.forEach((l, j) => text(l, WAY_X + 70, WAY_Y[i] + 36 + j * 34, { size: 26, color: SOFT, track: -0.025 })); });
    });
  });
  if (ringIn > 0) fade(ringIn, () => { const s = LOGO_SIZE * mix(0.9, 1, back(pr(f, CUE.logo + 24, CUE.logo + 46))); g.drawImage(LOGO, MID.x - s / 2, MID.y - s / 2, s, s); });
  const line = (at: number, y: number, draw: (y: number) => void) => { const t = out(pr(f, at, at + 18)); fade(t, () => draw(y + (1 - t) * 24)); };
  line(CUE.logo + 34, 800, (y) => text('Sightline', MID.x, y, { size: 124, weight: 600, align: 'center', track: -0.05 }));
  line(CUE.logo + 42, 872, (y) => text('Every detail. Audited.', MID.x, y, { size: 44, color: SOFT, align: 'center', track: -0.03 }));
  line(CUE.logo + 54, 968, (y) => { round(MID.x - 190, y, 380, 96, 48, BLUE); text(SITE, MID.x, y + 62, { size: 42, weight: 600, color: '#ffffff', align: 'center', track: -0.02 }); });
  line(CUE.logo + 62, 1128, (y) => text('Free. No sign-up.', MID.x, y, { size: 32, color: SOFT, align: 'center', track: -0.02 }));
}

function draw(at: number): void {
  const f = cl(at, 0, LENGTH - 1);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = BG; g.fillRect(0, 0, W, H);
  if (f < CUE.ways + 12) fanAndChart(f);
  if (f > CUE.fix && f < CUE.ways + 10) fix(f);
  if (f >= CUE.ways) waysAndLogo(f);
  titles(f);
}

interface FilmWindow extends Window { __hf?: { buildReady?: Record<string, Promise<unknown>> }; __draw?: (f: number) => void; __ready?: Promise<void> }
const win = window as unknown as FilmWindow;
let live = false, want = 0;
LOGO.src = 'assets/img/logo.svg';
const boot = Promise.all([LOGO.decode(), ...[500, 600].map((w) => document.fonts.load(`${w} 50px "Inter Film"`, 'Aa0')), document.fonts.load('500 24px "Mono Film"', 'Aa0')]).then(() => { live = true; draw(want); });
win.__ready = boot; win.__draw = (f) => { want = f; if (live) draw(f); };
win.__hf = win.__hf ?? {}; win.__hf.buildReady = { ...(win.__hf.buildReady ?? {}), film: boot };
window.addEventListener('hf-seek', (e) => {
  const d = (e as CustomEvent<{ time: number; waitUntil?: (p: Promise<unknown>) => void }>).detail; want = Math.round(d.time * FPS * 1000) / 1000;
  if (live) draw(want); else d.waitUntil?.(boot);
});
