// ACT 03 - Heroic Reveal (15-27 s): low-angle heroic elevation of the Sketchware AI icon (1.6x ->
// 1.0x zoom-back), a pulsing waveform ring driven by the real audio, the v2.1.8 version rolling like an
// odometer, the app's UI and code cascading down like a waterfall of glass cards (glass clicks), a tap
// on Build APK, the #1 gold crown and the green check (completion chime), "Ready!".
import React from "react";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { StudioCanvas } from "../engine/Canvas";
import { KineticLine } from "../engine/Kinetic";
import { AppIcon, BlocksCard, BuildCard, HomeScreen, JavaCard, Phone, Touch, XmlCard } from "../engine/App";
import { clamp01, drift, easeOutExpo, HEAVY, ramp, sp, UI } from "../engine/motion";
import { C, F } from "../engine/tokens";
import { Check, Crown } from "../engine/Badges";
import { CUES, LINES, MEMES, MUSIC } from "../data/videoData";

const START = 15.0;
const SURGE = 16.4;
const CASCADE = 18.0;
const TAP = 22.3;
const CLEAR = 23.15;
const CROWN = 23.5;
const CHECK = 24.2;
const FREEZE: [number, number] = [27.0, 27.4];
const cueAt = (id: string) => CUES.find((c) => c.id === id)!.at;

/** Odometer: each digit rolls up from 0 to its value, staggered. */
const Odometer: React.FC<{ text: string; t: number; at: number; size: number }> = ({ text, t, at, size }) => (
  <div style={{ display: "flex", fontFamily: F.body, fontWeight: 800, fontSize: size, color: C.ink, lineHeight: 1 }}>
    {text.split("").map((ch, i) => {
      const d = Number(ch);
      if (Number.isNaN(d)) return <span key={i}>{ch}</span>;
      const roll = sp(t - at - i * 0.08, { f: 1.6, zeta: 0.6 });
      const pos = (10 + d) * roll; // rolls through one full turn of digits, lands on d
      return (
        <span key={i} style={{ display: "inline-block", height: size, overflow: "hidden", width: size * 0.62 }}>
          <span style={{ display: "flex", flexDirection: "column", translate: `0 ${-pos * size}px` }}>
            {Array.from({ length: 21 }).map((_, k) => (
              <span key={k} style={{ height: size }}>
                {k % 10}
              </span>
            ))}
          </span>
        </span>
      );
    })}
  </div>
);

/** 120 bars around the icon, lengths from the audio spectrum at this frame. */
const WaveRing: React.FC<{ t: number; src: string; offset: number; r: number; amount: number }> = ({ t, src, offset, r, amount }) => {
  const { fps } = useVideoConfig();
  const data = useAudioData(staticFile(src));
  if (!data || amount <= 0) return null;
  const frame = Math.max(0, Math.round((t - offset) * fps));
  const bins = visualizeAudio({ fps, frame, audioData: data, numberOfSamples: 64, smoothing: true });
  const bars = 120;
  return (
    <svg width={r * 4} height={r * 4} style={{ position: "absolute", left: -r * 2, top: -r * 2, overflow: "visible" }}>
      <g transform={`translate(${r * 2} ${r * 2}) rotate(${t * 12})`}>
        {Array.from({ length: bars }).map((_, i) => {
          const b = bins[Math.floor(((i < bars / 2 ? i : bars - i) / (bars / 2)) * 40)] ?? 0;
          const len = 8 + Math.min(1, b * 6) * 90 * amount;
          const a = (i / bars) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={Math.cos(a) * r}
              y1={Math.sin(a) * r}
              x2={Math.cos(a) * (r + len)}
              y2={Math.sin(a) * (r + len)}
              stroke={i % 2 ? C.accent : C.accentGold}
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.85 * amount}
            />
          );
        })}
      </g>
    </svg>
  );
};

/** A card dropping into the waterfall: UI spring with overshoot, small settle tilt, idle drift. */
const Drop: React.FC<{ t: number; at: number; x: number; y: number; tilt: number; children: React.ReactNode; leaveAt: number }> = ({
  t,
  at,
  x,
  y,
  tilt,
  children,
  leaveAt,
}) => {
  if (t < at - 0.3) return null;
  const k = sp(t - (at - 0.3), { f: 2.1, zeta: 0.46 });
  const leave = ramp(t, leaveAt, 0.45, (v) => v * v);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - 700 * (1 - k) + drift(t, "d" + at, 3) + leave * 900,
        rotate: `${tilt * (2 - k) + leave * tilt * 3}deg`,
        filter: `blur(${(1 - clamp01((t - at + 0.3) / 0.2)) * 10 + leave * 10}px)`,
        opacity: 1 - leave,
      }}
    >
      {children}
    </div>
  );
};

export const Act03: React.FC<{ t: number; grain: boolean }> = ({ t: real, grain }) => {
  const t = real >= FREEZE[0] && real < FREEZE[1] ? FREEZE[0] : real;
  const u = t - START;
  // low-angle heroic elevation: 1.6x -> 1.0x zoom-back with a heavy spring, tilt settles
  const zb = sp(u, { f: 0.95, zeta: 0.7 });
  const zoom = 1.6 - 0.6 * zb;
  const tiltX = 22 * (1 - zb);
  const surge = t >= SURGE ? sp(t - SURGE, UI) : 0;
  const flash = t >= SURGE ? 1 - clamp01((t - SURGE) / 0.35) : 0;
  const cascadeOn = t >= CASCADE - 0.3 && t < CLEAR + 0.6;
  // icon: centre -> top-left corner during the cascade -> back to the centre for the crown
  const toCorner = ramp(t, CASCADE - 0.4, 0.6, easeOutExpo) * (1 - ramp(t, CLEAR, 0.7, easeOutExpo));
  const iconX = 960 + (-560) * toCorner;
  const iconY = 520 + (-140) * toCorner;
  const iconSize = 300 * (1 - 0.45 * toCorner) * (t >= SURGE ? 0.92 + 0.08 * surge : 1);
  const meme = MEMES.find((m) => m.id === "firstShot");
  const ringSrc = meme?.file ?? MUSIC.src;
  const ringOffset = meme?.file ? meme.at : MUSIC.at;
  // ring and version leave before the strategic silence so Act 04 opens on the same picture
  const outro = 1 - ramp(t, FREEZE[0] - 0.4, 0.4);
  const ringAmount = ramp(t, SURGE, 0.3) * (1 - toCorner * 0.7) * outro;
  const crownK = t >= CROWN ? sp(t - CROWN, UI) : 0;
  const checkK = t >= CHECK ? sp(t - CHECK, UI) : 0;
  const focus = [{ x: iconX, y: iconY, r: 420 }, ...(cascadeOn ? [{ x: 1250, y: 560, r: 700, strength: 0.8 }] : [])];
  return (
    <AbsoluteFill>
      <StudioCanvas t={real} focus={focus} grain={grain} marks={{ sketch: 0, aitech: ramp(t, 15, 0.5) }} />
      <AbsoluteFill style={{ perspective: 1400 }}>
        <AbsoluteFill style={{ scale: `${zoom}`, rotate: `x ${tiltX}deg`, transformOrigin: "50% 80%" }}>
          {/* icon with waveform ring, crown and check */}
          <div style={{ position: "absolute", left: iconX, top: iconY }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
              <WaveRing t={t} src={ringSrc} offset={ringOffset} r={iconSize * 0.62} amount={ringAmount} />
            </div>
            <div
              style={{
                position: "absolute",
                left: -iconSize / 2,
                top: -iconSize / 2 + drift(t, "icon", 3),
                filter: `drop-shadow(0 ${30 + 20 * flash}px 40px rgba(20,20,30,0.25))`,
              }}
            >
              <AppIcon size={iconSize} glow={30 * flash + 10 * ringAmount} />
            </div>
            {flash > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: -iconSize,
                  top: -iconSize,
                  width: iconSize * 2,
                  height: iconSize * 2,
                  borderRadius: "50%",
                  background: "radial-gradient(closest-side, rgba(255,255,255,0.9), rgba(255,255,255,0))",
                  opacity: flash,
                }}
              />
            ) : null}
            {t >= SURGE + 0.3 && toCorner < 0.25 && outro > 0 ? (
              <div style={{ position: "absolute", left: -120, top: iconSize * 0.5 + 70, opacity: ramp(t, SURGE + 0.3, 0.2) * (1 - toCorner * 4) * outro }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 64, color: C.accent }}>v</span>
                  <Odometer text="2.1.8" t={t} at={SURGE + 0.3} size={64} />
                </div>
              </div>
            ) : null}
            {crownK > 0 ? (
              <div style={{ position: "absolute", left: -90, top: -iconSize / 2 - 150 - 240 * (1 - crownK), rotate: `${(1 - crownK) * -18}deg` }}>
                <Crown size={180} />
              </div>
            ) : null}
            {checkK > 0 ? (
              <div style={{ position: "absolute", left: iconSize / 2 - 50, top: iconSize / 2 - 70, scale: `${checkK}` }}>
                <Check size={110} draw={ramp(t, CHECK + 0.1, 0.35, easeOutExpo)} />
              </div>
            ) : null}
          </div>
          {/* waterfall cascade of coded UI */}
          {cascadeOn ? (
            <>
              <Drop t={t} at={cueAt("glass.0")} x={820} y={150} tilt={-3} leaveAt={CLEAR}>
                <div style={{ scale: "0.82", transformOrigin: "0 0" }}>
                  <Phone>
                    <HomeScreen t={t} injected={[0, 0, 0, 0, 0]} />
                  </Phone>
                </div>
              </Drop>
              <Drop t={t} at={cueAt("glass.1")} x={1140} y={120} tilt={2.5} leaveAt={CLEAR + 0.05}>
                <BlocksCard width={600} />
              </Drop>
              <Drop t={t} at={cueAt("glass.2")} x={1120} y={430} tilt={-2} leaveAt={CLEAR + 0.1}>
                <JavaCard t={t} typeFrom={cueAt("glass.2")} width={700} />
              </Drop>
              <Drop t={t} at={cueAt("glass.3")} x={300} y={640} tilt={2} leaveAt={CLEAR + 0.15}>
                <XmlCard t={t} typeFrom={cueAt("glass.3")} width={430} />
              </Drop>
              <Drop t={t} at={cueAt("glass.4")} x={1220} y={760} tilt={1.5} leaveAt={CLEAR + 0.2}>
                <div style={{ position: "relative" }}>
                  <BuildCard t={t} tapAt={TAP} width={520} />
                  <Touch t={t} at={TAP} x={430} y={152} />
                </div>
              </Drop>
            </>
          ) : null}
        </AbsoluteFill>
      </AbsoluteFill>
      {LINES.filter((l) => l.in >= START && l.in < 27).map((l) => (
        <KineticLine key={l.id} line={l} t={t} />
      ))}
    </AbsoluteFill>
  );
};
