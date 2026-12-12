# Conversion formulas (Step C of the prompts-chat-pro-converter workflow)

Built on 12 Dec 2026 from what held up in OUR assets (Rule F, the Clean High-CTR standard, `THEME-SPEC-AND-AUDIT.md`, `yt-script`, the video-style
rules) plus the few prompts.chat elements that passed the comparison (ids in `docs/prompts-chat-notes.md` section 3). Each formula is a template:
fill every `{slot}`, delete nothing. If a slot cannot be filled from the owner's words or from a real file, ask once (Rule O: never invent an app
screen, a number or a Telugu line). Telugu / Tanglish copy is always written by the owner.

Source tags: **[ours]** locked rule or measured asset, **[pc:name]** merged from prompts.chat (item named in the notes ledger).

## A. Thumbnail (raw topic -> prompt for the base, the type pass and the QA)

```
TOPIC: {topic}  YEAR: {year}  PART: {part}  PRODUCT: {real asset: sheet / phone screen from the owner's recording}      [ours]
ASSUMPTIONS: {one line per guess made}                                                                                [pc:box-cover]
MOMENT: {the one thing changing on screen, e.g. blank shop strip -> typed shop name}                                   [pc:box-cover]
  REJECTED: {alt 1} because ... ; {alt 2} because ...
LOCKED STYLE BLOCK (paste verbatim at the top of every image-model prompt): neutral white #F7F8FA -> #E9EBEF, key light       [ours, Rule F]
  upper-left, soft down-right shadow, no warm cast, no glow, no heavy outline, no 3D / bevel / metallic type
BASE (text-free, 1280 x 720): product in x 52-96 %, ONE hero object; left zone x 6-50 % empty; logos top-left (AiTechApp +      [ours]
  blue + green PixelLab, 92 px at x 77, y 26); falling PixelLab icons flat, translucent, vertical blur, BEHIND the product;
  nothing to read in x 86-100 % / y 84-100 %.   NEGATIVE: no text, no letters, no logos other than the three above.
TYPE (left-aligned at x = 6 %, stroke-free, at most THREE tiers):                                                              [ours]
  T1 {year} hero, cap height ~26 % of height, #111114
  T2 {Telugu topic line}, correct Unicode shaping and conjuncts
  T3 ONE #FFE600 rectangle, #000000 bold text, {benefit, <= 3 words}, owner words the Telugu
  optional sub-line 40 px #3A3A3A: {part / months}
CURIOSITY: {the question the picture leaves open}; if there is none, redo the MOMENT                                         [pc:channel-audit]
QA (reject on any failure): exactly one highlighted hook; zero text / product collisions; readable at 160 x 90; meaning        [ours + pc:box-cover]
  survives in greyscale; Telugu zoomed to 100 %; `video/thumbnails/bases/qa_part2.py <base> <result>`; then (ask first, 5 credits)
  `vidiq_score_thumbnail`; a Studio Test & Compare decides, never an argument.
```

## B. Short / Reel (raw topic -> motion plan inside the locked theme)

```
TOPIC: {topic}  LENGTH: 32-40 s  TARGET VIDEO: {long video id}  THEME: assets/reference-themes/shorts-permanent-theme/ (locked)   [ours, Rule Q]
CARRIER OBJECT: {one real sheet} -> {its phone edit} -> {fan of months} -> {print / end card}                              [pc:app-ad]
0.00 s   carrier fully in frame; headline = the owner's own Tanglish line {line}; key word in the #111114 pill by 1.2 s     [ours]
0.3-4 s  second hook beat: {badge stack / count}, one item per 0.5 s; first word by 0.5 s; hook done by 2 s                   [ours]
4-20 s   REAL recording only: {clip ids}; payoff frame = {before -> after}                                                    [ours, Rule O]
20-28 s  value proof: {fan / list with sparkle bullets}; hero line from the owner's words
last 5-6 s CTA end card + animated 👇 pointer; no redirect card longer than 2.5 s before it                                  [ours + audit B4]
CAPTIONS: owner's Tanglish only, phrases >= 3 words and >= 1.2 s on screen, never a lone word; nothing under the phone         [ours + audit B9]
SAFE: bottom 250 px clear; no key element in the YouTube action column (x 86-100 %, y 50-85 %); top-zone change = OWNER APPROVAL
SOUND: -14 LUFS, bed 11-14 dB under voice, <= 3 SFX per 10 s, no Jai Hind sting (Shorts / Reels only)                         [ours]
QA: `shorts-theme-check.py` PASS (needs cv2: use the venv python), contact sheets at 0 / 0.5 / 1 / 2 s, per-word contrast 7:1, mute test
```

## C. Video script (raw topic -> long-form beats)

```
TOPIC: {topic}  RUNTIME: {s}  WORDS: {runtime x the owner's measured words per minute, voice-profile.json}  ONE CTA GOAL: {one}   [ours: yt-script, hook-library]
BUDGET % (write it BEFORE the words): hook 4 | context 6 | showcase 10 | edit A 30 | edit B 25 | download / credit 10 | ending 10 | outro 5   [pc:video-essay]
HOOK (<= 20 words, <= 9 s): SEE {finished result on screen} / HEAR {a line that ends on an open question}; no greeting, no     [ours + pc:script-engine]
  "watch the full video"; 21 formulas from `yt-script`; score the ENGLISH line with `hookscore.py` (target >= 55); judge the Telugu
  line as a checklist plus review (the scorer reads English words only)
TURN (to 0:45): one sentence of what we do, then start; no comment / subscribe ask before the first payoff                    [ours: yt-script]
BEATS: each = [ON SCREEN: real footage id] + voice + a last line that BRIDGES to the next beat                                 [pc:script-engine]
RE-ENGAGE: one named pattern interrupt at ~45 %; password cards as Rule A writes them (never the password as text)             [ours + pc]
PAYOFF: say "this is the file / this is the result" over the frame that shows it; every number must be on screen or in a file
CLOSE: ONE ask, no like-gated reward; for long videos the Jai Hind sting is the last beat (design-skill rule 00)               [ours]
CHECKS: claims vs files (sizes, layer counts, ZIP contents); brand written "AiTechApp"; Tanglish captions by the owner (Rule O)
```

## D. Video edit, long form (raw topic -> edit plan; a plan is not a render, Rule N)

```
TOPIC: {topic}  CANVAS: 1920 x 1080 draft (Rule C: native 4K only for the final)                                               [ours]
PLAN TABLE, two columns, visual first then sound (M14), one row per MARKERS beat: | time | picture (real asset id) | sound cue (CUES) |
CARRIER: {the one object that carries the story across scenes}                                                                [pc:app-ad]
LOOK: Rule P motion-master + video-style skill: zero-notch bezel-less phone, PixelLab icon (never the Sketchware AI tile),
  one 56 px grid with one crosshair, owner colours (`#FF7900` -> `#FFC247`, turmeric `#E5A500` for PixelLab highlights), `color-gate.py`
CAPTIONS: the owner's Tanglish lines only, word-synced, 7:1 at every frame; never Telugu script, never an English translation
MIX: voice -16 / master -14 LUFS, bed -20 dB ducked, SFX at least 6 dB under the voice (`plp-audio.py --sfx-cap`), 0.3-0.5 s silence before big beats
B-ROLL: only real recordings; an AI-generated clip prompt uses the time-ranged scene format (0-1 s ..., named transitions, one style line with hex,     [pc:lightbulb]
  "no text, no logos") and a separate negative-prompt line
GATES before anything is shown: mute test, colour gate, defect gate (`styleguide.md`), contact sheet; heavy render only after the owner's one-line yes
```

## Using a formula

1. Copy the block, fill the slots from the owner's raw topic and from the files named in `SKILL.md` section 3.
2. Anything you cannot fill from a real file or the owner's words: write `ASK:` and stop at one question.
3. Anything that would change a locked value: write `NEEDS OWNER APPROVAL` next to it.
4. Log the result in `docs/prompts-chat-notes.md` section 7 (new `P-nnn` entry) and update the ledger / backlog in the same turn.
