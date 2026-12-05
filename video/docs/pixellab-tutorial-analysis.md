# PixelLab calendar tutorial: analysis of the owner's raw recording (5 Dec 2026)

Written for the owner's request "analyze this video deeply, edit it like a real human in big software". This is the
**analysis and edit plan only**: nothing is edited or rendered yet (owner's rule: picture lock first, master only after
"I'm ready"). The pattern for any app-tutorial recording is in
`.claude/skills/design-skill/references/screen-recording-tutorial-edit.md`; this file holds what was measured on this
video. The recording itself is on the owner's Drive; its link, sha256 and the files below are in the private
`sources/links.md` (never in this public repository). Measured with ffprobe / ffmpeg on the downloaded file (byte size
equals Drive's 66,959,675); one frame every 8 s was looked at, plus scene-change detection (39 changes) and audio
analysis. Not done: a transcript of the Telugu narration (no speech-to-text for Telugu here; see section 6).

## 1. What the recording is

`XRecorder_20261205_01.mp4`, 7:15 (435.12 s), phone screen recording, **720 x 1600 portrait**, H.264, **variable frame
rate** (timebase 90000), AAC **mono** 44.1 kHz, 1.23 Mb/s. Content: a tutorial for **PixelLab** (Android design app) on
the owner's Telugu monthly **calendar 2027** project: files `AiTechApp_2027_<Month>_Print_Master.plp` in
`/storage/emulated/0/Download/My Calendar PLP`. A floating round **face-cam bubble** (XRecorder) is baked into the
picture at changing positions and often covers the UI. The calendar pages carry a "YOUR COMPANY / SHOP NAME HERE" band
and an "ARTWORK / REPLACE IMAGE 1392 x 440 px" slot: the tutorial is about customising the template.

## 2. Raw timeline (seconds in the raw file; the edit will shift them)

| Raw time | What happens | Edit note |
|---|---|---|
| 0:00-0:22 | Android home screen, nothing moves; narration already runs (73 % speech in 0:00-0:30) | hide the idle screen behind the finished result |
| 0:22-0:30 | folder opens: AiTech, ZArchiver, **Pixellab** icons | tap target 0:24 (PixelLab icon is visible here only as a ~100 px icon) |
| 0:32-0:44 | PixelLab editor, February 2027 page (Shiva art), "my projects" strip, tool bar | establishing shot |
| 0:45-0:55 | overflow menu: use image from gallery, fullscreen, from camera, export image, image size, contact us, tutorials, remove ads, recover autosave, **open .plp file**, about, exit | callout on "open .plp file" |
| 0:54-1:00 | "my projects" list (Feb / Jan Print_Master1, Irumudi, A4 kitkat ...) | |
| 1:00-1:36 | "Open PixelLab Charcoal project" file picker; scroll through the 2027 month files; 1:20-1:28 dialog "Do you want to add it to your projects as well? OPEN ONLY / OPEN AND ADD" | 6 s pause at 1:31-1:37 |
| 1:44-2:12 | March page (Krishna art) opens | |
| 2:16-2:30 | menu "save as project / save as image", then Export dialog: png, quality, dimensions **ultra**, SAVE TO GALLERY / SHARE | key tutorial step: zoom + label |
| 2:48-3:36 | layers panel (4K 2784 x 880, 1392 x 440 px "ARTWORK / REPLACE IMAGE" layer); artwork replaced by the blank placeholder | key step |
| 3:44-4:24 | menu again, picker, dialog, **April** page (Ugadi / Lakshmi art) | 9 s pause at 4:01-4:11 |
| 4:32-4:56 | zoom 500 % into dates 4 / 5 (Telugu panchangam text) to show editing detail | PixelLab's own zoom |
| 4:54-5:02 | 8 s pause | cut or speed ramp |
| 5:04-7:15 | **static April page, nothing moves for 2 min 11 s**, narration continues (48-85 % speech per 30 s) | needs b-roll (see 5) |

Extra raw clips from the same session: `XRecorder_20261205_03.mp4` (21.8 s: April page, menu, layers panel) and
`XRecorder_20261205_04.mp4` (74.7 s: open June via dialog, picker listing July / Premium PrintReady / Centered Final /
Wall_Master_OnlineChecked / May Artwork Safe Area, June page with the Jagannath art, layers, zoom 153 % and pan). They
are usable as cutaway / second-month material.

## 3. Audio facts (the bigger problem than the picture)

- Integrated **-27.0 LUFS**, LRA 7.4 LU, peak -6.1 dBFS: about 13 dB below the YouTube target (-14). Needs
  noise reduction + normalisation (`scripts/finish.mjs` targets -14 LUFS / -1 dBTP), not just a gain bump.
- Speech 67 % of the time; **114 pauses** of 0.6 s or more (median 0.82 s). Longest: 9 s (4:01), 8 s (4:54), 6 s (1:31),
  5 s (3:53). Tightening pauses over 0.25 s to 0.15 s (M17 rule) saves roughly 2 minutes, so the edited tutorial lands
  near **5 minutes** before any b-roll change (estimate, not measured on a cut).
- Mono source: keep mono narration centred; music and effects carry the stereo image.

## 4. The owner's own assets (inventory)

| File | Facts | Use |
|---|---|---|
| `intro_video.mp4` | 7.15 s, 1920 x 1080, 60 fps HEVC, stereo AAC; 3D like / subscribe particles, red play logo, "AI TECH APPS" + round logo, Subscribe click, black background | channel intro (not overlay-able); **true peak +1.9 dBFS: limit to -1 dBTP** |
| `like_and_comment_subscribe_video1.mp4` | 8.0 s, 1920 x 1080 60 fps, chroma-key green **#00FF01**; white card: like, dislike, SUBSCRIBE (red to black on click), bell (turns yellow) | mid-video reminder (key it out) |
| `like_and_comment_subscribe_video2.mp4` | 9.98 s, green **#61FC01**; red bar wipe, SUBSCRIBED pill + ringing bell, ends on a small red play icon; audio peaks at 0 dBFS | end-card CTA (key it out; a different green from video1) |
| owner voice WAV (16 s) | "like, comment, subscribe, link in the comment: Direct Download link" | **already in the private sources repo** (not re-uploaded); the CTA voice for the overlays |
| `Generated_Audio_December_05_2026_-_2_56AM.wav` | 149.3 s, 24 kHz mono, content not checked | purpose not known: asked in the report |
| 8 PNGs | AiTechApp round logo (2000 x 2000), Sketchware AI launcher icon (72 x 72), `me.png` (= Chitti 2026-27, **already in the private repo**), the owner's cut-out with headset, gold temple line art, gold "4K ULTRA HD" badge, halftone swoosh, **Chitti 2025-26 with Photoshop Touch icons as heads** | brand / b-roll elements |

The 2025-26 Chitti shows the owner's own pattern: **the mascot's head is the tutorial's app icon** (crowned icon in the
raised hand). A PixelLab tutorial would use a PixelLab-headed Chitti, a PicsArt tutorial a PicsArt-headed one.
(Inference from the image; the owner has not said so.) That needs clean PixelLab and PicsArt logo files.

## 4b. Calendars received later the same day (owner's own work)

12 PLPs (January-December 2027, 5.1-6.4 MB each) are in the private repo with full-page previews (2880 x 3840) and the hero art of each month; `scripts/plp-render.py` draws a
`.plp` from its own data (checked against the file's `thumb`: January 4.7 / 255 mean difference). They are the hook and mid-video previews; the first 16:9 scene using them is
`PlpHook` (`docs/reference-insiderforce-agentvolt.md` section 6), picture only.

## 5. Edit plan (real-human pattern; owner approves before any build)

1. **Conform first.** Variable frame rate causes drift in every editor: convert the recording to constant 60 fps
   (project fps) before the edit; keep the original untouched.
2. **Cold open 0-6 s:** the finished calendar page and one hook line, then the channel intro (7.15 s) or a 2 s version
   of it; never open on the idle home screen.
3. **Frame:** 1920 x 1080 studio canvas (`#F5F5F7`, M1 grid), the phone recording centred as a borderless, notch-free
   device (M6) about 1000 px tall; left panel = step number + title ("Step 3 · Open .plp file"), right panel = callouts
   and zoom inset. Phonetic English-letter captions in the bottom-safe zone (rule 0b) once a transcript exists.
4. **Camera moves:** spring punch-ins (1.0 to 1.5-1.8x, M3 heavy 0.9-1.2 Hz) on the menu item, the Export dialog, the
   layer row; whip or elevator-door transition between steps; speed ramp 4-8x over the file-picker scrolling.
5. **Face-cam bubble:** it is burned in. Where it covers the item being explained, punch in on a crop that excludes it;
   otherwise keep it (authentic presence) and add no second face. Re-recording the face separately is the clean
   solution for the next tutorial.
6. **The static 2:11 (raw 5:04-7:15):** replace with b-roll: slow pan over the finished page, a grid of the months from
   clips 03 / 04, the "REPLACE IMAGE" slot highlighted, text callouts for "Your company / shop name here", then the end card.
7. **Sound:** noise reduction, voice -16 LUFS, music -20 dB ducked under voice (M17), UI clicks and whooshes locked to
   visuals, never before them (M10), 0.3-0.5 s silences before the key reveals; master -14 LUFS / -1 dBTP.
8. **CTA:** `like_and_comment_subscribe_video1` keyed out at about 35-40 % of the length with the owner's voice line,
   `..._video2` on the end card; **Jai Hind, Jai Bharat sting as the final beat** (design-skill rule 00).
9. **Render:** libx264 crf 15, yuv420p BT.709, AAC 320 kb/s, +faststart (`docs/styleguide.md` section 7).
10. **Packaging:** chapters (first at 0:00, at least 10 s each) from section 2 after the cut; reach package (3 titles, 3
    thumbnails, description, tags) per `references/youtube-reach-seo.md`; Telugu title with "PixelLab" and "calendar".

Gates (docs/lean-workflow.md): plan (this file) -> **picture lock** (contact sheet of the cut) -> sound -> 10 s sample ->
master only after "I'm ready".

## 6. Not done, and what is needed

- **PixelLab and PicsArt logo files** (see the report): only a ~100 px PixelLab icon is visible in the recording; PicsArt
  appears nowhere in the files received.
- **Transcript** of the Telugu narration for captions and chapters: no Telugu speech-to-text is installed; the owner's
  script, or his word to send the audio to a transcription service, is needed.
- The purpose of `Generated_Audio_...wav` and whether the face-cam should stay.
