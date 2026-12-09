# Source-reference color audit — AiTechApp

Measured from the three uploaded MP4s, not the sample palette image. The three reference sources in upload order: Top 3 Claude Code Skills; Stop Installing Claude Skills Manually; Open Source Claude Design. Samples at approximately n+0.3 seconds, nominal timestamps; scene windows are visual estimates rounded to seconds. Colors are decoded RGB, not original layer values. Whole-frame clusters use 8-level channel bins and median observed RGB. Pixel areas and role-specific samples cannot recover source opacity, lighting settings, LUT, or blend mode. UI and imagery colors are local, not global palette tokens. For a selected scene, swatches may come from multiple frames in that interval; the thumbnail is representative, not proof of every swatch in that exact frame. The per-second CSV gives candidate clusters by frame and color class, with shares within each class (whole-frame column shares are whole-frame sample shares).

## Scene color maps
### Video 1
| Time (approx.) | Usage | Observed HEX samples | Representative frame |
|---|---|---|---|
| 00:00–00:01 | Hook, corner motif and mascot | #F4F4F4, #989898, #D77656, #000000 | 1.3s |
| 00:02–00:03 | Token pill / warm edge | #F4F4F4, #322826, #D37A5B, #FFD5C4 | 2.3s |
| 00:04–00:06 | Title, terracotta corners, charcoal pill | #F5F5F5, #D77656, #262626, #ECECEC | 6.3s |
| 00:07–00:09 | Typography-only emphasis | #F4F4F4, #131313, #1A1A1A | 9.3s |
| 00:10–00:12 | Radial chapter transition | #F4F4F4, #D77656, #161616 | 11.3s |
| 00:13–00:15 | Dark UI card | #F4F4F4, #1B1B1B, #DCDCDC, #ECECEC | 14.3s |
| 00:16–00:20 | White UI, orange scan, dark UI | #F4F4F4, #F4EFEC, #FFDAC5, #252525, #1B1B1B | 18.3s |
| 00:21–00:25 | Chapter / memory split UI | #F4F4F4, #D77656, #001234, #262626 | 24.3s |
| 00:26–00:31 | Dark memory interface + bullets | #F4F4F4, #0D0C0F, #0D152F, #DCDCDC | 28.3s |
| 00:32–00:36 | Circular icon strip | #F4F4F4, #EBEBEB, #FF8D53, #333333 | 32.3s |
| 00:37–00:40 | Phone wrap, bezel and circular badges | #F4F4F4, #2B2A2D, #EBE8E5, #D7D7D7 | 38.3s |
| 00:41–00:43 | Text and dark conclusion pill | #F4F4F4, #292929, #ECECEC | 43.3s |
| 00:44–00:48 | Chapter transition / security interface | #F4F4F4, #D77656, #090A0A, #0A1B14 | 46.3s |
| 00:49–00:55 | Text / browser security card | #F4F4F4, #D77656, #19191E, #F9F9F9 | 54.3s |
| 00:56–01:02 | Typography and count | #F4F4F4, #434343, #131313 | 62.3s |
| 01:03–01:05 | Stacked cards / logos | #F4F4F4, #D77656, #0C1016, #FCFCFC | 64.3s |
| 01:06–01:14 | Typography-only conclusion | #F4F4F4 | 69.3s |
| 01:15–01:23 | Book / paper and muted red print | #F4F4F4, #EDEDED, #E5E4E5, #1D1D1D, #FFC4CB | 77.3s |
| 01:24–01:27.9 | Black brand logo, grid and shadow | #F4F4F4, #010101, #EDEDED, #E4E4E4 | 85.3s |

### Video 2
| Time (approx.) | Usage | Observed HEX samples | Representative frame |
|---|---|---|---|
| 00:00–00:02 | Terracotta motif and orange folder card | #F6F6F6, #DB7455, #E38057, #2C2C2C | 1.3s |
| 00:03–00:07 | Mascot and headline | #F6F6F6, #DB7455, #FDFCFC, #000000 | 4.3s |
| 00:08–00:09 | White website card / black logo | #F6F6F6, #FFFFFF, #000000, #ECECEC | 9.3s |
| 00:10–00:12 | Neutral grid and text | #F6F6F6, #D2D2D2, #000000 | 11.3s |
| 00:13–00:16 | Mascot emphasis | #F6F6F6, #DB7455, #242424 | 14.3s |
| 00:17–00:22 | Dark file list and red selection | #F6F6F6, #0B0E17, #2C2F38, #B60B15, #DB7455 | 18.3s |
| 00:23–00:28 | Bookmark / cursor and corners | #F6F6F6, #DB7455, #242424 | 24.3s |
| 00:29–00:31 | White UI evidence | #F6F6F6, #FFFFFF, #D97555, #CDE5DA | 29.3s |
| 00:32–00:34 | Search bar / indigo magnifier | #F6F6F6, #FFFFFF, #DB7455, #1A14A4 | 33.3s |
| 00:35–00:45 | Neutral grid / dark terminal / bullets | #F6F6F6, #0B0E17, #0C0F18 | 37.3s |
| 00:46–00:50 | Logo and composer | #F6F6F6, #DB7455, #434343, #242424 | 47.3s |
| 00:51–00:53 | Dark response card | #F6F6F6, #0B0E17, #121A23, #DB7455 | 52.3s |
| 00:54–00:59 | Mascot / checklist | #F6F6F6, #DB7455, #242424 | 57.3s |
| 01:00–01:03 | Grey motif instead of orange | #F6F6F6, #E4E4E4, #828282, #3D3D3D | 61.3s |
| 01:04–01:07 | Book with pink/red print | #F6F6F6, #E3E3E5, #CD4454, #242424 | 66.3s |
| 01:08–01:12 | White paper and dark edges | #F6F6F6, #FFFFFF, #828184, #252525 | 71.3s |
| 01:13–01:16.7 | Brand logo / neutral grid | #F6F6F6, #000000, #242424, #FAFAFA | 75.3s |

### Video 3
| Time (approx.) | Usage | Observed HEX samples | Representative frame |
|---|---|---|---|
| 00:00–00:03 | Orange motif, silver round logos, black title | #F4F4F4, #D77656, #FFFFFF, #E3E3E3, #52524F, #242424, #323232 | 3.3s |
| 00:04–00:07 | Beige webpage and coral buttons | #F4F4F4, #E6DEC9, #E36A60, #878787, #C2C2C2 | 5.3s |
| 00:08–00:11 | Beige scroll, warm dark UI section | #F4F4F4, #EAE2CD, #181612, #D47E63 | 11.3s |
| 00:12–00:14 | Dark conclusion pill on neutral | #F4F4F4, #333333, #FFFFFF | 14.3s |
| 00:15–00:25 | Model logos / colored Gemini mark | #F4F4F4, #252525, #3182FB, #16A693 | 18.3s |
| 00:26–00:31 | Scrolling warm-paper gallery | #F4F4F4, #E6DDCB, #ECE3D3, #F3EADB, #A46946, #C28B9A, #01041B | 27.3s |
| 00:32–00:33 | Defocus grey transition / white card | #DDDDDD, #C2C2C2, #E4E4E4, #D3D3D3 | 32.3s |
| 00:34–00:36 | Stacked UI cards / local content colors | #F4F4F4, #FFFFFF, #181612, #FE9A7D, #D6E6FE, #D1ECC9 | 35.3s |
| 00:37–00:39 | Video inserts / second defocus | #F4F4F4, #0C0B14, #141029, #F1BD6A | 38.3s |
| 00:40–00:47 | Dark canvas / white side pane | #F4F4F4, #1E1E1B, #FFFFFF, #C2563D | 42.3s |
| 00:48–00:53 | File icons reveal | #F4F4F4, #242424, #FB4912, #E2242D, #FC5524, #4CB1F3 | 53.3s |
| 00:54–00:57 | White statistics card and diffuse shadow | #F4F4F4, #EDEDED, #E5E5E5, #D3D3D3 | 55.3s |
| 00:58–01:00 | Typography | #F4F4F4 | 59.3s |
| 01:01–01:04 | Book and darker neutral backdrop | #ECECEC, #E5E5E6, #DCDCDC, #BC4D5C, #212121 | 63.3s |
| 01:05–01:08 | Paper slides / page white | #ECECEC, #FFFFFF, #DCDCDC, #3C3B3C | 67.3s |
| 01:09–01:14 | Black brand logo / darker background | #ECECEC, #000000, #E6E6E6, #DCDCDC | 71.3s |

## Layer-specific pixel samples
| Video | Time | Role | RGB | Source coordinate x,y |
|---|---|---|---|---|
| V3 | 00:03.3 | Grid intersection | #D2D2D2 | 275,360 |
| V3 | 00:03.3 | Grid intersection (lighter) | #DCDCDC | 105,360 |
| V3 | 00:03.3 | Round logo: highlight | #FFFFFF | 140,105 |
| V3 | 00:03.3 | Round logo: midtone | #E3E3E3 | 110,130 |
| V3 | 00:03.3 | Round logo: dark curved edge | #52524F | 285,215 |
| V3 | 00:03.3 | Round logo: cast shadow | #C3C3C3 | 335,235 |
| V3 | 00:03.3 | Round logo: far shadow | #EAEAEA | 390,260 |
| V3 | 00:05.3 | Card: near contact | #878787 | 520,1015 |
| V3 | 00:05.3 | Card: directional shadow | #A4A4A4 | 550,1035 |
| V3 | 00:05.3 | Card: diffuse shadow | #C2C2C2 | 550,1065 |
| V3 | 00:05.3 | Card: far shadow | #E5E5E5 | 550,1120 |
| V1 | 00:38.3 | Phone bezel | #2B2A2D | 66,410 |
| V1 | 00:38.3 | Phone screen | #F4F4F4 | 90,315 |
| V1 | 00:38.3 | Circular logo base | #EBE8E5 | 139,220 |
| V1 | 00:38.3 | Circular logo cast shadow | #D7D7D7 | 150,269 |
| V2 | 00:18.3 | Dark file panel | #0B0E17 | 550,330 |
| V2 | 00:18.3 | File row divider | #2C2F38 | 520,364 |
| V2 | 00:18.3 | Red selection edge | #B60B15 | 111,580 |
| V2 | 00:18.3 | Mascot orange | #DB7455 | 350,980 |
| V2 | 00:18.3 | Card near shadow | #D6D6D6 | 85,410 |
| V2 | 00:18.3 | Card lower shadow | #CECECE | 520,893 |
| V2 | 00:18.3 | Card lower falloff | #DFDFDF | 520,907 |

## Permanent implementation rules (recommended, not measured source settings)
- Keep reference-mode canvas neutral: V1/V3 #F4F4F4, V2 #F6F6F6; use V3 #ECECEC on the late book/brand sequence when matching that reference.
- Use #D77656 for V1/V3 motifs and #DB7455 for V2 motifs; folder fill #E38057. Do not globally recolor the entire frame orange.
- Use sampled dark text/pill colors and allow softer transient text as words fade in; do not mistake antialiased edges for design tokens.
- Keep V3 paper cards #E6DEC9 or #EAE2CD inside their clipped masks, independent of the neutral outer stage. Preserve actual UI/logo colors.
- Reconstruct neutral shadows as transparent dark layers over the canvas; do not set the opaque sampled composite color as the shadow paint. On V3 card at 5.3s the composite dark-to-light ramp is #878787 → #A4A4A4 → #C2C2C2 → #E5E5E5. Fit opacity/blur/offset to target render, not invented original values.
- Keep grid subtle; V3 intro intersection pixels vary around #D2D2D2–#DCDCDC. Grid may disappear on text-only/UI scenes; do not force grid everywhere.
- Round logo: neutral white/grey material with darker curved edge and soft cast shadow. Keep original colored marks and use separate material/lighting/mask layers.
- Match the timing and semantic roles, not the source creator’s branding, exact asset imagery or text. Keep AiTechApp brand overrides separate from source-reference values.
- Before render, sample exported frames against the intended reference palette and inspect shadow falloff, text contrast and masks. Do not claim exact original grade, LUT, light, or layer alpha from flattened MP4.
