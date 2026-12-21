import React from "react";
import sigData from "./sigAllura.json";

/**
 * "AiTechApp" in a real calligraphic hand (v5.1). The letterforms are the OFL font Allura's outlines; the pen path (scripts/make-signature.py) is computed from their skeleton.
 * Every pen stroke is an SVG mask path whose stroke-dashoffset is animated, so the ink appears exactly where a nib travelled. A warm-gold wet-ink glint rides the nib.
 * Rotated counter-clockwise (angle < 0): the word is written bottom-to-top and reads upward, never upside-down.
 */
type Stroke = { d: string; len: number; w: number; pts: number[][] };
const SD = sigData as unknown as { w: number; h: number; outline: string; strokes: Stroke[] };
const PAD = 24;
const JUMP = 22;                       // virtual pen-up travel between two strokes (sig units)
const cl = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => { const t = cl(x); return t * t * (3 - 2 * t); };

const SCHED = (() => {
  let acc = 0;
  const starts = SD.strokes.map((s) => { const a = acc; acc += s.len + JUMP; return a; });
  return { starts, total: acc - JUMP };
})();

export const SIG_ASPECT = SD.h / (SD.w - 2 * PAD);          // height / inner width of the box

export const CursiveSig: React.FC<{
  f: number; start: number; end: number;          // frames: first ink pixel -> nib lift-off
  cx: number; cy: number;                         // centre of the (unrotated) box in screen px
  length: number;                                 // length of the word along its baseline in px
  angle: number;                                  // degrees, negative = counter-clockwise (written upward)
  uid: string;
}> = ({ f, start, end, cx, cy, length, angle, uid }) => {
  if (f < start) return null;
  const sc = length / (SD.w - 2 * PAD), bw = SD.w * sc, bh = SD.h * sc;
  const k = cl((f - start) / (end - start));
  const p = k + (ss(k) - k) * 0.55;                                // a nib starts briskly, lifts gently
  const D = p * SCHED.total;
  // head position
  let head: [number, number] | null = null, down = true;
  for (let i = 0; i < SD.strokes.length; i++) {
    const s = SD.strokes[i], a = SCHED.starts[i];
    if (D >= a && D <= a + s.len) { const c = D - a; let j = 0; while (j < s.pts.length - 2 && s.pts[j + 1][2] < c) j++; const q0 = s.pts[j], q1 = s.pts[j + 1], u = cl((c - q0[2]) / Math.max(0.01, q1[2] - q0[2])); head = [q0[0] + (q1[0] - q0[0]) * u, q0[1] + (q1[1] - q0[1]) * u]; break; }
    if (D > a + s.len && i < SD.strokes.length - 1 && D < SCHED.starts[i + 1]) { const n = SD.strokes[i + 1], e = s.pts[s.pts.length - 1], u = (D - a - s.len) / JUMP; head = [e[0] + (n.pts[0][0] - e[0]) * u, e[1] + (n.pts[0][1] - e[1]) * u]; down = false; break; }
  }
  if (!head && D >= SCHED.total) { const s = SD.strokes[SD.strokes.length - 1], e = s.pts[s.pts.length - 1]; head = [e[0], e[1]]; }
  const wash = ss((k - 0.965) / 0.035);                          // the last 0.4 % of ink (crossings the skeleton masks only just miss) arrives with the lift-off
  const glint = k < 1 ? 1 : 1 - cl((f - end) / 7);
  const gid = `ink-${uid}`, mid = `pen-${uid}`;
  return (
    <div style={{ position: "absolute", left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, transform: `rotate(${angle}deg)`, transformOrigin: "50% 50%", pointerEvents: "none" }}>
      <svg width={bw} height={bh} viewBox={`0 0 ${SD.w} ${SD.h}`} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={SD.w} y2="0">
            <stop offset="0" stopColor="#3A220F" /><stop offset="0.5" stopColor="#6E3F12" /><stop offset="1" stopColor="#9A5A16" />
          </linearGradient>
          <mask id={mid} maskUnits="userSpaceOnUse" x="-40" y="-40" width={SD.w + 80} height={SD.h + 80}>
            <rect x="-40" y="-40" width={SD.w + 80} height={SD.h + 80} fill="#000" />
            <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
              {SD.strokes.map((s, i) => {
                const r = cl((D - SCHED.starts[i]) / s.len);
                if (r <= 0) return null;
                return <path key={i} d={s.d} strokeWidth={s.w} strokeDasharray={`${s.len + 0.5} ${s.len + 2}`} strokeDashoffset={(s.len + 0.5) * (1 - r)} />;
              })}
            </g>
            {wash > 0 && <rect x="-40" y="-40" width={SD.w + 80} height={SD.h + 80} fill="#fff" opacity={wash} />}
          </mask>
        </defs>
        <g mask={`url(#${mid})`}>
          <path d={SD.outline} fill={`url(#${gid})`} stroke="#3A220F" strokeWidth={1.35 / sc} strokeLinejoin="round" />
        </g>
        {head && glint > 0 && (
          <g opacity={glint * (down ? 1 : 0.45)}>
            <circle cx={head[0]} cy={head[1]} r={9 / sc} fill="rgba(255,226,150,0.28)" />
            <circle cx={head[0]} cy={head[1]} r={2.6 / sc} fill="#FFF4D0" style={{ filter: "drop-shadow(0 0 4px #FFC247)" }} />
          </g>
        )}
      </svg>
    </div>
  );
};
