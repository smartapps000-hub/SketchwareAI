# Part 2 full master (1080p60 DRAFT): build brief for the Opus agents (10 Dec 2026)

Owner approval (Rule N, 10 Dec 2026): "YES, build and render the full ~5:00 Part 2 1080p60 DRAFT master on `ccr-02355d3d-3bedst`". Native 4K only after he
reviews the draft; nothing goes to YouTube. Rule O applies (Opus = all Remotion visuals; no invented app screens; Tanglish captions only, >= 7:1;
zero-notch phone; PixelLab icon, never the Sketchware AI tile; "AiTechApp" without a trailing s). Read first: `.claude/skills/aitechapp-universal.md`,
`.claude/skills/aitechapp-video-style/SKILL.md`, `.claude/skills/aitechapp-motion-master/SKILL.md`, `docs/styleguide.md` sections 16-17, `docs/p2-master-plan.md`,
`docs/p2-preview-30s-checkpoint.md` (what the 30 s preview did and where it was weak).

## 1. The clock (do not re-derive times)
- `src/data/p2MasterClock.json` (built by `python3 scripts/p2-master-clock.py` from `config/p2-master-edl.json`): total 296.46 s = 17,787 frames at 60 fps;
  `segments[]` with `id`, `kind` (voice | face | hold | outro), `start_f`, `end_f`, `frames`, `start_s`, `end_s`, hold `label` + `brief`.
- `props/p2-captions-master.json`: every Tanglish caption word of beats 1 and 3-10 with `ms` / `me` = MASTER time (the owner's words, never retype them).
- Segment order: p2-hook 0-16.10 | face-intro 16.10-19.55 (his own clip, UNTRIMMED, every frame, hard cuts only, no fade) | p2-context-hook | p2-showcase |
  **p2-tour** (hold 12 s) | p2-pw1 | **p2-pw1-hold** (6 s) | p2-edit-base | p2-pw2 | **p2-pw2-hold** (6 s) | p2-edit-communities | **p2-community-montage** (5 s) |
  p2-download-mid | **p2-likes-unlock** (6 s) | p2-ending | **p2-a4-teaser** (10 s) | p2-outro (6 s). Holds have NO voice and NO Tanglish captions: music bed + SFX only,
  their own on-screen labels are product labels (English, large, readable on mute).
- Every scene reads its own `segment` from the clock JSON (`seg.start_f`, `seg.frames`) and is wrapped in a `<Sequence>`; never hard-code a time.

## 2. What each segment shows (owner's 10 Dec directive)
| Segment | Picture |
|---|---|
| p2-hook (0-16.10) | The existing `Hook30` from `P2Preview30.tsx` re-built with the NEW chassis (section 3), **no 90-degree edge-on flip at about 0:13**, the phone entry synced to the words "mee mobile lone"; the sudden black "100% free" pill at 0:11-0:12 is replaced by the standard caption pill / turmeric highlight pill; at about 0:14 the save-menu preview shows a Part 2 August or December sheet (`public/assets/calendars/08_*.jpg`, `12_*.jpg`), NOT the June screenshot. Keep the real Android status bar (battery, signal, clock) inside the phone screen, and `AiTechApps` on the sheet, as they are. |
| face-intro | `FaceClip` exists; keep; add a clean bottom-third subtitle "Hi everyone, welcome back to the AiTechApp!" (consistent caption pill style, 7:1). |
| p2-context-hook | Existing `Context3` covers up to "undi,". Finish it to the end of the beat: guess / comment bubble, "TOP 3 COMMENTS = CREDITS IN THE NEXT VIDEO", "IKA CONTINUE TO TOPIC". The **PART 1 · JAN-JUN card** at about 0:25-0:28 becomes a live animated mini video preview cycling through the real Jan-Jun 2027 sheets (`public/assets/calendars/01..06_*.jpg`), with a glowing YouTube Info Card **(i)** badge and the label **"VIDEO CARD (i) లో ఉంది"** (the owner's own text) timed to the voice mentioning the video card (find the word in the captions JSON). No black placeholder box. |
| p2-showcase | Rich 3D multi-sheet Jul-Dec showcase: the six real sheets fanned / riffled in 3D (paper SFX), universal sheet, gold emboss frames, four community variants (shop / temple / church / Islamic) as real sheets (`public/assets/p2sheets/png/*.png` are the true 2880x3840 sheets, git-ignored). |
| p2-tour (hold 12 s) | Zoomed 4K detail tour: slow camera moves INTO the real 2880x3840 PNGs: gold emboss frame, panchangam / tithi / Rahu rows, festival bar, shop strip. Music + SFX only. Label "4K PRINT READY". |
| p2-pw1, p2-pw1-hold | Password card 2A (`PwP2`, scene kind `pw2a`): the half comes ONLY from `getInputProps().pw` at render time (`--props=/root/p2pw_dir/pw/props.json`), PLACEHOLDER chip without it. Never write a half into `src/`, a doc, a commit or chat. The card stays up for the whole hold with a calm countdown-free "NOTE IT DOWN" cue. |
| p2-edit-base | His real recordings (`public/assets/p2rec/*.mp4`, windows in `config/p2-recording-segments.json` / `docs/p2-recording-segments.md`; `XRecorder_20261205_01.mp4` = his Part-1-era recording with his face bubble overlay; the second half of this beat needs sizes 40 / 25 + Center align + logo 130x84 clips that DO NOT EXIST yet: build the whole beat from the real windows that exist and leave ONE clearly marked, correctly timed slot component `Beat6Clip` (a labelled placeholder card "CLIP DROPS HERE · size 40 / 25 · center · logo 130x84") so the real 40 s clip can be dropped in later; say plainly in the report which seconds are the slot). Phone = the new chassis. |
| p2-pw2, p2-pw2-hold | Card 2B as above plus the joined-password hint line ("type both parts together, no space"). |
| p2-edit-communities | Beat 8: text-typing edit animations built in Remotion on the real sheets: **Christian** (December sheet: Sunday worship dates, December 25 Christmas, church name + "John 3:16" in the sub-header, size 25) and **Muslim** (August sheet: Hijri dates, Milad un Nabi, Friday Jumma times, size 25). Layer text / positions / fonts / sizes / locked flags are in `src/data/p2Beat8Layers.json` (extracted from the real `.plp`; festival-list rows `x >= 1040`, shop strip `text14` / `text15`, canvas 1440x1920). Typed sample text is clearly sample text, original wording (public-domain Bible verse only). Never claim a panchangam check. |
| p2-community-montage (hold 5 s) | The four finished community sheets side by side, "ONE CALENDAR · EVERY COMMUNITY", reaction meme "WOW!". |
| p2-download-mid | Download link card (direct Release links are in the description: show "LINKS IN THE DESCRIPTION", not a URL), credit rules: use the exact owner wording in `docs/part2-credit-note.txt`; kumkum-red "IMPORTANT" badge here (1 of max 2 in the whole video). |
| p2-likes-unlock (hold 6 s) | "100 LIKES = WITHOUT PASSWORD ZIP LINK": a padlock opens, like counter climbs to 100, meme "100 LIKES UNLOCK!". |
| p2-ending | The guess answer, top-3-comments credit promise, 50 likes = next video, like / share / subscribe. Second (and last) kumkum "IMPORTANT" badge allowed. |
| p2-a4-teaser (hold 10 s) | End teaser: "NEXT VIDEO · PRINT LARGE CALENDAR ON A NORMAL HOME A4 PRINTER", tiled A4 pages assembling into the big sheet, meme "A4 BIG PRINT SECRET!", "50 LIKES = RELEASE". |
| p2-outro | The existing outro treatment (`PlpOutro.tsx` ideas) for the owner's own line "Mee andari prema abhimanalatho AiTechApp, Jai Hind, Jai Bharat" (audio 3.2 s at +0.3 s) and the Jai Hind sting (1.77 s at +3.6 s); the sting is the last beat (design-skill rule 00). |

## 3. 3D phone chassis (owner's spec, replaces the flat white border; build in code, the mockups are reference only)
- Outer body **440 x 900 px, corner radius 58 px**; inner screen **412 x 872 px** with a **14 px black glass bezel**, inner radius **46 px**; **+-18 degrees 3D perspective tilt** (never a 90-degree edge-on flip).
- **16 px thick brushed stainless / titanium side rail**: gradient `#F5F7FA -> #9AA3AD -> #E2E7EC -> #6E7781`; machined side buttons; a Dark Titanium variant `#4A4F55 -> #23262B -> #6C737C` for contrast scenes.
- An animated diagonal metallic **specular light sweep across the bezel every about 2.5 s**.
- **Zero notch, zero cutout, zero chin** (the reference mockups show a Dynamic Island: do NOT copy it, the owner's spec and Rule O say zero cutout). Real Android status bar inside the screen.
- Reference images (privately stored, see the skill): PrimePsd iPhone 14 Pro mockups (silver rail right / dark titanium rail left, tilt) and Nothing Phone screenshots (translucent back, flat front).
- Phone entry is synced to the voice; keep the contact shadow and the living grid behind it.

## 4. Colours and captions
- Stage: clean airy silver-white (`#F5F5F7` canvas, `#E5E5EA` vignette). **Deep Turmeric `#E5A500`** only sparingly as highlight pills behind elevated words ("100% FREE", "PLP FILE", "4K PRINT"); **Kumkum Red `#B60B15`** (text `#A60913`) only 1-2 times in the whole video, for "IMPORTANT" badges. One caption pill style everywhere (same radius, padding, type), Tanglish words revealed word by word on `ms` / `me`, never over calendar details. `scripts/color-gate.py` must pass (0 FAIL).
- Fonts per `docs/styleguide.md` (Open Sauce One, Anton / Archivo Black, Fraunces, Plus Jakarta Sans; OFL only).

## 5. Reaction memes (original motion graphics only, no third-party film clip)
Four pop-ups, 0.9-1.4 s each, big type in a turmeric / white sticker with a springy overshoot, tied to the script's emotion and NEVER over captions or calendar detail:
`WOW!` (p2-context-hook or montage), `WHAT A DESIGN!` (p2-showcase), `100 LIKES UNLOCK!` (p2-likes-unlock), `A4 BIG PRINT SECRET!` (p2-a4-teaser). Each emits a cue (below).

## 6. Interfaces (so three agents can work in parallel without touching each other's files)
- New code lives in `src/scenes/p2/*` and `src/engine/PhoneChassis.tsx`, `src/engine/P2Meme.tsx`. Do not edit `P2Preview30.tsx`, `P2HookMaster.tsx` or Part 1 scenes (export from them if needed).
- Segment component signature: `export const Seg: React.FC<{ seg: Segment }> = ({ seg }) => ...` where `Segment` is the type of an entry of `p2MasterClock.json` (`src/scenes/p2/clock.ts` exports `SEGMENTS`, `segById(id)`, `masterWords(beat)`, `TOTAL_FRAMES`).
- `src/scenes/p2/registry.tsx` maps segment id -> component; `src/scenes/P2Master.tsx` renders `<Sequence from={seg.start_f} durationInFrames={seg.frames}>` per segment with a global caption layer and the corner marks. Unbuilt segments render `SegmentPlaceholder` (id + label) so the composition always renders.
- SFX cues: each segment writes `src/data/p2cues/<segment-id>.json` = `[{ "t": seconds_from_segment_start, "sfx": "<file in public/assets/p2hook/sfx or a synth name>", "gain_db": -12, "note": "..." }]`. Synth names the audio mixer provides (original, copyright-safe): `riser`, `impact`, `ding`, `unlock`, `wow`, `stamp`, `sparkle`, `bass_drop`. A cue never starts before its visual.
- Stills for checking: `export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell; npx remotion still P2Master out/p2master/stills/<id>_<f>.png --frame=<n>`. A render of more than 120 frames is the lead's job only (Rule N: no unrequested heavy runs).

## 6b. Hand-back format (keep it short)
At most 15 lines: files written, stills inspected (which frames), what you could not verify, anything that blocks the next agent. No code in the report.
