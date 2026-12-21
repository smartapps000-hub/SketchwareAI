import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { F } from "../engine/tokens";
import { cl, DRAFT, eo, GOLD, GREEN, INK, ORANGE, spring, ss, TLN, TURN, W, H, ZIP_PASSWORD, ESP, UITE } from "./common";

const GlassPill: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", borderRadius: 999, background: "linear-gradient(160deg, rgba(255,252,246,0.94), rgba(246,237,223,0.84))", border: "1.5px solid rgba(140,92,42,0.45)", boxShadow: "0 10px 18px -8px rgba(70,40,15,0.45), inset 0 1.5px 0 rgba(255,255,255,1)", ...style }}>{children}</div>
);

// ---------------------------------------------------------------- 3-round progress tracker (top-left). Ticks only for what the video has actually shown.
const ROUNDS = [
  { k: "R1", label: "Text", live: ["T07-01", "T07-03"], done: "T07-03" },
  { k: "R2", label: "Grid Lock", live: ["T04-01", "T06-04"], done: "T06-04" },
  { k: "R3", label: "Export", live: ["T08-01", "T09-03"], done: "T09-03" },
] as const;
export const Tracker: React.FC<{ f: number }> = ({ f }) => {
  const show = ss((f - TURN("T01-03").f0 + 6) / 14) * (1 - ss((f - TURN("T12-03").f0) / 12));
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 22, top: 16, display: "flex", gap: 8, opacity: show, transform: `translateY(${(1 - show) * -8}px)` }}>
      {ROUNDS.map((r, i) => {
        const a = TURN(r.live[0]).f0, b = TURN(r.live[1]).f1, d = TURN(r.done).f1;
        const state = f >= d ? "done" : f >= a ? "live" : "wait";
        const pulse = state === "live" ? 0.5 + 0.5 * Math.sin(f * 0.22) : 0;
        const intro = f >= TURN("T01-03").f0 + 90 + i * 16 ? 1 : 0.55;
        return (
          <div key={r.k} style={{ position: "relative", height: 34, padding: "0 14px 0 10px", display: "flex", alignItems: "center", gap: 8, borderRadius: 999, opacity: intro,
            background: state === "done" ? "linear-gradient(160deg, #F0FFF5, #DDF5E5)" : "linear-gradient(160deg, rgba(255,252,246,0.94), rgba(246,237,223,0.84))",
            border: `1.5px solid ${state === "done" ? GREEN : state === "live" ? ORANGE : "rgba(140,92,42,0.35)"}`,
            boxShadow: state === "live" ? `0 0 ${8 + 8 * pulse}px rgba(255,121,0,0.45), 0 8px 14px -8px rgba(70,40,15,0.4)` : "0 8px 14px -8px rgba(70,40,15,0.35)" }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: state === "done" ? GREEN : state === "live" ? ORANGE : "rgba(140,92,42,0.28)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 12 }}>
              {state === "done" ? "✓" : i + 1}
            </div>
            <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 14, color: INK, letterSpacing: 0.2 }}>{r.k} <span style={{ fontWeight: 600, color: "#5A4630" }}>{r.label}</span></div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- kinetic Roman-Telugu captions (2-5 words, masked baseline slide-up, safe bottom margin)
export const Captions: React.FC<{ f: number; hidden?: boolean }> = ({ f, hidden }) => {
  if (hidden) return null;
  const t = TLN.turns.find((x) => f >= x.f0 - 2 && f <= x.f1 + 6);
  if (!t) return null;
  const c = t.cap.find((q, i) => f >= q[0] && (f < q[1] || i === t.cap.length - 1));
  if (!c) return null;
  const k = eo((f - c[0]) / 6);
  const out = 1 - ss((f - (t.f1 + 2)) / 5);
  const big = c[2].length <= 14;
  const fs = big ? 40 : c[2].length <= 22 ? 36 : 31;
  const tint = t.spk === "A" ? "#B45309" : t.spk === "B" ? "#1D4ED8" : INK;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 38, display: "flex", justifyContent: "center", opacity: out, pointerEvents: "none" }}>
      <div style={{ position: "relative", padding: "7px 22px 9px", borderRadius: 18, background: "rgba(255,255,255,0.94)", border: "1.5px solid rgba(17,17,20,0.10)", boxShadow: "0 10px 20px -10px rgba(40,24,10,0.45)" }}>
        <div style={{ overflow: "hidden", height: fs * 1.25 }}>
          <div style={{ transform: `translateY(${(1 - k) * 100}%)`, fontFamily: F.body, fontWeight: 800, fontSize: fs, lineHeight: 1.25, color: INK, letterSpacing: 0.2, whiteSpace: "nowrap" }}>
            <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 5, background: tint, marginRight: 12, verticalAlign: "middle", transform: "translateY(-3px)" }} />
            {c[2]}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PendingVO: React.FC<{ f: number }> = ({ f }) => {
  const t = TLN.turns.find((x) => f >= x.f0 && f < x.f1);
  if (!DRAFT || !t || t.measured) return null;
  return (
    <div style={{ position: "absolute", right: 20, top: 16, height: 30, padding: "0 13px", borderRadius: 8, display: "flex", alignItems: "center", gap: 8, background: "rgba(58,42,28,0.88)", color: "#FFF3DA", fontFamily: UITE, fontWeight: 700, fontSize: 13, letterSpacing: 1.4 }}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: GOLD, opacity: 0.6 + 0.4 * Math.sin(f * 0.2) }} />PENDING VO · {t.id}
    </div>
  );
};

// ---------------------------------------------------------------- ZIP password card (two displays: T03-03 and T11-01)
export const PasswordCard: React.FC<{ f: number; x?: number; y?: number }> = ({ f, x = 868, y = 250 }) => {
  const p = TLN.pw.find((q) => f >= q.f0 - 6 && f <= q.f1 + 8);
  if (!p) return null;
  const k = spring((f - p.f0) / 10, 1.3) * (1 - ss((f - p.f1) / 8));
  const slot = ZIP_PASSWORD === null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 372, transform: `scale(${0.8 + 0.2 * k})`, transformOrigin: "50% 0%", opacity: cl(k * 1.4) }}>
      <div style={{ position: "relative", padding: "30px 22px 22px", borderRadius: 22, background: "linear-gradient(160deg, #FFFDF8, #F3E8D6)", border: "2px solid #6B4A2A", boxShadow: "0 28px 40px -16px rgba(58,34,15,0.6), 0 8px 14px -6px rgba(58,34,15,0.3), inset 0 1.5px 0 #fff" }}>
        <div style={{ position: "absolute", left: 18, top: -15, height: 30, padding: "0 14px", borderRadius: 15, background: ESP, color: "#FFE9B8", fontFamily: UITE, fontWeight: 700, fontSize: 14, letterSpacing: 1.6, display: "flex", alignItems: "center" }}>{p.badge}</div>
        <div style={{ fontFamily: F.te, fontWeight: 800, fontSize: 18, color: "#6B4A2A", marginBottom: 8 }}>జిప్ పాస్‌వర్డ్ · ZIP password</div>
        <div style={{ borderRadius: 12, background: ESP, padding: slot ? "12px 14px" : "14px 14px", textAlign: "center", color: slot ? "#FFC247" : "#FFF7E6", fontFamily: F.mono, fontWeight: 700, fontSize: slot ? 18 : 30, lineHeight: 1.25, letterSpacing: slot ? 0.5 : 1.2, wordBreak: "break-all", userSelect: "text" }}>
          {slot ? <>PASSWORD SLOT —<br />SET BWCAL_ZIP_PASSWORD</> : ZIP_PASSWORD}
        </div>
        <div style={{ marginTop: 8, fontFamily: F.ui, fontWeight: 600, fontSize: 12.5, color: "#7A5C3A" }}>{slot ? "draft preview only: the real password is read from the environment at render time" : "case-sensitive · exactly as shown"}</div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- T06-05: i-Card pointer (top-right) + comment bubble
export const ICardPointer: React.FC<{ f: number }> = ({ f }) => {
  const { f0, f1 } = TLN.icard;
  if (f < f0 - 8 || f > f1) return null;
  const k = spring((f - f0) / 12, 1.2) * (1 - ss((f - (f1 - 14)) / 14));
  const bob = Math.sin(f * 0.18) * 4;
  return (
    <>
      <div style={{ position: "absolute", right: 24, top: 58, width: 440, opacity: cl(k * 1.5), transform: `translate(${(1 - k) * 60}px, 0)` }}>
        <GlassPill style={{ position: "relative", borderRadius: 26, padding: "12px 20px 13px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: INK, color: "#fff", fontFamily: F.story, fontStyle: "italic", fontWeight: 700, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>i</div>
          <div>
            <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 19, color: INK, lineHeight: 1.15 }}>Christian Calendar 2027</div>
            <div style={{ fontFamily: F.te, fontWeight: 700, fontSize: 15, color: "#6B4A2A", lineHeight: 1.35 }}>లింక్ కింద డిస్క్రిప్షన్‌లో + పైన i-Card</div>
          </div>
        </GlassPill>
        <svg width="70" height="64" style={{ position: "absolute", right: 14, top: -56 + bob, overflow: "visible" }} viewBox="0 0 70 64"><path d="M10 58 C 30 52, 50 36, 58 8" fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" strokeDasharray="1 9" /><path d="M46 12 L58 6 L62 20" fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ position: "absolute", right: 48, top: 142 + bob * 0.4, opacity: cl((k - 0.4) * 2.2), transform: `scale(${0.6 + 0.4 * cl((k - 0.4) * 2.2)})` }}>
        <svg width="70" height="62" viewBox="0 0 70 62"><path d="M8 6 h54 a6 6 0 0 1 6 6 v28 a6 6 0 0 1 -6 6 h-30 l-14 12 v-12 h-10 a6 6 0 0 1 -6 -6 v-28 a6 6 0 0 1 6 -6z" fill="#fff" stroke="#8C5C2A" strokeWidth="2.5" /><circle cx="22" cy="26" r="3.6" fill={ORANGE} /><circle cx="35" cy="26" r="3.6" fill={ORANGE} /><circle cx="48" cy="26" r="3.6" fill={ORANGE} /></svg>
      </div>
    </>
  );
};

export const ReactionBadge: React.FC<{ f: number }> = ({ f }) => null;
export { GlassPill };
