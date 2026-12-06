// Sincerely Productions — 20 s vertical commercial. One continuous system, five acts:
//   I    the light      a lone artist under a single spotlight; the light switches on, the camera pulls back
//   II   intention      the lens racks to two faces (focus-pull cuts); the first half of the tagline
//   III  the work       the last frame shrinks into the portfolio, eight frames land like a shutter burst,
//                       one frame opens to full screen (the website's Flip move); the second half of the tagline
//   IV   felt           flash cut on the hit; the camera rises with a raised hand; the motto
//   V    the signature  the photograph goes dark under its lit watermark; the mark lifts off and becomes the
//                       end card; the address
// Photographs are the client's own, unaltered (crop, scale, focus and exposure only).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { COLOR, COPY, FONT, SIGNATURE } from "../brand";
import { EASE, lerp, ramp } from "../system/anim";
import { H, W, mixCam, type Cam } from "../system/camera";
import { CAM0, Finish, Flash, FULL, Grade, Shot, Statement, Tile, Chunk, cover, mixRect, useT, zoomAbout, type Rect } from "./kit";
import { COPY_AT, SYNC } from "./timing";
import { WATERMARK, WATERMARK_FILL } from "./watermark";

export type FilmProps = { audio: "none" | "instrumental" | "mix" };

/* —— Act I: the light —— */
const COURT_START: Cam = { x: 576, y: 1056, s: 1.22 }; // tight on the figure, the spotlight's pool below
// Frames 0-10: the court lamp strikes three times (frames 2, 5, 8) before it holds.
const FLICKER = [0.3, 0.32, 1.1, 0.62, 0.5, 1.06, 0.78, 0.72, 1.04, 0.95, 1.0];

/* —— Act III: the portfolio grid (3×3 frames of 264×352, gap 22), centred inside the Reels safe area
   (clear of the top bar, the caption area and the right-hand buttons) —— */
const TILE_W = 264, TILE_H = 352, GAP = 22;
const GRID_C = { x: W / 2, y: 880 };
const GRID_X0 = GRID_C.x - (3 * TILE_W + 2 * GAP) / 2, GRID_Y0 = GRID_C.y - (3 * TILE_H + 2 * GAP) / 2;
const SLOT = (i: number): Rect => ({ x: GRID_X0 + (i % 3) * (TILE_W + GAP), y: GRID_Y0 + Math.floor(i / 3) * (TILE_H + GAP), w: TILE_W, h: TILE_H });
// The portfolio keeps breathing (a slow creep) until a frame opens: no dead hold.
const gridScale = (t: number) => lerp(1, 1.02, ramp(t, SYNC.carry + SYNC.carryDur, SYNC.open + 0.3, EASE.sine));
const scaled = (r: Rect, s: number): Rect => ({ x: GRID_C.x + (r.x - GRID_C.x) * s, y: GRID_C.y + (r.y - GRID_C.y) * s, w: r.w * s, h: r.h * s });
const slotAt = (i: number, t: number) => scaled(SLOT(i), gridScale(t));

const TILES = [
  { slot: 0, id: "silhouette-03", pos: "50% 0%" },
  { slot: 1, id: "court-02", pos: "50% 3%" }, // 3 %: clears the two white border rows at the top of the file
  { slot: 2, id: "travel-village", pos: "50% 50%" },
  { slot: 3, id: "travel-dusk", pos: "0% 50%" },
  { slot: 5, id: "studio-session", pos: "58% 50%" }, // opens; its watermark stays out of frame at 58 %
  { slot: 6, id: "travel-street", pos: "50% 50%" },
  { slot: 7, id: "fashion-01", pos: "50% 0%" },
  { slot: 8, id: "travel-garden", pos: "50% 50%" },
];
const DEAL_ORDER = [0, 1, 2, 5, 8, 7, 6, 3]; // clockwise around the carried centre frame
const OPEN_SLOT = 5;

/* —— Act IV/V: the last photograph and its watermark —— */
const LIVE = cover("live-06", W, H, 0, 0.5);
const LIVE_START: Cam = { x: 704, y: 1120, s: 1.2 }; // low on the body; the camera rises to the raised hand
// The client's watermark in live-06.jpg (registered by tools/brand/watermark.py, rotated −2.5° in the photo),
// and the fill plate that stands in for its pixels once the mark has lifted away.
const SIG_FROM: Rect = { x: LIVE.x + WATERMARK.x * LIVE.k, y: LIVE.y + WATERMARK.y * LIVE.k, w: WATERMARK.w * LIVE.k, h: WATERMARK.h * LIVE.k };
const PLATE: Rect = { x: LIVE.x + WATERMARK_FILL.x * LIVE.k, y: LIVE.y + WATERMARK_FILL.y * LIVE.k, w: WATERMARK_FILL.w * LIVE.k, h: WATERMARK_FILL.h * LIVE.k };
const SIG_W = 760;
const SIG_TO: Rect = { x: W / 2 - SIG_W / 2, y: 830 - (SIG_W * SIGNATURE.h) / SIGNATURE.w / 2, w: SIG_W, h: (SIG_W * SIGNATURE.h) / SIGNATURE.w };

export const Film: React.FC<FilmProps> = ({ audio }) => {
  const t = useT();
  const frame = useCurrentFrame();
  const [f1, f2] = SYNC.focus;

  // I — the light
  // The pull-back: most of it with the light, the rest a slow drift that carries into the first cut.
  const courtCam = mixCam(COURT_START, CAM0, 0.86 * ramp(t, 0, 2.4, EASE.out) + 0.14 * ramp(t, 1.4, f1, EASE.sine));
  const courtExposure = frame < FLICKER.length ? FLICKER[frame] : 1;
  const courtBlur = 16 * ramp(t, f1 - SYNC.focusOut, f1, EASE.in);

  // II — intention
  const green = cover("portrait-green", W, H, 0.66, 0.5);
  const greenFace = { x: green.x + 0.53 * green.w, y: green.y + 0.33 * green.h };
  const greenCam = zoomAbout(greenFace, lerp(1, 1.014, ramp(t, f1, f2, EASE.outSoft)));
  const greenBlur = 16 * (1 - ramp(t, f1, f1 + SYNC.focusIn, EASE.out)) + 16 * ramp(t, f2 - SYNC.focusOut, f2, EASE.in);

  // II → III — live-mono: refocuses, then shrinks into the grid's centre frame
  const carryK = ramp(t, SYNC.carry, SYNC.carry + SYNC.carryDur, EASE.inOut);
  const monoRect = t < SYNC.carry ? FULL : mixRect(FULL, slotAt(4, t), carryK);
  const monoInner = lerp(lerp(1, 1.014, ramp(t, f2, SYNC.carry, EASE.outSoft)), 1, carryK);
  const monoBlur = 16 * (1 - ramp(t, f2, f2 + SYNC.focusIn, EASE.out));

  // III — the frames land, then one opens
  const recede = ramp(t, SYNC.open, SYNC.open + 0.55, EASE.in);
  const openK = ramp(t, SYNC.open, SYNC.open + SYNC.openDur, EASE.inOut);
  const openRect = t < SYNC.open ? slotAt(OPEN_SLOT, t) : mixRect(slotAt(OPEN_SLOT, SYNC.open), FULL, openK);
  const openInner = Math.pow(1.07, ramp(t, SYNC.open + SYNC.openDur, SYNC.stopDown + 0.1, EASE.sine));
  const stopDown = 1 - 0.28 * ramp(t, SYNC.stopDown - 0.05, SYNC.hit, EASE.in);

  // IV — felt
  const liveCam = mixCam(LIVE_START, CAM0, ramp(t, SYNC.hit, SYNC.tiltLand, EASE.outSoft));
  // Lights down: the photograph goes out under its still-lit signature before the signature moves,
  // so the mark lifts off a dark frame. Under the lit signature the fill plate takes the place of the
  // photograph's own copy, so when the mark leaves nothing is left behind.
  const dim = 0.9 * ramp(t, SYNC.lightsDown, SYNC.lift + 0.1, EASE.inOut) + 0.1 * ramp(t, SYNC.lift + 0.1, SYNC.lift + 0.8, EASE.inOut);
  const plate = ramp(t, SYNC.lightsDown, SYNC.lightsDown + 0.25, EASE.inOut);
  const liveExposure = lerp(1, 0.05, dim);
  const flash = t >= SYNC.hit ? 0.75 * (1 - ramp(t, SYNC.hit, SYNC.hit + 0.27, EASE.out)) : 0;
  // The darkened photograph dissolves into the ink ground of the end card (no pop).
  const liveFade = 1 - ramp(t, SYNC.lift + 0.55, SYNC.land + 0.2, EASE.inOut);

  // V — the signature
  const liftK = ramp(t, SYNC.lift, SYNC.land, EASE.inOut);
  const sigRect = mixRect(SIG_FROM, SIG_TO, liftK);
  const sigRot = WATERMARK.rot * (1 - liftK); // the photograph's tilt levels out as the mark lifts
  const creep = lerp(1, 1.022, ramp(t, SYNC.land, 20, EASE.outSoft));
  const glow = ramp(t, SYNC.land - 0.35, SYNC.land + 0.5, EASE.out);

  // The grade sits over photographs only: it lifts while the grid is on the ink ground.
  const gradeO = Math.min(1 - ramp(t, SYNC.carry, SYNC.carry + SYNC.carryDur, EASE.inOut) + openK, 1) * (1 - dim);

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.ink }}>
      {t < f1 && <Shot id="court-01" posX={0} cam={courtCam} exposure={courtExposure} blur={courtBlur} />}
      {t >= f1 && t < f2 && <Shot id="portrait-green" posX={0.66} cam={greenCam} blur={greenBlur} />}

      {t >= f2 && t < SYNC.hit && (
        <AbsoluteFill style={{ isolation: "isolate" }}>
          {t < SYNC.open + 0.6 && (
            <Tile id="live-mono" pos="50% 0%" rect={monoRect} inner={monoInner} innerOrigin="45% 22%" blur={monoBlur + 6 * recede} opacity={1 - recede} scale={lerp(1, 0.94, recede)} z={2} />
          )}
          {t >= SYNC.carry && TILES.map(({ slot, id, pos }) => {
            const d = SYNC.deal[DEAL_ORDER.indexOf(slot)];
            const k = ramp(t, d, d + SYNC.dealDur, EASE.out);
            if (k <= 0) return null;
            const isOpen = slot === OPEN_SLOT;
            const r = isOpen ? 1 : recede;
            return (
              <Tile
                key={id}
                id={id}
                pos={pos}
                rect={isOpen ? openRect : slotAt(slot, t)}
                opacity={k * (1 - (isOpen ? 0 : r))}
                scale={lerp(1.06, 1, k) * (isOpen ? 1 : lerp(1, 0.94, r))}
                exposure={lerp(1.8, 1, k) * (isOpen ? stopDown : 1)}
                blur={isOpen ? 0 : 6 * r}
                inner={isOpen ? openInner : 1}
                innerOrigin="47% 40%"
                z={isOpen ? 5 : 1}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {t >= SYNC.hit && t < SYNC.land + 0.2 && (
        <Shot id="live-06" posX={0} cam={liveCam} exposure={liveExposure} opacity={liveFade} blur={12 * ramp(t, SYNC.lightsDown, SYNC.lift + 0.8, EASE.inOut)}>
          {plate > 0 && (
            <Img
              src={staticFile(WATERMARK_FILL.file)}
              style={{ position: "absolute", left: PLATE.x, top: PLATE.y, width: PLATE.w, height: PLATE.h, maxWidth: "none", opacity: plate }}
            />
          )}
        </Shot>
      )}

      {/* the signature lifts from the photograph's own watermark and becomes the end card */}
      {t >= SYNC.lightsDown && (
        <AbsoluteFill style={{ transformOrigin: "540px 930px", transform: `scale(${creep.toFixed(5)})` }}>
          <AbsoluteFill
            style={{ opacity: 0.55 * glow, background: "radial-gradient(ellipse 52% 26% at 50% 43%, rgba(237,230,218,0.11), rgba(237,230,218,0) 70%)" }}
          />
          <Img
            src={staticFile(SIGNATURE.file)}
            style={{
              position: "absolute",
              left: sigRect.x,
              top: sigRect.y,
              width: sigRect.w,
              height: sigRect.h,
              transform: Math.abs(sigRot) > 1e-5 ? `rotate(${sigRot.toFixed(5)}rad)` : undefined,
            }}
          />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1236, textAlign: "center" }}>
            <Chunk t={t} at={SYNC.cta} out={99} voice="build">
              <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 34, letterSpacing: "0.3em", textIndent: "0.3em", textTransform: "uppercase", color: "rgba(237,230,218,0.84)" }}>
                {COPY.cta}
              </div>
              <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontWeight: 400, fontSize: 100, lineHeight: 1.1, marginTop: 12, color: COLOR.paper }}>{COPY.url}</div>
            </Chunk>
          </div>
        </AbsoluteFill>
      )}

      <Grade o={gradeO} />

      <Statement t={t} at={COPY_AT.intention} lines={COPY.intention} italic={[false, true]} voice="build" size={100} />
      <Statement t={t} at={COPY_AT.sincerely} lines={COPY.sincerely} italic={[false, true]} voice="focus" size={118} />
      <Statement t={t} at={COPY_AT.felt} lines={COPY.felt} italic={[false, true]} voice="exposure" size={130} />

      <Flash o={flash} />
      <Finish />
      {audio === "instrumental" && <Audio src={staticFile("audio/sincerely-instrumental.wav")} />}
      {audio === "mix" && <Audio src={staticFile("audio/sincerely-mix.wav")} />}
    </AbsoluteFill>
  );
};
