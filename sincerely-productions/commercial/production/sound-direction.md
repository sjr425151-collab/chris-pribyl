# Sincerely Productions: music and sound design direction

The soundtrack is an **original score and sound design written for this film.** It is synthesised
from oscillators, filtered noise and additive partials in `tools/audio/score.mts`. There are no
samples, loops or library music, so there is no third-party audio licence to clear. Every sound
follows a picture event in `src/film/timing.ts`, so the sound moves with the cut if the timing
table changes.

## Intent

Intimate, warm and cinematic: a photographer's room, not a trailer. The score stays under the
photographs and never sells over them. Most of the sound is **felt** rather than heard: soft felt
piano and harp tones, air, a heartbeat, glass. Two moments are loud on purpose:
- the light switching on (the open);
- the hit on the flash cut (the culmination).

The film is built to work muted, because most Reels autoplay without sound. Sound adds weight and
intimacy but is never needed to understand the film.

- **Key and tempo:** D major, 120 BPM. A beat is 0.5 s, and every act starts on a beat.
- **Palette:**
  - felt pads with slow filter movement;
  - a felt-harp arpeggio in eighths through a dotted-eighth ping-pong delay;
  - plucked felt notes;
  - glass glints;
  - low sub tones;
  - air and breath (filtered noise);
  - a soft heartbeat knock;
  - a mechanical shutter (click, body, tick).
- **Space:** one shared room (Freeverb, a long but dark tail) and a ping-pong delay for the plucks.
  The sound design sends less to the room than the music does, so actions stay close.
- **Harmony:**
  - Bm9 (the dark before the light);
  - G maj9 → D/F♯ (intention);
  - Em9 → G maj9 → A sus4 → A (the work, rising);
  - D add9 on the hit;
  - G/D → D at the signature, a plagal "amen" close: warm, resolved, unshowy.

## Cue sheet (synced to picture)

| Time (s)    | Picture | Sound |
|-------------|---------|-------|
| 0.00 – 0.33 | The court lamp switches on and strikes three times (frames 2, 5, 8) before it holds | A heavy switch thump on frame 0; a short 120 Hz mains swell; a tick on each strike |
| 0.00 – 3.00 | Pull-back from the lone artist, drifting on into the first cut | B1 sub and Bm9 pad opening from a dark filter; three felt notes F♯5–E5–D5; a glint as the light catches the lens (2.40) |
| 2.62 – 3.55 | Focus pull: defocus, cut, refocus | Air muffling down (9 kHz → 650 Hz) into the cut and opening back up, with a reverse breath into 3.00 |
| 3.00 – 13.5 | Intention and the work | A soft heartbeat on every beat; it rests while the frame opens |
| 3.00 – 7.00 | Two faces, type arrives | G maj9 → D/F♯; felt-harp eighths walking upward; a breath under each line of type |
| 5.00        | Second focus pull | The same air move as at 3.00 (the same gesture gets the same sound) |
| 7.00 – 7.85 | The frame shrinks into the portfolio | A falling breath, shaped by the move's own speed curve |
| 7.30 – 8.31 | Eight frames land, accelerating | Eight shutters alternating two variants, panned to each frame's slot, stepping down in level as they speed up; a glint after the last one |
| 9.50 – 10.5 | One frame opens to full screen | A rising breath with the move; lands into G maj9 with a soft thump |
| 10.5 – 13.5 | *Every frame is created sincerely.* | G maj9 → A sus4 → A; a riser and shimmer build |
| 13.46 – 14.0 | Stop-down (the frame dims) | The music drops out for half a second; a reverse swell inhales into the hit |
| 14.00       | Flash cut | The hit: a low impact, the flash's pop and a long bright air; D1/D2 sub; D add9 |
| 14.0 – 16.2 | The camera rises with the raised hand; *Made to be felt, / not just seen.* (14.4, 14.8) | Air rising with the move; a felt melody A5–F♯5–E5–F♯5–A5–B5; a glint under each line of type |
| 16.20       | Lights down: the photograph goes dark, the signature stays lit | The room's air falls away (5.2 kHz → 420 Hz) |
| 16.50 – 17.5 | The signature lifts and travels to centre | A panned whoosh following the move; G/D pad |
| 17.50       | The signature lands | The **sonic signature**: glass D6, A5, D7 (17.50, 17.68, 17.86); a soft low bloom; the chord resolves to D |
| 17.85       | VIEW THE PORTFOLIO · sincerely.productions | A small wooden click and one felt pluck (D5) |
| 18.8 – 20.0 | End card holds | A long, quiet tail fading to digital silence at 20.0 |

The **D–A–D glint motif** is the brand's sound logo: three glass notes as the signature lands. It
can be reused alone at the end of future Reels for continuity.

## Mix architecture

- **Stems** (48 kHz, 24-bit): `public/audio/stems/music.wav` and `sfx.wav`. Both share one
  reference gain, with the bed at −20 LUFS, so their balance carries into the voice mix.
- **Voice space is pre-carved.** Inside each narration window the music crossfades to a copy with
  the voice band dipped: 2.4 kHz −4.5 dB and 700 Hz −1.5 dB, with a 0.25 s lead-in and 0.4 s
  release. Space is waiting for the voice before any ducking.
- **The two silences are deliberate.** The stop-down (13.46–14.0) and the ring-out (last 1.2 s) are
  part of the composition.
- **Instrumental master** (`public/audio/sincerely-instrumental.wav`, in the narration-ready MP4):
  - Measured on the encoded MP4: −16.4 LUFS integrated, −1.8 dBTP true peak, 4.6 LU range.
  - Peak limiting is light and only on transients.
  - This leaves headroom for the narration.
- **Final mix with narration** (`npm run mix`):
  - The voice is levelled to −17 LUFS against the −20 LUFS bed.
  - The music ducks 6 dB and the sound design 3 dB under speech, with an 80 ms look-ahead and
    about 350 ms release, on top of the carve.
  - Target: the voice sits 8–15 LU above the bed while speaking. The tool reports the figure.
  - The voice's loudest syllables are held on the voice alone (ceiling 10 dB over its loudness), so
    the master limiter never pulls the music down with them.
  - The master targets −14 LUFS integrated, true peak ≤ −1.3 dBTP in the WAV, so the AAC encode
    stays ≤ −1.0 dBTP, the Instagram/Reels delivery target.
- **As delivered** (`deliverables/sincerely-productions-reel.mp4`, measured on the MP4):
  - −14.0 LUFS integrated, −1.5 dBTP true peak, 4.2 LU range.
  - The voice is 9.7 LU above the bed while it speaks.
  - The master limiter takes at most about 1 dB during speech. The only deep reduction (5.5 dB) is
    the few-millisecond transient of the 14.0 s hit, exactly as in the instrumental master.
  - The audio matches the mix WAV sample-for-sample, with no AAC offset.
- **Sync:** measured on the encoded file, audio onsets land within 1 ms of their picture events
  (light-on at frame 0; hit at frame 420). The MP4's edit list compensates for AAC priming.

## If the score is ever replaced

If the client prefers a licensed track or a composer's cue:
- keep the sound design stem (`sfx.wav`), because it carries the sync;
- choose music that rests or drops at 13.5 s and lands a downbeat at 14.0 s;
- the music should resolve, not fade, at 17.5 s;
- leave 1–3 kHz space in the narration windows;
- confirm the licence covers paid social advertising on Instagram (sync and master rights)
  before publishing.
