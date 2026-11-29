# Background and Layer Architecture

How the reference designs are built from the bottom up. Use this as the construction manual for any poster, thumbnail, post, slide or video frame in the signature style.

## 1. Layer stack (bottom to top)

1. **Base color**: white `#FFFFFF`, warm paper `#FDF9F3`/`#F8F4E8`, cool paper `#DCE4F0`, warm grey `#E8E4E0`, or full-bleed brand color.
2. **Atmosphere**: soft radial gradient, glow, light beam, fog, or vortex swirl (low contrast, 3 to 8 percent difference from base).
3. **Structure shapes**: large circles, quarter-circles, diagonal corner blocks, bands, grids, halftone dots (kept very light).
4. **Texture**: paper grain 2 to 4 percent, fine noise, subtle halftone, or graph-paper grid at 5 to 8 percent opacity.
5. **Back text layer**: giant words, grey letters, knockout mask text (when using text-behind-subject).
6. **Hero object or subject** with contact shadow and cast shadow.
7. **Front text layer**: letters that overlap the subject (for partial occlusion), headline, support copy.
8. **Accents**: arrows, dashed arcs, chips, highlight boxes, icons.
9. **Footer/header strip**: logo, contact, social icons, CTA.
10. **Finishing**: vignette, light leak, grain, sharpening, export.

## 2. Background recipes (with specs)

| Recipe | Spec | Seen in |
|---|---|---|
| High-key white | Base `#FFFFFF` + radial `#F4F4F4` at 8% from one corner | Visibility, Vitamin C, Undo |
| Warm paper | Base `#FDF9F3` + 2 to 3% grain | Over, Show, Don't Follow |
| Peach circles | Base cream + 1 big ring and 1 quarter circle `#FFE3D0` partly off canvas | Rise Over Limits |
| Halftone | White + dot grid 6 px, `#EEEEEE`, fading to center | Your Limit Is Your Mind |
| Graph paper | White + 24 px grid lines `#E6E8EA`, 60% opacity | Markets Shifted, Melting Clock |
| Studio sweep | Light grey gradient `#EDEDED` to `#D8D8D8`, glossy floor with 20 to 35% reflection | We Design Websites, Stores |
| Orange mesh | White + 3 blurred blobs `#FF6A00`, `#FFA566`, `#FFE3D0` (blur 160 px) + faint grid | We Build Stores |
| Full-bleed orange | `#FF6A00` + darker corner `#D35705` + paper curl | Reach |
| Beam of light | White to grey wall `#D9D9D9` with a diagonal white wedge (polygon) with soft edge | Show Don't Tell |
| Fog void | White to `#EDEBE8` gradient with horizon fade | Road phone |
| Cool paper | `#DCE4F0` with soft vignette | Paper boats |
| Dark studio | `#0B0F1A` to `#1B1F2A`, soft rim light purple/blue, floor reflection, DOF blur | Phone showcase video |
| Swirl | White with grey vortex arcs `#EFEFEF` and `#E6E6E6` | Throne |

## 3. Shapes and graphic devices

- Corner blocks: orange diagonal triangles at two opposite corners, plus a black triangle accent (Undo).
- Pills and boxes: rounded-pill CTA (radius 999), reversed-text highlight boxes (orange or black), outlined buttons.
- Footers: rounded-top white bar (radius 32 px) with 3 contacts and hairline dividers; solid band in brand color; floating shadowed pill.
- Dividers: 40 to 120 px short rule in orange or two-tone black plus orange, 3 to 4 px thick.
- Arrows and arcs: dashed orange semicircle with dots at both ends, curved leader lines with dots, hand-drawn dashed loop.
- Frosted glass chip: background `rgba(255,255,255,0.8)`, radius 14 to 18 px, border `1px rgba(255,255,255,0.6)`, shadow `0 8px 24px rgba(0,0,0,0.12)`, icon tile in orange.
- Registration marks: small "+" crosshairs at corners for editorial look.

## 4. Shadows and lighting (realism)

- Pick one light direction and keep it for every object (top-left or window left is common).
- **Contact shadow** under objects: a tight dark ellipse (6 to 10 px blur, 25 to 35% opacity).
- **Cast shadow**: longer, softer, same direction (30 to 60 px blur, 12 to 20% opacity); tint toward the brand shade on colored objects.
- Floating subject: a flat grey ellipse on the ground at 15 to 25% opacity, blurred 20 px.
- Reflections on glossy floors: flipped copy at 15 to 30% opacity fading to 0 over 40% of object height.
- Specular highlight on 3D objects: small white elongated highlight at the light side.
- Subject cutouts: clean edges, 1 px feather, optional 6 to 10 px white outline for thumbnails.

## 5. Grid, margins, alignment

- Canvas 1080 x 1350 (4:5) or 1080 x 1080 or 1280 x 720: outer margin 6 to 8% (about 64 to 86 px at 1080), content columns on a 6-column grid.
- Logo corner: top-left or top-center or top-right (consistent per brand). Headline block starts 12 to 20% from the top.
- Text blocks align to one edge (left) or center; do not mix on the same canvas except hero word plus center footer.
- Spacing scale: 8, 16, 24, 32, 48, 64, 96. Group related items at 8 to 16; separate sections at 48 to 96.
- Visual weight: put the heavy hero on one side, text on the other; balance with a small object or icon column.
- Reading path: hook word, then image, then support line, then CTA/footer (a Z or F pattern).

## 6. Responsive adaptations of one design

| From | To | Change |
|---|---|---|
| 4:5 poster | 9:16 reel cover | Stack vertical, enlarge hero word, move footer into safe zone, keep top 14% and bottom 20% clear |
| 4:5 poster | 16:9 thumbnail | Text left 55%, subject right 45%, hero word 3 words max, drop footer and micro text |
| 4:5 poster | 1:1 post | Trim vertical whitespace, keep metaphor central |
| Poster | Slide | One message, footer reduced to logo, 80 px margins |
| Poster | Video frame | Add motion layers; keep text inside inner 90 percent |

## 7. CSS/SVG snippets

```css
:root{ --orange:#FF6A00; --orange-deep:#E84000; --peach:#FFE3D0; --ink:#1A1210; --paper:#FDF9F3; }
.bg-warm{ background:radial-gradient(1200px 800px at 15% 0%, #FFFFFF 0%, var(--paper) 60%); }
.bg-grain::after{ content:""; position:absolute; inset:0; background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence baseFrequency='.8' numOctaves='2'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.04'/></svg>"); pointer-events:none; }
.bg-grid{ background-image:linear-gradient(#E6E8EA 1px, transparent 1px), linear-gradient(90deg,#E6E8EA 1px, transparent 1px); background-size:24px 24px; }
.glass{ background:rgba(255,255,255,.8); border:1px solid rgba(255,255,255,.6); border-radius:16px; box-shadow:0 8px 24px rgba(0,0,0,.12); backdrop-filter:blur(12px); }
.footer-pill{ background:#fff; border-radius:32px 32px 0 0; display:flex; gap:24px; padding:20px 32px; box-shadow:0 -6px 24px rgba(0,0,0,.08); }
.hero-orange{ background:linear-gradient(180deg,#FF5A1F,#FF8A1F); -webkit-background-clip:text; color:transparent; }
.shadow-contact{ filter:drop-shadow(0 6px 8px rgba(0,0,0,.28)); }
```

## 8. Images and assets

- Cutouts need transparent PNG; if none supplied, build the design with shapes, icons, and typography and say what image to add.
- Never fake photos with gibberish; if using AI-generated or mockup images, make sure on-screen text is legible and real.
- 3D-looking objects (keycap, orange ball, king chess piece) can be approximated with SVG gradients: base, darker side face, highlight, contact shadow.
- Do not use copyrighted logos or characters unless the user provides them.
