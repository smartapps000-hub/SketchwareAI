// The 35 s master teaser: picks the act for the current absolute time and lays out every sound cue
// from videoData.ts (dB -> gain, strategic silences gate music and SFX, stems for separate exports).
import React from "react";
import { AbsoluteFill, Sequence, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import "./engine/fonts";
import { Act01 } from "./scenes/Act01";
import { Act02 } from "./scenes/Act02";
import { Act03 } from "./scenes/Act03";
import { Act04 } from "./scenes/Act04";
import { Sting } from "./scenes/Sting";
import { CornerStyleContext } from "./engine/Canvas";
import { CUES, DURATION_S, FPS, MEMES, MUSIC, SILENCES, STING, STING_CUES, type Cue, type TeaserProps } from "./data/videoData";

const gain = (db: number) => Math.pow(10, db / 20);
const silent = (t: number) => SILENCES.some(([a, b]) => t >= a && t < b);

const CueAudio: React.FC<{ cue: Cue; gated: boolean }> = ({ cue, gated }) => {
  const from = Math.round(cue.at * FPS);
  const trim = Math.round((cue.from ?? 0) * FPS);
  const dur = cue.to !== undefined ? Math.max(1, Math.round((cue.to - (cue.from ?? 0)) * FPS)) : undefined;
  const g = gain(cue.db);
  // fadeOut (seconds) ramps the last frames of a trimmed cue (`to`) to silence, so a cut tail does not click
  const fade = dur !== undefined && cue.fadeOut ? Math.max(1, Math.round(cue.fadeOut * FPS)) : 0;
  const level = (f: number) => (fade ? g * Math.min(1, ((dur as number) - f) / fade) : g);
  return (
    <Sequence from={from} durationInFrames={dur} name={cue.id} layout="none">
      <Audio
        src={staticFile(cue.src)}
        trimBefore={trim || undefined}
        volume={gated ? (f) => (silent((from + f) / FPS) ? 0 : level(f)) : fade ? level : g}
      />
    </Sequence>
  );
};

/** The picture at absolute time t (seconds): a pure function of t, used by the Teaser and the Storyboard. */
export const TeaserScene: React.FC<{ t: number } & Pick<TeaserProps, "showMascotSlotOutline" | "jaiHindSting" | "grain" | "corners">> = ({
  t,
  showMascotSlotOutline,
  jaiHindSting,
  grain,
  corners,
}) => {
  const act =
    t < 6 ? (
      <Act01 t={t} grain={grain} mascotOutline={showMascotSlotOutline} />
    ) : t < 15 ? (
      <Act02 t={t} grain={grain} />
    ) : t < 27.4 ? (
      <Act03 t={t} grain={grain} />
    ) : t < DURATION_S || !jaiHindSting ? (
      <Act04 t={t} grain={grain} mascotOutline={showMascotSlotOutline} />
    ) : (
      <Sting t={t} grain={grain} />
    );
  return <CornerStyleContext.Provider value={corners ?? "logos"}>{act}</CornerStyleContext.Provider>;
};

/**
 * Third-party clips (memes) are git-ignored, so a fresh clone lacks them until they are copied from
 * the owner's private sources backup. Such a clip is skipped (logged once) instead of failing the render.
 * getStaticFiles() lists public/ in the Studio and in renders; an empty list = unknown, assume present.
 */
const warned = new Set<string>();
const onDisk = (src: string): boolean => {
  const files = getStaticFiles();
  if (files.length === 0 || files.some((f) => f.name === src)) return true;
  if (!warned.has(src)) {
    warned.add(src);
    console.warn(`[teaser] ${src} is not in public/ (copy it from the private sources backup); skipped`);
  }
  return false;
};

export const Teaser: React.FC<TeaserProps> = ({ stem, showMascotSlotOutline, jaiHindSting, grain, safeArea, corners }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const want = (s: Cue["stem"]) =>
    stem === "full" || (stem === "sfx" && s === "sfx") || (stem === "music" && s === "music") || (stem === "voice" && (s === "voice" || s === "meme"));
  return (
    <AbsoluteFill style={{ background: "#F5F5F7" }}>
      <TeaserScene t={t} showMascotSlotOutline={showMascotSlotOutline} jaiHindSting={jaiHindSting} grain={grain} corners={corners} />
      {want("music") ? (
        <Sequence name="music" layout="none" durationInFrames={DURATION_S * FPS}>
          <Audio src={staticFile(MUSIC.src)} volume={(f) => (silent(f / FPS) ? 0 : gain(MUSIC.db))} />
        </Sequence>
      ) : null}
      {CUES.filter((c) => want(c.stem)).map((c) => (
        <CueAudio key={c.id} cue={c} gated={c.stem === "sfx" || c.stem === "music"} />
      ))}
      {MEMES.filter((m) => m.file && want("meme") && onDisk(m.file)).map((m) => (
        <CueAudio key={m.id} cue={{ id: `meme.${m.id}`, src: m.file as string, at: m.at, db: m.db, stem: "meme" }} gated={false} />
      ))}
      {jaiHindSting && want("voice") ? (
        <CueAudio cue={{ id: "sting", src: STING.audio, at: STING.at, db: 0, stem: "voice" }} gated={false} />
      ) : null}
      {jaiHindSting
        ? STING_CUES.filter((c) => want(c.stem)).map((c) => <CueAudio key={c.id} cue={c} gated={false} />)
        : null}
      {safeArea ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", inset: "5% 5%", border: "2px dashed rgba(229,72,77,0.6)" }} />
          <div style={{ position: "absolute", inset: "10% 10%", border: "2px dashed rgba(34,197,94,0.6)" }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** 9:16 Shorts: the 16:9 teaser framed in the middle of a vertical studio canvas (not a reframed edit). */
export const ShortsFrame: React.FC<TeaserProps> = (props) => (
  <AbsoluteFill style={{ background: "#F5F5F7", alignItems: "center", justifyContent: "center" }}>
    <div style={{ width: 1920, height: 1080, scale: `${1000 / 1920}`, borderRadius: 48, overflow: "hidden", boxShadow: "0 40px 80px rgba(20,20,30,0.18)" }}>
      <Teaser {...props} />
    </div>
    <div style={{ position: "absolute", top: 380, fontFamily: "OpenSauceOne", fontWeight: 800, fontSize: 72, color: "#111114", letterSpacing: -1.5 }}>
      Sketchware <span style={{ color: "#FF7900" }}>AI</span> v2.1.8
    </div>
    <div style={{ position: "absolute", bottom: 420, fontFamily: "OpenSauceOne", fontWeight: 700, fontSize: 44, color: "#111114", opacity: 0.8 }}>
      aitechapp.in
    </div>
  </AbsoluteFill>
);
