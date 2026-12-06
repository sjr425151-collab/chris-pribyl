// Shared film vocabulary: time, photographs under a camera, lens focus, the three type voices,
// the grade and the finish. Every value is a pure function of film time t.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { COLOR, FONT } from "../brand";
import { EASE, clamp01, lerp, ramp } from "../system/anim";
import { H, W, camTransform, type Cam } from "../system/camera";
import { FPS } from "./timing";

export const useT = () => useCurrentFrame() / FPS;

/** Intrinsic sizes of the photographs used (byte-identical copies of the website's files). */
export const PHOTO: Record<string, [number, number]> = {
  "court-01": [1200, 1800],
  "portrait-green": [1729, 1800],
  "live-mono": [1013, 1800],
  "silhouette-03": [1200, 1800],
  "court-02": [1200, 1800],
  "travel-village": [1350, 1800],
  "travel-dusk": [1527, 1800],
  "studio-session": [2500, 2205],
  "travel-street": [1350, 1800],
  "fashion-01": [1194, 1800],
  "travel-garden": [1350, 1800],
  "live-06": [1200, 1800],
};
export const photoSrc = (id: string) => staticFile(`photos/${id}.jpg`);

/** Where a photograph sits when it covers a box (object-fit: cover), in box pixels. */
export const cover = (id: string, boxW = W, boxH = H, posX = 0.5, posY = 0.5) => {
  const [iw, ih] = PHOTO[id];
  const k = Math.max(boxW / iw, boxH / ih);
  const w = iw * k;
  const h = ih * k;
  return { w, h, x: (boxW - w) * posX, y: (boxH - h) * posY, k };
};

/** The identity camera, and a true zoom about a screen point P (P stays put as s changes). */
export const CAM0: Cam = { x: W / 2, y: H / 2, s: 1 };
export const zoomAbout = (P: { x: number; y: number }, s: number): Cam => ({
  x: P.x - (P.x - W / 2) / s,
  y: P.y - (P.y - H / 2) / s,
  s,
});

/** A full-frame photograph seen through a camera, with lens blur and exposure. */
export const Shot: React.FC<{
  id: string;
  posX?: number;
  posY?: number;
  cam?: Cam;
  blur?: number;
  exposure?: number;
  opacity?: number;
  /** Drawn in the photograph's own space (under the camera, sharing its blur and exposure). */
  children?: React.ReactNode;
}> = ({ id, posX = 0.5, posY = 0.5, cam = CAM0, blur = 0, exposure = 1, opacity = 1, children }) => {
  if (opacity <= 0.001) return null;
  const r = cover(id, W, H, posX, posY);
  const filters = [blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "", Math.abs(exposure - 1) > 0.002 ? `brightness(${exposure.toFixed(3)})` : ""].join(" ").trim();
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity, filter: filters || undefined }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: camTransform(cam) }}>
        <Img src={photoSrc(id)} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, maxWidth: "none" }} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

export type Rect = { x: number; y: number; w: number; h: number };
export const FULL: Rect = { x: 0, y: 0, w: W, h: H };

/**
 * Blend two rectangles as a true zoom: width and height interpolate geometrically and the
 * centre moves in 1/s, so the motion reads as one even camera move, not a linear resize.
 */
export const mixRect = (a: Rect, b: Rect, k: number): Rect => {
  const q = clamp01(k);
  const w = a.w * Math.pow(b.w / a.w, q);
  const h = a.h * Math.pow(b.h / a.h, q);
  const m = Math.abs(b.w - a.w) < 1e-6 ? q : (1 / w - 1 / a.w) / (1 / b.w - 1 / a.w);
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  const cx = ax + (bx - ax) * m, cy = ay + (by - ay) * m;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
};

/** A photograph in a frame of any size (the portfolio tiles, the frame that opens). */
export const Tile: React.FC<{
  id: string;
  rect: Rect;
  pos?: string;
  opacity?: number;
  scale?: number;
  blur?: number;
  exposure?: number;
  inner?: number;
  innerOrigin?: string;
  z?: number;
}> = ({ id, rect, pos = "50% 50%", opacity = 1, scale = 1, blur = 0, exposure = 1, inner = 1, innerOrigin = "50% 50%", z = 0 }) => {
  if (opacity <= 0.001) return null;
  const filters = [blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "", Math.abs(exposure - 1) > 0.002 ? `brightness(${exposure.toFixed(3)})` : ""].join(" ").trim();
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        overflow: "hidden",
        opacity,
        transform: scale !== 1 ? `scale(${scale.toFixed(5)})` : undefined,
        filter: filters || undefined,
        zIndex: z,
        background: COLOR.ink,
      }}
    >
      <Img
        src={photoSrc(id)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: pos,
          transform: inner !== 1 ? `scale(${inner.toFixed(5)})` : undefined,
          transformOrigin: innerOrigin,
        }}
      />
    </div>
  );
};

/* —— type —— */

export type Voice = "build" | "focus" | "exposure";

/**
 * One chunk of a statement, arriving whole in one of three voices (never two lines alike in a row):
 *   build    rises a little as its blur clears and its tracking tightens
 *   focus    racks into focus like the lens (blur, a whisper of scale), no travel
 *   exposure arrives as light: over-bright and wide, settling to its tracking
 * Every chunk leaves together with its line, faster than it came.
 */
export const Chunk: React.FC<{ t: number; at: number; out: number; voice: Voice; children: React.ReactNode; style?: React.CSSProperties }> = ({
  t,
  at,
  out,
  voice,
  children,
  style,
}) => {
  const dur = voice === "build" ? 0.9 : voice === "focus" ? 0.8 : 1.0;
  const k = ramp(t, at, at + dur, EASE.out);
  const o = ramp(t, out, out + 0.42, EASE.in);
  if (o >= 1) return null;
  // Before it arrives a chunk still holds its place, so the lines above never jump when it comes in.
  if (k <= 0) return <div style={{ ...style, visibility: "hidden" }}>{children}</div>;
  let s: React.CSSProperties = {};
  if (voice === "build")
    s = {
      opacity: k * (1 - o),
      transform: `translateY(${((1 - k) * 26 - o * 10).toFixed(2)}px)`,
      filter: `blur(${((1 - k) * 9 + o * 6).toFixed(2)}px)`,
      letterSpacing: `${lerp(0.035, 0, k).toFixed(4)}em`,
    };
  if (voice === "focus")
    s = {
      opacity: Math.pow(k, 0.6) * (1 - o),
      transform: `scale(${lerp(1.035, 1, k).toFixed(4)})`,
      filter: `blur(${((1 - k) * 18 + o * 7).toFixed(2)}px)`,
    };
  if (voice === "exposure")
    s = {
      opacity: Math.min(1, k * 1.6) * (1 - o),
      letterSpacing: `${lerp(0.12, 0, k).toFixed(4)}em`,
      filter: `blur(${((1 - k) * 4 + o * 6).toFixed(2)}px) brightness(${lerp(1.9, 1, k).toFixed(3)})`,
      textShadow: `0 0 ${(28 * (1 - k)).toFixed(1)}px rgba(255,250,242,${(0.85 * (1 - k)).toFixed(3)})`,
    };
  return <div style={{ ...s, ...style }}>{children}</div>;
};

/** A two-chunk statement, centred at the bottom of a full-bleed photograph (inside the Reels safe area). */
export const Statement: React.FC<{
  t: number;
  at: readonly [number, number, number];
  lines: readonly [string, string];
  italic?: boolean[];
  voice: Voice;
  size?: number;
  bottom?: number;
}> = ({ t, at: [a, b, out], lines, italic = [false, false], voice, size = 100, bottom = 470 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom, textAlign: "center", color: COLOR.paper, fontFamily: FONT.serif }}>
    {lines.map((line, i) => (
      <Chunk key={line} t={t} at={i === 0 ? a : b} out={out} voice={voice}>
        <div
          style={{
            fontSize: size,
            lineHeight: 1.04,
            fontWeight: italic[i] ? 300 : 400,
            fontStyle: italic[i] ? "italic" : "normal",
            letterSpacing: "-0.01em",
            textShadow: "0 1px 3px rgba(12,11,10,0.35), 0 2px 24px rgba(12,11,10,0.45)",
          }}
        >
          {line}
        </div>
      </Chunk>
    ))}
  </div>
);

/** The grade over photographs: a deeper floor for the type, a breath of shade at the top. */
export const Grade: React.FC<{ o?: number }> = ({ o = 1 }) =>
  o <= 0.001 ? null : (
    <AbsoluteFill
      style={{
        opacity: o,
        background:
          "linear-gradient(to top, rgba(12,11,10,0.86) 0%, rgba(12,11,10,0.66) 22%, rgba(12,11,10,0.34) 36%, rgba(12,11,10,0) 52%), linear-gradient(to bottom, rgba(12,11,10,0.32) 0%, rgba(12,11,10,0) 14%)",
      }}
    />
  );

/** Photographic flash (warm white). */
export const Flash: React.FC<{ o: number }> = ({ o }) => (o <= 0.002 ? null : <AbsoluteFill style={{ background: COLOR.flash, opacity: o }} />);

/** Fine animated grain and a soft vignette. Deterministic per frame. */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 80% at 50% 46%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.4) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.085, mixBlendMode: "overlay" }}>
        <svg width={W} height={H}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 97} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};
