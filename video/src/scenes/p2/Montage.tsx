// p2-community-montage (hold, 5 s, no voice, no captions): the four finished community sheets side by side, "ONE CALENDAR · EVERY COMMUNITY",
// reaction meme "WOW!". Music + SFX only; every label reads on mute. Reuses the real sheets (RealSheet) with the printed sample strip names.
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { P2Meme } from "../../engine/P2Meme";
import { clamp01, easeOutExpo } from "../../engine/motion";
import type { Segment } from "./clock";
import { COMMUNITIES, RealSheet } from "./Showcase";
import { INK, InkPill, TurmericPill, fade, pop } from "./EndKit";

export const M = { title: 0.1, sheet0: 0.35, step: 0.17, sweep0: 1.5, sweepStep: 0.22, meme: 1.3, label: 1.1 };

export const Montage: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const end = seg.frames / 60;
  const out = 1 - clamp01((t - (end - 0.2)) / 0.2);
  const W = 340;
  const GAP = 52;
  const X0 = (1920 - (4 * W + 3 * GAP)) / 2;
  const TOP = 300;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", opacity: fade(t, M.title, 0.3), transform: `translateY(${(1 - easeOutExpo(clamp01((t - M.title) / 0.4))) * 26}px)` }}>
        <div style={{ fontFamily: F.display, fontSize: 100, color: INK, lineHeight: 1 }}>ONE CALENDAR</div>
        <div style={{ marginTop: 14 }}><TurmericPill size={58}>EVERY COMMUNITY</TurmericPill></div>
      </div>
      {COMMUNITIES.map((c, i) => {
        const at = M.sheet0 + i * M.step;
        const p = pop(t, at, 1.9, 0.55);
        const rot = (i % 2 ? 1 : -1) * 2.2 * (1 - 0.4 * clamp01((t - at) / 0.6));
        return (
          <div key={c.key} style={{ position: "absolute", left: X0 + i * (W + GAP), top: TOP, width: W, opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 90}px) rotate(${rot}deg) scale(${0.78 + 0.22 * p})`, transformOrigin: "50% 100%" }}>
            <RealSheet n={c.base} w={W} t={t} print={c} lift={0.8} sweepAt={M.sweep0 + i * M.sweepStep} />
            <div style={{ display: "flex", justifyContent: "center", marginTop: 26, opacity: fade(t, M.label + i * 0.1, 0.25) }}>
              <InkPill size={30}>{c.label}</InkPill>
            </div>
          </div>
        );
      })}
      <P2Meme kind="wow" frame={Math.round(M.meme * 60)} x={960} y={925} scale={0.9} />
    </div>
  );
};
