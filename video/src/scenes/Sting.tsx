// Optional design-skill sting (prop jaiHindSting): "Jai Hind, Jai Bharat" in phonetic English letters
// over the studio canvas with a thin saffron-white-green rule, the owner's own recording underneath.
import React from "react";
import { AbsoluteFill } from "remotion";
import { StudioCanvas } from "../engine/Canvas";
import { clamp01, easeOutExpo, ramp, sp, UI } from "../engine/motion";
import { C, F } from "../engine/tokens";
import { STING } from "../data/videoData";

export const Sting: React.FC<{ t: number; grain: boolean }> = ({ t, grain }) => {
  const u = t - STING.at;
  const rule = ramp(u, 0.35, 0.5, easeOutExpo);
  return (
    <AbsoluteFill>
      <StudioCanvas t={t} focus={[]} grain={grain} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 28 }}>
        <div style={{ display: "flex", gap: 36 }}>
          {STING.words.map((w, i) => {
            const k = sp(u - i * 0.35, UI);
            return (
              <span
                key={w}
                style={{
                  fontFamily: F.display,
                  fontSize: 150,
                  textTransform: "uppercase",
                  color: i ? C.accent : C.ink,
                  opacity: clamp01(k * 1.4),
                  translate: `0 ${(1 - k) * 60}px`,
                  filter: `blur(${(1 - clamp01(k)) * 16}px)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", width: 720 * rule, height: 10, borderRadius: 5, overflow: "hidden" }}>
          <div style={{ flex: 1, background: "#FF9933" }} />
          <div style={{ flex: 1, background: "#FFFFFF", boxShadow: "inset 0 0 0 1px #E5E5EA" }} />
          <div style={{ flex: 1, background: "#138808" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
