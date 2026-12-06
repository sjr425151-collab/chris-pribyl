# Narration

The delivered narration, used in `deliverables/sincerely-productions-reel.mp4`:

| File | What |
|------|------|
| `narration-take.mp3` | ElevenLabs, voice *Liam*, Eleven Multilingual v2: one take of all three sentences, exactly as downloaded. |
| `cuts.json` | The cut map. Each sentence is placed uncut at its moment in the film; `at` is the film time of its first syllable. |

`npm run mix` rebuilds `public/audio/sincerely-mix.wav` from these files. To replace the narration,
swap in a new take, re-measure its sentences, and update `cuts.json` (see `../narration-script.md`
and `../../tools/audio/mix.mts`).
