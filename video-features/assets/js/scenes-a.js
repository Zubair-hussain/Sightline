"use strict";
function riderCell(f) { const i = Math.floor(((f * 0.82) % 12 + 12) % 12); return [(i % 4) * 1440, Math.floor(i / 4) * 1152]; }
function rider(c, f, x, y, w) { const [sx, sy] = riderCell(f); c.drawImage(IMG.rider, sx, sy, 1440, 1152, x, y, w, w * 0.8); }
function riderTint(id, f, x, y, w, body, ink) {
    const a = layer(id);
    rider(a, f, x, y, w);
    a.globalCompositeOperation = 'multiply';
    a.fillStyle = body;
    a.fillRect(0, 0, W, H);
    a.globalCompositeOperation = 'lighter';
    a.fillStyle = ink;
    a.fillRect(0, 0, W, H);
    a.globalCompositeOperation = 'destination-in';
    rider(a, f, x, y, w);
    return a.canvas;
}
const RANGE = [0, 210, 130, 96, 250, 190, 400, 60, 560, 205, 700, 90, 850, 230, 1010, 110, 1180, 20, 1320, 170, 1470, 80, 1600, 190, 1760, 50, 1920, 200];
function mountains(c, off, base, k, fill, ink) {
    c.save();
    for (const rep of [0, 1]) {
        c.save();
        c.translate(-((off % W) + W) % W + rep * W, base - 230 * k);
        c.beginPath();
        c.moveTo(0, 900);
        for (let i = 0; i < RANGE.length; i += 2)
            c.lineTo(RANGE[i], RANGE[i + 1] * k);
        c.lineTo(W, 900);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        c.strokeStyle = ink;
        c.lineWidth = 3;
        c.stroke();
        c.lineWidth = 2;
        c.globalAlpha *= 0.55;
        for (let i = 2; i < RANGE.length - 2; i += 4)
            for (let n = 0; n < 11; n++) {
                const px = RANGE[i], py = RANGE[i + 1] * k;
                c.beginPath();
                c.moveTo(px + n * 11 - 4, py + 12 + n * 9);
                c.lineTo(px + n * 11 - 62, py + 82 + n * 9);
                c.stroke();
            }
        c.restore();
    }
    c.restore();
}
function gallop(c, f) {
    const s = c.createLinearGradient(0, 0, 0, 900);
    s.addColorStop(0, '#041a52');
    s.addColorStop(0.42, '#0b52c4');
    s.addColorStop(0.75, '#4aa8ff');
    s.addColorStop(1, '#d9efff');
    c.fillStyle = s;
    c.fillRect(0, 0, W, H);
    const sun = c.createRadialGradient(1330, 690, 20, 1330, 690, 620);
    sun.addColorStop(0, 'rgba(255,255,255,.95)');
    sun.addColorStop(0.2, 'rgba(226,243,255,.6)');
    sun.addColorStop(1, 'rgba(120,190,255,0)');
    c.fillStyle = sun;
    c.fillRect(0, 0, W, H);
    mountains(c, f * 5, 800, 1, 'rgba(20,84,190,.55)', 'rgba(6,34,102,.65)');
    mountains(c, f * 11 + 700, 900, 0.62, 'rgba(9,48,128,.85)', 'rgba(3,20,66,.9)');
    c.fillStyle = '#04133a';
    c.fillRect(0, 930, W, 150);
    c.strokeStyle = 'rgba(120,185,255,.5)';
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i < 46; i++) {
        const x = W - (((i * 173 + f * 46) % 2300) + 2300) % 2300 + 100, y = 946 + hash(i) * 118, l = 40 + hash(i, 1) * 150;
        c.moveTo(x, y);
        c.lineTo(x + l, y);
    }
    c.stroke();
    c.save();
    c.globalAlpha = 0.5;
    c.filter = 'blur(12px)';
    c.fillStyle = '#000';
    c.beginPath();
    c.ellipse(1110, 944, 500, 15, 0, 0, 7);
    c.fill();
    c.restore();
    c.drawImage(riderTint('rid1', f, 480, -52, 1240, '#eef6ff', '#06205e'), 0, 0);
    dust(c, f, '#cfe7ff');
}
function dust(c, f, col) {
    c.save();
    c.fillStyle = col;
    for (let i = 0; i < 40; i++) {
        const a = ((f * 0.075 + hash(i)) % 1 + 1) % 1;
        c.globalAlpha = (1 - a) * 0.75;
        const s = 5 + hash(i, 2) * 12;
        c.fillRect(760 + hash(i, 5) * 170 - a * 620, 935 - a * 130 * hash(i, 7) - s, s, s);
    }
    c.restore();
}
const LANGS = [['en', -0.9, 0.42], ['fr', 0.55, 0.62], ['ar', 1.02, 0.18], ['ur', 0.72, -0.3], ['de', -0.18, 0.72], ['ja', -1.08, -0.12], ['es', -0.62, -0.52], ['x-default', 0.12, -0.02]];
function world(c, f, neon, zoom = 1, py = 0) {
    c.drawImage(shade('globe', f / 30 + 1, zoom, neon, 0.12, py), 0, 0);
    const cx = 960 - 0.12 * 540 * zoom, cy = 540 + py * 540 * zoom, R = 540 * zoom, pt = (a, b) => [cx + a * R * 0.98, cy - b * R * 0.98];
    c.save();
    c.lineWidth = 5;
    c.strokeStyle = neon > 0.5 ? '#7cc4ff' : '#ffffff';
    c.shadowColor = neon > 0.5 ? ACC : 'rgba(0,30,90,.6)';
    c.shadowBlur = neon > 0.5 ? 26 : 12;
    for (let i = 0; i < 7; i++) {
        const [x0, y0] = pt(LANGS[i][1], LANGS[i][2]), [x1, y1] = pt(LANGS[7][1], LANGS[7][2]);
        c.setLineDash([20, 13]);
        c.lineDashOffset = (i % 2 ? 1 : -1) * f * 5;
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 130 * zoom, x1, y1);
        c.stroke();
    }
    c.setLineDash([]);
    c.shadowBlur = 0;
    for (const [s, a, b] of LANGS) {
        const [x, y] = pt(a, b), o = { size: 46 * zoom, weight: 600, align: 'center', color: neon > 0.5 ? '#dff1ff' : DEEP, track: -0.01 }, w = width(s, o) + 48 * zoom;
        c.fillStyle = neon > 0.5 ? '#04122e' : '#ffffff';
        c.strokeStyle = neon > 0.5 ? ACC : NAVY;
        c.lineWidth = 4;
        c.beginPath();
        c.roundRect(x - w / 2, y - 38 * zoom, w, 76 * zoom, 38 * zoom);
        c.fill();
        c.stroke();
        text(c, s, x, y + 16 * zoom, o);
    }
    c.restore();
}
function eyeShot(c, f) {
    if (f < 6) {
        c.drawImage(shade('iris', f / 30, 0.86 + f * 0.012, 0, 0.03, 0.02), 0, 0);
        const b = c.createRadialGradient(150, 520, 40, 150, 520, 760);
        b.addColorStop(0, 'rgba(120,205,255,.95)');
        b.addColorStop(0.4, 'rgba(41,151,255,.55)');
        b.addColorStop(1, 'rgba(10,60,190,0)');
        c.fillStyle = b;
        c.fillRect(0, 0, W, H);
        c.save();
        c.globalAlpha = 0.4;
        c.filter = 'blur(18px)';
        c.drawImage(c.canvas, 0, 0);
        c.restore();
        vignette(c, 0.55);
        glowDot(c, 960, 550, 150, ACC, 0.5);
        mark(c, 966, 556, 92, { track: 'rgba(120,180,255,.35)' });
    }
    else if (f < 11) {
        const z = 1.18 + (f - 6) * 0.03;
        c.drawImage(shade('iris', f / 30, z), 0, 0);
        glowDot(c, 960, 540, 230, ACC, 0.55);
        mark(c, 968, 548, 190 * (z / 1.18), { track: 'rgba(120,180,255,.3)' });
    }
    else {
        const z = 1.4 + (f - 11) * 0.25, s = layer('ht', 240, 135, true);
        s.drawImage(shade('iris', f / 30, z), 0, 0, 240, 135);
        halftone(c, s, '#0a55d8', '#7cc6ff', 1.25, false);
        glowDot(c, 960, 540, 420, '#9ad4ff', 0.75);
        mark(c, 976, 556, 470 + (f - 11) * 120, { track: 'rgba(255,255,255,.35)', ringColor: '#ffffff', ink: '#ffffff' });
    }
}
function halftone(c, s, bg, dot, gain, invert) {
    const d = s.getImageData(0, 0, 240, 135).data, P = new Path2D();
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    for (let j = 0; j < 135; j++)
        for (let i = 0; i < 240; i++) {
            const k = (j * 240 + i) * 4;
            let v = (d[k] * 0.3 + d[k + 1] * 0.5 + d[k + 2] * 0.2) / 255;
            if (invert)
                v = 1 - v;
            const r = Math.sqrt(cl(v * gain)) * 5.4;
            if (r > 0.7) {
                const x = i * 8 + (j % 2 ? 8 : 4), y = j * 8 + 4;
                P.moveTo(x + r, y);
                P.arc(x, y, r, 0, 6.29);
            }
        }
    c.fillStyle = dot;
    c.fill(P);
}
function seoWord(f) {
    stage(g, f, { glow: 0.1 });
    const k = f < 33 ? 1 - (f - 26) * 0.006 : mix(0.958, 0.29, io(pr(f, 32.5, 38.5))), o = { size: 720, weight: 750, track: -0.07 }, s = 'SEO', total = width(s, o);
    g.save();
    g.translate(960, 540);
    g.scale(k, k);
    g.translate(-960, -540);
    brackets(g, { x: 960 - total / 2 - 60, y: 215, w: total + 120, h: 650 }, 26, 'rgba(255,255,255,.35)', 3);
    for (let i = 0; i < 3; i++) {
        const x = 960 - total / 2 + width(s.slice(0, i), o), p = outC(pr(f, 25.2 + i * 1.1, 28.6 + i * 1.1)), y = 802 - (1 - p) * 210, filled = f >= 27.5 + i * 1.5;
        if (p <= 0)
            continue;
        if (f >= 33) {
            text(g, s[i], x, y, { ...o, color: '#ffffff' });
            continue;
        }
        if (filled) {
            const l = layer('let');
            text(l, s[i], x, y, o);
            l.globalCompositeOperation = 'source-in';
            const w = width(s[i], o), r = { x: x - 60, y: 200, w: w + 120, h: 680 };
            if (i === 0)
                l.drawImage(shade('iris', f / 30, 0.78), r.x - 960 + r.w / 2, 0);
            else if (i === 1)
                l.drawImage(shade('globe', f / 30 + 1, 0.8, 0, 0, 0), r.x - 960 + r.w / 2, 0);
            else {
                const q = layer('gq');
                gallop(q, f);
                l.drawImage(q.canvas, r.x - 1080, -10, 1920, 1080);
            }
            g.drawImage(l.canvas, 0, 0);
        }
        setText(g, o);
        g.strokeStyle = filled ? 'rgba(255,255,255,.28)' : ACC;
        g.lineWidth = 3;
        g.strokeText(s[i], x, y);
    }
    g.restore();
}
function pill(c, w, h, bright) {
    glowDot(c, 960, 540, 780, ACC, 0.2 + bright * 0.4);
    c.fillStyle = bright > 0 ? `rgb(${41 + 90 * bright},${151 + 50 * bright},255)` : ACC;
    c.beginPath();
    c.roundRect(960 - w / 2, 540 - h / 2, w, h, h / 2);
    c.fill();
}
function button(f) {
    stage(g, f, { glow: 0.14 });
    const press = f < 52 ? 1 : f < 54.5 ? mix(1, 0.9, pr(f, 52, 54)) : mix(0.9, 1, back(pr(f, 54.5, 57))), k = mix(1.12, 0.96, outC(pr(f, 39, 52))) * press, shut = inC(pr(f, 57, 60.5));
    const w = mix(560, 120, shut) * k, h = mix(188, 120, shut) * k;
    if (f < 41) {
        const p = pr(f, 37.5, 41);
        text(g, 'SEO', 960, 616, { size: 209, weight: 750, align: 'center', track: -0.07 });
        g.fillStyle = ACC;
        for (let i = 0; i < 3; i++) {
            const bw = 314 * outC(p) * (1 - i * 0.12), y = 446 + i * 63;
            g.fillRect(646, y, bw, 63);
            g.fillRect(1274 - bw, y, bw, 63);
        }
        return;
    }
    const lit = f >= 53 ? 1 - pr(f, 54, 58) : 0;
    pill(g, w, h, lit);
    brackets(g, { x: 960 - w / 2 - 34, y: 540 - h / 2 - 34, w: w + 68, h: h + 68 }, 16, 'rgba(255,255,255,.4)', 2.5);
    if (shut < 0.25) {
        const o = { size: 108 * k }, tw = width('Run', o) + 86 * k, tx = 960 - tw / 2;
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.moveTo(tx, 540 - 34 * k);
        g.lineTo(tx + 58 * k, 540);
        g.lineTo(tx, 540 + 34 * k);
        g.fill();
        text(g, 'Run', tx + 86 * k, 540 + 39 * k, o);
        if (f > 54) {
            g.save();
            g.beginPath();
            g.roundRect(960 - w / 2, 540 - h / 2, w, h, h / 2);
            g.clip();
            const x = mix(500, 1500, pr(f, 54, 58)), s = g.createLinearGradient(x - 160, 0, x + 60, 0);
            s.addColorStop(0, 'rgba(255,255,255,0)');
            s.addColorStop(0.8, 'rgba(255,255,255,.75)');
            s.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = s;
            g.fillRect(x - 160, 400, 220, 300);
            g.restore();
        }
    }
    if (f >= 53)
        for (let i = 0; i < 26; i++) {
            const a = pr(f, 53 + hash(i) * 2, 60), r = 160 + a * 330, th = hash(i, 1) * 6.28, s = 13 * (1 - a);
            if (a > 0 && a < 1) {
                g.fillStyle = hash(i, 2) > 0.5 ? '#fff' : ACC;
                g.fillRect(960 + Math.cos(th) * r * 1.25, 540 + Math.sin(th) * r * 0.6, s, s);
            }
        }
    if (f < 59) {
        const p = outC(pr(f, 38.5, 52));
        cursor(g, mix(1700, 1105, p), mix(1010, 582, p) - Math.sin(p * 3.1) * 40, 104 * (press < 1 && f < 55 ? 0.9 : 1));
    }
}
function squareToMark(f) {
    stage(g, f, { glow: 0.17, gx: 1000 + (f - 60) * 8 });
    const c = [960, 540];
    if (f < 64) {
        square(g, c[0], c[1], mix(112, 58, outC(pr(f, 60, 63))) * (f > 62 ? mix(1, 1.25, pr(f, 62, 64)) : 1));
        brackets(g, { x: 870, y: 450, w: 180, h: 180 }, 16, 'rgba(255,255,255,.4)', 2.5);
        return;
    }
    const k = f < 76 ? 1 + (f - 70) * 0.003 : mix(1.02, 0.34, io(pr(f, 76, 82))), size = 420 * k, sp = outC(pr(f, 64, 66.5)), b = 210 * k;
    brackets(g, { x: 960 - b, y: 540 - b, w: b * 2, h: b * 2 }, 20 * k + 6, 'rgba(255,255,255,.4)', 2.5);
    glowDot(g, 1010, 500, 460 * k, ACC, 0.35);
    if (f < 70)
        for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
            if (f < 68 || x * y < 0)
                square(g, 960 + x * 118 * sp, 540 + y * 118 * sp, 40 * (1 - pr(f, 67, 70) * 0.6));
    const ring = outC(pr(f, 65, 71)), check = pr(f, 67.5, 72), handle = outC(pr(f, 66, 70));
    if (f < 72) {
        const n = f < 68 ? 26 : f < 70 ? 40 : 68, s = layer('px' + n, n, n);
        mark(s, n / 2, n / 2, n * 1.05, { ring, check, handle, track: 'rgba(0,0,0,0)' });
        g.imageSmoothingEnabled = false;
        g.drawImage(s.canvas, 960 - size / 2, 540 - size / 2, size, size);
        g.imageSmoothingEnabled = true;
    }
    else
        mark(g, 960 + 10 * k, 540 + 10 * k, size, {});
}
function command(f) {
    stage(g, f, { glow: 0.13, gx: 1250 - (f - 82) * 14 });
    const o = { size: 118 }, s = 'Audit website', tw = width(s, o), sh = f < 110 ? 1 : mix(1, 0.55, io(pr(f, 110, 115))), total = tw + 180, x0 = 960 - total / 2, slide = io(pr(f, 82, 86));
    g.save();
    g.globalAlpha = 1 - pr(f, 112, 115.5);
    g.translate(960, 540);
    g.scale(sh, sh);
    g.translate(-960, -540);
    mark(g, mix(960, x0 + 62, slide) + 4, 544, 143, {});
    reveal(g, s, x0 + 168, 583, o, f, 85, 0.55);
    const bw = mix(180, total + 90, slide);
    brackets(g, { x: 960 - bw / 2, y: 430, w: bw, h: 220 }, 18, 'rgba(255,255,255,.42)', 2.5);
    if (f >= 100) {
        const xs = x0 + 168 + width('Audit ', o) - 14, w = width('website', o) + 34, p = outC(pr(f, 100, 104));
        g.save();
        g.beginPath();
        g.rect(xs, 470, w * p, 152);
        g.clip();
        g.fillStyle = '#fff';
        g.fillRect(xs, 470, w, 152);
        text(g, 'website', xs + 14, 584, { ...o, color: NIGHT });
        g.restore();
        if (p < 1) {
            g.fillStyle = ACC;
            g.fillRect(xs + w * p, 470, 16, 152);
        }
    }
    if (f >= 103) {
        const p = outC(pr(f, 103, 109));
        g.fillStyle = 'rgba(255,255,255,.85)';
        for (let i = 0; i < 34; i++)
            if (i / 34 < p) {
                const x = x0 - 28 + i * ((total + 56) / 34);
                g.fillRect(x, 418, 17, 13);
                g.fillRect(x, 649, 17, 13);
            }
    }
    g.restore();
}
const NAMES = ['Performance', 'Code coverage', 'iPhone & iPad', 'Memory leaks', 'Website health', 'Broken links'];
const A = { x: -775, y: -172, w: 612, h: 344 }, B = { x: 163, y: -172, w: 612, h: 344 };
function frameBox(c, r, title, a) { c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(190,215,255,.22)'; c.lineWidth = 1.5; c.strokeRect(r.x, r.y, r.w, r.h); brackets(c, { x: r.x - 10, y: r.y - 10, w: r.w + 20, h: r.h + 20 }, 12, 'rgba(255,255,255,.5)', 2); c.fillStyle = ACC; c.fillRect(r.x, r.y - 45, 16, 16); text(c, title, r.x + 28, r.y - 29, { size: 30, weight: 500 }); c.restore(); }
const wipeAt = (f) => (f < 156 ? mix(0.02, 0.08, pr(f, 150, 156)) : f < 163 ? mix(0.08, 0.17, pr(f, 156, 163)) : f < 172 ? mix(0.17, 0.75, io(pr(f, 163, 172))) : mix(0.75, 0.89, outC(pr(f, 172, 183))));
function pipeline(c, f) {
    stage(c, f, { glow: 0.12, beams: 0.13 * pr(f, 140, 160), gx: 960 });
    const cx = f < 131 ? mix(-469, 0, io(pr(f, 123, 131))) : mix(0, 469, io(pr(f, 143, 156))), z = mix(1, 1.86, io(pr(f, 144, 157))) + pr(f, 157, 190) * 0.07;
    c.save();
    c.translate(960, 545);
    c.scale(z, z);
    c.translate(-cx, 0);
    if (f < 156) {
        const l = layer('pa');
        l.translate(960, 540);
        const w = A.w / 3;
        l.fillStyle = '#0a0e16';
        l.fillRect(A.x + 469 - 0, A.y, A.w, A.h);
        [IMG.page, IMG.phone, IMG.og].forEach((im, i) => cover(l, im, { x: A.x + 469 + i * w + 5, y: A.y + 34, w: w - 10, h: A.h - 68 }, 1.02, [0.12, 0.5, 0.95][i], 0.05));
        l.fillStyle = 'rgba(255,255,255,.7)';
        for (let i = 0; i < 26; i++) {
            l.fillRect(A.x + 469 + 8 + i * 23.4, A.y + 10, 12, 10);
            l.fillRect(A.x + 469 + 8 + i * 23.4, A.y + A.h - 20, 12, 10);
        }
        l.setTransform(1, 0, 0, 1, 0, 0);
        c.save();
        c.translate(-469 - 960, -540);
        pixels(c, l.canvas, { x: 960 + A.x + 469, y: 540 + A.y, w: A.w, h: A.h }, 22, pr(f, 114, 124), DIAG, [ACC, '#ffffff', '#15202f', '#0b52c4', '#bfe0ff'], 0.9);
        c.restore();
        frameBox(c, A, 'Your website', pr(f, 117, 121));
        if (f > 125) {
            const x = mix(A.x, A.x + A.w, pr(f, 125, 144));
            c.fillStyle = '#ff5a4d';
            c.fillStyle = ACC;
            c.fillRect(x - 2, A.y - 14, 4, A.h + 28);
            text(c, 'sightaud.com', A.x, A.y + A.h + 42, { size: 22, weight: 400, color: 'rgba(220,232,255,.65)', track: 0 });
        }
    }
    if (f > 127 && f < 156) {
        const p = pr(f, 128, 131), x0 = A.x + A.w + 14, x1 = B.x - 14;
        c.strokeStyle = 'rgba(200,225,255,.6)';
        c.lineWidth = 3;
        c.setLineDash([7, 7]);
        c.beginPath();
        c.moveTo(x0, 0);
        c.lineTo(mix(x0, x1, p), 0);
        c.stroke();
        c.setLineDash([]);
        const q = io(pr(f, 138, 145)), x = mix(x0, x1, q);
        c.strokeStyle = ACC;
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(x0, 0);
        c.lineTo(x, 0);
        c.stroke();
        glowDot(c, x, 0, 90, ACC, 0.95);
        square(c, x, 0, 18, '#dff1ff', 0);
    }
    if (f > 128) {
        const a = outC(pr(f, 128, 132));
        if (f < 156) {
            c.save();
            c.globalAlpha = a * (1 - pr(f, 148, 154));
            c.fillStyle = '#070b13';
            c.fillRect(B.x, B.y, B.w, B.h);
            mark(c, B.x + B.w / 2 + 3, -28, 150, {});
            text(c, 'Audit website', B.x + B.w / 2, 104, { size: 42, align: 'center' });
            c.restore();
        }
        frameBox(c, B, f < 155 ? 'Sightline app' : NAMES[Math.min(NAMES.length - 1, Math.floor((f - 155) / 5))], a);
        if (f >= 144) {
            const l = layer('pb');
            l.save();
            l.translate(960, 540);
            const r = { x: -B.w / 2, y: B.y, w: B.w, h: B.h };
            l.filter = 'grayscale(1) brightness(.82) contrast(.9)';
            cover(l, IMG.page, r);
            l.filter = 'none';
            const x = r.x + r.w * wipeAt(f);
            l.save();
            l.beginPath();
            l.rect(r.x, r.y, x - r.x, r.h);
            l.clip();
            cover(l, IMG.page, r);
            l.restore();
            if (f > 150) {
                for (let j = 0; j < 16; j++)
                    for (let i = 0; i < 4; i++)
                        if (hash(i, j, Math.floor(f / 2)) > 0.35 + i * 0.16) {
                            l.fillStyle = hash(i, j, 9) > 0.5 ? rgba(ACC, 0.42) : 'rgba(255,255,255,.55)';
                            l.fillRect(x + i * 21.5, r.y + j * 21.5, 21, 21);
                        }
            }
            l.restore();
            c.save();
            c.translate(469 - 960, -540);
            pixels(c, l.canvas, { x: 960 - B.w / 2, y: 540 + B.y, w: B.w, h: B.h }, 18, pr(f, 144, 156), UPR, ['#ffffff', ACC, '#0f1724', '#8fbfff', '#222c3b'], 0.6);
            c.restore();
            if (f > 152) {
                const px = B.x + B.w * wipeAt(f);
                c.save();
                c.shadowColor = ACC;
                c.shadowBlur = 26;
                c.fillStyle = '#ffffff';
                c.fillRect(px - 1.5, B.y - 6, 3, B.h + 12);
                c.restore();
                glowDot(c, px, 0, 60, ACC, 0.7);
                findings(c, f);
            }
            const v = wipeAt(f), n = 46;
            for (let i = 0; i < n; i++) {
                c.fillStyle = i / n < v ? ACC : 'rgba(255,255,255,.14)';
                c.fillRect(B.x + (i * (B.w - 84)) / n, B.y + B.h + 28, (B.w - 84) / n - 2.5, 7);
            }
            if (f > 150)
                text(c, `${Math.round(v * 100)}%`, B.x + B.w, B.y + B.h + 41, { size: 27, weight: 500, align: 'right', track: 0 });
        }
        if (f > 178) {
            const a2 = pr(f, 178, 183.5);
            c.save();
            c.globalCompositeOperation = 'lighter';
            const px = B.x + B.w * 0.89;
            glowDot(c, px, 40, 70 + 260 * a2, BAD, a2);
            c.translate(px, 40);
            c.scale(1, 0.05);
            glowDot(c, 0, 0, 620 * a2, '#ffd0c8', a2);
            c.restore();
        }
    }
    c.restore();
}
function findings(c, f) {
    const list = [[0.14, 0.12, 0.27, 0.18, 164, GOOD], [0.14, 0.42, 0.37, 0.07, 167, ACC], [0.55, 0.13, 0.33, 0.46, 170, '#ffb340'], [0.6, 0.62, 0.3, 0.2, 175, BAD]];
    for (const [x, y, w, h, at, col] of list) {
        const p = outC(pr(f, at, at + 4));
        if (p <= 0)
            continue;
        const e = (1 - p) * 16;
        c.save();
        c.globalAlpha = p;
        brackets(c, { x: B.x + x * B.w - e, y: B.y + y * B.h - e, w: w * B.w + e * 2, h: h * B.h + e * 2 }, 12, col, 3);
        c.fillStyle = col;
        c.fillRect(B.x + x * B.w - e - 5, B.y + y * B.h - e - 5, 10, 10);
        c.restore();
    }
}
function error404(f) {
    const st = (c) => stage(c, f, { color: '#ff3b30', glow: mix(0.34, 0.2, pr(f, 190, 230)), beams: 0.12, gx: 960 + Math.sin(f * 0.09) * 260, gy: 500, grid: 0.6 });
    st(g);
    const size = f < 194 ? 640 : mix(640, 420, outC(pr(f, 194, 203))) * (f > 228 ? mix(1, 0.82, io(pr(f, 228, 235))) : 1 - (f - 203) * 0.0012), y = mix(768, 600, outC(pr(f, 194, 203)));
    const l = layer('t4');
    text(l, '404', 960, y, { size, weight: 600, align: 'center', color: BAD, track: -0.078 });
    if (f < 236.5) {
        const gl = f > 228 ? 1 : 0;
        if (gl)
            slices(g, l.canvas, y - size * 0.76, y + 20, 9, 26 + (f - 228) * 5, Math.floor(f));
        else
            g.drawImage(l.canvas, 0, 0);
        if (f > 233) {
            g.fillStyle = '#fff';
            const h = mix(size * 0.42, 10, pr(f, 233, 237));
            g.fillRect(660, y - size * 0.36 - h, 600, 5);
            g.fillRect(660, y - size * 0.36 + h, 600, 5);
        }
    }
    else {
        const p = pr(f, 236.5, 240);
        g.fillStyle = PAPER;
        glowDot(g, 960, 480, 700, BAD, 0.5);
        const w = mix(620, W, outC(p)), h = mix(8, 84, p);
        g.fillRect(960 - w / 2, 500 - h / 2, w, h);
    }
    if (f > 198 && f < 234) {
        const o = { size: 76 }, s = 'Broken link found', w = width(s, o), x = 960 - w / 2;
        g.save();
        g.globalAlpha = 1 - pr(f, 229, 233);
        reveal(g, s, x, 790, o, f, 199, 0.5, BAD);
        for (const sx of [-1, 1]) {
            const px = 960 + sx * (w / 2 + 88 - (1 - outC(pr(f, 200, 205))) * 60);
            hatch(g, px + 60 * sx, 763, rgba(BAD, 0.9));
        }
        crosses(g, { x: 520, y: 236, w: 880, h: 428 }, 'rgba(255,255,255,.45)');
        g.restore();
    }
    if (f < 196) {
        const s = layer('ex');
        pipeline(s, 184);
        s.globalCompositeOperation = 'source-over';
        shatter(g, s.canvas, { x: 340, y: 150, w: 1240, h: 790 }, 19, pr(f, 184.5, 197));
    }
}
function fixes(c, f) {
    if (f < 245) {
        stage(c, f, { color: '#ff3b30', glow: 0.2 });
        const h = mix(84, 1090, io(pr(f, 240, 245)));
        c.fillStyle = PAPER;
        c.fillRect(0, 540 - h / 2 - (1 - pr(f, 240, 245)) * 40, W, h);
        if (h < 900) {
            c.fillStyle = rgba(ACC, 0.5);
            c.fillRect(0, 540 + h / 2 - 44, W, 4);
        }
        return;
    }
    paper(c);
    const o = { size: 150, color: NIGHT }, s = 'Every fix explained', tw = width(s, o), n = cl((f - 245) / 1.05, 0, s.length), grown = width(s.slice(0, Math.ceil(n)), o), togW = 282, tp = back(pr(f, 268, 274)), total = mix(grown, tw + togW + 64, io(pr(f, 266, 274)));
    const zoom = f < 286 ? 1 + (f - 245) * 0.0011 : 1.045 + 26 * inC(pr(f, 286, 298)), xt = 960 - total / 2, tx = xt + tw + 64 + togW / 2, ty = 540;
    const kx = mix(960, tx - 60, pr(f, 284, 290)), on = io(pr(f, 275, 280));
    c.save();
    c.translate(960, 540);
    c.scale(zoom, zoom);
    c.translate(-kx, -540);
    reveal(c, s, xt, 594, o, f, 246, 1.08);
    const u = ((f - 250) / 16) % 1.25, ux = xt + tw * cl(u), uw = tw * 0.32 * Math.sin(Math.PI * cl(u));
    if (f > 250 && f < 284) {
        c.fillStyle = ACC;
        c.fillRect(ux - uw / 2, 646, uw, 5);
    }
    if (tp > 0) {
        c.save();
        c.translate(tx, ty);
        c.scale(tp, tp);
        c.fillStyle = '#c9cfdb';
        c.beginPath();
        c.roundRect(-togW / 2, -74, togW, 148, 74);
        c.fill();
        c.globalAlpha = on;
        c.fillStyle = ACC;
        c.beginPath();
        c.roundRect(-togW / 2, -74, togW, 148, 74);
        c.fill();
        c.globalAlpha = 1;
        if (f > 279 && f < 288) {
            const x = mix(-150, 170, pr(f, 279, 287)), sh = c.createLinearGradient(x - 90, 0, x, 0);
            sh.addColorStop(0, 'rgba(255,255,255,0)');
            sh.addColorStop(1, 'rgba(255,255,255,.6)');
            c.save();
            c.beginPath();
            c.roundRect(-togW / 2, -74, togW, 148, 74);
            c.clip();
            c.fillStyle = sh;
            c.fillRect(x - 90, -74, 90, 148);
            c.restore();
        }
        c.fillStyle = '#fff';
        c.shadowColor = 'rgba(0,20,70,.3)';
        c.shadowBlur = 14;
        c.beginPath();
        c.arc(mix(-67, 67, on), 0, 61, 0, 7);
        c.fill();
        c.restore();
    }
    if (f > 274 && f < 286)
        brackets(c, { x: xt - 44, y: 424, w: total + 88, h: 252 }, 20, rgba(NAVY, 0.45), 2.5);
    c.restore();
}
function brokenFixed(f) {
    const x = mix(-420, 2500, io(pr(f, 303, 314))), lean = 190;
    const left = (c) => {
        stage(c, f, { glow: 0.24, gx: 1250 });
        const o = { size: 350, weight: 600, track: -0.07 }, s = 'Passed', w = width(s, o), k = f < 320 ? 1 : mix(1, 0.5, inC(pr(f, 320, 326))), x0 = 960 - (w + 330) / 2;
        const l = layer('fx');
        l.save();
        l.translate(960, 540);
        l.scale(k, k);
        l.translate(-960, -540);
        for (let i = 0; i < 6; i++) {
            const p = pr(f, 303.5 + i, 309.5 + i);
            if (p <= 0)
                continue;
            const xx = x0 + width(s.slice(0, i), o), dy = (1 - back(p)) * 110;
            text(l, s[i], xx + 7 * (1 - p) * 3, 666 + dy + 22 * (1 - p), { ...o, color: ACC });
            text(l, s[i], xx, 666 + dy, o);
        }
        const q = pr(f, 310, 317);
        if (q > 0) {
            const cx = x0 + w + 210;
            glowDot(l, cx, 540, 420, ACC, 0.45 * q);
            l.fillStyle = ACC;
            l.beginPath();
            l.arc(cx, 540, 122 * back(q), 0, 7);
            l.fill();
            l.strokeStyle = '#fff';
            l.lineWidth = 27;
            l.lineCap = 'round';
            l.lineJoin = 'round';
            const a = cl(q * 2.4 - 0.8), b = cl(q * 2.4 - 1.4);
            if (a > 0) {
                l.beginPath();
                l.moveTo(cx - 54, 544);
                l.lineTo(cx - 54 + 38 * a, 544 + 38 * a);
                if (b > 0)
                    l.lineTo(cx - 16 + 72 * b, 582 - 78 * b);
                l.stroke();
            }
        }
        l.restore();
        if (f > 321)
            slices(c, l.canvas, 380, 700, 8, 22 * pr(f, 320, 325), Math.floor(f));
        else
            c.drawImage(l.canvas, 0, 0);
    };
    if (f < 316) {
        g.fillStyle = ACC;
        g.fillRect(0, 0, W, H);
        const gr = g.createRadialGradient(960, 500, 100, 960, 540, 1150);
        gr.addColorStop(0, 'rgba(120,195,255,.45)');
        gr.addColorStop(1, 'rgba(0,70,190,.35)');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        const k = mix(1.18, 1, outC(pr(f, 298, 303))), o = { size: 360 * k, weight: 600, align: 'center', color: NIGHT, track: -0.07 };
        text(g, 'Failing', 960, 540 + 128 * k, o);
        const p = outC(pr(f, 300.5, 304.5)), w = width('Failing', { ...o, align: 'left' }) + 130;
        g.fillStyle = '#fff';
        g.beginPath();
        g.moveTo(960 - w / 2, 552);
        g.lineTo(960 - w / 2 + w * p, 528);
        g.lineTo(960 - w / 2 + w * p, 550);
        g.lineTo(960 - w / 2, 566);
        g.fill();
        slant(g, x, lean, true, () => left(g));
        slantEdge(g, x, lean, '#ffffff', 14);
    }
    else if (f < 325)
        left(g);
    else {
        stage(g, f, { glow: 0.13 });
        const p = pr(f, 325, 330), w = mix(620, 70, io(p)), h = mix(84, 70, p);
        glowDot(g, 960, 540, 420, ACC, 0.25);
        g.fillStyle = '#fff';
        g.fillRect(mix(960, 645, io(p)) - w / 2, 540 - h / 2, w, h);
    }
}
function auditReport(f) {
    stage(g, f, { glow: 0.14 + 0.05 * Math.sin((f - 330) * 0.45) });
    const o = { size: 90 }, s = 'Audit report', w = width(s, o), x = 960 - (w + 122) / 2, pulse = 0.35 + 0.45 * Math.abs(Math.sin((f - 330) * 0.23));
    glowDot(g, x + 38, 540, 190, ACC, pulse * outC(pr(f, 329, 333)));
    mark(g, x + 42, 544, 108 * back(pr(f, 329, 334)), { ring: pr(f, 330, 350) });
    reveal(g, s, x + 122, 571, o, f, 331, 0.5);
    const bw = (w + 210) * outC(pr(f, 330, 335));
    brackets(g, { x: 960 - bw / 2, y: 452, w: bw, h: 180 }, 18, 'rgba(255,255,255,.42)', 2.5);
    const p = pr(f, 334, 352), px = mix(x, x + w + 122, io(p));
    const tr = g.createLinearGradient(px - 420, 0, px, 0);
    tr.addColorStop(0, rgba(ACC, 0));
    tr.addColorStop(1, ACC);
    g.fillStyle = tr;
    g.fillRect(Math.max(x, px - 420), 606, px - Math.max(x, px - 420), 4);
    glowDot(g, px, 608, 60, '#9fd2ff', 0.95);
}
