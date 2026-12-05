// ACT 02 - Vortex Fusion (6-15 s), top-down: the borderless phone lies on the studio floor over the
// orange core, five Android tools are pulled into a gold-orange vortex, each is sucked into the phone
// (suction whoosh + lock-in click, a chip lights on the Home screen), sub-bass impact on "Zoom ani!",
// the phone stands up, the app opens and the camera pushes into its splash (= Act 03's first frame).
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { StudioCanvas } from "../engine/Canvas";
import { KineticLine } from "../engine/Kinetic";
import { AppIcon, HomeScreen, Phone, PHONE } from "../engine/App";
import { clamp01, drift, easeInCubic, easeInOutCubic, easeOutExpo, HEAVY, ramp, sp, UI } from "../engine/motion";
import { C, F } from "../engine/tokens";
import { LINES, TOOLS } from "../data/videoData";

const START = 6.0;
const IMPACT = 13.2;
const SPLASH = 14.15;
const PUSH = 14.45;
const END = 15.0;
const ORBIT = 410;

/** Orbit angle (deg) of a tool: angular speed grows with time (the vortex winds up). */
const theta = (t: number, i: number) => {
  const u = t - START;
  return i * 72 - 90 + 40 * u + 9 * u * u;
};

const Vortex: React.FC<{ t: number; power: number }> = ({ t, power }) => {
  const u = t - START;
  const rot = 30 * u + 14 * u * u;
  const arms = [0, 120, 240];
  const spiral = (phase: number) => {
    const pts: string[] = [];
    for (let k = 0; k <= 90; k++) {
      const a = (k / 90) * Math.PI * 2.6 + (phase * Math.PI) / 180;
      const r = 60 + 560 * Math.pow(k / 90, 1.35);
      pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id="vx-g" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD166" stopOpacity="0.95" />
          <stop offset="0.5" stopColor={C.accentGold} stopOpacity="0.5" />
          <stop offset="1" stopColor={C.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vx-arm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F5B301" />
          <stop offset="1" stopColor={C.accent} />
        </linearGradient>
      </defs>
      <g transform={`translate(960 540)`}>
        <circle r={190 + 40 * power} fill="url(#vx-g)" opacity={0.75} />
        <g transform={`rotate(${rot})`} opacity={0.18 + 0.5 * power}>
          {arms.map((ph) => (
            <polyline key={ph} points={spiral(ph)} fill="none" stroke="url(#vx-arm)" strokeWidth={5 + 7 * power} strokeLinecap="round" />
          ))}
        </g>
        <g transform={`rotate(${rot * 1.35 + 40})`} opacity={0.1 + 0.25 * power}>
          {arms.map((ph) => (
            <polyline key={ph} points={spiral(ph + 60)} fill="none" stroke="#FFB877" strokeWidth={2 + 3 * power} strokeDasharray="4 22" />
          ))}
        </g>
        {Array.from({ length: 70 }).map((_, i) => {
          const life = (u * (0.35 + 0.4 * random("pl" + i)) + random("p0" + i)) % 1;
          const r = 620 * (1 - life) + 40;
          const a = random("pa" + i) * Math.PI * 2 + life * (3 + 2 * power);
          return (
            <circle
              key={i}
              cx={Math.cos(a) * r}
              cy={Math.sin(a) * r}
              r={2 + 3 * random("pr" + i)}
              fill={i % 4 === 0 ? C.accentGold : C.accent}
              opacity={(0.25 + 0.6 * power) * Math.sin(life * Math.PI)}
            />
          );
        })}
      </g>
    </svg>
  );
};

const ToolCard: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const tool = TOOLS[i];
  if (t < tool.enter - 0.05) return null;
  const enter = sp(t - tool.enter, UI);
  const suck = ramp(t, tool.inject - 0.55, 0.55, easeInCubic);
  if (suck >= 1) return null;
  const th = (theta(t, i) * Math.PI) / 180;
  const rIn = 900 - (900 - ORBIT) * enter; // flies in from outside the frame
  const r = rIn * (1 - suck);
  const x = 960 + Math.cos(th) * r;
  const y = 540 + Math.sin(th) * r * 0.92;
  const sc = (0.55 + 0.45 * enter) * (1 - 0.8 * suck);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 150,
        top: y - 44,
        width: 300,
        height: 88,
        borderRadius: 24,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "0 18px",
        background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(244,244,247,0.9))",
        border: "1px solid rgba(255,255,255,1)",
        boxShadow: "0 18px 36px rgba(20,20,30,0.16), inset 0 1px 0 #fff",
        scale: `${sc}`,
        rotate: `${(1 - enter) * 14 + suck * 160}deg`,
        filter: `blur(${(1 - clamp01((t - tool.enter) / 0.2)) * 10 + suck * 8}px)`,
        opacity: clamp01((t - tool.enter) / 0.2) * (1 - suck * 0.6),
        fontFamily: F.body,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: "linear-gradient(140deg,#1D1D1F,#3A3B40)",
          color: "#FFB877",
          fontFamily: F.mono,
          fontWeight: 700,
          fontSize: tool.glyph.length > 2 ? 17 : 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {tool.glyph}
      </div>
      <div style={{ fontSize: 25, fontWeight: 800, color: C.ink, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{tool.label}</div>
    </div>
  );
};

/** Splash panel that opens inside the phone: cream + icon, matching Act 03's opening frame. */
const Splash: React.FC<{ u: number }> = ({ u }) => {
  const r = 30 + 900 * easeOutExpo(u);
  return (
    <div
      style={{
        position: "absolute",
        left: (PHONE.w - 22) / 2 - r,
        top: (PHONE.h - 22) / 2 - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: C.canvas,
        opacity: clamp01(u * 3),
      }}
    >
      <div style={{ position: "absolute", left: r - 60, top: r - 60 }}>
        <AppIcon size={120} />
      </div>
    </div>
  );
};

export const Act02: React.FC<{ t: number; grain: boolean }> = ({ t, grain }) => {
  const appear = sp(t - START - 0.05, HEAVY);
  const injected = TOOLS.map((tool) => tool.inject);
  const lastIn = TOOLS[TOOLS.length - 1].inject;
  const power = clamp01((t - START) / 4) * 0.6 + ramp(t, lastIn, IMPACT - lastIn) * 0.4;
  const impact = t >= IMPACT ? t - IMPACT : -1;
  const vortexOut = impact >= 0 ? ramp(impact, 0, 0.35) : 0;
  // haptic wiggle on every lock-in
  const wig = injected.reduce((acc, at) => {
    const d = t - at;
    return d >= 0 && d < 0.25 ? acc + Math.sin(d * 90) * 3 * (1 - d / 0.25) : acc;
  }, 0);
  // the phone lies at -14 deg top-down, stands up on the impact, then the camera pushes into it
  const stand = impact >= 0 ? sp(impact, HEAVY) : 0;
  const push = ramp(t, PUSH, END - PUSH, easeInCubic);
  const phoneScale = (0.4 + 0.6 * appear) * (0.92 + 0.26 * stand) * (1 + 7.5 * push);
  // standing, the phone steps right of centre ("Zoom ani!" sits left), then returns for the push-in
  const phoneX = 960 + 250 * stand * (1 - ramp(t, PUSH - 0.25, 0.5, easeInOutCubic));
  const shake = impact >= 0 && impact < 0.4 ? Math.sin(impact * 70) * 10 * (1 - impact / 0.4) : 0;
  return (
    <AbsoluteFill>
      <StudioCanvas t={t} focus={push < 0.6 ? [{ x: 960, y: 540, r: 620 }] : []} grain={grain} marks={{ sketch: 1 - clamp01((push - 0.12) / 0.18), aitech: 1 - clamp01((push - 0.12) / 0.18) }} />
      <AbsoluteFill style={{ translate: `${shake}px ${shake * 0.4}px`, opacity: 1 - push * 0.3 }}>
        <div style={{ opacity: 1 - vortexOut }}>
          <Vortex t={t} power={power} />
        </div>
        {impact >= 0 && impact < 0.8 ? (
          <div
            style={{
              position: "absolute",
              left: 960 - 900 * easeOutExpo(impact / 0.8),
              top: 540 - 900 * easeOutExpo(impact / 0.8),
              width: 1800 * easeOutExpo(impact / 0.8),
              height: 1800 * easeOutExpo(impact / 0.8),
              borderRadius: "50%",
              border: `${18 * (1 - impact / 0.8)}px solid rgba(255,166,77,${0.7 * (1 - impact / 0.8)})`,
            }}
          />
        ) : null}
        {TOOLS.map((_, i) => (
          <ToolCard key={i} t={t} i={i} />
        ))}
        {/* contact shadow, straight below in the top-down view, softer when the phone stands */}
        <div
          style={{
            position: "absolute",
            left: phoneX - 240,
            top: 540 - 450,
            width: 480,
            height: 900,
            borderRadius: 90,
            background: "rgba(20,20,30,0.22)",
            filter: "blur(40px)",
            translate: `${18 + 30 * stand}px ${26 + 60 * stand}px`,
            rotate: `${-14 * (1 - stand)}deg`,
            opacity: appear * (1 - push),
            scale: `${phoneScale}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: phoneX - PHONE.w / 2,
            top: 540 - PHONE.h / 2,
            scale: `${phoneScale}`,
            rotate: `${-14 * (1 - stand) + wig + drift(t, "ph", 0.6)}deg`,
            opacity: clamp01((t - START) / 0.15),
          }}
        >
          <Phone sheen={ramp(t, IMPACT, 0.9)}>
            <HomeScreen t={t} injected={injected} />
            {t >= SPLASH ? <Splash u={ramp(t, SPLASH, 0.5)} /> : null}
            {injected.map((at, i) =>
              t >= at && t < at + 0.5 ? (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: `radial-gradient(circle at 50% 45%, rgba(255,184,119,${0.5 * (1 - (t - at) / 0.5)}), rgba(255,184,119,0) 70%)`,
                  }}
                />
              ) : null,
            )}
          </Phone>
        </div>
      </AbsoluteFill>
      {/* the push-in lands on cream: Act 03 starts on the same cream + icon */}
      {push > 0.7 ? <AbsoluteFill style={{ background: C.canvas, opacity: ramp(push, 0.7, 0.3) }} /> : null}
      <AbsoluteFill style={{ opacity: 1 - push }}>
        {LINES.filter((l) => l.in >= START && l.in < END).map((l) => (
          <KineticLine key={l.id} line={l} t={t} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
