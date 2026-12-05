// Hook prototype for the PixelLab calendar tutorial (16:9). Picture only: no audio yet (lean-workflow gate 1).
// Layer stack, back to front (see docs/reference-insiderforce-agentvolt.md): L0 studio canvas + grid + vignette,
// L1 card stack with soft long shadows, L2 caption block, L3 watermark. The calendar pages are the owner's own
// work (private sources repo, public/assets/calendars is git-ignored). Words are placeholders until the voice exists.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "../engine/fonts";
import { StudioCanvas } from "../engine/Canvas";
import { RefCaption, type RefLine } from "../engine/RefCaption";
import { drift, lerp, springHz } from "../engine/motion";

export const HOOK_FPS = 60;
export const HOOK_SECONDS = 8;

// Measured on the reference's first tile: critically damped, 1.73 Hz, enters 1.36x and settles to 1.0x in ~0.9 s.
const ENTER = { f: 1.73, zeta: 1.0, scaleFrom: 1.36 } as const;
// A tile arrives every 0.63 s in the reference; the calendars arrive every 0.7 s so each gets a clear beat.
export type MonthCard = { file: string; at: number; from: { x: number; y: number } };
const MONTHS: readonly MonthCard[] = [
  { file: "01_January_2880x3840.jpg", at: 0.0, from: { x: -120, y: -820 } },
  { file: "02_February_2880x3840.jpg", at: 0.7, from: { x: -460, y: 420 } },
  { file: "03_March_2880x3840.jpg", at: 1.4, from: { x: -80, y: -820 } },
  { file: "04_April_2880x3840.jpg", at: 2.1, from: { x: -520, y: 300 } },
];
/** how far every later card pushes the earlier ones back (px, px, scale share, degrees per card) */
export type PushStep = { dx: number; dy: number; sc: number; rot: number };
export const PUSH: PushStep = { dx: 66, dy: 18, sc: 0.045, rot: 1.6 };

const CARD_H = 800;
const CARD_W = Math.round((CARD_H * 3) / 4);

const LINES: RefLine[] = [
  { words: [{ w: "Calendar", at: 0.55 }, { w: "design", at: 0.95, em: true }] },
  { words: [{ w: "mee", at: 1.55 }, { w: "phone", at: 1.8 }, { w: "lone", at: 2.05 }] },
  { words: [{ w: "PixelLab", at: 2.7, em: true }, { w: "tho!", at: 3.2 }] },
];

export const Card: React.FC<{ t: number; i: number; months?: readonly MonthCard[]; push?: PushStep; cx?: number }> = ({ t, i, months = MONTHS, push = PUSH, cx = 640 }) => {
  const m = months[i];
  const dt = t - m.at;
  const s = springHz(dt, ENTER.f, ENTER.zeta);
  const enterScale = lerp(ENTER.scaleFrom, 1, s);
  const ex = (1 - s) * m.from.x;
  const ey = (1 - s) * m.from.y;
  // every card that arrives later pushes this one back: offset k = how many cards came after it
  let back = 0;
  for (let j = i + 1; j < months.length; j++) back += springHz(t - months[j].at, ENTER.f, ENTER.zeta);
  const k = back;
  const dx = -k * push.dx;
  const dy = -k * push.dy;
  const sc = enterScale * (1 - push.sc * k);
  const rot = -k * push.rot;
  const dim = Math.min(0.28, 0.1 * k);
  const lift = enterScale - 1; // closer to the lens = softer, longer shadow
  const sh = 1 + lift * 2.2;
  const jx = drift(t, `cx${i}`, 2.4);
  const jy = drift(t, `cy${i}`, 2.4);
  if (dt < -0.02) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: cx + dx + ex + jx - CARD_W / 2,
        top: 540 + dy + ey + jy - CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transform: `scale(${sc}) rotate(${rot}deg)`,
        transformOrigin: "50% 50%",
        borderRadius: 16,
        overflow: "hidden",
        background: "#FFF",
        boxShadow: [
          `0 2px 4px rgba(17,17,20,0.20)`,
          `0 ${18 * sh}px ${34 * sh}px -8px rgba(17,17,20,0.30)`,
          `${34 * sh}px ${56 * sh}px ${90 * sh}px -18px rgba(17,17,20,0.20)`,
        ].join(", "),
      }}
    >
      <Img src={staticFile(`assets/calendars/${m.file}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {dim > 0 ? <AbsoluteFill style={{ background: `rgba(17,17,20,${dim})` }} /> : null}
    </div>
  );
};

export const PlpHookScene: React.FC<{ t: number }> = ({ t }) => {
  const push = 1 + 0.035 * Math.min(1, t / HOOK_SECONDS); // slow camera push, never static
  return (
    <AbsoluteFill>
      <StudioCanvas t={t} focus={[{ x: 640, y: 540, r: 640, strength: 0.9 }]} marks={{ sketch: 0, aitech: 0 }} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "42% 50%" }}>
        {MONTHS.map((_, i) => (
          <Card key={i} t={t} i={i} />
        ))}
        <div style={{ position: "absolute", left: 1060, top: 345 }}>
          <RefCaption lines={LINES} t={t} size={88} gap={12} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
