// src/calendar/windWave.ts
var SHEET = { W: 3, L: 4 };
var WAVE = {
  peaksLocalS: [1.9, 5.1],
  // hero-local seconds of each gust's peak = 6.9 s and 10.1 s in the teaser
  peakChordDeg: [28, 27],
  // target bottom-edge chord angle at each peak
  riseS: 0.85,
  // gust build-up before the peak
  fallS: 1.35,
  // settle after the peak (slower than the rise, like a real sheet)
  sweepS: 0.35,
  // delay of the gust between the left edge and the right edge
  rippleTipDeg: 1.2,
  // tiny secondary ripple (end-tangent degrees) so the motion is not mechanical
  rippleHz: 1.6,
  windwardBias: 0.12,
  // the windward (left) edge lifts up to 12 % more than the centre, the leeward edge 12 % less
  lateralRatio: 0.55
  // lateral tilt of the free edge = ratio * tip angle (downwind, +x): the sheet slides sideways in a side breeze
};
var SHEETS = {
  front: { factor: 1, lagS: 0, z: 0.1 },
  mid: { factor: 0.22, lagS: 0.1, z: 0.05 },
  back: { factor: 0.08, lagS: 0.2, z: 0 }
};
var N_INT = 96;
function bump(dt, riseS = WAVE.riseS, fallS = WAVE.fallS) {
  if (dt <= -riseS || dt >= fallS) return 0;
  const h = dt < 0 ? riseS : fallS;
  return 0.5 * (1 + Math.cos(Math.PI * dt / h));
}
var shape = (s) => 2 * s - s * s;
function columnSide(tipDeg2, rows2 = N_INT) {
  const y = new Float64Array(rows2 + 1), z = new Float64Array(rows2 + 1), x = new Float64Array(rows2 + 1);
  const ds = SHEET.L / rows2;
  const betaTip = tipDeg2 * WAVE.lateralRatio * Math.PI / 180;
  for (let i = 0; i < rows2; i++) {
    const s = (i + 0.5) / rows2;
    const a = tipDeg2 * Math.PI / 180 * shape(s);
    const b = betaTip * s;
    y[i + 1] = y[i] - ds * Math.cos(a) * Math.cos(b);
    z[i + 1] = z[i] + ds * Math.sin(a) * Math.cos(b);
    x[i + 1] = x[i] + ds * Math.sin(b);
  }
  return { y, z, x };
}
function chordDegOfTip(tipDeg2) {
  const c = columnSide(tipDeg2, 200);
  const n = c.y.length - 1;
  return Math.atan2(c.z[n], -c.y[n]) * 180 / Math.PI;
}
function tipForChord(chordDeg) {
  let lo = 0, hi = 90;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (chordDegOfTip(mid) < chordDeg) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
var TIP_PEAKS = WAVE.peakChordDeg.map(tipForChord);
function tipDeg(sheet, u, t) {
  const sh = SHEETS[sheet];
  const tt = t - sh.lagS - WAVE.sweepS * (u - 0.5);
  let amp = 0, unit = 0;
  for (let k = 0; k < WAVE.peaksLocalS.length; k++) {
    const b = bump(tt - WAVE.peaksLocalS[k]);
    amp += TIP_PEAKS[k] * b;
    unit = Math.max(unit, b);
  }
  const ripple = WAVE.rippleTipDeg * Math.sin(2 * Math.PI * WAVE.rippleHz * tt) * unit * unit;
  return sh.factor * (amp * (1 + WAVE.windwardBias * (1 - 2 * u)) + ripple);
}
var COLS_SAMPLE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
function liftAt(t) {
  const chord = (id, u) => {
    const c = columnSide(tipDeg(id, u, t), N_INT);
    return Math.atan2(c.z[N_INT], -c.y[N_INT]) * 180 / Math.PI;
  };
  let chordMax = 0, chordMin = Infinity, tipMax = 0, gap = Infinity;
  for (const u of COLS_SAMPLE) {
    chordMax = Math.max(chordMax, chord("front", u));
    chordMin = Math.min(chordMin, chord("front", u));
    tipMax = Math.max(tipMax, tipDeg("front", u, t));
    const f = columnSide(tipDeg("front", u, t), N_INT), m = columnSide(tipDeg("mid", u, t), N_INT);
    for (let r = 0; r <= N_INT; r++) gap = Math.min(gap, SHEETS.front.z + f.z[r] - (SHEETS.mid.z + m.z[r]));
  }
  return {
    t,
    frontChordDeg: chord("front", 0.5),
    frontChordMaxDeg: chordMax,
    frontChordMinDeg: chordMin,
    frontTipMaxDeg: tipMax,
    midChordDeg: chord("mid", 0.5),
    backChordDeg: chord("back", 0.5),
    minGapFrontMid: gap
  };
}

// ../../wave_log.ts
var FPS = 30;
var HERO_START = 50;
var TOTAL = 240;
var rows = ["comp_frame,comp_time_s,hero_time_s,front_chord_centre_deg,front_chord_max_col_deg,front_chord_min_col_deg,front_end_tangent_max_deg,feb_chord_deg,mar_chord_deg,min_gap_front_feb"];
var peaks = [];
var prev = 0;
var rising = true;
for (let f = 0; f < TOTAL; f++) {
  const t = Math.max(0, (f - HERO_START) / FPS);
  const l = liftAt(t);
  rows.push([f, (f / FPS).toFixed(3), t.toFixed(3), l.frontChordDeg.toFixed(2), l.frontChordMaxDeg.toFixed(2), l.frontChordMinDeg.toFixed(2), l.frontTipMaxDeg.toFixed(2), l.midChordDeg.toFixed(2), l.backChordDeg.toFixed(2), l.minGapFrontMid.toFixed(3)].join(","));
  if (l.frontChordDeg < prev && rising && prev > 10) {
    peaks.push({ f: f - 1, v: prev });
    rising = false;
  }
  if (l.frontChordDeg > prev) rising = true;
  prev = l.frontChordDeg;
}
require("fs").writeFileSync("/tmp/scratch/gate_out/lift_log.csv", rows.join("\n"));
console.log(JSON.stringify(peaks));
