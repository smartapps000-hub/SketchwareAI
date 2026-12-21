import React from "react";
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { CalHook, DustMotes, Satin } from "../calendar/CalendarHook";
import { cl, fontsPanch, ss, TLN, TURN } from "./common";
import { Captions, ICardPointer, PasswordCard, PendingVO, Tracker } from "./Overlays";
import { Stage } from "./Stage";
import { CropGag, FileTagGag, StampGag, StopwatchGag, SuitcaseGag, TrainGag, TrophyGag, WobbleGag } from "./Gags";
import { BrandMargin, Carousel, DatesProof, Microscope, Orbit, Outro, ProofSplit, Recap } from "./Broll";
import { PhoneExport, PhoneLock, PhoneZip } from "./Croll";
import { delayRender, continueRender } from "remotion";

type Seg = { a: string; b: string; node: (f: number) => React.ReactNode };
const STAGE = (center?: (f: number) => React.ReactNode) => (f: number) => <Stage f={f} center={center ? center(f) : "anchor"} />;
const SEGS: Seg[] = [
  { a: "T01-01", b: "T01-02", node: STAGE((f) => <CropGag f={f} />) },
  { a: "T01-03", b: "T01-03", node: STAGE() },
  { a: "T02-01", b: "T02-01", node: (f) => <ProofSplit f={f} /> },
  { a: "T02-02", b: "T02-03", node: STAGE() },
  { a: "T03-01", b: "T03-02", node: STAGE((f) => <SuitcaseGag f={f} />) },
  { a: "T03-03", b: "T03-03", node: (f) => <PhoneZip f={f} /> },
  { a: "T04-01", b: "T04-02", node: STAGE() },
  { a: "T04-03", b: "T04-03", node: (f) => <Orbit f={f} /> },
  { a: "T05-01", b: "T05-02", node: STAGE((f) => <WobbleGag f={f} />) },
  { a: "T05-03", b: "T05-03", node: (f) => <PhoneLock f={f} /> },
  { a: "T06-01", b: "T06-01", node: (f) => <DatesProof f={f} /> },
  { a: "T06-02", b: "T06-03", node: STAGE((f) => <StampGag f={f} />) },
  { a: "T06-04", b: "T06-05", node: STAGE() },
  { a: "T07-01", b: "T07-02", node: STAGE((f) => <TrainGag f={f} />) },
  { a: "T07-03", b: "T07-03", node: (f) => <BrandMargin f={f} /> },
  { a: "T08-01", b: "T08-02", node: STAGE((f) => <FileTagGag f={f} />) },
  { a: "T08-03", b: "T08-03", node: (f) => <Microscope f={f} /> },
  { a: "T09-01", b: "T09-01", node: (f) => <PhoneExport f={f} /> },
  { a: "T09-02", b: "T09-03", node: STAGE((f) => <StopwatchGag f={f} />) },
  { a: "T10-01", b: "T10-01", node: (f) => <Carousel f={f} /> },
  { a: "T10-02", b: "T10-03", node: STAGE() },
  { a: "T11-01", b: "T11-01", node: (f) => <Recap f={f} /> },
  { a: "T11-02", b: "T11-03", node: STAGE() },
  { a: "T12-01", b: "T12-02", node: STAGE((f) => <TrophyGag f={f} />) },
  { a: "T12-03", b: "T12-03", node: (f) => <Outro f={f} /> },
];
const TEASER = TLN.teaser;                 // 300 frames: the v5.1 teaser plays unchanged
const FREEZE = 12;                         // its last frame holds 0.4 s under a crossfade into the stage
const XF = 8;                              // scene crossfade
const starts = SEGS.map((s, i) => (i === 0 ? TEASER : TURN(s.a).f0));

/** One frame of a scene: the segment holding f (and the one before it while it fades out) */
const Scenes: React.FC<{ f: number }> = ({ f }) => {
  const idx = starts.findIndex((s, i) => f >= s && (i === starts.length - 1 || f < starts[i + 1]));
  if (idx < 0) return null;
  const out: React.ReactNode[] = [];
  if (idx > 0 && f < starts[idx] + XF) out.push(<AbsoluteFill key={SEGS[idx - 1].a}>{SEGS[idx - 1].node(f)}</AbsoluteFill>);
  const k = idx === 0 ? ss((f - (TEASER - 6)) / (FREEZE + 6)) : ss((f - starts[idx]) / XF);
  out.push(<AbsoluteFill key={SEGS[idx].a} style={{ opacity: idx === 0 ? k : f < starts[idx] + XF ? k : 1 }}>{SEGS[idx].node(f)}</AbsoluteFill>);
  return <>{out}</>;
};

/** the scene layer always lives: a slow camera sway (+-10 / 7 px) and breathing (+-1.2 %), two incommensurate periods, so no stretch of the video is ever a still image */
/** snap_zoom (SKILL.md audition pattern): a 160 ms push-in right after the A turn ends; the sound answers it later (rimshot after B) */
const snapK = (f: number) => {
  let b = 0;
  for (const s of TLN.snaps) {
    const a = Math.round(s.t * 30), d = Math.max(3, Math.round(s.dur * 30));
    if (f >= a && f < a + d) { const x = (f - a) / d; b = Math.max(b, x < 0.4 ? x / 0.4 : 1 - (x - 0.4) / 0.6); }
  }
  return b;
};

export const PanchFull: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = React.useState(() => delayRender("panch fonts"));
  React.useEffect(() => { fontsPanch.then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
  const after = f >= TEASER - 6;
  const tf = f < TEASER ? 1 : 1 - ss((f - TEASER) / FREEZE);
  return (
    <AbsoluteFill style={{ background: "#F2EBDD" }}>
      {after && (
        <>
          <Satin frame={f} />
          <DustMotes f={f} />
          <AbsoluteFill style={{ transform: `translate(${(10 * Math.sin(f / 29)).toFixed(2)}px, ${(7 * Math.cos(f / 37)).toFixed(2)}px) scale(${(1 + 0.05 * snapK(f) + 0.012 * Math.sin(f / 47)).toFixed(5)})` }}><Scenes f={f} /></AbsoluteFill>
          <Tracker f={f} />
          <PasswordCard f={f} />
          <ICardPointer f={f} />
          <Captions f={f} />
          <PendingVO f={f} />
          <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(42,22,8,0) 50%, rgba(42,22,8,0.085) 100%)" }} />
        </>
      )}
      {f < TEASER + FREEZE && (
        <AbsoluteFill style={{ opacity: cl(tf) }}>
          {f < TEASER ? <Sequence from={0} durationInFrames={TEASER}><CalHook /></Sequence> : <Sequence from={TEASER} durationInFrames={FREEZE}><Freeze frame={TEASER - 1}><CalHook /></Freeze></Sequence>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
