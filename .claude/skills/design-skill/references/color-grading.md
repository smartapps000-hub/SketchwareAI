# Color Correction and Color Grading (Video and Photo)

Professional workflow adapted to the signature look: bright, clean, warm, with natural skin and a protected orange accent. Principles are from standard colorist practice (correct first, grade second, use scopes, protect skin tones, apply secondary corrections last).

## 1. Correction vs grading

- **Correction:** make the footage technically right and consistent: exposure, contrast, white balance, black and white points, saturation. Always first.
- **Grading:** apply the look: tone, mood, accent colors, contrast style. Always second.
- Do not drop a LUT on uncorrected footage; correct first, then apply a LUT at partial strength.

## 2. Workflow order (every clip)

1. **Normalize/convert:** if footage is log or flat, apply the camera's conversion LUT or use a color-managed workflow first. Phone footage in normal profile skips this.
2. **Exposure:** set overall brightness; blacks near 0 to 5, whites near 95 to 100 on the waveform without clipping the highlights on skin.
3. **Contrast:** shape with highlights, shadows, whites, blacks (or a gentle S curve).
4. **White balance:** neutralize greys with the eyedropper on a white or grey object, then fine-tune temperature and tint.
5. **Skin tone check:** skin hues should sit near the skin-tone line on the vectorscope (the line between red and yellow, regardless of ethnicity). If the face leans green or magenta, fix tint or the midtone wheel before styling.
6. **Saturation/vibrance:** raise vibrance rather than saturation to protect skin.
7. **Match shots:** compare adjacent clips; match exposure, white balance and skin first.
8. **Secondary corrections (HSL):** isolate a narrow range (orange brand color, sky, a distracting object); qualify by hue, saturation and luma, soften the mask edge, then adjust gently and recheck scopes so neutrals do not shift.
9. **Creative grade (look):** apply the signature look recipe below, a vignette, then optional grain/halation. Keep strength moderate.
10. **Final checks:** view on a phone at normal brightness and on a second screen; export test and compare, since phones can display colors differently.

## 3. Scopes (use them, do not trust eyes alone)

- **Waveform:** exposure and contrast; keep skin around 55 to 75 percent IRE for bright, clean looks; avoid flat-topped clipping on white backgrounds (keep white at about 95 to 98 percent so cream and white stay textured).
- **Vectorscope:** hue and saturation; skin on the skin-tone line; orange accents should sit in the orange-yellow area without exceeding the outer ring (illegal saturation).
- **RGB parade:** color balance; neutral white backgrounds show the three channels level.
- **Histogram:** quick overall distribution.
If the editing app has no scopes (many phone apps), use the app's histogram if offered, a known grey/white object, and the checks in section 7.

## 4. The signature look recipes

Start values are suggestions for 8-bit phone footage; adjust per clip. Scales assume -100 to +100 sliders.

**A. "Bright Clean Orange" (default, tutorials, talking head, white-background scenes)**
- Exposure +0.2 to +0.5 stops, Contrast +10 to +18
- Highlights -15 to -30, Shadows +10 to +20, Whites +10, Blacks -8 to -15
- Temperature +4 to +8 (slightly warm), Tint 0 to +3 (remove green cast if present)
- Vibrance +12 to +20, Saturation +0 to +6
- HSL: Orange hue -2 to -5 toward red-orange, orange saturation +8 to +12, orange luminance +0 to +5; Yellow saturation -5; Green saturation -10 (keeps palette focused); Blue slightly deeper
- Sharpen +10 to +15, Clarity +5 to +10 (skip on faces)
- Vignette -8 to -15, very subtle; grain 0 to 5

**B. "Warm Premium" (product, lifestyle, hero shots)**
- Contrast +15 to +22 with a soft S curve (shadows lifted to 5 to 8 percent), highlights rolled off
- Shadows tinted slightly toward deep warm brown (`#4A2410` feeling), highlights toward warm white
- Orange sat +10, other hues -5 to -10

**C. "Cool Studio + Orange" (phone mockup, dark navy showcase)**
- Shadows toward navy/blue, highlights neutral, mid saturation low, orange or UI accent protected and slightly boosted
- Keep screen whites clean; lift mid contrast; add soft bloom (glow) 10 to 20 percent on highlights

**D. "Full-bleed Orange" (orange background cards)**
- Hold the orange at about 90 to 100 percent saturation but keep luminance below clipping (check red channel on the parade); add a darker orange vignette `#D35705` in corners; white text with a 2 to 4 px soft shadow.

**E. Teal-and-orange cinematic (use rarely)**
- Pushing shadows teal and highlights orange makes a cinematic split-tone; keep skin natural by masking skin and reducing the effect to 30 to 40 percent; avoid on white-background brand scenes.

## 5. Skin tone protection

- Use vibrance instead of saturation; reduce orange saturation changes on faces by masking the skin (HSL qualifier or a mask) when boosting orange brand colors.
- Keep skin hue on the skin-tone line; tint toward magenta or green is the most common error, fix with Tint and midtone wheel.
- Do not make faces as orange as the brand: clothing and props only.

## 6. LUTs and presets

- Apply after correction; reduce strength to 30 to 70 percent.
- Keep a single "brand grade" preset so every video matches; name it clearly ("BrandOrange_v1").
- Make sure the LUT does not crush white backgrounds; if whites turn grey or yellow, lower strength or raise exposure after the LUT.

## 7. Phone-first workflow (mobile editing apps)

Most phone editors expose: exposure/brightness, contrast, highlights, shadows, temperature, tint, saturation, vibrance, sharpen, vignette, HSL, curves, and filters or LUTs.
1. Fix brightness and contrast, then white balance, then vibrance. 2. Use HSL (if available) to push orange and reduce green and yellow. 3. Apply a filter or LUT at 30 to 60 percent. 4. Check skin on a face close-up. 5. Duplicate the same adjustments to every clip (copy and paste adjustments or use an adjustment layer) for consistency. 6. Export 1080p or higher and view it on the phone at normal brightness.

## 8. Matching shots and graphics

- Graphics, titles and overlays use the poster palette hex values; video grade should leave those colors accurate (do not grade over the overlays; grade the footage layer or use an adjustment layer below text and graphics).
- When mixing footage with brand-color plates, match the plate's white to the footage's white balance.
- Keep the same grade across a whole series for brand recognition.

## 9. Common mistakes

Crushing blacks on bright high-key scenes, clipping whites on faces, oversaturating orange until it bleeds, tinting skin, inconsistent grades between cuts, ignoring phone playback, using strong LUTs at 100 percent.
