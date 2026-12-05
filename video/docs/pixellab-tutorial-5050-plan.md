# PixelLab calendar tutorial, Part 1 (Jan-Jun): 50/50 dual-voice plan, Option A (updated 5 Dec 2026, evening)

Plan, picture lock and the 10 s sample only. **No master.** The master starts after the owner says "I'm ready".
Pieces: boards `src/scenes/PlpBoards.tsx`, hook `PlpHook`, 10 s sample `PlpSample` (`npx remotion render PlpSample out/sample/PlpSample_10s_half.mp4 --scale=0.5`),
voice chain `scripts/voice-chain.py`, face grade `scripts/face-grade.py`, extra AI script `docs/pixellab-ai-extra-script-te.md`.
Source analysis `pixellab-tutorial-analysis.md`; edit pattern `.claude/skills/design-skill/references/screen-recording-tutorial-edit.md`; caption + entrance numbers
`reference-insiderforce-agentvolt.md`. Zip filenames and passwords are given in the chat and kept only in the private `links.md` (the password cards on screen show them on purpose).

## 0. Owner decisions (5 Dec 2026)
1. **Option A**, about 9:48: keep every useful explanation of his own take (cut only dead silence and stumbles); the AI voice gets about **2:42 more script** so the cut is
   about 50 / 50 (his 4:54, AI 2:13 + 2:42). Script: `pixellab-ai-extra-script-te.md` (12 blocks, 368 words at the measured 2.27 words per second).
2. **Hook**: the AI Studio opening ("Calendar designing kosam ika gantala tarabadi ... mee mobile lone") is the hook. **His "50 likes + home A4 printer" line never goes near the opening**:
   it sits past the halfway mark at a natural transition, after the payoff (see section 3).
3. Verbatim Telugu text of `Generated Audio December 05, 2026 - 2_56AM.wav` supplied; forced alignment done (section 2).
4. ZArchiver extract and the Shop name / Customer logo / Festival edits: no recording exists, so they are coded 3D mobile-UI walkthroughs on the 2880 x 3840 renders
   (Chitti guiding, animated cursor and touch ripples). The ZArchiver screens are stylised, not recorded.
5. Face-cam bubble: the April static patch is good; menus, pickers and dialogs use a clean crop / zoom or the cleaner `_03` / `_04` clips so the bubble never shows.
6. Visuals: 56 px dot / crosshair grid clearly visible behind devices, cards and calendars, 0 % behind pure text beats; sparkle bullets on the `layers` board (numbers only for strict
   steps); real PicsArt logo on `fourk`; Green PixelLab logo as sharp as the 72 px source allows. Rule 0c has the owner exception for the flat black sparkle.

## 1. Voice match, version 2 (measured; `scripts/voice-chain.py`)
Complaint: his voice noisy, roomy, thinner and a little higher; the AI voice deep, boomy and dry. Fix: clean his voice first, then meet in the middle.
| Step | Owner (phone recording) | AI Studio voice |
|---|---|---|
| Clean | stationary spectral denoise from the recording's own quiet frames (-62..-48 dB, 20 s of noise, prop 1.0), high-pass 70 Hz, light WPE de-reverb per cut (60 % blend) | high-pass 95 Hz |
| Pitch | untouched (F0 median 149.5 Hz) | rubberband +0.8 semitone, formant shifted, same duration (140.4 -> about 147 Hz; word times stay valid) |
| Spectrum | 1/3-octave EQ (Q 2.6, 3 passes) to the geometric midpoint of both long-term spectra; no boost above +3 dB over 6 kHz (the phone's hiss lives there) | same fit, so the AI comes down at 5-10 kHz and up at 126-800 Hz |
| Dynamics | compressor -24 dB 2.2:1 makeup 1.4 (linear factor, about +3 dB), then a downward expander (-66 -> -90, -56 -> -82, -46 -> -64, -38 -> -44), de-esser | compressor -24 dB 2:1, de-esser |
| Shared | early reflections `aecho 23|41 ms` and one pink room-tone bed under both (about -58 dBFS), leveled with pyloudnorm, limiter, **-14 LUFS, sample peak -1.5 dBFS** | same |
Measured: long-term-spectrum gap between the two voices **6.78 dB mean (max 21.7) before, 2.60 dB (max 6.3) after**. On his recording, same 20 ms windows for every file: noise
floor in the pauses **-58.6 dB raw, -64.3 dB after the denoise, -70.8 dB after the final chain**; speech-to-noise ratio 35.5 dB raw, 40.1 dB after the denoise, 38.8 dB after the chain
(the compressor gives back about 1.3 dB: that is the price of the evenness). A first chain (makeup 3, gentler expander) measured only +0.7 dB and was replaced. Not measured here:
how it sounds. The A/B WAVs are for listening: `out/voice/voice_match_v2_RAW.wav` (A, only leveled) and `voice_match_v2.wav` (B, the chain).
The pauses between his phrases were digital silence (-88 dB): the shared bed stops the switch between the voices from sounding like a gate.
Lessons: `acompressor makeup` is a linear factor; compress, then gate (the other order leaves the hiss up); whole-file WPE needs gigabytes (per cut); a whole-file SNR must use the same windows for every file.

## 2. Forced alignment of the AI clip
`torchaudio` MMS_FA with `uroman` (each Telugu word romanised a-z): 31 sentences, 338 words, word starts / ends in `ai_words.json` (scratchpad, regenerate with the supplied text). The three hook
sentences end at 9.72 s, so the 10 s sample is exactly the opening. Captions use these times (word shown 3 frames before its start, M15). Sentence map (aligned seconds in the AI clip):
S0-S2 hook 0-9.7, S3-S11 welcome / what you get 10.2-67.4, S12-S13 first password part 68.1-72.1, S14-S17 details 72.7-95.5, S18 second part 96.4-99.5, S19-S20 four password parts
100.1-108, S21-S22 download 108.7-116, S23-S25 Part 2 teaser 116.9-135.4, S26-S28 like / share / subscribe 136.2-145.7, S29 "jai hind jai bharat" 146.4-147.6, S30 "mee AI tech app" 148-148.9.

## 3. Structure (targets; set exactly once the voice script is fixed; his 4:54 is spread over 5-8 and the static 2:11 stretch)
| # | Part | Voice | Starts about | Share |
|---|---|---|---|---|
| 1 | Hook, `PlpHook` / the sample's picture | AI S0-S2 | 0:00 | 0 % |
| 2 | Channel intro (7.15 s, limit its +1.9 dBFS peak) | none | 0:10 | 2 % |
| 3 | Welcome + what you get (`layers` board, panchangam close-up, 12-month wall) | AI S3-S11, S14-S17 | 0:17 | 3 % |
| 4 | Both PixelLab editions (`editions`), download guide (aitechapp.in in code), both password cards | AI E1-E2, S21-S22, S12-S13, S18-S20 | 1:37 | 16 % |
| 5 | ZArchiver extract (coded), open PixelLab, import `.plp`, Open only / Open and add (callout) | AI E3-E5 + **his voice** | 2:23 | 24 % |
| 6 | Layer by layer: artwork, shop name, customer logo, dates, festival names, other months | **his voice** + AI E6-E8, E11 | 4:20 | 44 % |
| 7 | Export 4K PNG + PicsArt (`fourk`) | his raw 2:16-2:30 + AI E9 | 6:10 | 63 % |
| 8 | **AI E12 bridge, then his "50 likes + A4 printer at home" line** | AI + **his voice** | 6:50 | 70 % |
| 9 | Recap E10, Part 2 teaser, like / share / subscribe, Jai Hind sting | AI E10, S23-S30 | 7:10 | 73 % |
Why 70 %: the viewer has the payoff (print-ready 4K file) and the next question is printing, so his line answers it; the AI's own like / subscribe lines (S26-S28) come after it
(two like asks close together would be redundant, so his line is kept as the promise of the next video and S26 stays the general call). Alternative: right after the layer edits
(about 60 %), before the export. **Open item: the timestamp of that line in `XRecorder_20261205_01.mp4`** (no Telugu transcript of his voice exists: Whisper-small returns garbage).

## 4. Visual rules in use
- Grid: radial 56 px dots + crosshairs (`StudioCanvas gridBoost 1.9`: dots r 2.9 at 38 % opacity, crosshairs 2.6 px at 61 %), focus mask per board, 0 % under a pure-text beat.
- Bullets: flat black four-point sparkle (`Sparkle`) on feature / layer / benefit lists; arrow bullets kept as the alternative (`layersArrow`); numbers only for strict steps.
- Phone: notch-free bezel, left or right third; 16:9 frame holds media left (about 40 %), captions right. Cards enter from left, top and bottom only (never from the caption side).
- Logos: Green PixelLab (an upscale of the 72 px file: analytic disc + 8x bicubic + smoothstep, sigma 2.6) and Original at the same size and weight; PicsArt = the owner's PNG (about 187 px native, drawn at most 196 px).
- Corner marks: only the Sketchware AI tile and the AiTechApp emblem. Chitti stays out of the screen scenes except the guided walkthroughs and the CTA; the rig is not built.

## 5. Captions (owner's ruling)
Measured reference style (`RefCaption`): each word appears when it is spoken, grey about 55 % to ink `#111114` over 0.5 s, no 18 % upcoming words, 0.2 em low, 88 % size, Telugu phonetic in
English letters only. No-duplicate rule: a caption is hidden while full-screen text already shows the same words (password cards, board titles).

## 6. Face grade (owner: "a little colour grade, face mask, not over, a black shadow on the face, removing it is not enough, improve about 10 %")
`scripts/face-grade.py`: Hough circle finds the bubble (r about 100), YCrCb skin mask + convex hull + feather (the face only, never the wall, ring or screen), Lab fill light solved so the
mean face L rises by 10 %, stronger on the shadow side, highlights protected, warm shift (a* +1.5, b* +2.5), 12 % clarity. Stills in `out/face/face_grade_before_after.png`.
**Conflict:** the same message says "no face-cam" for the edit. The bubble is baked into the recording, so the plan stays: patch it away (static April stretch) or cut around it; the
grade applies only where the face has to stay visible, and it is not tracked per frame yet (needs the owner's call: show the face at all, or not).

## 7. Sound plan (after picture lock)
Every effect starts on or after its visual onset (M10). Hook: whoosh then tonal hit on the first card, card settle ticks, silence 0.3-0.5 s before the title. Typing sounds locked to first and last
character. Music -20 dB ducked under both voices, low-pass on the final card. Synthesised or owner-made sounds only: no film clips, no third-party packs in the public repository.
The 10 s sample has the voice and the room bed only.

## 8. Open items for the owner
1. Password scheme: the AI voice (S19-S20) says "four password parts, two in each video"; the zips use one whole password each. Decide: split each password into two spoken parts, or change the
   AI lines (the `password` board still shows both whole passwords).
2. The timestamp of his "50 likes" line; the ZArchiver look (stylised, no recording); the face (see 6).
3. Higher-resolution logos: Green PixelLab (only 72 px received), PicsArt (about 187 px).
4. Approve the boards, the 10 s sample and the voice match by ear; then sound; the master only after "I'm ready".

## 9. Master built (5 Dec 2026, after the owner's "I'm ready")
Files (all git-ignored): `out/master/PlpTutorial_Part1_master.mp4` (1920x1080, 60 fps, 22,892 frames = 381.533 s, libx264 crf 15, yuv420p, +faststart, AAC 320k 48 kHz stereo),
`out/master/PlpTutorial_Part1_review_720p.mp4` (25 MB, for the chat), chunks `out/master/chunk_NN.mp4`. Measured on the muxed file: **-14.0 LUFS integrated, true peak -1.4 dBFS**, LRA 5.4 LU.
Pipeline: `python3 scripts/plp-build.py` (EDL) -> `bash scripts/plp-render.sh 2300 3` (10 chunks, about 4 min each) -> `scripts/plp-audio.py` -> ffmpeg concat copy + mux (`-t 381.5333`).
- **Timeline**: hook 0-10.4 (AI S0-S2), channel intro 10.4-17.55, AI part A 17.85-124.16 (welcome, audience, twelve, parts, art, panchangam, editions, layers, password 1A, crowns, pin space, 4K,
  password 1B, slots, download), his practical walkthrough 124.16-345.17 (ZArchiver, Open the .plp, Open only / Open and add, projects, Save 4K PNG, layers, zoom, festivals; the "50 likes + A4 printer at
  home" segment 232.96-262.87 = 61.1-68.9 %), AI part B 345.17-374.22 (Part 2 teaser, like / share / subscribe), lockup 374.22-376.24, Jai Hind (owner's own audio) 376.24-381.54.
- **Voices**: his recording high-pass 60 Hz + afftdn (nr 9, nf -55, tn 1) only; both voices matched to -16 LUFS (mono) on the pieces used, then his x1.04 (+0.34 dB) and the AI x0.975 (-0.22 dB);
  group-level riding at most +-2.5 dB; 14 ms equal-power crossfades; shared room tone -62 dBFS. His share of speech 59.8 %, AI 40.2 % (the 12 extra AI blocks were never recorded).
- **BGM**: synthesised ambient pad (Dmaj9-Bm11-Gmaj9-A6/9) + soft bell plucks, peak 0.033 linear (never above 5 %), 2.5 % under speech, 4.5 % in gaps over 0.8 s, silent under the intro and the
  sting, low-pass (450 Hz) outro over the last 10 s. **SFX**: 245 cues from the private library (whooshes, card-land thuds, pops, clicks, taps, chimes, arrow whooshes) placed at or after each visual onset.
- Not auditioned in the session (no speakers): SFX / BGM choices are by spectrum, attack and decay; the owner's ear decides. Library SFX licence unknown: never committed.
