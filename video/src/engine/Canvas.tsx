// Studio canvas: #F5F5F7 + #E5E5EA vignette, radial-masked 56 px dotted grid that shows only behind
// active devices/cards (0% on pure text), + crosshairs, our two brand marks in opposite corners
// (Sketchware AI launcher tile top-right, AiTechApp emblem bottom-left), aitechapp.in watermark,
// animated film grain. Everything drifts a little: nothing is ever dead.
// Owner's rule (5 Dec 2026): never the 10-petal starburst (it reads as Claude's logo); the corners
// promote only Sketchware AI and AiTechApp.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { C, F } from "./tokens";
import { drift, ramp } from "./motion";
import { AppIcon } from "./App";
import { BRAND, LINES } from "../data/videoData";

export type Focus = { x: number; y: number; r: number; strength?: number };

/** "logos": the real launcher tile and the full-colour emblem; "mono": both in the theme's orange. */
export type CornerStyle = "logos" | "mono";
export const CornerStyleContext = createContext<CornerStyle>("logos");
/** Opacity of each corner mark (0 hides it, e.g. while the same logo is the hero on screen). */
export type Marks = { sketch?: number; aitech?: number };

/** The AiTechApp emblem cropped to its circle (the PNG's circle: r 240.6 px at 323.8, 321.9 of 640). */
export const Emblem: React.FC<{ size: number; mono?: boolean }> = ({ size, mono }) => {
  const k = size / 481.3;
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: "50%", overflow: "hidden", background: "#FFFFFF" }}>
      <Img
        src={staticFile(BRAND.logo)}
        style={{
          position: "absolute",
          width: 640 * k,
          height: 640 * k,
          left: size / 2 - 323.8 * k,
          top: size / 2 - 321.9 * k,
          filter: mono ? "url(#sw-orange-duotone)" : undefined,
        }}
      />
    </div>
  );
};

/** The launcher tile in the theme's orange: the same rounded square, brackets and spark, white on orange. */
const OrangeTile: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="18 18 72 72">
    <defs>
      <linearGradient id="ot-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FF7A29" />
        <stop offset="1" stopColor="#D34115" />
      </linearGradient>
    </defs>
    <rect x="18" y="18" width="72" height="72" rx="17" fill="url(#ot-g)" />
    <path d="M31,33.5a8,8 0,0 1,7 -6.5h32a8,8 0,0 1,7 6.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
    <path d="M45,43.5L36.5,54L45,64.5" fill="none" stroke="#FFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M63,43.5L71.5,54L63,64.5" fill="none" stroke="#FFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M54,44.5C54.9,50.6 57.4,53.1 63.5,54C57.4,54.9 54.9,57.4 54,63.5C53.1,57.4 50.6,54.9 44.5,54C50.6,53.1 53.1,50.6 54,44.5Z" fill="#FFFFFF" />
  </svg>
);

/** Luminance -> deep orange #B8360F .. pale #FFE8DA (the emblem in the theme's colour). */
const DUOTONE = (() => {
  const d = [0xb8, 0x36, 0x0f].map((v) => v / 255);
  const l = [0xff, 0xe8, 0xda].map((v) => v / 255);
  const rows = d.map((dv, i) => {
    const k = l[i] - dv;
    return `${(k * 0.2126).toFixed(4)} ${(k * 0.7152).toFixed(4)} ${(k * 0.0722).toFixed(4)} 0 ${dv.toFixed(4)}`;
  });
  return `${rows.join(" ")} 0 0 0 1 0`;
})();

/** 0..1: how much a caption is using that corner at t (the mark steps aside so no word is covered). */
const cornerBusy = (t: number, layout: "topRight" | "bottomLeft") =>
  LINES.filter((l) => l.layout === layout).reduce(
    (m, l) => Math.max(m, ramp(t, l.in - 0.3, 0.3) * (1 - ramp(t, l.out, 0.3))),
    0,
  );

const CornerMarks: React.FC<{ t: number; marks: Marks }> = ({ t, marks }) => {
  const style = useContext(CornerStyleContext);
  const mono = style === "mono";
  const sketch = (marks.sketch ?? 1) * (1 - cornerBusy(t, "topRight"));
  const aitech = (marks.aitech ?? 1) * (1 - cornerBusy(t, "bottomLeft"));
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="sw-orange-duotone" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={DUOTONE} />
        </filter>
      </svg>
      {sketch > 0 ? (
        <div
          style={{
            position: "absolute",
            right: -14 + drift(t, "sb1x", 2),
            top: -16 + drift(t, "sb1y", 2),
            rotate: `${12 + 3 * Math.sin(t * 0.55)}deg`,
            opacity: sketch,
            filter: "drop-shadow(0 16px 26px rgba(20,20,30,0.18))",
          }}
        >
          {mono ? <OrangeTile size={168} /> : <AppIcon size={168} />}
        </div>
      ) : null}
      {aitech > 0 ? (
        <div
          style={{
            position: "absolute",
            left: -14 + drift(t, "sb2x", 2),
            bottom: -18 + drift(t, "sb2y", 2),
            rotate: `${-10 + 3 * Math.sin(t * 0.47 + 1.3)}deg`,
            opacity: aitech,
            borderRadius: "50%",
            padding: 5,
            background: "#FFFFFF",
            boxShadow: `0 0 0 2.5px ${mono ? C.accent : "rgba(255,121,0,0.85)"}, 0 16px 28px rgba(20,20,30,0.18)`,
          }}
        >
          <Emblem size={150} mono={mono} />
        </div>
      ) : null}
    </>
  );
};

export const StudioCanvas: React.FC<{
  t: number;
  focus: Focus[];
  grain?: boolean;
  marks?: Marks; // brand corner marks (default: both shown)
  watermark?: boolean;
  dim?: number; // 0..1 darkening (strategic silence, pushes)
  gridBoost?: number; // 1 = the teaser's grid; > 1 makes dots and crosshairs stronger (tutorial boards)
}> = ({ t, focus, grain = true, marks = {}, watermark = true, dim = 0, gridBoost = 1 }) => {
  const gx = drift(t, "grid-x", 3);
  const gy = drift(t, "grid-y", 3);
  const maskStops = focus
    .map(
      (f) =>
        `radial-gradient(circle ${f.r}px at ${f.x}px ${f.y}px, rgba(0,0,0,${f.strength ?? 1}) 0%, rgba(0,0,0,${
          (f.strength ?? 1) * 0.55
        }) 45%, rgba(0,0,0,0) 100%)`,
    )
    .join(", ");
  const grainX = Math.floor(random(`gx${Math.floor(t * 60)}`) * 512);
  const grainY = Math.floor(random(`gy${Math.floor(t * 60)}`) * 512);
  return (
    <AbsoluteFill style={{ background: C.canvas, overflow: "hidden" }}>
      {/* dotted 56 px grid with + crosshairs every 4th node, masked to the active focus areas */}
      {focus.length > 0 ? (
        <AbsoluteFill
          style={{
            WebkitMaskImage: maskStops,
            maskImage: maskStops,
            WebkitMaskComposite: "source-over",
          }}
        >
          <svg width={1920 + 112} height={1080 + 112} style={{ position: "absolute", left: -56 + gx, top: -56 + gy }}>
            <defs>
              <pattern id="dots" width="56" height="56" patternUnits="userSpaceOnUse">
                <circle cx="28" cy="28" r={2.1 * Math.min(1.4, gridBoost)} fill={C.ink} opacity={Math.min(0.5, 0.2 * gridBoost)} />
              </pattern>
              <pattern id="cross" width="224" height="224" patternUnits="userSpaceOnUse">
                <path d="M28 18 V38 M18 28 H38" stroke={C.ink} strokeWidth={2 * Math.min(1.3, gridBoost)} opacity={Math.min(0.7, 0.32 * gridBoost)} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
            <rect width="100%" height="100%" fill="url(#cross)" />
          </svg>
        </AbsoluteFill>
      ) : null}
      {/* vignette ~18% */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(229,229,234,0) 55%, ${C.vignette} 100%)`,
          opacity: 0.85,
        }}
      />
      <CornerMarks t={t} marks={marks} />
      {watermark ? (
        <div
          style={{
            position: "absolute",
            bottom: 30,
            width: "100%",
            textAlign: "center",
            fontFamily: F.body,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 4,
            color: C.ink,
            opacity: 0.25,
          }}
        >
          aitechapp.in
        </div>
      ) : null}
      {dim > 0 ? <AbsoluteFill style={{ background: "#000", opacity: dim }} /> : null}
      {grain ? (
        <AbsoluteFill
          style={{
            backgroundImage: `url(${staticFile("fx/grain.png")})`,
            backgroundPosition: `${grainX}px ${grainY}px`,
            mixBlendMode: "overlay",
            opacity: 0.16,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Film grain only (for layers drawn above the canvas, e.g. the dark phone push-in). */
export const Grain: React.FC<{ t: number; opacity?: number }> = ({ t, opacity = 0.14 }) => {
  const x = Math.floor(random(`gx${Math.floor(t * 60)}`) * 512);
  const y = Math.floor(random(`gy${Math.floor(t * 60)}`) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("fx/grain.png")})`,
        backgroundPosition: `${x}px ${y}px`,
        mixBlendMode: "overlay",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

export const ImgFill = Img;
