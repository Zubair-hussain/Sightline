"use strict";
const SCORES = REPORT_SCORES;
const toneOf = (n) => (n >= 90 ? GOOD : n >= 50 ? '#ffb340' : BAD);
function report(c, f) {
    c.fillStyle = '#0a0a0b';
    c.fillRect(0, 0, W, H);
    const cw = 344, ch = 446, gap = 22, x0 = (W - cw * 5 - gap * 4) / 2, y0 = (H - ch * 2 - gap) / 2;
    SCORES.forEach(([name, ic, n], i) => {
        const x = x0 + (i % 5) * (cw + gap), y = y0 + Math.floor(i / 5) * (ch + gap), p = io(pr(f, 356 + i * 0.6, 372 + i * 0.5)), tone = toneOf(n);
        c.fillStyle = '#1d1d1f';
        c.beginPath();
        c.roundRect(x, y, cw, ch, 26);
        c.fill();
        c.strokeStyle = '#2f2f32';
        c.lineWidth = 2;
        c.stroke();
        c.lineWidth = 19;
        c.strokeStyle = '#3a3a3c';
        c.beginPath();
        c.arc(x + cw / 2, y + 178, 104, 0, 7);
        c.stroke();
        c.strokeStyle = tone;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(x + cw / 2, y + 178, 104, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (n / 100) * Math.max(0.01, p));
        c.stroke();
        text(c, String(Math.round(n * p)), x + cw / 2, y + 206, { size: 80, weight: 600, align: 'center' });
        icon(c, ic, x + cw / 2, y + 333, 38, '#6db8ff', 2);
        text(c, name, x + cw / 2, y + 400, { size: 34, weight: 600, align: 'center' });
    });
}
const TILES = [[0, 0, 3, 3], [3, 0, 2, 1], [5, 0, 2, 2], [7, 0, 2, 1], [9, 0, 3, 2], [3, 1, 2, 2], [0, 3, 2, 2], [2, 3, 1, 1], [7, 1, 2, 2], [9, 2, 2, 2], [11, 2, 1, 1], [2, 4, 1, 1], [0, 5, 3, 3], [3, 3, 4, 4], [5, 2, 2, 1], [7, 3, 2, 2], [11, 3, 1, 2], [9, 4, 2, 1], [7, 5, 1, 1], [8, 5, 2, 3], [10, 5, 2, 3], [3, 7, 3, 1], [6, 7, 1, 1], [7, 6, 1, 2]];
function checker(c, r, s, a, b) { c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.fillStyle = a; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = b; for (let j = 0; j * s < r.h; j++)
    for (let i = j % 2; i * s < r.w; i += 2)
        c.fillRect(r.x + i * s, r.y + j * s, s, s); c.restore(); }
function mosaic(f) {
    stage(g, f, { glow: 0.12, grid: 0 });
    const k = mix(0.7, 1, outC(pr(f, 352, 362))) * (1 + pr(f, 362, 381) * 0.02), a = pr(f, 351.5, 353), src = layer('rep');
    report(src, f);
    g.save();
    g.globalAlpha = a;
    g.translate(960, 540);
    g.scale(k, k);
    g.translate(-960, -540);
    const cw = W / 12, chh = H / 8, ICN = ['link', 'globe', 'shield', 'cloud', 'gauge', 'code', 'phone', 'lock', 'pulse', 'memory', 'search'];
    TILES.forEach(([tx, ty, tw, th], i) => {
        const r = { x: tx * cw, y: ty * chh, w: tw * cw, h: th * chh }, main = i === 13, at = main ? 368 : 355.5 + (tx / 12) * 15 + hash(i, 4) * 4, q = f - at;
        if (q >= 4) {
            g.drawImage(src.canvas, r.x, r.y, r.w, r.h, r.x, r.y, r.w + 0.5, r.h + 0.5);
            if (q < 16) {
                g.strokeStyle = `rgba(41,151,255,${0.7 * (1 - (q - 4) / 12)})`;
                g.lineWidth = 2;
                g.strokeRect(r.x, r.y, r.w, r.h);
            }
            return;
        }
        if (q >= 0) {
            const m = (i + Math.floor(q / 2)) % 3;
            if (m === 0) {
                g.fillStyle = ACC;
                g.fillRect(r.x, r.y, r.w, r.h);
            }
            else if (m === 1) {
                g.fillStyle = PAPER;
                g.fillRect(r.x, r.y, r.w, r.h);
            }
            else {
                g.drawImage(src.canvas, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
                checker(g, r, 20, 'rgba(41,151,255,.25)', 'rgba(255,255,255,.35)');
            }
            return;
        }
        if (main) {
            checker(g, r, 22, '#0d1017', '#1a212e');
            glowDot(g, r.x + r.w / 2, r.y + r.h / 2, 420, ACC, 0.45);
            mark(g, r.x + r.w / 2 + 8, r.y + r.h / 2 + 8, 400, {});
        }
        else if (hash(i, 6) > 0.72)
            checker(g, r, 20, '#0c0f15', '#20283a');
        else {
            g.fillStyle = '#0b0d12';
            g.fillRect(r.x, r.y, r.w, r.h);
            g.strokeStyle = 'rgba(150,185,255,.13)';
            g.lineWidth = 1.5;
            g.beginPath();
            g.moveTo(r.x, r.y);
            g.lineTo(r.x + r.w, r.y + r.h);
            g.moveTo(r.x + r.w, r.y);
            g.lineTo(r.x, r.y + r.h);
            g.stroke();
            if (Math.min(tw, th) >= 1 && i % 5 !== 1) {
                const s = Math.min(r.w, r.h) * 0.42;
                g.fillStyle = '#0b0d12';
                g.fillRect(r.x + r.w / 2 - s * 0.7, r.y + r.h / 2 - s * 0.7, s * 1.4, s * 1.4);
                icon(g, ICN[i % ICN.length], r.x + r.w / 2, r.y + r.h / 2, s, 'rgba(205,226,255,.8)');
            }
        }
        g.strokeStyle = 'rgba(170,200,255,.16)';
        g.lineWidth = 1.5;
        g.strokeRect(r.x, r.y, r.w, r.h);
    });
    g.restore();
}
function globeRun(f) {
    const day = (c) => { world(c, f, 0, 1.04 + (f - 380) * 0.004, 0); tag(c, 'Hreflang', 'globe', f, 384); };
    const night = (c) => { world(c, f, 1, 1.13 + (f - 391) * 0.004, 0.0 + Math.max(0, f - 401) * 0.035); tag(c, 'Hreflang', 'globe', 400, 384); };
    if (f < 385) {
        const x = mix(2300, -400, io(pr(f, 379.5, 385))), l = layer('rs');
        report(l, 381);
        g.drawImage(l.canvas, 0, 0);
        slant(g, x, 170, false, () => day(g));
        slantEdge(g, x, 170);
        return;
    }
    if (f < 390) {
        day(g);
        return;
    }
    if (f < 398) {
        const x = mix(-300, 2300, io(pr(f, 389.5, 398)));
        day(g);
        const l = layer('nn');
        night(l);
        slant(g, x, 170, true, () => g.drawImage(l.canvas, 0, 0));
        slantEdge(g, x, 170, '#8fd0ff', 16);
        return;
    }
    night(g);
}
function riderNeon(f) {
    g.fillStyle = '#01030a';
    g.fillRect(0, 0, W, H);
    glowDot(g, 960, 560, 1000, ACC, 0.16);
    const x = 410, y = -110, w = 1400, base = riderTint('n1', f, x, y, w, '#1a7dff', '#000000'), sil = layer('n2');
    rider(sil, f, x, y, w);
    sil.globalCompositeOperation = 'source-in';
    sil.fillStyle = '#8fd4ff';
    sil.fillRect(0, 0, W, H);
    g.save();
    g.fillStyle = ACC;
    for (let i = 0; i < 60; i++) {
        const yy = 190 + hash(i) * 720, xx = 400 + hash(i, 1) * 700 - ((f * 34 + hash(i, 2) * 400) % 500);
        g.globalAlpha = 0.5 * hash(i, 3);
        g.fillRect(xx, yy, 40 + hash(i, 4) * 130, 4);
    }
    g.restore();
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.filter = 'blur(26px)';
    g.globalAlpha = 0.9;
    g.drawImage(sil.canvas, 0, 0);
    g.filter = 'none';
    g.restore();
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        g.drawImage(sil.canvas, Math.cos(a) * 6, Math.sin(a) * 6);
    }
    const inner = layer('n3');
    inner.drawImage(base, 0, 0);
    inner.globalCompositeOperation = 'multiply';
    const gr = inner.createLinearGradient(0, 200, 0, 850);
    gr.addColorStop(0, '#b8dcff');
    gr.addColorStop(0.55, '#3477d6');
    gr.addColorStop(1, '#123a86');
    inner.fillStyle = gr;
    inner.fillRect(0, 0, W, H);
    inner.globalCompositeOperation = 'destination-in';
    rider(inner, f, x, y, w);
    g.drawImage(inner.canvas, 0, 0);
    const sw = mix(300, 1700, pr(f, 407, 421));
    g.save();
    const hot = layer('n4');
    hot.drawImage(sil.canvas, 0, 0);
    hot.globalCompositeOperation = 'source-in';
    const hg = hot.createLinearGradient(sw - 170, 0, sw + 40, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.8, 'rgba(230,246,255,.8)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    hot.fillStyle = hg;
    hot.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(hot.canvas, 0, 0);
    g.restore();
    g.save();
    g.shadowColor = ACC;
    g.shadowBlur = 30;
    g.strokeStyle = '#9ad8ff';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, 985);
    g.lineTo(W, 985);
    g.stroke();
    g.restore();
    tag(g, 'Lighthouse', 'gauge', f, 408, true, 120, 955);
}
function riderPixel(f) {
    const x = mix(-300, 2200, ((f - 421) / 13) % 1), gr = g.createLinearGradient(x - 900, 0, x + 500, 200);
    gr.addColorStop(0, '#0a57d6');
    gr.addColorStop(0.6, '#2f9bff');
    gr.addColorStop(1, '#0a57d6');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    const s = layer('p1', 160, 90, true);
    rider(s, f, 35, -8, 116);
    const d = s.getImageData(0, 0, 160, 90).data, on = new Path2D(), edge = new Path2D(), at = (i, j) => i >= 0 && j >= 0 && i < 160 && j < 90 && d[(j * 160 + i) * 4 + 3] > 110;
    for (let j = 0; j < 90; j++)
        for (let i = 0; i < 160; i++)
            if (at(i, j)) {
                on.rect(i * 12, j * 12, 11, 11);
                if ((!at(i - 1, j) || !at(i + 1, j) || !at(i, j - 1) || !at(i, j + 1)) && hash(i, j, Math.floor(f / 2)) > 0.62)
                    edge.rect(i * 12 + 6, j * 12 + 6, 14, 14);
            }
    g.fillStyle = NIGHT;
    g.fill(edge);
    g.fillStyle = '#eef6ff';
    g.fill(on);
    g.fillStyle = 'rgba(255,255,255,.6)';
    for (let i = 0; i < 160; i++)
        if (hash(i, Math.floor(f / 3)) > 0.35)
            g.fillRect(i * 12, 984 + Math.floor(hash(i, 3) * 3) * 12, 11, 11);
    tag(g, 'Performance', 'pulse', f, 421, true, 120, 955);
}
function riderDots(f) {
    const s = layer('p2', 240, 135, true);
    s.fillStyle = '#c9ced8';
    s.fillRect(0, 0, 240, 135);
    const t = riderTint('p3', f, 480, -52, 1240, '#3a3f4c', '#05070c');
    s.drawImage(t, 0, 0, 240, 135);
    s.fillStyle = '#23262e';
    s.fillRect(0, 117, 240, 18);
    halftone(g, s, '#e6e9ee', '#0b0e15', 0.95, true);
    g.save();
    g.globalAlpha = 0.86;
    g.drawImage(t, 0, 0);
    g.restore();
    const p = pr(f, 437, 442.5);
    if (p > 0) {
        const l = layer('p4');
        gallop(l, f);
        const h = 27;
        for (let i = 0; i < 40; i++) {
            const w = p * 2600 - 420 + (hash(i, Math.floor(f)) - 0.5) * 330;
            if (w > 0)
                g.drawImage(l.canvas, 0, i * h, w, h, 0, i * h, w, h);
        }
    }
    tag(g, 'Performance', 'pulse', 440, 421, true, 120, 955);
}
function riderColour(f) {
    const l = layer('rc');
    gallop(l, f);
    if (f < 457)
        tag(l, 'Core Web Vitals', 'pulse', f, 443, true, 120, 955);
    if (f < 457) {
        g.drawImage(l.canvas, 0, 0);
        return;
    }
    stage(g, f, { color: GOOD, glow: 0.1 });
    const p = io(pr(f, 457, 463.5)), k = mix(1, 0.52, p);
    g.save();
    g.translate(960, 540);
    g.scale(k, k);
    g.translate(-960, -540);
    g.globalAlpha = 1 - pr(f, 462, 464);
    g.drawImage(l.canvas, 0, 0);
    brackets(g, { x: -20, y: -20, w: W + 40, h: H + 40 }, 50, 'rgba(255,255,255,.7)', 5);
    g.restore();
}
function hundred(c, f) {
    stage(c, f, { color: GOOD, glow: 0.15, beams: 0.07, gx: 960 + Math.sin(f * 0.07) * 240 });
    if (f < 477) {
        const k = mix(1.1, 0.92, outC(pr(f, 463, 470))) * mix(1, 0.36, io(pr(f, 473, 477.5))), o = { size: 640 * k, weight: 550, align: 'center', track: -0.065 }, y = 540 + 232 * k, l = layer('h1');
        text(l, '100', 960, y, o);
        if (f < 471) {
            l.globalCompositeOperation = 'source-atop';
            for (let i = 0; i < 9; i++) {
                const m = Math.floor(hash(i, Math.floor(f / 2), 2) * 3), yy = 300 + i * 54;
                l.fillStyle = m === 0 ? GOOD : m === 1 && f < 467 ? ACC : '#f5f5f7';
                l.globalAlpha = 1 - pr(f, 468, 471);
                l.fillRect(480, yy, 960, 54);
            }
            l.globalAlpha = 1;
        }
        if (f > 471.5 && f < 476) {
            slices(c, l.canvas, 340, 760, 12, 40, Math.floor(f));
            c.strokeStyle = rgba(GOOD, 0.75);
            c.lineWidth = 4;
            c.beginPath();
            for (let i = 0; i < 7; i++) {
                const x = hash(i, f) * 1500, yy = 100 + hash(i, 2) * 880;
                c.moveTo(x, yy);
                c.lineTo(x + 480, yy);
            }
            c.stroke();
        }
        else
            c.drawImage(l.canvas, 0, 0);
        brackets(c, { x: 440, y: 270, w: 1040, h: 540 }, 22, 'rgba(255,255,255,.3)', 2.5);
        return;
    }
    const o = { size: 128 }, wn = width('100', o), ws = width('SEO score', o), total = 122 + 40 + wn + 56 + 56 + ws, x = 960 - total / 2, zoom = f < 499 ? 1 + (f - 477) * 0.0016 : 1.035 + 9 * inC(pr(f, 499, 510)), zx = x + 162 + wn * 0.845, px = mix(960, zx, io(pr(f, 497, 504)));
    c.save();
    c.translate(960, 540);
    c.scale(zoom, zoom);
    c.translate(-px, -540);
    const q = back(pr(f, 476, 481));
    c.fillStyle = GOOD;
    c.beginPath();
    c.arc(x + 61, 540, 61 * q, 0, 7);
    c.fill();
    c.strokeStyle = '#04140a';
    c.lineWidth = 13;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (q > 0.6) {
        c.beginPath();
        c.moveTo(x + 35, 542);
        c.lineTo(x + 54, 561);
        c.lineTo(x + 88, 522);
        c.stroke();
    }
    for (const s of [481, 488]) {
        const r = pr(f, s, s + 13);
        if (r > 0 && r < 1) {
            c.strokeStyle = rgba(GOOD, 0.75 * (1 - r));
            c.lineWidth = 4;
            c.beginPath();
            c.arc(x + 61, 540, 61 + r * 90, 0, 7);
            c.stroke();
        }
    }
    text(c, '100', x + 162, 585, o);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fillRect(x + 162 + wn + 54, 485, 3, 110 * outC(pr(f, 477, 481)));
    reveal(c, 'SEO score', x + 162 + wn + 112, 585, o, f, 479, 0.95, GOOD);
    const u = pr(f, 487, 497), ux = x + 162 + wn + 112;
    if (u > 0 && u < 1) {
        c.fillStyle = GOOD;
        c.fillRect(ux + ws * Math.max(0, u * 1.4 - 0.4), 628, ws * 0.4, 5);
    }
    if (f < 498)
        brackets(c, { x: x - 60, y: 420, w: total + 120, h: 240 }, 20, 'rgba(255,255,255,.35)', 2.5);
    c.restore();
}
function device(f) {
    const full = f >= 529.5, p = io(pr(f, 509, 516)), p2 = io(pr(f, 516, 525)), p3 = inC(pr(f, 524, 529.5)), r = { w: mix(mix(mix(420, 1210, p), 1560, p2), 1944, p3), h: mix(mix(mix(800, 700, p), 900, p2), 1094, p3) };
    const im = (c, src) => cover(c, src, full ? { x: -12, y: -7, w: 1944, h: 1094 } : { x: 960 - r.w / 2, y: 540 - r.h / 2, w: r.w, h: r.h }, 1 + Math.max(0, f - 516) * 0.0022, 0.05, 0.1);
    if (!full)
        stage(g, f, { glow: 0.12 });
    const x = 960 - r.w / 2, y = 540 - r.h / 2, rad = Math.min(r.w / 2, mix(210, 64, p)) * (1 - p3), sw = mix(100, 7, p);
    g.save();
    if (!full) {
        g.beginPath();
        g.roundRect(x, y, r.w, r.h, rad);
        g.clip();
    }
    if (f > 511.5 || full) {
        const wx = mix(x - 40, 1960, io(pr(f, 514, 526)));
        g.save();
        g.globalAlpha = full ? 1 : pr(f, 511.5, 513.5);
        im(g, IMG.sketch);
        g.save();
        g.beginPath();
        g.rect(0, 0, wx, H);
        g.clip();
        im(g, IMG.ipad);
        g.restore();
        if (wx < 1940 && f > 514) {
            g.fillStyle = 'rgba(255,255,255,.95)';
            g.fillRect(wx - 4, 0, 8, H);
            g.restore();
            glowDot(g, wx, 540, 900, ACC, 0.8);
            g.save();
        }
        g.restore();
    }
    g.restore();
    if (!full) {
        g.save();
        g.strokeStyle = WHITE;
        g.lineWidth = sw;
        g.globalAlpha = 1 - p3 * 0.8;
        g.beginPath();
        g.roundRect(x + sw / 2, y + sw / 2, r.w - sw, r.h - sw, Math.max(0, rad - sw / 2));
        g.stroke();
        brackets(g, { x: x - 34, y: y - 34, w: r.w + 68, h: r.h + 68 }, 20, 'rgba(255,255,255,.35)', 2.5);
        g.restore();
    }
    if (f > 527)
        tag(g, 'iPhone & iPad', 'phone', f, 529, true, 120, 940, 1.5);
}
function waterShot(c, f) { c.drawImage(shade('water', (f - 555) / 30 + 0.16, 1 + (f - 556) * 0.008, 0, -0.1, 0.06), 0, 0); tag(c, 'Memory leaks', 'memory', f, 558.5); }
const WALL = [
    [['Command line', 'terminal', 'black'], ['Website health', 'shield', 'paper'], ['Lighthouse', 'gauge', 'rider'], ['Weekly report', 'mail', 'blue'], ['Sitemap generator', 'sitemap', 'paper'], ['14 languages', 'type', 'globe']],
    [['Cloudflare & DNS', 'cloud', 'blue'], ['Open Graph checker', 'share', 'og'], ['SEO', 'search', 'black'], ['AI apps (MCP)', 'spark', 'paper'], ['Memory leaks', 'memory', 'water'], ['Code coverage', 'code', 'blue']],
    [['Core Web Vitals', 'pulse', 'perf'], ['Google indexing', 'search', 'blue'], ['Exposed secrets', 'lock', 'secret'], ['Ranking Intelligence', 'chart', 'eye'], ['Links', 'link', 'paper'], ['Hreflang', 'globe', 'black']],
    [['Impression check', 'eye', 'paper'], ['Branded PDF report', 'report', 'black'], ['Launch test plan', 'doc', 'blue'], ['iPhone & iPad', 'phone', 'phone'], ['Desktop and web', 'monitor', 'page'], ['Cloudflare security', 'shield', 'blue']],
];
const TW = 640, TH = 360;
function tile(name, ic, skin) {
    const id = 'tile:' + name, had = layers.get(id);
    if (had)
        return had;
    const c = layer(id, TW * 2, TH * 2);
    c.scale(2, 2);
    let ink = WHITE, tone = '#8cc8ff', shadeUp = true;
    const full = { x: 0, y: 0, w: TW, h: TH };
    if (skin === 'blue') {
        const q = c.createLinearGradient(0, 0, TW, TH);
        q.addColorStop(0, '#2997ff');
        q.addColorStop(1, '#0b57cf');
        c.fillStyle = q;
        c.fillRect(0, 0, TW, TH);
        tone = '#ffffff';
        shadeUp = false;
    }
    else if (skin === 'paper') {
        c.fillStyle = PAPER;
        c.fillRect(0, 0, TW, TH);
        c.strokeStyle = rgba(NAVY, 0.1);
        c.lineWidth = 1;
        c.beginPath();
        for (let x = 0; x < TW; x += 32) {
            c.moveTo(x, 0);
            c.lineTo(x, TH);
        }
        for (let y = 4; y < TH; y += 32) {
            c.moveTo(0, y);
            c.lineTo(TW, y);
        }
        c.stroke();
        ink = DEEP;
        tone = NAVY;
        shadeUp = false;
    }
    else if (skin === 'black') {
        c.fillStyle = '#0c0d10';
        c.fillRect(0, 0, TW, TH);
        tone = ACC;
        shadeUp = false;
    }
    else if (skin === 'secret') {
        secret(c);
        shadeUp = false;
    }
    else if (skin === 'eye')
        c.drawImage(shade('iris', 0.3, 1.05), 0, 0, TW, TH);
    else if (skin === 'globe')
        c.drawImage(shade('globe', 1.7, 1.1, 1), 0, 0, TW, TH);
    else if (skin === 'water')
        c.drawImage(shade('water', 0.55), 0, 0, TW, TH);
    else if (skin === 'phone') {
        const q = c.createLinearGradient(0, 0, TW, TH);
        q.addColorStop(0, '#0a1c44');
        q.addColorStop(1, '#0b57cf');
        c.fillStyle = q;
        c.fillRect(0, 0, TW, TH);
        c.save();
        c.beginPath();
        c.roundRect(452, 26, 164, 400, 24);
        c.clip();
        c.drawImage(IMG.phone, 452, 26, 164, 357);
        c.restore();
        c.strokeStyle = '#05070c';
        c.lineWidth = 7;
        c.beginPath();
        c.roundRect(452, 26, 164, 400, 24);
        c.stroke();
        shadeUp = false;
    }
    else if (skin === 'rider') {
        const l = layer('gq');
        gallop(l, 9);
        c.drawImage(l.canvas, 0, 0, TW, TH);
    }
    else
        cover(c, IMG[skin], full, 1, 0.2, 0);
    if (shadeUp) {
        const q = c.createLinearGradient(0, 120, 0, TH);
        q.addColorStop(0, 'rgba(0,6,20,0)');
        q.addColorStop(0.55, 'rgba(0,6,20,.9)');
        q.addColorStop(1, 'rgba(0,6,20,.97)');
        c.fillStyle = q;
        c.fillRect(0, 0, TW, TH);
    }
    else if (skin !== 'secret' && skin !== 'phone')
        icon(c, ic, 540, 100, 330, skin === 'paper' ? rgba(NAVY, 0.13) : 'rgba(255,255,255,.13)', 1.1);
    if (skin !== 'secret') {
        icon(c, ic, 62, shadeUp ? 238 : 72, shadeUp ? 62 : 84, tone, 2);
        text(c, name, 32, 326, { size: name.length > 17 ? 58 : 66, color: ink });
    }
    return c.canvas;
}
function secret(c) {
    c.fillStyle = '#05070d';
    c.fillRect(0, 0, TW, TH);
    const o = { size: 25, weight: 400, track: 0, color: 'rgba(150,185,235,.55)' };
    ['const config = {', '  region: "eu-west-1",', '  apiKey: "a91f************",', '  debug: false,', '};'].forEach((s, i) => { if (i === 2) {
        c.fillStyle = 'rgba(255,69,58,.22)';
        c.fillRect(24, 107, 430, 42);
        c.fillStyle = BAD;
        c.fillRect(24, 107, 5, 42);
    } text(c, s, 40, 56 + i * 40, { ...o, color: i === 2 ? '#ff8d85' : o.color, weight: i === 2 ? 600 : 400 }); });
    glowDot(c, 540, 128, 150, BAD, 0.35);
    icon(c, 'lock', 540, 128, 120, '#ff8d85', 1.9);
    text(c, 'Exposed secrets', 32, 326, { size: 66 });
}
function wall(c, f) {
    const z = f < 572 ? 3 : f < 584 ? mix(3, 1.16, io(pr(f, 571.5, 584))) : mix(1.16, 0.74, outC(pr(f, 584, 597))), rot = -0.125 * io(pr(f, 572, 582)), light = f >= 582.5, gap = 30, cw = TW + gap, ch = TH + gap + 14;
    c.fillStyle = light ? '#eceff4' : '#030408';
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(960, 540);
    c.rotate(rot);
    c.scale(z, z);
    c.translate(-pr(f, 580, 598) * 46, 0);
    for (let j = -2; j <= 2; j++)
        for (let i = -3; i <= 3; i++) {
            const slide = (j % 2 ? 1 : -1) * pr(f, 578, 600) * 60, x = i * cw - TW / 2 + slide * (j === 0 ? 0 : 1), y = j * ch - TH / 2, row = ((j + 2) % 4 + 4) % 4, col = ((i + 2) % 6 + 6) % 6, [n, ic, sk] = WALL[row][col];
            c.drawImage(tile(n, ic, sk), x, y, TW, TH);
            c.fillStyle = light ? NAVY : 'rgba(170,205,255,.8)';
            c.fillRect(x, y + TH + 17, TW - 40, 2);
            c.fillRect(x + TW - 24, y + TH + 11, 14, 14);
            if (f > 578 && f < 588 && hash(i, j, 3) > 0.62 && Math.floor(f / 2 + i) % 2) {
                c.save();
                c.globalCompositeOperation = 'difference';
                c.fillStyle = '#ffffff';
                c.fillRect(x, y, TW, TH);
                c.restore();
            }
        }
    c.restore();
    if (!light)
        vignette(c, 0.45);
}
const SOON = [['Amazon listing audit', 'box', '01'], ['Scheduled audits', 'clock', '02'], ['Batch audits', 'stack', '03']];
function card(i) {
    const id = 'card' + i, had = layers.get(id);
    if (had)
        return had;
    const c = layer(id, 1600, 1100);
    c.scale(2, 2);
    const [n, ic, no] = SOON[i];
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, 800, 550);
    const sky = c.createLinearGradient(0, 20, 0, 440);
    if (i === 1) {
        sky.addColorStop(0, '#0b57cf');
        sky.addColorStop(1, '#8fc6ff');
    }
    else {
        sky.addColorStop(0, i ? '#cfe4ff' : '#dfe9f8');
        sky.addColorStop(1, PAPER);
    }
    c.fillStyle = sky;
    c.fillRect(20, 20, 760, 416);
    c.save();
    c.beginPath();
    c.rect(20, 20, 760, 416);
    c.clip();
    c.drawImage(IMG['eng-' + ic], 20, -36, 760, 516);
    c.restore();
    c.fillStyle = ACC;
    c.fillRect(24, 462, 20, 20);
    text(c, n, 24, 527, { size: 54, color: DEEP });
    text(c, no, 54, 480, { size: 21, weight: 600, color: DEEP, track: 0 });
    text(c, 'COMING SOON', 776, 480, { size: 21, weight: 600, color: NAVY, align: 'right', track: 0.06 });
    return c.canvas;
}
function cardAt(c, i, x, y, rot, s, tin, tout) {
    const w = 800, h = 550, cell = 50, src = card(i);
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s, s);
    c.translate(-w / 2, -h / 2);
    if (tin >= 1 && tout <= 0) {
        c.shadowColor = 'rgba(0,0,0,.6)';
        c.shadowBlur = 50;
        c.shadowOffsetY = 22;
        c.drawImage(src, 0, 0, w, h);
        c.restore();
        return;
    }
    const BL = ['#2997ff', '#0b6be0', '#5cb2ff', '#0a55c4', '#8cc9ff'];
    for (let b = 0; b < h / cell; b++)
        for (let a = 0; a < w / cell; a++) {
            const n = hash(a, b, i), d = (a / 16) * 0.5 + (1 - b / 11) * 0.22 + n * 0.16, q = cl((tin * 1.5 - d) / 0.62), out = cl((tout * 1.45 - (b / 11) * 0.6 - n * 0.2) / 0.5);
            if (q <= 0 || out >= 1)
                continue;
            const k = outC(cl(q * 2)), bx = a * cell + (1 - k) * (420 + n * 260), by = b * cell + (1 - k) * (n - 0.75) * 360 + out * out * 240, sz = cell * (0.35 + 0.65 * k) * (1 - out * 0.7), pic = q > 0.62 + n * 0.25 && out <= 0;
            if (pic)
                c.drawImage(src, a * cell * 2, b * cell * 2, cell * 2, cell * 2, a * cell, b * cell, cell + 0.4, cell + 0.4);
            else {
                if (out > 0.02 && out < 0.35)
                    c.drawImage(src, a * cell * 2, b * cell * 2, cell * 2, cell * 2, bx, by, sz, sz);
                c.globalAlpha = out > 0 ? cl(out * 3) * (1 - out) : cl(q * 5);
                c.fillStyle = BL[Math.floor(hash(a, b, 9) * 5)];
                c.fillRect(bx + 1, by + 1, sz - 2, sz - 2);
                c.globalAlpha = 1;
            }
        }
    c.restore();
}
function soon(f) {
    stage(g, f, { glow: 0.13, grid: 1.5 });
    g.save();
    g.strokeStyle = 'rgba(120,175,255,.12)';
    g.lineWidth = 2;
    for (const r of [330, 470]) {
        g.beginPath();
        g.arc(960, 540, r + (f - 598) * 0.8, 0, 7);
        g.stroke();
    }
    g.restore();
    const a = io(pr(f, 610, 616)), b = io(pr(f, 620, 627)), out = (k) => pr(f, 639 + k * 0.6, 645.5), dr = (f - 598) * 0.0006;
    if (f < 598.2)
        return;
    cardAt(g, 0, mix(mix(960, 690, a), 385, b), mix(mix(540, 590, a), 610, b), mix(-0.07, -0.1, b) - dr, mix(mix(1.36, 1.0, a), 0.86, b), pr(f, 598, 607), out(0));
    if (f > 611)
        cardAt(g, 1, mix(1250, 950, b), mix(520, 400, b), mix(0.075, -0.012, b) + dr, mix(1.12, 0.86, b), pr(f, 611, 620), out(1));
    if (f > 622)
        cardAt(g, 2, 1520, 650, 0.095 + dr, 0.88, pr(f, 622, 631), out(2));
}
function tagline(f) {
    stage(g, f, { glow: 0.15 + 0.03 * Math.sin(f * 0.2), grid: 1 - pr(f, 645, 660) });
    const o = { size: 146 }, words = [['Every', 645], [' detail.', 651.5], [' Audited', 658.5]], k = 1 - (f - 645) * 0.0008;
    let done = '', x1 = 0;
    const parts = words.map(([w, at]) => { const x = width(done, o), ww = width(done + w, o) - x; done += w; return { w, at, x, ww }; });
    for (const q of parts)
        x1 += q.ww * outC(pr(f, q.at - 0.5, q.at + 3.5));
    x1 += 46 * pr(f, 664, 668);
    const out = pr(f, 693, 700), xs = 960 - x1 / 2, bx = { x: xs - 62, y: 418, w: x1 + 124, h: 244 };
    g.save();
    g.translate(960, 540);
    g.scale(k, k);
    g.translate(-960, -540);
    if (out < 0.3) {
        g.strokeStyle = `rgba(190,215,255,${0.28 * (1 - out * 3)})`;
        g.lineWidth = 2;
        g.strokeRect(bx.x, bx.y, bx.w, bx.h);
        g.beginPath();
        g.moveTo(bx.x - 100, 540);
        g.lineTo(bx.x - 26, 540);
        g.moveTo(bx.x + bx.w + 26, 540);
        g.lineTo(bx.x + bx.w + 100, 540);
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,.32)';
        g.beginPath();
        g.moveTo(bx.x + bx.w - 160, 408);
        g.lineTo(bx.x + bx.w - 146, 392);
        g.lineTo(bx.x + bx.w - 34, 392);
        g.lineTo(bx.x + bx.w - 48, 408);
        g.fill();
    }
    const col = pr(f, 693, 698);
    g.save();
    if (col > 0) {
        g.beginPath();
        const h = 210 * (1 - io(col)) + 5;
        g.rect(0, 540 - h / 2, W, h);
        g.clip();
    }
    for (const q of parts) {
        if (f < q.at)
            continue;
        const lead = q.w.startsWith(' ') ? width(' ', o) : 0, x = xs + q.x, p = io(pr(f, q.at + 1.5, q.at + 6.5)), grow = outC(pr(f, q.at, q.at + 1.6)), wx = x + lead - 12, ww = q.ww - lead + 24;
        text(g, q.w, x, 591, o);
        if (p < 1) {
            g.save();
            g.beginPath();
            g.rect(wx + ww * p, 540 - 88 * grow, ww * (1 - p), 176 * grow);
            g.clip();
            g.fillStyle = '#fff';
            g.fillRect(wx, 440, ww, 200);
            text(g, q.w, x, 591, { ...o, color: NIGHT });
            g.restore();
            glowDot(g, wx + ww * p, 540, 190, ACC, 0.9);
            g.fillStyle = ACC;
            g.fillRect(wx + ww * p - 4, 540 - 88 * grow, 8, 176 * grow);
        }
    }
    const d = pr(f, 663.5, 670);
    if (d > 0) {
        const dx = xs + x1 - 26;
        glowDot(g, dx, 580, mix(260, 55, outC(d)), ACC, mix(1, 0.5, d));
        g.fillStyle = ACC;
        const ds = 23 * back(cl(d * 1.6));
        g.fillRect(dx - ds / 2, 591 - 11.5 - ds / 2, ds, ds);
    }
    g.restore();
    if (col > 0.7 && f < 703) {
        g.fillStyle = 'rgba(200,228,255,.8)';
        for (let i = 0; i < 46; i++)
            if (hash(i, Math.floor(f)) > 0.42)
                g.fillRect(bx.x + 40 + (i * (bx.w - 80)) / 46, 538, 17, 4);
    }
    const T4 = [[611, 540], [844, 540], [1076, 540], [1309, 540]];
    [[bx.x, bx.y], [bx.x + bx.w, bx.y], [bx.x, bx.y + bx.h], [bx.x + bx.w, bx.y + bx.h]].forEach(([x, y], i) => { const m = io(pr(f, 697, 705)), order = [0, 3, 1, 2][i]; square(g, mix(x, T4[order][0], m), mix(y, T4[order][1], m) - Math.sin(m * 3.14) * 60 * (i % 2 ? 1 : -1), mix(9, 84, outC(pr(f, 694, 704))), ACC, 0.7); });
    g.restore();
}
const PATH = [
    [[611, 540], [500, 540], [350, 390], [350, 170], [820, 190], [900, 270], [930, 480]], [[844, 540], [844, 660], [700, 800], [380, 800], [380, 910], [860, 900], [925, 620]],
    [[1076, 540], [1076, 330], [1190, 210], [1500, 210], [1500, 420], [1180, 470], [990, 500]], [[1309, 540], [1470, 700], [1590, 700], [1590, 860], [1120, 860], [1040, 760], [995, 590]],
];
function along(p, t) {
    const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), tot = L.reduce((a, b) => a + b, 0);
    let d = cl(t) * tot;
    const trail = [p[0]];
    for (let i = 0; i < L.length; i++) {
        if (d <= L[i]) {
            const k = d / L[i], q = [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)];
            trail.push(q);
            return [q[0], q[1], trail];
        }
        d -= L[i];
        trail.push(p[i + 1]);
    }
    const e = p[p.length - 1];
    return [e[0], e[1], trail];
}
function sparks(f) {
    stage(g, f, { glow: 0.13 });
    PATH.forEach((p, i) => {
        const go = [706, 714, 721, 728][i], t = pr(f, go, 737), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, [x, y, tr] = along(p, e), hit = 1 - pr(f, go - 3, go + 4);
        if (t > 0) {
            g.save();
            g.lineJoin = 'round';
            const s = Math.max(0, tr.length - 4);
            g.strokeStyle = rgba(ACC, 0.35 * (1 - pr(f, 732, 737)));
            g.lineWidth = 2.5;
            g.beginPath();
            tr.slice(s).forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
            g.stroke();
            const q = tr[tr.length - 2], dl = Math.hypot(x - q[0], y - q[1]) || 1, m = Math.min(dl, 130), gr = g.createLinearGradient(x, y, x + ((q[0] - x) / dl) * m, y + ((q[1] - y) / dl) * m);
            gr.addColorStop(0, ACC);
            gr.addColorStop(1, rgba(ACC, 0));
            g.strokeStyle = gr;
            g.lineWidth = 13;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + ((q[0] - x) / dl) * m, y + ((q[1] - y) / dl) * m);
            g.stroke();
            g.restore();
        }
        if (hit > 0 && f > go - 3)
            glowDot(g, p[0][0], p[0][1], 420, ACC, 0.85 * hit);
        if (f < go + 3) {
            const a = 1 - pr(f, go, go + 3);
            g.strokeStyle = `rgba(225,240,255,${0.7 * a})`;
            g.lineWidth = 2.5;
            const s = 170 * outC(pr(f, 702, 706));
            g.strokeRect(p[0][0] - s / 2, 540 - s / 2, s, s);
        }
        square(g, x, y, t > 0 ? mix(84, 46, pr(t, 0, 0.12)) : 84, ACC, 0.65);
        if (t <= 0 && f > 703 && f < 712) {
            const k = Math.abs(Math.sin((f - 703 + i * 1.4) * 0.6));
            g.fillStyle = `rgba(255,255,255,${0.9 * k})`;
            g.fillRect(p[0][0] - 42, 540 - 20, 84, 40);
        }
    });
    if (f > 732) {
        const a = pr(f, 732, 737);
        glowDot(g, 960, 540, 520 * a, '#7cc4ff', a);
    }
}
function logo(f) {
    stage(g, f, { glow: 0.15, grid: 0.5, gx: 960, gy: 540 });
    const o = { size: 176, weight: 600, track: -0.055 }, s = 'Sightline', tw = width(s, o), size = 226, total = size + 20 + tw, slide = io(pr(f, 738, 744)), x0 = 960 - total / 2, mx = mix(960, x0 + size / 2, slide), y = 540, fl = 1 - pr(f, 737, 747);
    glowDot(g, mx, y, 520, ACC, 0.6 * fl + 0.1);
    mark(g, mx, y, size * back(pr(f, 736, 741)), { ring: outC(pr(f, 736, 748)), check: pr(f, 741, 748), handle: outC(pr(f, 738, 744)), box: pr(f, 744, 754) });
    reveal(g, s, x0 + size + 20, y + 63, o, f, 743, 1.25);
}
