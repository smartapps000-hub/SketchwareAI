import React from "react";
import { Img, staticFile } from "remotion";
import { F } from "../engine/tokens";
import { cl, eio, eo, ESP, GOLD, GREEN, INK, lerp, ORANGE, RED, spring, ss, TURN, UITE } from "./common";
import { Board } from "./Stage";
import { LockIcon } from "../calendar/CalendarHook";

const rnd = (i: number, n: number) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
const K = (f: number, a: number, b: number) => cl((f - a) / Math.max(1e-6, b - a));
const TXT: React.CSSProperties = { fontFamily: F.te, fontWeight: 800 };

/** T01: crop and paste a name; zooming makes the letters break */
export const CropGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T01-01"), b = TURN("T01-02");
  const k1 = K(f, a.f0, a.f1), k2 = K(f, b.f0 + 20, b.f0 + 120);
  const mq = 0.5 + 0.5 * Math.sin(f * 0.35);
  return (
    <Board label="CROP ≠ EDIT">
      <div style={{ position: "absolute", left: 34, top: 62, width: 210, height: 280, borderRadius: 8, overflow: "hidden", background: "#fff", boxShadow: "0 14px 24px -12px rgba(58,34,15,0.55)" }}>
        <Img src={staticFile("panch/jan_200.png")} style={{ width: 210, height: 280 }} />
        <div style={{ position: "absolute", left: 40 - 22 * eo(k1), top: 8 - 4 * eo(k1), width: 130 + 44 * eo(k1), height: 30 + 8 * eo(k1), border: `2px dashed ${INK}`, background: "rgba(255,121,0,0.10)", opacity: 0.55 + 0.45 * mq }} />
        {k1 > 0.45 && <div style={{ position: "absolute", left: 52, top: 12, padding: "2px 8px", background: "#FFE08A", border: "1.5px solid #B45309", borderRadius: 5, ...TXT, fontSize: 13, transform: `rotate(-3deg) scale(${spring((k1 - 0.45) / 0.2)})` }}>మీ పేరు</div>}
      </div>
      <div style={{ position: "absolute", left: 262, top: 120, fontFamily: UITE, fontWeight: 700, fontSize: 40, color: ORANGE, opacity: k2 > 0 ? 1 : 0.3 + 0.7 * ss(k1 * 2) }}>➜</div>
      <div style={{ position: "absolute", left: 318, top: 62, width: 250, height: 280, borderRadius: 14, overflow: "hidden", background: "#fff", border: "2px solid rgba(58,34,15,0.35)", boxShadow: "0 14px 24px -12px rgba(58,34,15,0.55)" }}>
        <div style={{ position: "absolute", left: -330 * eo(k2), top: -30 * eo(k2), width: 210 * (1 + 8 * eo(k2)), height: 280 * (1 + 8 * eo(k2)), transform: `translate(${(rnd(Math.floor(f / 2), 1) - 0.5) * 6 * k2}px, 0)` }}>
          <Img src={staticFile("panch/jan_200.png")} style={{ width: "100%", height: "100%", imageRendering: k2 > 0.15 ? "pixelated" : "auto" }} />
        </div>
        <div style={{ position: "absolute", left: 10, bottom: 10, padding: "4px 10px", borderRadius: 8, background: RED, color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 13, opacity: ss(k2 * 3) }}>PIXELS BREAK</div>
      </div>
    </Board>
  );
};

/** T03-02: a locked suitcase opens with a key and reveals the glowing .plp (the old zip-packet pop, replaced by the owner's suitcase line) */
export const SuitcaseGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T03-01"), b = TURN("T03-02");
  const kz = K(f, a.f0, a.f1 + 10), ks = K(f, b.f0, b.f1);
  const unlock = K(f, lerp(b.f0, b.f1, 0.55), lerp(b.f0, b.f1, 0.66)), lid = K(f, lerp(b.f0, b.f1, 0.66), lerp(b.f0, b.f1, 0.80));
  const zipX = lerp(0, -230, eio(K(f, b.f0, b.f0 + 22)));
  return (
    <Board label={ks > 0 ? "EXTRACT FIRST" : "ZIP ≠ PLP"}>
      <div style={{ position: "absolute", left: 220 + zipX, top: 110, width: 160, height: 170, transform: `rotate(${Math.sin(f * 1.1) * 3 * (1 - ks) * kz}deg)`, opacity: 1 - ss(ks * 5) * 0.2 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(160deg,#FFF3D6,#F2D79B)", border: "3px solid #8C5C2A", boxShadow: "0 16px 22px -12px rgba(58,34,15,0.55)" }} />
        <div style={{ position: "absolute", left: 70, top: 0, width: 20, height: 170, background: "repeating-linear-gradient(180deg,#6B4A2A 0 10px,#F2D79B 10px 20px)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: UITE, fontWeight: 700, fontSize: 30, color: ESP }}>.zip</div>
        {ks < 0.25 && kz > 0.3 && <div style={{ position: "absolute", right: -14, top: -14, width: 40, height: 40, borderRadius: 20, background: RED, color: "#fff", fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${spring((kz - 0.3) / 0.2)})` }}>✕</div>}
      </div>
      {ks > 0 && (
        <div style={{ position: "absolute", left: 150, top: 96, width: 300, height: 200, opacity: ss(K(f, b.f0 + 10, b.f0 + 28)), transform: `translateX(${(1 - eo(K(f, b.f0 + 8, b.f0 + 30))) * 120}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 46, width: 300, height: 150, borderRadius: 18, background: "linear-gradient(160deg,#8B5A2B,#5C3A1C)", border: "3px solid #3A2410", boxShadow: "0 18px 26px -12px rgba(0,0,0,0.5)" }} />
          <div style={{ position: "absolute", left: 14, top: 90, width: 272, height: 6, background: "rgba(255,226,160,0.5)" }} />
          <div style={{ position: "absolute", left: 20, top: 46 - 38 * lid, width: 260, height: 40, borderRadius: "16px 16px 0 0", background: "linear-gradient(160deg,#A06A35,#6B4423)", border: "3px solid #3A2410", transformOrigin: "50% 100%", transform: `perspective(400px) rotateX(${lid * 70}deg)` }} />
          <div style={{ position: "absolute", left: 100 + 0, top: 60, width: 100, height: 70, borderRadius: 14, background: "linear-gradient(160deg,#FFF6DC,#FFD27A)", border: "2.5px solid #B45309", opacity: ss(lid * 2), transform: `translateY(${-lid * 54}px) scale(${0.7 + 0.3 * lid})`, boxShadow: `0 0 ${34 * lid}px rgba(255,194,71,0.9)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UITE, fontWeight: 700, fontSize: 28, color: ESP }}>.plp</div>
          <div style={{ position: "absolute", left: 128, top: 112, width: 44, height: 40, borderRadius: 8, background: "linear-gradient(160deg,#E8E8EC,#9A9AA2)", border: "2px solid #4A4A50", opacity: 1 - unlock * 1 }}>
            <div style={{ position: "absolute", left: 10, top: -22, width: 24, height: 26, border: "5px solid #8A8A92", borderBottom: "none", borderRadius: "14px 14px 0 0", transform: `rotate(${-unlock * 40}deg) translateY(${-unlock * 8}px)`, transformOrigin: "100% 100%" }} />
            <div style={{ position: "absolute", left: 18, top: 12, width: 8, height: 14, borderRadius: 4, background: "#222" }} />
          </div>
          <div style={{ position: "absolute", left: 238 - 150 * eio(K(f, lerp(b.f0, b.f1, 0.34), lerp(b.f0, b.f1, 0.55))), top: 118, width: 72, height: 26, opacity: (1 - lid) * ss(K(f, lerp(b.f0, b.f1, 0.3), lerp(b.f0, b.f1, 0.36))), transform: `rotate(${unlock * 90}deg)`, transformOrigin: "10% 50%" }}>
            <div style={{ position: "absolute", left: 0, top: 4, width: 20, height: 20, borderRadius: 10, border: `5px solid ${GOLD}` }} /><div style={{ position: "absolute", left: 18, top: 11, width: 50, height: 7, background: GOLD, borderRadius: 3 }} /><div style={{ position: "absolute", left: 52, top: 14, width: 7, height: 14, background: GOLD }} />
          </div>
        </div>
      )}
    </Board>
  );
};

/** T05: the crooked grid, then lock + undo */
export const WobbleGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T05-01"), b = TURN("T05-02");
  const wob = ss(K(f, a.f0 + 8, a.f1 - 4)) * (1 - eo(K(f, b.f0 + 24, b.f0 + 44)));
  const lock = spring(K(f, b.f0 + 40, b.f0 + 62), 1.8);
  const cells = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
    const i = r * 5 + c, dx = (rnd(i, 1) - 0.5) * 34 * wob, dy = (rnd(i, 2) - 0.5) * 26 * wob, rot = (rnd(i, 3) - 0.5) * 22 * wob;
    cells.push(<div key={i} style={{ position: "absolute", left: 36 + c * 98 + dx + Math.sin(f * 0.4 + i) * 2 * wob, top: 56 + r * 53 + dy, width: 90, height: 46, borderRadius: 8, background: "#fff", border: `2.5px solid ${wob > 0.3 ? RED : INK}`, transform: `rotate(${rot}deg)`, boxShadow: "0 6px 10px -6px rgba(0,0,0,0.4)" }}><div style={{ ...TXT, fontSize: 22, paddingLeft: 10, paddingTop: 7 }}>{(i % 31) + 1}</div></div>);
  }
  return (
    <Board label={lock > 0.1 ? "LOCKED · UNDO READY" : "ZIGZAG!"}>
      {cells}
      {wob > 0.5 && <div style={{ position: "absolute", right: 22, top: 24, padding: "4px 12px", borderRadius: 10, background: RED, color: "#fff", ...TXT, fontSize: 18, transform: `rotate(5deg)` }}>జిగ్‌జాగ్!</div>}
      <div style={{ position: "absolute", left: 238, top: 130, width: 120, height: 120, borderRadius: 60, background: "rgba(22,163,74,0.95)", boxShadow: "0 0 0 8px rgba(22,163,74,0.25), 0 18px 28px -10px rgba(0,60,20,0.6)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lock})`, opacity: cl(lock * 3) }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z" /></svg>
      </div>
      {lock > 0.6 && <div style={{ position: "absolute", left: 20, bottom: 14, padding: "5px 14px", borderRadius: 12, background: ESP, color: "#FFE9B8", fontFamily: UITE, fontWeight: 700, fontSize: 15 }}>↶ UNDO</div>}
    </Board>
  );
};

/** T06-02/03: Sunday stays Sunday */
export const StampGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T06-02"), b = TURN("T06-03");
  const hit = spring(K(f, b.f0 + 4, b.f0 + 24), 2.4), shake = Math.max(0, 1 - K(f, b.f0 + 22, b.f0 + 40)) * Math.sin(f * 2.2) * 4;
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  return (
    <Board label="DATE SANCTITY">
      <div style={{ position: "absolute", left: 40, top: 70, width: 520, transform: `translateX(${shake}px)` }}>
        {days.map((d, i) => (
          <div key={d} style={{ position: "absolute", left: i * 74, top: 0, width: 68, height: 150, borderRadius: 10, background: i === 6 ? "#FFE9B8" : "#fff", border: `2.5px solid ${i === 6 ? "#B45309" : INK}`, boxShadow: "0 8px 12px -8px rgba(0,0,0,0.45)" }}>
            <div style={{ textAlign: "center", fontFamily: UITE, fontWeight: 700, fontSize: 17, background: INK, color: "#fff", borderRadius: "6px 6px 0 0", padding: "3px 0" }}>{d}</div>
            <div style={{ textAlign: "center", ...TXT, fontSize: 46, marginTop: 20 }}>{25 + i}</div>
          </div>
        ))}
        {K(f, a.f0 + 30, a.f1) > 0 && <div style={{ position: "absolute", left: 76, top: 158, width: 200, padding: "6px 12px", borderRadius: 12, background: "#fff", border: "2px solid " + INK, ...TXT, fontSize: 17, opacity: ss(K(f, a.f0 + 30, a.f0 + 44)) * (1 - hit) }}>సోమవారం పెడితే సెలవు? 🤔</div>}
      </div>
      <div style={{ position: "absolute", left: 80, top: 206, padding: "10px 24px", borderRadius: 14, border: `6px solid ${GREEN}`, color: GREEN, background: "rgba(255,255,255,0.72)", fontFamily: F.heroWide, fontSize: 38, letterSpacing: 2, transform: `rotate(-7deg) scale(${lerp(2.6, 1, Math.min(1, hit))})`, opacity: cl(hit * 2), transformOrigin: "50% 50%", display: "flex", alignItems: "center", gap: 12 }}>
        <LockIcon color={GREEN} />LOCKED · <span style={{ fontFamily: F.te, fontWeight: 800, fontSize: 32 }}>తేదీ మారదు</span>
      </div>
    </Board>
  );
};

/** T07: one endless line becomes a clean stacked brand block */
export const TrainGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T07-01"), b = TURN("T07-02");
  const zip = eio(K(f, b.f0 + 40, b.f0 + 70)), col = eio(K(f, b.f0 + 66, b.f0 + 104));
  const x0 = lerp(26, -520, K(f, a.f0, a.f1)) * (1 - zip) + lerp(-520, 40, 0) * 0;
  return (
    <Board label={col > 0.3 ? "CLEAN BRANDING" : "THE LONG TRAIN"}>
      {col < 0.98 && (
        <div style={{ position: "absolute", left: 20 + x0 + 520 * zip, top: 150, whiteSpace: "nowrap", opacity: 1 - col, filter: zip > 0.05 && zip < 0.95 ? "blur(3px)" : undefined, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 34 }}>🚂</span>
          <span style={{ ...TXT, fontSize: 30, background: "#FFE9B8", padding: "4px 12px", borderRadius: 8 }}>షాప్ పేరు</span><span style={{ fontSize: 28 }}>●</span>
          <span style={{ ...TXT, fontSize: 30, background: "#fff", border: "2px solid " + INK, padding: "4px 12px", borderRadius: 8 }}>లోగో</span><span style={{ fontSize: 28 }}>●</span>
          <span style={{ ...TXT, fontSize: 30, background: "#E7F0FF", padding: "4px 12px", borderRadius: 8 }}>అడ్రస్ · ఫోన్ నంబర్ · …</span>
        </div>
      )}
      <div style={{ position: "absolute", left: 80, top: 84, width: 440, padding: "18px 22px", borderRadius: 18, background: "#fff", border: "2.5px solid " + INK, boxShadow: "0 18px 26px -12px rgba(0,0,0,0.45)", opacity: col, transform: `scale(${0.9 + 0.1 * col})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Img src={staticFile("calendar/logos/aitechapp.png")} style={{ width: 84, height: 84, objectFit: "contain" }} />
          <div style={{ fontFamily: "AnekTelugu, " + F.te, fontWeight: 800, fontSize: 40, lineHeight: 1.1 }}>మీ షాప్ పేరు</div>
        </div>
        <div style={{ height: 3, background: INK, margin: "14px 0 10px", opacity: 0.8 }} />
        <div style={{ fontFamily: F.te, fontWeight: 700, fontSize: 19, color: "#444" }}>చిరునామా · ఫోన్ నంబర్ (చిన్నగా, కింద)</div>
      </div>
    </Board>
  );
};

/** T08: a file NAME does not add pixels */
export const FileTagGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T08-01"), b = TURN("T08-02");
  const tag = spring(K(f, a.f0 + 40, a.f0 + 62), 2), wipe = eio(K(f, b.f0 + 18, b.f0 + 58));
  return (
    <Board label="NAME ≠ PIXELS">
      <div style={{ position: "absolute", left: 40, top: 64, width: 520, height: 250, borderRadius: 14, overflow: "hidden", background: "#fff", border: "2.5px solid " + INK }}>
        <Img src={staticFile("panch/jan_200.png")} style={{ position: "absolute", left: -120, top: -150, width: 760, height: 1013, imageRendering: "auto", filter: "blur(2.2px)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 520 * wipe, height: "100%", overflow: "hidden", borderRight: `4px solid ${GREEN}` }}>
          <Img src={staticFile("panch/jan_crop_dates_1200x600.png")} style={{ position: "absolute", left: 0, top: 0, width: 520, height: 260, maxWidth: "none" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 30, padding: "6px 14px", borderRadius: 10, background: RED, color: "#fff", fontFamily: F.mono, fontWeight: 700, fontSize: 22, transform: `rotate(-4deg) scale(${tag})`, opacity: 1 - wipe * 0.7, boxShadow: "0 8px 14px -6px rgba(0,0,0,0.5)" }}>4K_FINAL.jpg</div>
      {wipe > 0.8 && <div style={{ position: "absolute", right: 36, bottom: 14, padding: "6px 14px", borderRadius: 10, background: GREEN, color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 20, transform: `scale(${spring((wipe - 0.8) / 0.2)})` }}>4500 × 6000 px</div>}
    </Board>
  );
};

/** T09: an honest stopwatch - it sweeps, it shows no invented number */
export const StopwatchGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T09-02"), b = TURN("T09-03");
  const t = K(f, a.f0, b.f1), cs = 150;
  return (
    <Board label="REAL TIME, NOT A RECORD">
      <div style={{ position: "absolute", left: 200, top: 52, width: 200, height: 200, borderRadius: 100, background: "radial-gradient(circle at 50% 35%, #fff, #EFE3CF)", border: `6px solid ${ESP}`, boxShadow: "0 20px 30px -12px rgba(58,34,15,0.55)" }}>
        {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 94, top: 6, width: 4, height: i % 3 === 0 ? 16 : 9, background: ESP, transformOrigin: "2px 94px", transform: `rotate(${i * 30}deg)` }} />)}
        <div style={{ position: "absolute", left: 96, top: 22, width: 4, height: 80, background: ORANGE, borderRadius: 2, transformOrigin: "2px 78px", transform: `rotate(${t * 330 * 1.0}deg)` }} />
        <div style={{ position: "absolute", left: 90, top: 90, width: 16, height: 16, borderRadius: 8, background: ESP }} />
        <div style={{ position: "absolute", left: 82, top: -26, width: 32, height: 18, background: ESP, borderRadius: 5 }} />
      </div>
      <svg width="600" height="378" style={{ position: "absolute", left: 0, top: 0 }}><circle cx="300" cy="152" r="118" fill="none" stroke={GOLD} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 118}`} strokeDashoffset={2 * Math.PI * 118 * (1 - Math.min(1, ss(K(f, a.f0, a.f1)) * 0.82))} transform="rotate(-90 300 152)" opacity="0.9" /></svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 292, textAlign: "center", ...TXT, fontSize: 24, color: INK, opacity: ss(K(f, b.f0, b.f0 + 14)) }}>అసలు టైమ్ ఎంతో అదే చూపించు</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 292, textAlign: "center", ...TXT, fontSize: 24, color: INK, opacity: 1 - ss(K(f, b.f0, b.f0 + 10)) }}>లక్ష్యం: 60 సెకన్లు ⏱</div>
    </Board>
  );
};

/** T12: the gold trophy goes to the viewer who renamed and saved */
export const TrophyGag: React.FC<{ f: number }> = ({ f }) => {
  const a = TURN("T12-01"), b = TURN("T12-02");
  const rise = spring(K(f, a.f0 + 20, a.f0 + 60), 1.4), plate = ss(K(f, b.f0 + 30, b.f0 + 56));
  return (
    <Board label="GOLD TROPHY">
      <svg width="600" height="378" viewBox="0 0 600 378" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A0" /><stop offset="0.5" stopColor="#FFC247" /><stop offset="1" stopColor="#B7791F" /></linearGradient></defs>
        <g transform={`translate(300 ${300 - 60 * rise}) scale(${0.5 + 0.5 * rise})`} opacity={cl(rise * 2)}>
          <path d="M-70 -190 h140 v60 c0 52 -30 84 -70 92 c-40 -8 -70 -40 -70 -92 z" fill="url(#tg)" stroke="#8A5A10" strokeWidth="4" />
          <path d="M-70 -170 c-46 -2 -52 52 -4 70 M70 -170 c46 -2 52 52 4 70" fill="none" stroke="#B7791F" strokeWidth="10" strokeLinecap="round" />
          <rect x="-12" y="-40" width="24" height="46" fill="url(#tg)" stroke="#8A5A10" strokeWidth="3" /><rect x="-58" y="6" width="116" height="26" rx="8" fill="url(#tg)" stroke="#8A5A10" strokeWidth="4" />
          <path d="M-40 -170 l14 120" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.55" />
        </g>
        {Array.from({ length: 16 }).map((_, i) => { const t = K(f, a.f0 + 34, b.f1); return <rect key={i} x={300 + (rnd(i, 1) - 0.5) * 520 * ss(t)} y={30 + (rnd(i, 2)) * 220 * ss(t) + Math.sin(f * 0.2 + i) * 6} width="9" height="14" fill={[GOLD, ORANGE, GREEN, "#3B5BDB"][i % 4]} opacity={ss(t) * (1 - ss((t - 0.8) / 0.2))} transform={`rotate(${i * 40 + f * 4} ${300 + (rnd(i, 1) - 0.5) * 520 * ss(t)} ${30 + rnd(i, 2) * 220 * ss(t)})`} />; })}
      </svg>
      <div style={{ position: "absolute", left: 160, top: 300, width: 280, padding: "8px 0", textAlign: "center", borderRadius: 12, background: ESP, color: "#FFE9B8", ...TXT, fontSize: 22, opacity: plate, transform: `translateY(${(1 - plate) * 12}px)` }}>మన వ్యూయర్ 🏆</div>
    </Board>
  );
};
