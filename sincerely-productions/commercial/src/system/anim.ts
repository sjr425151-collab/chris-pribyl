// Reused from everstaff-commercial/src/system/anim.ts.
// Time-based animation helpers. Every scene is a pure function of film time t (s).
import { Easing } from "remotion";

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const EASE = {
  linear: (x: number) => x,
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  sine: Easing.bezier(0.37, 0, 0.63, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outSoft: Easing.bezier(0.33, 1, 0.68, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  inStrong: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.45, 0.64, 1),
};

/** Eased 0..1 progress of t through [a, b]. */
export const ramp = (t: number, a: number, b: number, ease: (x: number) => number = EASE.linear) =>
  ease(clamp01((t - a) / (b - a)));

/** 0..1 envelope: rises over [a, a + rise], falls over [b - fall, b]. */
export const span = (t: number, a: number, b: number, rise = 0.3, fall = 0.3, ease = EASE.outSoft) =>
  Math.min(ramp(t, a, a + rise, ease), 1 - ramp(t, b - fall, b, EASE.sine));

/** Deterministic pseudo-random in [0, 1) from an integer seed. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
