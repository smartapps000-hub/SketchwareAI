# Part 2 thumbnails: Clean High-CTR Typography (owner's mandatory override, 7 Dec 2026)

This standard SUPERSEDES every heavy 3D typography, bevel, extrusion, metallic lettering and glow instruction for Part 2
(July-December 2027) thumbnails: `typography-prompt.md` (and its Baahubali-style look) and `combined-prompt.md` are Part 1 only. Rule F
stays for everything else (three text-free bases, three logos, flat translucent PixelLab icons behind the product, layered build,
tinyurl hosting, Telugu check, vidIQ score).

## What the override changes for the bases

Part 1's bases are warm (cream / gold, slate with a warm glow, orange-gold). The override asks for neutral white studio lighting,
accurate product colours and no warm cast, so the Part 2 bases are built that way: a neutral white to light-grey studio backdrop
(about #F7F8FA to #E9EBEF) behind all three, soft natural directional drop shadows under the products (one key light from the
upper-left, shadow to the lower-right), no coloured glow, text zone x 6-50 % empty. Chitti's dark-slate base is not reused. Colours of
the calendar sheets, Chitti and the phone stay exactly as the artwork has them. Falling PixelLab icons: blue and green, flat,
translucent, behind the product, soft opacity falloff and a vertical motion blur trail that melts into the background, never a hard
opaque object (`compose.py` already does this; re-check against the new backdrop).

## Prompt (one base attached at a time; paste as is)

EDIT the attached 1280x720 YouTube thumbnail base. Keep EVERY pixel outside the text rows below exactly as it is: the neutral studio
background and its lighting, the product on the right, the soft drop shadows, the blue and green PixelLab icons (flat, translucent,
behind the product), and the round AiTechApp logo in the top-left. Do not redraw, recolour, relight, move or crop anything. Do not add
any warm or yellow colour cast, glow, halo, outline, bevel, emboss, extrusion, metallic finish, neon glint, sparkle or star.

LAYOUT (canvas 1280x720). Text lives ONLY in x 6-50 % (77-640 px), strictly LEFT-ALIGNED to the single edge x = 6 % (77 px), ragged
right. Nothing may cross x = 50 %. All rows share that edge; even vertical rhythm; clean negative space around them.
- Row 1, y 18-36 % (130-259 px): "2027".
- Row 2, y 39-57 % (281-410 px): the Telugu line "తెలుగు క్యాలెండర్", one line, fitted between x 77 and 640 px. Copy it character by
  character: తె·లు·గు  క్యా·లెం·డ·ర్ (క్యా = క + ్ + య + ా). Real Unicode Telugu, every conjunct and vowel sign intact, no Latin
  look-alike letters.
- Row 3, y 63-79 % (454-569 px): the ONE hook highlight, "FREE .PLP + 4K PNG".

TYPOGRAPHY. Clean, bold, stroke-free, flat letters: no outline, no shadow, no gradient, no 3D, no texture. Rows 1 and 2 in solid
#111114 (near-black). Row 1 an ultra-heavy sans (Archivo Black / Anton class), numerals about 130 px tall. Row 2 a heavy Telugu sans
(Noto Sans Telugu Black / Anek Telugu ExtraBold class), about 90 px tall.

SINGLE HOOK HIGHLIGHT. Exactly ONE phrase is highlighted: row 3, "FREE .PLP + 4K PNG". A clean solid RECTANGLE (square corners, or
at most 4 px radius) in bright yellow #FFE600, flat fill, tight padding of about 16 px around the text, left edge on x = 77 px.
Text inside it pure black #000000, bold heavy sans, about 70 px tall. No gradient, no metallic or coloured border, no glow, no
shadow on the rectangle. Rows 1 and 2 stay unboxed with no background of any kind.

EXACT TEXT, nothing else: "2027", "తెలుగు క్యాలెండర్", "FREE .PLP + 4K PNG". Do not translate, transliterate, abbreviate, correct or
add words, numbers or symbols.

CHECK before output: only one yellow rectangle exists; at 160x90 px "2027" and the hook read at once; nothing crosses x = 50 %; no
outline, glow or cast anywhere; the product, its colours and the lighting are untouched; the Telugu has no broken conjuncts.

## Mandatory pre-export QA (reject and revise on any failure)

1. `python3 video/thumbnails/bases/qa_part2.py <the Part 2 base .png> <the model's result .png> --preview /tmp/prev160.png`
   measures: product zone unchanged (tolerant of a re-encode), no colour cast on the product or in the text zone, no orange / amber
   halo, exactly one #FFE600 rectangle with black text, no dark / yellow pixels in the 50-54 % gutter, 160x90 contrast of the darkest
   text against the background (>= 7:1). It exits 1 on any failure. (Tested 7 Dec 2026 on a clean sample = PASS and on four faulty
   ones: two highlights, an orange glow, text crossing x = 50 %, a warm-tinted product = all REJECT.)
2. Look at the 160x90 preview and at the full image: Telugu conjuncts and vowel signs zoomed in (క్యా, ండ, ర్), no heavy outline (the
   script cannot tell a thin dark rim from the letter), consistent visual hierarchy 2027 > Telugu > hook, clean Photoshop-style
   edges with nothing pasted-looking.
3. If the model changed the product or the lighting: keep the model's text zone only and paste it onto the untouched base (a soft 40 px
   blend at x = 50-54 %), then run the script again.
4. Then `vidiq_score_thumbnail` (the best-scoring clean one is the Main) and `vidiq_update_video_thumbnail`.

## Follow-up prompts

- Telugu broken: "Redo ONLY row 2, same position and style (flat solid #111114, no stroke). The text is exactly: తె·లు·గు  క్యా·లెం·డ·ర్
  (తెలుగు క్యాలెండర్). Copy the characters; no look-alikes. Change nothing else."
- Anything heavy crept in: "Remove all outlines, shadows, glows and gradients from the text. Flat solid colour only. Change nothing else."
- A second box appeared: "Keep the yellow #FFE600 rectangle only behind 'FREE .PLP + 4K PNG'; remove every other box or highlight."
