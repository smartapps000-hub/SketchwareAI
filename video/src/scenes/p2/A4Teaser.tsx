// p2-a4-teaser (hold, 10 s, no voice, no captions): end teaser for the next video. Readable on mute:
// "NEXT VIDEO · PRINT LARGE CALENDAR ON A NORMAL HOME A4 PRINTER"; a home printer feeds nine A4 pages, each carrying its piece of
// the real December 2027 sheet; they land in a 3 x 3 grid, the seams close into ONE big sheet, "4K BIG PRINT" stamp;
// "50 LIKES = RELEASE"; reaction meme "A4 BIG PRINT SECRET!"; a subscribe cue to finish.
import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { P2Meme } from "../../engine/P2Meme";
import { ReactionCard, Shockwave, ShakeWrap } from "./Reactions";
import { clamp01, easeInOutCubic, easeOutExpo, lerp } from "../../engine/motion";
import type { Segment } from "./clock";
import { INK, InkPill, LikeCounter, TurmericPill, fade, pop } from "./EndKit";

export const A = { title: 0.1, tile0: 0.7, tileGap: 0.3, fly: 0.6, join: 4.0, stamp: 4.75, likes: 5.2, likesDone: 6.4, meme: 6.9, blown: 4.75, sub: 9.4, subPress: 10.3 };

const SRC = staticFile("assets/calendars/12_December_2880x3840.jpg");
const SH = { x: 760, y: 350, w: 444, h: 592 }; // final sheet
const COLS = 3;
const ROWS = 3;
const PR = { x: 150, y: 600, w: 330 }; // printer (top-left)

const Printer: React.FC<{ w: number; busy: boolean; t: number }> = ({ w, busy, t }) => (
  <svg width={w} height={w * 0.72} viewBox="0 0 300 216">
    <defs><linearGradient id="a4pr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#D9DDE2" /></linearGradient></defs>
    <path d="M70 60 L80 6 H220 L230 60 Z" fill="#F1F2F4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={14} y={56} width={272} height={118} rx={22} fill="url(#a4pr)" stroke={INK} strokeWidth={5} />
    <rect x={58} y={150} width={184} height={14} rx={7} fill={INK} />
    <rect x={34} y={80} width={70} height={10} rx={5} fill="#C9CED4" />
    <circle cx={250} cy={86} r={8} fill={busy && Math.floor(t * 6) % 2 ? "#9BE3B0" : "#16A34A"} stroke={INK} strokeWidth={3} />
    <rect x={30} y={174} width={240} height={14} rx={6} fill="#C9CED4" stroke={INK} strokeWidth={4} />
  </svg>
);

export const A4Teaser: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const end = seg.frames / 60;
  const out = 1 - clamp01((t - (end - 0.15)) / 0.15);
  const join = easeInOutCubic(clamp01((t - A.join) / 0.6));
  const gap = lerp(14, 0, join);
  const tw = (SH.w - gap * (COLS - 1)) / COLS;
  const th = (SH.h - gap * (ROWS - 1)) / ROWS;
  const lastLand = A.tile0 + A.tileGap * (COLS * ROWS - 1) + A.fly;
  const busy = t > A.tile0 - 0.2 && t < lastLand - A.fly + 0.1;
  const stampP = pop(t, A.stamp, 2.8, 0.42);
  const subP = pop(t, A.sub, 2.0, 0.55);
  const pressed = t >= A.subPress && t < A.subPress + 0.14;
  const subDone = t >= A.subPress;
  const printerFeed = { x: PR.x + PR.w / 2, y: PR.y + 40 }; // pages rise out of the top paper slot, from behind the printer body

  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, transform: `scale(${1 + 0.04 * clamp01(t / end)})`, transformOrigin: "45% 55%" }}>
      <ShakeWrap at={[Math.round(A.stamp * 60)]} amp={6}>
      {/* title */}
      <div style={{ position: "absolute", left: 112, top: 70, opacity: fade(t, A.title, 0.3), transform: `translateY(${(1 - easeOutExpo(clamp01((t - A.title) / 0.4))) * 26}px)` }}>
        <InkPill size={30}>NEXT VIDEO</InkPill>
        <div style={{ fontFamily: F.display, fontSize: 84, lineHeight: 1, color: INK, marginTop: 16 }}>PRINT LARGE CALENDAR ON A</div>
        <div style={{ fontFamily: F.display, fontSize: 84, lineHeight: 1.05, color: INK }}>
          NORMAL <span style={{ display: "inline-block", marginLeft: 6 }}><TurmericPill size={78}>HOME A4 PRINTER</TurmericPill></span>
        </div>
      </div>

      {/* the faint target outline of the big sheet */}
      <div style={{ position: "absolute", left: SH.x - 6, top: SH.y - 6, width: SH.w + 12, height: SH.h + 12, borderRadius: 8, border: "3px dashed rgba(17,17,20,0.28)", opacity: fade(t, 0.5) * (1 - join) }} />

      {/* nine A4 pages */}
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const c = i % COLS;
        const r = Math.floor(i / COLS);
        const at = A.tile0 + A.tileGap * i;
        if (t < at) return null;
        const u = easeInOutCubic(clamp01((t - at) / A.fly));
        const tx = SH.x + c * (tw + gap);
        const ty = SH.y + r * (th + gap);
        const x = lerp(printerFeed.x - tw / 2, tx, u);
        const y = lerp(printerFeed.y, ty, u) - Math.sin(u * Math.PI) * 120;
        const rot = lerp(-14 + (i % 3) * 6, 0, u);
        const sc = lerp(0.55, 1, u);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: tw, height: th, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: "50% 50%",
            backgroundImage: `url(${SRC})`, backgroundSize: `${SH.w}px ${SH.h}px`, backgroundPosition: `${-c * (SH.w / COLS)}px ${-r * (SH.h / ROWS)}px`,
            boxShadow: join < 1 ? `0 0 0 ${2 * (1 - join)}px #FFFFFF, 0 0 0 ${3 * (1 - join)}px rgba(17,17,20,0.25), 0 ${10 * (1 - u) + 4}px ${18 * (1 - u) + 8}px rgba(17,17,20,${0.22 * (1 - join)})` : "none" }}>
            {join < 0.6 && u > 0.9 ? (
              <div style={{ position: "absolute", right: 6, bottom: 6, padding: "3px 8px", borderRadius: 6, background: INK, color: "#FFF", fontFamily: F.uiTech, fontWeight: 700, fontSize: 15, letterSpacing: 1, opacity: 1 - join / 0.6 }}>A4 · {i + 1}</div>
            ) : null}
          </div>
        );
      })}
      {/* printer */}
      <div style={{ position: "absolute", left: PR.x, top: PR.y, opacity: fade(t, 0.3, 0.3), transform: `translateY(${(1 - pop(t, 0.3, 1.6, 0.6)) * 60}px)` }}>
        <Printer w={PR.w} busy={busy} t={t} />
        <div style={{ textAlign: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: INK, marginTop: 10 }}>HOME A4 PRINTER</div>
      </div>

      {/* the joined sheet gets its gold frame and shadow */}
      {join > 0 ? (
        <div style={{ position: "absolute", left: SH.x, top: SH.y, width: SH.w, height: SH.h, borderRadius: 4, pointerEvents: "none", opacity: join,
          boxShadow: "0 0 0 2px #C9A227, 0 0 0 5px #FFFFFF, 0 0 0 6px rgba(17,17,20,0.1), 0 34px 56px -18px rgba(17,17,20,0.42)" }} />
      ) : null}
      {t >= A.stamp ? (
        <div style={{ position: "absolute", left: 560, top: 470, transform: `translate(-50%, -50%) rotate(-6deg) scale(${0.3 + 0.7 * stampP})`, opacity: clamp01(stampP * 3) }}>
          <TurmericPill size={58}>4K BIG PRINT</TurmericPill>
        </div>
      ) : null}

      {/* 50 likes = release */}
      {t >= A.likes ? (
        <div style={{ position: "absolute", left: 1320, top: 330, opacity: fade(t, A.likes), transform: `translateX(${(1 - pop(t, A.likes, 1.8, 0.6)) * 80}px)` }}>
          <LikeCounter t={t} a={A.likes} b={A.likesDone} to={50} size={60} />
          <div style={{ marginTop: 18, fontFamily: F.display, fontSize: 70, color: INK, lineHeight: 1 }}>= RELEASE</div>
        </div>
      ) : null}

      <P2Meme kind="a4" frame={Math.round(A.meme * 60)} x={1560} y={640} dur={80} scale={0.92} />
      </ShakeWrap>
      <Shockwave at={Math.round(A.stamp * 60)} x={982} y={645} maxR={1300} rings={3} />
      {/* v3: center-stage MIND BLOWN (x 990-1790, y 560-880): the title, the 4K BIG PRINT stamp and the A4 printer stay clear */}
      <ReactionCard kind="blown" at={Math.round(A.blown * 60)} x={1380} y={720} scale={1.02} dur={100} />

      {/* subscribe cue */}
      {t >= A.sub ? (
        <div style={{ position: "absolute", left: 1320, top: 770, display: "flex", alignItems: "center", gap: 20, padding: "16px 38px 14px 18px", borderRadius: 999,
          background: subDone ? INK : "#FFFFFF", boxShadow: `0 0 0 3px ${INK}, 0 ${pressed ? 1 : 6}px 0 ${INK}, 0 18px 28px rgba(17,17,20,.18)`, opacity: clamp01(subP * 2),
          transform: `translate(${(1 - subP) * 100}px, ${pressed ? 5 : 0}px)` }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#FFFFFF", boxShadow: `0 0 0 3px ${INK}`, display: "flex", alignItems: "center", justifyContent: "center",
            transform: `rotate(${subDone ? 14 * Math.sin((t - A.subPress) * 18) * Math.exp(-(t - A.subPress) * 3) : 0}deg)` }}>
            <svg width={36} height={36} viewBox="0 0 100 100" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
              <path d="M50 14 C34 14 26 26 26 40 V60 L16 74 H84 L74 60 V40 C74 26 66 14 50 14 Z M42 84 C44 90 56 90 58 84" />
            </svg>
          </div>
          <div style={{ fontFamily: F.display, fontSize: 56, letterSpacing: 2, lineHeight: 1, color: subDone ? "#FFFFFF" : INK }}>SUBSCRIBE</div>
        </div>
      ) : null}
    </div>
  );
};
