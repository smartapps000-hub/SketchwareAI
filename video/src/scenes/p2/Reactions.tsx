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

const INK = "#111114";
const TURMERIC = "#E5A500";
const TURMERIC_DEEP = "#D99B00";

/** decaying shake + punch of everything inside, on the frames in `at` (segment-relative) */
export const ShakeWrap: React.FC<{ at: number[]; amp?: number; children: React.ReactNode }> = ({ at, amp = 9, children }) => {
  const f = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  let sc = 1;
  for (const a of at) {
    const d = f - a;
    if (d < 0 || d > 20) continue;
    const e = Math.exp(-d / 5.5);
    dx += amp * Math.sin(d * 2.7) * e;
    dy += amp * 0.7 * Math.cos(d * 3.3) * e;
    sc += 0.012 * e;
  }
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px) scale(${sc})`, transformOrigin: "50% 50%" }}>{children}</div>;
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

/** FREE slab: slams in on a diagonal (top right -> centre), 2-frame hit-stop, squash, hold, slides out low-left */
export const FREE_SLAM_FRAMES = 96;
export const FreeSlam: React.FC<{ at: number; x: number; y: number; dur?: number }> = ({ at, x, y, dur = FREE_SLAM_FRAMES }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  const SL = 8; // slam frame
  const HS = 2; // hit-stop frames
  let ff = f;
  if (f > SL && f <= SL + HS) ff = SL; // frozen on impact
  else if (f > SL + HS) ff = f - HS;
  const inU = easeInCubic(clamp01(ff / SL));
  const outU = clamp01((f - (dur - 14)) / 14);
  const ex = (1 - inU) * 1100 + easeInCubic(outU) * -1000;
  const ey = -(1 - inU) * 760 + easeInCubic(outU) * 720;
  const k = ff <= SL ? 1 + (1 - inU) * 0.7 : 1 + 0.16 * Math.exp(-(ff - SL) / 3.2) * Math.cos((ff - SL) * 0.85);
  const rot = -9 + (1 - inU) * 12;
  const blur = (1 - inU) * 22 + outU * 10;
  const op = clamp01(f / 2) * (1 - outU * 0.6);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", zIndex: 60, opacity: op }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(calc(-50% + ${ex}px), calc(-50% + ${ey}px)) rotate(${rot}deg) scale(${k})`, filter: blur > 0.5 ? `blur(${blur * 0.5}px)` : undefined }}>
        {/* speed streaks along the slam diagonal */}
        {f < SL + 3 ? Array.from({ length: 5 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 230 + i * 20, top: -170 + i * 62, width: 360 * (1 - inU), height: 8, borderRadius: 4, background: INK, opacity: 0.5 * (1 - inU), transform: "rotate(34deg)", transformOrigin: "0 50%" }} />
        )) : null}
        <div style={{ position: "relative", padding: "2px 46px 12px", borderRadius: 30, background: `linear-gradient(165deg, #F3BB22 0%, ${TURMERIC} 55%, ${TURMERIC_DEEP} 100%)`,
          boxShadow: `0 0 0 4px ${INK}, 14px 18px 0 ${INK}, 28px 46px 60px rgba(17,17,20,0.28)`, transform: "skewX(-6deg)" }}>
          <div style={{ fontFamily: F.display, fontSize: 300, lineHeight: 1, letterSpacing: 6, color: INK, transform: "skewX(6deg)" }}>FREE</div>
        </div>
        <div style={{ position: "absolute", right: -26, bottom: -52, transform: "rotate(5deg)", padding: "8px 26px 8px", borderRadius: 999, background: INK, color: "#FFFFFF", fontFamily: F.uiTech, fontWeight: 700, fontSize: 38, letterSpacing: 5, whiteSpace: "nowrap" }}>
          FREE-GA!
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
      <div style={{ position: "absolute", left: (size - hw * k) / 2, top: size * 0.12 + bob, width: hw * k, height: hh * k, transform: `rotate(${wob}deg)`, transformOrigin: "50% 92%",
        WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 86%, transparent 100%)", maskImage: "linear-gradient(180deg, #000 0%, #000 86%, transparent 100%)" }}>
        <Img src={staticFile("assets/chitti-mascot.png")} style={{ position: "absolute", left: -ART.HEAD[0] * k, top: -ART.HEAD[1] * k, width: ART.W * k, height: ART.H * k }} />
      </div>
    </div>
  );
};

const Heart: React.FC<{ size: number; fill?: string }> = ({ size, fill = "#FFFFFF" }) => (
  <svg width={size} height={size} viewBox="0 0 100 92" style={{ overflow: "visible" }}>
    <path d="M50 88 C10 56 2 36 2 24 C2 10 14 2 26 2 C38 2 46 10 50 18 C54 10 62 2 74 2 C86 2 98 10 98 24 C98 36 90 56 50 88 Z" fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

export type ReactionKind = "wow" | "darling" | "blown";
export const REACTION_FRAMES = 96;

/** crash-zoom reaction sticker: Chitti medallion + big sticker text; (x, y) = centre on the 1920 x 1080 stage */
export const ReactionCard: React.FC<{ kind: ReactionKind; at: number; x: number; y: number; scale?: number; dur?: number }> = ({ kind, at, x, y, scale = 1, dur = REACTION_FRAMES }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  const t = f / 60;
  const zoomU = easeOutExpo(clamp01(f / 7));
  const zoom = 2.3 - 1.3 * zoomU + 0.07 * Math.exp(-Math.max(0, f - 7) / 6) * Math.cos(Math.max(0, f - 7) * 0.8);
  const outU = clamp01((f - (dur - 12)) / 12);
  const op = clamp01(f / 3) * (1 - outU);
  const shake = f < 14 ? 7 * Math.sin(f * 2.9) * Math.exp(-f / 5) : 0;
  const tilt = (kind === "darling" ? 4 : kind === "blown" ? -5 : -4) + (1 - zoomU) * 10;
  const text = kind === "wow" ? ["WOW!"] : kind === "darling" ? ["HI", "DARLING!"] : ["MIND", "BLOWN!"];
  const size = kind === "wow" ? 150 : 104;
  const fill = kind === "darling" ? "linear-gradient(165deg, #FFFFFF 0%, #F3F4F7 100%)" : `linear-gradient(165deg, #F3BB22 0%, ${TURMERIC} 55%, ${TURMERIC_DEEP} 100%)`;
  const rays = 18;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", zIndex: 60, opacity: op }}>
      {/* speed lines behind the sticker */}
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const u = clamp01(f / 16);
          const r0 = (230 + 40 * (i % 3)) * scale * zoom;
          const r1 = r0 + (120 + 70 * (i % 2)) * scale * (0.4 + 0.6 * u);
          return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0 * 0.78} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1 * 0.78} stroke={INK} strokeWidth={6 * scale} strokeLinecap="round" opacity={0.55 * (1 - clamp01((f - 6) / 22))} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(calc(-50% + ${shake}px), -50%) rotate(${tilt}deg) scale(${scale * zoom})`, transformOrigin: "50% 50%", display: "flex", alignItems: "center", gap: 0 }}>
        <div style={{ position: "relative", zIndex: 2, marginRight: -34 }}><Medallion size={250} t={t} mode={kind} /></div>
        <div style={{ position: "relative", padding: "20px 44px 18px 62px", borderRadius: 34, background: fill, boxShadow: `0 0 0 4px ${INK}, 9px 11px 0 ${INK}, 18px 30px 40px rgba(17,17,20,0.26)` }}>
          {text.map((l, i) => (
            <div key={i} style={{ fontFamily: F.display, fontSize: size, lineHeight: 0.96, letterSpacing: 3, color: INK, whiteSpace: "nowrap" }}>{l}</div>
          ))}
        </div>
        {kind === "darling"
          ? Array.from({ length: 4 }, (_, i) => {
              const u = clamp01((f - 8 - i * 6) / 52);
              if (u <= 0 || u >= 1) return null;
              return <div key={i} style={{ position: "absolute", left: 215 + i * 74 + Math.sin(u * 7 + i) * 12, top: -52 - u * 74, opacity: Math.sin(Math.PI * u), transform: `scale(${0.5 + 0.7 * u}) rotate(${(i - 1.5) * 9}deg)` }}><Heart size={54} fill={i % 2 ? TURMERIC : "#FFFFFF"} /></div>;
            })
          : null}
        {kind === "blown"
          ? Array.from({ length: 9 }, (_, i) => {
              const u = clamp01((f - 4) / 40);
              const a = -Math.PI / 2 + (i - 4) * 0.34;
              const r = 150 + easeOutExpo(u) * (210 + (i % 3) * 60);
              return <div key={i} style={{ position: "absolute", left: 110 + Math.cos(a) * r, top: -100 + Math.sin(a) * r, width: 20, height: 20, borderRadius: i % 2 ? 4 : "50%", background: i % 3 === 0 ? INK : TURMERIC, opacity: 1 - u, transform: `rotate(${u * 240}deg)` }} />;
            })
          : null}
      </div>
    </div>
  );
};
