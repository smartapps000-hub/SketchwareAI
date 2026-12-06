// Chitti rig (character-animator skill): the owner's artwork is never pasted flat. The same RGBA image is drawn three times and each
// copy is clipped to one part: body + chair (breathes), head with antennas (bob, tilt about the collar, nod) and the raised crowned
// icon (lifts and tilts about the hand). At rest every copy sits exactly on the others, so no seam shows; the motions stay a few
// pixels, so the unclipped body underneath only ever reads as a soft glow edge.
import React from "react";
import { Img, staticFile } from "remotion";
import { springHz } from "./motion";

export const CHITTI_W = 1447;
export const CHITTI_H = 1087;
const SRC = "assets/chitti-mascot.png";
const EMBLEM = "brand/aitechapp_emblem_clean.png";
const BADGE = [1183, 878, 230] as const;      // x, y, diameter of the chair badge opening in the 1447 x 1087 artwork

// part boxes in the 1447 x 1087 artwork (x0, y0, x1, y1)
const HEAD = [725, 4, 1092, 408] as const;
const CROWN = [248, 0, 572, 352] as const;
const inset = (b: readonly number[]) =>
  `inset(${(b[1] / CHITTI_H) * 100}% ${(1 - b[2] / CHITTI_W) * 100}% ${(1 - b[3] / CHITTI_H) * 100}% ${(b[0] / CHITTI_W) * 100}%)`;

export type Cheer = { at: number; amp?: number };

/** t: scene seconds; w: drawn width in px; (x, y): centre of the artwork; cheers: moments he nods and lifts the crown. */
/** look: degrees the head turns towards the screen's right (+) or left (-), used to look at something; flat: no built-in drop shadow (the scene draws its own grounding shadows) and the cut-off chair bottom is feathered. */
export const Chitti: React.FC<{ t: number; x: number; y: number; w: number; cheers?: Cheer[]; seed?: number; opacity?: number; flip?: boolean; look?: number; flat?: boolean }> = ({
  t, x, y, w, cheers = [], seed = 0, opacity = 1, flip = false, look = 0, flat = false,
}) => {
  const k = w / CHITTI_W;
  const h = CHITTI_H * k;
  const ph = seed * 1.7;
  const breath = Math.sin(((t + ph) * Math.PI * 2) / 2.5);
  let nod = 0;
  let lift = 0;
  for (const c of cheers) {
    const d = t - c.at;
    if (d < 0 || d > 1.6) continue;
    const a = c.amp ?? 1;
    nod += a * (springHz(d, 2.4, 0.38) - 1) * -1 * Math.exp(-d * 1.2);   // quick dip that settles
    lift += a * (springHz(d, 1.9, 0.42)) * Math.exp(-Math.max(0, d - 0.5) * 1.8);
  }
  const headDy = -5 * k * 2.2 * Math.sin(((t + ph) * Math.PI * 2) / 2.5 + 0.5) + nod * 9 * k * 2.2;
  const headRot = 1.4 * Math.sin((t + ph) * 2.8 * 0.5) - nod * 3.2 + look;
  const headDx = look * k * 4;
  const crownDy = -6 * k * 2.2 * Math.sin(((t + ph) * Math.PI * 2) / 2.5 + 1.4) - lift * 22 * k * 2.2;
  const crownRot = 1.6 * Math.sin((t + ph) * 1.7) + lift * 4;
  const layer = (box: readonly number[], style: React.CSSProperties, key: string) => (
    <Img key={key} src={staticFile(SRC)} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, clipPath: inset(box), ...style }} />
  );
  return (
    <div
      style={{
        position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity,
        transform: `scaleX(${flip ? -1 : 1}) scale(${1 + 0.006 * breath})`, transformOrigin: "50% 92%",
        filter: flat ? undefined : "drop-shadow(0 26px 34px rgba(17,17,20,0.26)) drop-shadow(0 3px 5px rgba(17,17,20,0.18))",
        WebkitMaskImage: flat ? "linear-gradient(180deg, #000 0%, #000 90%, transparent 99%)" : undefined,
        maskImage: flat ? "linear-gradient(180deg, #000 0%, #000 90%, transparent 99%)" : undefined,
      }}
    >
      <Img src={staticFile(SRC)} style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} />
      {/* the chair badge of the artwork still carries the old channel lettering ("TECH APPS"): the official AiTechApp emblem is laid over its opening (owner, 6 Dec 2026: never "AI TECH APPS") */}
      <div style={{ position: "absolute", left: (BADGE[0] - BADGE[2] / 2) * k, top: (BADGE[1] - BADGE[2] / 2) * k, width: BADGE[2] * k, height: BADGE[2] * k, borderRadius: "50%", overflow: "hidden", background: "#fff" }}>
        <Img src={staticFile(EMBLEM)} style={{ position: "absolute", width: BADGE[2] * k * 1.3333, height: BADGE[2] * k * 1.3333, left: -BADGE[2] * k * 0.1667, top: -BADGE[2] * k * 0.1667 }} />
      </div>
      {layer(HEAD, { transform: `translate(${headDx}px, ${headDy}px) rotate(${headRot}deg)`, transformOrigin: `${((HEAD[0] + HEAD[2]) / 2) * k}px ${HEAD[3] * k}px` }, "head")}
      {layer(CROWN, { transform: `translateY(${crownDy}px) rotate(${crownRot}deg)`, transformOrigin: `${((CROWN[0] + CROWN[2]) / 2) * k}px ${CROWN[3] * k}px` }, "crown")}
    </div>
  );
};

/** Where the raised crowned icon is (canvas px) for a Chitti drawn with (x, y, w): used as the start of the hearts. */
export const chittiIconPoint = (x: number, y: number, w: number): [number, number] => {
  const k = w / CHITTI_W;
  const h = CHITTI_H * k;
  return [x - w / 2 + 436 * k, y - h / 2 + 250 * k];
};
