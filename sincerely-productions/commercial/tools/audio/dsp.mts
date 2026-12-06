// Shared audio engine: synthesis voices, filters, effects, loudness (BS.1770-4),
// true-peak limiting and 24-bit WAV I/O. Spotlight's own production code.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { DURATION_S } from "../../src/film/timing.ts";
// Reused unchanged from Spotlight's peak-retail-film workspace (tools/audio/dsp.mts); only the timing import is this film's.

const SR = 48000;
const N = Math.ceil(DURATION_S * SR);
const sec = (t: number) => Math.round(t * SR);
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const dB = (x: number) => Math.pow(10, x / 20);
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);
const expLerp = (a: number, b: number, k: number) => a * Math.pow(b / a, clamp01(k));

/** Deterministic random numbers (mulberry32). */
const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ------------------------------------------------------------------ buses

type Bus = { L: Float32Array; R: Float32Array };
const bus = (): Bus => ({ L: new Float32Array(N), R: new Float32Array(N) });
const panLR = (p: number): [number, number] => {
  const a = ((Math.max(-1, Math.min(1, p)) + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
};

export const SEND = bus(); // reverb send
export const DELAY = bus(); // ping-pong delay send (plucks)

/** Mix mono x into bus b at film time t0, with pan (constant or by local time) and a reverb send. */
function put(b: Bus, t0: number, x: Float32Array, gain: number, pan: number | ((t: number) => number) = 0, send = 0) {
  const s0 = sec(t0);
  let [gl, gr] = typeof pan === "number" ? panLR(pan) : panLR(pan(0));
  for (let i = 0; i < x.length; i++) {
    const n = s0 + i;
    if (n < 0) continue;
    if (n >= N) break;
    if (typeof pan !== "number" && (i & 63) === 0) [gl, gr] = panLR(pan(i / SR));
    const v = x[i] * gain;
    b.L[n] += v * gl;
    b.R[n] += v * gr;
    if (send) {
      SEND.L[n] += v * gl * send;
      SEND.R[n] += v * gr * send;
    }
  }
}

function putStereo(b: Bus, t0: number, L: Float32Array, R: Float32Array, gain: number, send = 0) {
  const s0 = sec(t0);
  for (let i = 0; i < L.length; i++) {
    const n = s0 + i;
    if (n < 0) continue;
    if (n >= N) break;
    b.L[n] += L[i] * gain;
    b.R[n] += R[i] * gain;
    if (send) {
      SEND.L[n] += L[i] * gain * send;
      SEND.R[n] += R[i] * gain * send;
    }
  }
}

// ------------------------------------------------------------------ DSP

type FilterType = "lp" | "hp" | "bp" | "peak" | "hs";
function coeffs(type: FilterType, f: number, q: number, gainDb: number) {
  const w = (2 * Math.PI * Math.min(Math.max(f, 10), SR * 0.45)) / SR;
  const cw = Math.cos(w);
  const al = Math.sin(w) / (2 * q);
  const A = Math.pow(10, gainDb / 40);
  let b0 = 0, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === "lp") [b0, b1, b2, a0, a1, a2] = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2, 1 + al, -2 * cw, 1 - al];
  if (type === "hp") [b0, b1, b2, a0, a1, a2] = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2, 1 + al, -2 * cw, 1 - al];
  if (type === "bp") [b0, b1, b2, a0, a1, a2] = [al, 0, -al, 1 + al, -2 * cw, 1 - al];
  if (type === "peak") [b0, b1, b2, a0, a1, a2] = [1 + al * A, -2 * cw, 1 - al * A, 1 + al / A, -2 * cw, 1 - al / A];
  if (type === "hs") {
    const s = 2 * Math.sqrt(A) * al;
    [b0, b1, b2] = [A * (A + 1 + (A - 1) * cw + s), -2 * A * (A - 1 + (A + 1) * cw), A * (A + 1 + (A - 1) * cw - s)];
    [a0, a1, a2] = [A + 1 - (A - 1) * cw + s, 2 * (A - 1 - (A + 1) * cw), A + 1 - (A - 1) * cw - s];
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

/** Biquad in place; the frequency may follow local time (recomputed every 32 samples). */
function filt(x: Float32Array, type: FilterType, f: number | ((t: number) => number), q = 0.707, gainDb = 0) {
  let c = coeffs(type, typeof f === "number" ? f : f(0), q, gainDb);
  let z1 = 0, z2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (typeof f !== "number" && (i & 31) === 0) c = coeffs(type, f(i / SR), q, gainDb);
    const v = x[i];
    const y = c[0] * v + z1;
    z1 = c[1] * v - c[3] * y + z2;
    z2 = c[2] * v - c[4] * y;
    x[i] = y;
  }
  return x;
}

const polyblep = (t: number, dt: number) => {
  if (t < dt) {
    const k = t / dt;
    return k + k - k * k - 1;
  }
  if (t > 1 - dt) {
    const k = (t - 1) / dt;
    return k * k + k + k + 1;
  }
  return 0;
};

/** Sine or band-limited saw; frequency constant or by local time. */
function osc(len: number, f: number | ((t: number) => number), shape: "sine" | "saw" = "sine", phase = 0) {
  const x = new Float32Array(len);
  let ph = phase - Math.floor(phase);
  for (let i = 0; i < len; i++) {
    const dt = (typeof f === "number" ? f : f(i / SR)) / SR;
    x[i] = shape === "sine" ? Math.sin(2 * Math.PI * ph) : 2 * ph - 1 - polyblep(ph, dt);
    ph += dt;
    if (ph >= 1) ph -= 1;
  }
  return x;
}

function white(len: number, seed: number) {
  const r = rng(seed);
  const x = new Float32Array(len);
  for (let i = 0; i < len; i++) x[i] = r() * 2 - 1;
  return x;
}

function pink(len: number, seed: number) {
  const r = rng(seed);
  const x = new Float32Array(len);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = r() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return x;
}

const rms = (x: Float32Array) => {
  let s = 0;
  for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, x.length));
};
const normRms = (x: Float32Array) => {
  const r = rms(x) || 1;
  for (let i = 0; i < x.length; i++) x[i] /= r;
  return x;
};
const normPeak = (x: Float32Array) => {
  let m = 0;
  for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
  for (let i = 0; i < x.length; i++) x[i] /= m || 1;
  return x;
};
/** Multiply by an envelope of local time. */
const env = (x: Float32Array, f: (t: number) => number) => {
  for (let i = 0; i < x.length; i++) x[i] *= f(i / SR);
  return x;
};
/** Attack, hold, release with smooth edges. */
const ahr = (attack: number, hold: number, release: number) => (t: number) =>
  t < attack ? smooth(t / attack) : t < attack + hold ? 1 : 1 - smooth((t - attack - hold) / release);
/** Fast attack, exponential decay. */
const perc = (attack: number, tau: number) => (t: number) => (t < attack ? smooth(t / attack) : Math.exp(-(t - attack) / tau));

// The picture's easings, so sound follows the speed of what moves.
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (u: number) => ((ax * u + bx) * u + cx) * u;
  const Y = (u: number) => ((ay * u + by) * u + cy) * u;
  const M = 1024;
  const lut = new Float64Array(M + 1);
  for (let i = 0; i <= M; i++) {
    const x = i / M;
    let lo = 0, hi = 1, u = x;
    for (let k = 0; k < 50; k++) {
      u = (lo + hi) / 2;
      if (X(u) < x) lo = u;
      else hi = u;
    }
    lut[i] = Y(u);
  }
  return (x: number) => {
    const k = clamp01(x) * M;
    const i = Math.min(M - 1, Math.floor(k));
    return lut[i] + (lut[i + 1] - lut[i]) * (k - i);
  };
}
const EASE = {
  out: bezier(0.16, 1, 0.3, 1),
  outSoft: bezier(0.33, 1, 0.68, 1), // the same curves as src/system/anim.ts
  sine: bezier(0.37, 0, 0.63, 1),
  in: bezier(0.55, 0, 1, 0.45),
  inStrong: bezier(0.7, 0, 0.84, 0),
  inOut: bezier(0.65, 0, 0.35, 1),
  stroke: bezier(0.25, 0.45, 0.25, 1),
};
/** Normalised speed (0..1) of a move eased by e, as a function of progress k. */
function speedOf(e: (x: number) => number) {
  const M = 512;
  const v = new Float64Array(M + 1);
  for (let i = 0; i <= M; i++) {
    const a = Math.max(0, i / M - 0.5 / M), b = Math.min(1, i / M + 0.5 / M);
    v[i] = (e(b) - e(a)) / (b - a);
  }
  const max = Math.max(...v);
  return (k: number) => v[Math.round(clamp01(k) * M)] / max;
}

// ------------------------------------------------------------------ voices

/** Additive tone: partials with their own decays (plucks, glass, the signature). */
type Partial = { ratio: number; amp: number; tau: number };
function tone(f: number, dur: number, partials: Partial[], attack: number) {
  const len = sec(dur);
  const x = new Float32Array(len);
  for (const p of partials) {
    const fr = f * p.ratio;
    if (fr > SR * 0.45) continue;
    const w = (2 * Math.PI * fr) / SR;
    const dec = Math.exp(-1 / (p.tau * SR));
    let a = p.amp;
    for (let i = 0; i < len; i++) {
      x[i] += Math.sin(w * i) * a;
      a *= dec;
    }
  }
  const na = Math.max(1, sec(attack));
  for (let i = 0; i < Math.min(na, len); i++) x[i] *= smooth(i / na);
  const nf = Math.min(len, sec(0.03));
  for (let i = 0; i < nf; i++) x[len - 1 - i] *= i / nf;
  return x;
}

/** Warm pad: detuned band-limited saws through a 24 dB low-pass, slow envelope. */
type PadOpts = { gain: number; attack: number; release: number; cutoff: number | ((t: number) => number); seed: number; detune?: number; width?: number; q?: number };
function pad(b: Bus, t0: number, t1: number, notes: number[], o: PadOpts, send = 0.35) {
  const len = sec(t1 - t0 + o.release);
  const L = new Float32Array(len), R = new Float32Array(len);
  const r = rng(o.seed);
  const det = o.detune ?? 7, width = o.width ?? 0.7;
  notes.forEach((m, ni) => {
    for (let v = 0; v < 3; v++) {
      const f = midi(m) * Math.pow(2, ((v - 1) * det) / 1200);
      const x = osc(len, f, "saw", r());
      const [gl, gr] = panLR((v - 1) * width * (ni % 2 ? -1 : 1));
      for (let i = 0; i < len; i++) {
        L[i] += x[i] * gl;
        R[i] += x[i] * gr;
      }
    }
  });
  for (const ch of [L, R]) {
    filt(ch, "lp", o.cutoff, o.q ?? 0.6);
    filt(ch, "lp", o.cutoff, o.q ?? 0.6);
  }
  const e = ahr(o.attack, Math.max(0, t1 - t0 - o.attack), o.release);
  const g = o.gain / Math.sqrt(notes.length * 3);
  for (let i = 0; i < len; i++) {
    const k = e(i / SR) * g;
    L[i] *= k;
    R[i] *= k;
  }
  putStereo(b, t0, L, R, 1, send);
}

/** Sine sub-bass. */
function sub(b: Bus, t0: number, t1: number, m: number, gain: number, attack: number, release: number) {
  const len = sec(t1 - t0 + release);
  const x = env(osc(len, midi(m)), ahr(attack, Math.max(0, t1 - t0 - attack), release));
  put(b, t0, x, gain, 0);
}

/** Glass glint: a small inharmonic bell. */
function glint(b: Bus, t: number, m: number, gain: number, pan: number, send = 0.55) {
  const x = tone(midi(m), 1.8, [
    { ratio: 1, amp: 1, tau: 0.55 },
    { ratio: 2.0, amp: 0.22, tau: 0.3 },
    { ratio: 2.76, amp: 0.1, tau: 0.16 },
    { ratio: 5.4, amp: 0.04, tau: 0.07 },
  ], 0.002);
  put(b, t, x, gain, pan, send);
}

/** Felt-harp pluck (slightly stretched partials), with a soft pick, into the delay. */
function pluck(b: Bus, t: number, m: number, gain: number, pan: number, seed: number) {
  const parts: Partial[] = [];
  for (let k = 1; k <= 9; k++) parts.push({ ratio: k * Math.sqrt(1 + 0.00012 * k * k), amp: Math.pow(k, -1.35), tau: 1.6 / (1 + 0.75 * (k - 1)) });
  const x = tone(midi(m), 3.4, parts, 0.004);
  const pick = filt(white(sec(0.03), seed), "bp", 2600, 1.1);
  normPeak(pick);
  env(pick, perc(0.0008, 0.004));
  for (let i = 0; i < pick.length; i++) x[i] += pick[i] * 0.05;
  put(b, t, x, gain, pan, 0.3);
  put(DELAY, t, x, gain * 0.55, pan);
}

/** A soft low knock (tuck, thud, plate setting, pulse). */
function thump(b: Bus, t: number, gain: number, o: { f0: number; f1: number; glide: number; tau: number; noise?: number; noiseLp?: number; seed: number; pan?: number }) {
  const len = sec(o.tau * 8 + 0.06);
  const x = env(osc(len, (tt) => o.f1 + (o.f0 - o.f1) * Math.exp(-tt / o.glide)), perc(0.002, o.tau));
  if (o.noise) {
    const n = filt(white(len, o.seed), "lp", o.noiseLp ?? 1500);
    normPeak(n);
    env(n, perc(0.001, 0.018));
    for (let i = 0; i < len; i++) x[i] += n[i] * o.noise;
  }
  put(b, t, x, gain, o.pan ?? 0, 0.08);
}

/** A small mechanical tick: a click of noise and a short resonance. */
function tick(b: Bus, t: number, gain: number, pan: number, f: number, seed: number) {
  const len = sec(0.07);
  const n = filt(filt(white(len, seed), "hp", 1800), "bp", f * 1.9, 1.3);
  normPeak(n);
  env(n, perc(0.0004, 0.0035));
  const s = env(osc(len, f), perc(0.0005, 0.011));
  for (let i = 0; i < len; i++) n[i] = n[i] * 0.75 + s[i] * 0.45;
  put(b, t, n, gain, pan, 0.12);
}

/** A wooden click (the grid locking, a name settling). */
function click(b: Bus, t: number, gain: number, pan: number, seed: number, f = 1050) {
  const len = sec(0.08);
  const n = filt(white(len, seed), "bp", f * 1.8, 4.5);
  normPeak(n);
  env(n, perc(0.0005, 0.005));
  const s = env(osc(len, f), perc(0.0008, 0.016));
  for (let i = 0; i < len; i++) n[i] = n[i] * 0.6 + s[i] * 0.55;
  put(b, t, n, gain, pan, 0.15);
}

/** The incoming call: a soft double partial, not a telephone. */
function blip(b: Bus, t: number, gain: number, pan: number) {
  const x = tone(midi(81), 0.3, [
    { ratio: 1, amp: 1, tau: 0.065 },
    { ratio: 1.4983, amp: 0.5, tau: 0.05 },
    { ratio: 2, amp: 0.16, tau: 0.03 },
  ], 0.003);
  put(b, t, x, gain, pan, 0.25);
}

/** Filtered-noise movement. amp(k) and pan(k) follow progress k over [t0, t1]. */
type WhooshOpts = { gain: number; amp: (k: number) => number; f0: number; f1: number; q?: number; pan?: (k: number) => number; width?: number; seed: number; send?: number; tail?: number };
function whoosh(b: Bus, t0: number, t1: number, o: WhooshOpts) {
  const dur = t1 - t0;
  const tail = o.tail ?? 0.12;
  const len = sec(dur + tail);
  const fc = (tt: number) => expLerp(o.f0, o.f1, tt / dur);
  const m = normRms(filt(pink(len, o.seed), "bp", fc, o.q ?? 0.9));
  const s = normRms(filt(pink(len, o.seed + 7), "bp", fc, o.q ?? 0.9));
  const L = new Float32Array(len), R = new Float32Array(len);
  const width = o.width ?? 0.35;
  for (let i = 0; i < len; i++) {
    const tt = i / SR;
    const k = tt / dur;
    const a = (k <= 1 ? o.amp(k) : o.amp(1) * Math.exp(-(tt - dur) / (tail / 4))) * smooth(tt / 0.01);
    const [gl, gr] = panLR(o.pan ? o.pan(Math.min(1, k)) : 0);
    L[i] = a * (m[i] * gl + s[i] * width * 0.5);
    R[i] = a * (m[i] * gr - s[i] * width * 0.5);
  }
  putStereo(b, t0, L, R, o.gain, o.send ?? 0.2);
}

/** A fine line cutting in: a short rising hiss. */
function zip(b: Bus, t: number, dur: number, gain: number, pan: number | ((k: number) => number), seed: number) {
  const sp = speedOf(EASE.out);
  whoosh(b, t, t + dur, {
    gain,
    amp: (k) => Math.pow(sp(k), 0.7),
    f0: 2000,
    f1: 7500,
    q: 2.2,
    pan: typeof pan === "number" ? () => pan : pan,
    width: 0.15,
    seed,
    send: 0.25,
    tail: 0.06,
  });
}

/** Room air that muffles or opens (focus pulls). */
function air(b: Bus, t0: number, t1: number, lp0: number, lp1: number, gain: number, seed: number) {
  const dur = t1 - t0;
  const len = sec(dur);
  const L = normRms(filt(filt(pink(len, seed), "lp", (tt) => expLerp(lp0, lp1, tt / dur), 0.6), "hp", 120));
  const R = normRms(filt(filt(pink(len, seed + 3), "lp", (tt) => expLerp(lp0, lp1, tt / dur), 0.6), "hp", 120));
  const e = (tt: number) => Math.sin(Math.PI * clamp01(tt / dur)) ** 1.5;
  env(L, e);
  env(R, e);
  putStereo(b, t0, L, R, gain, 0.2);
}

/** High shimmer: detuned sines with slow tremolo (light). */
function shimmer(b: Bus, t0: number, t1: number, notes: number[], gain: number, attack: number, release: number, seed: number) {
  const len = sec(t1 - t0 + release);
  const L = new Float32Array(len), R = new Float32Array(len);
  const r = rng(seed);
  for (const m of notes) {
    for (let v = 0; v < 3; v++) {
      const f = midi(m) * Math.pow(2, ((v - 1) * 5) / 1200);
      const ph = r(), rate = 3.5 + 2 * r(), tph = r() * 2 * Math.PI;
      const [gl, gr] = panLR((v - 1) * 0.6);
      for (let i = 0; i < len; i++) {
        const tt = i / SR;
        const s = Math.sin(2 * Math.PI * (f * tt + ph)) * (1 - 0.3 * (0.5 + 0.5 * Math.sin(2 * Math.PI * rate * tt + tph)));
        L[i] += s * gl;
        R[i] += s * gr;
      }
    }
  }
  const e = ahr(attack, Math.max(0, t1 - t0 - attack), release);
  const g = gain / Math.sqrt(notes.length * 3);
  for (let i = 0; i < len; i++) {
    const k = e(i / SR) * g;
    L[i] *= k;
    R[i] *= k;
  }
  putStereo(b, t0, L, R, 1, 0.6);
}
// ------------------------------------------------------------------ effects returns

/** Ping-pong delay: left echo, then right, with a darkening feedback. */
function pingPong(inp: Bus, time: number, fb: number, lp: number): Bus {
  const d = sec(time);
  const out = bus();
  const a = Math.exp((-2 * Math.PI * lp) / SR);
  let zl = 0, zr = 0;
  for (let n = d; n < N; n++) {
    zl = (1 - a) * ((inp.L[n - d] + inp.R[n - d]) * 0.5 + fb * out.R[n - d]) + a * zl;
    out.L[n] = zl;
    zr = (1 - a) * out.L[n - d] + a * zr;
    out.R[n] = zr;
  }
  return out;
}

/** Freeverb (Jezar's), mono-summed input, stereo decorrelated output. */
function freeverb(inp: Bus, room: number, damp: number): Bus {
  const scale = SR / 44100;
  const combT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((v) => Math.round(v * scale));
  const apT = [556, 441, 341, 225].map((v) => Math.round(v * scale));
  const spread = Math.round(23 * scale);
  const fbk = room * 0.28 + 0.7;
  const d1 = damp * 0.4, d2 = 1 - d1;
  const x = new Float32Array(N);
  for (let n = 0; n < N; n++) x[n] = (inp.L[n] + inp.R[n]) * 0.015;
  filt(x, "hp", 220);
  filt(x, "lp", 7500);
  const run = (off: number) => {
    const out = new Float32Array(N);
    const combs = combT.map((t) => ({ buf: new Float32Array(t + off), i: 0, store: 0 }));
    const aps = apT.map((t) => ({ buf: new Float32Array(t + off), i: 0 }));
    for (let n = 0; n < N; n++) {
      let acc = 0;
      for (const c of combs) {
        const y = c.buf[c.i];
        c.store = y * d2 + c.store * d1;
        c.buf[c.i] = x[n] + c.store * fbk;
        if (++c.i >= c.buf.length) c.i = 0;
        acc += y;
      }
      for (const ap of aps) {
        const b = ap.buf[ap.i];
        ap.buf[ap.i] = acc + b * 0.5;
        if (++ap.i >= ap.buf.length) ap.i = 0;
        acc = b - acc;
      }
      out[n] = acc;
    }
    return out;
  };
  return { L: run(0), R: run(spread) };
}
/** Sliding max over [n, n + w). */
function maxAhead(x: Float32Array, w: number) {
  const out = new Float32Array(x.length);
  const q: number[] = [];
  let head = 0;
  for (let n = x.length - 1; n >= 0; n--) {
    while (q.length > head && x[q[q.length - 1]] <= x[n]) q.pop();
    q.push(n);
    while (q[head] >= n + w) head++;
    out[n] = x[q[head]];
  }
  return out;
}
/** Integrated loudness, ITU-R BS.1770-4 (48 kHz K-weighting, gated). */
function lufs(L: Float32Array, R: Float32Array, from = 0, to = N) {
  const kw = (x: Float32Array) => {
    const y = x.slice(from, to);
    let z1 = 0, z2 = 0;
    const run = (b: number[], a: number[]) => {
      z1 = z2 = 0;
      for (let i = 0; i < y.length; i++) {
        const v = y[i];
        const o = b[0] * v + z1;
        z1 = b[1] * v - a[0] * o + z2;
        z2 = b[2] * v - a[1] * o;
        y[i] = o;
      }
    };
    run([1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]);
    run([1, -2, 1], [-1.99004745483398, 0.99007225036621]);
    return y;
  };
  const a = kw(L), b = kw(R);
  const M = a.length;
  const cs = new Float64Array(M + 1);
  for (let i = 0; i < M; i++) cs[i + 1] = cs[i] + a[i] * a[i] + b[i] * b[i];
  const block = sec(0.4), hop = sec(0.1);
  const z: number[] = [];
  for (let s = 0; s + block <= M; s += hop) z.push((cs[s + block] - cs[s]) / block);
  const lk = (ms: number) => -0.691 + 10 * Math.log10(ms);
  const abs = z.filter((v) => lk(v) > -70);
  if (!abs.length) return -Infinity;
  const rel = lk(abs.reduce((s, v) => s + v, 0) / abs.length) - 10;
  const g = abs.filter((v) => lk(v) > rel);
  return lk(g.reduce((s, v) => s + v, 0) / g.length);
}

// Inter-sample peak estimate: 4x oversampling with a Hann-windowed sinc.
const OS = 4, TAPS = 8;
const KERNELS: Float64Array[] = [];
for (let p = 1; p < OS; p++) {
  const k = new Float64Array(2 * TAPS);
  for (let j = -TAPS + 1; j <= TAPS; j++) {
    const x = j - p / OS;
    k[j + TAPS - 1] = (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)) * (0.5 + 0.5 * Math.cos((Math.PI * x) / TAPS));
  }
  KERNELS.push(k);
}
function peaks(L: Float32Array, R: Float32Array) {
  const pk = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    let m = Math.max(Math.abs(L[n]), Math.abs(R[n]));
    if (m > 0.3) {
      for (const ch of [L, R]) {
        for (const k of KERNELS) {
          let acc = 0;
          for (let j = 0; j < 2 * TAPS; j++) {
            const i = n + j - TAPS + 1;
            if (i >= 0 && i < N) acc += ch[i] * k[j];
          }
          m = Math.max(m, Math.abs(acc));
        }
      }
    }
    pk[n] = m;
  }
  return pk;
}

/** Offline look-ahead limiter: gain falls smoothly over 1.5 ms before a peak, recovers over 60 ms. */
function limit(L: Float32Array, R: Float32Array, ceiling: number, release = 0.06) {
  const pk = peaks(L, R);
  const req = new Float32Array(N);
  for (let n = 0; n < N; n++) req[n] = pk[n] > ceiling ? ceiling / pk[n] : 1;
  const W = sec(0.0015);
  // h[n] = min(req[n .. n+W-1]); g[n] = mean(h[n-W+1 .. n])  =>  g <= req at every peak.
  const neg = new Float32Array(N);
  for (let n = 0; n < N; n++) neg[n] = -req[n];
  const h = maxAhead(neg, W);
  const cs = new Float64Array(N + 1);
  for (let n = 0; n < N; n++) cs[n + 1] = cs[n] - h[n];
  const rel = 1 - Math.exp(-1 / (release * SR));
  let cur = 1, most = 1, count = 0;
  for (let n = 0; n < N; n++) {
    const a = Math.max(0, n - W + 1);
    const g = (cs[n + 1] - cs[a]) / (n + 1 - a);
    cur = g < cur ? g : cur + (g - cur) * rel;
    L[n] *= cur;
    R[n] *= cur;
    most = Math.min(most, cur);
    if (cur < 0.999) count++;
  }
  return { maxReductionDb: -20 * Math.log10(most), limitedPct: (100 * count) / N };
}
function writeWav24(path: string, b: Bus) {
  const bytes = N * 6;
  const buf = Buffer.alloc(44 + bytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + bytes, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 6, 28);
  buf.writeUInt16LE(6, 32);
  buf.writeUInt16LE(24, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(bytes, 40);
  const r = rng(99);
  let o = 44;
  for (let n = 0; n < N; n++) {
    for (const ch of [b.L, b.R]) {
      const v = ch[n];
      // TPDF dither, except in digital silence (true silence stays zero).
      const d = v === 0 ? 0 : (r() - r()) / 8388608;
      const q = Math.max(-8388608, Math.min(8388607, Math.round((v + d) * 8388607)));
      buf.writeIntLE(q, o, 3);
      o += 3;
    }
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, buf);
}

/** Decode any audio file to 48 kHz stereo float (needs ffmpeg). */
export function readAudio(path: string): Bus {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg could not decode ${path}: ${r.stderr}`);
  const b = r.stdout;
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const L = new Float32Array(x.length / 2), R = new Float32Array(x.length / 2);
  for (let i = 0; i < L.length; i++) {
    L[i] = x[2 * i];
    R[i] = x[2 * i + 1];
  }
  return { L, R };
}

export function ebur128(path: string) {
  const check = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
  return check.stderr.slice(check.stderr.lastIndexOf("Summary:")).trim();
}

export {
  SR, N, sec, midi, dB, clamp01, smooth, lerp, expLerp, rng, bus, panLR, put, putStereo, filt, osc, white, pink, rms, normRms, normPeak,
  env, ahr, perc, EASE, speedOf, tone, pad, sub, glint, pluck, thump, tick, click, blip, whoosh, zip, air, shimmer, pingPong, freeverb,
  maxAhead, lufs, peaks, limit, writeWav24,
};
export type { Bus, Partial };
