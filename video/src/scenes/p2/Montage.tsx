// p2-community-montage (hold, 6.5 s, no voice, no captions): the four finished community sheets side by side, "ONE CALENDAR · EVERY COMMUNITY".
// v2: shop + temple keep the real sheets (printed sample names), the CHURCH and MOSQUE are the full designed templates of ThemeSheets.tsx
// (own banner art, colours, month grid), and the "Hi Darling" reaction card answers "any name, any festival, any religion". Music + SFX only.
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { ReactionCard } from "./Reactions";
import { ThemedSheet } from "./ThemeSheets";
import { SheetSweep } from "./EditKit";
import { clamp01, easeOutExpo } from "../../engine/motion";
import type { Segment } from "./clock";
import { COMMUNITIES, RealSheet } from "./Showcase";
import { INK, InkPill, TurmericPill, fade, pop } from "./EndKit";

export const M = { title: 0.1, sheet0: 0.35, step: 0.17, sweep0: 1.5, sweepStep: 0.22, meme: 2.3, label: 1.1 };

export const Montage: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const end = seg.frames / 60;
  const out = 1 - clamp01((t - (end - 0.2)) / 0.2);
  const W = 340;
  const GAP = 52;
  const X0 = (1920 - (4 * W + 3 * GAP)) / 2;
  const TOP = 300;
  const push = 1 + 0.04 * clamp01(t / end);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, transform: `scale(${push})`, transformOrigin: "50% 46%" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", opacity: fade(t, M.title, 0.3), transform: `translateY(${(1 - easeOutExpo(clamp01((t - M.title) / 0.4))) * 26}px)` }}>
        <div style={{ fontFamily: F.display, fontSize: 100, color: INK, lineHeight: 1 }}>ONE CALENDAR</div>
        <div style={{ marginTop: 14 }}><TurmericPill size={58}>EVERY COMMUNITY</TurmericPill></div>
      </div>
      {COMMUNITIES.map((c, i) => {
        const at = M.sheet0 + i * M.step;
        const p = pop(t, at, 1.9, 0.55);
        const rot = (i % 2 ? 1 : -1) * 2.2 * (1 - 0.4 * clamp01((t - at) / 0.6));
        return (
          <div key={c.key} style={{ position: "absolute", left: X0 + i * (W + GAP), top: TOP, width: W, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 90 + 5 * Math.sin(t * 1.7 + i * 1.3) * p}px) rotate(${rot}deg) scale(${0.78 + 0.22 * p})`, transformOrigin: "50% 100%" }}>
            {c.key === "church" || c.key === "islamic" ? (
              <div style={{ position: "relative", width: W, height: (W * 4) / 3 }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 6, boxShadow: "0 2px 4px rgba(17,17,20,0.16), 14px 24px 32px rgba(17,17,20,0.14), 0 50px 80px rgba(17,17,20,0.07)" }} />
                <div style={{ position: "absolute", inset: 0, borderRadius: 6, overflow: "hidden" }}>
                  <ThemedSheet kind={c.key === "church" ? "christian" : "muslim"} w={W} />
                  <SheetSweep u={clamp01((t - (M.sweep0 + i * M.sweepStep)) / 0.9)} w={W} h={(W * 4) / 3} radius={6} />
                </div>
              </div>
            ) : (
              <RealSheet n={c.base} w={W} t={t} print={c} lift={0.8} sweepAt={M.sweep0 + i * M.sweepStep} />
            )}
            <div style={{ display: "flex", justifyContent: "center", marginTop: 26, opacity: fade(t, M.label + i * 0.1, 0.25) }}>
              <InkPill size={30}>{c.label}</InkPill>
            </div>
          </div>
        );
      })}
      {/* v3: center-stage meme (about 44 % of the frame width), crash-zoom in at M.meme, out 12 f before the end of its 100 f */}
      <ReactionCard kind="darling" at={Math.round(M.meme * 60)} x={960} y={600} scale={1.1} dur={100} />
    </div>
  );
};
