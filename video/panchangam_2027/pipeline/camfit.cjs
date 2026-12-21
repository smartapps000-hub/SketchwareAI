// src/calendar/windHook.ts
var SHEET = { W: 3, L: 4 };
var GUST = {
  centresS: [0.33, 2, 4.17, 6.34],
  // v2 peak centres (comp seconds). The main gusts are 2.17 s apart; 0.33 = the opening breath, already moving at frame 0 (v1: 0.62, a dead 0.7 s); 2.0 = shot 2, 4.17 = shot 3 (v1 put it at 4.64: Jan hung flat 3.3-4.8 s)
  chordDeg: [9, 26.4, 25.4, 26],
  // target chord of the centre column of the FRONT sheet at each hold
  risesS: [0.33, 0.72, 0.72, 0.72],
  // rise of each gust (the opening breath builds a little faster so the sheet is still at frame 0)
  riseS: 0.72,
  holdS: 0.3,
  fallS: 1.15,
  sweepS: 0.35,
  // the gust crosses the width in 0.35 s (left edge first)
  flutterDeg: 1.9,
  // travelling ripple of the direction angle (middle of the sheet only)
  flutterHz: 2.1,
  windwardBias: 0.06,
  // the left (windward) edge lifts up to 6 % more than the centre, the right edge 6 % less
  lateralRatio: 0.5,
  // free edge slides downwind (+x) by ratio * tip angle
  tipCapDeg: 34,
  // soft limiter: no direction angle goes above this (and never above 35)
  K: 4.2
};
var SHEETS = {
  front: { factor: 1, lagS: 0, z: 0.1, flutterPhase: 0 },
  mid: { factor: 0.5, lagS: 0.1, z: 0.05, flutterPhase: 1.3 },
  back: { factor: 0.28, lagS: 0.2, z: 0, flutterPhase: 2.6 }
};
var N_INT = 96;
function gustBump(dt, riseS = GUST.riseS) {
  const h2 = GUST.holdS / 2;
  if (dt >= -h2 && dt <= h2) return 1;
  if (dt < -h2) {
    const d2 = -h2 - dt;
    return d2 >= riseS ? 0 : 0.5 * (1 + Math.cos(Math.PI * d2 / riseS));
  }
  const d = dt - h2;
  return d >= GUST.fallS ? 0 : 0.5 * (1 + Math.cos(Math.PI * d / GUST.fallS));
}
var shape = (s) => 1 - Math.pow(1 - s, GUST.K);
var env = (s) => 4 * s * (1 - s);
var rad = (d) => d * Math.PI / 180;
var deg = (r) => r * 180 / Math.PI;
function limit(x) {
  const knee = 28, cap = GUST.tipCapDeg;
  if (x <= knee) return x;
  return knee + (cap - knee) * Math.tanh((x - knee) / (cap - knee));
}
function columnSide(tip, rows = N_INT, flutterDeg = 0, phase = 0) {
  const y = new Float64Array(rows + 1), z = new Float64Array(rows + 1), x = new Float64Array(rows + 1), alpha = new Float64Array(rows);
  const ds = SHEET.L / rows;
  const betaTip = rad(tip * GUST.lateralRatio);
  for (let i = 0; i < rows; i++) {
    const s = (i + 0.5) / rows;
    let a = tip * shape(s) + flutterDeg * env(s) * Math.sin(phase - 5.2 * s);
    a = Math.min(a, GUST.tipCapDeg);
    alpha[i] = a;
    const b = betaTip * s;
    y[i + 1] = y[i] - ds * Math.cos(rad(a)) * Math.cos(b);
    z[i + 1] = z[i] + ds * Math.sin(rad(a)) * Math.cos(b);
    x[i + 1] = x[i] + ds * Math.sin(b);
  }
  return { y, z, x, alpha };
}
function chordOfColumn(c, rows = N_INT) {
  return deg(Math.atan2(c.z[rows], -c.y[rows]));
}
function chordDegOfTip(tip) {
  return chordOfColumn(columnSide(tip, 200), 200);
}
function tipForChord(chordDeg) {
  let lo = 0, hi = 60;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (chordDegOfTip(limit(mid)) < chordDeg) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
var TIP_PEAKS = GUST.chordDeg.map(tipForChord);
function drive(tt) {
  let amp = 0, unit = 0;
  for (let k = 0; k < GUST.centresS.length; k++) {
    const b = gustBump(tt - GUST.centresS[k], GUST.risesS[k]);
    amp += TIP_PEAKS[k] * b;
    unit = Math.max(unit, b);
  }
  return { amp, unit };
}
function tipDeg(sheet, u, t) {
  const sh = SHEETS[sheet];
  const tt = t - sh.lagS - GUST.sweepS * (u - 0.5);
  const { amp } = drive(tt);
  return limit(sh.factor * amp * (1 + GUST.windwardBias * (1 - 2 * u)));
}
function flutterOf(sheet, u, t) {
  const sh = SHEETS[sheet];
  const tt = t - sh.lagS - GUST.sweepS * (u - 0.5);
  const { unit } = drive(tt);
  return { deg: GUST.flutterDeg * Math.max(sh.factor, 0.35) * unit * unit, phase: 2 * Math.PI * GUST.flutterHz * tt + sh.flutterPhase };
}
var rawCol = (sheet, u, t, rows) => {
  const f = flutterOf(sheet, u, t);
  return columnSide(tipDeg(sheet, u, t), rows, f.deg, f.phase);
};
var GAP_MIN = 0.047;
function clampBehind(c, ahead, zAhead, zSelf, rows) {
  const z = Float64Array.from(c.z);
  for (let r = 0; r <= rows; r++) z[r] = Math.min(z[r], zAhead + ahead.z[r] - GAP_MIN - zSelf);
  return { ...c, z };
}
var colSide = (sheet, u, t, rows) => {
  let c = rawCol("front", u, t, rows);
  if (sheet === "front") return c;
  const m = clampBehind(rawCol("mid", u, t, rows), c, SHEETS.front.z, SHEETS.mid.z, rows);
  if (sheet === "mid") return m;
  return clampBehind(rawCol("back", u, t, rows), m, SHEETS.mid.z, SHEETS.back.z, rows);
};
function sheetPositions(sheet, t, cols, rows, out) {
  const n = (cols + 1) * (rows + 1) * 3;
  const pos = out && out.length === n ? out : new Float32Array(n);
  const z0 = SHEETS[sheet].z;
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const c = colSide(sheet, u, t, rows);
    const x0 = (u - 0.5) * SHEET.W;
    for (let r = 0; r <= rows; r++) {
      const k = (r * (cols + 1) + i) * 3;
      pos[k] = x0 + c.x[r];
      pos[k + 1] = SHEET.L / 2 + c.y[r];
      pos[k + 2] = z0 + c.z[r];
    }
  }
  return pos;
}

// ../../camfit.ts
var COLS = 24;
var ROWS = 48;
var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var norm = (a) => {
  const n = Math.hypot(...a);
  return [a[0] / n, a[1] / n, a[2] / n];
};
function project(p, l, fov, v) {
  const fwd = norm(sub(l, p));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const d = sub(v, p);
  const z = dot(d, fwd);
  const th = Math.tan(fov * Math.PI / 360);
  return [dot(d, right) / (z * th * 16 / 9), dot(d, up) / (z * th), z];
}
var frames = process.argv.slice(2).map(Number);
var sheets = frames.map((f) => sheetPositions("front", f / 30, COLS, ROWS));
function score(p, l, fov, rowFrac) {
  let worst = 0, n = 0;
  for (const pos of sheets) {
    for (let r = Math.floor(ROWS * (1 - rowFrac)); r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const k = (r * (COLS + 1) + c) * 3;
      const q = project(p, l, fov, [pos[k], pos[k + 1], pos[k + 2]]);
      if (q[2] <= 0.1) return 9;
      worst = Math.max(worst, Math.abs(q[0]), Math.abs(q[1]));
      n++;
    }
  }
  return worst;
}
var best = [];
for (let px = -4.2; px <= -0.6; px += 0.4) for (let py = -5.5; py <= -2.4; py += 0.4) for (let pz = 3; pz <= 7.5; pz += 0.5) {
  for (const lx of [-0.2, 0.2, 0.6]) for (const ly of [-1.6, -1.2, -0.8]) {
    const p = [px, py, pz], l = [lx, ly, 0.8];
    const s = score(p, l, 28, 0.3);
    if (s < 0.9) {
      const dist = Math.hypot(...sub(p, l));
      const elev = Math.atan2(pz - 0.8, Math.hypot(px - lx, py - ly)) * 180 / Math.PI;
      best.push({ p, l, dist: +dist.toFixed(2), worst: +s.toFixed(2), elev: +elev.toFixed(0) });
    }
  }
}
best.sort((a, b) => a.dist - b.dist);
console.log(best.slice(0, 12).map((b) => JSON.stringify(b)).join("\n"));
console.log("n", best.length);
var cands = [
  ["A", [-1.2, -4.8, 4.4], [0.5, -0.9, 0.8], 28],
  ["B", [-1.6, -4.4, 4.6], [0.4, -0.9, 0.8], 28],
  ["C", [-2.2, -4.2, 4.8], [0.3, -0.9, 0.8], 28],
  ["D", [-3.8, -2.7, 4.5], [-0.2, -1.2, 0.8], 28]
];
for (const [n, p, l, fov] of cands) console.log(n, "rows30", score(p, l, fov, 0.3).toFixed(2), "rows55", score(p, l, fov, 0.55).toFixed(2), "dist", Math.hypot(...sub(p, l)).toFixed(2));
for (const [n, p0, l] of [["A", [-1.2, -4.8, 4.4], [0.5, -0.9, 0.8]], ["D", [-3.8, -2.7, 4.5], [-0.2, -1.2, 0.8]], ["E", [-2.6, -4, 4.4], [0.3, -1, 0.8]]]) {
  for (const k of [1, 1.08, 1.16, 1.24]) {
    const p = [l[0] + (p0[0] - l[0]) * k, l[1] + (p0[1] - l[1]) * k, l[2] + (p0[2] - l[2]) * k];
    console.log(n, "x" + k, p.map((v) => +v.toFixed(2)).join(","), "rows30", score(p, l, 28, 0.3).toFixed(2), "rows55", score(p, l, 28, 0.55).toFixed(2));
  }
}
