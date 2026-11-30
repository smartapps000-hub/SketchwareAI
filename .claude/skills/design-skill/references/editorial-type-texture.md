# Editorial Type, Texture and Studio Backdrops (owner's references, 1 Dec 2026)

From the owner's 20 font-combination screenshots (`assets/channel-brand/Source_fonts_Combinations_images.zip`: editorial
"wedding text style" sheets on black, and a "5 Rich Fonts" stamp poster) and the earlier distressed white + gold
paint-stamp look. Use for video titles, hero words, thumbnails and promo cards that must look premium, not flat.

## 1. English-only on-screen text (Sketchware AI and app-promo videos)

Owner's rule (1 Dec 2026): in Sketchware AI videos and teasers **every on-screen title, hero word, chip, callout,
card and graphic is English**, even when the voiceover is Telugu. Telugu appears on screen only where it is naturally
inside a real phone recording. The mandatory ending keeps the Telugu *voice*; its text becomes "JAI HIND · JAI BHARAT"
(see `jai-hind-ending.md`, variant E). Telugu font tutorials and festival posters keep the channel's Telugu hero words
(`channel-style-ai-tech-apps.md`) unless the owner says otherwise.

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

## 7. Beat-matched English cards, Example motion and SFX (owner, 1 Dec 2026, sample v2)

- **One spoken phrase = one English card with the same meaning**, revealed word-group by word-group on the voice's
  word times, never a fragment that the voice has not said yet. Hook mapping: "ల్యాప్‌టాప్" → LAPTOP, "లేదు" → NO
  + marker strike; "పీసీ" → PC, "లేదు" → NO + strike; "చేతిలో ఉన్నది…" → "In your hand…"; "ఒక్క" → JUST ONE,
  "ఫోన్" → PHONE. (the phone lands here); "కానీ గుర్తుపెట్టుకో…" → "But remember…"; "కల" → "If your dream is",
  "పెద్ద…" → BIG,; "ఆయుధం చిన్నదైనా" → EVEN A SMALL WEAPON; "చాలు!" → IS ENOUGH!.
- **Phone entry (Example 1):** rise from below the frame while scaling 0.62 → 1.0 with a back-ease overshoot, 9° → 4°
  tilt, landing on its spoken word; contact shadow widens as it lands; floor reflection at 16 %.
- **Staged layers (Examples 2–4):** one element at a time, 0.1–0.3 s apart; script accent first, serif hero second;
  4-point sparkle stars twinkle in the corners; concentric rings (one dashed, slowly rotating) behind the subject.
- **Backdrop:** design-skill dark studio `#1B1F2A` → `#0B0F1A` → `#06080E`, orange key light behind the subject, soft
  light beam from the upper left, halftone dots fading from one corner, glossy floor line, grain 7 %, vignette.
- **SFX:** slices from the Example clips aligned on their own transient (phone landing from Example 1 at 1.09 s, text
  reveal 2.12 s, card flip from Example 3 at 1.42 s, pops from Example 2) + synthesized marker/pen strokes on every
  strike, cinema title hits (low boom + 1.8 s reverb) on serif reveals, a brass-like "braam" on BIG and the payoff,
  shimmer on script lines, reverse swell before "But remember". SFX peaks −5 dBFS, music −24 LUFS, master −14 LUFS.
- Pipeline: `tools/teaser/clip2/` (`sfx.py` builds the SFX + mix, `clip.html` + `rec.js` render frame by frame).
