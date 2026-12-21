var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/calendar/windHook.ts
var SHEET = { W: 3, L: 4 };
var GUST = {
  // v3 (owner's 19 Dec "tak-tak" directive): the gusts are tied to the hard cuts and are brisk (rise ~0.4 s, fall ~0.55 s), not the lazy 2.17 s of v2.
  //   0.40 = opening breath under the macro slide (cut A, 0-0.9 s), 1.35 = Jan lifts 26 deg and shows Feb (cut B, 0.9-1.9 s),
  //   3.30 = Jan -> Feb -> Mar ripple (cut D, 2.9-3.9 s), 4.35 = a calmer 12 deg breath under the full reveal (cut E, 3.9-5.0 s).
  centresS: [0.4, 1.35, 3.3, 4.35],
  chordDeg: [7, 26, 26, 12],
  // target chord of the centre column of the FRONT sheet at each hold
  risesS: [0.4, 0.38, 0.4, 0.4],
  holdsS: [0.1, 0.1, 0.12, 0.08],
  fallsS: [0.6, 0.55, 0.55, 0.6],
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
  mid: { factor: 0.55, lagS: 0.11, z: 0.05, flutterPhase: 1.3 },
  back: { factor: 0.32, lagS: 0.22, z: 0, flutterPhase: 2.6 }
};
var N_INT = 96;
function gustBump(dt, riseS = GUST.riseS, holdS = GUST.holdS, fallS = GUST.fallS) {
  const h2 = holdS / 2;
  if (dt >= -h2 && dt <= h2) return 1;
  if (dt < -h2) {
    const d2 = -h2 - dt;
    return d2 >= riseS ? 0 : 0.5 * (1 + Math.cos(Math.PI * d2 / riseS));
  }
  const d = dt - h2;
  return d >= fallS ? 0 : 0.5 * (1 + Math.cos(Math.PI * d / fallS));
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
function columnSide(tip, rows2 = N_INT, flutterDeg = 0, phase = 0) {
  const y = new Float64Array(rows2 + 1), z = new Float64Array(rows2 + 1), x = new Float64Array(rows2 + 1), alpha = new Float64Array(rows2);
  const ds = SHEET.L / rows2;
  const betaTip = rad(tip * GUST.lateralRatio);
  for (let i = 0; i < rows2; i++) {
    const s = (i + 0.5) / rows2;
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
function chordOfColumn(c, rows2 = N_INT) {
  return deg(Math.atan2(c.z[rows2], -c.y[rows2]));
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
    const b = gustBump(tt - GUST.centresS[k], GUST.risesS[k], GUST.holdsS[k], GUST.fallsS[k]);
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
var rawCol = (sheet, u, t, rows2) => {
  const f = flutterOf(sheet, u, t);
  return columnSide(tipDeg(sheet, u, t), rows2, f.deg, f.phase);
};
var GAP_MIN = 0.047;
function clampBehind(c, ahead, zAhead, zSelf, rows2) {
  const z = Float64Array.from(c.z);
  for (let r = 0; r <= rows2; r++) z[r] = Math.min(z[r], zAhead + ahead.z[r] - GAP_MIN - zSelf);
  return { ...c, z };
}
var colSide = (sheet, u, t, rows2) => {
  let c = rawCol("front", u, t, rows2);
  if (sheet === "front") return c;
  const m = clampBehind(rawCol("mid", u, t, rows2), c, SHEETS.front.z, SHEETS.mid.z, rows2);
  if (sheet === "mid") return m;
  return clampBehind(rawCol("back", u, t, rows2), m, SHEETS.mid.z, SHEETS.back.z, rows2);
};
var COLS_SAMPLE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
var tangentOf = (c, rows2) => deg(Math.atan2(c.z[rows2] - c.z[rows2 - 1], -(c.y[rows2] - c.y[rows2 - 1])));
function liftAt(t) {
  let chordMax = 0, chordMin = Infinity, tanMax = 0, localMax = 0, gapFM = Infinity, gapMB = Infinity, rawFM = Infinity;
  for (const u of COLS_SAMPLE) {
    const f = colSide("front", u, t, N_INT), m = colSide("mid", u, t, N_INT), b = colSide("back", u, t, N_INT);
    const ch = chordOfColumn(f);
    chordMax = Math.max(chordMax, ch);
    chordMin = Math.min(chordMin, ch);
    tanMax = Math.max(tanMax, tangentOf(f, N_INT));
    for (let i = 0; i < N_INT; i++) localMax = Math.max(localMax, f.alpha[i]);
    const rf = rawCol("front", u, t, N_INT), rm = rawCol("mid", u, t, N_INT);
    for (let r = 0; r <= N_INT; r++) rawFM = Math.min(rawFM, SHEETS.front.z + rf.z[r] - (SHEETS.mid.z + rm.z[r]));
    for (let r = 0; r <= N_INT; r++) {
      gapFM = Math.min(gapFM, SHEETS.front.z + f.z[r] - (SHEETS.mid.z + m.z[r]));
      gapMB = Math.min(gapMB, SHEETS.mid.z + m.z[r] - (SHEETS.back.z + b.z[r]));
    }
  }
  return {
    t,
    frontChordDeg: chordOfColumn(colSide("front", 0.5, t, N_INT)),
    frontChordMaxDeg: chordMax,
    frontChordMinDeg: chordMin,
    frontEndTangentMaxDeg: tanMax,
    frontLocalMaxDeg: localMax,
    febChordDeg: chordOfColumn(colSide("mid", 0.5, t, N_INT)),
    marChordDeg: chordOfColumn(colSide("back", 0.5, t, N_INT)),
    minGapFrontFeb: gapFM,
    minGapFebMar: gapMB,
    rawMinGapFrontFeb: rawFM
  };
}

// src/calendar/hookTimeline.json
var hookTimeline_default = {
  _note: "Single source of truth for the 10 s hook v3: CalendarHook.tsx reads it for the picture and scripts/calendar-hook-audio-v3.py for the sound (a sound never starts before its visual). v3: five hard cuts in the first 5 s (A 0-0.9, B 0.9-1.9, C 1.9-2.9, D 2.9-3.9, E 3.9-5.0 s), shot 4 = 5.0-6.8 s, shot 5 = 6.8-8.4 s, shot 6 = 8.4-10.0 s.",
  fps: 30,
  total: 300,
  cuts: [0, 27, 57, 87, 117, 150],
  shots: [[0, 27], [27, 57], [57, 87], [87, 117], [117, 150], [150, 204], [204, 252], [252, 300]],
  whip: [138, 154],
  explode: [150, 164],
  badges: [161, 165, 169],
  phoneIn: [204, 216],
  tap: 219,
  zoom: [223, 240],
  proofBadge: 230,
  pullBack: [244, 252],
  cascadeLaunch: [252, 267.4],
  cascadeIntervals: [2.2, 2, 1.85, 1.7, 1.55, 1.4, 1.25, 1.1, 0.95, 0.8, 0.6],
  silence: [275.4, 280.8],
  lock: 281,
  glintSweep: [281, 300],
  sheen: [229, 245],
  glintCut: [27, 57, 0.8],
  sheenA: [2, 24],
  sheenC: [60, 84]
};

// ../../hook_log_v4.ts
var fs = __toESM(require("fs"));
var FPS = 30;
var TOTAL = 300;
var OUT = "/tmp/scratch/v4_out";
var shotOf = (f) => hookTimeline_default.shots.findIndex(([a, b]) => f >= a && f < b) + 1;
var rows = ["comp_frame,comp_time_s,shot,front_chord_centre_deg,front_chord_max_col_deg,front_chord_min_col_deg,front_end_tangent_max_deg,front_local_dir_max_deg,feb_chord_deg,mar_chord_deg,chord_speed_deg_per_s,min_gap_front_feb,min_gap_feb_mar,raw_min_gap_front_feb_before_clamp"];
var L = [];
for (let f = 0; f < TOTAL; f++) L.push(liftAt(f / FPS));
for (let f = 0; f < TOTAL; f++) {
  const l = L[f];
  const sp = (L[Math.min(TOTAL - 1, f + 1)].frontChordDeg - L[Math.max(0, f - 1)].frontChordDeg) / (f === 0 || f === TOTAL - 1 ? 1 / FPS : 2 / FPS);
  rows.push([f, (f / FPS).toFixed(3), shotOf(f), l.frontChordDeg.toFixed(2), l.frontChordMaxDeg.toFixed(2), l.frontChordMinDeg.toFixed(2), l.frontEndTangentMaxDeg.toFixed(2), l.frontLocalMaxDeg.toFixed(2), l.febChordDeg.toFixed(2), l.marChordDeg.toFixed(2), sp.toFixed(1), l.minGapFrontFeb.toFixed(4), l.minGapFebMar.toFixed(4), l.rawMinGapFrontFeb.toFixed(4)].join(","));
}
fs.writeFileSync(OUT + "/lift_log.csv", rows.join("\n") + "\n");
var argmax = (a, lo, hi) => {
  let m = -1, k = lo;
  for (let i = lo; i < hi; i++) if (a[i] > m) {
    m = a[i];
    k = i;
  }
  return k;
};
var jan = L.map((l) => l.frontChordDeg);
var feb = L.map((l) => l.febChordDeg);
var mar = L.map((l) => l.marChordDeg);
var perShot = hookTimeline_default.shots.map(([a, b], i) => {
  const r = (arr) => arr.slice(a, b);
  const j = r(jan);
  const fj = argmax(jan, a, b), ff = argmax(feb, a, b), fm = argmax(mar, a, b);
  const speed = [];
  for (let f = a; f < b; f++) speed.push(Math.abs((jan[Math.min(TOTAL - 1, f + 1)] - jan[Math.max(0, f - 1)]) * FPS / 2));
  return {
    shot: i + 1,
    frames: [a, b],
    seconds: [+(a / FPS).toFixed(2), +(b / FPS).toFixed(2)],
    jan_chord_min_deg: +Math.min(...j).toFixed(2),
    jan_chord_max_deg: +Math.max(...j).toFixed(2),
    jan_frames_chord_ge_10deg: j.filter((x) => x >= 10).length,
    jan_frames_chord_ge_20deg: j.filter((x) => x >= 20).length,
    jan_frames_chord_lt_2deg: j.filter((x) => x < 2).length,
    jan_mean_abs_chord_speed_deg_per_s: +(speed.reduce((x, y) => x + y, 0) / speed.length).toFixed(1),
    jan_peak_frame: fj,
    feb_peak_frame: ff,
    mar_peak_frame: fm,
    feb_chord_max_deg: +Math.max(...r(feb)).toFixed(2),
    mar_chord_max_deg: +Math.max(...r(mar)).toFixed(2),
    ripple_order_jan_then_feb_then_mar: fj <= ff && ff <= fm && Math.max(...r(feb)) > 3,
    end_tangent_max_deg: +Math.max(...L.slice(a, b).map((l) => l.frontEndTangentMaxDeg)).toFixed(2)
  };
});
var gusts = [];
for (const c of GUST.centresS) {
  const f0 = Math.max(0, Math.round((c - 1.08) * FPS)), f1 = Math.min(TOTAL - 1, Math.round((c + 1.08) * FPS));
  let mx = 0, fm = f0;
  for (let f = f0; f <= f1; f++) if (jan[f] > mx) {
    mx = jan[f];
    fm = f;
  }
  let sw = 0, sf = 0;
  for (let f = f0; f <= f1; f++) if (jan[f] >= 0.6 * mx) {
    sw += jan[f];
    sf += f * jan[f];
  }
  gusts.push({ nominal_centre_s: c, peak_chord_deg: +mx.toFixed(2), peak_frame: fm, peak_time_s: +(fm / FPS).toFixed(3), centroid_s: +(sf / sw / FPS).toFixed(3), visible: c * FPS < TOTAL });
}
var intervals = gusts.slice(1).filter((g) => g.visible).map((g, i) => +(g.centroid_s - gusts[i].centroid_s).toFixed(3));
var settle = [];
var lowStart = -1;
for (let f = 1; f < TOTAL; f++) {
  const lo = jan[f] < 1.5, plo = jan[f - 1] < 1.5;
  if (lo && !plo) lowStart = f;
  if (!lo && plo && lowStart >= 0) {
    settle.push(+((f - lowStart) / FPS).toFixed(3));
    lowStart = -1;
  }
}
var inBand = (a, b) => jan.filter((x) => x >= a && x <= b).length;
var sum = {
  frames: TOTAL,
  fps: FPS,
  per_shot: perShot,
  gusts,
  intervals_between_gust_centroids_s: intervals,
  note_intervals: "the first interval is the opening breath (9 deg, already moving at frame 0) to the first main gust; the main gusts are 2.17 s apart",
  settle_between_gusts_centre_chord_below_1p5deg_s: settle,
  frame0_centre_chord_deg: jan[0],
  frame3_centre_chord_deg: jan[3],
  centre_chord_peak_deg_max: +Math.max(...jan).toFixed(2),
  column_chord_max_deg_max: +Math.max(...L.map((l) => l.frontChordMaxDeg)).toFixed(2),
  front_end_tangent_max_deg_max: +Math.max(...L.map((l) => l.frontEndTangentMaxDeg)).toFixed(2),
  front_local_dir_max_deg_max: +Math.max(...L.map((l) => l.frontLocalMaxDeg)).toFixed(2),
  min_gap_front_feb_min: +Math.min(...L.map((l) => l.minGapFrontFeb)).toFixed(4),
  min_gap_feb_mar_min: +Math.min(...L.map((l) => l.minGapFebMar)).toFixed(4),
  frames_where_keep_apart_clamp_acted: L.filter((l) => l.rawMinGapFrontFeb < 0.047).length,
  raw_min_gap_front_feb_before_clamp: +Math.min(...L.map((l) => l.rawMinGapFrontFeb)).toFixed(4),
  frames_centre_chord_15_to_35: inBand(15, 35),
  frames_centre_chord_22_to_26: inBand(22, 26),
  limits: { end_tangent_max_allowed_deg: 35, min_gap_allowed: 0.04 }
};
fs.writeFileSync(OUT + "/lift_summary.json", JSON.stringify(sum, null, 1));
console.log(JSON.stringify({ per_shot: perShot, gusts, intervals, settle, maxTan: sum.front_end_tangent_max_deg_max, minGap: sum.min_gap_front_feb_min, rawMin: sum.raw_min_gap_front_feb_before_clamp, clamp: sum.frames_where_keep_apart_clamp_acted, f0: jan[0], f3: jan[3] }, null, 1));
