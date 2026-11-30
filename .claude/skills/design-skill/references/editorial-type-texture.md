# Editorial Type, Texture and Studio Backdrops (owner's references, 1 Dec 2026)

From the owner's 20 font-combination screenshots (`assets/channel-brand/Source_fonts_Combinations_images.zip`: editorial
"wedding text style" sheets on black, and a "5 Rich Fonts" stamp poster) and the earlier distressed white + gold
paint-stamp look. Use for video titles, hero words, thumbnails and promo cards that must look premium, not flat.

## 1. On-screen words = exact Telugu phonetics in English letters (Sketchware AI and app-promo videos)

Owner's rule (1-2 Dec 2026, replaces the 1 Dec "English meaning" rule): every spoken Telugu line appears on screen as its
**exact phonetic transliteration in English letters**, word by word on the voice's word times, keeping the owner's
spelling, case and punctuation (`Laptop ledu`, `PC ledu`, `Chethilo unnadi... okka phone mathrame`, `Kani
gurthupettuko...`, `kala peddadhaithe,`, `aayudham chinnadhaina chaalu!`). Never Telugu script, never an English
translation, no `text-transform`, no re-spelling. Product labels (API 37, D8 8.13, is.gd/SketchwareAI) stay as they are;
the sting reads "Jai Hind · Jai Bharat" (`jai-hind-ending.md`, variant E). Telugu font tutorials and festival posters
keep the channel's Telugu hero words (`channel-style-ai-tech-apps.md`) unless the owner says otherwise.

## 2. What the references do

- High-contrast **Didone / display serif caps** (Bodoni-like: ROMANTIC, ENGAGED, EMINENCE, MODERN) in white, large.
- A **flowing script** overlapping the serif in gold/yellow ("Couple", "Groom", "Love story"): the script crosses the
  serif's baseline or sits above it, about 50 to 70 % of its cap height.
- **Bold soft serif** words in gold (Blissful, Beautiful, Elegant) with tiny tracked caps under them.
- **Tracked micro caps** (letter-spacing 0.3 to 0.45 em) as a third level: dates, taglines.
- Red only as an accent (a heart, a strike-through, one word); never a second hero colour.
- The "5 Rich Fonts" poster: gold + white bold serif with a granular, distressed paint texture on textured paper.

## 3. Pairings (Google Fonts, OFL, all load in renders)

| Role | Font | Use |
|---|---|---|
| Hero display serif | **Playfair Display Black 900** (alt: Bodoni Moda 900, DM Serif Display, Abril Fatface) | 1 to 3 words, caps, 150 to 220 px at 1080p |
| Script accent | **Great Vibes** (alt: Allura, Pinyon Script, Parisienne) | lowercase, 100 to 150 px, overlapping or above the serif |
| Micro caps | **Montserrat ExtraBold 800**, tracking 0.42 em | 20 to 28 px, one line |
| Condensed alt | Bebas Neue / Oswald | numbers and stacked lists only |
Maximum three: display serif + script + micro sans. One script word per card.

## 4. Texture recipe (granular paint, white and gold)

- **White:** `background: url(speck.png) 0 0/900px 340px, linear-gradient(#FFFFFF,#F3EADB); -webkit-background-clip:text;
  color:transparent` + drop shadows `0 6px 0 rgba(70,35,10,.55)` and `0 16px 24px rgba(0,0,0,.55)`.
- **Gold:** the same speck layer over `linear-gradient(180deg,#FFF3C4,#FFD966 28%,#E8A92A 55%,#B97A12 78%,#7A4A06)`,
  drop shadows `0 6px 0 #4A2604` (extrusion) and `0 14px 22px rgba(0,0,0,.5)`.
- `speck.png`: transparent with ≈9 % dark-brown (`#3A1E0A`, alpha ≈ 0.85) speckles from blurred noise thresholded at
  the 91st percentile plus scattered single pixels (`tools/teaser/clip/`).
- Do **not** use `-webkit-mask-image` on text for Chromium frame renders: the text disappeared (1 Dec render test).
- Strike-through for "NO X" cards: a hand-drawn red (`#E53935`) stroke, 16 px, drawn on in 0.25 s.

## 5. Editorial studio backdrop (replaces plain flat obsidian)

Layer stack: warm charcoal base `#120D0B` → radial key light from upper left (`#4A3122` → `#2A1C15` → `#161010`) → a
soft orange glow behind the subject (`rgba(244,81,30,.22)`) → a 64 px graph grid at 7 % in `#E8C9A0`, faded at the
edges → a floor band from 820 px (light top edge, dark bottom) with a blurred contact shadow under the phone → drifting
gold dust (28 specks, 35 %) → film grain overlay (noise at 10 %, `mix-blend-mode: overlay`, moving each frame) → strong
vignette. A slow camera push of 3 to 4 % over the shot. Phones keep their real screen bright against it; the mascot
(`assets/channel-brand/images/me.png`) stands right of the text, never over the hero word.

## 6. Card formulas used in the teaser

- "NO LAPTOP" / "NO PC": white textured serif + red strike, stacked, left.
- "just one" (script, gold) over "PHONE" (gold serif) + micro caps "ZERO SETUP · ZERO COST · 100% FREE".
- "BIG DREAM" (gold serif) / "a small weapon" (white script) / "IS ENOUGH." (white serif) + mascot right.
- Timing from the voice's word times (`assets/channel-brand/audio/cuts/word_times_source.json`).

## 7. Hook sample v3 (owner, 2 Dec 2026): what every scene must have

- **Words:** one display word per phrase for the key noun (Playfair Display Black, ivory `#FFFBF4` → `#F2DFC6` with the
  speck texture, navy extrusion `#04121C`), the rest in Great Vibes calligraphy (amber `#FFE7A8` → `#FFC46B` → `#FF9A3C`,
  ≥ 120 px, at most two script words per line), negations like `ledu` in marker red (`#FFB49A` → `#FF5A3C`). Each word
  enters on its own spoken word (rise 34 px, blur 8 → 0, display words back-ease 0.84 → 1), floats ±4 px while it stays,
  and the card leaves together (up 50 px, blur, fade 0.16 s) just before the next phrase. Check numerically that every
  word is readable (opacity ≥ 0.9, blur < 1 px) for ≥ 0.35 s: lead the spoken beat by ≈ 0.06 s and shorten the entrance
  for words that sit near a card exit; never let a card's exit cover its last word.
- **Strike-through:** a vector hand (white cuff, navy sleeve) holding a marker draws a red 16 px stroke across the device
  icon and its word on the `ledu` beat; the marker tip is locked to the stroke head every frame (`getPointAtLength`);
  the hand arrives 0.2 s before and leaves after; marker squeak on the touch frame. (Reading: the device is struck, not
  the word `ledu`; flip if the owner asks.)
- **Colour-graded backdrop (look C "Cool Studio + Orange", `color-grading.md`):** navy-teal shadows `#0E2A3A` →
  `#081C28` → `#04101A`, teal glow upper left, orange key light behind the subject, soft-light grade layer (teal top,
  orange bottom), grain 7 %, vignette.
- **B-roll, never a dead frame:** Sketchware-style puzzle blocks (orange, blue, green, purple, gold, teal) drifting with
  depth blur, warm and teal bokeh, the owner's halftone wave cutout re-tinted teal, slow camera push and drift.
- **Transitions:** a warm-teal light leak sweeps across on every card change.
- **Phone:** the owner's iPhone mockup PNGs (`assets/channel-brand/images/mockups/`) with the real app screen
  perspective-warped onto the detected screen quad, mask grown 3 px, Dynamic Island restored; enters like Example 1 and
  lands on its spoken word; contact shadow.
- **SFX (in / stay / out):** soft tick per word (−18 dB), one in-hit per card (cinema hit, shimmer or Example slice), a
  quiet stay bed per card (−26 dB), one out-swish + transition whoosh per card change, marker squeaks, Example 1 landing
  on the phone, Example 3 flip on the mascot, hit + braam + cymbal on the payoff; everything ducked 6 dB under speech
  and checked: SFX ≥ 12 dB below the voice during speech (v3: −13.0 dB); master −14 LUFS.
- Sources: `tools/teaser/clip3/` (`clip.html`, `sfx3.py` + `lib.py`, `beats.json`, `rec.js`).
