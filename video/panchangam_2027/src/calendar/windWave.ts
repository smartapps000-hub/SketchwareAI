// Side-breeze model for the three calendar sheets hanging from the dowel (calendar teaser, hero shot).
//
// PURE functions of time: no clocks, no randomness, so any frame renders the same on every machine.
// Units are scene units: a sheet is W = 3 wide and L = 4 high (the 3:4 of the V10 pages).
//
// How a sheet moves (a cantilever pinned at its top edge, the dowel):
//   * The wind comes from the left. A gust is a smooth bump (raised cosine, quick rise, slower settle), one per wave.
//   * The sheet keeps its length: the direction of each row is rotated by alpha(s) = thetaTip * (2s - s^2) (curvature largest at the dowel,
//     zero at the free edge, the shape of a loaded cantilever) and the rows are integrated from the dowel down, so nothing stretches.
//   * The gust sweeps across the width (SWEEP_S), so the lower left corner lifts first and the edge rolls to the right.
//   * A small lateral tilt pushes the free edge downwind (+x), which opens a wedge on the left where the next sheet shows.
//   * The sheets behind (Feb, Mar) are sheltered: smaller amplitude and a little later, so they never touch the front sheet.
//
// "Lift angle" in every log and in the report = the CHORD angle of the bottom edge: the angle between the hanging direction and the line from
// the dowel to the middle of the bottom edge, measured in the side view (y / z plane). The end tangent (how much the last row is curled) is
// logged beside it, because a reader may mean either.
export const SHEET = { W: 3, L: 4 } as const;
export const FPS = 30;
export const HERO_START_S = 5.0;          // the hero shot starts here in the 40 s teaser (global seconds)

export const WAVE = {
  peaksLocalS: [1.9, 5.1],                // hero-local seconds of each gust's peak = 6.9 s and 10.1 s in the teaser
  peakChordDeg: [28, 27],                 // target bottom-edge chord angle at each peak
  riseS: 0.85,                            // gust build-up before the peak
  fallS: 1.35,                            // settle after the peak (slower than the rise, like a real sheet)
  sweepS: 0.35,                           // delay of the gust between the left edge and the right edge
  rippleTipDeg: 1.2,                      // tiny secondary ripple (end-tangent degrees) so the motion is not mechanical
  rippleHz: 1.6,
  windwardBias: 0.12,                     // the windward (left) edge lifts up to 12 % more than the centre, the leeward edge 12 % less
  lateralRatio: 0.55,                     // lateral tilt of the free edge = ratio * tip angle (downwind, +x): the sheet slides sideways in a side breeze
} as const;

export type SheetId = 'front' | 'mid' | 'back';
export const SHEETS: Record<SheetId, { factor: number; lagS: number; z: number }> = {
  front: { factor: 1.0, lagS: 0.0, z: 0.10 },
  mid: { factor: 0.22, lagS: 0.10, z: 0.05 },
  back: { factor: 0.08, lagS: 0.20, z: 0.0 },
};

const N_INT = 96;                         // rows of the integration (and of the mesh)

/** Raised-cosine gust: 0 outside, 1 at dt = 0, zero slope at both ends and at the peak. */
export function bump(dt: number, riseS: number = WAVE.riseS, fallS: number = WAVE.fallS): number {
  if (dt <= -riseS || dt >= fallS) return 0;
  const h = dt < 0 ? riseS : fallS;
  return 0.5 * (1 + Math.cos((Math.PI * dt) / h));
}

/** Shape of the bending: end-tangent-normalised direction angle along the sheet, s in [0, 1] from the dowel. */
const shape = (s: number): number => 2 * s - s * s;

/** The side view (y down is negative, z toward the camera is positive) of one column for a given tip angle (degrees). */
export function columnSide(tipDeg: number, rows: number = N_INT): { y: Float64Array; z: Float64Array; x: Float64Array } {
  const y = new Float64Array(rows + 1), z = new Float64Array(rows + 1), x = new Float64Array(rows + 1);
  const ds = SHEET.L / rows;
  const betaTip = (tipDeg * WAVE.lateralRatio * Math.PI) / 180;
  for (let i = 0; i < rows; i++) {
    const s = (i + 0.5) / rows;
    const a = ((tipDeg * Math.PI) / 180) * shape(s);
    const b = betaTip * s;
    y[i + 1] = y[i] - ds * Math.cos(a) * Math.cos(b);
    z[i + 1] = z[i] + ds * Math.sin(a) * Math.cos(b);
    x[i + 1] = x[i] + ds * Math.sin(b);
  }
  return { y, z, x };
}

export function chordDegOfTip(tipDeg: number): number {
  const c = columnSide(tipDeg, 200);
  const n = c.y.length - 1;
  return (Math.atan2(c.z[n], -c.y[n]) * 180) / Math.PI;
}

/** The tip angle whose chord equals `chordDeg` (monotonic: bisection). */
export function tipForChord(chordDeg: number): number {
  let lo = 0, hi = 90;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (chordDegOfTip(mid) < chordDeg) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const TIP_PEAKS: number[] = WAVE.peakChordDeg.map(tipForChord);

/** Tip (end tangent) angle in degrees of column u (0 = windward left edge) of a sheet, at hero-local time t. */
export function tipDeg(sheet: SheetId, u: number, t: number): number {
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

/**
 * Vertex positions of a sheet mesh at hero-local time t: (cols + 1) x (rows + 1) vertices, row 0 = the dowel edge. Fills `out` when given.
 * Row-major: index = (row * (cols + 1) + col) * 3.
 */
export function sheetPositions(sheet: SheetId, t: number, cols: number, rows: number, out?: Float32Array): Float32Array {
  const n = (cols + 1) * (rows + 1) * 3;
  const pos = out && out.length === n ? out : new Float32Array(n);
  const z0 = SHEETS[sheet].z;
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const c = columnSide(tipDeg(sheet, u, t), rows);
    const x0 = (u - 0.5) * SHEET.W;
    for (let r = 0; r <= rows; r++) {
      const k = (r * (cols + 1) + i) * 3;
      pos[k] = x0 + c.x[r];
      pos[k + 1] = SHEET.L / 2 + c.y[r];   // the dowel edge sits at +L/2, the free edge hangs to -L/2
      pos[k + 2] = z0 + c.z[r];
    }
  }
  return pos;
}

export type Lift = {
  t: number;
  frontChordDeg: number;       // centre column, the number reported
  frontChordMaxDeg: number;    // the largest of 9 columns
  frontChordMinDeg: number;    // the smallest of 9 columns (leeward edge)
  frontTipMaxDeg: number;      // end tangent (curl of the last row), the largest of 9 columns
  midChordDeg: number;
  backChordDeg: number;
  minGapFrontMid: number;      // smallest distance between the two sheets in z at the same row (0.05 at rest)
};

const COLS_SAMPLE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];

export function liftAt(t: number): Lift {
  const chord = (id: SheetId, u: number) => {
    const c = columnSide(tipDeg(id, u, t), N_INT);
    return (Math.atan2(c.z[N_INT], -c.y[N_INT]) * 180) / Math.PI;
  };
  let chordMax = 0, chordMin = Infinity, tipMax = 0, gap = Infinity;
  for (const u of COLS_SAMPLE) {
    chordMax = Math.max(chordMax, chord('front', u));
    chordMin = Math.min(chordMin, chord('front', u));
    tipMax = Math.max(tipMax, tipDeg('front', u, t));
    const f = columnSide(tipDeg('front', u, t), N_INT), m = columnSide(tipDeg('mid', u, t), N_INT);
    for (let r = 0; r <= N_INT; r++) gap = Math.min(gap, SHEETS.front.z + f.z[r] - (SHEETS.mid.z + m.z[r]));
  }
  return {
    t,
    frontChordDeg: chord('front', 0.5),
    frontChordMaxDeg: chordMax,
    frontChordMinDeg: chordMin,
    frontTipMaxDeg: tipMax,
    midChordDeg: chord('mid', 0.5),
    backChordDeg: chord('back', 0.5),
    minGapFrontMid: gap,
  };
}
