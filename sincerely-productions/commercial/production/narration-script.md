# Sincerely Productions: narration script (for ElevenLabs)

Written after the picture was locked and reviewed. Every timing below is measured from the
rendered commercial (`deliverables/sincerely-productions-reel-narration-ready.mp4`, 20.0 s, 30 fps).

**The idea.** The voice and the on-screen type take turns. The voice speaks in the gaps between
lines of type. It overlaps them only as a line fades out or just begins to arrive. The voice adds
what the picture can't say: who is behind the camera. It ends by signing the studio's name as the
signature lands.

**Every word is the founder's own,** quoted from the Sincerely Productions website
(About page and the home page's Selected Work section), except the closing sign-off: at the
client's request it is the studio's name, "Sincerely Productions." Nothing is invented and no claim is added.
That makes 15 words in 20 seconds, which leaves the photographs room to breathe.

---

## 1. Clean script (copy-ready)

```
I don't chase every opportunity.

On stage, in studio and on the street.

Sincerely Productions.
```

---

## 2. Timestamped narration guide

**Delivered (final, client-approved).** The final narration is ElevenLabs, voice *Liam*, Eleven v4,
supplied by the client: one take of all three sentences, 2026-12-06 22:02:09, closing "Sincerely
Productions." It replaces the earlier Multilingual v2 take (2026-12-06 01:07:48), which closed
"Sincerely, Gerardo." The take is in
`production/voiceover/narration-take.mp3` and its cut map in `production/voiceover/cuts.json`.

Each sentence is placed whole, keeping the read's own phrasing; the cuts only trim the room tone
between sentences. The windows below are where the words sit in the finished commercial,
`deliverables/sincerely-productions-reel.mp4`. Transcribing the finished file back gives every word
as scripted.

Times are film time (s). A window runs from the first syllable to the last sound. The mix tool
places each line's first syllable exactly at the start of its window (`src/film/timing.ts`,
`VO_LINES`).

| ID  | Window (s)    | On screen                                                                 | Line                                | Delivery |
|-----|---------------|---------------------------------------------------------------------------|-------------------------------------|----------|
| 01  | 0.50 – 2.80   | The court light flickers on; the camera pulls back from a lone artist     | **I don't chase every opportunity.** | Quiet conviction. Stress *chase*. Falling end, no lift. |
| —   | 2.80 – 8.12   | The lens racks to a face; type: *Every project is / chosen with intention.* (3.45–6.97); the frame shrinks into the portfolio; shutter burst (7.30–8.31) | *(silence)* | The type answers line 01. Leave it alone. |
| 02a | 8.12 – 9.10   | The shutter burst completes; the full portfolio                            | **On stage,**                        | A place, not a list item. Slight lift. |
| 02b | 9.30 – 10.21  | The studio frame opens to full screen from 9.50                            | **in studio**                        | *Stu-* (9.44) lands as the frame begins to open. Slight lift. |
| 02c | 10.32 – 11.66 | The studio session, full frame; *Every frame is* arrives (10.85)            | **and on the street.**               | Settles. Falling end. |
| —   | 11.66 – 16.89 | Type: *created sincerely.*; stop-down (13.5); flash cut on the hit (14.0); type: *Made to be felt, / not just seen.* (14.4–16.9, fading from 16.5); lights down (16.2) | *(silence)* | The culmination belongs to the picture and the score. |
| 03a | 16.89 – 17.45 | The photograph goes dark; its signature lifts off and rises                | **Sincerely**                        | Warm, like signing a letter. |
| 03b | 17.46 – 18.20 | The signature lands, centred (17.50)                                       | **Productions.**                     | Resolved. The last words of the film. |
| —   | 17.85 – 20.00 | VIEW THE PORTFOLIO · *sincerelyprod.com* (arrives under "Productions")      | *(silence)*                          | The score resolves. The address is not voiced. |

Speaking rate: about 4.5 syllables a second inside each window, a measured conversational pace.
That is unhurried, though not slowed.

---

## 3. Pauses and emphasis

- **01**: *I don't **chase** every opportunity.* Put the weight on *chase*, with a lighter touch on
  *every*. Do not lean on *don't*, which makes it sound defensive. One breath before the line is
  fine and adds intimacy. Let the line end and fall away.
- **02**: three places, three even beats: *On **stage**, … in **stu**dio … and on the **street**.*
  The first two lift slightly and the third falls. Leave a clean pause between the phrases (0.4 s
  or more in the take). The mix places each phrase on its own beat, so the take's exact pause
  lengths don't matter, but the pauses must be clean.
- **03**: ***Sin**cerely,* … *Ge**rar**do.* Leave a clean pause of 0.4 s or more between the
  words, for the same reason. *Sincerely* is warm. The name is said plainly, lower, and closes the
  film.
- **Pronouncing the name.** Confirm with Gerardo how he says his name before generating.
  - Spanish: /xeˈɾaɾðo/, *heh-RAR-doh*.
  - English: /dʒəˈrɑːrdoʊ/, *juh-RAR-doh*.

  If the model guesses wrong:
  - **Eleven v4:** use the IPA between slashes.
  - **Multilingual v2:** respell, e.g. *Heh-RAR-doh*, or add a pronunciation dictionary alias.

---

## 4. Voice

**Whose voice.** The lines are in Gerardo's first person and end with his name. Use one of these,
in order of preference:

1. **Gerardo's own voice,** recorded by him. The mix tool takes any recording; see section 7. This
   is the most sincere option, and the brand is called *Sincerely*.
2. **A Professional Voice Clone of Gerardo,** created through ElevenLabs' own verification by him.
3. **A library voice reading his words,** only with Gerardo's written approval of both the script
   and the voice. Without that approval, use the narrator alternative in section 8. It has no first
   person and no name.

**Voice characteristics** (for casting a library voice, or for directing Gerardo):
- **Register:** warm, low-to-mid. Close-mic intimacy, as if speaking to one person a metre away.
- **Accent and age:** match Gerardo's own natural accent and age. A stand-in voice should be
  plausibly his.
- **Manner:** quietly confident, unhurried and personal. This is a photographer talking about his
  work, not an announcer selling it. No projection, no "trailer" gravity, no smile on line 01.
- **Texture:** natural breath and a little air are welcome. No vocal fry at line ends, and no
  upward inflection on statements.
- **Avoid:** generic ad energy, sing-song lists, over-pronunciation, and dramatic pauses inside a
  line.

---

## 5. Model and settings

**Recommended: Eleven Multilingual v2.** ElevenLabs describes it as its "lifelike, consistent
quality" model. It accepts `<break time="x.xs" />` tags, up to 3 s, for exact pauses, and it
exposes every voice setting. For a timed 15-word read, control matters more than range.

| Setting             | Value          | Why |
|---------------------|----------------|-----|
| Stability           | 45 – 50        | Natural variation between takes without wandering pitch |
| Similarity          | 75 – 80        | Holds the voice's identity without over-sharpening artefacts |
| Style exaggeration  | 0              | ElevenLabs recommends 0; above 0 it is less stable |
| Speaker boost       | On             | Presence and clarity on a short read |
| Speed               | 0.92 – 0.95    | A shade under natural pace; the windows allow for it |

**Alternative: Eleven v4,** ElevenLabs' "most emotive" model. Use it if Multilingual v2 sounds too
even, or with a Professional Voice Clone of Gerardo (start Clone Strength at 0 %).
- **Settings:** v4 has Stability and Similarity only. It has no Speed or Style sliders and does not
  accept SSML. Stability about 40–50; Similarity about 75–80.
- **Pauses:** set them with punctuation (ellipses) instead of `<break>`.
- **Audio tags:** use them sparingly. `[softly]` before line 03 is the only one worth trying.

**Generate one file per sentence**, three files in all. Make 3–5 takes of each and keep the best.
Use these input texts:

Multilingual v2:
```
01   I don't chase every opportunity.
02   On stage, <break time="0.4s" /> in studio <break time="0.4s" /> and on the street.
03   Sincerely, <break time="0.4s" /> Gerardo.
```

Eleven v4:
```
01   I don't chase every opportunity.
02   On stage... in studio... and on the street.
03   [softly] Sincerely... Gerardo.
```

**Choosing takes:**
- **01:** *chase* carries the weight and the end falls.
- **02:** three even beats; *street* settles.
- **03:** the name is lower than *Sincerely* and sounds finished.

Reject any take that has:
- an upward inflection at the end;
- clipped consonants (*ch*-, *st*-);
- mouth clicks;
- the model inventing emphasis on *don't* or *every*.

**Export:** download **WAV** from History, or FLAC. Do not use MP3. Name the files `01.wav`,
`02.wav` and `03.wav`. Any sample rate works; the mix tool resamples.

---

## 6. Accuracy notes

| Line | Source (quoted verbatim from sincerely.productions) |
|------|------------------------------------------------------|
| *I don't chase every opportunity.* | About ("How it all started"): "At Sincerely, I don't chase every opportunity. I choose the right ones." |
| *On stage, in studio and on the street.* | Home page, Selected Work: "On stage, in studio and on the street." |
| *Sincerely Productions.* | The studio's name, as the client requested for the closing line (it replaced the About page sign-off "Sincerely, Gerardo."). |
| On-screen type | Site tagline "Every project is chosen with intention. Every frame is created sincerely." and motto "Made to be felt, not just seen." |

No testimonials, numbers, awards, clients or contact details are claimed. The only address given
is the client-approved production domain, sincerelyprod.com.

---

## 7. Integrating the narration (no picture rebuild)

1. Put the three files in `production/voiceover/`: `01.wav`, `02.wav`, `03.wav`. Per-line files
   (`01`, `02a`, `02b`, `02c`, `03a`, `03b`) or one continuous take also work; see
   `tools/audio/mix.mts`.
2. Run `npm run mix`. It cuts each sentence at its pauses and places every line at its window. It
   ducks the score under the voice; the score is already carved in the voice band. It masters to
   −14 LUFS and −1.0 dBTP for Reels, and prints a table of where each line landed.
   - To move a line, use `production/voiceover/offsets.json`, e.g. `{ "02b": 0.05 }`.
   - For full manual control, use `cuts.json`.
3. Attach the mix to the finished picture. Either:
   - **re-encode the video:**
     `npx remotion render Sincerely deliverables/sincerely-productions-reel.mp4 --props='{"audio":"mix"}'`
   - **or keep the delivered video stream:**
     `ffmpeg -i deliverables/sincerely-productions-reel-narration-ready.mp4 -i public/audio/sincerely-mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart deliverables/sincerely-productions-reel.mp4`

If a take runs longer than its window, the mix tool flags it ("RUNS LONG"). Choose a tighter take
rather than speeding it up: nothing is ever time-stretched.

---

## 8. Narrator alternative (no first person)

Use this if Gerardo does not want his voice, a clone, or a stand-in speaking as him. It has the same
windows and the same files; only the words change. They are still verified site copy.

```
01   Artists, travel and fashion.
02   On stage, in studio and on the street.
03   Sincerely… Productions.
```

- **01:** from the home page: "Artists, travel and fashion — photographed with intention…".
  Read it as three slow images, not a list.
- **03:** says the brand name in two beats, the first as the signature lifts and the second as it
  lands.
