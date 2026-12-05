// YouTube thumbnails for the Sketchware AI advert (1280 x 720), "Channel Impact v2" of the design skill
// (references/channel-style-ai-tech-apps.md): one gold hero hook, one subject, at most six elements, proof
// that the video delivers. Hooks are the teaser's own phonetic lines in English letters (rule 0b, never
// Telugu script). Everything is drawn from the engine's own components; no third-party art.
//   A  device + proof:  "OKE MOBILE LO!"  phone with the Home screen, laptop / PC crossed out, APK check
//   B  result first:    "READY!"          crowned app icon with the check
//   C  curiosity gap:   "LAPTOP LEDU, PC LEDU, MARI ELA?"  both machines crossed out, the phone as the answer
import React from "react";
import { AbsoluteFill } from "remotion";
import "./engine/fonts";
import { AppIcon, HomeScreen, Phone } from "./engine/App";
import { Crown, Check } from "./engine/Badges";
import { Emblem } from "./engine/Canvas";
import { Desktop, Laptop } from "./engine/Objects";
import { C, F } from "./engine/tokens";

export type ThumbProps = { variant: "A" | "B" | "C" };
export const THUMB_DEFAULT: ThumbProps = { variant: "A" };
export const THUMB_W = 1280;
export const THUMB_H = 720;

const Bg: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(760px 600px at ${x}px ${y}px, rgba(255,121,0,0.62) 0%, rgba(150,52,0,0.36) 40%, rgba(11,11,13,0) 72%), radial-gradient(120% 120% at 50% 50%, #1D1511 0%, #0B0B0D 72%)`,
    }}
  >
    <AbsoluteFill style={{ background: "radial-gradient(120% 110% at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.62) 100%)" }} />
  </AbsoluteFill>
);

/** Gold 3D hero (skill recipe): #FFE27A -> #C58A00 -> #7A4A00 fill, #5A2A00 extrusion toward the bottom, soft shadow. */
const Gold: React.FC<{ size: number; children: string }> = ({ size, children }) => (
  <div
    style={{
      fontFamily: F.display,
      fontSize: size,
      lineHeight: 0.98,
      textTransform: "uppercase",
      letterSpacing: 2,
      whiteSpace: "nowrap",
      backgroundImage: "linear-gradient(180deg,#FFE27A 0%,#F2B91B 42%,#C58A00 70%,#7A4A00 100%)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      WebkitTextFillColor: "transparent",
      filter:
        "drop-shadow(0 3px 0 #5A2A00) drop-shadow(0 7px 0 #5A2A00) drop-shadow(0 11px 0 #3A1A00) drop-shadow(0 22px 24px rgba(0,0,0,0.6))",
    }}
  >
    {children}
  </div>
);

const White: React.FC<{ size: number; children: string }> = ({ size, children }) => (
  <div
    style={{
      fontFamily: F.display,
      fontSize: size,
      lineHeight: 0.98,
      textTransform: "uppercase",
      letterSpacing: 2,
      whiteSpace: "nowrap",
      color: "#FFFFFF",
      textShadow: "0 4px 0 #3A1A00, 0 9px 0 #2A1200, 0 20px 26px rgba(0,0,0,0.6)",
    }}
  >
    {children}
  </div>
);

const Pill: React.FC<{ children: string; size?: number }> = ({ children, size = 34 }) => (
  <div
    style={{
      fontFamily: F.ui,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: 0.5,
      color: "#FFFFFF",
      padding: `${size * 0.3}px ${size * 0.7}px`,
      borderRadius: 999,
      background: "rgba(28,28,32,0.92)",
      boxShadow: `inset 0 0 0 3px ${C.accent}, 0 10px 26px rgba(0,0,0,0.5)`,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

const Cross: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.55))" }}>
    <circle cx="50" cy="50" r="46" fill="#E5484D" />
    <path d="M30 30 L70 70 M70 30 L30 70" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
  </svg>
);

const Brand: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ position: "absolute", left: 44, top: 36, display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ boxShadow: "0 8px 22px rgba(0,0,0,0.5)", borderRadius: "50%", lineHeight: 0 }}>
      <Emblem size={96} />
    </div>
    <Pill size={30}>{label}</Pill>
  </div>
);

const TiltPhone: React.FC<{ scale: number; rotate: number; x: number; y: number }> = ({ scale, rotate, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: `${scale}`, rotate: `${rotate}deg` }}>
    <Phone sheen={0.5}>
      <HomeScreen t={100} injected={[0, 0, 0, 0, 0]} />
    </Phone>
  </div>
);

const A: React.FC = () => (
  <AbsoluteFill>
    <Bg x={930} y={360} />
    <Brand label="SKETCHWARE AI  v2.1.8" />
    <div style={{ position: "absolute", left: 44, top: 168 }}>
      <Gold size={172}>Oke mobile</Gold>
      <div style={{ marginTop: 4 }}>
        <White size={172}>lo!</White>
      </div>
    </div>
    {/* the machines the viewer thinks they need, crossed out */}
    <div style={{ position: "absolute", left: 44, top: 560, opacity: 0.8 }}>
      <Laptop w={226} />
    </div>
    <div style={{ position: "absolute", left: 292, top: 566, opacity: 0.8 }}>
      <Desktop w={206} />
    </div>
    <div style={{ position: "absolute", left: 392, top: 556 }}>
      <Cross size={84} />
    </div>
    <div style={{ position: "absolute", left: 128, top: 548 }}>
      <Cross size={84} />
    </div>
    <TiltPhone scale={0.84} rotate={9} x={1000} y={376} />
    <div style={{ position: "absolute", left: 756, top: 520 }}>
      <Check size={132} draw={1} />
    </div>
  </AbsoluteFill>
);

const B: React.FC = () => (
  <AbsoluteFill>
    <Bg x={940} y={380} />
    <Brand label="SKETCHWARE AI  v2.1.8" />
    <div style={{ position: "absolute", left: 44, top: 204 }}>
      <Gold size={268}>Ready!</Gold>
    </div>
    <div style={{ position: "absolute", left: 52, top: 520 }}>
      <Pill size={52}>BUILD APK ON PHONE</Pill>
    </div>
    <div style={{ position: "absolute", left: 940, top: 392, translate: "-50% -50%" }}>
      <AppIcon size={380} glow={1} />
    </div>
    <div style={{ position: "absolute", left: 940, top: 120, translate: "-50% 0", rotate: "-6deg" }}>
      <Crown size={210} />
    </div>
    <div style={{ position: "absolute", left: 1062, top: 468 }}>
      <Check size={150} draw={1} />
    </div>
  </AbsoluteFill>
);

const CC: React.FC = () => (
  <AbsoluteFill>
    <Bg x={900} y={400} />
    <Brand label="SKETCHWARE AI" />
    <div style={{ position: "absolute", left: 44, top: 164 }}>
      <Gold size={150}>Laptop ledu</Gold>
      <div style={{ marginTop: 2 }}>
        <Gold size={150}>PC ledu</Gold>
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: F.display,
          fontSize: 140,
          lineHeight: 1,
          textTransform: "uppercase",
          letterSpacing: 2,
          color: "#F8F000",
          textShadow: "0 5px 0 #5A0000, 0 11px 0 #3A0000, 0 22px 26px rgba(0,0,0,0.6)",
          whiteSpace: "nowrap",
        }}
      >
        Mari ela?
      </div>
    </div>
    <div style={{ position: "absolute", left: 846, top: 38, opacity: 0.85 }}>
      <Laptop w={290} />
    </div>
    <div style={{ position: "absolute", left: 944, top: 72 }}>
      <Cross size={92} />
    </div>
    <TiltPhone scale={0.72} rotate={-8} x={1042} y={548} />
  </AbsoluteFill>
);

export const Thumbnail: React.FC<ThumbProps> = ({ variant }) => (variant === "B" ? <B /> : variant === "C" ? <CC /> : <A />);
