// Timing of the Part 2 30 s preview (P2Preview30): pure data, no React. Every beat is derived from the approved voice's word
// times in props/p2-captions-v4.json (master clock: beat 1 voice = master, beats 3+ already shifted by timeline.shift_after_face_s),
// so the picture and the cue list (scripts/p2-preview30-cues.mjs -> out/p2preview30/cues.json) come from the same function.
import caps from "../../props/p2-captions-v4.json";
import type { HookCue } from "./p2HookTimes";

export type CapWord = { w: string; ms: number; me: number };
type Beat = { words: CapWord[] };
const B = (caps as unknown as { beats: Record<string, Beat> }).beats;
const TL = (caps as unknown as { timeline: { hook_voice_end_s: number; face_start_s: number; face_end_s: number } }).timeline;

export const PV_FPS = 60;
export const PV_FRAMES = 1800; // exactly 30.000 s
export const PV_SECONDS = PV_FRAMES / PV_FPS;
const fr = (s: number) => Math.round(s * PV_FPS);

// ------------------------------------------------------------------------------------------------ beat 1 (41 caption words)
// 0 Meeku 1 freega 2 calendar 3 designing 4 PLP 5 file 6 kavala? | 7 Ayithe 8 ee 9 video 10 ni 11 purthiga 12 chudandi! |
// 13 Mee 14 peru, 15 mee 16 branding 17 logo 18 tho | 19 2027 20 Premium 21 Universal 22 Calendar 23 ni | 24 mee 25 mobile 26 lone |
// 27 100% 28 free 29 files 30 tho 31 freega | 32 ela 33 create 34 chesukovalo 35 ee 36 simple 37 shortcut 38 steps 39 lo 40 chuddam.
export const HOOK_W: CapWord[] = B["1"].words.map((x) => ({ w: x.w, ms: x.ms, me: x.me }));
const EXPECT_HOOK = "Meeku freega calendar designing PLP file kavala? Ayithe ee video ni purthiga chudandi! Mee peru, mee branding logo tho 2027 Premium Universal Calendar ni mee mobile lone 100% free files tho freega ela create chesukovalo ee simple shortcut steps lo chuddam.";
if (HOOK_W.map((x) => x.w).join(" ") !== EXPECT_HOOK) throw new Error("p2Preview30Times: beat 1 caption words differ from the owner's line");

export const HPHASES = [
  { id: "A", from: 0, to: 6 },
  { id: "B", from: 7, to: 12 },
  { id: "C", from: 13, to: 18 },
  { id: "D", from: 19, to: 23 },
  { id: "E", from: 24, to: 26 },
  { id: "F", from: 27, to: 31 },
  { id: "G", from: 32, to: 40 },
] as const;

export const hook30Times = () => {
  const s = (i: number) => HOOK_W[i].ms;
  const e = (i: number) => HOOK_W[i].me;
  const ph = HPHASES.map((p) => s(p.from));
  const [, B0, C0, D0, E0, F0, G0] = ph;
  const logoLand = e(17);
  return {
    phaseStart: ph.map((x, k) => (k === 0 ? 0 : x)),
    hookEnd: TL.hook_voice_end_s, // 15.833
    cardIn: 0.05, // A: invoice callouts float in
    clockIn: 0.45,
    plpChip: s(4), // "PLP": the PLP FILE chip lights on the invoice
    cross1: s(6), // "kavala?": strike-through stroke 1
    cross2: s(6) + 0.2,
    flipA: B0 - 0.3, // invoice flips out before "Ayithe"
    watchIn: B0, // B: watch-it-all callout
    watchFill: [s(9), e(12)] as [number, number], // progress line fills from "video" to "chudandi!"
    watchOut: C0 - 0.12,
    nameChip: C0, // C: "Mee"
    nameFly: s(14) - 0.05, // "peru,"
    nameLand: e(14),
    oval: e(14) + 0.05,
    logoChip: s(16), // "branding"
    logoFly: s(17) - 0.2, // "logo"
    logoLand,
    camIn: C0,
    camOut: Math.max(D0 - 0.3, logoLand + 0.12),
    yearIn: D0, // D: 2027
    sweepGold: 0.35,
    riffleWord: s(20), // "Premium": first month sheet lands
    sweepSilver: s(21) - 0.05, // "Universal" (after the last sheet has landed)
    sheetOut: E0 - 0.45, // E: stack flips out, gone before the phone lands
    spin: E0 - 0.15,
    phoneLand: E0 + 0.35,
    badge: F0, // F: 100% free
    filesAt: s(29), // "files": recording 2 cuts in
    freegaAt: s(31),
    flipF: G0, // G: 360 flip, screen swaps to the real save menu
    steps: G0 + 0.15,
    stepLit: [s(36), s(37), s(38)], // simple, shortcut, steps
    arrow: s(36) - 0.4,
    tap: s(37),
    exportIn: s(37) + 0.25,
    end: e(40),
  };
};
export type Hook30T = ReturnType<typeof hook30Times>;

export type Ripple30 = { f: number; kind: "tap" | "drag"; on: "rec2" | "shot"; x: number; y: number; to?: [number, number]; until?: number; light: boolean; what: string };

export const hook30Master = () => {
  const T = hook30Times();
  const flight = 22;
  const stagger = 5;
  const riffleArrive = fr(T.riffleWord) - flight;
  const landings = [0, 1, 2, 3, 4].map((i) => riffleArrive + i * stagger + flight);
  const gridImpact = fr(T.spin + 0.65);
  // the owner's recordings, usable windows only (docs/p2-recording-segments.md): A05 (0:30-0:55) and A06-A09 (0:55-4:45)
  // are in recording A = 221241; rec2 is recording B = 222020 B02 (0:24-0:31 at 4x). Only ever sped up.
  const rec1 = { at: fr(T.spin), file: "assets/p2rec/screen-20261209-221241.mp4", fromSec: 42.3, rate: 4 }; // A05: Aug sheet zooms to the shop strip
  const rec2 = { at: fr(T.filesAt), file: "assets/p2rec/screen-20261209-222020.mp4", fromSec: 24.0, rate: 4 }; // B02: layers panel scrolling
  const flipHalf = fr(T.flipF + 0.65 / 2);
  const ripples: Ripple30[] = [
    { f: rec2.at + 2, kind: "tap", on: "rec2", x: 510, y: 170, light: false, what: "tap on PixelLab's layers icon (dark toolbar)" },
    { f: rec2.at + 18, kind: "drag", on: "rec2", x: 150, y: 820, to: [150, 520], until: fr(T.flipF) - 4, light: true, what: "touch-down + drag up the layers panel (light rows)" },
    { f: fr(T.tap), kind: "tap", on: "shot", x: 500, y: 296, light: true, what: "tap on 'save as image' (light menu)" },
  ];
  return {
    T,
    flight,
    stagger,
    riffleArrive,
    landings,
    gridImpact,
    gridStep: 3,
    gridHold: 8,
    pillAt: fr(T.badge),
    V: {
      rec1,
      rec2,
      flipHalf,
      ripples,
      logoSheen: [fr(0.3), fr(T.yearIn), fr(T.badge), fr(T.flipF + 0.8)],
      bezelShine: [fr(T.spin + 0.15), gridImpact, fr(T.flipF + 0.05)],
      invoiceIn: fr(T.cardIn),
      invoiceOut: fr(T.flipA),
      cIn: [fr(T.yearIn), fr(T.yearIn) + 8],
      monthChips: fr(T.yearIn) + 18,
      cOut: fr(T.badge) - 10,
      eIn: [fr(T.badge), fr(T.filesAt), fr(T.freegaAt)],
      eOut: fr(T.flipF) - 8,
      fIn: fr(T.steps),
      arrowDraw: fr(T.arrow),
      arrowDur: 44,
    },
  };
};
export type Hook30M = ReturnType<typeof hook30Master>;

// ------------------------------------------------------------------------------------------------ beat 2 (face clip)
export const FACE = { from: fr(TL.face_start_s), to: fr(TL.face_end_s), src: "assets/p2prev/face-intro-welcome-clean.mp4" }; // 966 -> 1173 (207 f)

// ------------------------------------------------------------------------------------------------ beat 3 (to "undi,")
// 0 Idi 1 2027 2 Telugu 3 Calendar 4 rendo 5 bhagam. | 6 July 7 nunchi 8 December 9 varaku 10 aaru 11 nelalu. |
// 12 Modati 13 bhagam 14 January 15 nunchi 16 June 17 video 18 card 19 lo 20 untadi. | 21 Inkoka 22 important 23 vishayam 24 undi,
export const VOICE_CUT_S = 29.476;
export const CTX_W: CapWord[] = B["3"].words.slice(0, 25).map((x) => ({ w: x.w, ms: x.ms, me: x.me }));
if (CTX_W.map((x) => x.w).join(" ") !== "Idi 2027 Telugu Calendar rendo bhagam. July nunchi December varaku aaru nelalu. Modati bhagam January nunchi June video card lo untadi. Inkoka important vishayam undi,")
  throw new Error("p2Preview30Times: beat 3 caption words differ from the owner's line");
export const CPHASES = [
  { id: "P", from: 0, to: 5 },
  { id: "M", from: 6, to: 11 },
  { id: "J", from: 12, to: 20 },
  { id: "I", from: 21, to: 24 },
] as const;

export const ctxTimes = () => {
  const s = (i: number) => CTX_W[i].ms;
  const e = (i: number) => CTX_W[i].me;
  return {
    stageIn: TL.face_end_s, // 19.55: the stage is back on the hard cut
    titleIn: s(0) - 0.05, // "Idi": PART 2 title
    yearAt: s(1),
    partAt: s(4), // "rendo": the 2 badge
    // six landings evenly from "July" to "December" in frames (Jul on "July", Dec on "December"); the scene uses the same formula
    monthLand: [0, 1, 2, 3, 4, 5].map((i) => Math.round(fr(s(6)) + ((fr(s(8)) - fr(s(6))) * i) / 5)),
    decAt: s(8),
    sixAt: s(10), // "aaru": 6 MONTHS counter
    p1In: s(12), // "Modati": PART 1 card slides in
    janAt: s(14),
    junAt: s(16),
    cardAt: s(17), // "video card": the card motif's info dot pulses
    bubbleIn: s(21) - 0.1, // "Inkoka": comment bubble
    importantAt: s(22),
    undiEnd: e(24),
    clearFrom: VOICE_CUT_S + 0.05,
    clearTo: 29.88,
  };
};
export type CtxT = ReturnType<typeof ctxTimes>;

// ------------------------------------------------------------------------------------------------ SFX cue list (same schema as cues_v2.json)
// One cue per motion, at (never before) the frame its picture event starts. Gains are dB UNDER the voice (>= 6).
export const preview30Cues = (): HookCue[] => {
  const M = hook30Master();
  const T = M.T;
  const V = M.V;
  const X = ctxTimes();
  const f2s = (f: number) => Math.round((f / PV_FPS) * 1000) / 1000;
  const ceilS = (s: number) => f2s(Math.ceil(s * PV_FPS - 1e-6)); // a time snapped to the next frame (sound never leads)
  const c = (t: number, kind: HookCue["kind"], what: string, file: string, gain: number, formula: string): HookCue => ({ t: ceilS(t), kind, what, file, gain_db_under_voice: gain, formula });
  const k = (f: number, kind: HookCue["kind"], what: string, file: string, gain: number, formula: string): HookCue => ({ t: f2s(f), kind, what, file, gain_db_under_voice: gain, formula });
  const months = ["Jul", "Sep", "Oct", "Nov", "Dec"];
  const files = ["paper_page_flip.mp3", "paper_flip_2.wav", "paper_slide.mp3", "paper_flip_2.wav", "paper_page_flip.mp3"];
  const cues: HookCue[] = [
    k(V.invoiceIn, "pop", "A: slim glass invoice callouts float in (prices Rs ????)", "pop_up_1.wav", 16, "0.05 s"),
    c(T.clockIn, "pop", "A: WAIT • PAY clock chip pops", "pop_up_1.wav", 15, "0.45"),
    c(T.plpChip, "pop", "A: PLP FILE chip lights", "pop_up_1.wav", 17, "words1[4].ms"),
    c(T.cross1, "chalk_scribble", "A: strike-through stroke 1 on 'kavala?'", "chalk_slide.mp3", 10, "words1[6].ms"),
    c(T.cross2, "chalk_scribble", "A: strike-through stroke 2", "chalk_slide.mp3", 11, "words1[6].ms + 0.2"),
    k(V.invoiceOut, "whoosh", "A->B: invoice callouts flip out", "swipe_1.wav", 16, "words1[7].ms - 0.3"),
    c(T.watchIn, "pop", "B: 'watch it to the end' callout in", "pop_up_1.wav", 15, "words1[7].ms"),
    c(T.watchFill[0], "whoosh", "B: progress line fills to 100 %", "swipe_1.wav", 18, "words1[9].ms"),
    c(T.nameChip, "pop", "C: shop-name chip pops; camera push onto the strip", "pop_up_1.wav", 14, "words1[13].ms"),
    c(T.camIn, "whoosh", "C: camera push-in on the shop strip (0.65 s)", "whoosh_deep_5.wav", 16, "words1[13].ms"),
    c(T.nameFly, "whoosh", "C: name chip flies onto the strip", "swipe_1.wav", 12, "words1[14].ms - 0.05"),
    c(T.nameLand, "click", "C: name lands on the strip (2-frame hit-stop)", "click_mech_5.wav", 10, "words1[14].me"),
    c(T.oval, "chalk_scribble", "C: loop oval round the printed name (0.8 s)", "chalk_slide.mp3", 12, "words1[14].me + 0.05"),
    c(T.logoChip, "pop", "C: logo chip pops", "pop_up_1.wav", 14, "words1[16].ms"),
    c(T.logoFly, "whoosh", "C: logo chip flies into the shape22 frame", "swipe_1.wav", 12, "words1[17].ms - 0.2"),
    c(T.logoLand, "click", "C: logo lands (2-frame hit-stop)", "click_mech_5.wav", 10, "words1[17].me"),
    c(T.camOut, "whoosh", "C->D: camera pulls back (0.6 s)", "swipe_1.wav", 15, "max(words1[19].ms - 0.3, words1[17].me + 0.12)"),
    ...V.cIn.map((f, i) => k(f, "pop", `D: slim callout ${["'2027 · Premium Universal'", "'July - December · Part 2'"][i]} in`, "pop_up_1.wav", 16, `words1[19].ms${i ? " + 8 f" : ""}`)),
    k(V.monthChips, "pop", "D: month chip row JUL-DEC appears (AUG lit)", "pop_up_1.wav", 18, "words1[19].ms + 18 f"),
    k(M.riffleArrive, "riffle", "D: month stack starts flying in from the right (5 sheets, 5 f stagger)", "paper_slide.mp3", 15, `words1[20].ms*60 - ${M.flight} f`),
    ...M.landings.map((f, i) => k(f, "paper_land", `D: ${months[i]} sheet lands (contact shadow tightens)`, files[i], [12, 14, 13, 15, 11][i], `words1[20].ms*60 + ${i * M.stagger} f`)),
    c(T.sheetOut, "paper_flip", "D->E: sheet stack flips out left (0.4 s)", "paper_flip_1.wav", 12, "words1[24].ms - 0.45"),
    c(T.spin, "spin", "E: phone edge-spin entrance (1.0 s)", "spin_flip_1.wav", 10, "words1[24].ms - 0.15"),
    c(T.spin, "whoosh", "E: deep whoosh under the spin", "whoosh_deep_5.wav", 14, "words1[24].ms - 0.15"),
    k(V.rec1.at, "whoosh", "E: real PixelLab recording A05 (221241 0:42.3, 4x) on the phone screen", "swipe_1.wav", 20, "words1[24].ms - 0.15"),
    c(T.phoneLand, "click", "E: phone settles (2-frame hit-stop)", "click_mouse_3.wav", 15, "words1[24].ms + 0.35"),
    k(M.gridImpact, "grid_impact", "E: grid heads reach the phone border on its landing (one-shot, then reverse)", "whoosh_deep_5.wav", 16, "words1[24].ms - 0.15 + 0.65"),
    k(M.pillAt, "pill", "F: black pill opens behind the caption '100% free'", "swipe_1.wav", 17, "words1[27].ms"),
    ...V.eIn.map((f, i) => k(f, "pop", `F: slim callout ${["'PLP files'", "'4K PNG'", "'Rs 0'"][i]} in`, "pop_up_1.wav", 16, ["words1[27].ms", "words1[29].ms", "words1[31].ms"][i])),
    k(V.rec2.at, "whoosh", "F: real PixelLab recording B02 (222020 0:24.0, 4x, layers panel) cuts in", "swipe_1.wav", 19, "words1[29].ms"),
    k(V.eOut, "whoosh", "F->G: F callouts slide out", "swipe_1.wav", 17, "words1[32].ms - 8 f"),
    c(T.flipF, "spin", "G: phone 360 flip (0.65 s)", "spin_flip_2.wav", 11, "words1[32].ms"),
    k(V.flipHalf, "click", "G: screen swaps to PixelLab's real save menu at the flip's half", "click_mouse_3.wav", 18, "words1[32].ms + 0.325"),
    k(V.fIn, "pop", "G: slim step callouts 1 Download / 2 Edit / 3 4K Print in", "pop_up_1.wav", 15, "words1[32].ms + 0.15"),
    ...T.stepLit.map((s0, i) => c(s0, "click", `G: step ${i + 1} lights (${["DOWNLOAD", "EDIT", "4K PRINT"][i]})`, "click_mouse_3.wav", 14, `words1[${36 + i}].ms`)),
    k(V.arrowDraw, "chalk_scribble", "G: dashed loop arrow draws on toward 'save as image' (44 f)", "chalk_slide.mp3", 13, "words1[36].ms - 0.4"),
    ...V.ripples.map((r) => k(r.f, "click", `ripple: ${r.what}`, r.kind === "drag" ? "click_mouse_3.wav" : "click_mouse_1.wav", r.on === "shot" ? 9 : 14, r.on === "shot" ? "words1[37].ms" : `words1[29].ms + ${r.f - V.rec2.at} f`)),
    c(T.exportIn, "pop", "G: PixelLab's real export dialog (png, ultra) appears", "pop_up_1.wav", 15, "words1[37].ms + 0.25"),
    ...V.logoSheen.map((f, i) => k(f, "shimmer", `silver sheen pass ${i + 1} over the PixelLab logo (0.9 s)`, "swipe_1.wav", 22, ["0.3 s", "words1[19].ms", "words1[27].ms", "words1[32].ms + 0.8"][i])),
    ...V.bezelShine.map((f, i) => k(f, "edge_shine", `specular edge shine sweeps the silver phone rail (${["spin", "landing", "360 flip"][i]})`, "swipe_1.wav", 21, ["words1[24].ms", "grid impact", "words1[32].ms + 0.05"][i])),
    // beat 2: hard cuts only, no SFX on his face (his own voice carries it)
    // beat 3
    c(X.titleIn, "whoosh", "3: PART 2 title rises", "swipe_1.wav", 16, "words3[0].ms - 0.05"),
    c(X.partAt, "pop", "3: kumkum '2' badge stamps on 'rendo'", "pop_up_1.wav", 14, "words3[4].ms"),
    ...X.monthLand.map((f0, i) => k(f0, "paper_land", `3: ${["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]} sheet lands in the 3x2 grid (contact shadow tightens)`, i % 2 ? "paper_flip_2.wav" : "paper_page_flip.mp3", 13 + (i % 2), `words3[6].ms*60 + ${i}/5 * (words3[8].ms - words3[6].ms)*60`)),
    c(X.sixAt, "pop", "3: 6 MONTHS counter", "pop_up_1.wav", 15, "words3[10].ms"),
    c(X.p1In, "whoosh", "3: PART 1 · JAN-JUN paper card slides in", "paper_slide.mp3", 13, "words3[12].ms"),
    c(X.cardAt, "click", "3: info dot on the video-card motif pulses", "click_mouse_1.wav", 14, "words3[17].ms"),
    c(X.bubbleIn, "pop", "3: comment bubble pops", "pop_up_1.wav", 14, "words3[21].ms - 0.1"),
    c(X.importantAt, "pop", "3: kumkum '!' badge on 'important'", "pop_up_1.wav", 15, "words3[22].ms"),
    c(X.clearFrom, "whoosh", "3: picture clears gently (end of preview)", "swipe_1.wav", 18, "voice cut 29.476 + 0.05"),
  ];
  return cues.sort((a, b) => a.t - b.t);
};
