// Timing of the Part 2 `p2-hook` (pure data, no React): every picture beat is derived from the voice's word times by word
// index, so the scene (scenes/P2HookPreview.tsx) and the SFX cue list (scripts/p2-hook-cues.mjs -> out/p2hook-preview/cues.json)
// come from the same function and both follow a regenerated voice.
import defaults from "../../props/p2-hook-preview.json";

export type HookWord = { w: string; phon: string; s: number; e: number };
export type P2HookProps = { words: HookWord[]; free: Array<[number, number]> };

/** The only hard-coded times: the 9 Dec word times, used when a prop is missing. */
export const P2_HOOK_DEFAULT: P2HookProps = defaults as unknown as P2HookProps;

// ------------------------------------------------------------------------------------------------ timing (by word index)
// phrase -> inclusive word index range of the 33 caption words (the owner's Tanglish line; index map = GROUPS in
// video/scripts/p2-hook-props.py):
//  0 Designerla 1 chuttu 2 tirige 3 pani 4 lekunda, | 5 mee 6 peru, 7 mee 8 branding 9 logo 10 tho | 11 2027 12 Premium
// 13 Universal 14 Calendar 15 ni | 16 mee 17 mobile 18 lone | 19 100% 20 free 21 files 22 tho 23 freega | 24 ela 25 create
// 26 chesukovalo 27 ee 28 simple 29 shortcut 30 steps 31 lo 32 chuddam.
export const PHASES = [
  { id: "A", from: 0, to: 4 }, // Designerla chuttu tirige pani lekunda,
  { id: "B", from: 5, to: 10 }, // mee peru, mee branding logo tho
  { id: "C", from: 11, to: 15 }, // 2027 Premium Universal Calendar ni
  { id: "D", from: 16, to: 18 }, // mee mobile lone
  { id: "E", from: 19, to: 23 }, // 100% free files tho freega
  { id: "F", from: 24, to: 32 }, // ela create chesukovalo ee simple shortcut steps lo chuddam.
] as const;

export const HOOK_WORDS = 33;

/** Every picture beat, derived from the word times. cues.json is generated from the same function
 *  (scripts/p2-hook-cues.mjs), so the cue list can be recomputed whenever the voice changes. */
export const hookTimes = (props: P2HookProps) => {
  const W = props.words.length >= HOOK_WORDS ? props.words : P2_HOOK_DEFAULT.words;
  const s = (i: number) => W[i].s;
  const e = (i: number) => W[i].e;
  const free = props.free.length ? props.free : P2_HOOK_DEFAULT.free;
  const ph = PHASES.map((p) => s(p.from));
  const [, B0, C0, D0, E0, F0] = ph;
  const logoLand = e(9); // end of "logo"
  const tap = s(29); // "shortcut"
  const T = {
    phaseStart: ph.map((x, k) => (k === 0 ? 0 : x)),
    cardIn: 0.05, // A: invoice card blur-in
    clockIn: 0.45,
    cross1: s(3), // "pani (lekunda)": first scribble stroke
    cross2: s(3) + 0.2,
    flipA: B0 - 0.3, // A -> B 3D flip of the invoice card (0.3 s)
    nameChip: B0, // shop-name chip pops in on "mee"
    nameFly: s(6) - 0.05, // "peru": flies onto the strip
    nameLand: e(6), // lands on the strip (hit-stop 2 frames)
    oval: e(6) + 0.05, // loop oval draws round the printed name (0.8 s)
    logoChip: s(8), // logo chip pops in on "branding"
    logoFly: s(9) - 0.2, // "logo"
    logoLand,
    camIn: B0, // camera push onto the strip (0.65 s)
    camOut: Math.max(C0 - 0.3, logoLand + 0.12), // pull back (0.6 s), never before the logo has landed
    yearIn: C0,
    sweepGold: C0 + 0.05,
    riffle: [0, 1, 2, 3, 4].map((i) => s(12) + i * 0.16), // "Premium": tak-tak-tak, 5 cards
    sweepSilver: s(14) + 0.05, // "Calendar"
    sheetOut: D0 - 0.45, // the sheet stack flips out left (0.4 s), gone before the phone lands
    spin: D0 - 0.15, // phone edge-spin entrance (1.0 s)
    phoneLand: D0 + 0.35,
    badge: E0, // 100% FREE badge pops
    free,
    flipF: F0, // "ela": phone 360 flip, screen swaps (layers panel -> save menu) at the half (0.65 s)
    steps: F0 + 0.15,
    stepLit: [s(28), s(29), s(30)], // simple, shortcut, steps
    arrow: s(28) - 0.4, // white pointer arrow draws on toward "save as image" (0.7 s)
    tap, // finger tap on "save as image"
    exportIn: tap + 0.25, // real export dialog screenshot (06) replaces the menu (0.12 s cut)
    end: e(32),
  };
  return T;
};


// ------------------------------------------------------------------------------------------------ SFX cue list
// One cue per motion, at the frame the motion starts (sound never leads its visual). Files: public/assets/p2hook/sfx/
// (the owner's own pack, gitignored). `formula` names the word time each cue is derived from, so the list can be
// recomputed after the voice is regenerated: node scripts/p2-hook-cues.mjs [props.json] > out/p2hook-preview/cues.json
export type HookCue = { t: number; kind: "whoosh" | "paper_flip" | "riffle" | "paper_land" | "chalk_scribble" | "click" | "pop" | "spin" | "grid_impact" | "pill" | "shimmer" | "edge_shine"; what: string; file: string; gain_db_under_voice: number; formula: string };

export const hookCues = (props: P2HookProps): HookCue[] => {
  const T = hookTimes(props);
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const c = (t: number, kind: HookCue["kind"], what: string, file: string, gain: number, formula: string): HookCue => ({ t: r3(t), kind, what, file, gain_db_under_voice: gain, formula });
  const cues: HookCue[] = [
    c(T.cardIn, "paper_flip", "A: invoice card slides in (blur-in)", "paper_slide.mp3", 14, "0.05"),
    c(T.clockIn, "pop", "A: WAIT • PAY clock chip pops", "pop_up_1.wav", 15, "0.45"),
    c(T.cross1, "chalk_scribble", "A: strike-through stroke 1 on 'pani'", "chalk_slide.mp3", 10, "words[3].s"),
    c(T.cross2, "chalk_scribble", "A: strike-through stroke 2", "chalk_slide.mp3", 11, "words[3].s + 0.2"),
    c(T.flipA, "paper_flip", "A->B: 3D flip of the invoice card (0.3 s)", "flip.wav", 12, "words[5].s - 0.3"),
    c(T.nameChip, "pop", "B: shop-name chip pops; camera push onto the strip starts", "pop_up_1.wav", 14, "words[5].s"),
    c(T.camIn, "whoosh", "B: camera push-in on the shop strip (0.65 s)", "whoosh_deep_5.wav", 16, "words[5].s"),
    c(T.nameFly, "whoosh", "B: name chip flies onto the strip", "swipe_1.wav", 12, "words[6].s - 0.05"),
    c(T.nameLand, "click", "B: name lands on the strip (2-frame hit-stop)", "click_mech_5.wav", 10, "words[6].e"),
    c(T.oval, "chalk_scribble", "B: hand-drawn loop oval round the name (0.8 s)", "chalk_slide.mp3", 12, "words[6].e + 0.05"),
    c(T.logoChip, "pop", "B: logo chip pops", "pop_up_1.wav", 14, "words[8].s"),
    c(T.logoFly, "whoosh", "B: logo chip flies into the shape22 frame", "swipe_1.wav", 12, "words[9].s - 0.2"),
    c(T.logoLand, "click", "B: logo lands (2-frame hit-stop)", "click_mech_5.wav", 10, "words[9].e"),
    c(T.camOut, "whoosh", "B->C: camera pulls back (0.6 s)", "swipe_1.wav", 15, "max(words[11].s - 0.3, words[9].e + 0.12)"),
    c(T.yearIn, "pop", "C: 2027 hero rises", "pop_up_1.wav", 14, "words[11].s"),
    ...T.riffle.map((r, i) => c(r, "riffle", `C: riffle card ${i + 1} of 5 (${["Jul", "Sep", "Oct", "Nov", "Dec"][i]}) snaps onto the stack`, i % 2 ? "paper_flip_2.wav" : "paper_page_flip.mp3", 11, `words[12].s + ${i} * 0.16`)),
    c(T.sheetOut, "paper_flip", "C->D: sheet stack flips out left (0.4 s)", "paper_flip_1.wav", 12, "words[16].s - 0.45"),
    c(T.spin, "spin", "D: phone edge-spin entrance (1.0 s)", "spin_flip_1.wav", 10, "words[16].s - 0.15"),
    c(T.spin, "whoosh", "D: deep whoosh under the spin", "whoosh_deep_5.wav", 14, "words[16].s - 0.15"),
    c(T.phoneLand, "click", "D: phone settles (2-frame hit-stop)", "click_mouse_3.wav", 15, "words[16].s + 0.35"),
    c(T.badge, "pop", "E: 100% FREE badge pops (spring 0 -> 1.1 -> 1)", "pop_up_1.wav", 11, "words[19].s"),
    ...T.free.map(([f0], i) => c(f0, "pop", `E: dual-ring pulse ${i + 1} on 'free'`, "pop_up_1.wav", 16, `free[${i}][0]`)),
    c(T.flipF, "spin", "F: phone 360 flip, screen swaps to PixelLab's real save menu (0.65 s)", "spin_flip_2.wav", 11, "words[24].s"),
    c(T.steps, "pop", "F: Download -> Edit -> 4K Print tiles pop", "pop_up_1.wav", 15, "words[24].s + 0.15"),
    ...T.stepLit.map((s0, i) => c(s0, "click", `F: step ${i + 1} lights (${["DOWNLOAD", "EDIT", "4K PRINT"][i]})`, "click_mouse_3.wav", 14, `words[${28 + i}].s`)),
    c(T.arrow, "chalk_scribble", "F: white pointer arrow draws on toward 'save as image' (0.7 s)", "chalk_slide.mp3", 12, "words[28].s - 0.4"),
    c(T.tap, "click", "F: finger tap on 'save as image' (ripple)", "click_mouse_1.wav", 9, "words[29].s"),
    c(T.exportIn, "pop", "F: PixelLab's real export dialog (png, ultra) appears", "pop_up_1.wav", 15, "words[29].s + 0.25"),
  ];
  return cues.sort((a, b) => a.t - b.t);
};


// ------------------------------------------------------------------------------------------------ P2HookMaster (Motion Master)
// Extra beats of the 1080p60 master (scenes/P2HookMaster.tsx), still derived from the same word times. Frames at 60 fps.
export const MASTER_FPS = 60;
export const masterTimes = (props: P2HookProps) => {
  const T = hookTimes(props);
  const W = props.words.length >= HOOK_WORDS ? props.words : P2_HOOK_DEFAULT.words;
  const fr = (sec: number) => Math.round(sec * MASTER_FPS);
  const flight = 22; // PaperStack flight frames
  const stagger = 5; // 3-6 f at 60 fps
  const riffleArrive = fr(W[12].s) - flight; // the first sheet lands on "Premium"
  const landings = [0, 1, 2, 3, 4].map((i) => riffleArrive + i * stagger + flight);
  return {
    T,
    flight,
    stagger,
    riffleArrive,
    landings, // frame each month sheet lands (contact shadow tight)
    // grid heads reach the phone's border on its TRUE landing: the edge-spin (1.0 s from T.spin, ease 0.16,1,0.3,1) has
    // < 2 deg of turn and < 4 px of travel left 0.65 s in (f483 on the 9 Dec voice), 0.15 s after the preview's hit-stop
    gridImpact: fr(T.spin + 0.65),
    gridStep: 3,
    gridHold: 8,
    pillAt: fr(W[19].s), // black pill behind "100% free" opens with the word "100%"
    v2: masterV2(T, W, fr, fr(T.spin + 0.65)),
  };
};

// ------------------------------------------------------------------------------------------------ v2 (owner's list, 9 Dec 2026)
// Every new visual event of P2HookMaster v2, in frames at 60 fps, from the same word times. Recordings: the owner's own
// PixelLab screen recordings (public/assets/p2rec/, gitignored), SAFE windows only (221241 0:30-0:50, 222020 0:05-0:35).
// Ripple x / y are in recording pixels (576 x 1280) or, for the save menu, screenshot pixels (1080 x 2016).
export type V2Ripple = { f: number; kind: "tap" | "drag"; on: "rec2" | "shot"; x: number; y: number; to?: [number, number]; until?: number; light: boolean; what: string };
const masterV2 = (T: ReturnType<typeof hookTimes>, W: HookWord[], fr: (s: number) => number, gridImpact: number) => {
  const rec1 = { at: fr(T.spin), file: "assets/p2rec/screen-20261209-221241.mp4", fromSec: 42.3, rate: 4 }; // Aug sheet zooming to the SHOP NAME strip
  const rec2 = { at: fr(W[21].s), file: "assets/p2rec/screen-20261209-222020.mp4", fromSec: 24.0, rate: 4 }; // layers panel scrolling
  const flipHalf = fr(T.flipF + 0.65 / 2);
  const ripples: V2Ripple[] = [
    { f: rec2.at + 2, kind: "tap", on: "rec2", x: 510, y: 170, light: false, what: "tap on PixelLab's layers icon (dark toolbar)" },
    { f: rec2.at + 18, kind: "drag", on: "rec2", x: 150, y: 820, to: [150, 520], until: fr(T.flipF) - 4, light: true, what: "touch-down + drag up the layers panel (light rows)" },
    { f: fr(T.tap), kind: "tap", on: "shot", x: 500, y: 296, light: true, what: "tap on 'save as image' (light menu)" },
  ];
  return {
    rec1,
    rec2,
    flipHalf,
    ripples,
    logoSheen: [fr(0.3), fr(T.yearIn), fr(T.badge), fr(T.flipF + 0.8)], // silver sheen passes over the PixelLab logo (0.9 s)
    bezelShine: [fr(T.spin + 0.15), gridImpact, fr(T.flipF + 0.05)], // specular edge shine across the silver rail (0.75 s)
    invoiceIn: fr(T.cardIn),
    invoiceOut: fr(T.flipA),
    cIn: [fr(T.yearIn), fr(T.yearIn) + 8], // 2027 callout, JULY-DECEMBER callout
    monthChips: fr(T.yearIn) + 18, // the month chip row (AUG lit at once, the others on their sheet landings)
    cOut: fr(T.badge) - 10,
    eIn: [fr(T.badge), fr(W[21].s), fr(W[23].s)], // PLP FILES, 4K PNG, Rs 0
    eOut: fr(T.flipF) - 8,
    fIn: fr(T.steps),
    arrowDraw: fr(T.arrow),
    arrowDur: 44,
  };
};

/** Cue list of the master: the preview's cues with the riffle replaced by the PaperStack landings, plus the grid impact
 *  and the caption pill. Same schema as hookCues; every t is >= the frame its picture event starts. */
export const masterCues = (props: P2HookProps): HookCue[] => {
  const M = masterTimes(props);
  const f2s = (f: number) => Math.round((f / MASTER_FPS) * 1000) / 1000;
  // v2 drops the cues of the replaced visuals (hero 2027, 100% FREE badge + its ring pulses, step tiles, straight arrow, old tap)
  const dropped = ["C: 2027 hero", "E: 100% FREE badge", "E: dual-ring pulse", "F: Download", "F: white pointer arrow", "F: finger tap"];
  const base = hookCues(props).filter((c) => c.kind !== "riffle" && !dropped.some((d) => c.what.startsWith(d)));
  const files = ["paper_page_flip.mp3", "paper_flip_2.wav", "paper_slide.mp3", "paper_flip_2.wav", "paper_page_flip.mp3"];
  const gains = [12, 14, 13, 15, 11];
  const extra: HookCue[] = [
    { t: f2s(M.riffleArrive), kind: "riffle", what: "C: month stack starts flying in from the right (5 sheets, 5 f stagger)", file: "paper_slide.mp3", gain_db_under_voice: 15, formula: `words[12].s*60 - ${M.flight} f` },
    ...M.landings.map((f, i) => ({ t: f2s(f), kind: "paper_land" as const, what: `C: ${["Jul", "Sep", "Oct", "Nov", "Dec"][i]} sheet lands (contact shadow tightens)`, file: files[i], gain_db_under_voice: gains[i], formula: `words[12].s*60 + ${i * M.stagger} f` })),
    { t: f2s(M.gridImpact), kind: "grid_impact", what: "D: grid heads (R, U, D) reach the phone border on its landing (one-shot, then reverse)", file: "whoosh_deep_5.wav", gain_db_under_voice: 16, formula: "words[16].s - 0.15 + 0.65 (spin settled)" },
    { t: f2s(M.pillAt), kind: "pill", what: "E: black pill opens left -> right behind the caption '100% free'", file: "swipe_1.wav", gain_db_under_voice: 17, formula: "words[19].s" },
  ];
  const V = M.v2;
  const k = (f: number, kind: HookCue["kind"], what: string, file: string, gain: number, formula: string): HookCue => ({ t: f2s(f), kind, what, file, gain_db_under_voice: gain, formula });
  const v2: HookCue[] = [
    ...V.logoSheen.map((f, i) => k(f, "shimmer", `v2: silver sheen pass ${i + 1} over the PixelLab logo (0.9 s)`, "swipe_1.wav", 22, ["0.3 s", "words[11].s", "words[19].s", "words[24].s + 0.8"][i])),
    ...V.bezelShine.map((f, i) => k(f, "edge_shine", `v2: specular edge shine sweeps the silver phone rail (${["spin", "landing", "360 flip"][i]})`, "swipe_1.wav", 21, ["words[16].s - 0", "grid impact", "words[24].s + 0.05"][i])),
    k(V.invoiceIn, "pop", "v2 A: slim glass invoice callouts float in (prices shown as Rs ????)", "pop_up_1.wav", 16, "0.05 s"),
    k(V.invoiceOut, "whoosh", "v2 A->B: invoice callouts flip out", "swipe_1.wav", 16, "words[5].s - 0.3"),
    ...V.cIn.map((f, i) => k(f, "pop", `v2 C: slim callout ${["'2027 · Premium Universal'", "'July - December · Part 2'"][i]} in`, "pop_up_1.wav", 16, `words[11].s${i ? " + 8 f" : ""}`)),
    k(V.monthChips, "pop", "v2 C: month chip row JUL-DEC appears (AUG lit)", "pop_up_1.wav", 18, "words[11].s + 18 f"),
    k(V.cOut, "whoosh", "v2 C/D->E: C callouts slide out", "swipe_1.wav", 17, "words[19].s - 10 f"),
    ...V.eIn.map((f, i) => k(f, "pop", `v2 E: slim callout ${["'PLP files'", "'4K PNG'", "'Rs 0'"][i]} in`, "pop_up_1.wav", 16, ["words[19].s", "words[21].s", "words[23].s"][i])),
    k(V.eOut, "whoosh", "v2 E->F: E callouts slide out", "swipe_1.wav", 17, "words[24].s - 8 f"),
    k(V.fIn, "pop", "v2 F: slim step callouts 1 Download / 2 Edit / 3 4K Print in", "pop_up_1.wav", 15, "words[24].s + 0.15"),
    k(V.arrowDraw, "chalk_scribble", "v2 F: dashed loop arrow draws on (stroke-dashoffset, 44 f) toward 'save as image'", "chalk_slide.mp3", 13, "words[28].s - 0.4"),
    k(V.rec1.at, "whoosh", "v2 D: real PixelLab recording 221241 (0:42.3, 4x) starts on the phone screen", "swipe_1.wav", 20, "words[16].s - 0.15"),
    k(V.rec2.at, "whoosh", "v2 E: real PixelLab recording 222020 (0:24.0, 4x, layers panel) cuts in", "swipe_1.wav", 19, "words[21].s"),
    k(V.flipHalf, "click", "v2 F: screen swaps to PixelLab's real save menu at the flip's half", "click_mouse_3.wav", 18, "words[24].s + 0.325"),
    ...V.ripples.map((r) => k(r.f, "click", `v2 ripple: ${r.what}`, r.kind === "drag" ? "click_mouse_3.wav" : "click_mouse_1.wav", r.on === "shot" ? 9 : 14, r.on === "shot" ? "words[29].s" : `words[21].s + ${r.f - V.rec2.at} f`)),
  ];
  return [...base, ...extra, ...v2].sort((a, b) => a.t - b.t);
};
