// Part 2 master, segment p2-context-hook (beat 3, master 19.77-39.15 s). Agent B, 10 Dec 2026.
// Forked from Context3 (P2Preview30.tsx, which stays untouched) and finished to the end of the beat:
//  19.77  PART 2 title, the six real Jul-Dec sheets landing on their month words, WOW! after "rendo bhagam."
//  24.81  PART 1 card = a LIVE mini video preview cycling the real Jan-Jun 2027 sheets, a glowing YouTube Info Card (i) badge and the
//         owner's label "VIDEO CARD (i) lo undi" (Telugu script, written as \u escapes so check:text stays clean) on "video card".
//  27.86  ONE MORE IMPORTANT THING + the guess / comment bubble; "ending lo nene chepta" -> ANSWER AT THE END chip;
//  31.54  TOP 3 COMMENTS = CREDITS IN THE NEXT VIDEO; 36.61 "Ippude ... comment cheyandi" -> COMMENT NOW button press;
//  38.21  IKA CONTINUE TO TOPIC -> (everything clears before the segment ends).
// No kumkum here (the two kumkum badges belong to p2-download-mid / p2-ending): the "2" ring is deep turmeric, the "!" badge ink.
// Times: master seconds from props/p2-captions-master.json (ctxTimes / masterWords), never typed by hand. Captions, tool badge and
// lockup are global layers in P2Master.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import "../../engine/fonts";
import { StudioCanvas, LivePointContext, type LivePoint } from "../../engine/Canvas";
import { C, F } from "../../engine/tokens";
import { clamp01, drift, easeOutExpo, lerp, springHz } from "../../engine/motion";
import { cubicBezier, elevatorDoor } from "../../utils/springs";
import { shadowCss } from "../../engine/motion/index";
import { ctxTimes, type CtxT } from "../../data/p2Preview30Times";
import { FPS, masterWords, type Segment } from "./clock";

export const TELUGU_FAMILY = "P2NotoTelugu";
loadFont({ family: TELUGU_FAMILY, url: staticFile("fonts/noto-sans-telugu-telugu-800-normal.woff2"), weight: "800" });

const TURMERIC = "#E5A500";
const TURMERIC_DEEP = "#D99B00";
const MSHEETS = ["07", "08", "09", "10", "11", "12"];
const P1SHEETS = ["01", "02", "03", "04", "05", "06"];
const P1NAMES = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE"];
const thumb = (n: string) => staticFile(`assets/calendars/thumbs/${n}.jpg`); // 720 x 960 copies (scripts note in the report)
const MS_W = 230;
const MS_H = (MS_W * 4) / 3;
const SLOT_X = [1150, 1405, 1660];
const SLOT_Y = [322, 662];
const PILE: [number, number] = [1405, 492];
// owner's label "VIDEO CARD (i) lo undi": "lo" = U+0C32 U+0C4B, "undi" = U+0C09 U+0C02 U+0C26 U+0C3F
const TE_LO_UNDI = String.fromCharCode(0x0c32, 0x0c4b, 0x20, 0x0c09, 0x0c02, 0x0c26, 0x0c3f);

const easeAway = cubicBezier(0.7, 0, 0.84, 0);

// word lookup in beat 3 (the owner's words, master seconds)
const W3 = masterWords(3);
const wAt = (word: string, from = 0) => {
  const x = W3.find((w) => w.i >= from && w.w.replace(/[.,!?]/g, "").toLowerCase() === word.toLowerCase());
  if (!x) throw new Error(`Context: word ${word} not in beat 3`);
  return x;
};
const T2 = (() => {
  const adentanedi = wAt("adentanedi");
  const correct = wAt("Correct");
  const top = wAt("top");
  const credits = wAt("credits");
  const ippude = wAt("Ippude");
  const comment2 = wAt("comment", ippude.i);
  const ika = wAt("Ika");
  const topic = wAt("topic");
  return { answerAt: adentanedi.ms, endingAt: wAt("ending").ms, correctAt: correct.ms, topAt: top.ms, creditsAt: credits.ms, ippudeAt: ippude.ms, pressAt: comment2.ms, ikaAt: ika.ms, topicEnd: topic.me };
})();

const glass: React.CSSProperties = {
  background: "linear-gradient(180deg, rgba(255,255,255,0.84) 0%, rgba(251,251,253,0.66) 100%)",
  backdropFilter: "blur(14px) saturate(1.06)",
  border: "1px solid rgba(255,255,255,0.96)",
  boxShadow: "inset 0 0 0 0.5px rgba(17,17,20,0.07), 0 1px 2px rgba(17,17,20,0.30), 0 8px 14px -2px rgba(17,17,20,0.30), 0 18px 28px -6px rgba(17,17,20,0.34), 0 30px 44px -12px rgba(17,17,20,0.22)",
  boxSizing: "border-box",
  color: C.ink,
  whiteSpace: "nowrap",
};
const ui = (size: number, weight = 700, ls = 2): React.CSSProperties => ({ fontFamily: F.uiTech, fontWeight: weight, fontSize: size, letterSpacing: ls, lineHeight: 1 });

/** slim glass callout (master frames) */
export const Callout: React.FC<{ frame: number; at: number; out?: number; x: number; y: number; h?: number; r?: number; seed: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  frame, at, out = Infinity, x, y, h = 56, r = 999, seed, style, children,
}) => {
  if (frame < at || frame > out + 14) return null;
  const s = springHz((frame - at) / 60, 2.3, 0.62);
  const e = easeAway(clamp01((frame - out) / 12));
  const t = frame / 60;
  return (
    <div style={{ position: "absolute", left: x, top: y, height: h, borderRadius: r, ...glass, display: "flex", alignItems: "center", gap: 14, padding: `0 ${h * 0.42}px`,
      opacity: clamp01((frame - at) / 8) * (1 - e), transform: `translate(${(1 - s) * -26 - 70 * e + drift(t, seed + "x", 2)}px, ${(1 - s) * 14 + drift(t, seed + "y", 2.5)}px)`, ...style }}>
      {children}
    </div>
  );
};

/** gold light sweep across a sheet */
export const Sweep: React.FC<{ t: number; at: number; w: number; h: number; dur?: number }> = ({ t, at, w, h, dur = 1.15 }) => {
  const u = clamp01((t - at) / dur);
  if (u <= 0 || u >= 1) return null;
  const x = lerp(-w * 0.9, w * 1.5, elevatorDoor(u));
  const band = "linear-gradient(105deg, rgba(255,194,71,0) 0%, rgba(255,194,71,0.85) 36%, rgba(255,250,225,1) 50%, rgba(201,138,0,0.8) 64%, rgba(255,194,71,0) 100%)";
  return <div style={{ position: "absolute", top: -40, left: x, width: w * 0.55, height: h + 80, background: band, mixBlendMode: "overlay", transform: "skewX(-16deg)" }} />;
};

const PulseRings: React.FC<{ f: number; at: number; x: number; y: number; r: number; color?: string }> = ({ f, at, x, y, r, color = TURMERIC_DEEP }) => (
  <>
    {[0, 9, 18].map((d) => {
      const u = clamp01((f - at - d) / 30);
      if (u <= 0 || u >= 1) return null;
      const R = r * (1 + 1.1 * easeOutExpo(u));
      return <div key={d} style={{ position: "absolute", left: x - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: "50%", border: `${3.5 * (1 - u) + 1}px solid ${color}`, boxSizing: "border-box" }} />;
    })}
  </>
);

/** the six real Jul-Dec sheets: pile -> 3 x 2 grid (one per month word) -> shrink for the PART 1 card -> away */
const MonthGrid: React.FC<{ frame: number; t: number; X: CtxT; land: number[] }> = ({ frame, t, X, land }) => {
  const enter = springHz(t - X.stageIn, 1.6, 0.7);
  const shrink = elevatorDoor(clamp01((t - X.p1In) / 0.6));
  const leave = easeAway(clamp01((t - (X.bubbleIn - 0.3)) / 0.4));
  if (leave >= 1) return null;
  const sc = lerp(1, 0.8, shrink);
  const gx = 70 * shrink + 760 * leave + (1 - enter) * 320;
  const FL = 18;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: clamp01((t - X.stageIn) / 0.12) * (1 - clamp01((leave - 0.5) / 0.5)),
      transformOrigin: `${PILE[0]}px ${PILE[1]}px`, transform: `translate(${gx}px, ${drift(t, "mg-y", 3)}px) scale(${sc})` }}>
      {[5, 4, 3, 2, 1, 0].map((i) => {
        const u = elevatorDoor(clamp01((frame - (land[i] - FL)) / FL));
        const x = lerp(PILE[0] + i * 5, SLOT_X[i % 3], u);
        const y = lerp(PILE[1] - i * 4, SLOT_Y[Math.floor(i / 3)], u) - 36 * Math.sin(Math.PI * u);
        const rot = lerp((i - 2.5) * 1.6, 0, u) + 2.2 * Math.sin(Math.PI * u) * (i % 2 ? 1 : -1);
        const lift = Math.sin(Math.PI * u);
        return (
          <div key={i} style={{ position: "absolute", left: x - MS_W / 2, top: y - MS_H / 2, width: MS_W, height: MS_H, transform: `rotate(${rot}deg)`, zIndex: u > 0.5 ? 10 + i : 6 - i }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 8, boxShadow: shadowCss(lift, 0.8) }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: 8, overflow: "hidden", background: "#FFF" }}>
              <Img src={thumb(MSHEETS[i])} style={{ width: MS_W, height: MS_H, display: "block" }} />
              <Sweep t={t} at={X.sixAt + 0.15 + i * 0.07} w={MS_W} h={MS_H} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** YouTube-style info card badge: a white disc with an italic "i", glowing (white halo + deep-turmeric ring) */
const InfoBadge: React.FC<{ size: number; glow: number; pulse?: number }> = ({ size, glow, pulse = 0 }) => (
  <div style={{ position: "relative", width: size, height: size, flex: "none", transform: `scale(${1 + 0.16 * pulse})` }}>
    <div style={{ position: "absolute", inset: -size * 0.5, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,214,120,${0.75 * glow}) 0%, rgba(255,194,71,${0.32 * glow}) 38%, rgba(255,194,71,0) 70%)` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#FFFFFF", border: `${Math.max(2, size * 0.07)}px solid ${TURMERIC_DEEP}`, boxSizing: "border-box",
      boxShadow: `0 2px 6px rgba(17,17,20,0.35), 0 0 ${18 * glow}px ${6 * glow}px rgba(255,255,255,0.9)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: F.story, fontWeight: 900, fontStyle: "italic", fontSize: size * 0.62, color: C.ink, lineHeight: 1, marginTop: -size * 0.03 }}>i</span>
    </div>
  </div>
);

/** PART 1 card: a live mini video preview cycling the real Jan-Jun 2027 sheets (no black placeholder box) */
const Part1Card: React.FC<{ frame: number; t: number; X: CtxT }> = ({ frame, t, X }) => {
  const s0 = springHz(t - X.p1In, 1.9, 0.66);
  const leave = easeAway(clamp01((t - (X.bubbleIn - 0.3)) / 0.4));
  if (t < X.p1In || leave >= 1) return null;
  const CW = 700;
  const VW = CW - 48;
  const TH = 340;
  const cardF = Math.round(X.cardAt * FPS);
  const lt = t - X.p1In; // seconds of "playback"
  const PER = 0.5; // one month every 0.5 s, looping
  const pos = lt / PER;
  const idx = Math.floor(pos) % 6;
  const nxt = (idx + 1) % 6;
  const mix = clamp01((pos - Math.floor(pos) - 0.72) / 0.28); // cross-dissolve in the last 28 % of each slot
  // sheet shown as a 3:4 page centred in the 16:9 frame, slow push-in per month
  const SH = TH * 1.28;
  const SW = (SH * 3) / 4;
  const page = (n: string, k: number, op: number, z: number) => (
    <div key={n + k} style={{ position: "absolute", left: VW / 2 - (SW * z) / 2 + 120, top: 14 - (SH * z - SH) * 0.15, width: SW * z, height: SH * z, opacity: op, borderRadius: 6, overflow: "hidden",
      boxShadow: "0 8px 18px rgba(17,17,20,0.30)" }}>
      <Img src={thumb(n)} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
  const zA = 1 + 0.05 * (pos - Math.floor(pos));
  const prog = clamp01(lt / 3.2);
  const label = springHz(t - X.cardAt, 2.2, 0.6);
  const glow = 0.55 + 0.45 * Math.sin(t * 5.2) ** 2;
  const pulse = Math.sin(Math.PI * clamp01((frame - cardF) / 16));
  return (
    <div style={{ position: "absolute", left: 120 + (1 - s0) * -90 - 820 * leave, top: 150 + drift(t, "p1y", 2.5), width: CW, opacity: clamp01((t - X.p1In) / 0.12) }}>
      <div style={{ position: "relative", width: CW, borderRadius: 26, background: "#FFFFFF", padding: 24, boxSizing: "border-box",
        boxShadow: "0 1px 2px rgba(17,17,20,0.16), 0 10px 18px -4px rgba(17,17,20,0.20), 0 26px 44px -10px rgba(17,17,20,0.22), 0 52px 80px -24px rgba(17,17,20,0.14)" }}>
        {/* the mini video: a light studio frame, the real sheets playing in it */}
        <div style={{ position: "relative", width: VW, height: TH, borderRadius: 18, overflow: "hidden",
          background: "radial-gradient(ellipse at 62% 40%, #FFFFFF 0%, #ECECF0 60%, #DCDCE2 100%)", boxShadow: "inset 0 0 0 1px rgba(17,17,20,0.10)" }}>
          {page(P1SHEETS[idx], 0, 1, zA)}
          {mix > 0 ? page(P1SHEETS[nxt], 1, mix, 1) : null}
          {/* left: PART 1 title + month chip */}
          <div style={{ position: "absolute", left: 24, top: 26, fontFamily: F.display, fontSize: 64, lineHeight: 1, color: C.ink, letterSpacing: 1 }}>PART 1</div>
          <div style={{ position: "absolute", left: 26, top: 104, ...ui(20, 700, 3), color: "#3A3A40" }}>JAN – JUN 2027</div>
          <div style={{ position: "absolute", left: 24, top: 150, padding: "8px 14px", borderRadius: 999, background: C.ink, color: "#FFFFFF", ...ui(20, 700, 2.5) }}>
            {P1NAMES[mix > 0.5 ? nxt : idx]}
          </div>
          {/* progress track + play glyph */}
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, height: 6, borderRadius: 3, background: "rgba(17,17,20,0.16)" }}>
            <div style={{ width: `${8 + 92 * prog}%`, height: "100%", borderRadius: 3, background: C.ink }} />
            <div style={{ position: "absolute", left: `calc(${8 + 92 * prog}% - 8px)`, top: -5, width: 16, height: 16, borderRadius: 8, background: C.ink }} />
          </div>
          <div style={{ position: "absolute", left: 24, bottom: 44, width: 50, height: 50, borderRadius: 25, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={20} height={20} viewBox="0 0 100 100"><path d="M30 16 L86 50 L30 84 Z" fill="#FFFFFF" /></svg>
          </div>
        </div>
        {/* glowing Info Card (i) badge, top-right of the frame */}
        <div style={{ position: "absolute", left: CW - 24 - 30 - 34, top: 24 + 14 }}>
          <InfoBadge size={60} glow={glow * clamp01((t - X.p1In) / 0.4)} pulse={pulse} />
          <PulseRings f={frame} at={cardF} x={30} y={30} r={30} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 20 }}>
          <span style={ui(28, 700, 2.5)}>PART 1 · JANUARY – JUNE 2027</span>
        </div>
        {/* the owner's label, on "video card" */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16, height: 62, opacity: clamp01((t - X.cardAt) / 0.1),
          transform: `translateY(${(1 - label) * 16}px)` }}>
          <span style={{ ...ui(34, 700, 2.5), color: C.ink }}>VIDEO CARD</span>
          <InfoBadge size={46} glow={glow} />
          <span style={{ fontFamily: TELUGU_FAMILY, fontWeight: 800, fontSize: 38, color: C.ink, lineHeight: 1.3 }}>{TE_LO_UNDI}</span>
        </div>
      </div>
    </div>
  );
};

/** the guess / comment bubble, then the COMMENT NOW press */
const CommentBubble: React.FC<{ frame: number; t: number; X: CtxT; clearAt: number }> = ({ frame, t, X, clearAt }) => {
  if (t < X.bubbleIn) return null;
  const s0 = springHz(t - X.bubbleIn, 2.0, 0.6);
  const clr = elevatorDoor(clamp01((t - clearAt) / 0.35));
  if (clr >= 1) return null;
  const bx = 980;
  const by = 200;
  const BW = 720;
  const BH = 380;
  const bang = springHz(t - X.importantAt, 2.6, 0.45);
  // skeleton lines turn into three ranked comments on "Correct ga guess ..."
  const rows = clamp01((t - T2.correctAt) / 0.3);
  const typed = clamp01((t - T2.ippudeAt) / 0.9);
  const press = t >= T2.pressAt ? Math.sin(Math.PI * clamp01((t - T2.pressAt) / 0.22)) : 0;
  const sent = t >= T2.pressAt + 0.22;
  const answer = springHz(t - T2.endingAt, 2.4, 0.6);
  return (
    <div style={{ position: "absolute", left: bx, top: by + drift(t, "cb", 6), width: BW, height: BH, opacity: clamp01((t - X.bubbleIn) / 0.1) * (1 - clr),
      transformOrigin: "10% 100%", transform: `translateX(${clr * 300}px) rotate(${1.1 * Math.sin(t * 1.15)}deg) scale(${lerp(0.6, 1, s0)})` }}>
      <svg width={BW + 40} height={BH + 90} style={{ position: "absolute", left: -20, top: -20, overflow: "visible", filter: "drop-shadow(0 18px 26px rgba(17,17,20,0.20)) drop-shadow(0 2px 3px rgba(17,17,20,0.16))" }}>
        <path d={`M ${20 + 36} 20 H ${20 + BW - 36} Q ${20 + BW} 20 ${20 + BW} 56 V ${20 + BH - 36} Q ${20 + BW} ${20 + BH} ${20 + BW - 36} ${20 + BH} H 170 L 92 ${20 + BH + 70} L 110 ${20 + BH} H 56 Q 20 ${20 + BH} 20 ${20 + BH - 36} V 56 Q 20 20 56 20 Z`} fill="#FFFFFF" />
      </svg>
      <div style={{ position: "absolute", left: 44, top: 34, fontFamily: F.display, fontSize: 170, lineHeight: 1, color: C.ink }}>?</div>
      <div style={{ position: "absolute", left: 160, top: 40, ...ui(26, 700, 3), color: C.ink }}>GUESS IT · COMMENT IT</div>
      {/* skeleton lines -> ranked comment rows */}
      {[0, 1, 2].map((i) => {
        const u = elevatorDoor(clamp01((t - X.bubbleIn - 0.12 - i * 0.1) / 0.3));
        const r = elevatorDoor(clamp01((rows * 1.6 - i * 0.3)));
        const y = 92 + i * 62;
        return (
          <div key={i} style={{ position: "absolute", left: 160, top: y, height: 48, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44 * r, height: 44, borderRadius: 22, overflow: "hidden", background: i === 0 ? TURMERIC : "#E2E2E8", border: r > 0 ? `2px solid ${C.ink}` : undefined, boxSizing: "border-box",
              display: "flex", alignItems: "center", justifyContent: "center", ...ui(22, 700, 0), color: C.ink, flex: "none" }}>{r > 0.6 ? i + 1 : ""}</div>
            <div style={{ height: 18, borderRadius: 9, width: [380, 330, 260][i] * u - 40 * r, background: i === 0 ? C.ink : "#C9C9CF" }} />
          </div>
        );
      })}
      {/* the comment field: typing dots on "Ippude", the button press on "comment" */}
      {t >= T2.ippudeAt - 0.05 ? (
        <div style={{ position: "absolute", left: 160, top: 292, width: 520, height: 58, borderRadius: 29, background: "#F2F2F5", border: "1.5px solid rgba(17,17,20,0.18)", boxSizing: "border-box",
          display: "flex", alignItems: "center", padding: "0 8px 0 22px", gap: 10, opacity: clamp01((t - T2.ippudeAt + 0.05) / 0.12) }}>
          <span style={{ ...ui(22, 500, 1), color: "#3A3A40", flex: 1 }}>{sent ? "YOUR GUESS ✓ SENT" : "Your guess" + ".".repeat(Math.floor(typed * 3) + (typed > 0 ? 1 : 0))}</span>
          <div style={{ height: 44, padding: "0 20px", borderRadius: 22, background: sent ? TURMERIC : C.ink, color: sent ? C.ink : "#FFFFFF", display: "flex", alignItems: "center",
            ...ui(20, 700, 2), border: sent ? `2px solid ${C.ink}` : undefined, boxSizing: "border-box", transform: `scale(${1 - 0.12 * press})` }}>COMMENT</div>
        </div>
      ) : null}
      {t >= X.importantAt ? (
        <div style={{ position: "absolute", left: BW - 52, top: -30, width: 84, height: 84, borderRadius: 42, background: C.ink, transform: `scale(${bang})`,
          boxShadow: "0 3px 6px rgba(17,17,20,0.25), 0 10px 18px -6px rgba(17,17,20,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: F.display, fontSize: 58, lineHeight: 1, color: "#FFFFFF" }}>!</span>
        </div>
      ) : null}
      {/* "ending lo nene chepta": the answer comes at the end */}
      {t >= T2.endingAt ? (
        <div style={{ position: "absolute", left: BW - 330, top: BH - 22, height: 46, padding: "0 18px", borderRadius: 23, ...glass, display: "flex", alignItems: "center", gap: 10,
          transform: `scale(${answer})`, transformOrigin: "100% 50%" }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: TURMERIC_DEEP }} />
          <span style={ui(20, 700, 2.5)}>ANSWER AT THE END</span>
        </div>
      ) : null}
    </div>
  );
};

/** TOP 3 COMMENTS = CREDITS IN THE NEXT VIDEO (left column, clear of the caption plate) */
const TopThree: React.FC<{ frame: number; t: number; clearAt: number }> = ({ frame, t, clearAt }) => {
  if (t < T2.topAt - 0.05) return null;
  const s = springHz(t - T2.topAt + 0.05, 2.0, 0.62);
  const cr = springHz(t - T2.creditsAt, 2.2, 0.6);
  const out = easeAway(clamp01((t - clearAt) / 0.3));
  if (out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 130, top: 392 + drift(t, "t3", 2), width: 780, opacity: clamp01((t - T2.topAt + 0.05) / 0.1) * (1 - out),
      transform: `translate(${(1 - s) * -40 - 120 * out}px, 0)` }}>
      <div style={{ ...glass, borderRadius: 30, padding: "24px 30px 26px", display: "flex", flexDirection: "column", gap: 16, whiteSpace: "normal" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ background: TURMERIC, border: `2px solid ${C.ink}`, borderRadius: 16, padding: "6px 18px 2px", fontFamily: F.display, fontSize: 64, lineHeight: 1.05, color: C.ink, letterSpacing: 1 }}>TOP 3 COMMENTS</span>
          <span style={{ fontFamily: F.display, fontSize: 64, lineHeight: 1, color: C.ink }}>=</span>
        </div>
        <div style={{ fontFamily: F.display, fontSize: 52, lineHeight: 1.05, color: C.ink, letterSpacing: 1, opacity: clamp01((t - T2.creditsAt) / 0.1), transform: `translateY(${(1 - cr) * 14}px)` }}>
          CREDITS IN THE NEXT VIDEO
        </div>
      </div>
      <PulseRings f={frame} at={Math.round(T2.creditsAt * FPS)} x={720} y={60} r={26} />
    </div>
  );
};

/** IKA CONTINUE TO TOPIC -> (a slim callout with a drawn arrow, centre-left) */
const Continue: React.FC<{ frame: number; t: number; segEnd: number }> = ({ frame, t, segEnd }) => {
  if (t < T2.ikaAt) return null;
  const s = springHz(t - T2.ikaAt, 2.3, 0.62);
  const arrow = elevatorDoor(clamp01((t - T2.ikaAt - 0.25) / 0.45));
  const out = easeAway(clamp01((t - (segEnd - 0.22)) / 0.2));
  return (
    <div style={{ position: "absolute", left: 560, top: 380, height: 120, borderRadius: 60, ...glass, display: "flex", alignItems: "center", gap: 26, padding: "0 46px",
      opacity: clamp01((t - T2.ikaAt) / 0.08) * (1 - out), transform: `translateX(${(1 - s) * -40 + 260 * out}px) scale(${lerp(0.9, 1, s)})` }}>
      <span style={{ fontFamily: F.display, fontSize: 76, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>IKA CONTINUE TO TOPIC</span>
      <svg width={120} height={60} viewBox="0 0 120 60" style={{ overflow: "visible" }}>
        <path d="M 6 30 H 104" stroke={C.ink} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arrow} fill="none" />
        {arrow > 0.8 ? <path d="M 82 8 L 108 30 L 82 52" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
      </svg>
    </div>
  );
};

export const Context: React.FC<{ seg: Segment }> = ({ seg }) => {
  const local = useCurrentFrame();
  const frame = seg.start_f + local; // master frame
  const t = frame / FPS; // master seconds
  const X = ctxTimes();
  const f = (sec: number) => Math.round(sec * FPS);
  const segEnd = seg.end_f / FPS;
  const clearAt = T2.ikaAt - 0.12; // bubble + TOP 3 card leave on "Ika"
  const titleOut = f(X.p1In) - 4;
  const two = elevatorDoor(clamp01((t - X.partAt) / 0.3));
  const focus = [{ x: 1365, y: 484, r: 820, strength: 1 }, { x: 480, y: 420, r: 560, strength: 0.7 }];
  const live: LivePoint = { x: 900, y: lerp(660, 250, elevatorDoor(clamp01((t - X.p1In) / 0.6))), k: 0.9, hue: 0.5 + 0.5 * Math.sin(t * 0.4) };
  const wowF = f(X.partAt) - seg.start_f + Math.round(0.45 * FPS); // after "rendo bhagam." (segment frames)
  return (
    <LivePointContext.Provider value={live}>
      <AbsoluteFill style={{ background: C.canvas }}>
        <StudioCanvas t={t} focus={focus} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
        {/* v3 (owner, 11 Dec 2026: never stiff): a slow camera push of the whole stage over the segment (the grid canvas stays put) */}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.035 * clamp01(local / Math.max(1, seg.frames))})`, transformOrigin: "62% 46%" }}>
        <MonthGrid frame={frame} t={t} X={X} land={X.monthLand} />

        <Callout frame={frame} at={f(X.titleIn)} out={titleOut} x={130} y={210} h={150} r={36} seed="p2t" style={{ gap: 26 }}>
          <span style={{ fontFamily: F.display, fontSize: 112, lineHeight: 1, letterSpacing: 2, color: C.ink, display: "flex", gap: 36 }}>
            <span>PART</span>
            <span style={{ position: "relative" }}>
              2
              {two > 0 ? (
                <svg width={120} height={140} viewBox="0 0 120 140" style={{ position: "absolute", left: -26, top: -16, overflow: "visible" }}>
                  <ellipse cx={58} cy={70} rx={50} ry={64} fill="none" stroke={TURMERIC_DEEP} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - two} transform="rotate(-8 58 70)" />
                </svg>
              ) : null}
            </span>
          </span>
          <span style={{ width: 1, height: 70, background: "rgba(17,17,20,0.18)" }} />
          <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <span style={ui(26, 700, 3)}>JULY – DECEMBER</span>
            <span style={ui(26, 500, 3)}>2027 · TELUGU CALENDAR</span>
          </span>
        </Callout>
        <Callout frame={frame} at={f(X.sixAt)} out={titleOut + 3} x={130} y={392} h={96} r={28} seed="six" style={{ gap: 20 }}>
          <span style={{ fontFamily: F.display, fontSize: 76, lineHeight: 1, color: C.ink, width: 46, textAlign: "center" }}>6</span>
          <span style={ui(26, 700, 3)}>MONTHS · JUL → DEC</span>
        </Callout>

        <Part1Card frame={frame} t={t} X={X} />

        <Callout frame={frame} at={f(X.bubbleIn)} out={f(T2.topAt) - 16} x={130} y={300} h={64} seed="omt">
          <span style={{ width: 14, height: 14, borderRadius: 7, background: C.ink }} />
          <span style={ui(25, 700, 3)}>ONE MORE IMPORTANT THING</span>
        </Callout>
        <CommentBubble frame={frame} t={t} X={X} clearAt={clearAt} />
        <TopThree frame={frame} t={t} clearAt={clearAt} />
        <Continue frame={frame} t={t} segEnd={segEnd} />
        </div>

        {/* WOW! on the PART 2 reveal: left column, between the title and the caption plate */}
      </AbsoluteFill>
    </LivePointContext.Provider>
  );
};

/** cue list helper for scripts (segment-relative seconds) */
export const CONTEXT_TIMES = () => ({ X: ctxTimes(), T2 });
