// Engine 2 primitive (v1.6.0): one WHOLE-BODY character plate on the open floor.
//
// v1.5.0 composed the V9.2 pack's layered puppets (armless torso + rotated arm layers + head with blurred-out mouth + six pixel-art mouth overlays +
// painted expression poses). On the owner's review that read as severed arms, "MS-Paint" mouths and a smeared logo, so all of it is gone:
//   * every character is ONE unbroken, photoreal picture (public/v9/plates/<rig>.png, cut by scripts/make-plates.py from the pack's own plates);
//     nothing is drawn on a face: no mouth, no eyes, no tears;
//   * speaking and emotion are body language of the whole plate: breathing, a loudness-driven nod and lean about the feet, weight shifts, a slump
//     when he cries, a lunge when she scolds, hops for joy; the camera (RivalryStage) pushes in on the speaker for the emotional beats;
//   * a plate that has a person's face may be mirrored so the two people face each other; the Chitti plate carries the Sketchware AI mark as its
//     head, and a logo is never mirrored (V4 rule): `flip` is ignored for it;
//   * a soft three-layer contact shadow under the feet grounds every plate.
// v1.7.0 (owner: "STOP the cardboard-cutout sway"): NOTHING in this file rotates. A flat plate tipping about its feet reads as a pendulum, so lean, slump,
// nod and every antic are now TRANSLATIONS and squashes only (weight shift sideways, a settle in height, a chest rise), never a rotation. The props
// `lean`, `slump` and `rot` keep their names so callers compile: `lean` / `slump` (degrees, as before) become a sideways weight shift of 0.45 % of the
// body height per degree, and `rot` is ignored. tests/test-stage-director.cjs fails if this file ever contains a rotate( again.
// Honest limit: there is no lip-sync and no facial expression change, because the pack holds no clean expression plates.
import React from 'react';
import { Img, staticFile } from 'remotion';

export type RigKey = 'samba' | 'ananya' | 'editor' | 'chitti';
/** Natural pixel size of each plate (scripts/make-plates.py prints the same numbers into public/v9/plates/plates.json). */
export const PLATE_PX: Record<RigKey, [number, number]> = { samba: [550, 1008], ananya: [365, 994], chitti: [607, 1010], editor: [386, 1012] };
/** Whether a plate may be mirrored (a person yes, the logo-headed Chitti never). */
export const FLIPPABLE: Record<RigKey, boolean> = { samba: true, ananya: true, editor: true, chitti: false };
export const plateFile = (rig: RigKey) => staticFile(`v9/plates/${rig}.png`);

export type PuppetProps = {
  rig: RigKey; x: number; y: number; height: number;
  flip?: boolean;                // face the other way (people only)
  level?: number;                // 0..1 loudness of the line being spoken (drives the nod, lean and the little rise of the chest)
  lean?: number; slump?: number; // degrees about the feet: toward the partner, and the sag of a crying man
  breath?: number;               // -1..1
  dx?: number; dy?: number; rot?: number; sx?: number; sy?: number;   // antics (applied about the feet); `rot` is ignored since v1.7.0
  opacity?: number; shadow?: boolean; tint?: string;
};

/** A soft three-layer contact shadow under the feet (the character stands on an open floor, no card, no border). */
export const ContactShadow: React.FC<{ x: number; y: number; h: number; opacity?: number }> = ({ x, y, h, opacity = 1 }) => (
  <>
    {[{ w: 0.42, b: 0.026, o: 0.14 }, { w: 0.3, b: 0.013, o: 0.19 }, { w: 0.2, b: 0.004, o: 0.3 }].map((v, i) => (
      <div key={i} style={{ position: 'absolute', left: x - (h * v.w) / 2, top: y - h * 0.011, width: h * v.w, height: h * 0.022, background: '#262934', borderRadius: '50%', opacity: v.o * opacity, filter: `blur(${h * v.b}px)` }} />
    ))}
  </>
);

export const RigPuppet: React.FC<PuppetProps> = ({
  rig, x, y, height, flip = false, level = 0, lean = 0, slump = 0, breath = 0, dx = 0, dy = 0, rot = 0, sx = 1, sy = 1, opacity = 1, shadow = true, tint,
}) => {
  const [pw, ph] = PLATE_PX[rig];
  const w = (pw * height) / ph;
  const mirrored = flip && FLIPPABLE[rig];
  // the antic transform is applied about the feet; the speech nod is a small sideways weight shift plus a rise of the chest (scaleY)
  void rot;   // ignored: no rotation anywhere (see the header)
  const wrap: React.CSSProperties = {
    position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`,
    transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity, filter: tint,
  };
  // weight shift: sideways travel of the whole body, a touch of squash when it sags (never a tilt)
  const shift = (lean + slump) * height * 0.0045;
  const sag = 1 - Math.min(0.03, Math.abs(slump) * 0.0045);
  const body = `translateX(${shift}px) scale(${(1 + breath * 0.004 + level * 0.006) * (1 + Math.abs(slump) * 0.0015)}, ${(1 + breath * 0.006 + level * 0.012) * sag})`;
  return (
    <div style={wrap}>
      {shadow ? <ContactShadow x={x + dx} y={y} h={height} opacity={opacity} /> : null}
      <div style={{ position: 'absolute', left: x - w / 2, top: y - height, width: w, height, transformOrigin: '50% 100%', transform: body }}>
        <Img src={plateFile(rig)} style={{ width: '100%', height: '100%', display: 'block', transform: mirrored ? 'scaleX(-1)' : undefined }} />
      </div>
    </div>
  );
};

/** Deterministic blink schedule kept for callers that still ask for one (plates have no eyelids; nothing is drawn). */
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
export const blinkAt = (f: number, fps: number, id: string): boolean => {
  const period = Math.round(fps * 3.2);
  const off = hash(id) % period;
  const n = Math.floor((f + off) / period);
  const jitter = hash(`${id}:${n}`) % Math.max(1, Math.round(0.5 * fps));
  const k = (f + off) % period;
  return k >= jitter && k < jitter + Math.max(2, Math.round(0.1 * fps));
};
