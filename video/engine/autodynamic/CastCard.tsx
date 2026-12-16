// Engine 2 primitive, v1.8.0 (owner's "final production pivot", 16 Dec 2026): one character as a WAIST-UP picture inside a rounded studio card, a clean motion-graphics frame.
//
// Replaces the whole-body standee (RigPuppet.tsx, kept for reference, no longer drawn by RivalryStage): no feet, no floor, no trousers under the captions, no shrinking
// next to a partner, no floating hands. A card is drawn in a 440 x 640 design box (CARD in AutoStageDirector.ts) and scaled to its slot.
//   * the picture is a pose cut-out from public/v9/poses/<rig>/<pose>.png (scripts/make-poses.py; private, git-ignored): Chitti has a dozen poses cut from the owner's
//     R01 / R02 / R13 sheets and the concept plate (he is never mirrored: his logo head), the humans have one clean pose each (arms at the sides) because the pack holds no
//     other clean one; the poses cross-fade softly at each new line (AutoStageDirector.poseTimeline / poseAt); a human cuts in closer (chest-up) on emotional lines;
//   * a soft shadow, a spring entrance (the caller moves the card), a gentle breathing scale 1.00 -> 1.015, a warm glow behind the head, two flat accent shapes (a disc and a ring),
//     an active-speaker focus ring (amber, red for a scolding), and dimming of the listeners (the /effects spotlight);
//   * NOTHING rotates (tests/test-stage-director.cjs reads this file with its comments removed).
// Honest limits: no lip-sync and no facial expression change (flat pictures); the small R02 poses are enlarged once (make-poses.py) and look softer than the R13 / concept ones.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { CARD } from './AutoStageDirector';
import { POSE_META } from './poseTable';

export type CardActor = 'A' | 'B' | 'S' | 'F';
export const RIG_DIR: Record<CardActor, string> = { A: 'editor', B: 'chitti', S: 'samba', F: 'ananya' };
const HEAD_TARGET = 196;   // design px of Chitti's head width in a 440 wide card
const HEAD_TOP = 58;       // design px from the card's top edge to the top of his head
const AMBER = '#FFC247', ORANGE = '#FF7900';

export type CardProps = {
  actor: CardActor;
  x: number;                      // centre x on the 1920 canvas
  w: number;                      // card width (design px of the canvas), see cardWidth()
  top: number;                    // top edge on the canvas
  pose: { cur: string; prev: string; u: number };
  closeK?: number;                // 1 = waist-up, up to 1.28 = chest-up (humans only)
  focus?: number;                 // 0..1 active-speaker ring
  danger?: number;                // 0..1 turns the ring red (a scolding)
  dim?: number;                   // 0..1 listeners are dimmed (spotlight)
  breath?: number;                // scale from breathScale()
  dx?: number; dy?: number; sx?: number; sy?: number;
  opacity?: number;
  level?: number;                 // 0..1 loudness: a tiny extra push while the line is loud
};

const poseLayout = (actor: CardActor, pose: string) => {
  const rig = RIG_DIR[actor];
  const m = POSE_META[rig]?.[pose] ?? POSE_META[rig]?.neutral;
  if (!m) return null;
  if (actor === 'B') {
    const head = m.head ?? m.w / 3;
    const k = Math.min(HEAD_TARGET / head, (CARD.w * 1.16) / m.w);
    const iw = m.w * k, ih = m.h * k;
    let top = HEAD_TOP - (m.hy ?? 0) * k;
    if (top + ih < CARD.h) top = CARD.h - ih;                 // never leave a gap under the waist
    return { src: staticFile(`v9/poses/${rig}/${pose}.png`), left: CARD.w / 2 - (m.hx ?? m.w / 2) * k, top, w: iw, h: ih };
  }
  const k = (CARD.w * 1.03) / m.w;
  return { src: staticFile(`v9/poses/${rig}/neutral.png`), left: (CARD.w - m.w * k) / 2, top: 26, w: m.w * k, h: m.h * k };
};

const PoseImg: React.FC<{ actor: CardActor; pose: string; opacity: number; closeK: number }> = ({ actor, pose, opacity, closeK }) => {
  const L = poseLayout(actor, pose);
  if (!L || opacity <= 0.002) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity, transformOrigin: '50% 14%', transform: actor === 'B' ? undefined : `scale(${closeK})` }}>
      <Img src={L.src} style={{ position: 'absolute', left: L.left, top: L.top, width: L.w, height: L.h, maxWidth: 'none' }} />
    </div>
  );
};

export const CastCard: React.FC<CardProps> = ({
  actor, x, w, top, pose, closeK = 1, focus = 0, danger = 0, dim = 0, breath = 1, dx = 0, dy = 0, sx = 1, sy = 1, opacity = 1, level = 0,
}) => {
  const k = w / CARD.w;
  const h = CARD.h * k;
  const ring = danger > 0.5 ? '255,70,40' : '255,150,30';
  const dimFilter = dim > 0.01 ? `brightness(${(1 - 0.24 * dim).toFixed(3)}) saturate(${(1 - 0.2 * dim).toFixed(3)})` : undefined;
  const fadeCur = pose.u, fadePrev = 1 - pose.u;
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top, width: w, height: h, opacity, filter: dimFilter, transformOrigin: '50% 100%',
        transform: `translate(${dx}px, ${dy}px) scale(${breath * sx * (1 + level * 0.006)}, ${breath * sy})`,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, width: CARD.w, height: CARD.h, transformOrigin: '0 0', transform: `scale(${k})` }}>
        {/* flat accent shapes behind the frame: a warm disc, a ring */}
        <div style={{ position: 'absolute', right: -48, top: -40, width: 236, height: 236, borderRadius: '50%', background: `linear-gradient(135deg, ${ORANGE}, ${AMBER})`, opacity: 0.95 }} />
        <div style={{ position: 'absolute', left: -38, bottom: 54, width: 96, height: 96, borderRadius: '50%', border: `11px solid ${AMBER}`, opacity: 0.9, boxSizing: 'border-box' }} />
        {/* the frame */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 38, overflow: 'hidden', background: 'linear-gradient(180deg, #FFFFFF 0%, #EDEFF3 100%)', boxShadow: '0 26px 54px rgba(24,26,36,0.26), 0 6px 14px rgba(24,26,36,0.14)', border: '2px solid rgba(255,255,255,0.95)', boxSizing: 'border-box' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 17%, rgba(255,199,71,0.55), rgba(255,199,71,0) 56%)' }} />
          <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'radial-gradient(#111114 1.4px, transparent 1.6px)', backgroundSize: '28px 28px' }} />
          <PoseImg actor={actor} pose={pose.prev} opacity={fadePrev > 0.002 ? 1 : 0} closeK={closeK} />
          <PoseImg actor={actor} pose={pose.cur} opacity={fadePrev > 0.002 ? fadeCur : 1} closeK={closeK} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: 'linear-gradient(to top, rgba(17,17,20,0.20), rgba(17,17,20,0))' }} />
        </div>
        {/* active-speaker focus ring */}
        <div style={{ position: 'absolute', inset: -7, borderRadius: 45, boxShadow: `0 0 0 5px rgba(${ring},${(0.95 * focus).toFixed(3)}), 0 0 46px rgba(${ring},${(0.55 * focus).toFixed(3)})`, pointerEvents: 'none' }} />
      </div>
    </div>
  );
};
