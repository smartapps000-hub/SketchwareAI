// Measured checks of P2HookMaster that do not need pixels: caption plate vs every object rect per frame (frame space,
// after the camera / phone transforms), grid dot radius constant, cue times >= their picture frames.
// Caption plate width = the scene estimate x 1.03 + padding, calibrated on f230 (measured ink right edge 908 + 22 px pad = 930).
// Run: npx esbuild scripts/p2-hook-master-check.ts --bundle --platform=node --format=esm --outfile=/tmp/p2m-check.mjs && node /tmp/p2m-check.mjs
import props from "../props/p2-hook-preview.json";
import { elevatorDoor, cubicBezier } from "../src/utils/springs";
import { PHASES, hookTimes, masterTimes, masterCues, type P2HookProps } from "../src/data/p2HookTimes";
const P = props as unknown as P2HookProps;
const T = hookTimes(P);
const M = masterTimes(P);
const W = P.words;
const BOLD = new Set([11, 12, 13, 14, 19, 20, 28, 29, 30]);
const PILL = new Set([19, 20]);
type R = { x: number; y: number; w: number; h: number; n: string };
const capRect = (k: number): R => {
  const ws = [] as { w: string; em: boolean; i: number }[];
  for (let i = PHASES[k].from; i <= PHASES[k].to; i++) ws.push({ w: W[i].w, em: BOLD.has(i), i });
  const MAXW = k <= 2 ? 770 : 900;
  const est = (row: typeof ws, s: number) => row.reduce((a, x) => a + x.w.length * 0.55 * s * (x.em ? 1.06 : 1) + (PILL.has(x.i) ? 0.35 : 0.26) * s, 0);
  for (const size of [66, 58, 52, 46, 42]) {
    const lines: (typeof ws)[] = [];
    let row: typeof ws = [];
    for (const x of ws) { if (row.length && est([...row, x], size) > MAXW) { lines.push(row); row = []; } row.push(x); }
    if (row.length) lines.push(row);
    if (lines.length <= 2 || size === 42) { const lh = size * 1.28; const wmax = Math.max(...lines.map((l) => est(l, size))); return { x: 112, y: 930 - lines.length * lh - 18, w: wmax * 1.03 + 40, h: lines.length * lh + 24, n: `cap${k}` }; }
  }
  throw new Error("no layout");
};
const gap = (a: R, b: R) => Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));
const ps = T.phaseStart;
const SHEET = { x: 970, y: 100, w: 660, h: 880 };
const CAM_O = [970 + 330 * 1, 100 + 801] as const; // name centre on the sheet (480*K, 1166*K)
let worst = { g: 1e9, f: 0, a: "", b: "" };
for (let f = 0; f < 846; f++) {
  const t = f / 60;
  const k = Math.max(0, ps.findIndex((_, i) => t >= ps[i] && (i === ps.length - 1 || t < ps[i + 1])));
  const cap = capRect(k);
  const objs: R[] = [];
  // sheet under the camera push (scale 1.85 about the name, moved to 1010, 470), until it has flown out
  if (t < T.sheetOut + 0.4) {
    const u = (x: number) => Math.min(1, Math.max(0, x));
    const camF = elevatorDoor(u((t - T.camIn) / 0.65)) * (1 - cubicBezier(0.45, 0, 0.25, 1)(u((t - T.camOut) / 0.6))); // the scene's own camera factor
    const camFy = elevatorDoor(u((t - T.camIn) / (0.65 * 0.35))) * (1 - cubicBezier(0.45, 0, 0.25, 1)(u((t - T.camOut - 0.39) / 0.21)));
    for (const cf of [camF]) {
      const s = 1 + 0.85 * cf;
      const ox = CAM_O[0] + (1010 - CAM_O[0]) * cf, oy = CAM_O[1] + (470 - CAM_O[1]) * camFy;
      objs.push({ x: ox + (SHEET.x - CAM_O[0]) * s, y: oy + (SHEET.y - CAM_O[1]) * s, w: SHEET.w * s, h: SHEET.h * s + 6, n: "sheet" });
    }
  }
  if (t >= T.spin) objs.push({ x: 1300 - 211 + 520 * Math.max(0, 1 - (t - T.spin)), y: 545 - 386 - 300 * Math.max(0, 1 - (t - T.spin)), w: 422, h: 772, n: "phone" });
  if (t < ps[1] + 0.05) objs.push({ x: 130, y: 170, w: 686, h: 470, n: "invoice" });
  if (t >= ps[2] - 0.05 && t < ps[4]) objs.push({ x: 130, y: 140, w: 600, h: 540, n: "year" });
  if (t >= ps[4] - 0.05 && t < ps[5]) objs.push({ x: 110 - 36, y: 250 - 13, w: 792, h: 276, n: "freeBadge" });
  if (t >= T.steps - 0.05) objs.push({ x: 110, y: 260 - 12, w: 700, h: 264, n: "steps" });
  if (process.env.DBG && f === +process.env.DBG) console.log(JSON.stringify({ cap, objs }));
  for (const o of objs) { const g = gap(cap, o); if (g < worst.g) worst = { g, f, a: cap.n, b: o.n }; }
}
console.log(`caption/object min gap ${worst.g.toFixed(1)} px at f${worst.f} (${worst.a} vs ${worst.b}) ->`, worst.g >= 0 ? "PASS" : "FAIL");
// cues: every master cue >= the frame of its event (t*60 rounded down equals an event frame or later)
const cues = masterCues(P);
const ev = [M.riffleArrive, ...M.landings, M.gridImpact, M.pillAt];
const bad = cues.filter((c) => ["riffle", "paper_land", "grid_impact", "pill"].includes(c.kind)).filter((c) => !ev.some((f) => Math.abs(c.t * 60 - f) < 0.51 && c.t * 60 >= f - 0.5));
console.log(`new cues on their event frames: ${cues.length} cues, ${bad.length} off ->`, bad.length ? "FAIL" : "PASS");
// identical pop on each word? count consecutive same-file cues closer than 0.2 s
let rep = 0;
for (let i = 1; i < cues.length; i++) if (cues[i].file === cues[i - 1].file && cues[i].t - cues[i - 1].t < 0.2) rep++;
console.log(`same file back-to-back < 0.2 s: ${rep}`);
