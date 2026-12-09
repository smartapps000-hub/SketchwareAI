// Calendar paper stack: sheets arrive one by one (stagger in frames), flex 1-3 deg while flying (rotateX/rotateY that
// returns to EXACTLY 0 at landing, so the resting sheet is a flat, undistorted image), the contact shadow tightens on
// landing and spreads on lift. Only the top sheet gets a small damped settle (it is the one the eye lands on). A lift
// raises the top sheet's edge first, then slides it away to reveal the next sheet. Rigid transforms only: dates and
// artwork are never warped or stretched.
import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { clamp, easeSettle, lerp, ramp, seeded, shadowCss, unit } from "./math";

export type PaperStackProps = {
  sheets: string[]; // bottom -> top
  srcW: number;
  srcH: number;
  cx: number; // stack centre in the frame
  cy: number;
  h: number; // sheet height in px (width from the source aspect)
  arriveAt: number; // first sheet's flight start
  stagger?: number; // frames between arrivals (3-6 at 60 fps)
  flight?: number; // flight frames
  liftAt?: number; // top sheet leaves (edge lift, then slide)
  perspective?: number;
};

/** Pose of sheet i at frame f (exported for the checks). */
export const sheetPose = (p: PaperStackProps, i: number, f: number) => {
  const n = p.sheets.length;
  const stagger = p.stagger ?? 5;
  const flight = p.flight ?? 24;
  const a = p.arriveAt + i * stagger;
  const u = ramp(f, a, a + flight, easeSettle);
  const top = i === n - 1;
  const restRot = top ? 0 : seeded(`sheet-rot-${i}`) * 1.4;
  const restDx = top ? 0 : seeded(`sheet-dx-${i}`) * 5;
  const restDy = top ? 0 : seeded(`sheet-dy-${i}`) * 4;
  const w = (p.h * p.srcW) / p.srcH;
  let x = lerp(p.cx + 1150, p.cx + restDx, u);
  let y = lerp(p.cy + 70, p.cy + restDy, u);
  let rot = lerp(9, restRot, u);
  // paper flex while flying: 1-3 deg, exactly 0 once landed
  const flexEnv = Math.sin(Math.PI * unit(u));
  let flexY = -2.6 * flexEnv;
  let flexX = 1.4 * flexEnv;
  let lift = unit(1 - u * 1.15);
  // top sheet: small damped settle after landing (2 cycles, < 4 px)
  if (top && f > a + flight) {
    const t = (f - (a + flight)) / 60;
    y += -3.5 * Math.exp(-7 * t) * Math.sin(2 * Math.PI * 2.4 * t);
  }
  if (top && p.liftAt !== undefined && f >= p.liftAt) {
    const e = ramp(f, p.liftAt, p.liftAt + 12); // edge lift
    const s = ramp(f, p.liftAt + 8, p.liftAt + 44); // slide away
    y += -14 * e - 40 * s;
    x += 1250 * s * s; // leaves to the right, away from the caption column
    rot += 3.5 * e + 6 * s;
    flexX = 2.2 * e * (1 - s); // the lifted edge bows a little (back to 0 off screen)
    flexY = 1.5 * e * (1 - s);
    lift = clamp(e, 0, 1);
  }
  return { x, y, w, h: p.h, rot, flexX, flexY, lift, landed: u >= 1, started: f >= a };
};

export const PaperStack: React.FC<PaperStackProps> = (p) => {
  const f = useCurrentFrame();
  return (
    <>
      {p.sheets.map((src, i) => {
        const s = sheetPose(p, i, f);
        if (!s.started) return null;
        // the bottom sheet carries the full grounded shadow; upper sheets mostly contact (they rest on paper)
        const strength = i === 0 ? 1 : 0.5 + 0.5 * s.lift;
        return (
          <div key={i} style={{ position: "absolute", left: s.x - s.w / 2, top: s.y - s.h / 2, width: s.w, height: s.h, perspective: p.perspective ?? 1800 }}>
            <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "50% 50%",
              transform: `rotateZ(${s.rot.toFixed(3)}deg) rotateX(${s.flexX.toFixed(3)}deg) rotateY(${s.flexY.toFixed(3)}deg)` }}>
              {/* paper thickness: a 2 px edge plate peeking right/below */}
              <div style={{ position: "absolute", inset: 0, transform: "translate(1.6px, 2.2px)", background: "#D8D4CC", borderRadius: 3, boxShadow: shadowCss(s.lift, 0.9, strength) }} />
              <Img src={src} style={{ position: "absolute", inset: 0, width: s.w, height: s.h, borderRadius: 2, display: "block" }} />
              {/* soft key light from the upper left on the paper surface (a sheen, no colour cast) */}
              <div style={{ position: "absolute", inset: 0, borderRadius: 2, pointerEvents: "none",
                background: `linear-gradient(135deg, rgba(255,255,255,${(0.1 + 0.1 * s.lift).toFixed(3)}) 0%, rgba(255,255,255,0) 40%, rgba(0,0,0,${(0.03 + 0.05 * s.lift).toFixed(3)}) 100%)` }} />
            </div>
          </div>
        );
      })}
    </>
  );
};
