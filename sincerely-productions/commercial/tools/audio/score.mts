// Sincerely Productions: original score and sound design (no narration, no final mix).
//
// Everything is synthesised here from oscillators, filtered noise and additive partials with the
// engine reused from Spotlight's peak-retail-film workspace (dsp.mts): no samples, loops or
// library music, so there is no third-party licence to clear.
//
//   npm run score
//
// Writes (48 kHz, 24-bit):
//   public/audio/stems/music.wav          the score (with its reverb and delay returns)
//   public/audio/stems/sfx.wav            the sound design, synced to picture
//   public/audio/sincerely-instrumental.wav the instrumental master: music + sfx, -16 LUFS, <= -1.5 dBTP
// The narration windows (src/film/timing.ts VO) are pre-carved in the music's voice band; the
// duck and the final master happen in tools/audio/mix.mts once the ElevenLabs voiceover exists.
//
// Musical plan: D major at 120 BPM (beat 0.5 s); acts sit on beats.
//   I    the light: the court lamp catches (a clunk and a short electrical swell); a B minor
//        drone, three felt notes, a reverse breath into the first cut.
//   II   intention: G maj9 then D/F#; a soft heartbeat on the beat; a felt-harp arpeggio in
//        eighths; each focus pull is heard as air muffling and opening.
//   III  the work: the frame recedes (a falling breath); eight shutters land, accelerating and
//        stepping down; the frame opens on a rising breath into G maj9; A sus4 builds a riser,
//        then the music stops down for half a second.
//   IV   felt: the hit lands on D major with the flash; the camera rises on air; a felt melody.
//   V    the signature: the music turns to G over D, and resolves to D as the signature lands
//        (a plagal close), with a three-note glint motif D-A-D; a long, quiet tail.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BEAT, COPY_AT, DURATION_S, SYNC, VO } from "../../src/film/timing.ts";
import {
  DELAY, EASE, N, SEND, SR, ahr, air, bus, click, dB, ebur128, env, expLerp, filt, freeverb, glint, limit, lufs, normPeak, osc, pad,
  perc, pingPong, pluck, put, sec, shimmer, smooth, speedOf, sub, thump, tick, white, whoosh, writeWav24,
} from "./dsp.mts";
import type { Bus } from "./dsp.mts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT_STEMS = join(ROOT, "public/audio/stems");
const OUT_PREVIEW = join(ROOT, "public/audio/sincerely-instrumental.wav");

const music = bus();
const sfx = bus();

// Notes (MIDI).
const D1 = 26, Fs1 = 30, G1 = 31, A1 = 33, B1 = 35, E1 = 28;
const D2 = 38;
const D5 = 74, E5 = 76, Fs5 = 78, G5 = 79, A5 = 81, B5 = 83, Cs5 = 73, D6 = 86, A6 = 93;

const Bm9 = [47, 50, 54, 61];
const Gmaj9 = [43, 50, 54, 57, 62];
const DFs = [42, 50, 57, 62, 66];
const Em9 = [40, 50, 55, 59, 66];
const Asus = [45, 52, 57, 62, 64];
const A = [45, 52, 57, 61, 64];
const Dadd9 = [38, 50, 57, 62, 64, 66, 69];
const GoverD = [38, 50, 55, 59, 62, 67];
const Dend = [38, 50, 57, 62, 64, 66];

const [F1, F2] = SYNC.focus;

// ------------------------------------------------------------------ I. the light (0-3)

// The court lamp: a heavy switch on frame 0, a short mains swell, a tick as it strikes (frames 2, 5, 8).
thump(sfx, SYNC.lightOn, 0.55, { f0: 130, f1: 44, glide: 0.04, tau: 0.22, noise: 0.55, noiseLp: 900, seed: 1 });
{
  const len = sec(1.1);
  const hum = filt(osc(len, 120, "saw"), "lp", 900, 0.8);
  env(hum, (t) => (t < 0.02 ? t / 0.02 : Math.exp(-(t - 0.02) / 0.28)));
  put(sfx, SYNC.lightOn + 0.01, hum, 0.035, 0, 0.15);
}
[2, 5, 8].forEach((f, i) => tick(sfx, f / 30, 0.06 - i * 0.015, 0, 2400 + 300 * i, 10 + i));
sub(music, 0, F1, B1, 0.09, 0.8, 0.5);
pad(music, 0, F1, Bm9, { gain: 0.065, attack: 1.4, release: 0.8, cutoff: (t) => expLerp(500, 1500, t / F1), seed: 11 }, 0.45);
[[0.5, Fs5], [1.25, E5], [2.0, D5]].forEach(([t, m], i) => pluck(music, t, m, 0.07, i % 2 ? 0.2 : -0.2, 20 + i));
glint(sfx, SYNC.lensGlint, D6, 0.025, 0.15);

/** A focus pull heard as the room: the air muffles into the cut, then opens. */
function focusPull(at: number) {
  air(sfx, at - SYNC.focusOut - 0.05, at, 9000, 650, 0.045, Math.round(at * 10));
  air(sfx, at, at + SYNC.focusIn + 0.1, 650, 9000, 0.045, Math.round(at * 10) + 5);
}
focusPull(F1);
whoosh(sfx, F1 - 0.75, F1, { gain: 0.07, amp: (k) => k ** 2.6, f0: 300, f1: 2600, seed: 31, send: 0.3, tail: 0.05 });

// ------------------------------------------------------------------ II. intention (3-7)

thump(music, F1, 0.32, { f0: 90, f1: 42, glide: 0.05, tau: 0.3, seed: 40 });
pad(music, F1, F2, Gmaj9, { gain: 0.08, attack: 0.5, release: 0.6, cutoff: 1700, seed: 41 }, 0.4);
sub(music, F1, F2, G1, 0.1, 0.15, 0.3);
pad(music, F2, SYNC.carry, DFs, { gain: 0.08, attack: 0.3, release: 0.6, cutoff: 1800, seed: 42 }, 0.4);
sub(music, F2, SYNC.carry, Fs1, 0.1, 0.15, 0.3);
focusPull(F2);

// Heartbeat: a soft low knock on each beat from the first cut until the stop-down (rests over the open).
for (let t = F1; t < SYNC.stopDown - 1e-6; t += BEAT) {
  if (t >= SYNC.open && t < SYNC.open + SYNC.openDur) continue;
  const act3 = t >= SYNC.open + SYNC.openDur;
  thump(music, t, act3 ? 0.2 : 0.15, { f0: 75, f1: 40, glide: 0.03, tau: 0.13, seed: 100 + Math.round(t * 4) });
}

// The felt-harp arpeggio in eighths: chord tones walking upward, into the dotted-eighth delay.
const ARP: { from: number; to: number; notes: number[] }[] = [
  { from: F1, to: F2, notes: [62, 66, 69, 74, 69, 66] },
  { from: F2, to: SYNC.carry, notes: [62, 66, 69, 74, 76, 74] },
  { from: SYNC.carry, to: SYNC.open, notes: [64, 67, 71, 74, 71, 67] },
  { from: SYNC.open + SYNC.openDur, to: 12, notes: [62, 67, 71, 74, 79, 74] },
  { from: 12, to: SYNC.stopDown, notes: [64, 69, 72, 76, 81, 76] },
];
for (const seg of ARP) {
  let i = 0;
  for (let t = seg.from; t < seg.to - 1e-6; t += BEAT / 2, i++) {
    const accent = i % 4 === 0 ? 1 : 0.7;
    pluck(music, t, seg.notes[i % seg.notes.length], 0.032 * accent, i % 2 ? 0.35 : -0.35, 200 + Math.round(t * 8));
  }
}

// Type arrivals: a breath under each first chunk.
for (const [a] of [COPY_AT.intention, COPY_AT.sincerely]) whoosh(sfx, a - 0.05, a + 0.55, { gain: 0.03, amp: (k) => Math.sin(Math.PI * k) ** 1.5, f0: 1800, f1: 5200, q: 1.4, seed: Math.round(a * 13), send: 0.35 });

// ------------------------------------------------------------------ III. the work (7-14)

pad(music, SYNC.carry, SYNC.open, Em9, { gain: 0.075, attack: 0.4, release: 0.7, cutoff: 1600, seed: 50 }, 0.45);
sub(music, SYNC.carry, SYNC.open, E1, 0.1, 0.1, 0.4);

// The frame recedes into the grid: a falling breath shaped by the move's own speed.
{
  const sp = speedOf(EASE.inOut);
  whoosh(sfx, SYNC.carry, SYNC.carry + SYNC.carryDur, { gain: 0.08, amp: (k) => sp(k) ** 1.2, f0: 2200, f1: 380, q: 0.8, seed: 60, send: 0.25 });
}

/** A camera shutter: the mirror's slap, the curtain, a little body. Two variants alternate. */
function shutter(t: number, gain: number, pan: number, variant: number, seed: number) {
  click(sfx, t, gain, pan, seed, variant ? 1480 : 1640);
  const body = filt(white(sec(0.05), seed + 3), "bp", variant ? 520 : 600, 1.2);
  normPeak(body);
  env(body, perc(0.0006, 0.007));
  put(sfx, t, body, gain * 0.45, pan, 0.08);
  tick(sfx, t + (variant ? 0.052 : 0.046), gain * 0.7, pan, variant ? 2750 : 3050, seed + 7);
}
const DEAL_PAN = [-0.35, 0, 0.35, 0.35, 0.35, 0, -0.35, -0.35]; // the slots, clockwise from top left
SYNC.deal.forEach((t, i) => shutter(t, 0.3 * Math.pow(0.9, i), DEAL_PAN[i], i % 2, 300 + i * 11));
glint(sfx, SYNC.deal[SYNC.deal.length - 1] + SYNC.dealDur, A5, 0.022, 0.1);

// One frame opens: a rising breath with the move, landing into G maj9.
{
  const sp = speedOf(EASE.inOut);
  whoosh(sfx, SYNC.open, SYNC.open + SYNC.openDur, { gain: 0.1, amp: (k) => sp(k) ** 1.1, f0: 420, f1: 2800, q: 0.75, seed: 70, send: 0.3, tail: 0.25 });
}
thump(music, SYNC.open + SYNC.openDur, 0.24, { f0: 95, f1: 40, glide: 0.04, tau: 0.35, seed: 71 });
pad(music, SYNC.open, 12, Gmaj9, { gain: 0.095, attack: 0.9, release: 0.6, cutoff: (t) => expLerp(900, 2200, t / 1.5), seed: 72 }, 0.45);
sub(music, SYNC.open + 0.3, 12, G1, 0.11, 0.4, 0.3);
pad(music, 12, 12.75, Asus, { gain: 0.085, attack: 0.25, release: 0.3, cutoff: 2000, seed: 73 }, 0.45);
pad(music, 12.75, SYNC.stopDown, A, { gain: 0.09, attack: 0.15, release: 0.12, cutoff: (t) => expLerp(2000, 3600, t / 0.75), seed: 74 }, 0.45);
sub(music, 12, SYNC.stopDown, A1, 0.11, 0.15, 0.08);
whoosh(sfx, 12.4, SYNC.stopDown, { gain: 0.06, amp: (k) => k ** 2.2, f0: 500, f1: 6500, q: 1.1, seed: 75, send: 0.3, tail: 0.04 });
shimmer(music, 12.5, SYNC.stopDown, [A5 + 12, Cs5 + 24], 0.018, 0.9, 0.05, 76);
// The breath before the hit (inside the stop-down): a reverse swell that ends on the flash.
whoosh(sfx, SYNC.stopDown + 0.05, SYNC.hit, { gain: 0.08, amp: (k) => k ** 3, f0: 1800, f1: 9000, q: 0.9, seed: 77, send: 0.1, tail: 0.01 });

// ------------------------------------------------------------------ IV. felt (14-16.5)

// The hit: one low impact, the flash's pop, a long bright air.
thump(sfx, SYNC.hit, 0.75, { f0: 150, f1: 36, glide: 0.07, tau: 0.6, noise: 0.9, noiseLp: 2400, seed: 80 });
{
  const len = sec(2.4);
  const air2 = filt(filt(white(len, 81), "hp", 3500), "lp", 11000);
  normPeak(air2);
  env(air2, (t) => (t < 0.004 ? t / 0.004 : Math.exp(-t / 0.55)));
  put(sfx, SYNC.hit, air2, 0.05, 0, 0.6);
}
sub(music, SYNC.hit, SYNC.lift, D1, 0.17, 0.01, 0.6);
sub(music, SYNC.hit, SYNC.lift, D2, 0.05, 0.01, 0.6);
pad(music, SYNC.hit, SYNC.lift, Dadd9, { gain: 0.135, attack: 0.03, release: 0.8, cutoff: (t) => expLerp(4200, 1900, t / 2.5), seed: 82, width: 0.9 }, 0.5);
shimmer(music, SYNC.hit, SYNC.lift, [D6, A6], 0.02, 0.2, 0.8, 83);
{
  const sp = speedOf(EASE.outSoft);
  whoosh(sfx, SYNC.hit, SYNC.tiltLand, { gain: 0.05, amp: (k) => sp(k) ** 0.8, f0: 700, f1: 3200, q: 0.8, seed: 84, send: 0.3 });
}
[[COPY_AT.felt[0], A5], [COPY_AT.felt[1], Fs5]].forEach(([t, m], i) => glint(sfx, t, m + 12, 0.022, i ? 0.2 : -0.2));
// A felt melody over the culmination.
[[14.0, A5], [14.5, Fs5], [15.0, E5], [15.5, Fs5], [15.75, A5], [16.0, B5]].forEach(([t, m], i) => pluck(music, t, m, 0.06, i % 2 ? 0.15 : -0.15, 90 + i));

// ------------------------------------------------------------------ V. the signature (16.5-20)

// Lights down: the room's air falls away under the still-lit signature.
air(sfx, SYNC.lightsDown, SYNC.lift + 0.15, 5200, 420, 0.04, 161);
{
  const sp = speedOf(EASE.inOut);
  whoosh(sfx, SYNC.lift, SYNC.land, { gain: 0.07, amp: (k) => sp(k), f0: 3400, f1: 900, q: 0.8, pan: (k) => -0.5 + 0.5 * k, seed: 95, send: 0.35 });
}
pad(music, SYNC.lift, SYNC.land, GoverD, { gain: 0.085, attack: 0.25, release: 0.5, cutoff: 1700, seed: 96 }, 0.5);
sub(music, SYNC.lift, DURATION_S - 0.3, D1, 0.12, 0.2, 1.2);
pad(music, SYNC.land, DURATION_S - 0.4, Dend, { gain: 0.08, attack: 0.35, release: 1.6, cutoff: (t) => expLerp(1900, 900, t / 2.4), seed: 97 }, 0.55);
// The sonic signature: D-A-D in glass as the signature lands, a soft low bloom under it.
glint(sfx, SYNC.land, D6, 0.05, 0, 0.7);
glint(sfx, SYNC.land + 0.18, A5, 0.035, 0.15, 0.7);
glint(sfx, SYNC.land + 0.36, D6 + 12, 0.025, -0.1, 0.8);
thump(sfx, SYNC.land, 0.2, { f0: 80, f1: 38, glide: 0.06, tau: 0.5, seed: 98 });
// The address arrives with a small wooden click.
click(sfx, SYNC.cta, 0.1, 0, 99, 980);
pluck(music, SYNC.cta, D5, 0.045, 0, 99);

// ------------------------------------------------------------------ returns

{
  const echo = pingPong(DELAY, BEAT * 0.75, 0.3, 3000); // dotted eighth at 120 BPM
  for (let n = 0; n < N; n++) {
    music.L[n] += echo.L[n] * 0.4;
    music.R[n] += echo.R[n] * 0.4;
    SEND.L[n] += echo.L[n] * 0.2;
    SEND.R[n] += echo.R[n] * 0.2;
  }
}
const verb = freeverb(SEND, 0.84, 0.45);
{
  const d = sec(0.02);
  for (const ch of ["L", "R"] as const) {
    verb[ch].copyWithin(d, 0, N - d);
    verb[ch].fill(0, 0, d);
  }
}
for (let n = 0; n < N; n++) {
  music.L[n] += verb.L[n];
  music.R[n] += verb.R[n];
}

// The stop-down: the music falls away for the half second before the hit (the effects keep breathing).
for (let n = 0; n < N; n++) {
  const t = n / SR;
  if (t < SYNC.stopDown - 0.04 || t >= SYNC.hit) continue;
  const g = Math.max(0.06, 1 - smooth((t - (SYNC.stopDown - 0.04)) / 0.06));
  music.L[n] *= g;
  music.R[n] *= g;
}

// ------------------------------------------------------------------ space for the voice

// A smooth 0..1 envelope over the narration windows (lead-in 0.25 s, release 0.4 s).
const voEnv = new Float32Array(N);
for (let n = 0; n < N; n++) {
  const t = n / SR;
  let v = 0;
  for (const [a, b] of VO) v = Math.max(v, Math.min(smooth((t - (a - 0.25)) / 0.25), 1 - smooth((t - b) / 0.4)));
  voEnv[n] = v;
}
// Dynamic EQ by crossfade: a carved copy (voice band down 4.5 dB) blends in during the windows.
for (const ch of ["L", "R"] as const) {
  const carved = filt(filt(music[ch].slice(), "peak", 2400, 0.8, -4.5), "peak", 700, 1.0, -1.5);
  for (let n = 0; n < N; n++) music[ch][n] = music[ch][n] * (1 - voEnv[n]) + carved[n] * voEnv[n];
}
for (const b of [music, sfx]) {
  filt(b.L, "hp", 22);
  filt(b.R, "hp", 22);
}
// The very end rings out to digital silence.
for (const b of [music, sfx]) {
  for (let n = 0; n < N; n++) {
    const t = n / SR;
    const g = t > DURATION_S - 1.2 ? 1 - smooth((t - (DURATION_S - 1.2)) / 1.15) : 1;
    b.L[n] *= g;
    b.R[n] *= g;
  }
}

// ------------------------------------------------------------------ write

// Stems share one reference gain (the bed at -20 LUFS) so their balance is preserved for the mix.
const sum = (a: Bus, b: Bus): Bus => ({ L: a.L.map((v, i) => v + b.L[i]), R: a.R.map((v, i) => v + b.R[i]) });
const bed = sum(music, sfx);
const ref = dB(-20 - lufs(bed.L, bed.R));
const scale = (b: Bus, g: number): Bus => ({ L: b.L.map((v) => v * g), R: b.R.map((v) => v * g) });
writeWav24(join(OUT_STEMS, "music.wav"), scale(music, ref));
writeWav24(join(OUT_STEMS, "sfx.wav"), scale(sfx, ref));

// The instrumental master: -16 LUFS integrated, limited to -1.5 dBTP, leaving headroom for narration.
const prev = scale(bed, dB(-16 - lufs(bed.L, bed.R)));
const lim = limit(prev.L, prev.R, dB(-1.8));
writeWav24(OUT_PREVIEW, prev);

const fmt = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "-inf");
const m = scale(music, ref), s = scale(sfx, ref);
console.log(`stems at reference gain: music ${fmt(lufs(m.L, m.R))} LUFS, sfx ${fmt(lufs(s.L, s.R))} LUFS; narration windows carved: ${VO.length}`);
console.log(`instrumental limiter max ${lim.maxReductionDb.toFixed(2)} dB (${lim.limitedPct.toFixed(2)} % of samples)`);
console.log(ebur128(OUT_PREVIEW));
void ahr;
void G5;
