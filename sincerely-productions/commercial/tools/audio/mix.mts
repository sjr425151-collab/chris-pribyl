// Sincerely Productions — final mix. Runs only once the ElevenLabs narration exists; nothing in the
// picture is re-rendered or regenerated.
//
//   npm run mix
//
// Input (production/voiceover/), any format ffmpeg reads, either:
//   - one file per line:   01  02a 02b 02c  03a 03b   (e.g. 01.wav, 02a.wav …)
//     or one file per sentence: 01, 02 (the three phrases), 03 (both words), cut at their pauses;
//   - or one continuous take with production/voiceover/cuts.json, the explicit cut map:
//     { "take": "file.wav", "lines": { "01": { "cut": [in, out], "at": filmTime, "gain": dB? }, … } }
//     Each cut sits inside a pause of the take; the piece's first syllable lands at `at`.
//     A key may be a line (02a) or a whole sentence (02): a sentence is placed uncut, keeping the
//     read's own phrasing (use it when the take's pauses already suit the picture).
//   - or one continuous take alone (any single file), cut at its 5 longest pauses.
// Optional production/voiceover/offsets.json: { "02b": 0.06 } nudges a line (s).
//
// Without a cut map each line's first syllable lands at its window in src/film/timing.ts (VO_LINES).
// Nothing is ever time-stretched. The voice is cleaned (high-pass, level), the music and sound design
// duck under it (the score is already carved in the voice band), and the sum is mastered for Reels:
// -14 LUFS integrated, true peak <= -1.3 dBTP in the WAV, so the AAC encode stays <= -1.0 dBTP.
//
// Reads  public/audio/stems/music.wav, sfx.wav   (from npm run score)
// Writes public/audio/stems/voice.wav           (the placed voice, the third stem)
//        public/audio/sincerely-mix.wav         (the final mix; render with --props='{"audio":"mix"}')
//
// Adapted from Spotlight Marketing's own production tooling (technique only; no client content).

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DURATION_S, VO, VO_LINES } from "../../src/film/timing.ts";
import { N, SR, bus, dB, ebur128, filt, limit, lufs, maxAhead, readAudio, sec, smooth, writeWav24 } from "./dsp.mts";
import type { Bus } from "./dsp.mts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
// VO_DIR and MIX_OUT_DIR override the paths (used to test the pipeline without touching the deliverables).
const VO_DIR = process.env.VO_DIR ?? join(ROOT, "production/voiceover");
const STEMS = join(ROOT, "public/audio/stems");
const OUT_DIR = process.env.MIX_OUT_DIR;
const OUT = OUT_DIR ? join(OUT_DIR, "sincerely-mix.wav") : join(ROOT, "public/audio/sincerely-mix.wav");
const OUT_VOICE = OUT_DIR ? join(OUT_DIR, "voice.wav") : join(STEMS, "voice.wav");

const IDS: string[] = VO_LINES.map((l) => l.id);
/** Sentences that may arrive as one file and are cut at their pauses into these lines. */
const GROUPS: Record<string, string[]> = { "01": ["01"], "02": ["02a", "02b", "02c"], "03": ["03a", "03b"] };

const TARGET_LUFS = -14;
const TP_MAX = -1.3; // the AAC encode adds a few tenths; the delivered MP4 must stay <= -1.0 dBTP
const VOICE_LUFS = -17; // the voice sits above the bed (bed stems are at -20 LUFS)
const DUCK_MUSIC_DB = -6; // the score is already carved in the voice band
const DUCK_SFX_DB = -3;

// ------------------------------------------------------------------ input

const AUDIO_EXT = new Set([".wav", ".aif", ".aiff", ".flac", ".mp3", ".m4a"]);
if (!existsSync(VO_DIR)) {
  console.error(`No narration yet: put the ElevenLabs files in ${VO_DIR} (see production/narration-script.md). Nothing was mixed.`);
  process.exit(1);
}
const files = readdirSync(VO_DIR).filter((f) => AUDIO_EXT.has(extname(f).toLowerCase()));
if (files.length === 0) {
  console.error(`No audio files in ${VO_DIR}. Nothing was mixed.`);
  process.exit(1);
}
const offsets: Record<string, number> = existsSync(join(VO_DIR, "offsets.json")) ? JSON.parse(readFileSync(join(VO_DIR, "offsets.json"), "utf8")) : {};

const mono = (b: Bus) => b.L.map((v, i) => 0.5 * (v + b.R[i]));

/** Frame levels (dBFS, 10 ms) of a mono signal. */
function levels(x: Float32Array) {
  const hop = sec(0.01);
  const out = new Float32Array(Math.ceil(x.length / hop));
  for (let f = 0; f < out.length; f++) {
    let s = 0;
    const a = f * hop, b = Math.min(x.length, a + hop);
    for (let i = a; i < b; i++) s += x[i] * x[i];
    out[f] = 10 * Math.log10(s / Math.max(1, b - a) + 1e-12);
  }
  return out;
}

/** Splits a recording into `parts` phrases at its longest pauses; returns [start, end] sample ranges. */
function split(x: Float32Array, parts: number): [number, number][] {
  const lv = levels(x);
  const top = Math.max(...lv);
  const thr = Math.max(-50, top - 36);
  const on = Array.from(lv, (v) => v > thr);
  const runs: [number, number][] = [];
  for (let f = 0; f < on.length; f++) {
    if (!on[f]) continue;
    let g = f;
    while (g + 1 < on.length && on[g + 1]) g++;
    runs.push([f, g + 1]);
    f = g;
  }
  if (runs.length < parts) throw new Error(`found ${runs.length} phrases, expected ${parts}: record clearer pauses, or supply one file per line`);
  const gaps = runs.slice(1).map((r, i) => ({ i, len: r[0] - runs[i][1] }));
  const keep = new Set(gaps.sort((a, b) => b.len - a.len).slice(0, parts - 1).map((g) => g.i));
  const segs: [number, number][] = [];
  let start = runs[0][0];
  for (let i = 0; i < runs.length; i++) {
    if (i === runs.length - 1 || keep.has(i)) {
      segs.push([start, runs[i][1]]);
      if (i + 1 < runs.length) start = runs[i + 1][0];
    }
  }
  const hop = sec(0.01);
  return segs.map(([a, b]) => [Math.max(0, a * hop - sec(0.04)), Math.min(x.length, b * hop + sec(0.12))]);
}

/** A segment with short fades so cuts never click. */
function cut(x: Float32Array, [a, b]: [number, number]) {
  const y = x.slice(a, b);
  const fi = Math.min(sec(0.01), y.length >> 2), fo = Math.min(sec(0.06), y.length >> 2);
  for (let i = 0; i < fi; i++) y[i] *= i / fi;
  for (let i = 0; i < fo; i++) y[y.length - 1 - i] *= i / fo;
  return y;
}

const lines = new Map<string, Float32Array>();
const placeAt = new Map<string, number>(); // film time of each piece's first syllable (cut-map mode)
/** What gets placed: a single line, or (cut-map mode) a whole sentence covering several lines. */
type Piece = { key: string; ids: string[] };
let pieces: Piece[] = IDS.map((id) => ({ key: id, ids: [id] }));
const CUTS = join(VO_DIR, "cuts.json");
const byId = new Map(files.map((f) => [f.slice(0, -extname(f).length).toLowerCase(), f]));
if (existsSync(CUTS)) {
  const map = JSON.parse(readFileSync(CUTS, "utf8")) as { take: string; lines: Record<string, { cut: [number, number]; at: number; gain?: number }> };
  const x = mono(readAudio(join(VO_DIR, map.take)));
  pieces = [];
  for (const [g, ids] of Object.entries(GROUPS)) {
    const keys = map.lines[g] ? [g] : ids;
    for (const key of keys) {
      const l = map.lines[key];
      if (!l) throw new Error(`cuts.json has no line ${key} (or the whole sentence ${g})`);
      const y = cut(x, [sec(l.cut[0]), Math.min(x.length, sec(l.cut[1]))]);
      if (l.gain) for (let i = 0; i < y.length; i++) y[i] *= dB(l.gain); // clip gain (dB), level only
      lines.set(key, y);
      placeAt.set(key, l.at);
      pieces.push({ key, ids: key === g ? ids : [key] });
    }
  }
  console.log(`narration: one take (${map.take}), cut by cuts.json`);
} else if (Object.entries(GROUPS).every(([g, ids]) => ids.every((id) => byId.has(id)) || byId.has(g))) {
  for (const [g, ids] of Object.entries(GROUPS)) {
    if (ids.every((id) => byId.has(id))) {
      for (const id of ids) {
        const x = mono(readAudio(join(VO_DIR, byId.get(id)!)));
        lines.set(id, cut(x, split(x, 1)[0]));
      }
    } else {
      const x = mono(readAudio(join(VO_DIR, byId.get(g)!)));
      split(x, ids.length).forEach((r, i) => lines.set(ids[i], cut(x, r)));
    }
  }
  console.log(`narration: ${files.length} files`);
} else if (files.length === 1) {
  const x = mono(readAudio(join(VO_DIR, files[0])));
  split(x, IDS.length).forEach((r, i) => lines.set(IDS[i], cut(x, r)));
  console.log(`narration: one take (${files[0]}), cut at its ${IDS.length - 1} longest pauses`);
} else {
  const missing = Object.entries(GROUPS)
    .filter(([g, ids]) => !byId.has(g) && !ids.every((id) => byId.has(id)))
    .map(([g, ids]) => `${g} (or ${ids.join(" + ")})`);
  throw new Error(`narration files do not match the script; missing: ${missing.join(", ")}`);
}

// ------------------------------------------------------------------ the voice layer

/** First and last 10 ms frames of speech in a segment (s), at 40 dB below its loudest frame. */
function speech(y: Float32Array): [number, number] {
  const lv = levels(y);
  const thr = Math.max(...lv) - 40;
  const first = lv.findIndex((v) => v > thr);
  let last = lv.length - 1;
  while (last > 0 && lv[last] <= thr) last--;
  return [first * 0.01, (last + 1) * 0.01];
}

const voice = new Float32Array(N);
const spans: [number, number][] = [];
const windowOf = (p: Piece): [number, number] => [VO[IDS.indexOf(p.ids[0])][0], VO[IDS.indexOf(p.ids[p.ids.length - 1])][1]];
console.log("piece     speech (film s)    window           status");
pieces.forEach((p) => {
  const y = lines.get(p.key)!;
  const [s0, s1] = speech(y);
  const t0 = (placeAt.has(p.key) ? placeAt.get(p.key)! : windowOf(p)[0]) - s0 + (offsets[p.key] ?? 0);
  const n0 = sec(t0);
  for (let k = 0; k < y.length && n0 + k < N; k++) if (n0 + k >= 0) voice[n0 + k] += y[k];
  spans.push([t0 + s0, t0 + s1]);
});
pieces.forEach((p, i) => {
  const [a, b] = spans[i];
  const [wa, wb] = windowOf(p);
  const next = i + 1 < spans.length ? spans[i + 1][0] : DURATION_S;
  const status = b > next - 0.1 ? "OVERLAPS THE NEXT LINE" : b - wb > 0.15 ? "RUNS LONG: trim pauses or nudge" : Math.abs(a - wa) > 0.05 ? "moved by offsets/cuts" : "ok";
  console.log(`${p.ids.join("+").padEnd(8)}  ${a.toFixed(2).padStart(6)} - ${b.toFixed(2).padStart(6)}   ${wa.toFixed(2).padStart(6)} - ${wb.toFixed(2).padStart(6)}   ${status}`);
});
filt(voice, "hp", 70, 0.6);
filt(voice, "hp", 70, 0.6);
const spansTotal = () => spans.reduce((t, [a, b]) => t + (b - a), 0);
// No compression: the read is short and its emphasis is part of the delivery. Only the loudest
// syllables are held by a fast peak limiter on the voice alone; the master limiter takes the rest.
{
  const k = dB(VOICE_LUFS - lufs(voice, voice));
  for (let n = 0; n < N; n++) voice[n] *= k;
  const twin = voice.slice();
  // Ceiling 10 dB over the voice's loudness: its loudest syllables are held here, on the voice alone,
  // so they never make the master limiter pull the music down with them.
  const vl = limit(voice, twin, dB(VOICE_LUFS + 10), 0.05);
  console.log(`voice limiter: max ${vl.maxReductionDb.toFixed(2)} dB, active on ${((vl.limitedPct * N) / (spansTotal() * SR)).toFixed(1)}% of speech`);
}
const vo: Bus = { L: voice, R: voice.slice() };

// ------------------------------------------------------------------ duck the bed under the voice

const music = readAudio(join(STEMS, "music.wav"));
const sfx = readAudio(join(STEMS, "sfx.wav"));
for (const b of [music, sfx]) if (b.L.length < N) throw new Error("stems are shorter than the film: run npm run score first");

// Speech presence: 0..1, opening 80 ms ahead of the voice, releasing over ~350 ms.
const presence = new Float32Array(N);
{
  const abs = new Float32Array(N);
  for (let n = 0; n < N; n++) abs[n] = Math.abs(voice[n]);
  const ahead = maxAhead(abs, sec(0.08));
  const hold = sec(0.18);
  const thr = dB(-42 + VOICE_LUFS + 16);
  let last = -Infinity, p = 0;
  const att = 1 - Math.exp(-1 / (0.03 * SR)), rel = 1 - Math.exp(-1 / (0.35 * SR));
  for (let n = 0; n < N; n++) {
    if (ahead[n] > thr) last = n;
    const target = n - last < hold ? 1 : 0;
    p += (target - p) * (target > p ? att : rel);
    presence[n] = smooth(p);
  }
}
for (let n = 0; n < N; n++) {
  const gm = dB(DUCK_MUSIC_DB * presence[n]), gs = dB(DUCK_SFX_DB * presence[n]);
  music.L[n] *= gm;
  music.R[n] *= gm;
  sfx.L[n] *= gs;
  sfx.R[n] *= gs;
}

// ------------------------------------------------------------------ master

const mix = bus();
for (let n = 0; n < N; n++) {
  mix.L[n] = music.L[n] + sfx.L[n] + vo.L[n];
  mix.R[n] = music.R[n] + sfx.R[n] + vo.R[n];
}
const gain = dB(TARGET_LUFS - lufs(mix.L, mix.R));
for (let n = 0; n < N; n++) {
  mix.L[n] *= gain;
  mix.R[n] *= gain;
}
// Voice against the bed while the narrator speaks (both at the master gain, before limiting).
{
  const pick = (x: Float32Array) => {
    const out: number[] = [];
    for (const [a, b] of spans) for (let n = Math.max(0, sec(a)); n < Math.min(N, sec(b)); n++) out.push(x[n]);
    return Float32Array.from(out);
  };
  const bedL = new Float32Array(N), bedR = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    bedL[n] = (music.L[n] + sfx.L[n]) * gain;
    bedR[n] = (music.R[n] + sfx.R[n]) * gain;
  }
  const vL = pick(vo.L.map((v) => v * gain)), bL = pick(bedL), bR = pick(bedR);
  const lv = lufs(vL, vL, 0, vL.length), lb = lufs(bL, bR, 0, bL.length);
  console.log(`during narration: voice ${lv.toFixed(1)} LUFS, music+sfx ${lb.toFixed(1)} LUFS (voice ${(lv - lb).toFixed(1)} LU above the bed)`);
}

// The limiter works on samples: leave headroom for inter-sample peaks, confirm with ffmpeg's true-peak
// meter, and trim the gain until the limited master lands on the loudness target.
let ceiling = TP_MAX - 0.3;
let trim = 1;
for (let attempt = 0; attempt < 12; attempt++) {
  const take: Bus = { L: mix.L.map((v) => v * trim), R: mix.R.map((v) => v * trim) };
  const pre = take.L.map((v, n) => Math.max(Math.abs(v), Math.abs(take.R[n])));
  const lim = limit(take.L, take.R, dB(ceiling));
  const got = lufs(take.L, take.R);
  if (Math.abs(got - TARGET_LUFS) > 0.04) {
    trim *= dB(TARGET_LUFS - got);
    continue;
  }
  writeWav24(OUT, take);
  const report = ebur128(OUT);
  const tp = Number(/Peak:\s+(-?[\d.]+)/.exec(report)?.[1] ?? 0);
  if (tp <= TP_MAX) {
    writeWav24(OUT_VOICE, { L: vo.L.map((v) => v * gain * trim), R: vo.R.map((v) => v * gain * trim) });
    console.log(`master limiter: max ${lim.maxReductionDb.toFixed(2)} dB, active on ${lim.limitedPct.toFixed(2)}% of samples`);
    // Where it works: the largest gain reduction in each quarter second (only those over 0.5 dB).
    const q = sec(0.25), rows: string[] = [];
    let over1 = 0;
    for (let a = 0; a < N; a += q) {
      let most = 0;
      for (let n = a; n < Math.min(N, a + q); n++) {
        const p = pre[n];
        if (p < 1e-3) continue;
        const r = -20 * Math.log10(Math.max(Math.abs(take.L[n]), Math.abs(take.R[n])) / p);
        if (r > most) most = r;
        if (r > 1) over1++;
      }
      if (most > 0.5) rows.push(`${(a / SR).toFixed(2)}s ${most.toFixed(1)}dB`);
    }
    console.log(`  reduction > 1 dB on ${((100 * over1) / N).toFixed(2)}% of samples; quarter-seconds over 0.5 dB: ${rows.join(", ") || "none"}`);
    console.log(report);
    console.log(`wrote ${OUT}`);
    process.exit(0);
  }
  ceiling -= 0.15;
}
throw new Error("could not reach the loudness and true-peak targets");
