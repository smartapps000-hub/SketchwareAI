// Placeholder for a Part 2 segment that is not built yet: the studio stage + the segment id, kind, length and (for holds) its
// label and brief, so P2Master always renders. Clearly marked as a placeholder (never shipped: the owner reviews a DRAFT).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { StudioCanvas } from "../../engine/Canvas";
import { C, F } from "../../engine/tokens";
import type { Segment } from "./clock";

export const SegmentPlaceholder: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = (seg.start_f + f) / 60;
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={t} focus={[{ x: 960, y: 540, r: 900, strength: 0.6 }]} gridBoost={1.2} marks={{ sketch: 0, aitech: 0 }} />
      <div style={{ position: "absolute", left: 560, top: 300, width: 800, padding: "34px 40px", borderRadius: 28, background: "rgba(255,255,255,0.92)", border: `3px dashed ${C.ink}`,
        boxShadow: "0 18px 40px rgba(17,17,20,0.18)", color: C.ink, fontFamily: F.uiTech }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 4, color: "#5A5A60" }}>PLACEHOLDER · NOT BUILT YET</div>
        <div style={{ fontSize: 54, fontWeight: 700, marginTop: 14 }}>{seg.id}</div>
        <div style={{ fontSize: 24, fontWeight: 500, marginTop: 10 }}>
          {seg.kind.toUpperCase()} · {seg.seconds.toFixed(2)} s · {seg.frames} f · frame {f} / {seg.frames}
        </div>
        {seg.label ? <div style={{ fontSize: 28, fontWeight: 700, marginTop: 16 }}>{seg.label}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
