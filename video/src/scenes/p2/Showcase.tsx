// Part 2 master, segment p2-showcase (beat 4, master 39.59-61.03 s). Agent B, 10 Dec 2026.
//  "Idi oka Universal Calendar ... Sarvatrika Calendar format": the six real Jul-Dec sheets fly in as a 3D stack and fan out.
//  "Aaru nelala panchangam, tithi, nakshatralatho": the stack riffles (card shuffle, one paper flip per sheet) + three chips.
//  "100% print ready": deep-turmeric highlight pill.  "gold emboss frames": the July sheet comes forward in a metallic gold frame
//  with a light sweep.  "high contrast ... sharp ga design chesamu." -> WHAT A DESIGN! sticker.
//  "Okka custom layer": the sheet becomes the universal sheet with its shop strip outlined; "shopulu / Hindu devalayalu /
//  Kraisthava sanghalu / Islamic Muslim samsthalu": four real sheets deal out, each with a SAMPLE name printed in the strip.
// Calendar detail stays in the right half (x >= 1000); the left column holds only callouts above the caption plate (y < 720).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { StudioCanvas } from "../../engine/Canvas";
import { C, F } from "../../engine/tokens";
import { clamp01, lerp, springHz } from "../../engine/motion";
import { cubicBezier, elevatorDoor } from "../../utils/springs";
import { shadowCss } from "../../engine/motion/index";
import { ReactionCard } from "./Reactions";
import { Callout, Sweep } from "./Context";
import { FPS, masterWords, type Segment } from "./clock";

const TURMERIC = "#E5A500";
const TURMERIC_DEEP = "#D99B00";
const thumb = (n: string) => staticFile(`assets/calendars/thumbs/${n}.jpg`);
const easeAway = cubicBezier(0.7, 0, 0.84, 0);
const ui = (size: number, weight = 700, ls = 2): React.CSSProperties => ({ fontFamily: F.uiTech, fontWeight: weight, fontSize: size, letterSpacing: ls, lineHeight: 1 });

const W4 = masterWords(4);
const at4 = (word: string, from = 0) => {
  const x = W4.find((w) => w.i >= from && w.w.replace(/[.,!?%]/g, "").toLowerCase() === word.toLowerCase().replace(/%/g, ""));
  if (!x) throw new Error(`Showcase: word ${word} not in beat 4`);
  return x;
};
export const SHOW_T = (() => {
  const universal = at4("Universal").ms;
  const sarva = at4("Sarvatrika").ms;
  const aaru = at4("Aaru").ms;
  const panch = at4("panchangam").ms;
  const tithi = at4("tithi").ms;
  const naksh = at4("nakshatralatho").ms;
  const hundred = at4("100").ms;
  const gold = at4("gold").ms;
  const high = at4("high").ms;
  const chesamu = at4("chesamu").me;
  const chesamuIn = at4("chesamu").ms;
  const okka = at4("Okka").ms;
  const shop = at4("shopulu").ms;
  const hindu = at4("Hindu").ms;
  const krai = at4("Kraisthava").ms;
  const islamic = at4("Islamic").ms;
  const evaraina = at4("evaraina").ms;
  const riffle0 = aaru + 0.05;
  return { universal, sarva, aaru, panch, tithi, naksh, hundred, gold, high, chesamu, chesamuIn, okka, shop, hindu, krai, islamic, evaraina, riffle0, step: 0.4 };
})();

// --------------------------------------------------------------------------------------------- printed sample strip
export type Community = { key: string; base: string; label: string; name: string; tag: string };
export const COMMUNITIES: Community[] = [
  { key: "shop", base: "07", label: "SHOP", name: "SRI LAKSHMI DIGITAL STUDIO", tag: "SAMPLE SHOP NAME" },
  { key: "temple", base: "10", label: "TEMPLE", name: "SRI VENKATESWARA SWAMY TEMPLE", tag: "SAMPLE TEMPLE NAME" },
  { key: "church", base: "12", label: "CHURCH", name: "ST. JOHN'S CHURCH", tag: "SAMPLE CHURCH NAME" },
  { key: "islamic", base: "08", label: "MOSQUE", name: "MASJID-E-NOOR", tag: "SAMPLE MASJID NAME" },
];

/** a real sheet (720 x 960 copy) at width w; optional printed strip name (covers the template line), gold frame, sweep */
export const RealSheet: React.FC<{ n: string; w: number; t: number; print?: Community; printU?: number; frame?: number; sweepAt?: number; stripRing?: number; lift?: number }> = ({
  n, w, t, print, printU = 1, frame = 0, sweepAt, stripRing = 0, lift = 0.6,
}) => {
  const h = (w * 4) / 3;
  const fr = frame;
  const inner = (
    <div style={{ position: "relative", width: w, height: h, borderRadius: Math.max(4, w * 0.012), overflow: "hidden", background: "#FFF" }}>
      <Img src={thumb(n)} style={{ width: w, height: h, display: "block" }} />
      {print && printU > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: printU }}>
          <div style={{ position: "absolute", left: 0.17 * w, top: 0.898 * h, width: 0.66 * w, height: 0.05 * h, background: "#FFFDF1", boxShadow: "0 0 3px 2px #FFFDF1", borderRadius: 2 }} />
          <div style={{ position: "absolute", left: 0, width: w, top: 0.9 * h, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.story, fontWeight: 900, fontSize: Math.min(0.036 * w, (0.62 * w) / (print.name.length * 0.62)), lineHeight: 1.25, color: "#8A1C2A" }}>{print.name}</div>
          <div style={{ position: "absolute", left: 0, width: w, top: 0.932 * h, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.uiTech, fontWeight: 700, fontSize: 0.016 * w, letterSpacing: 0.12 * (0.016 * w), color: "#8C6A1C" }}>{print.tag}</div>
        </div>
      ) : null}
      {sweepAt !== undefined ? <Sweep t={t} at={sweepAt} w={w} h={h} /> : null}
      {stripRing > 0 ? (
        <div style={{ position: "absolute", left: 0.03 * w, top: 0.885 * h, width: 0.94 * w, height: 0.072 * h, borderRadius: 8, border: `${Math.max(2, w * 0.007)}px dashed ${TURMERIC_DEEP}`,
          background: `rgba(229,165,0,${0.14 * stripRing})`, opacity: stripRing, boxSizing: "border-box" }} />
      ) : null}
    </div>
  );
  void fr;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: Math.max(4, w * 0.012), boxShadow: shadowCss(lift, 1) }} />
      {inner}
    </div>
  );
};

/** metallic gold emboss frame around a sheet (bevel + inner rim), with its own travelling highlight */
export const GoldFrame: React.FC<{ w: number; h: number; t: number; u: number; pad?: number; children: React.ReactNode }> = ({ w, h, t, u, pad = 6, children }) => {
  const hx = ((t * 0.45) % 1) * 140 - 20;
  return (
    <div style={{ position: "relative", width: w + 2 * pad * u, height: h + 2 * pad * u, borderRadius: 14, padding: pad * u, boxSizing: "border-box",
      background: `linear-gradient(135deg, #7A5A12 0%, #E9C766 ${hx - 18}%, #FFF4CC ${hx}%, #C9962E ${hx + 16}%, #8E6716 ${hx + 40}%, #F2D47E 100%)`,
      boxShadow: `inset 0 1px 1px rgba(255,248,220,${0.8 * u}), inset 0 -1px 2px rgba(70,46,0,${0.35 * u}), 0 2px 4px rgba(17,17,20,0.14), 18px 30px 38px -10px rgba(17,17,20,0.22), 0 60px 90px -30px rgba(17,17,20,0.16)` }}>
      <div style={{ position: "relative", borderRadius: 3, boxShadow: `0 0 0 ${1.5 * u}px #FFF1C2` }}>{children}</div>
    </div>
  );
};

// --------------------------------------------------------------------------------------------- the 3D stack
const MONTHS = ["07", "08", "09", "10", "11", "12"];
const FAN_W = 330;
const FAN_H = (FAN_W * 4) / 3;
const CX = 1360;
const CY = 520;
const io = (x: number) => elevatorDoor(clamp01(x));

const Stack: React.FC<{ t: number }> = ({ t }) => {
  const S = SHOW_T;
  const enter = springHz(t - (S.universal - 0.4), 1.5, 0.72);
  const fan = io((t - S.universal) / 0.9) * (1 - io((t - (S.aaru - 0.5)) / 0.5));
  // riffle: step k flips sheet k from the front to the back (6 steps: back to the original order)
  const stepU = (k: number) => io((t - S.riffle0 - k * S.step) / S.step);
  let c = 0;
  for (let k = 0; k < 6; k++) c += stepU(k);
  // hero: the front sheet comes forward in the gold frame; the rest leave back-right
  const hero = io((t - (S.gold - 0.35)) / 0.6);
  if (hero >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1800, perspectiveOrigin: `${CX}px ${CY}px` }}>
      {MONTHS.map((n, i) => {
        const u = stepU(i);
        const flipping = u > 0 && u < 1;
        let d: number;
        if (flipping) d = lerp(0, 5, u);
        else d = ((i - c) % 6 + 6) % 6;
        const arc = flipping ? Math.sin(Math.PI * u) : 0;
        const k = d - 2.5;
        const x = CX - 90 + d * 30 + k * 78 * fan + (1 - enter) * 700 + hero * (380 + d * 40);
        const y = CY - d * 20 - 280 * arc + Math.abs(k) * 10 * fan;
        const rz = k * 2 + k * 7 * fan + (flipping ? -12 * arc : 0);
        const rx = flipping ? 38 * arc : 0;
        const s = 1 - d * 0.035;
        const z = flipping ? (u < 0.5 ? 400 : 1) : 300 - Math.round(d * 40);
        const front = i === 0 && !flipping && d < 0.5;
        return (
          <div key={n} style={{ position: "absolute", left: x - FAN_W / 2, top: y - FAN_H / 2, width: FAN_W, height: FAN_H, zIndex: z,
            opacity: clamp01((t - (S.universal - 0.4)) / 0.15) * (front ? (hero > 0 ? 0 : 1) : 1 - hero),
            transform: `rotateY(-16deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`, transformOrigin: "50% 80%" }}>
            <RealSheet n={n} w={FAN_W} t={t} lift={0.4 + 0.6 * arc} sweepAt={S.hundred + 0.1 + i * 0.08} />
          </div>
        );
      })}
    </div>
  );
};

const HERO_W = 520;
const HERO_H = (HERO_W * 4) / 3;
const HX = 1390;
const HY = 520;

/** the hero sheet (gold frame) -> universal sheet -> four community variants */
const HeroAndVariants: React.FC<{ t: number; endS: number }> = ({ t, endS }) => {
  const S = SHOW_T;
  const h0 = io((t - (S.gold - 0.35)) / 0.6);
  if (h0 <= 0) return null;
  const frameU = io((t - S.gold) / 0.5);
  const toUni = io((t - S.okka) / 0.6);
  const ring = io((t - (S.okka + 0.6)) / 0.35);
  const deals = [S.shop, S.hindu, S.krai, S.islamic];
  const dealU = deals.map((a) => io((t - a) / 0.55));
  const allOut = easeAway(clamp01((t - (endS - 0.2)) / 0.2));
  // hero pose: from the stack's front position to centre-right, then smaller as the "universal" sheet
  const sx = lerp(CX - 90, HX, h0);
  const sy = lerp(CY, HY, h0);
  const ws = lerp(FAN_W, HERO_W, h0) * lerp(1, 0.62, toUni);
  const heroGone = dealU[3];
  const tiltY = lerp(-16, 0, h0) + 6 * Math.sin(t * 0.7) * (1 - toUni);
  const SLOTS: Array<[number, number]> = [[1180, 335], [1560, 335], [1180, 755], [1560, 755]];
  const VW = 290;
  const VH = (VW * 4) / 3;
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1800, perspectiveOrigin: `${HX}px ${HY}px`, opacity: 1 - allOut, transform: `translateX(${allOut * 200}px)` }}>
      {/* the four community variants (deal out of the universal sheet) */}
      {COMMUNITIES.map((cm, i) => {
        const u = dealU[i];
        if (u <= 0) return null;
        const [tx, ty] = SLOTS[i];
        const x = lerp(HX, tx, u);
        const y = lerp(HY, ty, u) - 60 * Math.sin(Math.PI * u);
        const w = lerp(ws, VW, u);
        const chip = springHz(t - deals[i] - 0.35, 2.4, 0.6);
        return (
          <div key={cm.key} style={{ position: "absolute", left: x - w / 2, top: y - (w * 4) / 3 / 2, zIndex: 20 + i,
            transform: `rotateY(${-10 * (1 - u)}deg) rotateZ(${lerp(-6 + i * 3, (i % 2 ? 1.2 : -1.2), u)}deg)` }}>
            <RealSheet n={cm.base} w={w} t={t} print={cm} printU={io((t - deals[i] - 0.25) / 0.3)} lift={0.5 + 0.5 * Math.sin(Math.PI * u)} sweepAt={deals[i] + 0.3} />
            {t > deals[i] + 0.3 ? (
              <div style={{ position: "absolute", left: w / 2, top: -22, transform: `translateX(-50%) scale(${chip})`, height: 44, padding: "0 18px", borderRadius: 22,
                background: C.ink, color: "#FFFFFF", display: "flex", alignItems: "center", ...ui(22, 700, 3), whiteSpace: "nowrap", boxShadow: "0 6px 14px rgba(17,17,20,0.3)" }}>{cm.label}</div>
            ) : null}
          </div>
        );
      })}
      {heroGone < 1 ? (
        <div style={{ position: "absolute", left: sx, top: sy, zIndex: 10, opacity: 1 - heroGone,
          transform: `translate(-50%, -50%) rotateY(${tiltY}deg) scale(${1 - 0.1 * heroGone})` }}>
          <GoldFrame w={ws} h={(ws * 4) / 3} t={t} u={frameU * (1 - toUni * 0.4)} pad={7}>
            <RealSheet n="07" w={ws} t={t} sweepAt={S.gold + 0.2} stripRing={ring} lift={0.9} />
            {/* second sweep on "high contrast" */}
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 4 }}><Sweep t={t} at={S.high + 0.1} w={ws} h={(ws * 4) / 3} dur={1.0} /></div>
          </GoldFrame>
        </div>
      ) : null}
    </div>
  );
};

export const Showcase: React.FC<{ seg: Segment }> = ({ seg }) => {
  const local = useCurrentFrame();
  const frame = seg.start_f + local;
  const t = frame / FPS;
  const S = SHOW_T;
  const f = (s: number) => Math.round(s * FPS);
  const segEnd = seg.end_f / FPS;
  const focus = [{ x: 1380, y: 520, r: 820, strength: 1 }, { x: 460, y: 420, r: 560, strength: 0.7 }];
  const pill = springHz(t - S.hundred, 2.3, 0.55);
  const pillOut = easeAway(clamp01((t - (S.gold - 0.2)) / 0.3));
  // v3: WHAT A DESIGN! crash-zooms in on the word start ("sharp ga design chesamu", master ~51.46 s)
  const memeF = f(S.chesamuIn) - seg.start_f;
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={t} focus={focus} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
      <Stack t={t} />
      <HeroAndVariants t={t} endS={segEnd} />

      {/* left column callouts (above the caption plate) */}
      <Callout frame={frame} at={f(S.universal - 0.05)} out={f(S.aaru) - 14} x={130} y={200} h={140} r={34} seed="uni" style={{ flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: 12 }}>
        <span style={{ fontFamily: F.display, fontSize: 84, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>UNIVERSAL CALENDAR</span>
        {t >= S.sarva ? <span style={ui(24, 700, 3)}>ONE FORMAT · FOR EVERYONE</span> : null}
      </Callout>
      {[
        { at: S.panch, text: "PANCHANGAM", y: 220 },
        { at: S.tithi, text: "TITHI · RAHU KALAM", y: 296 },
        { at: S.naksh, text: "NAKSHATRAM", y: 372 },
      ].map((c, i) => (
        <Callout key={c.text} frame={frame} at={f(c.at)} out={f(S.gold) - 18 + i * 3} x={130} y={c.y} h={60} seed={"ch" + i}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: TURMERIC_DEEP }} />
          <span style={ui(26, 700, 3)}>{c.text}</span>
        </Callout>
      ))}
      {t >= S.hundred && pillOut < 1 ? (
        <div style={{ position: "absolute", left: 130, top: 470, opacity: 1 - pillOut, transform: `translateX(${-60 * pillOut}px) scale(${lerp(0.7, 1, pill)})`, transformOrigin: "0 50%",
          background: TURMERIC, border: `3px solid ${C.ink}`, borderRadius: 22, padding: "12px 30px 6px", boxShadow: `0 5px 0 ${C.ink}, 0 18px 30px rgba(17,17,20,0.22)` }}>
          <span style={{ fontFamily: F.display, fontSize: 92, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>100% PRINT READY</span>
        </div>
      ) : null}
      <Callout frame={frame} at={f(S.gold)} out={f(S.okka) - 14} x={130} y={230} h={120} r={30} seed="gold" style={{ gap: 20 }}>
        <span style={{ width: 54, height: 54, borderRadius: 12, background: "linear-gradient(135deg,#7A5A12,#F2D47E 45%,#FFF4CC 55%,#B8892A)", boxShadow: "inset 0 2px 1px #FFF8DC, inset 0 -2px 3px rgba(70,46,0,0.5)" }} />
        <span style={{ fontFamily: F.display, fontSize: 76, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>GOLD EMBOSS FRAMES</span>
      </Callout>
      <Callout frame={frame} at={f(S.high)} out={f(S.okka) - 10} x={130} y={380} h={72} seed="hc">
        <span style={{ width: 28, height: 28, borderRadius: 14, background: "linear-gradient(90deg, #111114 50%, #FFFFFF 50%)", border: `2px solid ${C.ink}`, boxSizing: "border-box" }} />
        <span style={ui(30, 700, 3)}>HIGH CONTRAST · SHARP PRINT</span>
      </Callout>
      <Callout frame={frame} at={f(S.okka)} out={f(segEnd) - 12} x={130} y={220} h={110} r={30} seed="layer" style={{ gap: 22 }}>
        <svg width={64} height={64} viewBox="0 0 100 100" fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round">
          <path d="M50 14 L88 34 L50 54 L12 34 Z" fill={TURMERIC} />
          <path d="M12 52 L50 72 L88 52" />
          <path d="M12 68 L50 88 L88 68" />
        </svg>
        <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontFamily: F.display, fontSize: 64, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>ONE CUSTOM LAYER</span>
          <span style={ui(22, 700, 3)}>SHOP · TEMPLE · CHURCH · MOSQUE</span>
        </span>
      </Callout>
      <Callout frame={frame} at={f(S.evaraina)} out={f(segEnd) - 10} x={130} y={360} h={64} seed="any">
        <span style={{ width: 12, height: 12, borderRadius: 6, background: TURMERIC_DEEP }} />
        <span style={ui(26, 700, 3)}>ANYONE'S OWN CALENDAR</span>
      </Callout>

      <ReactionCard kind="design" at={memeF} x={880} y={470} scale={1.05} dur={100} />
    </AbsoluteFill>
  );
};
