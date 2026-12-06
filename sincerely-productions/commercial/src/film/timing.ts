// The single timing table for the Sincerely Productions commercial. Picture, score and
// narration all read it. Tempo 120 BPM: a beat is 0.5 s; every act starts on a beat.

export const FPS = 30;
export const BPM = 120;
export const BEAT = 60 / BPM;
export const DURATION_S = 20;
export const DURATION = Math.round(DURATION_S * FPS);

/** Acts (s). */
export const ACT = {
  light: 0, // I    one hero: the lone artist under a single spotlight
  intention: 3, // II   the lens finds two faces
  work: 7, // III  the frame joins the portfolio; one frame opens
  felt: 14, // IV   culmination
  signature: 16.2, // V    the photograph goes dark, its signature stays lit, lifts off and becomes the end card
  end: DURATION_S,
} as const;

/** Picture events the sound follows (s). */
export const SYNC = {
  lightOn: 0, // the court light switches on
  lensGlint: 2.4, // the light catches the lens (a glint); the pull-back keeps drifting into the first cut
  focus: [3.0, 5.0] as const, // focus-pull cuts (each hidden inside the defocus)
  focusOut: 0.38, // defocus before each focus cut
  focusIn: 0.55, // refocus after it
  carry: 7.0, // the full frame shrinks into the portfolio grid
  carryDur: 0.85,
  deal: [7.3, 7.5, 7.68, 7.84, 7.98, 8.1, 8.21, 8.31] as const, // eight frames land, accelerating (shutter)
  dealDur: 0.38,
  open: 9.5, // one frame opens to full screen
  openDur: 1.0,
  stopDown: 13.5, // the 0.5 s breath before the biggest hit
  hit: 14.0, // culmination: flash cut
  tiltLand: 16.2, // the rising camera settles as the lights go down
  lightsDown: 16.2, // the photograph goes dark; its signature stays lit
  lift: 16.5, // the watermark lifts
  land: 17.5, // the signature lands, centred
  cta: 17.85, // the call to action, as the name ends
} as const;

/** Copy windows: [first chunk in, second chunk in, out] (s). */
export const COPY_AT = {
  intention: [3.45, 3.95, 6.55],
  sincerely: [10.85, 11.35, 13.35],
  felt: [14.4, 14.8, 16.5],
} as const;

/**
 * Narration, written after picture review (production/narration-script.md): the founder's own words,
 * quoted from the website. Each line's window is [first syllable, last sound] (s) as placed in the
 * final mix (production/voiceover/cuts.json: the ElevenLabs take, each sentence uncut); the score
 * carves its voice band inside them.
 */
export const VO_LINES = [
  { id: "01", text: "I don't chase every opportunity.", at: [0.5, 2.8] }, // after the lamp strikes; the type answers it at 3.45
  { id: "02a", text: "On stage,", at: [8.12, 9.1] }, // as the shutter burst completes, over the full portfolio
  { id: "02b", text: "in studio", at: [9.3, 10.21] }, // "stu-" (9.43) as the studio frame begins to open (9.5)
  { id: "02c", text: "and on the street.", at: [10.32, 11.66] }, // settles as the next line of type arrives
  { id: "03a", text: "Sincerely", at: [16.89, 17.45] }, // the signature lifts off the photograph
  { id: "03b", text: "Productions.", at: [17.47, 18.2] }, // lands with the signature (17.5), under the end card
] as const;
export const VO: readonly (readonly [number, number])[] = VO_LINES.map((l) => l.at);
