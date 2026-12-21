import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { F } from "../engine/tokens";
import asmData from "../calendar/asmPieces.json";
import { cl, eio, eo, ESP, GOLD, GREEN, INK, lerp, MONTHS_EN, MONTHS_TE, ORANGE, RED, sheet, spring, ss, TURN, UITE } from "./common";
import { LockIcon } from "../calendar/CalendarHook";
import { CursiveSig } from "../calendar/CursiveSig";

type Piece = { key: string; kind: string; step: number; rect: [number, number, number, number] };
const ASM = asmData as unknown as { scale: number; w: number; h: number; pieces: Piece[] };
const K = (f: number, a: number, b: number) => cl((f - a) / Math.max(1e-6, b - a));
const TXT: React.CSSProperties = { fontFamily: F.te, fontWeight: 800 };
const rnd = (i: number, n: number) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
const SHEET_K = 1536 / 504;
const Chip: React.FC<{ x: number; y: number; w?: number; text: string; sub?: string; color: string; k: number; icon?: React.ReactNode; dark?: boolean }> = ({ x, y, w = 300, text, sub, color, k, icon, dark }) => (
  <div style={{ position: "absolute", left: x + (1 - eo(k)) * -26, top: y, width: w, padding: "10px 16px", borderRadius: 18, background: dark ? ESP : "rgba(255,252,246,0.96)", border: `2.5px solid ${color}`, boxShadow: "0 14px 22px -12px rgba(58,34,15,0.55)", opacity: eo(k), display: "flex", alignItems: "center", gap: 12 }}>
    {icon}
    <div><div style={{ ...TXT, fontSize: 21, color: dark ? "#FFE9B8" : INK, lineHeight: 1.2 }}>{text}</div>{sub && <div style={{ fontFamily: UITE, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2, color }}>{sub}</div>}</div>
  </div>
);

/** sprites of the real Jan sheet in 504 x 672 space */
const Sprites: React.FC<{ pick?: (p: Piece) => boolean; z?: (p: Piece) => number; ink?: "black" | "white"; style?: React.CSSProperties }> = ({ pick, z, ink = "black", style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 504, height: 672, transformStyle: "preserve-3d", ...style }}>
    {ASM.pieces.filter((p) => !pick || pick(p)).map((p) => (
      <Img key={p.key} src={staticFile(`calendar/${ink === "black" ? "asm_black" : "asm"}/${p.key}.png`)} style={{ position: "absolute", left: p.rect[0], top: p.rect[1], width: p.rect[2], height: p.rect[3], transform: z ? `translateZ(${z(p)}px)` : undefined, backfaceVisibility: "visible" }} />
    ))}
  </div>
);

const ZONE: Record<string, "edit" | "lock"> = {};
const EDIT_RECTS: { r: [number, number, number, number]; z: number }[] = [
  { r: [20, 52, 150, 46], z: 120 },     // logo + name corner of the header
  { r: [176, 52, 160, 46], z: 120 },    // shop name line
  { r: [20, 600, 464, 40], z: 130 },    // footer: address / colours
];
const LOCK_RECTS: { r: [number, number, number, number]; z: number }[] = [
  { r: [20, 168, 78, 431], z: 90 },     // weekday column
  { r: [98, 168, 386, 431], z: 90 },    // date grid + panchangam text
];

/** T04-03: the 101-piece Jan teardown on a 360 degree orbit */
export const Orbit: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T04-03"), k = K(f, t.f0, t.f1);
  const ex = ss(K(k, 0.04, 0.28)) * (1 - ss(K(k, 0.86, 0.98)));
  const rot = 360 * eio(K(k, 0.06, 0.94));
  const gold = K(k, 0.34, 0.50), green = K(k, 0.58, 0.72);
  const SC = 0.76;
  const zFor = (p: Piece) => (p.step - 1) * 34 * ex;
  return (
    <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 46%" }}>
      <div style={{ position: "absolute", left: 640 - 252 * SC, top: 330 - 336 * SC, width: 504, height: 672, transformOrigin: "0 0", transform: `scale(${SC})` }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${-14 + 6 * Math.sin(k * 6.28)}deg) rotateY(${rot}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 504, height: 672, background: "#FFFFFF", transform: `translateZ(${-14 - 6 * ex}px)`, boxShadow: "0 40px 60px -20px rgba(58,34,15,0.55)", backfaceVisibility: "hidden" }} />
          <Sprites z={zFor} />
          {EDIT_RECTS.map((e, i) => (
            <div key={"e" + i} style={{ position: "absolute", left: e.r[0], top: e.r[1], width: e.r[2], height: e.r[3], border: `4px solid ${GOLD}`, borderRadius: 8, boxShadow: `0 0 ${18 * gold}px ${GOLD}`, opacity: gold, transform: `translateZ(${e.z * ex + 8}px)`, background: "rgba(255,194,71,0.14)" }} />
          ))}
          {LOCK_RECTS.map((e, i) => (
            <div key={"l" + i} style={{ position: "absolute", left: e.r[0], top: e.r[1], width: e.r[2], height: e.r[3], border: `4px solid ${GREEN}`, borderRadius: 8, opacity: green, transform: `translateZ(${e.z * ex + 8}px)`, background: "rgba(22,163,74,0.10)" }}>
              {i === 1 && <div style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -34, marginTop: -34, width: 68, height: 68, borderRadius: 34, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${spring(K(k, 0.6, 0.7))})` }}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z" /></svg></div>}
            </div>
          ))}
        </div>
      </div>
      <Chip x={52} y={150} w={310} text="ఎడిట్ చేసేవి" sub="EDITABLE · మీ పేరు · మీ లోగో · రంగులు · అడ్రస్" color="#B7791F" k={gold} />
      <Chip x={W_ - 52 - 310} y={150} w={310} text="లాక్ చేసేవి" sub="LOCKED · తేదీలు · వారాలు · పంచాంగం" color={GREEN} k={green} icon={<LockIcon color={GREEN} />} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: UITE, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: ESP, opacity: 0.8 }}>101 LAYERS · 360°</div>
    </AbsoluteFill>
  );
};
const W_ = 1280;

/** T02-01: one flat image vs a layered .plp at the same zoom */
export const ProofSplit: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T02-01"), k = K(f, t.f0, t.f1);
  const div = lerp(0.18, 0.82, eio(K(k, 0.12, 0.62)));
  const layer = ss(K(k, 0.45, 0.8));
  const Z = 0.86;
  const card = (x: number): React.CSSProperties => ({ position: "absolute", left: x, top: 90, width: 504 * Z, height: 672 * Z, transformOrigin: "0 0" });
  return (
    <AbsoluteFill>
      <div style={{ ...card(150), overflow: "hidden", background: "#fff", boxShadow: "0 30px 44px -18px rgba(58,34,15,0.55)", border: "2px solid rgba(58,34,15,0.3)" }}>
        <Img src={sheet(1)} style={{ width: "100%", height: "100%" }} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(120,120,125,${0.0 + 0.22 * ss(K(k, 0.15, 0.4))})` }} />
      </div>
      <div style={{ ...card(690), perspective: 1400 }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${-18 * layer}deg) rotateX(${6 * layer}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 504, height: 672, transformOrigin: "0 0", transform: `scale(${Z})`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, background: "#fff", boxShadow: "0 30px 44px -18px rgba(58,34,15,0.55)", border: "2px solid rgba(58,34,15,0.3)" }} />
            <Sprites z={(p) => (p.step - 1) * 22 * layer} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 150 + 504 * Z * 0.5 - 130, top: 56, width: 260, height: 40, borderRadius: 20, background: RED, color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 21, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 1 }}>.JPG · ఒకే ఇమేజ్</div>
      <div style={{ position: "absolute", left: 690 + 504 * Z * 0.5 - 130, top: 56, width: 260, height: 40, borderRadius: 20, background: GREEN, color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 21, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 1 }}>.PLP · లేయర్లు</div>
      <div style={{ position: "absolute", left: 640 - 3, top: 60, width: 6, height: 560, borderRadius: 3, background: `linear-gradient(${GOLD}, ${ORANGE})`, opacity: 0.0 }} />
      <div style={{ position: "absolute", left: 150 + (690 + 504 * Z - 150) * div - 2, top: 76, width: 4, height: 540, background: GOLD, boxShadow: `0 0 14px ${GOLD}`, opacity: 0.85 * (1 - ss(K(k, 0.7, 0.8))) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: UITE, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: ESP, opacity: 0.0 }}>SAME ZOOM</div>
    </AbsoluteFill>
  );
};

/** T06-01: Jan 1 is a Friday, Jan 31 a Sunday - found on the real grid */
export const DatesProof: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T06-01"), k = K(f, t.f0, t.f1);
  const S = 600 / 672, X = 120, Y = 56;
  const r = (rect: [number, number, number, number]) => ({ left: X + rect[0] * S, top: Y + rect[1] * S, width: rect[2] * S, height: rect[3] * S });
  const a = K(k, 0.30, 0.42), b = K(k, 0.46, 0.60), n = K(k, 0.68, 0.80);
  const ring = (rect: [number, number, number, number], kk: number, row: [number, number, number, number]) => (
    <>
      <div style={{ position: "absolute", ...r(rect), border: `4px solid ${GREEN}`, borderRadius: 10, boxShadow: `0 0 ${16 * kk}px ${GREEN}`, opacity: kk, transform: `scale(${1 + 0.12 * (1 - eo(kk))})` }} />
      <div style={{ position: "absolute", ...r(row), border: `4px solid ${GREEN}`, borderRadius: 10, opacity: kk }} />
    </>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, top: Y, width: 504 * S, height: 600, background: "#fff", boxShadow: "0 30px 44px -18px rgba(58,34,15,0.55)", border: "2px solid rgba(58,34,15,0.3)", overflow: "hidden" }}>
        <Img src={sheet(1)} style={{ width: "100%", height: "100%" }} />
      </div>
      {ring([98, 476, 76, 62], a, [20, 476, 78, 62])}
      {ring([98, 168, 76, 62], b, [20, 168, 78, 62])}
      <Chip x={620} y={170} w={560} text="జనవరి 1 · శుక్రవారం" sub="JAN 1 · FRI · గ్రిడ్‌లో సరిపోయింది ✔" color={GREEN} k={a} />
      <Chip x={620} y={262} w={560} text="జనవరి 31 · ఆదివారం" sub="JAN 31 · SUN · గ్రిడ్‌లో సరిపోయింది ✔" color={GREEN} k={b} />
      <Chip x={620} y={376} w={560} text="పంచాంగ సమయాలు ప్రాంతాన్ని బట్టి మారతాయి" sub="CHECK WITH YOUR LOCAL SOURCE PANCHANGAM" color="#B7791F" k={n} dark />
    </AbsoluteFill>
  );
};

/** T07-03: the 3D branding margin check: the real header crop on the left, a branding sample with equal-margin guides on the right */
export const BrandMargin: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T07-03"), k = K(f, t.f0, t.f1);
  const tilt = lerp(20, -6, eio(K(k, 0, 0.9)));
  const m = ss(K(k, 0.35, 0.6)), ck = spring(K(k, 0.62, 0.74)), arrow = ss(K(k, 0.08, 0.2));
  return (
    <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 40%" }}>
      <div style={{ position: "absolute", left: 90, top: 150, width: 1100, height: 330, transform: `rotateX(${10 * (1 - m)}deg) rotateY(${tilt}deg)`, transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", left: 0, top: 80, width: 500, height: 130, overflow: "hidden", borderRadius: 14, border: "2px solid rgba(58,34,15,0.35)", background: "#fff", boxShadow: "0 30px 44px -18px rgba(58,34,15,0.55)" }}>
          <Img src={staticFile("panch/jan_header_wide.png")} style={{ width: 500, height: 130 }} />
        </div>
        <div style={{ position: "absolute", left: 505, top: 120, width: 80, textAlign: "center", fontSize: 54, color: ORANGE, opacity: arrow, fontFamily: UITE, fontWeight: 700 }}>➜</div>
        <div style={{ position: "absolute", left: 590, top: 30, width: 500, height: 250, transform: "translateZ(50px)", borderRadius: 16, background: "#fff", border: "2.5px solid " + INK, boxShadow: "0 26px 40px -16px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", left: 56, top: 52, display: "flex", alignItems: "center", gap: 18 }}>
            <Img src={staticFile("calendar/logos/aitechapp.png")} style={{ width: 84, height: 84, objectFit: "contain" }} />
            <div style={{ fontFamily: "AnekTelugu, " + F.te, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: INK }}>మీ షాప్ పేరు</div>
          </div>
          <div style={{ position: "absolute", left: 56, bottom: 30, fontFamily: F.te, fontWeight: 700, fontSize: 18, color: "#444" }}>చిరునామా · ఫోన్ నంబర్ (చిన్నగా, కింద)</div>
          <div style={{ position: "absolute", left: 28, top: 0, bottom: 0, width: 3, background: GOLD, opacity: m }} />
          <div style={{ position: "absolute", right: 28, top: 0, bottom: 0, width: 3, background: GOLD, opacity: m }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 22, height: 3, background: GOLD, opacity: m }} />
          <div style={{ position: "absolute", left: 28, top: -30, padding: "3px 12px", borderRadius: 10, background: ESP, color: "#FFE9B8", fontFamily: UITE, fontWeight: 700, fontSize: 13, letterSpacing: 1.3, opacity: m, whiteSpace: "nowrap" }}>EQUAL SIDE MARGINS · GAP FROM TOP LINE</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 80, top: 520, width: 84, height: 84, borderRadius: 42, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ck})`, opacity: cl(ck * 3), boxShadow: "0 18px 28px -10px rgba(0,60,20,0.6)" }}>
        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </div>
    </AbsoluteFill>
  );
};

/** T08-03: print-resolution microscope: blurry 200 x 200 vs sharp 4500 x 6000 + the honest canvas numbers */
export const Microscope: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T08-03"), k = K(f, t.f0, t.f1);
  const lens = ss(K(k, 0.12, 0.3)), c1 = K(k, 0.2, 0.32), c2 = K(k, 0.38, 0.5), c3 = K(k, 0.56, 0.68), a4 = ss(K(k, 0.74, 0.86));
  const SH_W = 300, SH_H = 400, SX = 80, SY = 110;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: SX, top: SY, width: SH_W, height: SH_H, background: "#fff", boxShadow: "0 28px 40px -16px rgba(58,34,15,0.55)", border: "2px solid rgba(58,34,15,0.3)", overflow: "hidden" }}>
        <Img src={sheet(1)} style={{ width: "100%", height: "100%" }} />
        <div style={{ position: "absolute", left: SH_W * 0.094, top: SH_H * 0.0, width: SH_W * 0.812, height: SH_H, border: `2.5px dashed ${ORANGE}`, opacity: a4, boxSizing: "border-box" }} />
      </div>
      <div style={{ position: "absolute", left: SX + SH_W * 0.094, top: SY + SH_H + 12, width: SH_W * 0.812, textAlign: "center", fontFamily: F.te, fontWeight: 800, fontSize: 17, color: ORANGE, opacity: a4 }}>A4 ఫిట్ · మార్జిన్లు ఉంచండి</div>
      <div style={{ position: "absolute", left: SX + 20, top: SY - 40, padding: "4px 12px", borderRadius: 10, background: ESP, color: "#FFE9B8", fontFamily: UITE, fontWeight: 700, fontSize: 14, letterSpacing: 1.5 }}>1080 × 1440 · WORKING CANVAS</div>
      {[0, 1].map((i) => {
        const x = 470 + i * 400;
        const sharp = i === 1;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 150, width: 360, height: 300, borderRadius: 22, overflow: "hidden", border: `4px solid ${sharp ? GREEN : RED}`, background: "#fff", boxShadow: "0 30px 44px -16px rgba(58,34,15,0.55)", opacity: lens, transform: `scale(${0.92 + 0.08 * lens})` }}>
            {sharp
              ? <Img src={staticFile("panch/jan_crop_dates_1200x600.png")} style={{ position: "absolute", left: -40, top: -4, width: 720, height: 360, maxWidth: "none" }} />
              : <Img src={staticFile("panch/jan_200.png")} style={{ position: "absolute", left: -110, top: -140, width: 600, height: 800, maxWidth: "none", imageRendering: "pixelated", filter: "blur(1.4px)" }} />}
            <div style={{ position: "absolute", left: 10, bottom: 10, padding: "4px 10px", borderRadius: 9, background: sharp ? GREEN : RED, color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 15 }}>{sharp ? "4500 × 6000 · నిజమైన వివరాలు" : "200 × 200 · చిన్న ఇమేజ్ పెంచితే"}</div>
          </div>
        );
      })}
      <Chip x={470} y={470} w={370} text="15 × 20 అంగుళాలు · 300 DPI" sub="PRINT TARGET → 4500 × 6000 PX" color={GREEN} k={c2} />
      <Chip x={856} y={470} w={344} text="సైజు పెంచినా వివరాలు పెరగవు" sub="BIGGER FILE ≠ MORE DETAIL" color={RED} k={c3} dark />
      <Chip x={470} y={548} w={730} text="1080 × 1440 వర్కింగ్ కాన్వాస్ → 4500 × 6000" sub="LIGHT TO EDIT · BIG TO EXPORT" color="#B7791F" k={c1} />
    </AbsoluteFill>
  );
};

/** T10-01: all twelve months on a cylinder */
export const Carousel: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T10-01"), k = K(f, t.f0, t.f1);
  const R = 760, PW = 320, PH = 427;
  const step = eio(K(k, 0.04, 0.9)) * 11;
  const idx = Math.min(11, Math.round(step));
  const url = ss(K(k, 0.82, 0.92));
  return (
    <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: "50% 38%" }}>
      <div style={{ position: "absolute", left: 640 - PW / 2, top: 64, width: PW, height: PH, transformStyle: "preserve-3d", transform: `translateZ(${-R}px) rotateY(${-step * 30}deg)` }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transform: `rotateY(${i * 30}deg) translateZ(${R}px)`, backfaceVisibility: "hidden", boxShadow: "0 28px 40px -16px rgba(58,34,15,0.55)", border: "2px solid rgba(58,34,15,0.3)", background: "#fff" }}>
            <Img src={sheet(i + 1)} style={{ width: "100%", height: "100%" }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "6px 22px", borderRadius: 18, background: ESP, color: "#FFE9B8", fontFamily: F.te, fontWeight: 800, fontSize: 26 }}>{MONTHS_TE[idx]} · {MONTHS_EN[idx].toUpperCase()}</span>
      </div>
      <div style={{ position: "absolute", right: 70, top: 120, padding: "10px 20px", borderRadius: 18, background: "rgba(255,252,246,0.96)", border: `2.5px solid ${ORANGE}`, boxShadow: "0 14px 22px -12px rgba(58,34,15,0.55)", opacity: url, transform: `translateY(${(1 - url) * 16}px)`, fontFamily: UITE, fontWeight: 700, fontSize: 24, color: INK }}>aitechapp.in</div>
    </AbsoluteFill>
  );
};

/** T11-01: four-step recap; the password card is drawn by the root */
export const Recap: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T11-01"), k = K(f, t.f0, t.f1);
  const rows: [string, string, number][] = [
    ["ZArchiver → జిప్ ఎక్స్‌ట్రాక్ట్", "1 · EXTRACT THE ZIP", 0.06],
    ["PLP ఓపెన్ → కాపీ సేవ్", "2 · OPEN .PLP · SAVE A COPY", 0.34],
    ["పేరు · లోగో · రంగులు మార్చండి — తేదీలు, గ్రిడ్ కదలవు", "3 · EDIT NAME / LOGO / COLOURS · DATES STAY LOCKED", 0.56],
    ["సేవ్ → మళ్లీ ఓపెన్ → ప్రింట్ ఎక్స్‌పోర్ట్ చెక్", "4 · SAVE · REOPEN · EXPORT CHECK", 0.80],
  ];
  return (
    <AbsoluteFill>
      {rows.map(([te, en, at], i) => {
        const kk = K(k, at, at + 0.07), tick = spring(K(k, at + 0.05, at + 0.11));
        return (
          <div key={i} style={{ position: "absolute", left: 60, top: 96 + i * 118, width: 760, padding: "14px 20px", borderRadius: 22, background: "rgba(255,252,246,0.96)", border: `2.5px solid ${i === 2 ? GREEN : "rgba(140,92,42,0.5)"}`, boxShadow: "0 16px 24px -14px rgba(58,34,15,0.55)", opacity: eo(kk), transform: `translateX(${(1 - eo(kk)) * -40}px)`, display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, flex: "none" }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </div>
            <div><div style={{ ...TXT, fontSize: 25, color: INK, lineHeight: 1.25 }}>{te}</div><div style={{ fontFamily: UITE, fontWeight: 700, fontSize: 13, letterSpacing: 1.5, color: "#8A4B14" }}>{en}</div></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** T12-03: the outro: sheets fan, the cursive signature is written in the clean left margin, Christian Calendar pointer, tagline */
export const OUTRO_SIG = (): [number, number] => { const t = TURN("T12-03"); const a = Math.round(t.f0 + (t.f1 - t.f0) * 0.46); return [a, a + 36]; };
export const Outro: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T12-03"), k = K(f, t.f0, t.f1);
  const [s0, s1] = OUTRO_SIG();
  const fan = eo(K(k, 0.0, 0.18)), brand = ss(K(k, 0.3, 0.42)), tag = spring(K(k, 0.82, 0.92)), xian = ss(K(k, 0.52, 0.64));
  const SHEETS = [{ n: 6, x: 560, r: -9 }, { n: 3, x: 650, r: 6 }, { n: 1, x: 604, r: -1 }];
  return (
    <AbsoluteFill>
      {SHEETS.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: s.x - 100 + (1 - fan) * 120 * (i - 1), top: 46 + (1 - fan) * 40, width: 270, height: 360, transform: `rotate(${s.r * fan}deg)`, background: "#fff", border: "2px solid rgba(58,34,15,0.3)", boxShadow: "0 28px 40px -16px rgba(58,34,15,0.55)", opacity: fan }}>
          <Img src={sheet(s.n)} style={{ width: "100%", height: "100%" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: brand, transform: `translateY(${(1 - brand) * 8}px)` }}>
        <Img src={staticFile("calendar/logos/aitechapp.png")} style={{ height: 64, width: 64, margin: "0 -8px", objectFit: "contain" }} />
        <div style={{ fontFamily: F.heroWide, fontSize: 48, lineHeight: 1, color: INK, letterSpacing: 1 }}>AiTechApp</div>
        <div style={{ fontFamily: F.te, fontWeight: 800, fontSize: 40, color: "#8A4B14", transform: "translateY(8px)" }}>ఏఐటెక్ యాప్</div>
      </div>
      <div style={{ position: "absolute", right: 56, top: 150, width: 300, padding: "12px 18px", borderRadius: 20, background: "rgba(255,252,246,0.96)", border: `2.5px solid ${ORANGE}`, boxShadow: "0 14px 22px -12px rgba(58,34,15,0.55)", opacity: xian, transform: `translateX(${(1 - xian) * 26}px)` }}>
        <div style={{ fontFamily: UITE, fontWeight: 700, fontSize: 18, color: INK }}>Christian Calendar 2027</div>
        <div style={{ ...TXT, fontSize: 18, color: "#8A4B14", marginTop: 2 }}>మన ఛానెల్‌లో ఉంది</div>
      </div>
      <div style={{ position: "absolute", right: 56, top: 260, width: 300, textAlign: "center", ...TXT, fontSize: 36, color: INK, opacity: cl(tag * 2), transform: `scale(${0.9 + 0.1 * tag})` }}>జై హింద్, జై భారత్!</div>
      <CursiveSig f={f} start={s0} end={s1} cx={126} cy={346} length={380} angle={-72} uid="outro" />
    </AbsoluteFill>
  );
};
