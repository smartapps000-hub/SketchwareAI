// Part 2 v2 reaction memes (owner's directive of 10 Dec 2026): four ORIGINAL meme-style reaction templates, no film clip and no third-party
// media (CLAUDE.md: memes stay own motion graphics, UI and Chitti). Each one is a "crash-zoom sticker": a hard zoom-in with a tiny shake,
// speed-lines, a Chitti head medallion (the owner's own artwork, the head box of the rig) and a big turmeric / white sticker.
//   FreeSlam      angled "FREE" slab slams in along a diagonal, 2-frame hit-stop, shockwave ripples + whole-stage shake, heavy boom
//   ReactionCard  kind "wow" (100 likes unlock), "darling" (Hi Darling: you can customise the name / festival / religion), "blown" (MIND BLOWN: A4)
//   Shockwave     expanding ripple rings (ink + turmeric) from a point
//   ShakeWrap     decaying shake + 1.2 % punch of a whole scene on given frames
// Everything is a pure function of the frame. Callers keep these OFF captions (bottom-left plate) and off calendar detail; the global caption
// layer is drawn above every segment, so a ripple never reduces caption contrast.
import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { clamp01, easeInCubic, easeOutExpo } from "../../engine/motion";
import { TELUGU_FONT, TELUGU_FREE } from "./teluguMeme";

const INK = "#111114";
const TURMERIC = "#E5A500";
const TURMERIC_DEEP = "#D99B00";

/** decaying camera shake + punch of everything inside, on the frames in `at` (segment-relative); `len` frames of decay, `rot` degrees of roll */
export const ShakeWrap: React.FC<{ at: number[]; amp?: number; len?: number; rot?: number; children: React.ReactNode }> = ({ at, amp = 9, len = 20, rot = 0, children }) => {
  const f = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  let dr = 0;
  let sc = 1;
  for (const a of at) {
    const d = f - a;
    if (d < 0 || d > len) continue;
    const e = Math.exp(-d / (len / 3.6));
    dx += amp * Math.sin(d * 2.7) * e;
    dy += amp * 0.7 * Math.cos(d * 3.3) * e;
    dr += rot * Math.sin(d * 2.1 + 0.6) * e;
    sc += 0.012 * e;
  }
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px) rotate(${dr}deg) scale(${sc})`, transformOrigin: "50% 50%" }}>{children}</div>;
};

/** WATER-WAVE ripple: a screen-wide SVG displacement (concentric rings from the impact point + a soft turbulence), decaying over `len`
 *  frames. The filter is mounted ONLY inside [at, at + len] (it is expensive at 4K); outside it the children render untouched. */
export const WAVE_FRAMES = 62;
export const WaveRipple: React.FC<{ at: number; x: number; y: number; len?: number; strength?: number; id?: string; children: React.ReactNode }> = ({
  at, x, y, len = WAVE_FRAMES, strength = 78, id = "p2wave", children,
}) => {
  const d = useCurrentFrame() - at;
  if (d < 0 || d > len) return <div style={{ position: "absolute", inset: 0 }}>{children}</div>;
  const u = d / len;
  const decay = Math.pow(1 - u, 1.6);
  const front = 140 + 2150 * easeOutExpo(Math.min(1, u * 1.15));
  const phase = d * 0.55;
  // R / G displacement map: neutral grey (no shift) everywhere, sine rings inside the wavefront, strongest just behind it
  const N = 40;
  const stops: string[] = [];
  for (let i = 0; i <= N; i++) {
    const o = i / N;
    const env = Math.pow(o, 2.2) * (o > 0.97 ? (1 - o) / 0.03 : 1);
    const r = Math.round(128 + 120 * env * Math.sin(o * 34 - phase));
    const g = Math.round(128 + 120 * env * Math.cos(o * 34 - phase));
    stops.push(`<stop offset='${o.toFixed(3)}' stop-color='rgb(${r},${g},128)'/>`);
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'><defs><radialGradient id='g' gradientUnits='userSpaceOnUse' cx='${x}' cy='${y}' r='${front.toFixed(1)}'>${stops.join("")}</radialGradient></defs><rect width='1920' height='1080' fill='rgb(128,128,128)'/><rect width='1920' height='1080' fill='url(%23g)'/></svg>`;
  const href = `data:image/svg+xml;utf8,${svg.replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E")}`;
  const scale = strength * decay;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <defs>
          <filter id={id} x={0} y={0} width={1920} height={1080} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={href} x={0} y={0} width={1920} height={1080} preserveAspectRatio="none" result="rings" />
            <feTurbulence type="fractalNoise" baseFrequency={`${(0.004 + 0.002 * u).toFixed(4)} ${(0.009 + 0.003 * u).toFixed(4)}`} numOctaves={2} seed={7} result="noise" />
            <feComposite in="rings" in2="noise" operator="arithmetic" k1={0} k2={0.82} k3={0.18} k4={0} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: `url(#${id})` }}>{children}</div>
    </>
  );
};

/** expanding ripple rings (ink core + turmeric inner), a white flash and dust dots at the impact point */
export const Shockwave: React.FC<{ at: number; x: number; y: number; maxR?: number; rings?: number }> = ({ at, x, y, maxR = 1500, rings = 4 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 70) return null;
  const flash = clamp01(1 - f / 7);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none", overflow: "hidden" }}>
      {flash > 0 ? <div style={{ position: "absolute", left: x - 300, top: y - 300, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,255,255,${0.85 * flash}), rgba(255,255,255,0) 68%)` }} /> : null}
      {Array.from({ length: rings }, (_, i) => {
        const d = f - i * 5;
        if (d < 0) return null;
        const u = clamp01(d / 54);
        const r = easeOutExpo(u) * maxR * (1 - i * 0.12);
        const o = Math.pow(1 - u, 1.5);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", boxSizing: "border-box", border: `${Math.max(1.5, 8 * (1 - u))}px solid rgba(17,17,20,${0.34 * o})`,
              boxShadow: `0 0 28px rgba(255,255,255,${0.5 * o}), inset 0 0 22px rgba(255,255,255,${0.35 * o})` }} />
            <div style={{ position: "absolute", left: x - r * 0.93, top: y - r * 0.93, width: 2 * r * 0.93, height: 2 * r * 0.93, borderRadius: "50%", boxSizing: "border-box", border: `${Math.max(1, 4 * (1 - u))}px solid rgba(229,165,0,${0.5 * o})` }} />
          </React.Fragment>
        );
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const u = easeOutExpo(clamp01(f / 26));
        const r = 120 + u * (260 + (i % 3) * 90);
        const o = 1 - clamp01(f / 30);
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r - 6, top: y + Math.sin(a) * r * 0.8 - 6, width: 12 - u * 5, height: 12 - u * 5, borderRadius: "50%", background: i % 2 ? INK : TURMERIC, opacity: o }} />;
      })}
    </div>
  );
};

/** "phreega!" slab in bold TELUGU script (owner, 11 Dec 2026): slams in on a diagonal (top right -> stage), 2-frame hit-stop on the
 *  impact frame, anisotropic squash + spring, hold, crash-out low-left. `at` = first frame; impact = at + FREE_SLAM_IMPACT. */
export const FREE_SLAM_FRAMES = 100;
export const FREE_SLAM_IMPACT = 8;
export const FreeSlam: React.FC<{ at: number; x: number; y: number; dur?: number }> = ({ at, x, y, dur = FREE_SLAM_FRAMES }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  const SL = FREE_SLAM_IMPACT; // slam frame
  const HS = 2; // hit-stop frames
  let ff = f;
  if (f > SL && f <= SL + HS) ff = SL; // frozen on impact
  else if (f > SL + HS) ff = f - HS;
  const inU = easeInCubic(clamp01(ff / SL));
  const outU = clamp01((f - (dur - 12)) / 12);
  const ex = (1 - inU) * 1150 - easeInCubic(outU) * 1100;
  const ey = -(1 - inU) * 780 + easeInCubic(outU) * 760;
  const d = ff - SL;
  // squash on contact: wide + flat, then a damped spring back to round
  const sq = ff <= SL ? 0 : 0.26 * Math.exp(-d / 4.2) * Math.cos(d * 0.78);
  const kIn = ff <= SL ? 1 + (1 - inU) * 0.75 : 1;
  const sx = kIn * (1 + sq);
  const sy = kIn * (1 - sq * 0.85);
  const rot = -8 + (1 - inU) * 14 + 4 * outU;
  const blur = (1 - inU) * 20 + outU * 14;
  const op = clamp01(f / 2) * (1 - outU * 0.7);
  const hold = f > SL + 12 && outU === 0 ? Math.sin((f - SL) * 0.09) : 0; // tiny breathing during the hold: never frozen
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", zIndex: 60, opacity: op }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(calc(-50% + ${ex}px), calc(-50% + ${ey + hold * 3}px)) rotate(${rot + hold * 0.6}deg) scale(${sx}, ${sy})`,
        filter: blur > 0.5 ? `blur(${blur * 0.5}px)` : undefined }}>
        {/* speed streaks along the slam diagonal */}
        {f < SL + 3 ? Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 300 + i * 22, top: -200 + i * 66, width: 420 * (1 - inU), height: 9, borderRadius: 5, background: INK, opacity: 0.5 * (1 - inU), transform: "rotate(34deg)", transformOrigin: "0 50%" }} />
        )) : null}
        <div style={{ position: "relative", padding: "0 58px 0 52px", borderRadius: 36, background: `linear-gradient(165deg, #F3BB22 0%, ${TURMERIC} 55%, ${TURMERIC_DEEP} 100%)`,
          boxShadow: `0 0 0 5px ${INK}, 16px 20px 0 ${INK}, 30px 50px 64px rgba(17,17,20,0.3)`, transform: "skewX(-6deg)", display: "flex", alignItems: "center" }}>
          <div style={{ transform: "skewX(6deg)", display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: TELUGU_FONT, fontWeight: 900, fontSize: 232, lineHeight: 1.42, color: INK, letterSpacing: 2, textShadow: "0 3px 0 rgba(255,255,255,0.35)" }}>{TELUGU_FREE}</span>
            <span style={{ fontFamily: F.display, fontSize: 250, lineHeight: 1, color: INK, marginLeft: 6, transform: "translateY(-6px)" }}>!</span>
          </div>
        </div>
        {/* a little ink "100%" tag on the slab corner (Latin; the caption pill carries the full phrase) */}
        <div style={{ position: "absolute", left: -78, top: -58, transform: "rotate(-9deg)", padding: "8px 24px 6px", borderRadius: 999, background: INK, color: "#FFFFFF", fontFamily: F.display, fontSize: 52, letterSpacing: 2, lineHeight: 1 }}>
          100%
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ reaction cards with Chitti
const ART = { W: 1447, H: 1087, HEAD: [725, 4, 1092, 408] as const };

/** Chitti's head (the owner's artwork, head box of the rig) in a glass medallion; `emote` drives a spring wobble / tilt */
const Medallion: React.FC<{ size: number; t: number; mode: "wow" | "darling" | "blown" }> = ({ size, t, mode }) => {
  const hw = ART.HEAD[2] - ART.HEAD[0];
  const hh = ART.HEAD[3] - ART.HEAD[1];
  const k = (size * 0.96) / hh;
  const wob = mode === "darling" ? 9 * Math.sin(t * 9) * Math.exp(-t * 0.9) : mode === "blown" ? 7 * Math.sin(t * 24) * Math.exp(-t * 3.2) : 4 * Math.sin(t * 15) * Math.exp(-t * 2);
  const bob = mode === "blown" ? -26 * Math.exp(-t * 4) * Math.abs(Math.sin(t * 11)) : -8 * Math.abs(Math.sin(t * 7)) * Math.exp(-t * 1.5);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 28%, #FFFFFF 0%, #F1F2F5 60%, #DEE1E6 100%)", boxShadow: `0 0 0 4px ${INK}, 0 14px 26px rgba(17,17,20,0.28)` }} />
      <div style={{ position: "absolute", inset: 4, borderRadius: "50%", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: (size - hw * k) / 2 - 4, top: size * 0.12 + bob - 4, width: hw * k, height: hh * k, transform: `rotate(${wob}deg)`, transformOrigin: "50% 92%",
        WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 86%, transparent 100%)", maskImage: "linear-gradient(180deg, #000 0%, #000 86%, transparent 100%)" }}>
        <Img src={staticFile("assets/chitti-mascot.png")} style={{ position: "absolute", left: -ART.HEAD[0] * k, top: -ART.HEAD[1] * k, width: ART.W * k, height: ART.H * k }} />
      </div>
      </div>
    </div>
  );
};

const Heart: React.FC<{ size: number; fill?: string }> = ({ size, fill = "#FFFFFF" }) => (
  <svg width={size} height={size} viewBox="0 0 100 92" style={{ overflow: "visible" }}>
    <path d="M50 88 C10 56 2 36 2 24 C2 10 14 2 26 2 C38 2 46 10 50 18 C54 10 62 2 74 2 C86 2 98 10 98 24 C98 36 90 56 50 88 Z" fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

export type ReactionKind = "wow" | "darling" | "blown" | "design";
export const REACTION_FRAMES = 100;
/** frame offsets of a ReactionCard relative to its `at`: crash-zoom entrance, settle (zoom lands), exit start (crash-zoom out) */
export const reactionEvents = (at: number, dur = REACTION_FRAMES) => ({ enter: at, settle: at + 7, exit: at + dur - 12, end: at + dur });

const REACT_TEXT: Record<ReactionKind, { lines: string[]; size: number; fill: "turmeric" | "white"; tilt: number }> = {
  wow: { lines: ["WOW!"], size: 196, fill: "turmeric", tilt: -4 },
  darling: { lines: ["HI", "DARLING!"], size: 128, fill: "white", tilt: 4 },
  blown: { lines: ["MIND", "BLOWN!"], size: 128, fill: "turmeric", tilt: -5 },
  design: { lines: ["WHAT A", "DESIGN!"], size: 128, fill: "white", tilt: 4 },
};

/** crash-zoom reaction sticker, center-stage size (about 40-45 % of the frame width at scale 1): Chitti medallion + big sticker text.
 *  (x, y) = centre on the 1920 x 1080 stage. In: 2.3x -> 1x in 7 frames with a zoom blur + shake; hold with a gentle bob; out: a
 *  12-frame crash-zoom OUT (scale up + blur + fade). */
export const ReactionCard: React.FC<{ kind: ReactionKind; at: number; x: number; y: number; scale?: number; dur?: number }> = ({ kind, at, x, y, scale = 1.1, dur = REACTION_FRAMES }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  const t = f / 60;
  const spec = REACT_TEXT[kind];
  const zoomU = easeOutExpo(clamp01(f / 7));
  const outU = clamp01((f - (dur - 12)) / 12);
  const zoom = 2.3 - 1.3 * zoomU + 0.07 * Math.exp(-Math.max(0, f - 7) / 6) * Math.cos(Math.max(0, f - 7) * 0.8) + 1.1 * outU * outU;
  const op = clamp01(f / 3) * (1 - Math.pow(outU, 1.4));
  const shake = f < 14 ? 9 * Math.sin(f * 2.9) * Math.exp(-f / 5) : 0;
  const bob = f > 10 ? 6 * Math.sin((f - 10) * 0.11) : 0;
  const tilt = spec.tilt + (1 - zoomU) * 10 + 1.2 * Math.sin(f * 0.07) - outU * 6;
  const blur = (1 - zoomU) * 8 + outU * 10;
  const fill = spec.fill === "white" ? "linear-gradient(165deg, #FFFFFF 0%, #F3F4F7 100%)" : `linear-gradient(165deg, #F3BB22 0%, ${TURMERIC} 55%, ${TURMERIC_DEEP} 100%)`;
  const rays = 22;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", zIndex: 60, opacity: op }}>
      {/* soft spotlight disc so the sticker owns the stage for its hold */}
      <div style={{ position: "absolute", left: -520 * scale, top: -330 * scale, width: 1040 * scale, height: 660 * scale, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.4) 45%, rgba(255,255,255,0) 72%)", opacity: zoomU }} />
      {/* speed lines behind the sticker */}
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const u = clamp01(f / 16);
          const r0 = (330 + 50 * (i % 3)) * scale * zoom;
          const r1 = r0 + (150 + 90 * (i % 2)) * scale * (0.4 + 0.6 * u);
          return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0 * 0.7} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1 * 0.7} stroke={INK} strokeWidth={7 * scale} strokeLinecap="round" opacity={0.55 * (1 - clamp01((f - 6) / 22))} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(calc(-50% + ${shake}px), calc(-50% + ${bob}px)) rotate(${tilt}deg) scale(${scale * zoom})`, transformOrigin: "50% 50%", display: "flex", alignItems: "center",
        filter: blur > 0.5 ? `blur(${blur * 0.5}px)` : undefined }}>
        <div style={{ position: "relative", zIndex: 2, marginRight: -40 }}><Medallion size={300} t={t} mode={kind === "design" ? "wow" : kind} /></div>
        <div style={{ position: "relative", padding: "22px 54px 20px 74px", borderRadius: 40, background: fill, boxShadow: `0 0 0 5px ${INK}, 11px 13px 0 ${INK}, 22px 36px 48px rgba(17,17,20,0.28)` }}>
          {spec.lines.map((l, i) => (
            <div key={i} style={{ fontFamily: F.display, fontSize: spec.size, lineHeight: 0.96, letterSpacing: 3, color: INK, whiteSpace: "nowrap" }}>{l}</div>
          ))}
        </div>
        {kind === "darling"
          ? Array.from({ length: 5 }, (_, i) => {
              const u = clamp01((f - 8 - i * 6) / 52);
              if (u <= 0 || u >= 1) return null;
              return <div key={i} style={{ position: "absolute", left: 250 + i * 84 + Math.sin(u * 7 + i) * 14, top: -62 - u * 86, opacity: Math.sin(Math.PI * u), transform: `scale(${0.5 + 0.7 * u}) rotate(${(i - 2) * 9}deg)` }}><Heart size={64} fill={i % 2 ? TURMERIC : "#FFFFFF"} /></div>;
            })
          : null}
        {kind === "blown" || kind === "design"
          ? Array.from({ length: 11 }, (_, i) => {
              const u = clamp01((f - 4) / 40);
              const a = -Math.PI / 2 + (i - 5) * 0.3;
              const r = 170 + easeOutExpo(u) * (240 + (i % 3) * 70);
              return <div key={i} style={{ position: "absolute", left: 140 + Math.cos(a) * r, top: -110 + Math.sin(a) * r, width: 24, height: 24, borderRadius: i % 2 ? 4 : "50%", background: i % 3 === 0 ? INK : TURMERIC, opacity: 1 - u, transform: `rotate(${u * 240}deg)` }} />;
            })
          : null}
        {kind === "design"
          ? [0, 1, 2].map((i) => {
              const u = clamp01((f - 10 - i * 7) / 30);
              if (u <= 0 || u >= 1) return null;
              const s = Math.sin(Math.PI * u);
              return (
                <svg key={i} width={70} height={70} viewBox="-50 -50 100 100" style={{ position: "absolute", left: [600, 760, 300][i], top: [-150, 40, -170][i], opacity: s, transform: `scale(${0.4 + 0.9 * s}) rotate(${u * 90}deg)` }}>
                  <path d="M0 -46 C6 -8 8 -6 46 0 C8 6 6 8 0 46 C-6 8 -8 6 -46 0 C-8 -6 -6 -8 0 -46 Z" fill={i === 1 ? INK : TURMERIC} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                </svg>
              );
            })
          : null}
      </div>
    </div>
  );
};
