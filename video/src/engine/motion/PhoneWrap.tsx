// Phone wrap (reference mechanic V1 37.0-38.5): a scene that fills the frame becomes the screen of a phone as the parent
// pulls back. Screen content and the phone body share ONE transform (translate + scale about the screen centre), so the
// registration is exact by construction; the scene is the same component at the same local time before and after.
// Body: bezel-less flagship (owner's rule): uniform titanium frame + black micro-bezel on all four sides, NO notch, NO
// island, NO chin, no logo. The micro-bezel sizes are the final on-screen sizes of Phone3D (PHONE_FRAME / PHONE_BEZEL).
// The shadow sits on the unclipped body shell; only the screen child clips.
import React from "react";
import { AbsoluteFill } from "remotion";
import { PHONE_BEZEL, PHONE_FRAME } from "../Phone3D";
import { shadowCss, type WrapPose } from "./math";

export const PhoneWrap: React.FC<{
  sw: number; // screen design size (the scene is laid out in sw x sh)
  sh: number;
  pose: WrapPose;
  finalScale: number; // scale at rest: bezel sizes are given in final on-screen px
  chrome?: number; // 0..1 glass sheen + shadow strength (0 while the screen still fills the frame)
  lift?: number;
  bare?: boolean; // registration reference: the same transform and screen, no body
  children: React.ReactNode;
}> = ({ sw, sh, pose, finalScale, chrome = 1, lift = 0.15, bare = false, children }) => {
  const frame = PHONE_FRAME / finalScale;
  const bezel = PHONE_BEZEL / finalScale;
  const inset = frame + bezel;
  const bw = sw + 2 * inset;
  const R = bw * 0.135;
  const sR = R - inset;
  const key = (top: number, len: number, side: "L" | "R") => (
    <div style={{ position: "absolute", top, height: len, width: 5 / finalScale, [side === "L" ? "left" : "right"]: -inset - 3.2 / finalScale, borderRadius: 3 / finalScale,
      background: "linear-gradient(90deg,#7E7A74,#E6E2DB 50%,#8C8882)" }} />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: pose.cx - sw / 2, top: pose.cy - sh / 2, width: sw, height: sh, transform: `scale(${pose.s})`, transformOrigin: "50% 50%" }}>
        {bare ? null : (<>
        {/* side keys (left: action + volume, right: power) */}
        {key(sh * 0.15, sh * 0.04, "L")}
        {key(sh * 0.225, sh * 0.075, "L")}
        {key(sh * 0.315, sh * 0.075, "L")}
        {key(sh * 0.25, sh * 0.11, "R")}
        {/* body shell: titanium frame, shadow outside (never clipped) */}
        <div style={{ position: "absolute", left: -inset, top: -inset, width: bw, height: sh + 2 * inset, borderRadius: R,
          background: "linear-gradient(135deg,#E9E6E0 0%,#9E9A93 22%,#5E5C58 50%,#A39F98 78%,#E2DED8 100%)",
          boxShadow: shadowCss(lift, 1 / finalScale, chrome) }}>
          <div style={{ position: "absolute", inset: frame, borderRadius: R - frame, background: "#050507", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)" }} />
        </div>
        </>)}
        {/* screen: the only clipping element */}
        <div style={{ position: "absolute", left: 0, top: 0, width: sw, height: sh, borderRadius: sR, overflow: "hidden", background: "#000" }}>
          {children}
          {bare ? null : <div style={{ position: "absolute", inset: 0, opacity: 0.55 * chrome, mixBlendMode: "screen",
            background: "linear-gradient(118deg, rgba(255,255,255,0) 18%, rgba(255,255,255,0.13) 30%, rgba(255,255,255,0.04) 40%, rgba(255,255,255,0) 52%)" }} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};
