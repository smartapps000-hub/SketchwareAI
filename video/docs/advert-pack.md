# Sketchware AI advert pack (v2.1.8)

Written 5 Dec 2026 for the owner's request "advert" (video + copy + thumbnails; Opus only when something is hard;
in-app promotion once there is a public link). The advert **is** the v2.1.8 teaser (`docs/teaser-blueprint.md`),
35 s plus the 1.8 s "Jai Hind, Jai Bharat" sting: no second video was invented. Design-skill rules applied:
mandatory sting ending, reach package, phonetic English letters on screen (never Telugu script), only our own
brands, Channel Impact v2 thumbnails.

**What the advert can and cannot do.** At 37 s it will not move the watch-hours goal (that needs 6-15 minute
videos, `references/watch-hours-roadmap.md`; Shorts and ad views do not count). Its jobs are: app promotion and
installs, the channel trailer, a WhatsApp / in-app share clip, and the cold open that points to a long tutorial
("Build your first app in Sketchware AI, full tutorial": the video that earns hours). Nobody can promise views.

## 1. Status

| Piece | State | Where |
|---|---|---|
| Teaser picture, acts 1-4 | built, type-checked, text-checked | `src/scenes/` |
| Approval pieces: 10 s half-res sample with sound, 6-frame storyboard, 0.4 s audit sheet | rendered 5 Dec on the 5 Dec colours | `bash scripts/sample.sh` -> `out/` |
| Jai Hind sting | **rebuilt to the skill's spec** (see 2) and checked | `src/scenes/Sting.tsx`, `STING` / `STING_CUES` |
| Thumbnails A / B / C, 1280 x 720 JPEG | rendered, read at 160 x 90 | `Thumbnail` composition, `src/Thumbnails.tsx` |
| Full 35 s master (+ sting) | **not rendered**: owner's rule, only after he approves the sample and says "I'm ready" | `STING=1 ./render.sh` |
| 9:16 cut | not built (`Shorts` only frames the 16:9 picture) | |
| Chitti rig (finale, 27.5 s) | not built (blueprint section 6) | |
| Real voice, real BGM | not received: TTS and synthesized stand-ins play | `README.md` slots |

Measured on the 10 s sample (960 x 540, 60 fps, h264 yuv420p BT.709 limited, AAC): finish script
-14.19 LUFS / -1.43 dBTP; silence 5.00-5.49 s (gates music and SFX as designed). ffmpeg's `ebur128` filter reads the
same file 0.8 LU higher (-13.4): the two tools disagree on a 10 s clip; the pipeline's own scan is the reference.

## 2. Structure and the ending

| Time | Beat |
|---|---|
| 0-6 s | Problem: "Laptop ledu" / "PC ledu" (knife slices), "Mari ela?" |
| 6-15 s | Vortex: five tools sucked into the phone, "Oke mobile lo", "Zoom ani!" |
| 15-27.4 s | Reveal: "First shot!", icon, "Sketchware AI", "Kotha design", Build APK, "Ready!" |
| 27.4-35 s | Finale: "Thanks darling!", lockup "Make sure you *Subscribe* AiTechApp" |
| 35.00-36.80 s | **Sting** (the last beat, always): see below |

Sting timing is locked to the owner's recording `jaihind_sting.wav` (measured: word 1 starts 0.30 s, word 2 starts
1.05 s, voice ends 1.50 s). 0.00-0.30 the last lockup frame holds and pushes in 100 -> 104 %; **0.30 strike 1**
"JAI HIND" slams in from 130 % in 4 frames (30 fps counting), gold flash, 6 px shake, saffron burst; **1.05 strike
2** "JAI BHARAT" (15 % bigger) from 150 %, tricolour bands wipe in 6 frames, 24-spoke chakra turns in 8 frames
(navy line art 24 %), 10 px shake, particles; 1.05-1.55 hold with a slow 3 % scale-up; **1.55 hard cut to black**
(verified: black starts at exactly 1.550 s, the frame of the "tak" click, nothing rings after it). Sounds
(`STING_CUES`): whoosh before strike 1, bass thud 0.30, sub impact + shimmer 1.05, every tail trimmed to the cut
with an 80 ms fade, tick on the cut. Flag colours are graphic elements only: no flag image, no national emblem.
Look kept on the 5 Dec studio canvas (Anton, ink `#111114`, accent `#FF7900`); the skill's variant E (dark
background, Playfair Display, gold paint texture) is a different look: say so if you prefer it.

## 3. Thumbnails (1280 x 720, under 2 MB, `out/thumb_A.jpg`, `_B`, `_C`)

| | Hook (3-4 words) | Subject | Promise | Use |
|---|---|---|---|---|
| **A** (primary) | OKE MOBILE LO! | phone with the real Home screen, laptop and PC crossed out, APK check | the problem and the answer in one frame | first upload |
| **B** | READY! | crowned app icon, check, "BUILD APK ON PHONE" | result first | A/B challenger |
| **C** | LAPTOP LEDU, PC LEDU, MARI ELA? | both machines crossed out, phone as the answer | curiosity gap the first 10 s closes | challenger |

Gold hero `#FFE27A -> #C58A00 -> #7A4A00`, extrusion `#5A2A00`; Anton display, Plus Jakarta Sans 800 labels; one
accent family; at most 6 elements; all three checked at 160 x 90. A face concept (Chitti) waits for the rig: the
flat artwork is never pasted. Truth check: the video shows a build on the phone, so the promise is delivered.

## 4. Titles (50-60 characters)

1. Telugu-heavy: `ఫోన్‌లోనే Android యాప్స్ తయారు చేయండి | Sketchware AI`
2. Mixed: `Laptop లేదు, PC లేదు? Phone లోనే APK Build | Sketchware AI`
3. English: `Build Android Apps on Your Phone | Sketchware AI v2.1.8`

## 5. Description

First two lines (about 150 characters):
`Laptop లేదు, PC లేదు? అయినా Android apps ని ఒక్క phone లోనే build చేయండి. Sketchware AI v2.1.8 free download:`
`https://is.gd/SketchwareAI`

Then: Sketchware AI builds and signs an APK on the phone (aapt2, ECJ, D8), with Material 3 projects, a Java editor,
a library resolver, GitHub backup and export to Android Studio. Say what it is accurately: a fork of Sketchware Pro,
the fork's own code GPL-3.0, upstream source-available; never "open source" for the whole repository (`README.md`).
Links: site `https://aitechapp.in`; subscribe `https://www.youtube.com/@aitechapp?sub_confirmation=1`; WhatsApp
channel `https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E`; next video: the full tutorial (add its link).
Hashtags (3): `#SketchwareAI` `#AndroidDevelopment` `#Telugu`.
Chapters: none (YouTube needs at least 10 s per chapter; 37 s does not carry three). They belong on the tutorial.
Captions: upload the phonetic lines as the Telugu caption track and an English one.
Tags (7): `sketchware ai`, `sketchware ai telugu`, `android app development on phone`, `make android apps in mobile telugu`,
`apk build on mobile`, `android app maker for mobile`, `ఆండ్రాయిడ్ యాప్స్`. Skip another company's or app's brand name unless
it is accurate and relevant.

## 6. First 8 seconds and CTA

Voice reference (Telugu script for reading; on screen only the phonetic words): `ల్యాప్‌టాప్ లేదు... పీసీ లేదు... మరి ఎలా?`
Today the TTS stand-in speaks "Laptop ledu" (0.62 s) and "PC ledu" (2.02 s); "Mari ela?" (3.78 s) is on screen only
until the real voice arrives; silence 5.0-5.4 s; then the vortex pulls five tools into the phone and "Oke mobile lo"
lands at 11.2 s. The tutorial that follows opens on the finished app (result first). CTA: the
"Subscribe" lockup at 31.3-35 s, then the sting. Pin a comment with the download link and one question
("Which app will you build first?"); reply in the first hours.

## 7. Shorts and testing

Shorts ideas (20-40 s, 9:16, captions in the bottom-safe area, sting last 1.2 s only if it fits):
1. "Laptop ledu, PC ledu, Mari ela?" cut: acts 1-2 plus the reveal.
2. "Build APK in 10 seconds": the tap, the progress bar, "app-release.apk ready".
3. "Thanks darling!" finale gag, after the Chitti rig exists.
Test plan: upload with thumbnail A; if Test & compare is in Studio, test A / B / C (watch-time share decides, no edits
during the test); otherwise change one variable at a time: after 48-72 h and at least a few thousand impressions
compare CTR and average view duration against the channel's own recent videos, swap to B once, never in a loop.

## 8. Risks (owner's decisions marked)

- **Film clips: removed** (owner, 5 Dec 2026): "First shot" and "Thanks darling" were Telugu film dialogue; Content ID could
  have claimed the advert. `MEMES[].file` is now `null`, so the master has no third-party clip. The beats (15.2 s, 27.5 s)
  and their captions stay; a Chitti gag or the owner's own recorded line fills them later.
- Stand-ins: TTS voice for "Laptop ledu / PC ledu", synthesized music. The owner's recording is used for the sting.
- Claims: only what v2.1.8 ships. "Free" is the owner's wording (sign-in gate says "100% Free"). Do not say the app is on
  Google Play. Android asks for the usual install-from-unknown-sources permission for an APK from outside Google Play; say so in the description.
- Rights: all art is drawn in code or the owner's own (icon, emblem, Chitti); sounds are synthesized or CC0; fonts OFL.
- No AI watermark exists (nothing is generated); phonetic spelling is the teaser's `LINES`: re-read once before upload.

## 9. After the video is public (in-app promotion, not done)

The app already has the surfaces: `config/app-control.json` `tutorials` / update-video links drive the Home tutorial cards
and the Play Store course banner, with no APK change. Add the public video URL there and a push to `main` that changes that file can also start
the auto-release workflow, so it needs the owner's word. Until there is a URL, nothing in the app changes.

## 10. Reproduce

```
cd video && npm ci
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell   # cloud session; a PC needs nothing
bash scripts/fetch-sources.sh            # needs add_repo smartapps000-hub/Telugu-voice-apk; memes are ignored by git
bash scripts/sample.sh                   # approval pieces -> out/
npx remotion still Thumbnail out/thumb_A.jpg --image-format=jpeg --jpeg-quality=92 --props='{"variant":"A"}'
npx remotion render Teaser out/ending_raw.mkv --props=props/with-sting.json --frames=2040-2207 --scale=0.5 --audio-codec=pcm-16
STING=1 ./render.sh                      # full master with the sting, only after "I'm ready"
```
