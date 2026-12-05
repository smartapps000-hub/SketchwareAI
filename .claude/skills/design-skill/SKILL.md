---
name: design-skill
description: Professional design skill with the user's own signature style (bright white or cream backgrounds, one bold brand color usually orange, a visual metaphor per design, huge hero words, tidy footer strips). Use for web pages and app UI, YouTube thumbnails and social posts, posters, flyers, logos, slide decks, and video editing design (titles, captions, motion, color grading, storyboards), in English, Telugu, or bilingual Telugu and English. Trigger whenever the user asks to design, create, mockup, edit, style, or improve anything visual, says "in my style" or "same style as my references", gives just a few words or a topic to turn into a design or thumbnail, or asks about fonts, color palettes, Anek Telugu, or Telugu and English font pairing, even if they do not say the word "design".
---

# Design Skill

Produce professional, intentional design, not generic templated output. The difference between amateur and professional work is rarely decoration. It is clear hierarchy, disciplined spacing, a small consistent palette, and typography chosen on purpose.

## Workflow

00. **Mandatory video ending.** Every video plan, storyboard, shot list, edit instruction or timeline for the user's channel ends with the forceful, fast "జై హింద్, జై భారత్" impact sting. Load `references/jai-hind-ending.md`, include it as the final beat, and mention it in the summary. Never omit or slow it.
02. **Watch-hours mission.** The user's main channel goal is reaching the YouTube Partner Program watch-hours requirement. For any channel strategy, video plan, thumbnail or analytics question, load `references/watch-hours-roadmap.md`, use its math (views x average view duration), prefer long-form public videos (Shorts watch time does not count toward the 4,000 hours), check the 1 February 2027 threshold change, and ask for the Studio Earn card before promising any timeline. Never suggest fake engagement. The DBT/Oasys videos are work utilities for the user's colleagues and are not part of any growth plan; the growth pillars are Telugu fonts and mobile design (main) and AI for mobile editing (test). Explain the rolling 365-day window when the total falls.
01. **YouTube deliverables include the reach package.** For any YouTube thumbnail or video plan, also load `references/youtube-reach-seo.md` and deliver: 3 diverse thumbnail concepts with hook text, 3 title options, description opening lines, tags, chapters, first-8-second hook, Shorts ideas, and a risk note. Never promise views or algorithm results; explain what is within the creator's control.
0c. **Promote only our own brands; no look-alike of another company's logo** (owner, 5 Dec 2026): ornaments, corner marks, badges and sparkles must never resemble a third-party logo. The orange 10-petal starburst from the InsiderForce reference reads as Claude's logo and is banned; a lone four-point sparkle reads as Gemini's. Corner marks are the Sketchware AI launcher tile (top-right) and the AiTechApp emblem (bottom-left), as real logos or both in the theme orange; a mark steps aside while a caption uses its corner and is hidden while the same logo is the hero on screen (`video/src/engine/Canvas.tsx`).
0b. **Telugu phonetic on-screen text for Sketchware AI and app-promo videos** (owner, 1-2 Dec 2026): every spoken line appears on screen as its exact Telugu phonetic transliteration in English letters, revealed word by word on the voice's word times (`Laptop ledu`, `Chethilo unnadi... okka phone mathrame`, `aayudham chinnadhaina chaalu!`); never Telugu script and never an English translation. Product labels (API 37, D8 8.13, is.gd/SketchwareAI) stay as they are. Load `references/editorial-type-texture.md` for the elevated type pairings (Playfair Display Black + Great Vibes + Montserrat micro caps), the granular white/gold paint texture and the editorial studio backdrop.
0a. **Own channel work first.** For anything for the user's own channel (AI Tech Apps: thumbnails, posters, video graphics, intros, Telugu font and mobile-app tutorials), load `references/channel-style-ai-tech-apps.md` first, then use `signature-style.md` for discipline and `font-guide.md` for Telugu and English fonts.
0. **Default style.** If the user says "my style", "same as my references", gives only a few words, or names no style, load `references/signature-style.md` and `references/signature-style-2.md` first and follow them for palette, type, layout and metaphor. Only deviate when the user asks for a different look or a brand guide is supplied.
1. **Brief first.** Settle five things, inferring from context before asking anything:
   - Purpose: what should the viewer think, feel, or do?
   - Audience and platform: who sees it, where, and on what screen size?
   - Content: the real text, images, and data (never lorem ipsum if real content exists)
   - Brand: existing colors, fonts, logo, tone. If none, pick a direction (below)
   - Deliverable: file format and dimensions
   If two or more of these are missing and guessing would waste effort, ask one short question. Otherwise state your assumptions in one line and build.
2. **Pick a direction.** Name it in a few words ("bold editorial, warm cream and deep red") and commit. A clear point of view beats a safe average. Choose one primary mood and avoid mixing styles.
3. **Load the right reference** for the deliverable (see routing table), then build.
4. **Self-review** against the checklist at the bottom before delivering.
5. **Deliver** the file, then give a 1-2 sentence summary of the direction and offer one or two concrete variations.

## Routing

| Request | Read |
|---|---|
| Video ending, outro, last 2 seconds, "Jai Hind Jai Bharat", end card, any video plan or timeline | `references/jai-hind-ending.md` (always) |
| Watch hours, 4,000 hours, YPP monetization eligibility, channel growth plan, daily video plan and topics, analytics screenshots, retention, long-form strategy | `references/watch-hours-roadmap.md` (and `youtube-reach-seo.md`) |
| YouTube reach, algorithm, SEO, titles, descriptions, tags, chapters, thumbnail hooks, A/B tests, Shorts funnel, low views, analytics diagnosis | `references/youtube-reach-seo.md` |
| Elevated editorial type, font combinations, distressed / paint-texture titles, studio backdrops, Telugu phonetic (Latin-letter) video text | `references/editorial-type-texture.md` |
| User's own channel thumbnails, Anu Fonts, Telugu tutorial thumbnails, festival posters, channel video graphics, "my channel style" | `references/channel-style-ai-tech-apps.md` |
| "My style", reference-style design, topic or headline only, any poster, thumbnail, post or video look | `references/signature-style.md`, `references/signature-style-2.md` |
| Color palettes, color matching, contrast, color theory, brand colors | `references/color-system.md` |
| Color correction, color grading, LUTs, skin tones, look presets for video or photos | `references/color-grading.md` |
| Motion graphics, animation timing, kinetic typography, transitions, intros, reels, video asset packs | `references/motion-graphics.md` |
| Studio-canvas kinetic captions (InsiderForce style: Open Sauce One + display hero word, 18% upcoming words, reveal bars), spring values, end lockup, Remotion teaser engine in `video/` | `references/typography-patterns.json` |
| Intro, teaser, hook placement, subscribe button, like/bell animation, end screen, chroma key overlays | `references/intro-subscribe-animations.md` |
| Background design, layer stacking, shadows, grids, footers, resizing one design to other formats | `references/background-structure.md` |
| Fonts, font names, Telugu or bilingual Telugu + English text, Anek Telugu, Google Fonts | `references/font-guide.md` |
| Thumbnails or video editing in the signature style (motion, grading, captions, phone mockup shots) | `references/video-thumbnail-recipes.md` |
| Website, landing page, dashboard, app screen, UI component | `references/web-ui.md` |
| YouTube thumbnail, Instagram/Facebook/X post, story, reel cover, banner | `references/thumbnails-social.md` |
| Poster, flyer, invitation, logo, brand identity, business card | `references/posters-logos.md` |
| Presentation, pitch deck, slides | `references/slides.md` |
| Video titles, lower thirds, captions, color grade, transitions, storyboard, edit style guide | `references/video-editing.md` |

For web pages and UI that will be built as code, also read `/mnt/skills/public/frontend-design/SKILL.md`. For .pptx, .docx, .pdf or .xlsx output, also read the matching public skill for file mechanics.

## Language and font handling

- This skill is written in English so it is unambiguous; the user may speak Telugu or English. Reply in the language the user writes in. Design text (headlines, captions) uses the language the user asks for, Telugu, English, or both.
- Any Telugu text must use a Telugu-capable font (Anek Telugu, Noto Sans Telugu, etc.) paired with a Latin font per `references/font-guide.md`. Never leave Telugu in a Latin-only font.
- Always state the exact font names and weights, hex codes, and canvas size in the final summary so the user can recreate the design in an editing app (PixelLab, PicsArt, CapCut, Premiere). Google Fonts are the safe default; fonts from third-party Telugu font sites are fine for the user's own apps but license must be checked for commercial use.

## Core principles (apply to everything)

**Hierarchy.** Every design has one focal point, then a clear second and third level. Create hierarchy with size, weight, contrast, and space, in that order. If everything is emphasized, nothing is.

**Typography.**
- Use at most two typefaces: one for display/headings, one for body. One family with several weights is often best.
- Make size jumps meaningful (ratio about 1.25 to 1.5 between levels), not timid.
- Body text 16px+ on screens; line height 1.4 to 1.6 for paragraphs; line length 45 to 75 characters.
- Tighten tracking slightly on large display text; loosen it on small uppercase labels.

**Color.**
- Build a palette of: 1 dominant, 1 accent, 2 to 3 neutrals. The accent is for what matters most.
- Use roughly 60% dominant/neutral, 30% secondary, 10% accent.
- Check contrast: 4.5:1 minimum for body text, 3:1 for large text. Never put mid-tone text on a mid-tone background.
- Prefer tinted neutrals (warm or cool greys) over pure #000 and #FFF.
- Define colors once as variables or tokens and reuse them.

**Space and alignment.** Use a consistent spacing scale (for example 4, 8, 16, 24, 32, 48, 64). Align to a grid or shared edges. Generous whitespace reads as premium; cramped layouts read as cheap. Group related items closely and separate unrelated ones clearly (proximity).

**Consistency.** Same corner radius, same icon style, same shadow logic, same image treatment throughout. Repetition is what makes a set of designs feel like a brand.

**Imagery and icons.** Use one icon set and one illustration or photo style. Avoid generic stock clichés. When no image is available, use shape, color, and type as the visual, or simple inline SVG, rather than faking photos.

**Non-Latin scripts.** For Indic, Arabic, CJK and other scripts, choose fonts that actually include the glyphs (for example Noto families on Google Fonts) and verify the text renders without fallback boxes. These scripts usually need larger size and more line height (1.6 to 1.8) than Latin text, and decorative fonts often hurt legibility at small sizes. Do not apply Latin-only letter-spacing or uppercase rules to them.

## Directions to pick from when no brand is given and the user wants something other than the signature style

- **Editorial warm:** cream background, deep ink text, one saturated accent, serif display with clean sans body
- **Bold modern:** high-contrast dark or very light base, one vivid accent, heavy geometric sans, large type
- **Soft minimal:** lots of whitespace, muted pastel accent, light weights, rounded shapes
- **Tech clean:** cool neutrals, electric blue or green accent, mono or grotesk details, tidy grid
- **Signature orange concept ad (default):** see `references/signature-style.md`
- **Playful vibrant:** saturated multi-color within a strict palette, rounded type, chunky shapes

Avoid the overused defaults: purple-to-blue gradient on white, centered hero with three identical feature cards, default system fonts, and emoji used as icons.

## Output formats and sizes

Always confirm the platform's current recommended size if unsure, and design inside safe margins (keep key content about 5 to 8% in from every edge).

| Deliverable | Common size |
|---|---|
| YouTube thumbnail | 1280 x 720 px, 16:9, under 2 MB |
| Instagram post | 1080 x 1350 px (4:5) or 1080 x 1080 |
| Story / Reel / Short cover | 1080 x 1920 px (9:16) |
| Facebook / LinkedIn post | 1200 x 630 px |
| YouTube channel banner | 2560 x 1440 px, key content in central 1546 x 423 |
| Slide | 1920 x 1080 px (16:9) |
| Logo | Vector (SVG), with light and dark versions |
| Poster | A3/A2 or 18 x 24 in at 300 dpi for print |

Prefer SVG or HTML for things that must be crisp and editable; export PNG or PDF for sharing. If a file is requested, create it and present it; if the design is a live page or interactive piece, publish or present it as the environment allows.

## Pre-delivery checklist

- One clear focal point; the message is understood in 3 seconds
- Text is readable at the smallest size it will be viewed (check thumbnails at phone size)
- Contrast passes; no text over busy image areas without a scrim or shadow
- Max two typefaces, max about five colors, consistent spacing and radii
- Everything aligned; no orphan elements floating without a reason
- Real content used; no placeholder text left behind
- Respects safe margins and the target dimensions
- No copyrighted logos, characters, or brand assets used without the user supplying them

## Communicating with the user

Be concrete: name the palette hex codes, fonts, and sizes you used so the user can reuse them. Offer a short rationale, not a lecture. When the user gives feedback, change only what they point at and keep the rest stable.
