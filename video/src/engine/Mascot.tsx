// Mascot slot (1004491038.png, the owner's character). Until the file is dropped in public/slots/
// and SLOTS.mascot points at it, nothing is drawn (or a dashed outline in review mode), never a fake.
// The rig plan once it arrives: 7 layers cut from the PNG (chair, suit body, head, crown, 2 antennae,
// 2 hands); anticipation (crouch 0.12 s) -> overshoot (dash, heavy spring) -> follow-through
// (antennae lag 2 frames on a UI spring); mouth/scale pulse from the meme clip's syllable envelope.
import React from "react";
import { Img, staticFile } from "remotion";
import { SLOTS } from "../data/videoData";
import { clamp01, HEAVY, sp, UI } from "./motion";
import { C, F } from "./tokens";

export const MascotSlot: React.FC<{
  t: number;
  x: number;
  y: number;
  dashAt: number;
  outline?: boolean;
  height?: number;
}> = ({ t, x, y, dashAt, outline, height = 420 }) => {
  const u = t - dashAt;
  const crouch = u < 0 && u > -0.12 ? Math.sin(((u + 0.12) / 0.12) * Math.PI) : 0; // anticipation
  const dash = sp(u, HEAVY);
  const lag = sp(u - 0.035, UI);
  const px = x + 600 * (1 - dash);
  const squash = 1 - 0.08 * crouch + 0.05 * (lag - dash);
  if (SLOTS.mascot) {
    return (
      <Img
        src={staticFile(SLOTS.mascot)}
        style={{
          position: "absolute",
          left: px - height * 0.4,
          top: y - height / 2,
          height,
          scale: `${1 / squash} ${squash}`,
          transformOrigin: "50% 100%",
          opacity: clamp01((u + 0.2) / 0.2),
        }}
      />
    );
  }
  if (!outline) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: px - 150,
        top: y - height / 2,
        width: 300,
        height,
        border: `4px dashed ${C.starburst}`,
        borderRadius: 24,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontFamily: F.body,
        fontWeight: 700,
        fontSize: 22,
        color: C.starburst,
        opacity: 0.8,
      }}
    >
      MASCOT SLOT
      <br />
      1004491038.png
    </div>
  );
};
