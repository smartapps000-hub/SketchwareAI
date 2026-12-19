---
name: rivalry-comedy-engine
description: AiTechApp reusable 150-pattern Telugu rivalry comedy plus real tutorial production. Trigger when writing a video script, audio script, edit plan, Remotion plan, comedy hook, or topic adapter. Every line carries an EMOTION_TAG with an auto-selected Gemini voice and style (Charon is locked for REGULAR_ANCHOR). Episodes open with the 3-beat emotional hook (SAD_HEARTBROKEN -> EMPATHY_SUPPORT -> the real pain), then sequel blocks. Also covers the owner's Character Pack V4 (mascot / developer / head swaps, white-chip captions, private media fetched by fetch-sources.sh): see its section "Character pack V4" and CLAUDE.md section 15. Also holds the Navarasa BGM rule (never synthesize BGM; cleared tracks only; 1.0 s pre-rise; 2-3 % ducking), script v1.5.0 cast and the V9.2 engines: see "Script v1.5.0, Navarasa BGM and the V9.2 engines" and CLAUDE.md section 16; script v1.6.0 (no gaps, Madam opening-only, whole-body plates, effects modules): see "Script v1.6.0" and CLAUDE.md section 17; v1.7.0 blocking, camera and Foley: see "Script v1.7.0" and CLAUDE.md section 18.
version: 1.5.0-unified-overhaul-navarasa
---

# 150-pattern master dialogue engine

**Status:** Complete local candidate with 150 original full dialogue pairs; existing GitHub library unavailable, so merge (do not overwrite blindly). Never touch YouTube video `M0jnoB1Ovh4` or its release metadata. No TV/movie audio or celebrity voice imitation. Use original fictional performers, non-threatening wordplay, and respectful treatment of religion. Pattern #17 retains only the short catchphrase supplied by the user; the surrounding dialogue is newly written. IDs #1–#32 and unspecified #73–#120 titles are reconstruction drafts, not verified originals.

## Mandatory workflow
1. Read repo `CLAUDE.md`, motion design skill, and this skill; preserve project-specific decisions. Load `video/engine/rivalry/patterns.json` and `topics.json`.
2. Inspect actual project archives, PNG previews and screen captures; only present verified UI steps, visible dates and truthful export sizes. Confirm Android import, text edits and save/reopen before claiming working PLP. Do not alter religious readings/date facts for a joke.
3. Select 5–9 distinct comedy patterns per 5–8 minute episode, not all 150. Aim for an immediate result and a proof by 30s. Give useful download access early; do not force viewers to wait for a password. Every punch transitions to a demo. Scores measure observable results, not invented timing or rigged comparisons.
4. Substitute all used topic slots. `LIVE_DEMO_STEP` aliases `LIVE_STEP`; `CTA_LINK_AND_PASSWORD` aliases `CTA` but never expose actual secrets. Voices are routed per line by EMOTION_TAG (section "Emotion-to-voice routing"): REGULAR_ANCHOR (the regular pattern and the anchor) is always Charon, every other tag auto-selects its voice through `scripts/gemini-api.mjs`. Role and visual flips are distinct controls. Keep actor voice identity when swapping roles. Stereo pan ±0.12, anchor center; intelligible mono downmix.
5. SFX cues are relative to measured voice timings. Use verified local/YouTube Audio Library/CC0 files only; see manifest gate. Missing or unverified audio → silence; no claim that a license has been checked. Visual cues are not audio assets. Reaction hold 700ms only when it does not hide UI. No ripped sound or unlicensed meme sample.
6. Build distinct AUDIO and VIDEO scripts with matching beat IDs and shot IDs; Google TTS supports up to two speakers in one multi-speaker request (anchor separately). Prefer per-turn WAV for precision, inspect all takes. Produce Roman Telugu phonetic captions after actual audio, never translate spoken Telugu into English captions. Never invent transcript words. Per-turn tagged WAVs: `node scripts/gemini-api.mjs skit <skit.json>`; check the endings with `node scripts/gemini-api.mjs verify <dir>`.
7. 1920×1080 60fps long-form by default; actual requested 16:9; portrait/shorts only when expressly asked. Stable characters with original rigs; genuine phone recording must remain readable. Verify layout and audio before full render; measure first 30s retention, average percentage viewed and suggested traffic after release. No guaranteed CTR or virality.

**Character work (mascot, developer, head swaps, studio look):** read the section "Character pack V4" below and `video/docs/character-pack-v4/README.md` first; V4 overrides V2/V3.

## Episode structure (v1.2.0): emotional opening hook, then sequel blocks

Zero PixelLab or software UI is on screen until the pain has been told. Cast codes in the TTS turn files: `A` = USER_CREATOR (rig: the creator), `B` = CHITTI (rig: the mascot), `H` = anchor (Charon, voice-over over the live phone capture), `F` = female interference (rig: FEMALE_SUPERIOR_OR_COMEDIAN).

| Beat | Time | Speaker / tag | What happens |
|---|---|---|---|
| 1A | 00:00-00:12 | `A` `SAD_HEARTBROKEN` (Enceladus), `<sigh>` | The creator gives up: "ఇక నా వల్ల కాదురా... నేను ఇప్పటికి ఈ డిజైనింగ్ వదిలేస్తున్నాను..." |
| 1B | 00:12-00:22 | `B` `EMPATHY_SUPPORT` (Achird; Callirrhoe for a female speaker) | Chitti: why are you quitting, what is the problem, "నీ సమస్య నేను తీరుస్తాను!" |
| 1C | 00:22-00:35 | `A` tells the real pain, then `H` `REGULAR_ANCHOR` (Charon) | Church / print-shop quotes of Rs 5,000+ for six Bible calendar designs, no laptop. Only now Charon moves to the live mobile PixelLab walkthrough. |
| Sequels | every 25-30 s | one Situation / Challenge, then one Option Demo | Challenge turn(s) (`COMEDIC_PLAYFUL`, `CHALLENGING_RIVALRY`, `F` `FEMALE_INTERFERENCE`), then `H` Charon demonstrates the fix on the phone. Every punch ends in a demo. |

### v1.3.0 changes (14 Dec 2026, owner's "restore Part 1 style + crisp Rs.2,000 hook + counter-punch banter" directive)

- **Cast adds `S` = Samba** (the sceptic, the only `CHALLENGING_RIVALRY` speaker = Fenrir). Chitti (`B`) is always Achird, the creator (`A`) is Enceladus in the hook and Puck (`COMEDIC_PLAYFUL`) in the blocks, `H` stays Charon.
- **Hook (verbatim owner lines, `christian_script.py` C01-01..03):** `A` `SAD_HEARTBROKEN` states the Rs.2,000-per-design / no-laptop pain with no dragged sighing; `B` `EMPATHY_SUPPORT` calls Samba; `S` `CHALLENGING_RIVALRY` answers. Then `A` doubts ("ఇది పనికిరాదురా...") and `S` counter-punches ("నీతో వాదించడం ఎందుకురా - నేనే లైవ్‌లో చేసి చూపిస్తా"), then Charon opens the first UI scene.
- **Every 25-35 s block = situation scene (3 short turns: doubt, counter-punch, comeback) + one Charon demo turn.** `episode.py check` enforces >= 3 turns in a situation scene and a Samba-only rivalry voice.
- **TTS text is Telugu letters only** (no Latin letters, no digits, no rupee sign): app names are spelled "పిక్సెల్ ల్యాబ్", "జెడ్ ఆర్కైవర్", "పి ఎల్ పి", "పి ఎన్ జి", "డి పి ఐ", "సేవ్ యాస్ ఇమేజ్", numbers as words. A transcription run found no English sentence in the old 4:58-5:00 stretch, only Latin tokens inside Telugu text, which is what can trigger a stray English phrase; `verify` now also flags `EXTRA?` (>= 3 extra words and > 1.25 x the expected length).
- **Per-turn `pad_ms`** (sign-off "జై హింద్, జై భారత్!" = 600 ms) in the skit file; resume compares it.
- **Quota fallback:** `skit --fallback-models m1,m2` tries the next model when every key is rate-limited for the primary (free tier: 10 requests per day per model, shared by the keys). Each manifest row records the model that really spoke it (`model`, `fallback_model: true`); a later run without the flag regenerates exactly those turns with the primary model. Mixing models changes the voice timbre and pace slightly: say so, and regenerate with the primary when its window reopens.
- **Stage (`video/src/engine/RivalryStage.tsx`, composition `RivalryStage`, 1920x1080@60):** Part 1 look: `#F5F5F7` + 56 px dot grid + grey `+` marks + an amber `+` crosshair hopping over grid nodes, `aitechapp.in` footer, bare Roman Telugu captions (base weight 500 `#222226`, emphasis words larger, weight 800 `#111114`), white pills with a gold sparkle, a ~86 % tall phone with an orange/black pointer, numbered callout cards with dashed arrows. Layout-map shots are drawn from the real layers of the `.plp` (`plp_layers.py`: `data.plab` only, never extracted). Character art that does not exist yet is an "ART SLOT" card (`cast.<actor>.art`).
- Preview: `bash video/scripts/preview-rivalry.sh <outdir>` (scale `0.6666666666666666`, an exact 1280x720: `0.6666667` makes Remotion refuse the height).

Rules: no UI card, screenshot or logo before beat 1C ends; a tool mascot (PixelLab, ZArchiver, Photoshop) appears on screen only while a turn names it; `F` interferes naturally (a strict superior scolds an un-locked edit, a witty comedian reacts), never mocks worship, people or beliefs; the #17 catchphrase is voiced by our own TTS (`CHALLENGING_RIVALRY`, Fenrir), never by film or TV audio.

## Emotion-to-voice routing (v1.2.0)

Every dialogue line carries an `EMOTION_TAG`. `scripts/gemini-api.mjs` maps the tag to a Gemini prebuilt voice, a `style` string and optional inline cues. API keys are never stored in this file or in git: the script loads them from `.env` or `~/.config/aitechapp/gemini_keys.env` and rotates across five keys (see the Auto-Key Rule in the repo `CLAUDE.md`).

| EMOTION_TAG | Voice(s) | Use | style_instructions (English) | Telugu variant |
|---|---|---|---|---|
| `REGULAR_ANCHOR` | Charon **(locked)** | regular narration, calm explanations, live PixelLab / Sketchware AI walkthroughs, the anchor; also the original pattern | calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names | ప్రశాంతంగా, స్పష్టంగా, స్టెప్ బై స్టెప్ ట్యుటోరియల్ శైలిలో |
| `SAD_HEARTBROKEN` | Enceladus | opening hook beat 1A, walk-outs, frustration / sadness over a lost print-shop payment, sincere heartfelt moments (#41) | soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic | మెల్లగా, బరువైన భావంతో, గుండె బాధతో, సానుభూతితో |
| `EMPATHY_SUPPORT` | Achird (male) / Callirrhoe (female) | opening hook beat 1B (Chitti asks why and promises to fix it), a friend or mentor who listens and supports | warm, caring and reassuring, gentle but confident, leaning in to listen, a promise to help in the voice | ఆప్యాయంగా, భరోసా ఇస్తూ, శ్రద్ధగా వింటూ |
| `CHALLENGING_RIVALRY` | Fenrir / Algenib | rivalry arguments, competitive challenges, the #17 signature punch | bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch | ధైర్యంగా, సవాలు విసురుతున్నట్టు, గట్టి శక్తితో - స్నేహపూర్వక పోటీగా మాత్రమే |
| `COMEDIC_PLAYFUL` | Puck / Zephyr | funny beginner setups, playful teasing, absurd logic (#89-#104), fast Tom & Jerry banter (#49-#64) | upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word | ఉత్సాహంగా, సరదాగా, వేగమైన కామెడీ టైమింగ్‌తో |
| `FEMALE_INTERFERENCE` | persona: see below | female actor F steps in: a strict superior / committee scolding careless edits, a witty comedian, a shop owner, a curious student | clear and expressive | స్పష్టంగా, భావయుక్తంగా |

| FEMALE_INTERFERENCE persona | Voice | Use | style_instructions (English) |
|---|---|---|---|
| `STRICT` | Kore | strict superior / church committee / print-shop boss scolding careless un-locked edits, demanding live proof | firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit |
| `WITTY` | Aoede | witty comedian / sharp co-host delivering dry counter-punches | expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel |
| `SHOP` | Leda | relatable shop owner / homemaker: genuine worry, then delight when the calendar works on her phone | warm and lively, genuine worry that softens into delight, natural and unhurried |
| `CURIOUS` | Leda | curious beginner / student asking rapid mobile-app and editing questions | energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder |

| v1 name (still accepted) | becomes |
|---|---|
| `REGULAR_ORIGINAL` | `REGULAR_ANCHOR` |
| `EMOTIONAL_SAD` | `SAD_HEARTBROKEN` |
| `CHALLENGING_ARGUING` | `CHALLENGING_RIVALRY` |
| `COMEDIC_JOVIAL` | `COMEDIC_PLAYFUL` |
| `FEMALE_STRICT` | `FEMALE_INTERFERENCE` persona STRICT |
| `FEMALE_WITTY` | `FEMALE_INTERFERENCE` persona WITTY |
| `FEMALE_YOUTHFUL` | `FEMALE_INTERFERENCE` persona CURIOUS |
| `FEMALE_EMOTIONAL` | `EMPATHY_SUPPORT` (female speaker) |

### Rules
1. **Charon is locked.** `REGULAR_ANCHOR` = Charon only: the original AiTechApp pattern, regular narration, calm explanations, live PixelLab / Sketchware AI walkthroughs, and the anchor. The script refuses to give Charon to any other tag (also through `voice` or `voice_lock`).
2. **Voice slots.** Inside one skit the first actor on a tag gets the tag's first voice, the next actor on the same tag the second (A=Puck, B=Zephyr when both lines are `COMEDIC_PLAYFUL`; A=Fenrir, B=Algenib on `CHALLENGING_RIVALRY`). `EMPATHY_SUPPORT` follows the speaker's gender (`gender: "F"` or an `F` actor), `FEMALE_INTERFERENCE` follows the `persona`. **Per-tag routing means a character's voice changes with the emotion** (the creator is Enceladus when sad, Puck when playful, Fenrir when challenging). To keep one voice per character set the skit's `voice_lock` (`{"A": "Puck"}`); the style still follows the tag and `REGULAR_ANCHOR` is still Charon.
3. **Female voices are mixed in by role, not by quota.** A strict superior / committee / boss scolding a careless edit = `FEMALE_INTERFERENCE` persona `STRICT` (Kore); a witty comedian = `WITTY` (Aoede); a shop owner = `SHOP` (Leda); a curious student = `CURIOUS` (Leda); a female speaker who listens and supports = `EMPATHY_SUPPORT` (Callirrhoe). 38 of 150 patterns carry at least one female line (list below). In an episode of 5-9 patterns, pick at least two of them. The anchor stays Charon.
4. **Cues.** Write English cue tags even in Telugu lines. `[laughs]` `[sigh]` `[gasp]` `[cry]` `[short pause]` become vocal events (`<laugh>` `<sigh>` ...) on the Gemini 3.8 TTS models; `[excited]` `[frustrated]` `[sarcastic]` `[worried]` are folded into the style string. At most one cue per line, never in a `REGULAR_ANCHOR` explanation.
5. **style_instructions are directions, not speech.** No age, gender or accent in them, no imitation of a celebrity, film or TV voice, and technical English terms stay English in the Telugu line. The script sends the English style; the Telugu variant is used by the older director's-notes models only.
6. **Two speakers per multi-speaker request at most**; production uses one WAV per turn (`skit`), measured by the real waveform length.
7. **Tail check.** The script appends 300 ms of silence to each WAV (the speech is untouched), records `speech_seconds` and `tail50_db`, and flags `LISTEN` when the speech ends loud (above -40 dB). That flag is a heuristic. `verify <dir>` transcribes every WAV with Gemini and compares the last letters with the script (`ok` / `CHECK` / `CLIPPED?`); it is a machine check, not listening: a person must still listen to the last syllable and regenerate a clipped line.
8. **Untagged lines** are inferred from cue words and the actor role (reported as "inferred"); tag every production line explicitly. The v1 tag names are still accepted as aliases (table above).

### Category defaults (A = setup line, B = punch reply)

| Patterns | Category | A default | B default |
|---|---|---|---|
| #1-#16 | Audition / judge banter | `COMEDIC_PLAYFUL` | `CHALLENGING_RIVALRY` |
| #17-#32 | Signature interruptions / creator hooks | `COMEDIC_PLAYFUL` | `CHALLENGING_RIVALRY` |
| #33-#48 | Method acting / grounded situational comedy | `COMEDIC_PLAYFUL` | `REGULAR_ANCHOR` |
| #49-#64 | Rivalry / reversal / trap (Tom & Jerry banter) | `COMEDIC_PLAYFUL` | `COMEDIC_PLAYFUL` |
| #65-#72 | Short-form hook formats | `COMEDIC_PLAYFUL` | `REGULAR_ANCHOR` |
| #73-#88 | Rapid wordplay / deadpan / scorecards | `COMEDIC_PLAYFUL` | `FEMALE_INTERFERENCE/WITTY` |
| #89-#104 | Absurd-to-useful logic | `COMEDIC_PLAYFUL` | `COMEDIC_PLAYFUL` |
| #105-#120 | Interactive retention / proof / payoffs | `COMEDIC_PLAYFUL` | `REGULAR_ANCHOR` |
| #121-#150 | New stage-banter-inspired originals | `COMEDIC_PLAYFUL` | `REGULAR_ANCHOR` |

Per-pattern overrides (everything not listed uses its category default; the owner-named routes are #17 `CHALLENGING_RIVALRY` on B, #41 `SAD_HEARTBROKEN`, #49-#64 and #89-#104 `COMEDIC_PLAYFUL`):

- #2: B=`FEMALE_INTERFERENCE/STRICT` (judge demands proof)
- #5: B=`FEMALE_INTERFERENCE/STRICT` (judge versus contestant)
- #7: A=`SAD_HEARTBROKEN` (overdramatic entry)
- #8: B=`FEMALE_INTERFERENCE/STRICT` (scorecard)
- #10: B=`REGULAR_ANCHOR` (anchor interruption)
- #11: B=`FEMALE_INTERFERENCE/WITTY` (quiz host)
- #15: B=`FEMALE_INTERFERENCE/CURIOUS` (audience pick)
- #16: B=`FEMALE_INTERFERENCE/WITTY` (co-host mic twist)
- #20: B=`REGULAR_ANCHOR` (calm quick test)
- #26: B=`FEMALE_INTERFERENCE/CURIOUS` (audience on stage)
- #30: B=`FEMALE_INTERFERENCE/WITTY` (host steals spotlight)
- #31: B=`FEMALE_INTERFERENCE/STRICT` (asks for evidence)
- #39: B=`EMPATHY_SUPPORT/F` (warm shop-owner gift)
- #40: B=`EMPATHY_SUPPORT/F` (festival warmth)
- #41: B=`SAD_HEARTBROKEN` (sincere gift (owner-named))
- #47: B=`FEMALE_INTERFERENCE/WITTY` (railway-address quip)
- #48: B=`FEMALE_INTERFERENCE/STRICT` (proof, not guarantee)
- #54: B=`CHALLENGING_RIVALRY` (credit-steal challenge)
- #56: B=`CHALLENGING_RIVALRY` (speed-race challenge)
- #67: A=`EMPATHY_SUPPORT/F`, B=`REGULAR_ANCHOR` (A is the print-shop owner)
- #74: B=`REGULAR_ANCHOR` (deadpan stare)
- #77: B=`FEMALE_INTERFERENCE/STRICT` (scoreboard verdict)
- #83: B=`FEMALE_INTERFERENCE/STRICT` (scoreboard verdict)
- #84: B=`REGULAR_ANCHOR` (slow calm result)
- #88: B=`REGULAR_ANCHOR` (calm resolution)
- #107: B=`CHALLENGING_RIVALRY` (timer race)
- #108: B=`FEMALE_INTERFERENCE/CURIOUS` (viewer poll)
- #115: A=`SAD_HEARTBROKEN` (file will not open: frustration)
- #117: B=`CHALLENGING_RIVALRY` (one-tap challenge)
- #118: B=`FEMALE_INTERFERENCE/STRICT` (real-result scoring)
- #121: B=`CHALLENGING_RIVALRY` (fake-link trap)
- #122: B=`CHALLENGING_RIVALRY` (melt-the-stone challenge)
- #123: A=`SAD_HEARTBROKEN`, B=`COMEDIC_PLAYFUL` (A: losing a 5,000 bill (owner-named); B: emoji joke)
- #125: B=`FEMALE_INTERFERENCE/WITTY` (rapid quiz host)
- #126: B=`CHALLENGING_RIVALRY` (timed edit challenge)
- #127: B=`FEMALE_INTERFERENCE/STRICT` (no promise without a test)
- #129: B=`FEMALE_INTERFERENCE/CURIOUS` (balloon curiosity)
- #132: A=`SAD_HEARTBROKEN` (over-immersed acting)
- #133: A=`SAD_HEARTBROKEN` (billing frustration)
- #135: B=`FEMALE_INTERFERENCE/WITTY` (empty host seat quip)
- #137: B=`CHALLENGING_RIVALRY` (studio versus mobile)
- #139: B=`EMPATHY_SUPPORT/F` (reassuring about free)
- #141: B=`FEMALE_INTERFERENCE/CURIOUS` (viewer is the star)
- #144: B=`FEMALE_INTERFERENCE/STRICT` (show proof)
- #146: B=`FEMALE_INTERFERENCE/STRICT` (no fake clickbait)
- #148: B=`FEMALE_INTERFERENCE/WITTY` (comments quip)

Tally of lines per tag across the 150 patterns (A + B): REGULAR_ANCHOR 52, SAD_HEARTBROKEN 6, EMPATHY_SUPPORT 4, CHALLENGING_RIVALRY 29, COMEDIC_PLAYFUL 175, FEMALE_INTERFERENCE 34.

Patterns with a female line: #2, #5, #8, #11, #15, #16, #26, #30, #31, #39, #40, #47, #48, #67, #73, #75, #76, #77, #78, #79, #80, #81, #82, #83, #85, #86, #87, #108, #118, #125, #127, #129, #135, #139, #141, #144, #146, #148.

### Skit file and commands
```json
{ "model": "gemini-3.8-flash-tts",
  "voice_lock": {},
  "lines": [
    { "id": "C01-01", "actor": "A", "emotion_tag": "SAD_HEARTBROKEN", "text": "[sigh] ..." },
    { "id": "C01-02", "actor": "B", "emotion_tag": "EMPATHY_SUPPORT", "text": "..." },
    { "id": "C03-02", "actor": "F", "emotion_tag": "FEMALE_INTERFERENCE", "persona": "STRICT", "text": "..." },
    { "id": "C01-04", "actor": "H", "emotion_tag": "REGULAR_ANCHOR", "text": "..." } ] }
```
`node scripts/gemini-api.mjs voices` (matrix) | `route skit.json` (dry run, no network) | `skit skit.json --out <dir>` (WAV per line + `manifest.json`) | `verify <dir>` (transcript check of every ending) | `keys` (masked key status). Keys: `GEMINI_API_KEY_1..5`, rotating on HTTP 429.

### Status of this routing
The tags above were assigned from the pattern titles and a read of the A/B lines, not from listening. Telugu pronunciation, the emotional delivery and the final syllable of each take still need a listening check before any episode ships.

## Character pack V4 (owner's pack, 14 Dec 2026; script v1.4.0)

V4 overrides V2/V3 for every character decision. Read `video/docs/character-pack-v4/README.md` first (index, privacy classes,
engine mapping), then the master prompt in the same folder. Summary and the access recipe are also in `CLAUDE.md` section 15.

1. **Get the media (no access problem).** `add_repo smartapps000-hub/Telugu-voice-apk`, then `bash video/scripts/fetch-sources.sh`:
   it verifies the pack's `SHA256SUMS` and writes `video/public/characters/v4/` (`mascot/<head>_front.png`, `developer/D0x*.png`,
   `developer/actions/<slug>.png`; git-ignored). `assemble.py --characters video/public/characters/v4` resolves the files; a
   missing file is listed under "Character files still needed" and its card stays an ART SLOT: nothing is invented.
2. **Cast in the script.** `A` = `developer` (AiTechApp Creator, opt-in: this series uses him because the owner asked) shows the
   D03 bust that fits the line's emotion tag (`cast.A.actions`: SAD_HEARTBROKEN `problem`, REGULAR `explain`, COMEDIC_PLAYFUL
   `compare`, CHALLENGING_RIVALRY `show_point`, hook hand-offs `welcome`, proof `success`); `B` = `mascot` (navy suit) with the head
   named by the scene's `stage.head`: `sketchware_ai` by default, `pixellab_original` in the PixelLab blocks, `za` for the
   ZArchiver step (`cast.B.heads`, `head_default`). `S` (Samba) and `F` have no V4 art: ART SLOT cards.
3. **Never:** publish or upload `human_reference/H01-H03` or the D-studies, redraw / recolour / mirror a logo, put the third-party
   head files in this repository, call the 2D proxies a rig, or claim a likeness is exact.
4. **Looks.** Captions are white studio chips (`#FFFFFF`, 1.5 px `rgba(17,17,20,.09)` border, contact shadow), base Roman Telugu
   regular, action words bold `#111114` weight 800 (S01 / S02 style); the Part 1 dot grid, phone frame (CAP-01...CAP-09 slots) and
   footer stay. V4's `#E58A28` accent belongs to the calendar-series studio look; the Sketchware AI video accents stay
   `#FF7900 -> #FFC247` (CLAUDE.md section 13).

### Script v1.4.0 audio facts (14 Dec 2026)
- 51 turns, 435.4 s with 300 ms tail pads (600 ms after the sign-off "జై హింద్, జై భారత్!"), all on `gemini-3.8-flash-lite-tts`
  (the main model's free window was shut: rerun `skit --resume` with `gemini-3.8-flash-tts` once it reopens; never mix models in a final).
- Leak check: `skit` retries a take with a stray short speech island at either end or an impossible speaking rate; `verify` with
  `gemini-3.1-flash-lite` found **no English sentence** in any of the 51 turns (47 ok, 3 CHECK and 1 CLIPPED? that read as complete
  endings: the transcriber wrote loan words in Latin letters). C09-01 was reworded (`అయిపోయింది రా! ఇక ఈ యాప్ మూసేస్తున్నా!`) and
  regenerated because its first take was slurred. Pronunciation fixes in the text: `జెడ్ ఆర్కైవర్`, `బైబిల్ రీడింగ్స్`; the creator's first line has no `[sigh]` cue.
- Nothing was listened to by a person.

## Script v1.5.0, Navarasa BGM and the V9.2 engines (owner's unified overhaul, 15 Dec 2026; CLAUDE.md section 16)

**Cast (locked):** `S` = Samba = AiTechApp Creator = the live tutorial teacher = **Charon** (`REGULAR_ANCHOR`; rig `samba`, the owner's photo puppet,
only because he asked for it in this video); `A` = Editor A, the panicked printing-shop editor (Enceladus crying, Fenrir / Algenib irritated, Puck cheeky;
rig `editor`, poses crying / irritated / celebrating); `B` = Friend B = Chitti (Achird, `EMPATHY_SUPPORT`; rig `chitti`); `F` = Madam (Kore, `FEMALE_INTERFERENCE`
STRICT; rig `ananya`; the flashback is a 2-second beat with a subtle camera shake). The old separate anchor `H` is retired: its demo lines are Samba's.
The opening is the owner's 13 turns C01-01 ... C01-13 **verbatim** (rupee amount and numbers spelled as Telugu words; no software UI or tool name before it ends);
`episode.py check` enforces it.

**Looks (RivalryStage.tsx):** no card behind captions: bare plain black kinetic Roman Telugu (`#222` base, bold `#111114` scale-up on emphasis words), strictly
one line at a time, word-synced to the measured audio, on the `#F5F5F7` dot grid with one drifting glowing yellow `+` crosshair. White feature chips (`#FFFFFF`,
soft contact shadow, gold `+` sparkle) pop at the side on the option mention, never over a character or the phone. Open studio floor, no character boxes,
soft ground-contact shadows, speaker 100 % / listeners 85 % with Tom-and-Jerry antics, a jump for joy at the finale. Phone ~86 % of the screen height,
alternating left / right per beat, UI drawn in code (`PixelPhone.tsx`, labelled "illustrative UI"), zoom, scrolling layers, fingertip tap ripples 200 ms after the
voice instruction, side callout cards. B-roll cards `price_vs_free`, `zoom_split` (scene `stage.broll`). Five fresh meme cards below #100 and never #17 / #46 /
#47 / #55 / #78 / #100: #13, #18, #4, #9, #96 and #94 (the owner named six numbers: say so); drawn as original pictograms, the 79 film clips stay private.
Silent picture holds (`stage.hold_s`, 3.6 s after each demo, 7 s on the end card) take 346 s of speech to 6:29: never stretch the voice, and say so.

**Navarasa BGM rule (permanent): never generate or synthesize BGM.** Only cleared tracks, each recorded in `video/engine/rivalry/sfx-manifest.json` `_bgm` with
`source_url`, `license`, `sha256`, `human_license_review`, `human_listened`. Nine rasas (karuna, raudra, bhayanaka, shringara, vira, bibhatsa, hasya, shanta, adbhuta;
scene `stage.rasa`). **1.0 s pre-rise** (`scene_start - 1000 ms`), strong elevation in the 0.5-1.0 s **punch gap** (520 ms at a rasa change; after a silent hold, its
last 1.0 s), then **duck to 2-3 %** under speech (0.02 tutorial / `REGULAR_ANCHOR`, 0.03 emotional, 0.05 pauses; the owner's 2-3 % governs over any 6 % cap; peak 0.12 is
the author's choice: disclose). Numbers: `audio-profile.json` + `engine/autodynamic/audioProfile.ts`, golden tests `test_audio_mix.py` / `test-audio-profile.cjs`.
The V9.2 pack's synthesized beds are refused. Beds are git-ignored (`video/scripts/fetch-navarasa-bgm.py`); nobody has listened to them or read the licence body:
keep both caveats in every report. Accent SFX: CC0 only (`video/scripts/stage-cc0-sfx.py`), cued from measured voice timings (`assemble.py`, `ui_pop` / `ui_whoosh` /
`ui_tap` on b-roll, taps and chips); no ripped film or TV audio.

**Engines and tests:** `video/engine/autodynamic/` (Board / Actor / Dialogue / Stage directors; Dialogue gaps: -80 ms L-cut for an empathy reply, +100 ms snap for a
counter, 520 ms punch at a rasa change, listener interruption at 60 % of the clause). `npm run test:engines` and `npm run test:rivalry` in `video/`, plus
`node --test scripts/gemini-api.test.mjs` and `python3 engine/rivalry/build_patterns.py --check`. Pack facts and the honest list of what V9.2 does not contain:
`video/docs/character-pack-v9-2/README.md`.

## Full dialogue library
Every numbered item below has all five required fields. The reusable JSON is derived from the same source TSV. Timings are in milliseconds relative to `A_END`, `B_START`, `B_END`. `reaction_cut` = visual-only 700ms. Snap zoom is visual-only. Sound names are logical IDs, not cleared files.

## Category 1 — Audition / judge banter

### #1 — Overconfident audition

- **SETUP_DIALOGUE_A:** {TOPIC} నాకు ఐదు నిమిషాల పని! ముందు ఏ బటన్ నొక్కాలో మాత్రం నువ్వు చెప్పు.
- **PUNCH_REPLY_B:** గొప్ప ఆడిషన్ ఇచ్చావు, కానీ రిజల్ట్ ఇంకా స్టేజ్ మీదకు రాలేదు! {SMART_TOOL} తెరిచి {LIVE_STEP} చేసి చూద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #2 — Judge asks for proof

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}కి నేను ప్రో అని బోర్డు పెట్టేశా. మార్కులు ఎంత?
- **PUNCH_REPLY_B:** బోర్డుకు పది మార్కులు, పనికి ఇంకా సున్నా! {LIVE_STEP} చూపిస్తేనే స్కోరు పెరుగుతుంది.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #3 — Applause before action

- **SETUP_DIALOGUE_A:** {TOPIC} అయిపోయిందని చప్పట్లు కొట్టమంటావా?
- **PUNCH_REPLY_B:** ముందు పని పూర్తి చెయ్యి, తర్వాత చప్పట్లు! {SMART_TOOL}లో రిజల్ట్ వచ్చాక సెలబ్రేట్ చేద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #4 — Wrong audition entry

- **SETUP_DIALOGUE_A:** నేను {TOPIC} కోసం వచ్చా, కానీ నా పాత ఫైల్ ఎక్కడో పోయింది.
- **PUNCH_REPLY_B:** ఆడిషన్‌కు వచ్చి హాల్ టికెట్ మర్చిపోయావా? {LIVE_STEP}తో అసలు ప్రాజెక్ట్ తెరువు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #5 — Judge versus contestant

- **SETUP_DIALOGUE_A:** {OLD_PAIN} చేస్తేనే డిజైన్ విలువ తెలుస్తుందనుకుంటా.
- **PUNCH_REPLY_B:** కష్టానికి అవార్డు కాదు, ఉపయోగానికి మార్కులు! {SMART_TOOL}లో {LIVE_STEP} చూపించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #6 — One more take

- **SETUP_DIALOGUE_A:** ఇంకో టేక్ తీస్తే {TOPIC} బాగుంటుందేమో. పదో టేక్ రెడీనా?
- **PUNCH_REPLY_B:** కెమెరాకు కాస్త విశ్రాంతి ఇవ్వు! {LIVE_STEP} నిజంగా చేసి ఒక్క క్లియర్ టేక్ చాలు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #7 — Overdramatic entry

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం భారీ సెట్, లైట్లు, స్టేజ్ అన్నీ కావాలి!
- **PUNCH_REPLY_B:** సెట్‌కు బడ్జెట్ ఎందుకు? అసలు పని {SMART_TOOL}లోనే కనిపిస్తుంది. {LIVE_STEP} మొదలు!
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** SAD_HEARTBROKEN
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Enceladus (SAD_HEARTBROKEN); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[sigh]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #8 — Scorecard surprise

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. నా డిజైన్‌కు వంద మార్కులు ఇచ్చేయ్, ఫైల్ తర్వాత చూపిస్తా.
- **PUNCH_REPLY_B:** ఫైల్ లేకుండా మార్కులా? ముందు {LIVE_STEP}; తర్వాత నిజమైన స్కోర్‌కార్డ్!
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #9 — Confused applause

- **SETUP_DIALOGUE_A:** {TOPIC} డౌన్‌లోడ్ బటన్ కనిపించగానే ఎడిటింగ్ అయిపోయిందా?
- **PUNCH_REPLY_B:** రైలు టికెట్ తీసుకున్నంత మాత్రాన ఊరు చేరవు! {LIVE_STEP} కూడా చేయాలి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #10 — Anchor interruption

- **SETUP_DIALOGUE_A:** నేను {OLD_PAIN} గురించి ఒక గంట వివరిస్తా, ప్రేక్షకులు సిద్ధంగా ఉన్నారా?
- **PUNCH_REPLY_B:** ఒక గంట లెక్చర్‌కు కాదు, పని చూడటానికి వచ్చారు! {SMART_TOOL}లో {LIVE_STEP} చూపిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #11 — Wrong answer quiz

- **SETUP_DIALOGUE_A:** {TOPIC} అంటే స్క్రీన్‌షాట్ తీసుకుని సేవ్ చేయడమే కదా?
- **PUNCH_REPLY_B:** స్క్రీన్‌షాట్ జ్ఞాపకం, ప్రాజెక్ట్ మాత్రం ఎడిటింగ్! {LIVE_STEP}తో తేడా చూపిస్తా.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #12 — Unplanned encore

- **SETUP_DIALOGUE_A:** మొదటి రిజల్ట్ వచ్చిందని ఇంకో ఐదు ఇంట్రోలు వేసేద్దామా?
- **PUNCH_REPLY_B:** ఇంట్రోలకు సెలవు! {SMART_TOOL}లో తదుపరి ఉపయోగకరమైన స్టెప్ చూపిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #13 — Budget audition

- **SETUP_DIALOGUE_A:** {OLD_PAIN} కోసం బడ్జెట్ లెక్కలు వేసుకుంటున్నా. మొదలుపెట్టొచ్చా?
- **PUNCH_REPLY_B:** ముందు అవసరం ఏంటో చూడు. {LIVE_STEP} చేసి సరిపోతే అదనపు ఖర్చు అవసరం లేదు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #14 — Confident false start

- **SETUP_DIALOGUE_A:** {TOPIC}లో నేను నిపుణుడిని. ఈ ఫైల్ పేరు చదవడం మాత్రం కష్టంగా ఉంది.
- **PUNCH_REPLY_B:** పేరులో కాదు, పనిలో నిపుణత్వం! {SMART_TOOL}లో సరైన ఫైల్ ఎంచుకుని {LIVE_STEP} చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #15 — Audience choice

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. అందరూ నా పాత పద్ధతే ఎంచుకుంటారని నాకు నమ్మకం.
- **PUNCH_REPLY_B:** అభిప్రాయాలకు ముందు రెండు పద్ధతుల ఫలితాలు చూపిద్దాం. {LIVE_STEP} చూసి వాళ్లే నిర్ణయిస్తారు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** CURIOUS
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Leda (FEMALE_INTERFERENCE/CURIOUS); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #16 — Mic check twist

- **SETUP_DIALOGUE_A:** మైక్ టెస్ట్ అయింది, నా {TOPIC} జ్ఞానం కూడా టెస్ట్ చేయాలా?
- **PUNCH_REPLY_B:** మైక్‌కు శబ్దం ఉంది, నీ సమాధానానికి డెమో కావాలి! {LIVE_STEP} రెడీ.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 2 — Signature interruptions / creator hooks

### #17 — Signature notebook interruption

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం {OLD_PAIN} చేస్తే సరిపోతుంది. అంత ఎడిటింగ్ ఎందుకు?
- **PUNCH_REPLY_B:** ఓయ్ సాంబా... ఆ... రాసుకోరా! ఈ ఐడియాకి నోటుబుక్‌లో చోటుంది, ఫైనల్ డిజైన్‌లో కాదు. {SMART_TOOL}లో {LIVE_STEP} చేసి అసలు తేడా చూడు!
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #18 — Fake expert entry

- **SETUP_DIALOGUE_A:** నిన్నే నేర్చుకున్నా, ఈరోజు {TOPIC}పై మాస్టర్ క్లాస్ ఇస్తా.
- **PUNCH_REPLY_B:** ముందు ఒక లేయర్ సరిగ్గా ఎంచుకో మాస్టారూ! {LIVE_STEP} పూర్తి చేశాక క్లాస్ మొదలు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #19 — Self award

- **SETUP_DIALOGUE_A:** {TOPIC} తయారవ్వకముందే నా ట్రోఫీ ఎక్కడ పెట్టాలి?
- **PUNCH_REPLY_B:** ట్రోఫీ తర్వాత, ప్రాజెక్ట్ ముందు! {LIVE_STEP} చూపించి స్కోరు సంపాదించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #20 — Quick tutorial test

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. అన్ని ఆప్షన్లు ఒకేసారి చెప్పేస్తే జనాలకు బాగా అర్థమవుతుందా?
- **PUNCH_REPLY_B:** అది మెనూ కార్డు కాదు, ట్యుటోరియల్! {LIVE_STEP} ఒక్కో దశగా చూపిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #21 — Too many effects

- **SETUP_DIALOGUE_A:** {TOPIC}కి పది గ్లోలు పెడితే ప్రీమియం అయిపోతుందా?
- **PUNCH_REPLY_B:** గ్లోలు పండుగ చేసుకున్నాయి, టెక్స్ట్ మాత్రం కనిపించట్లేదు! {LIVE_STEP}తో క్లారిటీ పెంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #22 — Result versus speech

- **SETUP_DIALOGUE_A:** నా స్పీచ్ వింటేనే {TOPIC} ఎంత బాగుందో తెలుస్తుంది.
- **PUNCH_REPLY_B:** స్పీచ్‌కు బదులు రిజల్ట్ చూపు. {SMART_TOOL}లో {LIVE_STEP} అసలు సాక్ష్యం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #23 — Misheard file type

- **SETUP_DIALOGUE_A:** {TOPIC} ఫైల్ అంటే ఏ ఇమేజ్ అయినా ఓపెన్ చేస్తే చాలు కదా?
- **PUNCH_REPLY_B:** ఫైల్ రకం మారితే ఆప్షన్లు మారతాయి! {LIVE_STEP} చేసి ప్రాజెక్ట్, ప్రివ్యూ తేడా చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #24 — Practice versus final

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. నా మొదటి టెస్ట్ ఫైల్‌నే పబ్లిష్ చేసేద్దామా?
- **PUNCH_REPLY_B:** ప్రాక్టీస్‌కు పాస్, పబ్లిష్‌కు చెక్ కావాలి! {LIVE_STEP} తర్వాత రెండర్‌ని తనిఖీ చేద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #25 — Big claim small proof

- **SETUP_DIALOGUE_A:** {TOPIC} ప్రపంచంలోనే బెస్ట్ అని టైటిల్ పెట్టనా?
- **PUNCH_REPLY_B:** ప్రపంచం కొలవలేదు కదా! {LIVE_STEP} నిజంగా చూపించి ఉపయోగం చెప్పు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #26 — Audience on stage

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. నాకే అన్నీ తెలుసు, వ్యూయర్స్‌కు ప్రశ్న అవసరమా?
- **PUNCH_REPLY_B:** వాళ్ల ప్రశ్నలే మన తదుపరి స్టెప్! {LIVE_STEP} చూపి వాళ్ల ఎంపిక అడుగు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** CURIOUS
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Leda (FEMALE_INTERFERENCE/CURIOUS); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #27 — Method actor reset

- **SETUP_DIALOGUE_A:** {TOPIC} సీన్‌లో అంతగా మునిగిపోయా, అసలు ట్యుటోరియల్ మర్చిపోయా.
- **PUNCH_REPLY_B:** క్యారెక్టర్‌కు బ్రేక్, స్క్రీన్‌కు ఫోకస్! {LIVE_STEP} ఇప్పుడు చూపించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #28 — Silent proof

- **SETUP_DIALOGUE_A:** నేను మాటలు లేకుండా {TOPIC} చేసి చూపిస్తే బాగుంటుందా?
- **PUNCH_REPLY_B:** అదే సరైన సవాల్! {LIVE_STEP} స్పష్టంగా చూపు, అవసరమైన చోట మాత్రమే వివరిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #29 — Tiny text panic

- **SETUP_DIALOGUE_A:** {TOPIC}లో టెక్స్ట్ ఎంత చిన్నగా ఉంటే అంత ఎక్కువ సమాచారం పడుతుంది.
- **PUNCH_REPLY_B:** చదవలేని సమాచారం పెట్టడం దేనికి? {LIVE_STEP} చేసి సైజు, గ్యాప్ సరిచూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #30 — Host steals spotlight

- **SETUP_DIALOGUE_A:** నా ముఖం ఫుల్ స్క్రీన్‌లో ఉంటే {TOPIC} ఇంకా బాగా కనిపిస్తుందా?
- **PUNCH_REPLY_B:** నువ్వు కాదు, ఎడిటింగ్ హీరో! {LIVE_STEP} సమయంలో స్క్రీన్‌కు పూర్తి స్థలం ఇవ్వు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #31 — Question with evidence

- **SETUP_DIALOGUE_A:** {TOPIC} పనిచేస్తుందో లేదో నేను ఊహించి చెప్తా.
- **PUNCH_REPLY_B:** ఊహకు విరామం! {SMART_TOOL}లో {LIVE_STEP} చేసి కనబడినదే చెప్పు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #32 — Grand finale before start

- **SETUP_DIALOGUE_A:** ఫైనల్ మ్యూజిక్ రెడీ! {TOPIC} ఇంకా మొదలుపెట్టలేదేంటి?
- **PUNCH_REPLY_B:** ముందు {LIVE_STEP}, తర్వాత ఫైనల్! ఫైల్ పనిచేసినప్పుడు మాత్రమే విజయ సౌండ్.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 3 — Method acting / grounded situational comedy

### #33 — Dappu named guitar reframe

- **SETUP_DIALOGUE_A:** ఈ స్టాటిక్ ఇమేజ్‌కు ఎడిటబుల్ {TOPIC} అని పేరు పెట్టేస్తా.
- **PUNCH_REPLY_B:** పేరు మార్చితే పరికరం మారదు! {LIVE_STEP}తో నిజమైన లేయర్ మార్పు చూపించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #34 — First-of-month twist

- **SETUP_DIALOGUE_A:** {TOPIC} రెడీ చేయకుండా ఒకటో తేదీ వరకూ ఊరికే కూర్చుంటా.
- **PUNCH_REPLY_B:** ఒకటో తేదీ కోసం ఎదురు చూడకు! ఈరోజే {LIVE_STEP} చేసి సేవ్ చేసుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #35 — Dust wipe reveal

- **SETUP_DIALOGUE_A:** ఈ పాత {TOPIC}పై దుమ్ము ఉంది, కొత్తదని చెప్పేద్దామా?
- **PUNCH_REPLY_B:** దుమ్ము తుడిచినట్టు ట్రాన్సిషన్ పెట్టు; కానీ కొత్త రిజల్ట్ మాత్రం {LIVE_STEP}తో నిజంగా చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 40 ms: ui_whoosh (180 ms max, audio); B_END + 50 ms: ui_pop (110 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #36 — Dinner winner wordflip

- **SETUP_DIALOGUE_A:** నేను {TOPIC} నేర్చుకోవడానికి కాకుండా టిఫిన్ టైమ్‌కు వచ్చా.
- **PUNCH_REPLY_B:** టిఫిన్ తర్వాత! ఈ రౌండ్‌లో విన్నర్ అవ్వాలంటే {LIVE_STEP} పూర్తి చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #37 — Everyday answer

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం నాకు భారీ టెక్నికల్ థియరీ కావాలి అనుకుంటా.
- **PUNCH_REPLY_B:** రోజూ ఫోన్ ఓపెన్ చేస్తున్నావు కదా! అదే ఫోన్‌లో {LIVE_STEP}తో నేరుగా మొదలు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #38 — Beginner surprise

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. నేను కొత్తవాడిని. {LIVE_STEP} చేశాను, ఇప్పుడు ఏంటి?
- **PUNCH_REPLY_B:** అరే, నీ ఫస్ట్ రిజల్ట్ క్లియర్‌గా ఉంది! ఇప్పుడు ఒరిజినల్‌తో పోల్చి సేవ్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #39 — Custom gift

- **SETUP_DIALOGUE_A:** ఒకే {TOPIC} అందరికీ ఒకే పేరుతో పంపిస్తా.
- **PUNCH_REPLY_B:** ప్రతి ఒక్కరికీ వారి పేరు ఉంటే ప్రత్యేకంగా ఉంటుంది! {LIVE_STEP}తో కస్టమ్ వెర్షన్ చేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** EMPATHY_SUPPORT
- **GENDER_B:** F
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Callirrhoe (EMPATHY_SUPPORT/F); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: warm, caring and reassuring, gentle but confident, leaning in to listen, a promise to help in the voice. Cues (optional, one per line): A=[laughs]; B=[sigh].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #40 — Festival elevation

- **SETUP_DIALOGUE_A:** పండుగకు {TOPIC} సిద్ధం చేయడానికి చివరి రోజు వరకు ఆగుతా.
- **PUNCH_REPLY_B:** పండుగ రోజు పని కాదు, సంతోషం ఉండాలి! ఇప్పుడే {LIVE_STEP} చేసి పెట్టుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** EMPATHY_SUPPORT
- **GENDER_B:** F
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Callirrhoe (EMPATHY_SUPPORT/F); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: warm, caring and reassuring, gentle but confident, leaning in to listen, a promise to help in the voice. Cues (optional, one per line): A=[laughs]; B=[sigh].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #41 — Sincere gift

- **SETUP_DIALOGUE_A:** ఈ {TOPIC} కేవలం నా షోకోసమే కదా?
- **PUNCH_REPLY_B:** కాదు, ఎవరికైనా ఉపయోగపడితేనే విలువ. {LIVE_STEP} చేసి నచ్చిన వారికి పంచుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** SAD_HEARTBROKEN
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Enceladus (SAD_HEARTBROKEN); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic. Cues (optional, one per line): A=[laughs]; B=[sigh].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #42 — Innocent rhyme

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. డిజైన్, టైమ్, ఫైల్ — ఇవన్నీ రైమ్ అయితే పని అయిపోయినట్టేనా?
- **PUNCH_REPLY_B:** రైమ్ బాగుంది, అలైన్‌మెంట్ కూడా కావాలి! {LIVE_STEP} చూపించు, తర్వాత చప్పట్లు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #43 — Fourth-wall tip

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో నేను చేసిన పొరపాటు వీడియో నుంచి తీసేద్దామా?
- **PUNCH_REPLY_B:** దాన్ని దాచొద్దు, సొల్యూషన్ నేర్పుదాం! {LIVE_STEP}తో సరిచేసే దశ చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #44 — Fake hype callout

- **SETUP_DIALOGUE_A:** {TOPIC} అయిందని యాక్టింగ్ చేస్తా, స్క్రీన్ చూపించాలా?
- **PUNCH_REPLY_B:** యాక్టింగ్‌కు మార్కులు తర్వాత! {LIVE_STEP} అసలు స్క్రీన్‌లో చూపించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #45 — Lunch time impatience

- **SETUP_DIALOGUE_A:** {OLD_PAIN} మొదలుపెట్టా, ఇంకా లోడింగ్‌లోనే ఉన్నా.
- **PUNCH_REPLY_B:** లంచ్ బ్రేక్‌కు ముందు ఒక మార్గం చూద్దాం! {SMART_TOOL}లో {LIVE_STEP} పని చేస్తుందో పరీక్షించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (100 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 240 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #46 — Forgot ZIP lesson

- **SETUP_DIALOGUE_A:** ZIP డౌన్‌లోడ్ చేశా, {TOPIC} ఎందుకు ఓపెన్ కావట్లేదు?
- **PUNCH_REPLY_B:** ప్యాకెట్ తెరవకుండా లోపలి వస్తువు ఎలా దొరుకుతుంది? {LIVE_STEP} చేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #47 — Address overdetail

- **SETUP_DIALOGUE_A:** నా {TOPIC} మీద ఊరు, మండలం, పిన్ కోడ్ అన్నీ ఒకే పెద్ద లైన్‌లో పెడతా.
- **PUNCH_REPLY_B:** అది చిరునామా కాదు, రైలుబండి! {LIVE_STEP}తో చిన్న క్లియర్ బ్రాండింగ్ లైన్ తయారు చేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #48 — Proof not guarantee

- **SETUP_DIALOGUE_A:** {TOPIC}కి వంద శాతం గ్యారెంటీ అని చెప్పేస్తా.
- **PUNCH_REPLY_B:** మాటతో కాదు, టెస్ట్‌తో నమ్మకం! {LIVE_STEP} చూపి ఏ పరిమితులు ఉన్నాయో కూడా చెప్పు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 4 — Rivalry / reversal / trap comedy

### #49 — Self-trap backfire

- **SETUP_DIALOGUE_A:** {OLD_PAIN}తో త్వరగా పూర్తి చేస్తానని చెప్పా; ఇప్పుడు నా ఫైల్‌నే మార్చలేకపోతున్నా!
- **PUNCH_REPLY_B:** నీ సవాల్ నీకే తిరిగొచ్చింది! {SMART_TOOL}లో {LIVE_STEP} చేసి తప్పించుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #50 — 0.5s auto counter

- **SETUP_DIALOGUE_A:** నేను ఫినిష్! {TOPIC}లో లేయర్ మార్చమంటే మాత్రం కుదరదు.
- **PUNCH_REPLY_B:** ఫినిష్ కాదు, ఫ్రీజ్! {LIVE_STEP} నిజంగా చేసి చూపిస్తా.
- **SFX_AND_CUT_CUE:** B starts A_END + 500 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #51 — Caught copying layers

- **SETUP_DIALOGUE_A:** ఒక ఇమేజ్ కాపీ చేసి {TOPIC} లేయర్లు వంద ఉన్నాయి అని చెబుతా.
- **PUNCH_REPLY_B:** కాపీకి లేయర్ల సర్టిఫికెట్ లేదు! {LIVE_STEP}తో ఒక్కొక్క టెక్స్ట్ సెలెక్ట్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #52 — Big machine tiny solution

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం పెద్ద కంప్యూటర్ సెటప్ తప్పదేమో.
- **PUNCH_REPLY_B:** పెద్ద సెటప్ ఉంటే బాగానే ఉంటుంది; ఈ పనికి {SMART_TOOL}లో {LIVE_STEP} సరిపోతుందో చూద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #53 — PhD versus ZIP

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. ZIP ఓపెన్ చేయడానికి ముందు థియరీ మొత్తం చదవాలా?
- **PUNCH_REPLY_B:** డిగ్రీ తర్వాత చూద్దాం! {LIVE_STEP}తో మొదటి ఫైల్ తెరువు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #54 — Credit steal proof

- **SETUP_DIALOGUE_A:** {TOPIC} నేనే తయారు చేశానని చెప్పేస్తా, అసలు లేయర్లు ఎవరివో తెలియదు.
- **PUNCH_REPLY_B:** క్రెడిట్ అసలు సృష్టికర్తకే! {LIVE_STEP} చేసి నీ మార్పును మాత్రమే చూపించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #55 — Lock icon lie

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. నా గ్రిడ్ ఎప్పటికీ కదలదని చెప్పా, ఇప్పుడే కదిలిపోయింది.
- **PUNCH_REPLY_B:** లాక్ గుర్తు చూడకుండా హామీ ఇచ్చావు! {LIVE_STEP} చేసి స్థానం మళ్లీ సరిచూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #56 — Speed race

- **SETUP_DIALOGUE_A:** నేను {TOPIC} ముందే పూర్తి చేస్తా! టైమర్ మొదలుపెట్టు.
- **PUNCH_REPLY_B:** స్పీడ్‌తో పాటు క్వాలిటీకి కూడా మార్కులు! {LIVE_STEP} చేసి నిజమైన టైమ్ నమోదు చేద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (100 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 240 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #57 — Undo rescue

- **SETUP_DIALOGUE_A:** అయ్యో! {TOPIC}లో ఒక లేయర్ పొరపాటున తీసేశాను.
- **PUNCH_REPLY_B:** అదే నేర్చుకునే అవకాశం! {LIVE_STEP}తో undo ప్రయత్నించు; సేవ్ చేసిన కాపీ కూడా ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #58 — Boomerang shop loop

- **SETUP_DIALOGUE_A:** మళ్లీ {OLD_PAIN} దగ్గరకే వెళ్లిపోతా, ప్రతిసారి అదే పని.
- **PUNCH_REPLY_B:** అదే లూప్ నుంచి బయటపడదాం! {SMART_TOOL}లో {LIVE_STEP} చేసి రీయూజ్ చేయగల కాపీ ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #59 — Innocent doubt mental punch

- **SETUP_DIALOGUE_A:** {TOPIC} ఎడిట్ చేశాక ఒరిజినల్ కూడా మారిపోతుందా?
- **PUNCH_REPLY_B:** అందుకే డూప్లికేట్ ముందు! {LIVE_STEP} చేసి కొత్త కాపీలో ప్రయోగం చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #60 — Swag counter

- **SETUP_DIALOGUE_A:** నా పోజ్ చూసి {TOPIC} ప్రీమియం అని ఒప్పుకుంటారా?
- **PUNCH_REPLY_B:** పోజ్‌కు ఫిల్టర్ అవసరం లేదు, డిజైన్‌కు ప్రూఫ్ అవసరం! {LIVE_STEP} చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #61 — Invisible paywall check

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. ఫ్రీ అంటున్నావు, ఎక్కడైనా అదనపు ఛార్జ్ ఉందేమో?
- **PUNCH_REPLY_B:** నిజమైన లింక్, ఫైల్ వివరాలు ముందే చూపుదాం. {CTA} స్పష్టంగా ఇవ్వాలి; {LIVE_STEP} చూసి నిర్ణయించుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #62 — Skipped instruction rewind

- **SETUP_DIALOGUE_A:** నేను ZIP స్టెప్ దాటేశా, ఇప్పుడు {TOPIC} ఓపెన్ కావట్లేదు.
- **PUNCH_REPLY_B:** సరే, ఒక్కసారి వెనక్కి వెళ్దాం! {LIVE_STEP} పూర్తి చేసి మళ్లీ ప్రయత్నించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #63 — Joint sarcastic sympathy

- **SETUP_DIALOGUE_A:** నా {TOPIC} అక్షరాలు ఒకదానిపై ఒకటి పడిపోయాయి. జాలేస్తుందా?
- **PUNCH_REPLY_B:** జాలితో పాటు అలైన్‌మెంట్ కూడా ఇస్తా! {LIVE_STEP} చేసి టెక్స్ట్‌కు స్థలం ఇవ్వు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #64 — Handshake CTA

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. ఈ రౌండ్‌లో ఇద్దరం గెలిచామా, లేక ఎవరో ఓడారా?
- **PUNCH_REPLY_B:** గెలిచేది పని నేర్చుకున్న వ్యూయర్! {LIVE_STEP} తర్వాత {CTA} క్లియర్‌గా చూపిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 5 — Short-form hook formats (adapted to long-form)

### #65 — Stop scroll identity

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం రోజూ స్క్రీన్‌షాట్లే సేవ్ చేస్తున్నవాళ్లు నేనేనా?
- **PUNCH_REPLY_B:** నువ్వొక్కడివి కాదు! ఈసారి {LIVE_STEP} చూసి ఎడిటబుల్ పద్ధతి నేర్చుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #66 — Common mistake proof

- **SETUP_DIALOGUE_A:** {TOPIC}లో అందరూ ఇదే తప్పు చేస్తారని చెప్పొచ్చా?
- **PUNCH_REPLY_B:** అందరి గురించి ఊహించొద్దు! ఒక సాధారణ తప్పు చూపించి {LIVE_STEP}తో సరిచేద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #67 — POV print shop

- **SETUP_DIALOGUE_A:** నేను షాప్ ఓనర్, {TOPIC}లో కస్టమర్ పేరు మార్చాలంటే మళ్లీ డిజైన్ మొదలా?
- **PUNCH_REPLY_B:** అవసరం లేదు, సరైన లేయర్ ఉంటే {LIVE_STEP}తో డూప్లికేట్‌లో పేరు మార్చవచ్చు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** EMPATHY_SUPPORT
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **GENDER_A:** F
- **VOICE_ASSIGNMENT:** A=Callirrhoe (EMPATHY_SUPPORT/F); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: warm, caring and reassuring, gentle but confident, leaning in to listen, a promise to help in the voice. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[sigh]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #68 — Demo first three seconds

- **SETUP_DIALOGUE_A:** పరిచయం ముందు చేయాలా, {TOPIC} రిజల్ట్ ముందు చూపాలా?
- **PUNCH_REPLY_B:** మొదటి ఫ్రేమ్‌లో రిజల్ట్! వెంటనే {LIVE_STEP}తో అది ఎలా వచ్చిందో చూపిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #69 — Expectation versus reality

- **SETUP_DIALOGUE_A:** {OLD_PAIN}తో నాకు ఫైనల్‌లో అద్భుతమైన క్లారిటీ వస్తుందని అనుకున్నా.
- **PUNCH_REPLY_B:** అంచనా ఒకటి, నిజమైన ఫలితం ఇంకొకటి! {LIVE_STEP} చేసి రెండూ సమాన జూమ్‌లో పోల్చు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_whoosh (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #70 — Transformation payoff

- **SETUP_DIALOGUE_A:** {TOPIC} చివర్లో మాత్రమే చూపిస్తే బాగుంటుందా?
- **PUNCH_REPLY_B:** ముందే ఫలితం చూపు, తర్వాత మార్పు ఎలా చేశామో నేర్పు! {LIVE_STEP} తర్వాత ఫైనల్ పోలిక.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 40 ms: ui_whoosh (180 ms max, audio); B_END + 50 ms: ui_pop (110 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #71 — Three hidden features

- **SETUP_DIALOGUE_A:** {SMART_TOOL}లో మూడు దాగిన ఫీచర్లు ఉంటాయంటావా?
- **PUNCH_REPLY_B:** దాగినవి అనకుండా మనకు ఉపయోగపడే మూడు ఆప్షన్లు చూద్దాం. మొదట {LIVE_STEP}.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #72 — One-word comment

- **SETUP_DIALOGUE_A:** {TOPIC}లో ఏది నచ్చిందో పొడవాటి కథ రాయమంటావా?
- **PUNCH_REPLY_B:** ఒక్క పదం సరిపోతుంది! {LIVE_STEP} చూసి మీ ఎంపిక చెప్పండి. {CTA} కూడా అందరికీ అందుబాటులో ఉంటుంది.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 6 — Rapid wordplay / deadpan / scorecards

### #73 — Four beat rhyme

- **SETUP_DIALOGUE_A:** నా దగ్గర పేరు ఉంది, పోజ్ ఉంది, టైమ్ ఉంది, {TOPIC} మాత్రం లేదు!
- **PUNCH_REPLY_B:** పేరు పక్కన, పోజ్ పక్కన, పని ముందున! {SMART_TOOL}లో {LIVE_STEP} చేసి రిజల్ట్ తెచ్చుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #74 — Deadpan stare

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}కు అక్షరాలు లేకపోయినా ప్రీమియం అంటా.
- **PUNCH_REPLY_B:** చదవడానికి అక్షరాలు కావాలి కదా! {LIVE_STEP}తో స్పష్టత చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #75 — Jargon translator

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం ఆప్టిమైజ్డ్ హైపర్ డైనమిక్ ప్రాసెసింగ్ చేస్తా అంటా.
- **PUNCH_REPLY_B:** తెలుగులో చెప్తే పని సులువు! {LIVE_STEP} అంటే స్క్రీన్‌పై ఇదే దశ.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #76 — Three-step shock zoom

- **SETUP_DIALOGUE_A:** నా {TOPIC} ఎంత షార్ప్‌గా ఉందో మూడు సార్లు జూమ్ చేస్తా.
- **PUNCH_REPLY_B:** జూమ్‌తో కొత్త వివరాలు పుట్టవు! {LIVE_STEP} చేసి అసలు రిజల్యూషన్ వద్ద చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #77 — Score zero versus proof

- **SETUP_DIALOGUE_A:** నా {TOPIC}కి వంద, నీదానికి సున్నా అని బోర్డు పెట్టా.
- **PUNCH_REPLY_B:** బోర్డు కాదు, మూడు టెస్టులు! {LIVE_STEP} పూర్తి చేసిన రౌండ్‌కే పాయింట్.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #78 — 400 percent crop reality

- **SETUP_DIALOGUE_A:** నాలుగు వందల శాతం జూమ్ చేస్తే నా {TOPIC} 4K అయిపోతుందా?
- **PUNCH_REPLY_B:** జూమ్ అంటే పెద్దగా కనిపించడం మాత్రమే! {LIVE_STEP} చేసి ఎక్స్‌పోర్ట్ కొలతలు చెక్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #79 — Interval bang

- **SETUP_DIALOGUE_A:** {TOPIC} అసలు స్టెప్ చెప్పకుండా ఇంటర్వెల్ వేస్తా.
- **PUNCH_REPLY_B:** ఇంటర్వెల్‌కు ముందు ఉపయోగం ఇవ్వు! {LIVE_STEP} పూర్తి అయ్యాక చిన్న ట్రాన్సిషన్.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #80 — Silent eyebrow

- **SETUP_DIALOGUE_A:** నేను {TOPIC}లో అన్నీ ఆటోమేటిక్ అని చెప్పాను, ఈ బటన్ ఏమిటి?
- **PUNCH_REPLY_B:** కనుబొమ్మలు పైకి లేపడం కాదు, బటన్ పని తెలుసుకో! {LIVE_STEP} చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #81 — Jargon receipt

- **SETUP_DIALOGUE_A:** నా {OLD_PAIN}కి మూడు కొత్త ఇంగ్లీష్ పదాలు పెట్టాను.
- **PUNCH_REPLY_B:** పదాలు మారాయి, పని మారలేదు! {SMART_TOOL}లో {LIVE_STEP}తో తేడా చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #82 — Hero entry correction

- **SETUP_DIALOGUE_A:** నా పేరు స్క్రీన్ అంతా పెట్టి {TOPIC}ను మూసేస్తా.
- **PUNCH_REPLY_B:** హీరో పేరు చిన్నగా, ప్రాజెక్ట్ పెద్దగా! {LIVE_STEP} వద్ద UI క్లియర్‌గా చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 40 ms: ui_whoosh (180 ms max, audio); B_END + 50 ms: ui_pop (110 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #83 — Confusion scoreboard

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. ఏది ఫాంట్, ఏది లేయర్ అన్నీ ఒకటే కదా?
- **PUNCH_REPLY_B:** రెండు వేరు, మార్కులు కూడా వేరు! {LIVE_STEP} చేసి ఒక్కో ఆప్షన్ చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #84 — Fast talk slow result

- **SETUP_DIALOGUE_A:** {TOPIC} గురించి చాలా స్పీడ్‌గా మాట్లాడితే టైమ్ ఆదా అవుతుంది.
- **PUNCH_REPLY_B:** మాటలు పరుగెత్తితే వ్యూయర్ వెనకపడతాడు! {LIVE_STEP}ను చదవగలిగే వేగంలో చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (100 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 240 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #85 — Costume versus skill

- **SETUP_DIALOGUE_A:** నా డిజైనర్ జాకెట్ రెడీ, {TOPIC} ప్రాజెక్ట్ ఇంకా లేదు.
- **PUNCH_REPLY_B:** జాకెట్‌కు కాదు, {LIVE_STEP}కు స్కోరు! పని చేసి చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #86 — Wrong celebration

- **SETUP_DIALOGUE_A:** నా {TOPIC} సేవ్ కాకముందే సెలబ్రేషన్ సౌండ్ వేయనా?
- **PUNCH_REPLY_B:** ముందు సేవ్ అయిందో లేదో చూడు! {LIVE_STEP} తర్వాత చిన్న విజయ సౌండ్.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #87 — Counter question

- **SETUP_DIALOGUE_A:** ఈ {TOPIC} ఎందుకు సింపుల్‌గా ఉంది? ఇంకా ఐదు రంగులు పెట్టొచ్చుగా?
- **PUNCH_REPLY_B:** ఎక్కువ రంగులు కాదు, సరైన కాంట్రాస్ట్ ముఖ్యం! {LIVE_STEP} చేసి చదవగలిగేలా ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #88 — Interval resolution

- **SETUP_DIALOGUE_A:** ఇప్పుడు {TOPIC}లో సమస్య వచ్చింది. ఇక్కడే వీడియో ఆపేద్దామా?
- **PUNCH_REPLY_B:** సమస్యతో ఆపొద్దు! {LIVE_STEP}తో పరిష్కారం కూడా అదే వీడియోలో చూపుదాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 7 — Absurd-to-useful logic

### #89 — Red Sundays

- **SETUP_DIALOGUE_A:** ఆదివారం ఎరుపుగా ఉంటే {TOPIC}లో ఫోన్ కూడా వేడెక్కుతుందా?
- **PUNCH_REPLY_B:** రంగు ఒక గుర్తు మాత్రమే! {LIVE_STEP} చేసి తేదీ రంగు ఎలా మార్చాలో చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #90 — 2027 upside down

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. 2027ని తిప్పితే 7202 అవుతుంది, అదే కొత్త సంవత్సరం అంటావా?
- **PUNCH_REPLY_B:** సంఖ్యను తిప్పడం తేదీ మార్చడం కాదు! {LIVE_STEP}లో సరైన 2027 అమరిక చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #91 — ZIP clothing pun

- **SETUP_DIALOGUE_A:** ZIP అంటే నా బ్యాగ్ జిప్ లాగితే {TOPIC} బయటకు వస్తుందా?
- **PUNCH_REPLY_B:** బ్యాగ్ కాదు, ఫైల్ ఆర్కైవ్! {LIVE_STEP}తో లోపలి ప్రాజెక్ట్ తెరువు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #92 — Festival poll joke

- **SETUP_DIALOGUE_A:** సంక్రాంతికి నా చికెన్ ఫొటో పెట్టేస్తే {TOPIC} పండుగ క్యాలెండర్ అవుతుందా?
- **PUNCH_REPLY_B:** ఫొటో నీ ఎంపిక, పండుగ తేదీ మాత్రం నిజమైనది కావాలి! {LIVE_STEP} చేసి తేదీలు మార్చకుండా ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #93 — Phone weight

- **SETUP_DIALOGUE_A:** ఫోన్‌లో {TOPIC} ఫైల్స్ పెరిగితే ఫోన్ బరువు పెరుగుతుందా?
- **PUNCH_REPLY_B:** బరువు కాదు, స్టోరేజ్ ఉపయోగం మారుతుంది! {LIVE_STEP}తో ఫైల్ సైజు చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #94 — Invisible ink

- **SETUP_DIALOGUE_A:** {TOPIC}లో తెల్ల బ్యాక్‌గ్రౌండ్‌పై తెల్ల టెక్స్ట్ పెడితే ప్రీమియం సీక్రెటా?
- **PUNCH_REPLY_B:** సీక్రెట్ కాదు, కనిపించని అక్షరాలు! {LIVE_STEP} చేసి కాంట్రాస్ట్ సరిచేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #95 — Calendar day order

- **SETUP_DIALOGUE_A:** నాకు సోమవారం నచ్చదు; {TOPIC}లో ఆ రోజునే తీసేద్దామా?
- **PUNCH_REPLY_B:** రోజులు నీ ఇష్టానికి మారవు! {LIVE_STEP}లో క్యాలెండర్ క్రమాన్ని అలాగే ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #96 — Zoom equals font

- **SETUP_DIALOGUE_A:** ఫోన్ పించ్ జూమ్ చేస్తే {TOPIC}లో ఫాంట్ సైజు కూడా మారిందా?
- **PUNCH_REPLY_B:** చూడటానికి పెద్దగా అయింది, లేయర్ సైజు కాదు! {LIVE_STEP}లో టెక్స్ట్ సైజు చెక్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #97 — Copy paste miracle

- **SETUP_DIALOGUE_A:** కాపీ బటన్ రెండుసార్లు నొక్కితే {TOPIC} క్వాలిటీ డబుల్ అవుతుందా?
- **PUNCH_REPLY_B:** కాపీలు డబుల్, క్వాలిటీ కాదు! {LIVE_STEP}తో ఎక్స్‌పోర్ట్ రిజల్యూషన్ చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #98 — Battery calendar

- **SETUP_DIALOGUE_A:** నా ఫోన్ బ్యాటరీ యాభై శాతం, {TOPIC} కూడా సగమేనా?
- **PUNCH_REPLY_B:** బ్యాటరీ వేరు, ప్రాజెక్ట్ వేరు! {LIVE_STEP} పూర్తి చేసి సేవ్ చేసుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #99 — Invisible font

- **SETUP_DIALOGUE_A:** {TOPIC}లో కనిపించని ఫాంట్ పెట్టి మినిమల్ స్టైల్ అన్నా?
- **PUNCH_REPLY_B:** మినిమల్ అంటే తగ్గించడం, మాయం చేయడం కాదు! {LIVE_STEP}తో క్లియర్ టైపోగ్రఫీ చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #100 — Page height trick

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. A4 పేపర్‌ను లాగితే 15×20 క్యాలెండర్ అయిపోతుందా?
- **PUNCH_REPLY_B:** సాగదీస్తే నిష్పత్తి తప్పుతుంది! {LIVE_STEP}లో ఫిట్, మార్జిన్ చెక్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 30 ms: snap_zoom (240 ms max, visual); B_END + 80 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #101 — File extension swap

- **SETUP_DIALOGUE_A:** JPG పేరుకు PLP అని చివర చేరిస్తే {TOPIC} ఎడిటబుల్ అయిపోతుందా?
- **PUNCH_REPLY_B:** పేరు మార్చితే లోపలి లేయర్లు రావు! {LIVE_STEP}తో అసలు ప్రాజెక్ట్ తెరువు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #102 — Date color logic

- **SETUP_DIALOGUE_A:** {TOPIC}లో ప్రతి తేదీని ఎరుపు చేస్తే ప్రతిరోజూ సెలవేనా?
- **PUNCH_REPLY_B:** రంగుతో సెలవు రాదు! {LIVE_STEP} చేసి ప్రత్యేక రోజులకు మాత్రమే సరైన హైలైట్ ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #103 — Undo math

- **SETUP_DIALOGUE_A:** Undo మూడు సార్లు నొక్కితే {TOPIC} భవిష్యత్తులోకి వెళ్తుందా?
- **PUNCH_REPLY_B:** వెనక్కి జరిగిన మార్పులే తిరుగుతాయి! {LIVE_STEP} చేసి సరైన దశ దగ్గర ఆపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #104 — Photo replaces facts

- **SETUP_DIALOGUE_A:** {TOPIC}లో మంచి ఫొటో పెట్టితే తప్పు తేదీలు కనిపించవా?
- **PUNCH_REPLY_B:** అందమైన ఫొటో తప్పు తేదీని సరిచేయదు! {LIVE_STEP}తో డేటాను ముందుగా చెక్ చేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Zephyr (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 8 — Interactive retention / proof / payoffs

### #105 — Result flash

- **SETUP_DIALOGUE_A:** మూడు సెకన్లలో {TOPIC} మొత్తం ఎలా చెప్తాం?
- **PUNCH_REPLY_B:** మొత్తం చెప్పం, అసలు రిజల్ట్ చూపిస్తాం! తర్వాత {LIVE_STEP}తో ఎలా చేశామో నేర్పుతాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #106 — Transparent password help

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. పాస్‌వర్డ్ కోసం ప్రేక్షకులను మూడు చోట్ల వెతికిస్తే బాగుంటుందా?
- **PUNCH_REPLY_B:** వాళ్ల సమయం విలువైనది! అవసరమైతే {CTA} దగ్గర స్పష్టంగా ఇచ్చి {LIVE_STEP} నేర్పుదాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #107 — 60 second timer race

- **SETUP_DIALOGUE_A:** {TOPIC}ను సరిగ్గా ఒక నిమిషంలో చేస్తానని హామీ ఇస్తా!
- **PUNCH_REPLY_B:** టైమర్ నిజంగా నడపుదాం; ఎంత పట్టిందో అంతే చూపుదాం. {LIVE_STEP} మొదలు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (100 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 240 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #108 — Which team poll

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. Team A గెలవాలా, Team B గెలవాలా? ముందే నిర్ణయించనా?
- **PUNCH_REPLY_B:** వ్యూయర్స్ నిర్ణయించాలి! {LIVE_STEP} తర్వాత నిజమైన ఫలితాలు పోల్చుదాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** CURIOUS
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Leda (FEMALE_INTERFERENCE/CURIOUS); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #109 — Print size reveal

- **SETUP_DIALOGUE_A:** {TOPIC}ను ఏ సైజుకైనా అలాగే ప్రింట్ చేయొచ్చా?
- **PUNCH_REPLY_B:** సైజు, నిష్పత్తి, రిజల్యూషన్ చూడు! {LIVE_STEP} చేసి పేపర్ ఫిట్ చూపిస్తా.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #110 — Five font switch

- **SETUP_DIALOGUE_A:** ఐదు ఫాంట్లు ఒక సెకనులో మారితే {TOPIC} పర్ఫెక్ట్ కదా?
- **PUNCH_REPLY_B:** ప్రివ్యూ త్వరగా చూడొచ్చు, చదవగలిగేదే ఎంచుకో! {LIVE_STEP}లో అసలు ఫాంట్ చెక్ చేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #111 — Cheat sheet

- **SETUP_DIALOGUE_A:** అన్ని {TOPIC} స్టెప్స్ గుర్తుపెట్టుకోవడం కష్టంగా ఉంది.
- **PUNCH_REPLY_B:** ఒక క్లియర్ చీట్‌షీట్ చూపిస్తా! {LIVE_STEP}తో మొదలుపెట్టి సేవ్ చేసుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #112 — ASMR reset

- **SETUP_DIALOGUE_A:** ప్రతి క్లిక్‌కు పెద్ద సౌండ్ వేస్తే {TOPIC} ఎంగేజింగ్ అవుతుందా?
- **PUNCH_REPLY_B:** పెద్ద శబ్దం కాదు, సరైన క్లిక్ టైమింగ్! {LIVE_STEP} వద్ద చిన్న UI పాప్ చాలు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #113 — Before-after honest

- **SETUP_DIALOGUE_A:** నా పాత {TOPIC}ను కావాలనే బ్లర్ చేసి కొత్తదాన్ని చూపించనా?
- **PUNCH_REPLY_B:** రెండింటికీ ఒకే జూమ్, ఒకే షార్ప్‌నెస్! {LIVE_STEP}తో నిజమైన తేడా చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_whoosh (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #114 — Checkpoint recap

- **SETUP_DIALOGUE_A:** {TOPIC}లో పదిహేను స్టెప్స్ అయిపోయాయి, ఎవరికైనా గుర్తుందా?
- **PUNCH_REPLY_B:** మూడు ముఖ్యమైన పనులు రీక్యాప్ చేద్దాం! {LIVE_STEP} చివరిసారి చూపించి ముందుకు వెళ్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #115 — Error recovery

- **SETUP_DIALOGUE_A:** {SMART_TOOL}లో ఫైల్ ఓపెన్ కాకపోతే వీడియో నుంచి తీసేద్దామా?
- **PUNCH_REPLY_B:** ఆ సమస్యే ఉపయోగకరమైన పాఠం! {LIVE_STEP} ప్రయత్నించి పనిచేయకపోతే నిజంగా చెప్పు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** SAD_HEARTBROKEN
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Enceladus (SAD_HEARTBROKEN); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[sigh] [frustrated]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #116 — Show free link early

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. {CTA} ఎక్కడ ఉందో చివరి వరకు చెప్పకుండా ఉంచనా?
- **PUNCH_REPLY_B:** అవసరమైన లింక్ ముందే ఇవ్వు! తర్వాత {LIVE_STEP} నేర్చుకోవాలనుకునేవాళ్లు చూస్తారు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #117 — One tap challenge

- **SETUP_DIALOGUE_A:** {TOPIC}లో ఒకే ట్యాప్‌లో అన్నీ అయిపోతాయని చెప్పనా?
- **PUNCH_REPLY_B:** ఏది ఒక్క ట్యాప్‌లో అవుతుందో అదే చూపు! {LIVE_STEP} మొత్తం స్టెప్స్ దాచొద్దు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #118 — Real result score

- **SETUP_DIALOGUE_A:** {TOPIC}కు నచ్చిన స్కోరు మనమే పెట్టుకుందామా?
- **PUNCH_REPLY_B:** నిజమైన మూడు ప్రమాణాలు వాడదాం: చదవగలగడం, ఎడిట్ అవ్వడం, సేవ్ అవ్వడం. {LIVE_STEP}తో చెక్.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #119 — Viewer pause point

- **SETUP_DIALOGUE_A:** {TOPIC} స్టెప్ చూపుతూ వేగంగా కట్ చేస్తే వాళ్లు మళ్లీ చూస్తారేమో?
- **PUNCH_REPLY_B:** మళ్లీ చూడమని ఇబ్బంది పెట్టకు! {LIVE_STEP} దగ్గర ఆపి చదవగలిగేలా ఉంచు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #120 — Final reveal callback

- **SETUP_DIALOGUE_A:** మొదట చేసిన సవాల్ {TOPIC}లో ఏమైంది అనేది మర్చిపోయాను.
- **PUNCH_REPLY_B:** అదే ఇప్పుడు తేల్చేద్దాం! {LIVE_STEP} రిజల్ట్‌తో స్కోరు చూపి {CTA} చెప్పుదాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

## Category 9 — New stage-banter-inspired original patterns

### #121 — Iron Gate Fake-Link Trap

- **SETUP_DIALOGUE_A:** {TOPIC} లింక్ నొక్కితే ఇంకో పేజీ, అక్కడ ఇంకో గేట్! ఇదంతా దాటాలా?
- **PUNCH_REPLY_B:** గేట్ల రేస్ కాదు ఇది! {CTA} దగ్గర సరైన లింక్ చూపించి {LIVE_STEP} నేరుగా మొదలుపెడదాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #122 — Melt the Stone Challenge

- **SETUP_DIALOGUE_A:** నా పాత {TOPIC} రాతిలా ఫిక్స్ అయిపోయింది. మాటలతో మారుతుందా?
- **PUNCH_REPLY_B:** రాయిని మార్చే మ్యాజిక్ లేదు; ఎడిటబుల్ లేయర్ ఉంటే చాలు! {LIVE_STEP} చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: cartoon_boing (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #123 — Crying laughing bill

- **SETUP_DIALOGUE_A:** {OLD_PAIN}కి ఐదు వేల బిల్లు వస్తే నవ్వాలో ఏడవాలో తెలియట్లేదు.
- **PUNCH_REPLY_B:** ఆ బిల్లు చూసి ఎమోజీ కూడా కన్ఫ్యూజ్ అయింది! ఖర్చు ఊహించకుండా {SMART_TOOL}లో {LIVE_STEP} ప్రయత్నిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** SAD_HEARTBROKEN
- **EMOTION_TAG_B:** COMEDIC_PLAYFUL
- **VOICE_ASSIGNMENT:** A=Enceladus (SAD_HEARTBROKEN); B=Puck (COMEDIC_PLAYFUL); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic. B: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. Cues (optional, one per line): A=[sigh] [frustrated]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #124 — Letter-logic formula

- **SETUP_DIALOGUE_A:** AiTechAppలో A, 4Kలో K కలిపితే {TOPIC} సక్సెస్ అవుతుందా?
- **PUNCH_REPLY_B:** అక్షరాల లెక్క సరదా; సక్సెస్‌కు పని కావాలి! {LIVE_STEP} చేసి రిజల్ట్ నిర్ధారించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #125 — Rapid opposite quiz

- **SETUP_DIALOGUE_A:** కష్టానికి ఆపోజిట్ ఏంటి? {TOPIC}కు జవాబు చెప్పు!
- **PUNCH_REPLY_B:** కష్టానికి జవాబు సరైన పద్ధతి! {SMART_TOOL}లో {LIVE_STEP} చేసి సులువు అవుతుందో చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #126 — 30-second edit challenge

- **SETUP_DIALOGUE_A:** ఒక్క ఛాన్స్ ఇస్తే ముప్పై సెకన్లలో {TOPIC} మొత్తం మారుస్తా!
- **PUNCH_REPLY_B:** మొత్తం కాదు, ఒక చిన్న మార్పుతో మొదలు! {LIVE_STEP} నిజమైన టైమర్‌తో కొలుద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (100 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 240 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #127 — 2GB RAM performance check

- **SETUP_DIALOGUE_A:** రెండు జీబీ ర్యామ్ ఫోన్‌లో {TOPIC} ఖచ్చితంగా నడుస్తుందని చెప్పనా?
- **PUNCH_REPLY_B:** టెస్ట్ చేయక హామీ ఇవ్వకు! అదే డివైస్‌లో {LIVE_STEP} ప్రయత్నించి పని చేస్తేనే చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: wrong_buzzer (140 ms max, audio); B_END + 80 ms: ui_pop (140 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #128 — Hindolam versus Andolam

- **SETUP_DIALOGUE_A:** నా {OLD_PAIN}లో టెక్స్ట్ కదలట్లేదు; రాగం పాడితే మారుతుందా?
- **PUNCH_REPLY_B:** రాగం ఆనందం ఇస్తుంది, లేయర్ ఎడిటింగ్ పని చేస్తుంది! {SMART_TOOL}లో {LIVE_STEP} చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #129 — Balloon and layer reveal

- **SETUP_DIALOGUE_A:** {TOPIC}లో పంచ్ పేలాలి అంటే స్క్రీన్ మొత్తం ఎఫెక్ట్స్ పెట్టనా?
- **PUNCH_REPLY_B:** ఒక UI పాప్ చాలు! {LIVE_STEP}లో లేయర్ తెరుచుకునే క్షణాన్నే హైలైట్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** CURIOUS
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Leda (FEMALE_INTERFERENCE/CURIOUS); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #130 — Skipped password reminder

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో ఒక సందేహం. పాస్‌వర్డ్ స్టెప్ దాటేసి మళ్లీ కామెంట్‌లో అడిగితే ఏం చెయ్యాలి?
- **PUNCH_REPLY_B:** నవ్వుతూ దారి చూపుదాం! {CTA} దగ్గర వివరాలు చదివి {LIVE_STEP} మళ్లీ ప్రయత్నించండి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (170 ms max, audio); B_END + 70 ms: ui_whoosh (160 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #131 — Year change wakeup

- **SETUP_DIALOGUE_A:** సంక్రాంతి, ఉగాది, కొత్త సంవత్సరం వచ్చాయి; నా {TOPIC} పాతదే ఉంది.
- **PUNCH_REPLY_B:** సంవత్సరం మారింది, ఫైల్ కూడా సరిచూడు! {LIVE_STEP}తో సరైన కొత్త వెర్షన్ రెడీ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #132 — Over-immersed method acting

- **SETUP_DIALOGUE_A:** {TOPIC} డిజైనర్ పాత్రలో ఇంత ఇన్వాల్వ్ అయ్యా, ఎడిటింగ్ మర్చిపోయా.
- **PUNCH_REPLY_B:** క్యారెక్టర్‌కు కట్, అసలు స్క్రీన్‌కు యాక్షన్! {LIVE_STEP} చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** SAD_HEARTBROKEN
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Enceladus (SAD_HEARTBROKEN); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[sigh]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #133 — Writing bills forever

- **SETUP_DIALOGUE_A:** {OLD_PAIN} కోసం ప్రతిసారి బిల్లు రాసుకుంటూనే ఉండాలా?
- **PUNCH_REPLY_B:** అవసరమైనప్పుడు సేవ తీసుకో, నేర్చుకోగల పని నేర్చుకో! {LIVE_STEP}తో మొదటి కస్టమ్ కాపీ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** SAD_HEARTBROKEN
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Enceladus (SAD_HEARTBROKEN); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[sigh] [frustrated]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #134 — Glasses and link

- **SETUP_DIALOGUE_A:** నా కళ్ళద్దాలు పెట్టుకున్నా {TOPIC} లింక్ కనిపించట్లేదు!
- **PUNCH_REPLY_B:** లింక్ దాచే ఆట లేదు! {CTA} స్పష్టంగా చూపించి {LIVE_STEP} మొదలుపెడదాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #135 — Empty host seat

- **SETUP_DIALOGUE_A:** ఈ {TOPIC} నేర్పించే సీటు ఖాళీగా ఉంది, ఎవరొస్తారు?
- **PUNCH_REPLY_B:** ఆ సీటులోకి ఉపయోగకరమైన ట్యుటోరియల్ వస్తుంది! {SMART_TOOL}లో {LIVE_STEP} చూపిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #136 — Mobile workflow catchphrase

- **SETUP_DIALOGUE_A:** {TOPIC} కోసం ఫోన్ చాలని ఎలా తెలుస్తుంది?
- **PUNCH_REPLY_B:** ఈ పనికి మొబైల్ సరిపోతుందో లైవ్‌లో చూద్దాం! {LIVE_STEP} ఫోన్‌లో పూర్తి చేసి ఫలితం చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #137 — Big studio versus mobile

- **SETUP_DIALOGUE_A:** వాళ్ల దగ్గర పెద్ద స్టూడియో ఉంది. నాకు {TOPIC} చేయడానికి అవకాశం లేదా?
- **PUNCH_REPLY_B:** పరికరం కన్నా పని ముఖ్యం! {SMART_TOOL}లో {LIVE_STEP} చేసి నీకు సాధ్యమైనది చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** CHALLENGING_RIVALRY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Fenrir (CHALLENGING_RIVALRY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #138 — Part two handoff

- **SETUP_DIALOGUE_A:** {TOPIC}లో మొదటి భాగం చూసా, మిగతా భాగాలు ఎక్కడ?
- **PUNCH_REPLY_B:** లభ్యమైన అన్ని భాగాలు లిస్ట్‌లో చూపిస్తా. {CTA} నుంచి సరైన ప్యాక్ తీసుకుని {LIVE_STEP} కొనసాగించు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 70 ms: ui_pop (100 ms max, audio); B_END + 80 ms: ui_whoosh (180 ms max, audio); B_END + 300 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #139 — Free gift suspicion

- **SETUP_DIALOGUE_A:** ఈ {TOPIC} ఫ్రీ అంటే చివర్లో డబ్బులు అడుగుతారా?
- **PUNCH_REPLY_B:** లభ్యత, ధర, షరతులు ముందే చెప్తాం! {CTA} చెక్ చేసి {LIVE_STEP} చూడు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (130 ms max, audio); B_END + 40 ms: pen_scribble (220 ms max, audio); B_END + 280 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** EMPATHY_SUPPORT
- **GENDER_B:** F
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Callirrhoe (EMPATHY_SUPPORT/F); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: warm, caring and reassuring, gentle but confident, leaning in to listen, a promise to help in the voice. Cues (optional, one per line): A=[laughs]; B=[sigh].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #140 — Instant side switch

- **SETUP_DIALOGUE_A:** నా పాత పద్ధతే బెస్ట్ అనుకున్నా, {TOPIC} రిజల్ట్ చూసాక అభిప్రాయం మారింది!
- **PUNCH_REPLY_B:** అది ఓటమి కాదు, కొత్తది నేర్చుకోవడం! {LIVE_STEP} చేసి నీకు సరిపోయేది ఎంచుకో.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: ui_whoosh (180 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #141 — Viewer real star

- **SETUP_DIALOGUE_A:** ఈ {TOPIC}లో అసలు స్టార్ ఎవరు? నా పేరే పెద్దగా పెట్టనా?
- **PUNCH_REPLY_B:** చేసి నేర్చుకునే వ్యూయరే స్టార్! {LIVE_STEP} ట్రై చేసి వారి రిజల్ట్ పంచుకోవచ్చు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** CURIOUS
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Leda (FEMALE_INTERFERENCE/CURIOUS); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder. Cues (optional, one per line): A=[laughs]; B=[excited].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #142 — Dappu named guitar studio

- **SETUP_DIALOGUE_A:** నా ఫోన్‌కు మొబైల్ స్టూడియో అని పేరు పెడితే {TOPIC} 4K అయిపోతుందా?
- **PUNCH_REPLY_B:** పేరుతో కాదు, ఎక్స్‌పోర్ట్ సెట్టింగుతో! {LIVE_STEP}లో నిజమైన కొలతలు చెక్ చెయ్యి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 80 ms: snap_zoom (160 ms max, visual); B_END + 50 ms: rimshot (180 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #143 — Chameleon color switch

- **SETUP_DIALOGUE_A:** ఊసరవెల్లిలా {TOPIC}లో రంగు మార్చాలంటే అన్ని లేయర్లు కదలాలా?
- **PUNCH_REPLY_B:** అవసరం లేదు, సరైన లేయర్ ఎంచుకో! {LIVE_STEP} చేసి రంగు మార్పు మాత్రమే చూపు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 40 ms: ui_whoosh (180 ms max, audio); B_END + 50 ms: ui_pop (110 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #144 — Stop acting show proof

- **SETUP_DIALOGUE_A:** {TOPIC} పనిచేస్తుందని గట్టిగా యాక్టింగ్ చేస్తా, ఓపెన్ చేసి చూపించనక్కర్లేదా?
- **PUNCH_REPLY_B:** మాటలు చాలూ, అసలు స్క్రీన్ చూద్దాం! {LIVE_STEP} పూర్తయ్యే వరకు కట్ చేయొద్దు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: vinyl_record_scratch (140 ms max, audio); B_START + 0 ms: snap_zoom (180 ms max, visual); B_END + 60 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #145 — Black and white royal contrast

- **SETUP_DIALOGUE_A:** B&W {TOPIC} పాత స్టైల్ అని కలర్ నింపేద్దామా?
- **PUNCH_REPLY_B:** నలుపు తెలుపులో కూడా చక్కని కాంట్రాస్ట్ ఉంటుంది! {LIVE_STEP} తర్వాత ప్రింట్ ప్రివ్యూ పోల్చు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_whoosh (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #146 — No fake clickbait

- **SETUP_DIALOGUE_A:** {TOPIC}ని అద్భుతం అంటూ టైటిల్ పెట్టి లోపల ఫైల్ చూపించకపోతే?
- **PUNCH_REPLY_B:** టైటిల్ వాగ్దానం ముందే నెరవేర్చాలి! {LIVE_STEP} అసలు స్క్రీన్‌లో చూపి {CTA} ఇవ్వు.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: wrong_buzzer (180 ms max, audio); B_END + 70 ms: ui_pop (120 ms max, audio); B_END + 250 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** STRICT
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Kore (FEMALE_INTERFERENCE/STRICT); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit. Cues (optional, one per line): A=[laughs]; B=[short pause].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #147 — First-of-month ready check

- **SETUP_DIALOGUE_A:** ఒకటో తేదీ వచ్చాక {TOPIC} రెడీ చేద్దామా?
- **PUNCH_REPLY_B:** ముందే రెడీ అయితే సులువు! {LIVE_STEP} చేసి తేదీలు, సేవ్ రెండూ చెక్ చేయి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (100 ms max, audio); B_END + 60 ms: ui_pop (100 ms max, audio); B_END + 240 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #148 — Comments beyond views

- **SETUP_DIALOGUE_A:** {TOPIC}కు వ్యూస్ వస్తే చాలు, కామెంట్స్ అవసరం లేదా?
- **PUNCH_REPLY_B:** ఏ దశలో సమస్య వచ్చిందో కామెంట్స్ చెప్తాయి! {LIVE_STEP} చూసి డౌట్ ఉంటే అడగండి.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** FEMALE_INTERFERENCE
- **PERSONA_B:** WITTY
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Aoede (FEMALE_INTERFERENCE/WITTY); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel. Cues (optional, one per line): A=[laughs]; B=[laughs].
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #149 — No boring intro

- **SETUP_DIALOGUE_A:** {TOPIC} చూపించే ముందు రెండు నిమిషాలు నా పరిచయం చెప్తా.
- **PUNCH_REPLY_B:** ముందే రిజల్ట్, చిన్న పంచ్, వెంటనే {LIVE_STEP}! పరిచయం పనిలోనే వస్తుంది.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 0 ms: snap_zoom (160 ms max, visual); B_END + 60 ms: rimshot (160 ms max, audio); B_END + 260 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.

### #150 — Full-meals finale

- **SETUP_DIALOGUE_A:** ఒక్క చిన్న స్టెప్‌తో {TOPIC} వీడియో అయిపోయిందా?
- **PUNCH_REPLY_B:** అసలు పని, తప్పు సొల్యూషన్, సేవ్ అన్నీ చూపించాం! {LIVE_STEP} రిజల్ట్ రీక్యాప్ చేసి {CTA} అందిద్దాం.
- **SFX_AND_CUT_CUE:** B starts A_END + 280 ms; A_END + 50 ms: ui_pop (90 ms max, audio); B_END + 80 ms: reaction_cut (700 ms max, visual). Audio requires verified manifest.
- **SIDE_FLIP_MODE:** A_NAIVE_VS_B_PRO ↔ A_OVERCONFIDENT_VS_B_DEADPAN; role-swap B_NAIVE_VS_A_PRO / B_OVERCONFIDENT_VS_A_DEADPAN; left↔right and pan ±0.12 independently.
- **EMOTION_TAG_A:** COMEDIC_PLAYFUL
- **EMOTION_TAG_B:** REGULAR_ANCHOR
- **VOICE_ASSIGNMENT:** A=Puck (COMEDIC_PLAYFUL); B=Charon (REGULAR_ANCHOR); Anchor=Charon (REGULAR_ANCHOR, locked).
- **STYLE_INSTRUCTIONS:** A: upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word. B: calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names. Cues (optional, one per line): A=[laughs]; B=none.
- **TOPIC_ADAPTER:** {TOPIC}, {OLD_PAIN}, {SMART_TOOL}, {LIVE_STEP}, {CTA}; substitute used slots only; aliases supported.


## Script v1.6.0: no gaps, Madam in the opening only, whole-body plates, effects (owner's directive, 16 Dec 2026; CLAUDE.md section 17)

- Gaps after a spoken line are 80-120 ms (L-cut -80 ms); no scene hold after a demo; no fast cuts (a match-cut is a soft >= 0.6 s dissolve).
- Madam (`F`, Kore) speaks only in the opening: exactly three turns, three scolds (insult / snap / aggressive), never about dates;
  `episode.py check` refuses an F turn after the hook and any `DATE_WORDS`. Tutorial counters are Chitti's (B, Achird).
- Characters are whole-body plates (`make-plates.py`): body language and camera push-in, no drawn mouths, no lip-sync claim.
- Scene data: `stage.floor 'shop'`, `scold`, `effects`, `toggles`, `match_cut`, `broll` kinds `order_chat receipt exploded_layers workflow
  chart_compare zoom_split price_vs_free`.
- A 15 s proof goes to the owner before any full render.

## Script v1.7.0: zero sway, walk-in and shoulder comfort, waist-up camera, real PixelLab frame, Openverse CC0 Foley (owner's directive, 16 Dec 2026; CLAUDE.md section 18)

- Characters never rotate (scale + translate + a weight shift); the camera is scale + translate (wide / two-shot / close, 3-5 % push-in).
- `stage.walk 'A'` (walk forward from the counter), `stage.enter 'B'` + `stage.comfort 'B'` (Chitti steps in at a 196 px gap, palm on A's shoulder),
  `stage.spotlight` through `effects`; all pure helpers are in `AutoStageDirector.ts` and tested.
- Print-shop labels: `URGENT ORDER`, `1-DAY DEADLINE`, `PROOFING`, `READY`; ORDER BOARD lists real print-shop jobs; no debug text, no "illustrative" strip.
- Phone editor view = the owner's real PixelLab chrome (private, staged by `make-pixellab-frames.py`) around the real calendar page.
- Foley: Openverse CC0 only (`stage-openverse-foley.py`, `foley-sources.json`, provenance in `sfx-manifest.json`); never synthetic beeps for cloth / paper /
  taps / receipt / whoosh / pop; say plainly that nobody has listened. `real-sfx` is local-only (no licence), Earshot is a meter only.
- Three proof windows (00:00, 00:15, 00:32); the full MP4 only after the owner approves.


## Script v1.8.0 notes (16 Dec 2026): framed cast, 450 ms breaths, mastering

- Characters are waist-up cut-outs inside studio cards (`video/engine/autodynamic/CastCard.tsx`, layout in `AutoStageDirector.cardRow`): Chitti has real multi-pose cuts,
  Madam / Samba / Editor A one clean pose each (the "07 Disagree / Hand Stop" and "D01 Dynamic Poses" sheets do not exist anywhere reachable). Still no rotation, no lip-sync.
- `stage.breath: true` on a scene = a 450 ms gap before its first line (`GAP_MS.breath`; S01B, S01F, S10D, S12A only); every other gap stays -80 / 80 / 120 ms, and the BGM swell fires in those four windows.
- Final audio: `MASTER=1` in `scripts/preview-rivalry.sh` runs `scripts/master-audio.sh` (-15 LUFS, -1.5 dBTP). `python3 -I scripts/build-sources.py` rewrites `engine/rivalry/sources.json` (licence audit, 0 problems required).
- The finished MP4 is never committed (likeness, private screenshots, unverified Mixkit licence): see `video/docs/HANDOFF_FINAL.md`.

## Video #1 v1.9.0 FINAL LOCK (17 Dec 2026): background-only cast, six sheets, fail-closed gates

CLAUDE.md section 20 is the rule set. Short form: characters are ambient background actors only (`AmbientActor.tsx`: no box / card / ring / shadow; speaker opacity 0.30 cap 0.32, silent
listeners 0.16 cap 0.18; below the foreground layer), the opening shows the six real 2027 Christian sheets (hero, strip, 3 x 2 fan), in-turn pauses >= 400 ms are cut to 300 ms
(`tighten_pauses.py`, tts-v5 -> tts-v6), and nothing is delivered unless `video/scripts/final-gates.py` prints PASS for all seven gates (it exits 1 otherwise). A line the
transcriber reads as English (`verify` marks `[EN: ...]`) is rewritten with a Telugu word and regenerated on the same model (C11-02 "జాబ్ సేఫ్" -> "ఉద్యోగం భద్రం").


## Video #1 v2.0.0 (18 Dec 2026): micro-polish and finale

CLAUDE.md section 21 is the rule set. Short form: a rasa **sting** can sound like a laugh (it is a Mixkit hit placed 0.15 s before a scene): remove it with `stage.no_sting`, not by timestamp;
situation scenes keep the next demo's phone on screen (`stage.preroll`) with word-locked `hints`, `zip_burst`, `date_warn`; the last 31.7 s is the 6-sheet end screen with three Telugu badges
(`finale` in the script, `EndScreen.tsx`); meme pills carry only the Telugu punchline; nine gates (`final-gates.py`) must all PASS before delivery.
