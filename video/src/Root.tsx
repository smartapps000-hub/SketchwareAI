import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import { ShortsFrame, Teaser } from "./Teaser";
import { Storyboard, STORYBOARD_DEFAULT, storyboardSize } from "./Storyboard";
import { Thumbnail, THUMB_DEFAULT, THUMB_H, THUMB_W } from "./Thumbnails";
import { PlpBoard } from "./scenes/PlpBoards";
import { HOOK_FPS, HOOK_SECONDS, PlpHookScene } from "./scenes/PlpHook";
import { P2HookPreview, P2_HOOK_DEFAULT, P2_HOOK_FPS, P2_HOOK_FRAMES } from "./scenes/P2HookPreview";
import { P2HookMaster } from "./scenes/P2HookMaster";
import { P2Preview30, PV_FPS, PV_FRAMES } from "./scenes/P2Preview30";
import { P2Master, P2M_FPS, P2M_FRAMES } from "./scenes/P2Master";
import { MLCameraShadow, MLGrid, MLKinetic, MLPaperStack, MLPhoneWrap, MLPhoneWrapPre, MLScroll, ML_FPS } from "./scenes/MotionLab";
import { PlpSample, SAMPLE_FPS, SAMPLE_SECONDS } from "./scenes/PlpSample";
import { ShortCover, ShortVideo, SHORT_FPS, shortFrames } from "./scenes/Shorts";
import { useCurrentFrame } from "remotion";
import { MASTER_FPS, MASTER_FRAMES, PlpTutorial } from "./scenes/PlpMaster";
import { ThemedSheet } from "./scenes/p2/ThemeSheets";
import { DEFAULT_PROPS, DURATION_S, FPS, H, STING, W, type TeaserProps } from "./data/videoData";

// 35 s = 2,100 frames; the optional Jai Hind sting adds its own length at the end.
const withSting: CalculateMetadataFunction<TeaserProps> = ({ props }) => ({
  durationInFrames: Math.round((DURATION_S + (props.jaiHindSting ? STING.seconds : 0)) * FPS),
});

const PlpHook: React.FC = () => <PlpHookScene t={useCurrentFrame() / HOOK_FPS} />;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Teaser"
      component={Teaser}
      durationInFrames={DURATION_S * FPS}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={DEFAULT_PROPS}
      calculateMetadata={withSting}
    />
    <Composition
      id="Shorts"
      component={ShortsFrame}
      durationInFrames={DURATION_S * FPS}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={DEFAULT_PROPS}
      calculateMetadata={withSting}
    />
    <Composition
      id="Storyboard"
      component={Storyboard}
      durationInFrames={1}
      fps={FPS}
      width={1520}
      height={700}
      defaultProps={STORYBOARD_DEFAULT}
      calculateMetadata={storyboardSize}
    />
    <Composition id="PlpBoards" component={PlpBoard} durationInFrames={1} fps={60} width={1920} height={1080} defaultProps={{ board: "phone" as const }} />
    <Composition id="PlpSample" component={PlpSample} durationInFrames={Math.round(SAMPLE_SECONDS * SAMPLE_FPS)} fps={SAMPLE_FPS} width={1920} height={1080} />
    <Composition id="PlpTutorial" component={PlpTutorial} durationInFrames={MASTER_FRAMES} fps={MASTER_FPS} width={1920} height={1080} defaultProps={{ withAudio: false }} />
    <Composition id="PlpHook" component={PlpHook} durationInFrames={HOOK_SECONDS * HOOK_FPS} fps={HOOK_FPS} width={1920} height={1080} />
    {/* Motion Lab (aitechapp-motion-master tests, 9 Dec 2026): targeted tests only, never a timeline */}
    <Composition id="ML-Kinetic" component={MLKinetic} durationInFrames={300} fps={ML_FPS} width={1920} height={1080} />
    <Composition id="ML-PhoneWrap" component={MLPhoneWrap} durationInFrames={270} fps={ML_FPS} width={1920} height={1080} defaultProps={{ bare: false }} />
    <Composition id="ML-PhoneWrap-Pre" component={MLPhoneWrapPre} durationInFrames={270} fps={ML_FPS} width={1920} height={1080} />
    <Composition id="ML-Scroll" component={MLScroll} durationInFrames={300} fps={ML_FPS} width={1920} height={1080} />
    <Composition id="ML-PaperStack" component={MLPaperStack} durationInFrames={300} fps={ML_FPS} width={1920} height={1080} />
    <Composition id="ML-Grid" component={MLGrid} durationInFrames={240} fps={ML_FPS} width={1920} height={1080} />
    <Composition id="ML-CameraShadow" component={MLCameraShadow} durationInFrames={270} fps={ML_FPS} width={1920} height={1080} />
    <Composition id="P2HookPreview" component={P2HookPreview} durationInFrames={P2_HOOK_FRAMES} fps={P2_HOOK_FPS} width={1920} height={1080} defaultProps={P2_HOOK_DEFAULT} />
    <Composition id="P2HookMaster" component={P2HookMaster} durationInFrames={P2_HOOK_FRAMES} fps={P2_HOOK_FPS} width={1920} height={1080} defaultProps={P2_HOOK_DEFAULT} />
    <Composition id="P2Preview30" component={P2Preview30} durationInFrames={PV_FRAMES} fps={PV_FPS} width={1920} height={1080} />
    <Composition id="P2Master" component={P2Master} durationInFrames={P2M_FRAMES} fps={P2M_FPS} width={1920} height={1080} />
    <Composition id="Short1Part1" component={ShortVideo} durationInFrames={shortFrames("short1")} fps={SHORT_FPS} width={1080} height={1920} defaultProps={{ sid: "short1" as const }} />
    <Composition id="Short2Part2" component={ShortVideo} durationInFrames={shortFrames("short2")} fps={SHORT_FPS} width={1080} height={1920} defaultProps={{ sid: "short2" as const }} />
    <Composition id="Short1Cover" component={ShortCover} durationInFrames={1} fps={SHORT_FPS} width={1080} height={1920} defaultProps={{ sid: "short1" as const }} />
    <Composition id="Short2Cover" component={ShortCover} durationInFrames={1} fps={SHORT_FPS} width={1080} height={1920} defaultProps={{ sid: "short2" as const }} />
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={FPS} width={THUMB_W} height={THUMB_H} defaultProps={THUMB_DEFAULT} />
    {/* Part 2 thumbnails V5: one still of a community theme sheet at print size (2x of 1440 x 1920) */}
    <Composition id="ThemeStill" component={({ kind }: { kind: "christian" | "muslim" }) => <ThemedSheet kind={kind} w={2880} />} durationInFrames={1} fps={30} width={2880} height={3840} defaultProps={{ kind: "christian" as "christian" | "muslim" }} />
  </>
);
