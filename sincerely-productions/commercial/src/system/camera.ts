// Adapted from peak-retail-film/src/system/camera.ts for a 1080×1920 frame.
// A 2D camera over a world (here: a photograph's displayed pixels). s = screen px per world px;
// (x, y) = the world point at the centre of the frame. Zooms interpolate geometrically and the
// centre in 1/s, so a point fixed in both keys stays fixed for the whole move (a true zoom).
import { clamp01 } from "./anim";

export const W = 1080;
export const H = 1920;

export type Cam = { x: number; y: number; s: number };

export const mixCam = (a: Cam, b: Cam, k: number): Cam => {
  const q = clamp01(k);
  const s = a.s * Math.pow(b.s / a.s, q);
  const m = Math.abs(b.s - a.s) < 1e-6 ? q : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s);
  return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m, s };
};

/** CSS transform (origin 0 0) that shows the world through camera c. */
export const camTransform = (c: Cam) => `translate(${(W / 2 - c.x * c.s).toFixed(3)}px, ${(H / 2 - c.y * c.s).toFixed(3)}px) scale(${c.s.toFixed(5)})`;

export const toScreen = (c: Cam, x: number, y: number) => ({ X: (x - c.x) * c.s + W / 2, Y: (y - c.y) * c.s + H / 2 });
