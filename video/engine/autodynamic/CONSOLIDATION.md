# V1–V9 preservation and active runtime coverage

**Scope:** available local guides, master prompts, reference packs and V9 talking kit. The separate source archive is lossless at the file-member level, not at the original ZIP container-byte level. Every archived member is indexed by version, source, original path, SHA-256 and size in `config/source_archive_manifest.json`. The archive includes searchable PDF text as a convenience; original PDFs preserve artwork. No claim is made that every historic instruction is implemented merely because its original document is archived.

| Scope | Preserved | Active or limitation |
|---|---|---|
| V1 original character concept and scenes | Guide + original prompt | 2D compositing; full body physics requires more artwork |
| V2–V4 assets, characters, staging and environments | Original guides, prompts, pack members | Original source logos, front layered rigs, print shop and studio; other angles require assets |
| V5 identity, materials, app registry, rights | 27 material channels, exact logo hashes and original rules | 5 source logos active; unapproved logos blocked. Chair colors independent. Other material masks and physical surfaces not implemented |
| V6 world, lens, lights, render profiles | Complete original JSON + guides | White/dark radial grid, 56px spacing, 224px crosses, depth/shadow approximations; physical lenses, ACES/AgX, 3D lighting remain reference-only |
| V7 acting and sound | Original pack/guide/prompt, audio sources and cue maps | Nine rasa cues; human mouth/eye/arm layers; actual voice selections depend on user-provided approved recordings; no automatic generation of named voices |
| V8 transparent cutouts | Original pack and cutout assets | V9 layered front actors reused, not newly generated identity |
| V9 contact writing, layering and timing | Original board proof, talking kit, code and specifications | Stroke reveal, contact-gated Foley, persistent surfaces, annotations, speech RMS gate, actor pivots, 1s BGM pre-rise/crossfade and voice ducking |

## Conflict resolution
- Latest user instruction requires Remotion-only CPU-compatible runtime. Older Blender/Cycles/Eevee and true 3D requirements remain explicitly archived as production reference, not active dependencies. Do not simulate rear view by mirroring a front logo.
- Latest V9 audio profile uses 0.03 speech gain, 0.05 pause/transition peak and a 1-second pre-rise. The legacy profile retains 0.02 speech gain. Both are gain multipliers, not LUFS. User-selected profile wins; never sum two BGM tracks above the total cap.
- Exact original logos win over any older AI-generated logo substitutions. Pending logos stay pending until source files and rights are approved.
- Human identity remains the V9 approximate puppet, not a certified face reconstruction. Samba is opt-in. Friend B requires distinct approved layered assets before release.
- Font skeletons are automatic centerline approximations, not authentic handwriting order. Use reviewed pen paths for release. Script/font availability is checked at compile time.
- Original 21+ action names, all nine rasas, camera labels, light temperatures/ratios, chair-year choices, audio and visual rules are retained in original source documents. The runtime registry exposes the available subset; unsupported motions, angle-specific performance, materials and production-only voice data must be supplied and validated rather than invented.

## V9.2 delta
Original V1–V9 content archive and V9.1 runtime are included inside the single master ZIP. Ordered Latin stroke library replaces font skeletons for supported text. Authored custom glyph banks supported; native Telugu/Hindi demo approximations remain explicitly flagged. Camera and phone keyframes, beat-driven pose selection, light direction and capture-scoped annotations are new active implementations, not verified physical 3D animation. Full historical runtime enforcement remains incomplete. See root VERIFICATION.md.

## Integration in this repository (15 Dec 2026)

The V9.2 pack's `video/engine/autodynamic/` was copied here (configs with the owner's name redacted) and extended. What is new
here, and what is **only** the pack's:

| Piece | Origin | State in this repository |
|---|---|---|
| `AutoBoardEngine.tsx`, `tools/handwriting.py`, `compile_*.py`, `validate_project.py`, examples | pack V9.2, unchanged | unit-tested (`npm run test:engines`: 14 core + 9 handwriting tests; `validate_project.py` 0 errors on the Sketchware example); **not rendered** in any video here |
| `AutoActorRig.tsx`, `AutoStageEngine.tsx`, `AutoAudioEngine.tsx`, `core.ts`, `motion.ts` | pack V9.2, unchanged | typechecked by `npm run typecheck`; not used by `RivalryStage` |
| `RigPuppet.tsx` | new here | the puppet Video #1 renders (layers, six mouth letters from the measured audio, blink, arm chains, seat glide, antics) |
| `AutoDialogueDirector.ts` | new here (Engine 3) | gap kinds and interruption; 768 golden rows equal `assemble.pick_gap` (`test-dialogue-director.cjs`) |
| `AutoStageDirector.ts` | new here (Engine 4) | open-floor seats, speaker / listener scale, antics, camera, one-line captions (`test-stage-director.cjs`) |
| `audioProfile.ts`, `../rivalry/audio-profile.json`, `../rivalry/audio_mix.py` | new here | Navarasa pre-rise and 2-3 % ducking; golden tests on both sides; the pack's synthesized beds are refused |

Run in `video/`: `npm run test:engines`, `npm run test:rivalry`, `npm run typecheck`, `npm run check:text`. The pack's own claim that
Remotion could not be installed does not apply here (Remotion 4.0.548 renders Video #1). Still not true of this repository either: no 3D
orbit, no walking, no phoneme lip-sync, no real hand-to-pen grip, no approved Friend B art, no real phone recordings.


## v1.6.0 additions (16 Dec 2026): environment, diagram and effect modules

| Piece | State |
|---|---|
| `RigPuppet.tsx` | rewritten: whole-body plate puppet (nod, breath, lean, slump, contact shadow, blink); the layered mouths / tears are gone |
| `Factory.tsx` | oblique 2.5D print-shop backdrop with walking workers and red / amber bottleneck tickets (crisis rasas) |
| `Teardown.tsx`, `Tinycharts.tsx`, `SeeCodeFlow.tsx`, `ShopCards.tsx` | exploded layers, hand-drawn compare chart, workflow diagram, order chat + thermal receipt |
| `EffectOverlays.tsx`, `Anima.ts`, `look.ts` | spotlight, to-do, toggles, glass widgets, orbit, match-cut; easing / draw-on / typed-text helpers; brand tokens |
| `AutoStageDirector.ts` | planning functions for all of the above (pure, tested); `AutoDialogueDirector.ts` gaps 120 ms (owner: no gaps) |

All of it is **original code**: no third-party tool, template or asset was used or copied; the skill names in the brief describe a
look, not a source. Not true of this repository either: no real 3D (the "3D" is 2.5D layering and CSS transforms), no phoneme lip-sync,
no facial-expression plates.

## v1.7.0 additions (16 Dec 2026)

Camera and blocking helpers in `AutoStageDirector.ts` (all pure, tested in `tests/test-stage-director.cjs`): `shopSeats`, `SHOP_X`, `INSERT_X`,
`CamXf`, `shotCam`, `blendCam`, `pushCam`, `walkForward`, `turnSquash`, `patMotion`, `rimLight`. `RigPuppet.tsx` no longer rotates (the test
reads the file with comments removed and fails on `rotate(`). `Factory.tsx`: blurred and warm print shop, readable ORDER BOARD, labels
`URGENT ORDER` / `1-DAY DEADLINE` / `PROOFING` / `READY`. Still true: no real 3D, no lip-sync, no facial-expression plates, and the comfort "hand"
is the plate's raised palm placed on the shoulder, not an articulated arm.
