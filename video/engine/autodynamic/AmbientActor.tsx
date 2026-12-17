// Engine 2 primitive, v1.9.0 (owner's "final hard-fail production build", 17 Dec 2026, Hard Rule 1): one character as a compact, subtle AMBIENT silhouette on the
// background layer. It replaces CastCard.tsx (the rounded studio card with a frame, shadows, accent shapes and a focus ring, v1.8.0), which is no longer drawn.
//   * NO container of any kind: no border, no rounded plate, no shadow, no ring. The picture is a pose cut-out (public/v9/poses/<rig>/<pose>.png, private, git-ignored).
//   * its opacity arrives from the caller (ambientOpacity in AutoStageDirector.ts: 0.30 for the speaker, 0.16 for a silent listener, smooth fades), the stage draws it
//     below every foreground element (Z in AutoStageDirector.ts);
//   * a soft feathered bottom edge (a CSS mask, no cut line), a slight desaturation and a warm-white lift so the cut-out blends into the #F5F5F7 studio;
//   * it never rotates (tests read this file with its comments removed); it only breathes and nudges (translate + scale).
// Honest limits: flat pictures: no lip-sync, no facial-expression change; one clean pose per human, a pool of poses for Chitti.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { AMBIENT } from './AutoStageDirector';
import { POSE_META } from './poseTable';

export type AmbientActorId = 'A' | 'B' | 'S' | 'F';
export const RIG_DIR: Record<AmbientActorId, string> = { A: 'editor', B: 'chitti', S: 'samba', F: 'ananya' };

export type AmbientProps = {
  actor: AmbientActorId;
  x: number;                                         // centre x on the 1920 canvas
  pose: { cur: string; prev: string; u: number };    // from poseAt(): the pose and the one before it, cross-fade progress 0..1
  opacity: number;                                   // from ambientOpacity(): never above 0.32
  breath?: number;                                   // scale from breathScale()
  dx?: number; dy?: number; sx?: number; sy?: number;
  height?: number;                                   // picture height in design px (default AMBIENT.height)
};

const layout = (actor: AmbientActorId, pose: string, h: number) => {
  const rig = RIG_DIR[actor];
  const m = POSE_META[rig]?.[pose] ?? POSE_META[rig]?.neutral;
  if (!m) return null;
  const k = h / m.h, w = m.w * k;
  const file = actor === 'B' ? pose : 'neutral';
  // Chitti is centred on his head (the logo), the humans on their picture
  const cx = actor === 'B' ? (m.hx ?? m.w / 2) * k : w / 2;
  return { src: staticFile(`v9/poses/${rig}/${file}.png`), w, h, cx };
};

const FRAME_W = 640;   // the wrapper is wider than any picture; the mask only fades the bottom, nothing is clipped at the sides

const PoseImg: React.FC<{ actor: AmbientActorId; pose: string; opacity: number; height: number }> = ({ actor, pose, opacity, height }) => {
  const L = layout(actor, pose, height);
  if (!L || opacity <= 0.002) return null;
  return <Img src={L.src} style={{ position: 'absolute', left: FRAME_W / 2 - L.cx, top: 0, width: L.w, height: L.h, maxWidth: 'none', opacity }} />;
};

export const AmbientActor: React.FC<AmbientProps> = ({ actor, x, pose, opacity, breath = 1, dx = 0, dy = 0, sx = 1, sy = 1, height = AMBIENT.height }) => {
  const op = Math.min(AMBIENT.max, Math.max(0, opacity));   // a hard ceiling: the cast can never be brighter than 0.32
  if (op <= 0.003) return null;
  const fadePrev = 1 - pose.u;
  const feather = 'linear-gradient(180deg, #000 0%, #000 46%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0) 100%)';
  return (
    <div
      data-ambient-actor={actor}
      style={{
        position: 'absolute', left: x - FRAME_W / 2, top: AMBIENT.bottom - height, width: FRAME_W, height, opacity: op, pointerEvents: 'none',
        // desaturate a little and lift towards warm white so the cut-out reads as part of the light studio (no hard edge, no outline)
        filter: 'saturate(0.62) sepia(0.10) brightness(1.07) contrast(0.93)',
        WebkitMaskImage: feather, maskImage: feather,
        transformOrigin: '50% 100%', transform: `translate(${dx}px, ${dy}px) scale(${breath * sx}, ${breath * sy})`,
      }}
    >
      <PoseImg actor={actor} pose={pose.prev} opacity={fadePrev > 0.002 ? 1 : 0} height={height} />
      <PoseImg actor={actor} pose={pose.cur} opacity={fadePrev > 0.002 ? pose.u : 1} height={height} />
    </div>
  );
};
