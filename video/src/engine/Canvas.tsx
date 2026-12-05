// Studio canvas: #F5F5F7 + #E5E5EA vignette, radial-masked 56 px dotted grid that shows only behind
// active devices/cards (0% on pure text), + crosshairs, #D96B43 10-petal corner starbursts,
// aitechapp.in watermark, animated film grain. Everything drifts a little: nothing is ever dead.
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { C, F } from "./tokens";
import { drift } from "./motion";

export type Focus = { x: number; y: number; r: number; strength?: number };

const Starburst: React.FC<{ size: number; rot: number; color?: string; opacity?: number }> = ({
  size,
  rot,
  color = C.starburst,
  opacity = 1,
}) => {
  const petals = 10;
  const r1 = size / 2;
  const r0 = size * 0.17;
  const pts: string[] = [];
  for (let i = 0; i < petals * 2; i++) {
    const a = (Math.PI * i) / petals - Math.PI / 2;
    const r = i % 2 === 0 ? r1 : r0;
    pts.push(`${(r1 + r * Math.cos(a)).toFixed(2)},${(r1 + r * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <svg width={size} height={size} style={{ rotate: `${rot}deg`, opacity }}>
      <polygon points={pts.join(" ")} fill={color} strokeLinejoin="round" stroke={color} strokeWidth={size * 0.03} />
    </svg>
  );
};

export const StudioCanvas: React.FC<{
  t: number;
  focus: Focus[];
  grain?: boolean;
  starbursts?: boolean;
  watermark?: boolean;
  dim?: number; // 0..1 darkening (strategic silence, pushes)
}> = ({ t, focus, grain = true, starbursts = true, watermark = true, dim = 0 }) => {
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
                <circle cx="28" cy="28" r="2.1" fill={C.ink} opacity="0.2" />
              </pattern>
              <pattern id="cross" width="224" height="224" patternUnits="userSpaceOnUse">
                <path d="M28 18 V38 M18 28 H38" stroke={C.ink} strokeWidth="2" opacity="0.32" />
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
      {starbursts ? (
        <>
          <div style={{ position: "absolute", right: -46 + drift(t, "sb1x", 2), top: -40 + drift(t, "sb1y", 2) }}>
            <Starburst size={190} rot={8 + t * 1.6} />
          </div>
          <div style={{ position: "absolute", left: -58 + drift(t, "sb2x", 2), bottom: -64 + drift(t, "sb2y", 2) }}>
            <Starburst size={160} rot={-12 - t * 1.3} />
          </div>
        </>
      ) : null}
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
