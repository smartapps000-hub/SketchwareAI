# Part 2 thumbnails: Clean High-CTR Typography (owner's mandatory override, 7 Dec 2026)

This standard SUPERSEDES every heavy 3D typography, bevel, extrusion, metallic lettering and glow instruction for Part 2
(July-December 2027) thumbnails, and it is the default for every thumbnail from now on. **The master prompt, the follow-up prompts and
the reference short's four principles live in `typography-prompt.md`** (one source of truth); its appendix and `combined-prompt.md` are
Part 1 legacy. This file holds the standard's rules, the base notes and the QA. Rule F stays for everything else (three text-free
bases, three logos, flat translucent PixelLab icons behind the product, layered build, tinyurl hosting, Telugu check, vidIQ score).

Reference: the owner's short https://youtube.com/shorts/FVTfYBPyoAw (negative spacing, one yellow-highlighted word, white lighting not
yellow / warm, proper shadows and background lighting = cinematic, not "AI slop").

## The standard

A. Composition and lighting: x 6-50 % only typography and clean negative space; crisp NEUTRAL white studio lighting; product colours
preserved; natural soft directional drop shadows; no warm yellow cast, artificial glow or heavy outline.
B. Typography: strictly left-aligned at x = 6 %; clean, bold, stroke-free; correct Telugu Unicode shaping, conjuncts and vowel signs;
no 3D extrusion, bevel, emboss, neon glints or decorative strokes.
C. Single hook highlight: exactly ONE key hook phrase on a solid #FFE600 clean rectangle with pure #000000 bold text (no gradient,
metallic border or glow); every other text unboxed.
D. PixelLab integration (Rule F): the blue and green falling icons stay flat, translucent and BEHIND the product layer, their motion
trails blended into the background with soft opacity falloff and directional blur, never hard opaque foreground objects.
E. Mandatory pre-export QA (below): reject and revise any thumbnail that fails.

## What the override changes for the bases

Part 1's bases are warm (cream / gold, slate with a warm glow, orange-gold). The override asks for neutral white studio lighting,
accurate product colours and no warm cast, so the Part 2 bases are built that way: a neutral white to light-grey studio backdrop
(about #F7F8FA to #E9EBEF) behind all three, soft natural directional drop shadows under the products (one key light from the
upper-left, shadow to the lower-right), no coloured glow, text zone x 6-50 % empty. Chitti's dark-slate base is not reused. Colours of
the calendar sheets, Chitti and the phone stay exactly as the artwork has them. Falling PixelLab icons: blue and green, flat,
translucent, behind the product, soft opacity falloff and a vertical motion blur trail that melts into the background, never a hard
opaque object (`compose.py` already does this; re-check against the new backdrop). The three HTML bases (`v1_base_fan.html`,
`v2_base_chitti.html`, `v3_base_shopname.html`) are copied and re-coloured for Part 2 (calendar images 07-12).

## Mandatory pre-export QA (reject and revise on any failure)

1. `python3 video/thumbnails/bases/qa_part2.py <the Part 2 base .png> <the model's result .png> --preview /tmp/prev160.png`
   measures: product zone unchanged (tolerant of a re-encode), no colour cast on the product or in the text zone, no orange / amber
   halo, exactly one #FFE600 rectangle with black text, no dark / yellow pixels in the 50-54 % gutter, 160x90 contrast of the darkest
   text against the background (>= 7:1). It exits 1 on any failure. (Tested 7 Dec 2026 on a clean sample = PASS and on four faulty
   ones: two highlights, an orange glow, text crossing x = 50 %, a warm-tinted product = all REJECT.)
2. Look at the 160x90 preview and at the full image: Telugu conjuncts and vowel signs zoomed in (క్యా, ండ, ర్), no heavy outline (the
   script cannot tell a thin dark rim from the letter), consistent visual hierarchy 2027 > Telugu > hook, clean Photoshop-style
   edges with nothing pasted-looking, zero text / product collisions.
3. If the model changed the product or the lighting: keep the model's text zone only and paste it onto the untouched base (a soft 40 px
   blend at x = 50-54 %), then run the script again.
4. Then `vidiq_score_thumbnail` (the best-scoring clean one is the Main) and `vidiq_update_video_thumbnail` (owner's word first for
   Part 1; Part 2's pipeline in CLAUDE.md section 14 sets the Main itself).
