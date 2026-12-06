// Reference caption (measured on the InsiderForce / AgentVolt clip, 5 Dec 2026, docs/reference-insiderforce-agentvolt.md):
// a word is NOT shown early. It appears when it is spoken, grey, 0.2 em low and 12 % small, and settles to ink at its
// baseline with an exponential approach (tau 0.15 s: 63 % at 0.15 s, 90 % at 0.35 s, 97 % at 0.52 s). Words already
// spoken stay ink. Emphasis words are heavier and 1.22x larger. A line is a block; blocks are stacked by the scene.
import React from "react";
import { C, F } from "./tokens";

export type RefWord = { w: string; at: number; em?: boolean };
export type RefLine = { words: RefWord[] };

const TAU = 0.15;
const progress = (t: number, at: number) => (t < at ? 0 : 1 - Math.exp(-(t - at) / TAU));

/** ink from grey (#7C7C80) to #111114 with the progress */
const mix = (p: number) => {
  const a = [124, 124, 128];
  const b = [17, 17, 20];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
};

export const RefCaption: React.FC<{ lines: RefLine[]; t: number; size?: number; align?: "left" | "center"; gap?: number; lineH?: number }> = ({
  lines,
  t,
  size = 96,
  align = "left",
  gap = 6,
  lineH = 1.18,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: align === "left" ? "flex-start" : "center", gap }}>
    {lines.map((line, li) => (
      <div key={li} style={{ display: "flex", alignItems: "baseline", whiteSpace: "pre", height: size * lineH }}>
        {line.words.map((w, wi) => {
          const p = progress(t, w.at);
          const seen = t >= w.at ? Math.min(1, (t - w.at) / 0.06) : 0; // 3.6 frames to appear
          return (
            <span
              key={wi}
              style={{
                display: "inline-block",
                fontFamily: F.body,
                fontWeight: w.em ? 800 : 400,
                fontSize: size * (w.em ? 1.22 : 1) * (0.88 + 0.12 * p),
                letterSpacing: w.em ? -2 : -1,
                color: mix(p),
                opacity: seen,
                transform: `translateY(${(1 - p) * 0.2 * size}px)`,
                marginRight: size * 0.26,
                lineHeight: 1,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    ))}
  </div>
);
