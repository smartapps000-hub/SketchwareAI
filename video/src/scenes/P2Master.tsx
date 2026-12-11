// Part 2 full master (1080p60 DRAFT, brief docs/p2-full-master-brief.md): composition "P2Master", 1920 x 1080, 60 fps,
// TOTAL_FRAMES from src/data/p2MasterClock.json (17,787 f = 296.46 s). SILENT picture (voice + SFX are mixed separately from
// src/data/p2cues/*.json).
// Layers: studio stage (fills the short gaps between segments) -> one <Sequence> per segment (component from p2/registry)
// -> the global Tanglish caption layer (p2/Captions, hidden in hold / face / outro) -> corner marks (PixelLab tool badge
// top-right, AiTechApp lockup bottom-left; hidden on the face clip).
// Password cards read getInputProps().pw themselves (render with --props=<folder outside the repo>/props.json); this file never
// reads, stores or alters it.
import React from "react";
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { StudioCanvas } from "../engine/Canvas";
import { C } from "../engine/tokens";
import { FPS, SEGMENTS, TOTAL_FRAMES, segAt, type Segment, type SegmentId } from "./p2/clock";
import { REGISTRY } from "./p2/registry";
import { Captions } from "./p2/Captions";
import { Lockup, ToolBadge } from "./p2/Marks";
import { hook30Master } from "../data/p2Preview30Times";

export const P2M_FPS = FPS;
export const P2M_FRAMES = TOTAL_FRAMES;

const SHEEN = hook30Master().V.logoSheen; // silver sheen passes over the PixelLab badge during the hook (master frames)
const MARKS_HIDDEN = new Set(["face"]);

const GlobalMarks: React.FC = () => {
  const f = useCurrentFrame();
  const seg = segAt(f);
  if (seg && MARKS_HIDDEN.has(seg.kind)) return null;
  const t = f / FPS;
  return (
    <>
      <ToolBadge t={t} frame={f} passes={SHEEN} />
      <Lockup t={t} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------- v3 gap bridging (owner, 11 Dec 2026)
// The clock leaves 0.08-0.86 s between consecutive segments (the voice's own pauses). No frame may show only the empty grid: each
// segment keeps RUNNING through its gap (its Sequence is extended; the component gets a Segment whose end lies PAD frames past the
// cut, so a scene's own exit fade never starts inside the gap), with a slow 1.2 % push so the tail is never a frozen picture, then
// the next segment draws on top of it and fades IN over XF frames (<= 0.2 s); the tail ends when that fade is done. The face clip (his own
// footage, no fade allowed) holds its last frame through the gap and cuts hard. The clock itself is untouched.
const XF = 12; // 0.2 s crossfade under the incoming segment
const PAD = 40; // the component believes its segment ends this many frames after the cut
const BRIDGE = SEGMENTS.map((seg, i) => {
  const next = SEGMENTS[i + 1];
  const gap = next ? Math.max(0, next.start_f - seg.end_f) : 0;
  const tail = next ? (seg.kind === "face" ? gap : gap + XF) : 0;
  const extF = seg.frames + tail + (tail > 0 ? PAD : 0);
  const ext: Segment = { ...seg, frames: extF, end_f: seg.start_f + extF, end_s: (seg.start_f + extF) / FPS, seconds: extF / FPS };
  return { gap, tail, ext };
});
/** the measured gaps (for checks / notes): segment id, gap seconds */
export const P2_GAPS = SEGMENTS.map((s, i) => ({ id: s.id, gap_s: BRIDGE[i].gap / FPS })).filter((g) => g.gap_s > 0);

const BridgeTail: React.FC<{ seg: Segment; gap: number; hardCut: boolean; children: React.ReactNode }> = ({ seg, gap, hardCut, children }) => {
  const f = useCurrentFrame(); // segment-relative
  const over = f - seg.frames; // frames past the segment's own end
  if (over < 0) return <>{children}</>;
  if (hardCut) return <Freeze frame={seg.frames - 1}>{children}</Freeze>;
  const u = Math.min(1, over / Math.max(1, gap + XF));
  // full opacity to the end: the incoming segment fades IN over it (FadeIn), so an incoming scene with an opaque background
  // never hides the outgoing picture before it has its own content
  const fade = 1;
  return (
    <AbsoluteFill style={{ opacity: fade, transform: `scale(${1 + 0.012 * u})`, transformOrigin: "50% 50%" }}>
      {children}
    </AbsoluteFill>
  );
};

/** incoming side of a bridged gap: 0 -> 1 over XF frames from the segment's first frame (no fade after his face clip: hard cut) */
const FadeIn: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  if (!on || f >= XF) return <>{children}</>;
  return <AbsoluteFill style={{ opacity: Math.max(0, f + 1) / (XF + 1) }}>{children}</AbsoluteFill>;
};

export const P2Master: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={f / FPS} focus={[{ x: 960, y: 540, r: 900, strength: 0.6 }]} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
      {SEGMENTS.map((seg, i) => {
        const Comp = REGISTRY[seg.id as SegmentId];
        const b = BRIDGE[i];
        return (
          <Sequence key={seg.id} from={seg.start_f} durationInFrames={seg.frames + b.tail} name={seg.id}>
            <FadeIn on={i > 0 && BRIDGE[i - 1].tail > 0 && SEGMENTS[i - 1].kind !== "face"}>
              {b.tail > 0 ? (
                <BridgeTail seg={seg} gap={b.gap} hardCut={seg.kind === "face"}>
                  <Comp seg={b.ext} />
                </BridgeTail>
              ) : (
                <Comp seg={seg} />
              )}
            </FadeIn>
          </Sequence>
        );
      })}
      <Captions />
      <GlobalMarks />
    </AbsoluteFill>
  );
};
