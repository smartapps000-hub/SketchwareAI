import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { F } from "../engine/tokens";
import { cl, eio, eo, ESP, GOLD, GREEN, INK, lerp, ORANGE, spring, ss, TURN, UITE } from "./common";

const K = (f: number, a: number, b: number) => cl((f - a) / Math.max(1e-6, b - a));
const TXT: React.CSSProperties = { fontFamily: F.te, fontWeight: 800 };
const SW = 1080, SH = 2400, S = 0.24;
const REAL = (n: string) => staticFile(`captures/pixellab/full/${n}`);

type Shot = { src: string; a: number; b: number };
type Tap = { f: number; x: number; y: number };
type Zoom = { a: number; b: number; fx: number; fy: number; z: number };

/** a phone with real 1080 x 2400 frames: crossfades, cursor, tap ripples, spotlight and focus zooms. All annotations are flat overlays, never invented app dialogs. */
const Phone: React.FC<{ f: number; left: number; top: number; shots: Shot[]; taps: Tap[]; zooms?: Zoom[]; spot?: { a: number; b: number; x: number; y: number; w: number; h: number }; tilt?: [number, number]; tilt0: number; tilt1: number }> = ({ f, left, top, shots, taps, zooms = [], spot, tilt = [-14, 8], tilt0, tilt1 }) => {
  const ry = lerp(tilt[0], tilt[1], eio(K(f, tilt0, tilt1)));
  // zoom: the last zoom keyframe started wins; between a.. b it eases in and holds until the next one
  let zf = { fx: 540, fy: 1200, z: 1 };
  for (const z of zooms) { if (f >= z.a) { const k = eio(K(f, z.a, z.b)); zf = { fx: lerp(zf.fx, z.fx, k), fy: lerp(zf.fy, z.fy, k), z: lerp(zf.z, z.z, k) }; } }
  // cursor
  const prevTap = [...taps].reverse().find((t) => t.f <= f) ?? null;
  const nextTap = taps.find((t) => t.f > f) ?? null;
  let cur: { x: number; y: number } | null = null;
  if (nextTap) {
    const from = prevTap ?? { x: 540, y: 2100 };
    const k = eio(K(f, Math.max(prevTap ? prevTap.f + 4 : nextTap.f - 26, nextTap.f - 22), nextTap.f - 2));
    cur = { x: lerp(from.x, nextTap.x, k), y: lerp(from.y, nextTap.y, k) };
  } else if (prevTap) cur = { x: prevTap.x, y: prevTap.y };
  const ripples = taps.filter((t) => f >= t.f && f < t.f + 16);
  return (
    <div style={{ position: "absolute", left, top, width: SW * S + 24, height: SH * S + 24, perspective: 1400 }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${ry}deg) rotateX(3deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: "linear-gradient(160deg,#2B2B30,#0B0B0D)", boxShadow: "0 40px 56px -18px rgba(58,34,15,0.65), inset 0 0 0 2px #55555C" }} />
        <div style={{ position: "absolute", left: 12, top: 12, width: SW * S, height: SH * S, borderRadius: 32, overflow: "hidden", background: "#000" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: `scale(${S * zf.z}) translate(${-(zf.fx - SW / (2 * zf.z))}px, ${-(zf.fy - SH / (2 * zf.z))}px)` }}>
            {shots.map((s, i) => {
              const o = ss(K(f, s.a - 5, s.a + 4)) * (1 - ss(K(f, s.b - 4, s.b + 5)));
              const op = i === 0 ? Math.max(o, f < s.b - 4 ? 1 : o) : o;
              return o > 0 || (i === 0 && f < s.b) ? <Img key={i} src={s.src} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, opacity: i === 0 ? (f < s.a ? 1 : op) : o }} /> : null;
            })}
            {spot && f >= spot.a - 6 && f <= spot.b + 6 && (
              <div style={{ position: "absolute", left: spot.x, top: spot.y, width: spot.w, height: spot.h, borderRadius: 40, boxShadow: `0 0 0 4000px rgba(10,6,2,${0.55 * ss(K(f, spot.a - 6, spot.a + 6)) * (1 - ss(K(f, spot.b - 6, spot.b + 6)))})`, border: `8px solid ${GOLD}`, opacity: ss(K(f, spot.a - 6, spot.a + 6)) * (1 - ss(K(f, spot.b - 6, spot.b + 6))) }} />
            )}
            {ripples.map((t, i) => {
              const k = (f - t.f) / 16;
              return <div key={i} style={{ position: "absolute", left: t.x - 90 * (0.3 + k), top: t.y - 90 * (0.3 + k), width: 180 * (0.3 + k), height: 180 * (0.3 + k), borderRadius: "50%", border: `10px solid ${ORANGE}`, opacity: 1 - k, boxShadow: `0 0 40px ${GOLD}` }} />;
            })}
            {cur && (
              <svg style={{ position: "absolute", left: cur.x - 6, top: cur.y - 6, filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.6))" }} width="120" height="150" viewBox="0 0 24 30"><path d="M3 2 L3 22 L8.5 17.5 L12 26 L15.5 24.5 L12 16.5 L19 16 Z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            )}
          </div>
        </div>
        <div style={{ position: "absolute", left: "50%", top: 17, marginLeft: -22, width: 44, height: 9, borderRadius: 5, background: "#050506", opacity: 0.9 }} />
      </div>
    </div>
  );
};

const Step: React.FC<{ x: number; y: number; w?: number; n: number; te: string; en: string; k: number; color?: string; done?: number }> = ({ x, y, w = 410, n, te, en, k, color = "rgba(140,92,42,0.55)", done = 0 }) => (
  <div style={{ position: "absolute", left: x + (1 - eo(k)) * -30, top: y, width: w, padding: "12px 16px", borderRadius: 20, background: "rgba(255,252,246,0.96)", border: `2.5px solid ${done > 0.5 ? GREEN : color}`, boxShadow: "0 14px 22px -12px rgba(58,34,15,0.55)", opacity: eo(k), display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ flex: "none", width: 44, height: 44, borderRadius: 22, background: done > 0.5 ? GREEN : ESP, color: "#FFE9B8", fontFamily: UITE, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.9 + 0.1 * spring(done)})` }}>
      {done > 0.5 ? <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : n}
    </div>
    <div><div style={{ ...TXT, fontSize: 21, color: INK, lineHeight: 1.25 }}>{te}</div><div style={{ fontFamily: UITE, fontWeight: 700, fontSize: 12, letterSpacing: 1.3, color: "#8A4B14" }}>{en}</div></div>
  </div>
);
const RealTag: React.FC<{ k: number; text?: string }> = ({ k, text = "REAL PIXELLAB SCREEN · JUNE COLOUR FILE · SAME STEPS" }) => (
  <div style={{ position: "absolute", left: 46, top: 584, width: 420, textAlign: "left", fontFamily: UITE, fontWeight: 700, fontSize: 11.5, letterSpacing: 1.2, color: "#6B5842", opacity: 0.9 * eo(k) }}>{text}</div>
);

/** T03-03: ZArchiver extract with the on-screen password (card drawn by the root), then PixelLab, open the January file */
export const PhoneZip: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T03-03"), d = t.f1 - t.f0, at = (q: number) => Math.round(t.f0 + d * q);
  const home = REAL("01_home_folder_zarchiver_pixellab.jpg");
  const zx = 432, zy = 892, px = 640, py = 892;
  const taps: Tap[] = [{ f: at(0.07), x: zx, y: zy }, { f: at(0.56), x: px, y: py }];
  return (
    <AbsoluteFill>
      <Phone f={f} left={480} top={14} shots={[{ src: home, a: 0, b: 1e9 }]} taps={taps}
        zooms={[{ a: at(0.02), b: at(0.10), fx: 440, fy: 900, z: 2.1 }, { a: at(0.30), b: at(0.40), fx: 540, fy: 1200, z: 1 }, { a: at(0.50), b: at(0.58), fx: 560, fy: 900, z: 1.9 }]}
        spot={{ a: at(0.02), b: at(0.26), x: 350, y: 800, w: 190, h: 200 }} tilt0={t.f0} tilt1={t.f1} tilt={[-16, 6]} />
      <Step x={44} y={96} n={1} te="ZArchiver లో జిప్ ఫైల్ తెరవండి" en="OPEN THE ZIP IN ZARCHIVER" k={K(f, at(0.04), at(0.12))} done={K(f, at(0.30), at(0.34))} />
      <Step x={44} y={194} n={2} te="స్క్రీన్ మీద కనిపిస్తున్న పాస్‌వర్డ్‌తో ఎక్స్‌ట్రాక్ట్" en="EXTRACT WITH THE PASSWORD ON SCREEN" k={K(f, at(0.12), at(0.2))} done={K(f, at(0.40), at(0.44))} color={GOLD} />
      <Step x={44} y={292} n={3} te="జనవరి → డిసెంబర్: 12 .plp ఫైళ్లు" en="JAN → DEC · 12 .PLP FILES" k={K(f, at(0.34), at(0.42))} done={K(f, at(0.5), at(0.54))} />
      <Step x={44} y={390} n={4} te="పిక్సెల్ ల్యాబ్ → ప్రాజెక్ట్ ఓపెన్ → జనవరి" en="PIXELLAB → OPEN PROJECT → JANUARY" k={K(f, at(0.52), at(0.6))} />
      <Step x={44} y={488} n={5} te="మెనూ పేరు మారితే కనిపించే ఆప్షన్ వాడండి" en="MENU NAME DIFFERENT? FOLLOW WHAT YOU SEE" k={K(f, at(0.72), at(0.8))} color="#B7791F" />
      <RealTag k={K(f, at(0.04), at(0.12))} text="REAL HOME-FOLDER SCREEN · ZARCHIVER + PIXELLAB ICONS" />
    </AbsoluteFill>
  );
};

/** T05-03: the Layers panel - lock the grid, border, background; only the custom-name layer stays unlocked */
export const PhoneLock: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T05-03"), d = t.f1 - t.f0, at = (q: number) => Math.round(t.f0 + d * q);
  const src = REAL("02_pixellab_layers_panel_june2027.jpg");
  const lx = 420, rows = [444, 672, 920, 1168];
  const taps: Tap[] = rows.slice(0, 3).map((y, i) => ({ f: at(0.16 + i * 0.12), x: lx, y }));
  return (
    <AbsoluteFill>
      <Phone f={f} left={480} top={14} shots={[{ src, a: 0, b: 1e9 }]} taps={taps}
        zooms={[{ a: at(0.02), b: at(0.12), fx: 260, fy: 900, z: 1.8 }, { a: at(0.62), b: at(0.74), fx: 540, fy: 1200, z: 1 }]}
        spot={{ a: at(0.08), b: at(0.52), x: 340, y: 340, w: 180, h: 1000 }} tilt0={t.f0} tilt1={t.f1} tilt={[-12, 10]} />
      <Step x={44} y={96} n={1} te="గ్రిడ్ · బోర్డర్ · బ్యాక్‌గ్రౌండ్ లేయర్లను లాక్ చేయండి" en="LOCK GRID · BORDER · BACKGROUND" k={K(f, at(0.06), at(0.14))} done={K(f, at(0.46), at(0.5))} w={430} />
      <Step x={44} y={194} n={2} te="డూప్లికేట్‌లో లాక్ నిజంగా పనిచేస్తుందో టెస్ట్" en="TEST THE LOCK ON A DUPLICATE" k={K(f, at(0.30), at(0.38))} done={K(f, at(0.62), at(0.66))} w={430} color={GOLD} />
      <Step x={44} y={292} n={3} te="కస్టమ్ పేరు లేయర్ మాత్రమే అన్‌లాక్ — సెంటర్‌లో" en="UNLOCK ONLY THE CUSTOM NAME LAYER" k={K(f, at(0.50), at(0.58))} w={430} />
      <Step x={44} y={390} n={4} te="టాప్ బోర్డర్‌కు చిన్న గ్యాప్ · రెండు వైపులా సమాన స్పేస్" en="SMALL GAP FROM THE TOP BORDER · EQUAL SIDES" k={K(f, at(0.66), at(0.74))} w={430} color="#B7791F" />
      <Step x={44} y={488} n={5} te="తప్పు లేయర్? అన్‌డూ చేసి మళ్లీ ప్రయత్నించండి" en="WRONG LAYER? UNDO AND TRY AGAIN" k={K(f, at(0.80), at(0.88))} w={430} color="#B7791F" />
      <RealTag k={K(f, at(0.04), at(0.12))} text="REAL PIXELLAB LAYERS PANEL · JUNE COLOUR FILE · SAME STEPS" />
    </AbsoluteFill>
  );
};

/** T09-01: save as a new name, reopen, then Save as image → format → dimensions → Save to gallery, on the real export screens */
export const PhoneExport: React.FC<{ f: number }> = ({ f }) => {
  const t = TURN("T09-01"), d = t.f1 - t.f0, at = (q: number) => Math.round(t.f0 + d * q);
  const shots: Shot[] = [
    { src: REAL("03_pixellab_save_as_image_menu.jpg"), a: 0, b: at(0.36) },
    { src: REAL("04_pixellab_export_jpg_custom.jpg"), a: at(0.36), b: at(0.60) },
    { src: REAL("05_pixellab_dimensions_ultra_dropdown.jpg"), a: at(0.60), b: at(0.74) },
    { src: REAL("06_pixellab_export_png_ultra_ready.jpg"), a: at(0.74), b: 1e9 },
  ];
  const taps: Tap[] = [{ f: at(0.30), x: 380, y: 430 }, { f: at(0.54), x: 760, y: 1060 }, { f: at(0.70), x: 560, y: 1440 }, { f: at(0.90), x: 380, y: 1640 }];
  return (
    <AbsoluteFill>
      <Phone f={f} left={480} top={14} shots={shots} taps={taps}
        zooms={[{ a: at(0.20), b: at(0.30), fx: 440, fy: 560, z: 1.8 }, { a: at(0.40), b: at(0.50), fx: 540, fy: 1100, z: 1.6 }, { a: at(0.80), b: at(0.88), fx: 460, fy: 1560, z: 1.7 }]}
        tilt0={t.f0} tilt1={t.f1} tilt={[-12, 8]} />
      <Step x={44} y={96} n={1} te="కొత్త పేరుతో సేవ్ → మళ్లీ ఓపెన్" en="SAVE UNDER A NEW NAME · REOPEN" k={K(f, at(0.02), at(0.1))} done={K(f, at(0.18), at(0.22))} />
      <Step x={44} y={194} n={2} te="సేవ్ యాజ్ ఇమేజ్ → PNG లేదా హై క్వాలిటీ" en="SAVE AS IMAGE · PNG OR HIGH QUALITY" k={K(f, at(0.26), at(0.34))} done={K(f, at(0.58), at(0.62))} color={GOLD} />
      <Step x={44} y={292} n={3} te="డైమెన్షన్స్ → మీ యాప్ ఇచ్చే అత్యధికం" en="DIMENSIONS → THE HIGHEST YOUR APP OFFERS" k={K(f, at(0.5), at(0.58))} done={K(f, at(0.76), at(0.8))} />
      <Step x={44} y={390} n={4} te="ఫైల్ మేనేజర్‌లో తెరిచి అక్షరాలు చెక్" en="OPEN IN FILE MANAGER · CHECK THE LETTERS" k={K(f, at(0.80), at(0.88))} color="#B7791F" />
      <RealTag k={K(f, at(0.04), at(0.12))} text="REAL PIXELLAB EXPORT SCREENS · JUNE COLOUR FILE · SAME STEPS" />
    </AbsoluteFill>
  );
};
