// Part 2 corner marks (Rule O section 6): top-right the ORIGINAL PixelLab icon on a round-logo tile (never the Sketchware AI
// tile in a PixelLab video), bottom-left the AiTechApp emblem + "AiTechApp" (no trailing s). Same look as P2Preview30's
// ToolBadge / Lockup (copied: that file is frozen). Hidden on the face clip.
import React from "react";
import { Img, staticFile } from "remotion";
import { C, F } from "../../engine/tokens";
import { drift, lerp } from "../../engine/motion";
import { elevatorDoor } from "../../utils/springs";

const passU = (frame: number, starts: number[], len: number) => {
  for (const s0 of starts) if (frame >= s0 && frame < s0 + len) return (frame - s0) / len;
  return -1;
};

export const ToolBadge: React.FC<{ t: number; frame: number; passes: number[] }> = ({ t, frame, passes }) => {
  const u = passU(frame, passes, 54);
  const bx = u >= 0 ? lerp(-90, 190, elevatorDoor(u)) : -200;
  return (
    <div style={{ position: "absolute", right: 46 + drift(t, "tb-x", 2), top: 38 + drift(t, "tb-y", 2), width: 112, height: 112, borderRadius: 28, rotate: `${6 + 2 * Math.sin(t * 0.5)}deg`,
      background: "radial-gradient(circle at 30% 24%, #FFFFFF 0%, #FAFAFA 42%, #E3E3E3 100%)",
      boxShadow: "inset -1.5px -2.5px 3px rgba(82,82,79,0.50), inset 1px 1.5px 1px rgba(255,255,255,1), 0 2px 4px rgba(17,17,20,0.12), 8px 14px 26px rgba(17,17,20,0.16)",
      display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", isolation: "isolate" }}>
      <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ width: 88, height: 88, objectFit: "contain" }} />
      {u >= 0 ? (
        <>
          <div style={{ position: "absolute", top: -30, left: bx, width: 60, height: 180, transform: "rotate(24deg)", mixBlendMode: "soft-light",
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 100%)", opacity: Math.sin(Math.PI * u) }} />
          <div style={{ position: "absolute", top: -30, left: bx + 22, width: 16, height: 180, transform: "rotate(24deg)", mixBlendMode: "screen",
            background: "linear-gradient(90deg, rgba(232,234,238,0) 0%, rgba(232,234,238,0.45) 50%, rgba(232,234,238,0) 100%)", opacity: Math.sin(Math.PI * u) }} />
        </>
      ) : null}
    </div>
  );
};

export const Lockup: React.FC<{ t: number }> = ({ t }) => {
  const size = 58;
  const k = size / 481.3;
  return (
    <div style={{ position: "absolute", left: 56 + drift(t, "lk-x", 2), bottom: 46 + drift(t, "lk-y", 2), display: "flex", alignItems: "center", gap: 14, padding: "7px 26px 7px 7px", borderRadius: 999, background: C.ink, boxShadow: "0 12px 26px rgba(17,17,20,0.22)" }}>
      <div style={{ position: "relative", width: size, height: size, borderRadius: "50%", overflow: "hidden", background: "#FFF", boxShadow: "0 0 0 2.5px #FF9A2E" }}>
        <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ position: "absolute", width: 640 * k, height: 640 * k, left: size / 2 - 325 * k, top: size / 2 - 322 * k }} />
      </div>
      <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 32, letterSpacing: -0.5, whiteSpace: "nowrap", lineHeight: 1 }}>
        <span style={{ background: "linear-gradient(90deg,#FF7900,#FFC247)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Ai</span>
        <span style={{ color: "#FFFFFF" }}>TechApp</span>
      </div>
    </div>
  );
};
