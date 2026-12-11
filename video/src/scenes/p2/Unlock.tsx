// p2-likes-unlock (hold, 6 s, no voice, no captions): "100 LIKES = WITHOUT PASSWORD ZIP LINK". Readable on mute:
// the like counter climbs to 100, the padlock opens on 100 (shockwave + shake), a ZIP card slides out of the open lock, reaction card "WOW!" (v2).
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { ReactionCard, Shockwave, ShakeWrap } from "./Reactions";
import { clamp01, easeOutExpo } from "../../engine/motion";
import type { Segment } from "./clock";
import { Card, Heart, INK, LikeCounter, Padlock, TURMERIC, TurmericPill, ZipIcon, fade, pop } from "./EndKit";

export const U = { title: 0.1, count: 0.5, full: 2.5, open: 2.6, zip: 3.0, meme: 3.0 };

export const Unlock: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const end = seg.frames / 60;
  const out = 1 - clamp01((t - (end - 0.2)) / 0.2);
  const lockIn = pop(t, 0.15, 1.5, 0.6);
  const open = easeOutExpo(clamp01((t - U.open) / 0.35));
  const shake = t > U.full - 0.6 && t < U.open ? Math.sin(t * 70) * 4 * clamp01((t - (U.full - 0.6)) / 0.6) : 0;
  const zipP = pop(t, U.zip, 1.9, 0.55);
  const glow = t >= U.open ? Math.exp(-(t - U.open) / 0.6) : 0;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, transform: `scale(${1 + 0.035 * clamp01(t / end)})`, transformOrigin: "50% 50%" }}>
      <ShakeWrap at={[Math.round(U.open * 60)]} amp={7}>
      {/* title */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 96, textAlign: "center", opacity: fade(t, U.title, 0.3), transform: `translateY(${(1 - easeOutExpo(clamp01((t - U.title) / 0.4))) * 30}px)` }}>
        <div style={{ fontFamily: F.display, fontSize: 112, color: INK, lineHeight: 1 }}>100 LIKES =</div>
        <div style={{ marginTop: 18 }}><TurmericPill size={70}>WITHOUT PASSWORD ZIP LINK</TurmericPill></div>
      </div>

      {/* the lock */}
      <div style={{ position: "absolute", left: 960 - 150, top: 360, transform: `translate(${shake}px, ${(1 - lockIn) * 80 + 6 * Math.sin(t * 1.9)}px) rotate(${1.2 * Math.sin(t * 1.3)}deg) scale(${0.7 + 0.3 * lockIn})`, opacity: clamp01(lockIn * 2), transformOrigin: "50% 80%" }}>
        <div style={{ position: "absolute", left: -120, top: -40, width: 540, height: 540, borderRadius: "50%", background: `radial-gradient(circle, rgba(229,165,0,${0.55 * glow + 0.12}), rgba(229,165,0,0) 65%)` }} />
        <Padlock size={300} open={open} body={t >= U.open ? TURMERIC : undefined} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 384, height: 26, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(17,17,20,0.22), rgba(17,17,20,0) 70%)" }} />
      </div>

      {/* ZIP card slides out of the opened lock */}
      {t >= U.zip ? (
        <Card x={1230} y={470} w={520} style={{ padding: "22px 26px", display: "flex", alignItems: "center", gap: 20, opacity: clamp01(zipP * 2), transform: `translate(${(1 - zipP) * -220}px, ${5 * Math.sin(t * 1.6 + 1)}px) rotate(${0.8 * Math.sin(t * 1.1)}deg) scale(${0.7 + 0.3 * zipP})` }}>
          <ZipIcon size={70} />
          <div>
            <div style={{ fontFamily: F.display, fontSize: 46, color: INK, lineHeight: 1 }}>ZIP LINK</div>
            <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: INK, marginTop: 6 }}>NO PASSWORD</div>
          </div>
        </Card>
      ) : null}

      {/* the like counter */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", opacity: fade(t, U.count - 0.1) }}>
        <LikeCounter t={t} a={U.count} b={U.full} to={100} size={74} />
      </div>
      {/* hearts rise from the counter while it climbs */}
      {Array.from({ length: 9 }, (_, i) => {
        const at = U.count + i * 0.22;
        const u = (t - at) / 1.1;
        if (u < 0 || u > 1) return null;
        const x = 960 + (i % 2 ? 1 : -1) * (60 + ((i * 53) % 160)) + Math.sin(u * 6 + i) * 18;
        const y = 800 - u * 260;
        return (
          <div key={i} style={{ position: "absolute", left: x - 22, top: y - 22, opacity: Math.sin(u * Math.PI), transform: `scale(${0.6 + 0.5 * u})` }}>
            <Heart size={44} fill={i % 3 === 0 ? TURMERIC : "#FFFFFF"} />
          </div>
        );
      })}

      </ShakeWrap>
      <Shockwave at={Math.round(U.open * 60)} x={960} y={520} maxR={1300} rings={3} />
      {/* v3: center-stage WOW over the opened lock (x 280-1060), the ZIP LINK card (x >= 1230) and the title stay readable */}
      <ReactionCard kind="wow" at={Math.round(U.meme * 60)} x={680} y={560} scale={1.1} dur={100} />
    </div>
  );
};
