# Editorial Type, Texture and Studio Backdrops (owner's references, 1 Dec 2026)

From the owner's 20 font-combination screenshots (third-party Instagram posts, kept only in the private sources repo: `video/references/owner-uploads/earlier-packs/Source_fonts_Combinations_images.zip` after `fetch-sources.sh`; editorial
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

## 7. Sketchware AI teaser look (owner, 2 Dec 2026, sample v4): signature style, not dark studio

The owner sent the signature-style references again (VISIBILITY shadow reveal, SHOW DON'T TELL beam, DON'T FOLLOW.
LEAD. origami birds, GROWTH arrow, Stand Out. paper boats) and asked to match them. This replaces the dark obsidian /
look-C backdrop of the earlier hook samples. Source of truth: `signature-style.md` (palette, layout patterns, §5 image
19 VISIBILITY) and `video-thumbnail-recipes.md` A/B; copy the look, never the other brands' logos or layouts.

- **Backdrop:** high-key cream (`#FFFFFF` → `#FBF7F1` → `#F0EAE2`), peach quarter-circle `#FDE9D6` and a slowly turning
  peach ring `#FFE3D0`, faint 48 px grid `#E6E8EA`, a white light-beam wedge drifting across, a floor band from 870 px
  (`#EFE8DF` → `#E6DED3`), multiply grain 5 %, warm vignette. Every object has a contact shadow on the floor.
- **Type (words stay the exact Telugu phonetics of §1):** key words in Anton (near-black `#1A1210`, or orange `#FF5A14`
  for the hero noun), support words in Montserrat ExtraBold black, connecting words in Allura script (orange, or black
  on an orange line), negations (`ledu`) in marker red `#C8102E`; the payoff word in Montserrat Black orange `#FF4A0F`,
  huge, like VISIBILITY.
- **Entrances that are seen:** Anton / Montserrat words split into letters that slide up out of a mask (hidden at 150 %,
  stagger ≤ 0.025 s, 0.22 s each, slight back-ease on hero words); script words wipe in left to right (0.2-0.36 s).
  Exits: letters slide up 190 % and fade (0.16 s, 0.004 s stagger) or the script wipes out to the right. A card starts
  only after the previous card's exit has finished. Readability check: every word ≥ 0.35 s fully revealed.
- **Real hand:** a photoreal hand holding a red marker (`assets/channel-brand/generated/hand.png`, ElevenLabs
  seedream-5.5, transparent), anchored at the marker-tip pixel (1, 1275 of the cropped PNG), locked to the stroke head
  every frame, tilting with the stroke, arriving 0.25 s before and leaving after, with a soft cast shadow (the same PNG
  blackened, blurred 14 px, 26 %, offset 30/42 px). The stroke is red ink with rough edges (turbulence displacement) and a
  lighter ink streak on top, crossing the white 3D object (laptop / desktop PC, generated) and its word.
- **Moving background:** a flock of low-poly origami birds (white facets `#FFFFFF`/`#F2EEE9`/`#DED7CF`, one orange leader
  `#FF5A14` family) flying across the top band with flapping wings, parallax sizes and soft wall shadows (DON'T FOLLOW.
  LEAD.).
- **Metaphor (VISIBILITY):** on "kala peddadhaithe," the phone's wall shadow grows and turns into a rocket; it stays
  behind "aayudham chinnadhaina chaalu!".
- **Sound:** real effects (ElevenLabs text-to-sound v3: marker on paper, whooshes, title slam) + the Example 1 landing +
  synthesized ticks / shimmer / braam / cymbal / paper flutter. Only the music is ducked under speech; one-shots are not.
  Marker window RMS ≈ voice − 4 dB, title slams within ±4 dB of the voice, ticks −7 to −16 dB; print the per-cue table
  (`tools/teaser/clip4/sfx4.py`). Master −14 LUFS.
- Sources: `tools/teaser/clip4/` (`clip.html`, `sfx4.py` + `lib.py`, `beats.json`, `rec.js`); generated assets in
  `assets/channel-brand/generated/`.
