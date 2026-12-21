// Camera of the 10 s hook v3: five hard-cut shots ("tak-tak") in the first five seconds, each with its own move and its own direction.
//   A  0.0-0.9 s   LEFT -> RIGHT macro slide (v4: crop nudged down 0.23 world units and the start moved right, so it opens with 2027 + JANUARY జనవరి in frame and the TTD attribution line stays above it; the PNG is unaltered), angled, motion from frame 0
//   B  0.9-1.9 s   RIGHT -> LEFT low snap under the sheet while Jan lifts (24-27 deg) and Feb shows underneath; the whole sheet stays in frame
//   C  1.9-2.9 s   diagonal tight snap onto the festival list + dates of Jan
//   D  2.9-3.9 s   16-20 deg off-axis side parallax: Jan -> Feb -> Mar ripple
//   E  3.9-5.0 s   full reveal: dowel, cords, calendar, then the whip-pan out (in CalendarHook.tsx)
// Pure functions of the frame.
export type V3 = [number, number, number];
export type CamCut = { f0: number; f1: number; p0: V3; l0: V3; p1: V3; l1: V3; fov0: number; fov1: number; ease: "out" | "io" | "lin" };
export const CUTS_AT = [0, 27, 57, 87, 117, 150] as const;
export const CUTS: CamCut[] = [
  { f0: 0, f1: 27, p0: [-0.3, 0.79, 1.4], l0: [-0.1, 0.95, 0.1], p1: [0.65, 0.77, 1.5], l1: [0.85, 0.93, 0.1], fov0: 27, fov1: 27, ease: "lin" },
  { f0: 27, f1: 57, p0: [2.6, -4.6, 7.4], l0: [0.5, 0.0, 0.7], p1: [-1.4, -4.7, 7.0], l1: [-0.2, 0.0, 0.7], fov0: 34, fov1: 34, ease: "out" },
  { f0: 57, f1: 87, p0: [0.15, -0.62, 1.5], l0: [0.05, -0.35, 0.1], p1: [-0.6, 0.0, 1.3], l1: [-0.66, 0.22, 0.1], fov0: 27, fov1: 27, ease: "out" },
  { f0: 87, f1: 117, p0: [-3.5, -0.7, 9.0], l0: [0.0, 0.1, 0.4], p1: [-2.8, -0.8, 8.5], l1: [0.0, 0.1, 0.4], fov0: 28, fov1: 28, ease: "io" },
  { f0: 117, f1: 150, p0: [-1.4, -0.2, 9.4], l0: [0.0, 0.2, 0.3], p1: [0.2, 0.2, 10.4], l1: [0.0, 0.2, 0.3], fov0: 28, fov1: 28, ease: "io" },
];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const easeOf = (kind: CamCut["ease"], u: number) => (kind === "out" ? 1 - (1 - u) * (1 - u) : kind === "io" ? u * u * (3 - 2 * u) : u);
export function camAt(f: number) {
  let c = CUTS[CUTS.length - 1];
  for (const k of CUTS) if (f >= k.f0 && f < k.f1) { c = k; break; }
  const u = Math.min(1, Math.max(0, (f - c.f0) / (c.f1 - 1 - c.f0)));
  const e = easeOf(c.ease, u);
  const v = (a: V3, b: V3): V3 => [mix(a[0], b[0], e), mix(a[1], b[1], e), mix(a[2], b[2], e)];
  return { p: v(c.p0, c.p1), l: v(c.l0, c.l1), fov: mix(c.fov0, c.fov1, e), cut: CUTS.indexOf(c) };
}
