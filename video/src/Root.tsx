import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import { ShortsFrame, Teaser } from "./Teaser";
import { Storyboard, STORYBOARD_DEFAULT, storyboardSize } from "./Storyboard";
import { RivalryPreview, PREVIEW_DEFAULT, previewMetadata } from "./engine/RivalryPreview";
import { DEFAULT_PROPS, DURATION_S, FPS, H, STING, W, type TeaserProps } from "./data/videoData";

// 35 s = 2,100 frames; the optional Jai Hind sting adds its own length at the end.
const withSting: CalculateMetadataFunction<TeaserProps> = ({ props }) => ({
  durationInFrames: Math.round((DURATION_S + (props.jaiHindSting ? STING.seconds : 0)) * FPS),
});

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
    {/* Draft animatic of a rivalry / tutorial episode: --props=<out>/remotion-props.json from engine/rivalry/assemble.py */}
    <Composition
      id="RivalryPreview"
      component={RivalryPreview}
      durationInFrames={60}
      fps={FPS}
      width={1280}
      height={720}
      defaultProps={PREVIEW_DEFAULT}
      calculateMetadata={previewMetadata}
    />
  </>
);
