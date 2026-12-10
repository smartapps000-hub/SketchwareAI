// Segment face-intro (16.10-19.55, 207 f): the owner's own clip face-intro-welcome-clean.mp4 UNTRIMMED (all 207 frames, full frame,
// hard cuts in and out, no fade, no effect on his face; muted here, the master mix carries his voice) + one bottom-third
// subtitle of his spoken sentence in the standard caption plate (ink on the near-white plate, >= 7:1), centred low so it never
// covers his face. No SFX cues on his clip (src/data/p2cues/face-intro.json is empty).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { FaceClip } from "../P2Preview30";
import { CaptionPlate } from "./Captions";
import type { Segment } from "./clock";

export const FACE_SUBTITLE = "Hi everyone, welcome back to the AiTechApp!";

export const FaceSeg: React.FC<{ seg: Segment }> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FaceClip />
      {f >= 2 ? (
        <CaptionPlate center bottom={1010}>
          <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 50, lineHeight: 1.2, color: "#111114", whiteSpace: "nowrap", fontSynthesis: "none" }}>
            Hi everyone, welcome back to the <span style={{ fontWeight: 800 }}>AiTechApp</span>!
          </div>
        </CaptionPlate>
      ) : null}
    </AbsoluteFill>
  );
};
