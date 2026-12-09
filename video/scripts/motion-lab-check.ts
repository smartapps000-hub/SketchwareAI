// Motion Lab numeric checks on the SAME constants and maths the scenes render with.
// Run: npx esbuild scripts/motion-lab-check.ts --bundle --platform=node --format=esm --outfile=/tmp/ml-check.mjs --log-level=warning && node /tmp/ml-check.mjs
import { boundsOf, coverScale, rectsOverlap, scrollOffset, toViewport, intersectViewport, screenToFrame, contentSize, type Rect } from "../src/engine/motion/math";
import { cardRect } from "../src/engine/motion/ExternalCard";
import { gridPaths, DOT_R } from "../src/engine/motion/GridObject";
import { convergeFrame, reverseFrame } from "../src/engine/motion/math";
import { projectStage } from "../src/engine/motion/CameraRig";
import { sheetPose } from "../src/engine/motion/PaperStack";
import {
  CARD, CARD_SCROLL, CELL15, DIM_ROW, FOOTER, PHONE_OFFX, PHONE_SCROLL, PHONE_ZOOM, PH_POSE, SCREEN, SHEET, WRAP_FROM, WRAP_START, wrapPoseAt,
  GRID_OBJ, GRID_IMPACT, camAt, CAM_PHONE, CAM_PHONE_TILT, CAM_SHEET, CAM_CAPTION, STACK,
} from "../src/scenes/MotionLab";

const W = 1920;
const H = 1080;
let fails = 0;
const ok = (name: string, pass: boolean, info = "") => {
  if (!pass) fails++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? "  " + info : ""}`);
};

// 3: scroll clamps and highlight placement -------------------------------------------------------------
{
  const c = contentSize(SCREEN.w, SHEET.w, SHEET.h, PHONE_ZOOM);
  const max = c.h - SCREEN.h;
  let worst = -Infinity;
  let hlOut = 0;
  for (let f = 0; f < 300; f++) {
    const o = scrollOffset(f, PHONE_SCROLL, max);
    worst = Math.max(worst, o);
    for (const [src, from, to] of [[CELL15, 96, 150], [FOOTER, 218, 400]] as [Rect, number, number][]) {
      if (f < from || f > to) continue;
      const r = toViewport(src, c.scale, PHONE_OFFX, o);
      if (!intersectViewport(r, SCREEN.w, SCREEN.h)) hlOut++;
    }
  }
  const asked = Math.max(...PHONE_SCROLL.map((k) => k.offset));
  ok("phone scroll offset <= clamp", worst <= max + 1e-9 && worst >= 0, `max offset ${worst.toFixed(1)} / clamp ${max.toFixed(1)} (last key asks ${asked.toFixed(1)}: clamped)`);
  ok("phone highlights visible while shown", hlOut === 0, `${hlOut} frames off-viewport`);
  for (const [name, src, f] of [["cell-15", CELL15, 120], ["advt-space", FOOTER, 260]] as [string, Rect, number][]) {
    const r = toViewport(src, c.scale, PHONE_OFFX, scrollOffset(f, PHONE_SCROLL, max));
    ok(`${name} highlight fully inside the phone viewport at rest`, r.x >= 0 && r.y >= 0 && r.x + r.w <= SCREEN.w && r.y + r.h <= SCREEN.h, JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v)]))));
  }
  const cc = contentSize(CARD.w, SCREEN.w, SCREEN.h, 1);
  const cmax = cc.h - CARD.h;
  let cworst = 0;
  let inside = true;
  for (let lf = 0; lf < 200; lf++) {
    const o = scrollOffset(lf, CARD_SCROLL, cmax);
    cworst = Math.max(cworst, o);
    if (lf >= 100) {
      const r = toViewport(DIM_ROW, cc.scale, 0, o);
      if (!(r.y >= 0 && r.y + r.h <= CARD.h)) inside = false;
    }
  }
  ok("card scroll offset <= clamp", cworst <= cmax, `max ${cworst.toFixed(1)} / clamp ${cmax.toFixed(1)}`);
  ok("card highlight inside card viewport (vertical)", inside);
  // phone body rect (frame px) vs card rect for every frame
  const inset = 9;
  const phone: Rect = { x: PH_POSE.cx - (SCREEN.w * PH_POSE.s) / 2 - inset - 4, y: PH_POSE.cy - (SCREEN.h * PH_POSE.s) / 2 - inset, w: SCREEN.w * PH_POSE.s + 2 * inset + 8, h: SCREEN.h * PH_POSE.s + 2 * inset };
  let coll = 0;
  for (let f = CARD.enterAt; f < 300; f++) if (rectsOverlap(phone, cardRect(CARD, f), 40)) coll++;
  ok("card never within 40 px of the phone", coll === 0, `phone x ${phone.x.toFixed(0)}-${(phone.x + phone.w).toFixed(0)}, card x from ${CARD.x}`);
}

// 2: phone wrap registration -----------------------------------------------------------------------------
{
  ok("wrap start pose = cover pose", Math.abs(WRAP_FROM.s - coverScale(W, H, SCREEN.w, SCREEN.h)) < 1e-12);
  const p0 = wrapPoseAt(WRAP_START);
  const a = screenToFrame({ x: 0, y: 0 }, p0, SCREEN.w, SCREEN.h);
  const b = screenToFrame({ x: SCREEN.w, y: SCREEN.h }, p0, SCREEN.w, SCREEN.h);
  ok("wrap start frame: screen covers the frame (body outside)", a.x <= 0 && b.x >= W && a.y <= 0 && b.y >= H, `screen ${a.x.toFixed(2)},${a.y.toFixed(1)} -> ${b.x.toFixed(2)},${b.y.toFixed(1)}`);
}

// 4: paper stack: flex returns to exactly 0 at rest --------------------------------------------------------
{
  let worst = 0;
  for (let i = 0; i < STACK.sheets.length; i++) {
    const s = sheetPose(STACK, i, 190);
    worst = Math.max(worst, Math.abs(s.flexX), Math.abs(s.flexY));
  }
  let maxFlex = 0;
  for (let f = 0; f < 196; f++) for (let i = 0; i < STACK.sheets.length; i++) { const s = sheetPose(STACK, i, f); maxFlex = Math.max(maxFlex, Math.abs(s.flexX), Math.abs(s.flexY)); }
  ok("resting sheets are flat (flex 0 deg at frame 190)", worst < 1e-9, `max flex in flight ${maxFlex.toFixed(2)} deg`);
  const arrivals = STACK.sheets.map((_, i) => STACK.arriveAt + i * STACK.stagger);
  ok("arrival stagger 3-6 frames", STACK.stagger >= 3 && STACK.stagger <= 6, arrivals.join(","));
}

// 5: grid paths meet on the impact frame at constant step --------------------------------------------------
{
  const { paths } = gridPaths(GRID_OBJ, W, H);
  const step = 3;
  const lasts = paths.map((p) => convergeFrame(p, p.nodes.length - 1, GRID_IMPACT, step));
  const firsts = paths.map((p) => `${p.dir}:${p.nodes.length}n@${convergeFrame(p, 0, GRID_IMPACT, step)}`);
  ok("all four heads reach the object on the impact frame", lasts.every((v) => v === GRID_IMPACT), firsts.join(" "));
  const stepsOk = paths.every((p) => p.nodes.every((_, k) => k === 0 || convergeFrame(p, k, GRID_IMPACT, step) - convergeFrame(p, k - 1, GRID_IMPACT, step) === step)
    && p.nodes.every((_, k) => k === 0 || reverseFrame(p, k - 1, GRID_IMPACT, step, 8) - reverseFrame(p, k, GRID_IMPACT, step, 8) === step));
  ok("constant per-edge step (converge and reverse)", stepsOk, `step ${step} f, dot r ${DOT_R} px constant`);
}

// 6: projected bounds never overlap the caption block --------------------------------------------------------
{
  let worstGap = Infinity;
  let overlaps = 0;
  for (let f = 0; f < 270; f++) {
    const cam = camAt(f);
    const bw = SCREEN.w * CAM_PHONE.s + 2 * 9;
    const bh = SCREEN.h * CAM_PHONE.s + 2 * 9;
    const phonePts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => projectStage({ x: CAM_PHONE.cx + (sx * bw) / 2, y: CAM_PHONE.cy - 10 + (sy * bh) / 2 }, { z: 0, tiltY: CAM_PHONE_TILT, pivot: { x: CAM_PHONE.cx, y: CAM_PHONE.cy } }, cam, W, H));
    // sheet rotated 4 deg about its centre: use the rotated corners
    const cx = CAM_SHEET.x + CAM_SHEET.w / 2;
    const cy = CAM_SHEET.y + CAM_SHEET.h / 2;
    const a = (4 * Math.PI) / 180;
    const sheetPts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
      const x = (sx * CAM_SHEET.w) / 2;
      const y = (sy * CAM_SHEET.h) / 2;
      return projectStage({ x: cx + x * Math.cos(a) - y * Math.sin(a), y: cy + x * Math.sin(a) + y * Math.cos(a) }, { z: 120 }, cam, W, H);
    });
    const pr = boundsOf(phonePts);
    const sr = boundsOf(sheetPts);
    for (const r of [pr, sr]) {
      if (rectsOverlap(r, CAM_CAPTION)) overlaps++;
      worstGap = Math.min(worstGap, r.x - (CAM_CAPTION.x + CAM_CAPTION.w));
    }
    if (f === 0 || f === 269) console.log(`      f${f}: phone ${JSON.stringify(Object.fromEntries(Object.entries(pr).map(([k, v]) => [k, Math.round(v)])))} sheet ${JSON.stringify(Object.fromEntries(Object.entries(sr).map(([k, v]) => [k, Math.round(v)])))}`);
    if (sr.y + sr.h > H - 20 || sr.x + sr.w > W - 20) overlaps++;
  }
  ok("no caption overlap after projection, sheet inside the frame", overlaps === 0, `closest gap to the caption ${worstGap.toFixed(0)} px`);
}
console.log(fails ? `${fails} FAILED` : "ALL PASS");
process.exit(fails ? 1 : 0);
