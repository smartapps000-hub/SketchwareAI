// Contact sheet as a composition: the Teaser's own scenes at chosen frames, at a reduced scale, labelled with time,
// act and the caption on screen. `npx remotion still Storyboard out/storyboard.png` renders it.
import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction } from "remotion";
import { TeaserScene } from "./Teaser";
import { ACTS, DEFAULT_PROPS, FPS, H, LINES, W } from "./data/videoData";

export type StoryboardProps = { frames: number[]; cols: number; scale: number; title: string; corners?: "logos" | "mono" };

export const STORYBOARD_DEFAULT: StoryboardProps = {
  // one key frame per beat across the four acts (1/4 resolution)
  frames: [79, 260, 640, 1250, 1470, 1960],
  cols: 3,
  scale: 0.25,
  title: "Sketchware AI v2.1.8 teaser - storyboard (6 frames, 1/4 res)",
};

const GAP = 16;
const LABEL = 46;
const HEAD = 64;

export const storyboardSize: CalculateMetadataFunction<StoryboardProps> = ({ props }) => {
  const rows = Math.ceil(props.frames.length / props.cols);
  return {
    width: Math.round(props.cols * (W * props.scale + GAP) + GAP),
    height: Math.round(HEAD + rows * (H * props.scale + LABEL + GAP) + GAP),
  };
};

const describe = (f: number) => {
  const t = f / FPS;
  const act = Object.entries(ACTS).find(([, a]) => t >= a.from && t < a.to);
  const line = LINES.find((l) => t >= l.in && t <= l.out);
  return {
    head: `#${f} · ${t.toFixed(2)} s · ${act ? `${act[0].toUpperCase()} ${act[1].name}` : ""}`,
    caption: line ? line.words.map((w) => w.text).join(" ") : "",
  };
};

export const Storyboard: React.FC<StoryboardProps> = ({ frames, cols, scale, title, corners }) => (
  <AbsoluteFill style={{ background: "#1D1D1F", fontFamily: "OpenSauceOne", color: "#F5F5F7" }}>
    <div style={{ position: "absolute", left: GAP, top: 16, fontSize: 28, fontWeight: 800 }}>{title}</div>
    {frames.map((f, i) => {
      const x = GAP + (i % cols) * (W * scale + GAP);
      const y = HEAD + Math.floor(i / cols) * (H * scale + LABEL + GAP);
      const d = describe(f);
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y }}>
          <div style={{ width: W * scale, height: H * scale, overflow: "hidden", borderRadius: 8 }}>
            <div style={{ width: W, height: H, scale: `${scale}`, transformOrigin: "0 0" }}>
              <AbsoluteFill style={{ background: "#F5F5F7" }}>
                <TeaserScene t={f / FPS} {...DEFAULT_PROPS} corners={corners ?? DEFAULT_PROPS.corners} />
              </AbsoluteFill>
            </div>
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, marginTop: 6, color: "#FFB877" }}>{d.head}</div>
          <div style={{ fontSize: 15, opacity: 0.8, whiteSpace: "nowrap", overflow: "hidden", width: W * scale }}>
            {d.caption ? `"${d.caption}"` : "-"}
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);
