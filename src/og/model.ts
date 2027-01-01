/** Runs the Sightline OG model: a title in, its topic, mood and colour out. No other software needed. */
import { features } from './features.js';
import { CONFIG, WEIGHTS } from './weights.js';
import { labToHex } from './colour.js';

export interface Reading {
  topic: string; topicSure: number;
  mood: string; moodSure: number;
  /** Topics from most to least likely. */
  topics: { name: string; p: number }[];
  /** The colour the text asks for, when it names one. */
  colour: string | null;
}

interface Tensor { shape: number[]; data: Float32Array }
let tensors: Record<string, Tensor> | null = null;

function load(): Record<string, Tensor> {
  const raw = atob(WEIGHTS);
  const bytes = new Int8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i) << 24 >> 24;
  return Object.fromEntries(Object.entries(CONFIG.tensors).map(([name, t]) => {
    const n = t.shape.reduce((a, b) => a * b, 1);
    return [name, { shape: t.shape, data: Float32Array.from(bytes.subarray(t.offset, t.offset + n), (v) => v * t.scale) }];
  }));
}

function linear(name: string, x: Float32Array): Float32Array {
  const w = tensors![`${name}.weight`]!; const b = tensors![`${name}.bias`]!;
  const [rows, cols] = w.shape as [number, number];
  const y = new Float32Array(rows);
  for (let r = 0; r < rows; r++) { let s = b.data[r]!; for (let c = 0; c < cols; c++) s += w.data[r * cols + c]! * x[c]!; y[r] = s; }
  return y;
}

const softmax = (x: Float32Array): number[] => { const m = Math.max(...x); const e = [...x].map((v) => Math.exp(v - m)); const s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };

/** The raw outputs, used by the test that compares this with the training code. */
export function forward(text: string): { topic: Float32Array; mood: Float32Array; colour: Float32Array } {
  tensors ??= load();
  const emb = tensors['emb.weight']!; const dim = emb.shape[1]!;
  const ids = features(text); if (!ids.length) ids.push(0);
  const x = new Float32Array(dim);
  for (const id of ids) { const at = (id % CONFIG.buckets) * dim; for (let d = 0; d < dim; d++) x[d]! += emb.data[at + d]!; }
  for (let d = 0; d < dim; d++) x[d]! /= ids.length;
  const hid = linear('hid', x).map((v) => Math.max(0, v));
  return { topic: linear('top', hid), mood: linear('mood', hid), colour: linear('col', hid) };
}

export function read(text: string): Reading {
  const o = forward(text);
  const topics = softmax(o.topic).map((p, i) => ({ name: CONFIG.topics[i]!, p })).sort((a, b) => b.p - a.p);
  const moods = softmax(o.mood).map((p, i) => ({ name: CONFIG.moods[i]!, p })).sort((a, b) => b.p - a.p);
  return {
    topic: topics[0]!.name, topicSure: topics[0]!.p, mood: moods[0]!.name, moodSure: moods[0]!.p, topics,
    colour: o.colour[0]! > 0 ? labToHex(o.colour[1]!, o.colour[2]!, o.colour[3]!) : null,
  };
}
