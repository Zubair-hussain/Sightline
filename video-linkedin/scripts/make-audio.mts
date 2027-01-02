/** Composes the soundtrack from the film's own cue times, so there is no track to license. Run after `npm run build`. */
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

interface Cues {
  LENGTH: number; CUE: Record<'chart' | 'fix' | 'ways' | 'logo', number>; ORDER: number[]; LEAVE: (k: number) => number; TRAVEL: number;
  FINDING: { at: number }[]; WAY_AT: number[]; AUDITS: { score: number }[]; HEALTHY: number;
}
const film = runInNewContext(readFileSync('assets/js/data.js', 'utf8') + ';({LENGTH,CUE,ORDER,LEAVE,TRAVEL,FINDING,WAY_AT,AUDITS,HEALTHY})') as Cues;
const RATE = 48000, seconds = film.LENGTH / 30, n = Math.round(seconds * RATE);
const left = new Float64Array(n), right = new Float64Array(n);
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function add(at: number, length: number, pan: number, wave: (t: number) => number): void {
  const start = Math.round(at * RATE), end = Math.min(n, start + Math.round(length * RATE));
  for (let i = Math.max(0, start); i < end; i++) { const v = wave((i - start) / RATE); left[i] += v * Math.cos((pan + 1) * Math.PI / 4); right[i] += v * Math.sin((pan + 1) * Math.PI / 4); }
}
/** A soft marimba-like note, with two quiet echoes. */
function pluck(frame: number, midi: number, gain: number, pan = 0, decay = 5): void {
  const f = hz(midi);
  [[0, 1], [0.25, 0.28], [0.5, 0.1]].forEach(([d, k], e) => add(frame / 30 + d, 1.4, e % 2 ? -pan : pan, (t) =>
    gain * k * Math.min(1, t / 0.003) * Math.exp(-decay * t) * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.exp(-14 * t) * Math.sin(8 * Math.PI * f * t))));
}
/** Two bars of a warm held chord. */
function pad(at: number, length: number, notes: number[], gain: number): void {
  notes.forEach((m, i) => [-0.0016, 0.0016].forEach((detune, side) => {
    const f = hz(m) * (1 + detune);
    add(at, length + 1, side ? 0.6 : -0.6, (t) => gain * Math.min(1, t / 0.9) * Math.min(1, Math.max(0, (length + 1 - t) / 1.2)) *
      (Math.sin(2 * Math.PI * f * t + i) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t)));
  }));
}

// D major: I, vi, IV, V, four seconds each, resolving on the logo at 24 s.
const chords = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 55, 59, 66], [45, 57, 61, 64], [50, 57, 62, 66], [43, 55, 59, 62], [50, 57, 62, 66, 69]];
chords.forEach((c, i) => pad(i * 4, 4, c, 0.03));
// A quiet heartbeat on every beat and a light shaker between, until the logo lands.
for (let b = 2; b < film.CUE.logo / 15; b++) {
  add(b * 0.5, 0.3, 0, (t) => 0.16 * Math.exp(-16 * t) * Math.sin(2 * Math.PI * (48 * t + 3.2 * (1 - Math.exp(-30 * t)))));
  let s = b * 7919 + 1; add(b * 0.5 + 0.25, 0.06, b % 2 ? 0.3 : -0.3, (t) => { s = (s * 16807) % 2147483647; return 0.012 * Math.exp(-70 * t) * (s / 1073741823 - 1); });
}
// Each dot reaching the page: healthy results step up the scale, the others answer lower.
const high = [74, 76, 78, 81, 86], low = [62, 64, 66, 69, 64]; let h = 0, l = 0;
film.ORDER.forEach((row, k) => { const good = film.AUDITS[row].score >= film.HEALTHY; pluck(film.LEAVE(k) + film.TRAVEL, good ? high[h++] : low[l++], good ? 0.15 : 0.18, good ? 0.35 : -0.35); });
// The ten lines straightening into the chart.
[62, 64, 66, 69, 71, 74, 76, 78, 81, 86].forEach((m, i) => pluck(film.CUE.chart + 30 + i * 3.75, m, 0.07, i / 5 - 1, 7));
film.FINDING.forEach((x, i) => pluck(x.at, [66, 69, 74][i], 0.17, 0)); pluck(film.FINDING[2].at + 7.5, 81, 0.12, 0.3);
film.WAY_AT.forEach((at, i) => pluck(at, [69, 74, 78][i], 0.16, i * 0.4 - 0.4));
[50, 62, 69, 74, 78, 86].forEach((m, i) => pluck(film.CUE.logo + 30 + i * 1.2, m, 0.14, i / 3 - 0.8, 2.2));

const fadeFrom = n - 1.6 * RATE, drive = 1.25, pcm = Buffer.alloc(44 + n * 4);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22);
pcm.writeUInt32LE(RATE, 24); pcm.writeUInt32LE(RATE * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { const k = i > fadeFrom ? (n - i) / (1.6 * RATE) : 1; pcm.writeInt16LE(Math.round(Math.tanh(left[i] * drive) * k * 32000), 44 + i * 4); pcm.writeInt16LE(Math.round(Math.tanh(right[i] * drive) * k * 32000), 46 + i * 4); }
writeFileSync('assets/audio/sound.wav', pcm);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'assets/audio/sound.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-b:a', '192k', 'assets/audio/sound.mp3']);
rmSync('assets/audio/sound.wav');
console.log(`sound.mp3: ${seconds} s`);
