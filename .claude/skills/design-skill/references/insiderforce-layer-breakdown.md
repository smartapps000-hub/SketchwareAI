# InsiderForce-style layer breakdown and 16:9 recipe (measured 5 Dec 2026)

Load with `real-human-editing.md` for any explainer, teaser or tutorial hook. Measurements and the study clip's facts: `video/docs/reference-insiderforce-agentvolt.md`.
The study clip is third-party: study only, never used in an edit; own brands only (rule 0c).

## Layer recipe (back to front)

1. **Canvas**: flat light grey (#F2F2F2 in the study clip, #F5F5F7 in our engine), edge to edge. Grid + vignette only behind the hero object (0 % behind text).
2. **Hero media**: one object per beat. It *morphs* into the next one inside the canvas; hard cuts are rare (14 in 122 s).
3. **Shadow**: tight contact shadow + long soft shadow down-right, no flat grey shape. Larger and softer while the object is close to the lens (entering), tighter on landing.
4. **Caption**: lower third (16:9: right side), one family, ink #111114; spoken words only; emphasis bold 1.22x from its first frame.
5. **List rows**: arrow + text rows that stack; earlier rows dim to ~35 % when the next arrives.
6. **Watermark**: bold, ~25 % ink, bottom-centre, constant.

## Motion numbers

| Move | Value |
|---|---|
| Tile / card entrance | critically damped spring f 1.73 Hz, zeta 1.0, scale 1.36 -> 1.0, ~0.9 s to settle, entry from an edge, never overshoot |
| Stack cadence | next element every 0.63 s (name tiles), 0.7 s for cards with more detail; each new one pushes the earlier ones back (dx -66 px, dy -18 px, scale -4.5 %, rot -1.6 deg per step at 1080p) |
| Caption word | appears on the spoken syllable: ~55 % grey, 0.2 em low, 88 % size -> ink, baseline, 100 %: `1 - exp(-t/0.15)` |
| Idle | nothing static: 2-4 px drift, a 3-4 % camera push over the scene |
| Transition | morph first; the one camera move is a whole-canvas blur while the next diagram builds |

## 16:9 rule

Media left (~40 % width), caption right, both centred vertically. Cards enter from the left, top or bottom edge, never across the text zone. Caption block <= 760 px wide at 88 px type.

## Sound (our own, never copied)

Voice first. Arrival = soft whoosh into a tonal hit locked to the landing frame (never before it); 0.3-0.5 s of silence before key reveals; music ducked under voice;
-14 LUFS / -1 dBTP. The study clip's own mix is not separable (voice-led, LRA 1.6 LU), so no effect from it is reused.

## Engine pieces

`src/engine/RefCaption.tsx` (measured caption), `src/scenes/PlpHook.tsx` (first 16:9 scene, composition `PlpHook`), `scripts/plp-render.py` (PixelLab `.plp` -> full-page PNG),
calendars in `public/assets/calendars/` (git-ignored; `scripts/fetch-sources.sh`).
