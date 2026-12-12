# Shorts v3 build notes (12 Dec 2026)

Written by the Opus build agent (D) and spot-checked by the Sonnet coordinator on 12 Dec 2026: ffprobe, ebur128 and `shorts-theme-check.py` re-run on both masters (all PASS), frames inspected at the hook (0 / 0.5 / 1.0 / 1.5 / 2.0 / 2.6 s), Short 1 headline-to-phone gap and the single "mamulu photolu", Short 2 four-sheet grid and 2x2 pills, both PART cards and CTAs. Paths such as `p3/...` and `stills/...` were in the session scratchpad and are not in the repository. The renders themselves (`video/out/shorts/`) are git-ignored; the full-quality copies are in the private sources repository. Per-cue placement: `shorts-v3-sfx-placement.csv`. Licences: `shorts-sfx-licence-manifest.md`.

Status: DONE (renders of 12 Dec 2026 07:01-07:05 UTC; nothing committed, pushed, uploaded or posted).

## Inputs used (not redone)
- Voice (final): `p3/voice/out/short{1,2}.wav`, `short{1,2}.words.json`, `align_short{1,2}.json` (17 / 19 phrases). Video clock = voice-file clock + 0.100 s
  (V0); first word at 0.195 s.
- SFX: `p3/sfx/final/*.wav` (licence manifest `p3/sfx/SFX-LICENCE-MANIFEST.md`), copied to `video/public/assets/shorts-sfx/` (git-ignored, added to
  `video/.gitignore`). All Botanica / unknown-licence files are gone from `shorts-audio.py` (whoosh_deep_5, pop_up_1, swipe_1, click_mouse_1,
  paper_flip_2, paper_slide, chalk_slide, bgm_standin no longer referenced).
- Forensics: `p3/forensics/REFERENCE-FORENSICS.md`, `THEME-SPEC-ADDENDUM.md`, `sfx-cue-map.json` (template).

## Source changes (repo working tree, uncommitted)
- `video/scripts/shorts-audio.py` (v3): new scene anchors, PART card = exactly 3.0 s + new `howto` scene, caption phrases (align JSON, wrapped at
  <= 22 chars, a pill never split) and caption pills written into `shortsTimeline.json`, new SFX pack with template timing, density scheduler
  (<= 3 counted cues per rolling 10 s), bed = own synth loop levelled so the bed stem alone is -26.0 LUFS in the master, faded to silence over the
  last 0.6 s, master -14 LUFS + look-ahead limiter at -1.6 dBFS, `--csv` placement log.
- `video/scripts/shorts-clips.py`: PLAN re-anchored to the new word indices (same source windows / speeds as v2; only real recordings).
- `video/src/scenes/Shorts.tsx` (v3): rewritten (see below). `video/src/data/shortsTimeline.json`, `shortsClips.json` regenerated.
- `video/.gitignore`: `public/assets/shorts-sfx/`.

## Scene maps (video clock, s)
| Short 1 | start | Short 2 | start |
|---|---|---|---|
| hook (wall-calendar flip 0-1.3, badges from 2.15) | 0.000 | hook (same flip, Jul-Dec sheets) | 0.000 |
| photo ("Stop using plain photos", X on "apandi") | 5.025 | one ("One PLP file", 1 PLP pill) | 4.745 |
| proof (phone, Name / Logo badges) | 9.235 | comm (Shop-Temple-Church-Masjid 2x2 grid) | 8.135 |
| bullets (phone + 3 sparkle bullets) | 15.025 | proof (phone) | 11.855 |
| value (6 x FREE PLP / 6 x 4K PRINT READY, fan) | 19.140 | bullets | 16.130 |
| payoff (PART 1 card, 3.0 s) | 23.500 | value (2x2 pill grid + fan) | 21.755 |
| howto (Edit Name & Logo / Free Download) | 26.500 | payoff (PART 2 card, 3.0 s) | 26.180 |
| cta (FULL VIDEO pill + pointer, 5.6 s) | 29.533 | howto | 29.180 |
| end | 35.133 | cta | 31.917 |
| | | end | 37.517 |

Anchor mapping used (old index -> new word): S1 proof 8->19, bullets 21->32, value 36->40, payoff 45->49, free-pop 44->48; old `sheet` (old 29 "Ivi")
DROPPED (no word left; its lens shot is gone, the bullets scene now runs to the value scene). New S1 scene `photo` at word 11 (the hook line is now 0-4.8 s).
S2 comm 7->18 (lead 0.30 s), proof 13->24, bullets 23->34, value 36->47, payoff 45->56, free-pop 44->55; new S2 scene `one` at word 11.

## Deltas vs `theme-tokens.json` (v1, locked 11 Dec) and why
| Token | Locked value | v3 value | Reason |
|---|---|---|---|
| grid.pitch_px | 96 | 90 | forensics measured 89 px in the references; rounded to 90 so 1080 divides evenly (12 cells) |
| grid.hex / stroke | #DADADA, 2 px | two bars rgba(0,0,0,.12) (~ #E0E0E0 on #F6F6F6), 2.2 px; crossing reads 1.6x darker | measured alpha 0.125 and the darker crossing (two overlapping bars) |
| grid.arm_px | 15 | 10 (20 px tip-to-tip) | measured tip-to-tip 20 |
| grid motion | drift | static; scales only with the scene camera | references never drift the grid independently |
| grid.mask | radial, 0 at edges | radial ellipse under the focal point (soft rectangle falloff to the frame edge) | measured soft rectangle mask |
| springs.slide_in | {1,175,9} zeta .33 | ENTER {1,100,20} (no overshoot, 90 % at 0.43 s) | forensics: the typical entrance in R1-R7 is critically damped; the bouncy {1,175,9} was one clip's value. popBadge {1,220,16} kept |
| word_ink_fade | 0.65 s, tau .23, rise 10 | 160 ms ramp ending 80 ms before the word, 14 px line rise | owner's fix (a): every word inked by its start - 80 ms; 0.65 s would ink AFTER the word is spoken. Measured word appear 200 ms, rise 14 px |
| arriving_word_start_hex | #505050 | #505050 kept (references use #B5B5B5) | 7:1 rule: #B5B5B5 fails contrast on #F6F6F6 |
| shadow layers | contact 3/4/6 .28, key 14/22/40 .22, ambient 24/44/110 .10 | contact 3/3/6 .24-.30, key 17/18/28 .17-.19, ambient 40-57/42-59/64 .12-.22 (45 deg) | measured key 17/18 blur 28 a .19 and ambient 57/59 blur 64 a .28 (product); lighter set for badges |
| card radius | (not locked) | cards 25 px, phone 66 px; printed sheets ~2 % of width | measured median card radius 25, phone 66; paper sheets stay paper |
| sfx_max_per_10s | 3 | 3 counted; glint pings at -32 dB not counted | glints are owner-directive micro accents under the voice; listed in the CSV as uncounted |
| 3D tilt / parallax / warm rim / glow / glint / warm grade | not in spec | product layer only, 2-8 deg, 3-8 % push | owner's extended directive (12 Dec); NOT measured in the references |
| howto scene | n/a | 3 s scene between PART card and CTA | PART card is exactly 3.0 s (fix d) and CTA must be the last 5.6 s; the gap is filled with a real-content beat |
| Jai Hind sting | forbidden | absent | Rule Q |

Canvas #F6F6F6, ink #111114, pill #111114/white radius 14, one dark pill per scene (checked: caption pills fall in hook/photo/proof/bullets/value/howto, the
"1 PLP" pill in S2 `one` and FULL VIDEO in `cta` share no scene with a caption pill), turmeric #E5A500 only on the S2 Shop strip outline.

## Per-fix evidence (final masters)
- Hook (2 s): frame 0 shows the 1.4x wall calendar (never empty); page flips at 0.22-0.62 and 0.78-1.25 s, settles at 1.30 s on the thud
  (calendar_flip_thud placed so its measured peak at 0.74 s in the file lands on 1.30 s); headline at 1.32 s; caption band carries the hook line from 0.05 s
  (first word 0.195 s). Probes at 0 / 0.5 / 1.0 / 1.5 / 2.0 / 2.6 s inspected (stills/hooks.png). Rest pose after 2.6 s inside the side margins: ink x 101-961.
- (a) caption sync, measured on the rendered pixels (verify_caps.py): S1 64/64 non-pill words, S2 71/71; NONE late; min lead 25 ms (S1) / 22 ms (S2),
  median 141 / 142 ms. The large "max" leads (S1 4 words, S2 6 words, flag idx==0) are verifier mis-mappings: visual check, S1 "lone" grey at 1.2 s, inked
  at 2.4 s (stills/capstack.png). One phrase per Short could not be segmented (pill joins two words): p12 / p14, checked by eye. Pills: dark pixels present
  at every pill's first frame. Captions confined to y 1114-1421 (stage mask fades product out at y 1080-1116).
- (b) S1 headline-bottom to phone-top clearance: min 104 px over 311 frames (proof + bullets) (need >= 40). The old duplicate "mamulu photolu" is gone
  (one photo scene; the phrase appears once).
- (c) S2 grid: 4 cells 400x450, total width 816 px = 75.6 %, opaque from entrance; Shop 8.32 s .. exit 11.63 s = 3.3 s per first cell, grid visible
  8.135-11.855 s = 3.72 s; Masjid enters 10.48 s, word ends 11.02 s, exit starts 11.63 s (stills/gridseq.png). S2 value: fixed 420 px 2x2 pill grid,
  no overlap (PixelLab PLP, 4K Print-Ready PNG, Custom Shop Logo, Free Download).
- (d) PART card exactly 3.000 s (S1 23.500-26.500, S2 26.180-29.180). CTA = last 5.6 s: FULL VIDEO pill 100 px Archivo Black with inline pointer, drop at
  cta+0.35 s with cta_drop_thud_bright (peak aligned), glint, bouncing pointer 150 px, second beat at cta+2.9 s (emblem slides, three month sheets fan in).
- Covers: S1 wall calendar + "PixelLab PLP + 4K PNG FREE" pill; S2 four-sheet row (ink x 100-961) + "Shop · Temple · Church · Masjid" pill; 4:5 centre crops
  keep headline, product and AiTechApp mark.

## QA numbers (final)
| check | Short 1 | Short 2 |
|---|---|---|
| shorts-theme-check.py | OVERALL PASS | OVERALL PASS |
| duration | 35.12 s | 37.52 s |
| canvas share / dE | 1.0 / 0.7 | 1.0 / 0.7 |
| longest still / gap | 0.95 s / 2.2 s | 0.97 s / 2.5 s |
| moving-frames fraction (not gated) | 0.57 | 0.66 (token asks 0.8: see open questions) |
| bottom 250 px edge density | 0.0 | 0.0 |
| ffprobe | h264 1080x1920 yuv420p 60/1, AAC 48 k stereo 254 kb/s | same, 248 kb/s |
| ebur128 I / LRA / peak | -14.0 LUFS / 2.0 LU / -2.7 dBFS (TP -2.7 dBTP) | -14.0 / 2.2 / -2.6 |
| clipping | none (peak -2.75 dBFS, limiter never engaged) | none (-2.58 dBFS) |
| bed stem alone / end | -26.0 LUFS / faded, last 0.6 s | -25.99 LUFS / faded |
| contrast (grey word core vs band) | worst 7.40:1 | worst 7.40:1 |
| dark pills per scene | max 1 | max 1 |
| sting heuristic | -6.4 LU (no rise) | -9.15 LU |

Contact sheets (1 frame per second, every second inspected): `stills/contact_s1.png`, `stills/contact_s2.png` (taken before the final margin fix,
which changed only the hook rest pose and the S2 cover). Mute test: every second carries a caption line plus a matching visual (contact sheets);
the story reads without sound.

## SFX placement
Full table: `sfx-placement.csv` (time, trigger, file, level dB under voice peak, counted / uncounted, kept / dropped by density cap). Kept S1: 2 flips,
X pop, 2 sparkles, whoosh_long into value, whoosh_short into howto and CTA, CTA drop thud, 3 glints (uncounted, -32 dB). Kept S2: 2 flips, grid card glass
slide, phone paper slide, 2 sparkles, 2 glints, whoosh_long into payoff, whoosh_short into howto, CTA drop thud, CTA glint. No Botanica / unknown-licence file.

## Not verifiable here (honest limits)
- Real phone playback, YouTube Shorts UI overlap (title / buttons over the right edge and bottom), and YouTube's own loudness normalisation.
- Ears: the mix was checked by numbers (LUFS, peaks, bed level, density); nobody listened to it. Lip / caption feel at speed needs a human watch.
- Caption verifier is pixel-heuristic; two phrases fell back to a visual check.

## Open questions for the owner / Lead
1. Moving-frames fraction 0.57 / 0.66 vs the token's 0.8 (not gated by shorts-theme-check.py; cadence gates pass). Raising it means more constant motion on
   held cards; the references hold cards still between beats. Keep, or add idle motion?
2. Hook badges / captions use #505050 arriving grey (7.4:1) instead of the references' #B5B5B5 (fails 7:1): kept per the 7:1 rule.
3. The 3D tilt / parallax / glint / warm grade are the owner's directive, not seen in the references: confirm he likes them on review.
