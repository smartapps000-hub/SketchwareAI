// Side-breeze model v2 for the 10 s sensory hook (hook_10s_sensory_720p). The Gate 3 model (windWave.ts) is left as it was so that sample stays reproducible.
//
// What changed against v1 (owner's 19 Dec directive):
//   * rhythm: one gust every 2.17 s (v1: 3.17 s). A gust = quick rise, a short hold at the top (the "hang" that reveals the sheet underneath) and a
//     slower fall. Rise 0.72 + hold 0.30 + fall 1.15 = 2.17 s, so each gust starts where the last one ends. A raised cosine is within 6 % of zero for
//     its last 0.17 s and first 0.11 s, which is the brisk ~0.3 s "settle" the sheet shows between two gusts (measured in lift_summary.json as the time
//     the centre chord stays under 1.5 deg).
//   * shape: the direction angle along the sheet is alpha(s) = tip * (1 - (1 - s)^K) with K = 4.2: the sheet bends close to the dowel and the rest stays
//     nearly straight, like card-stock. The chord (pin to the middle of the bottom edge) is then about 0.81 of the end tangent (v1: 0.67), so a chord of
//     ~26 deg needs a tangent of only ~32 deg (v1: 48 deg).
//   * a soft limiter keeps every end tangent and every local direction angle under 35 deg, whatever the sum of gust, windward bias and flutter.
//   * flutter: a small travelling ripple of the direction angle in the middle of the sheet (zero at the dowel and at the free edge, so the end tangent is
//     unchanged), phase-shifted from sheet to sheet, so Jan -> Feb -> Mar ripple one after the other.
//
// PURE functions of time (no clocks, no randomness). Units are scene units: a sheet is W = 3 wide and L = 4 high (the 3:4 of the V10 pages).
// "Lift angle" = the CHORD angle of the bottom edge: the angle between the hanging direction and the line from the dowel to the middle of the bottom
// edge, in the side view (y / z plane). The end tangent (direction of the last row) and the largest local direction angle are logged beside it.
export const SHEET = { W: 3, L: 4 } as const;
export const FPS = 30;

export const GUST = {
  // v3 (owner's 19 Dec "tak-tak" directive): the gusts are tied to the hard cuts and are brisk (rise ~0.4 s, fall ~0.55 s), not the lazy 2.17 s of v2.
  //   0.40 = opening breath under the macro slide (cut A, 0-0.9 s), 1.35 = Jan lifts 26 deg and shows Feb (cut B, 0.9-1.9 s),
  //   3.30 = Jan -> Feb -> Mar ripple (cut D, 2.9-3.9 s), 4.35 = a calmer 12 deg breath under the full reveal (cut E, 3.9-5.0 s).
  centresS: [0.40, 1.35, 3.30, 4.35],
  chordDeg: [7.0, 26.0, 26.0, 12.0],   // target chord of the centre column of the FRONT sheet at each hold
  risesS: [0.40, 0.38, 0.40, 0.40],
  holdsS: [0.10, 0.10, 0.12, 0.08],
  fallsS: [0.60, 0.55, 0.55, 0.60],
  riseS: 0.72,
  holdS: 0.3,
  fallS: 1.15,
  sweepS: 0.35,                         // the gust crosses the width in 0.35 s (left edge first)
  flutterDeg: 1.9,                      // travelling ripple of the direction angle (middle of the sheet only)
  flutterHz: 2.1,
  windwardBias: 0.06,                   // the left (windward) edge lifts up to 6 % more than the centre, the right edge 6 % less
  lateralRatio: 0.5,                    // free edge slides downwind (+x) by ratio * tip angle
  tipCapDeg: 34.0,                      // soft limiter: no direction angle goes above this (and never above 35)
  K: 4.2,
} as const;

export type SheetId = 'front' | 'mid' | 'back';
export const SHEETS: Record<SheetId, { factor: number; lagS: number; z: number; flutterPhase: number }> = {
  front: { factor: 1.0, lagS: 0.0, z: 0.1, flutterPhase: 0.0 },
  mid: { factor: 0.55, lagS: 0.11, z: 0.05, flutterPhase: 1.3 },
  back: { factor: 0.32, lagS: 0.22, z: 0.0, flutterPhase: 2.6 },
};

const N_INT = 96;

/** Raised-cosine gust with a hold: 0 outside, 1 on the hold [-hold/2, +hold/2] around the centre, zero slope at every join. */
export function gustBump(dt: number, riseS: number = GUST.riseS, holdS: number = GUST.holdS, fallS: number = GUST.fallS): number {
  const h2 = holdS / 2;
  if (dt >= -h2 && dt <= h2) return 1;
  if (dt < -h2) { const d = -h2 - dt; return d >= riseS ? 0 : 0.5 * (1 + Math.cos((Math.PI * d) / riseS)); }
  const d = dt - h2; return d >= fallS ? 0 : 0.5 * (1 + Math.cos((Math.PI * d) / fallS));
}

const shape = (s: number): number => 1 - Math.pow(1 - s, GUST.K);
const env = (s: number): number => 4 * s * (1 - s);                 // flutter envelope: 0 at both ends
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Soft limiter: identity up to 28 deg, then approaches `cap` asymptotically (never reaches it). */
export function limit(x: number): number {
  const knee = 28, cap = GUST.tipCapDeg;
  if (x <= knee) return x;
  return knee + (cap - knee) * Math.tanh((x - knee) / (cap - knee));
}

export type Column = { y: Float64Array; z: Float64Array; x: Float64Array; alpha: Float64Array };

/** Side view of one column: tip angle (deg), flutter amplitude (deg) and phase (rad). */
export function columnSide(tip: number, rows: number = N_INT, flutterDeg = 0, phase = 0): Column {
  const y = new Float64Array(rows + 1), z = new Float64Array(rows + 1), x = new Float64Array(rows + 1), alpha = new Float64Array(rows);
  const ds = SHEET.L / rows;
  const betaTip = rad(tip * GUST.lateralRatio);
  for (let i = 0; i < rows; i++) {
    const s = (i + 0.5) / rows;
    let a = tip * shape(s) + flutterDeg * env(s) * Math.sin(phase - 5.2 * s);
    a = Math.min(a, GUST.tipCapDeg);                                  // hard safety on top of the soft limiter
    alpha[i] = a;
    const b = betaTip * s;
    y[i + 1] = y[i] - ds * Math.cos(rad(a)) * Math.cos(b);
    z[i + 1] = z[i] + ds * Math.sin(rad(a)) * Math.cos(b);
    x[i + 1] = x[i] + ds * Math.sin(b);
  }
  return { y, z, x, alpha };
}

export function chordOfColumn(c: Column, rows: number = N_INT): number { return deg(Math.atan2(c.z[rows], -c.y[rows])); }
export function chordDegOfTip(tip: number): number { return chordOfColumn(columnSide(tip, 200), 200); }

/** The unlimited tip angle whose chord equals `chordDeg` (bisection; the soft limiter is applied after, so the peak lands a little lower). */
export function tipForChord(chordDeg: number): number {
  let lo = 0, hi = 60;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (chordDegOfTip(limit(mid)) < chordDeg) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
const TIP_PEAKS: number[] = GUST.chordDeg.map(tipForChord);

/** Raw gust amplitude 0..1 at local time tt for the strongest gust (plus which gust), used for tip and flutter. */
function drive(tt: number): { amp: number; unit: number } {
  let amp = 0, unit = 0;
  for (let k = 0; k < GUST.centresS.length; k++) {
    const b = gustBump(tt - GUST.centresS[k], GUST.risesS[k], GUST.holdsS[k], GUST.fallsS[k]);
    amp += TIP_PEAKS[k] * b; unit = Math.max(unit, b);
  }
  return { amp, unit };
}

/** End-tangent parameter (deg) of column u (0 = windward left edge) of a sheet at comp time t, after the soft limiter. */
export function tipDeg(sheet: SheetId, u: number, t: number): number {
  const sh = SHEETS[sheet];
  const tt = t - sh.lagS - GUST.sweepS * (u - 0.5);
  const { amp } = drive(tt);
  return limit(sh.factor * amp * (1 + GUST.windwardBias * (1 - 2 * u)));
}
export function flutterOf(sheet: SheetId, u: number, t: number): { deg: number; phase: number } {
  const sh = SHEETS[sheet];
  const tt = t - sh.lagS - GUST.sweepS * (u - 0.5);
  const { unit } = drive(tt);
  return { deg: GUST.flutterDeg * Math.max(sh.factor, 0.35) * unit * unit, phase: 2 * Math.PI * GUST.flutterHz * tt + sh.flutterPhase };
}
const rawCol = (sheet: SheetId, u: number, t: number, rows: number): Column => {
  const f = flutterOf(sheet, u, t);
  return columnSide(tipDeg(sheet, u, t), rows, f.deg, f.phase);
};
/** The rendered sheets never touch: at every row the sheet behind keeps at least GAP_MIN of z distance to the one in front of it (0.05 at rest). */
export const GAP_MIN = 0.047;
const ORDER: SheetId[] = ['front', 'mid', 'back'];
function clampBehind(c: Column, ahead: Column, zAhead: number, zSelf: number, rows: number): Column {
  const z = Float64Array.from(c.z);
  for (let r = 0; r <= rows; r++) z[r] = Math.min(z[r], zAhead + ahead.z[r] - GAP_MIN - zSelf);
  return { ...c, z };
}
const colSide = (sheet: SheetId, u: number, t: number, rows: number): Column => {
  let c = rawCol('front', u, t, rows);
  if (sheet === 'front') return c;
  const m = clampBehind(rawCol('mid', u, t, rows), c, SHEETS.front.z, SHEETS.mid.z, rows);
  if (sheet === 'mid') return m;
  return clampBehind(rawCol('back', u, t, rows), m, SHEETS.mid.z, SHEETS.back.z, rows);
};
void ORDER;

/** Vertex positions of a sheet mesh at comp time t: (cols + 1) x (rows + 1) vertices, row 0 = the dowel edge, index = (row * (cols + 1) + col) * 3. */
export function sheetPositions(sheet: SheetId, t: number, cols: number, rows: number, out?: Float32Array): Float32Array {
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

export type Lift = {
  t: number;
  frontChordDeg: number;       // centre column of the front sheet (Jan): the number reported
  frontChordMaxDeg: number;    // the largest of 9 columns
  frontChordMinDeg: number;    // the smallest of 9 columns
  frontEndTangentMaxDeg: number; // direction of the last row (y / z plane), the largest of 9 columns
  frontLocalMaxDeg: number;    // largest local direction angle anywhere on the sheet (9 columns)
  febChordDeg: number;
  marChordDeg: number;
  minGapFrontFeb: number;      // smallest z distance between Jan and Feb at the same row and column (0.05 at rest)
  minGapFebMar: number;
  rawMinGapFrontFeb: number;   // the same distance BEFORE the keep-apart clamp (negative = the clamp had to act on that frame)
};

const COLS_SAMPLE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const tangentOf = (c: Column, rows: number) => deg(Math.atan2(c.z[rows] - c.z[rows - 1], -(c.y[rows] - c.y[rows - 1])));

export function liftAt(t: number): Lift {
  let chordMax = 0, chordMin = Infinity, tanMax = 0, localMax = 0, gapFM = Infinity, gapMB = Infinity, rawFM = Infinity;
  for (const u of COLS_SAMPLE) {
    const f = colSide('front', u, t, N_INT), m = colSide('mid', u, t, N_INT), b = colSide('back', u, t, N_INT);
    const ch = chordOfColumn(f);
    chordMax = Math.max(chordMax, ch); chordMin = Math.min(chordMin, ch);
    tanMax = Math.max(tanMax, tangentOf(f, N_INT));
    for (let i = 0; i < N_INT; i++) localMax = Math.max(localMax, f.alpha[i]);
    const rf = rawCol('front', u, t, N_INT), rm = rawCol('mid', u, t, N_INT);
    for (let r = 0; r <= N_INT; r++) rawFM = Math.min(rawFM, SHEETS.front.z + rf.z[r] - (SHEETS.mid.z + rm.z[r]));
    for (let r = 0; r <= N_INT; r++) {
      gapFM = Math.min(gapFM, SHEETS.front.z + f.z[r] - (SHEETS.mid.z + m.z[r]));
      gapMB = Math.min(gapMB, SHEETS.mid.z + m.z[r] - (SHEETS.back.z + b.z[r]));
    }
  }
  return {
    t,
    frontChordDeg: chordOfColumn(colSide('front', 0.5, t, N_INT)),
    frontChordMaxDeg: chordMax,
    frontChordMinDeg: chordMin,
    frontEndTangentMaxDeg: tanMax,
    frontLocalMaxDeg: localMax,
    febChordDeg: chordOfColumn(colSide('mid', 0.5, t, N_INT)),
    marChordDeg: chordOfColumn(colSide('back', 0.5, t, N_INT)),
    minGapFrontFeb: gapFM,
    minGapFebMar: gapMB,
    rawMinGapFrontFeb: rawFM,
  };
}
