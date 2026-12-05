// Sketchware AI v2.1.8, coded (no screen recording): the real launcher icon redrawn from
// app/src/main/res/drawable/sw_launcher_{bg,fg}.xml, a borderless notch-free phone, and the app's
// screens (Home with the Honey-Drop bar, logic blocks, Java/XML editor, build result).
import React from "react";
import { C, F } from "./tokens";
import { clamp01, easeOutExpo, ramp, sp, UI } from "./motion";
import { JAVA_SAMPLE, PROJECTS, TOOLS, XML_SAMPLE } from "../data/videoData";

/** The launcher icon (108-unit adaptive canvas, safe zone 66). */
export const AppIcon: React.FC<{ size: number; glow?: number }> = ({ size, glow = 0 }) => (
  <svg width={size} height={size} viewBox="18 18 72 72" style={{ filter: glow ? `drop-shadow(0 0 ${glow}px rgba(244,81,30,0.55))` : undefined }}>
    <defs>
      <radialGradient id="ic-g1" cx="0.22" cy="0.8" r="0.75">
        <stop offset="0" stopColor="#F4511E" stopOpacity="0.7" />
        <stop offset="1" stopColor="#F4511E" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ic-g2" cx="0.85" cy="0.15" r="0.56">
        <stop offset="0" stopColor="#FFB619" stopOpacity="0.25" />
        <stop offset="1" stopColor="#FFB619" stopOpacity="0" />
      </radialGradient>
      <clipPath id="ic-clip">
        <rect x="18" y="18" width="72" height="72" rx="17" />
      </clipPath>
    </defs>
    <g clipPath="url(#ic-clip)">
      <rect x="0" y="0" width="108" height="108" fill="#0E0E11" />
      <rect x="0" y="0" width="108" height="108" fill="url(#ic-g1)" />
      <rect x="0" y="0" width="108" height="108" fill="url(#ic-g2)" />
      <path d="M38,26h32a12,12 0,0 1,12 12v32a12,12 0,0 1,-12 12h-32a12,12 0,0 1,-12 -12v-32a12,12 0,0 1,12 -12z" fill="#FFFFFF" fillOpacity="0.2" />
      <path d="M38,27h32a11,11 0,0 1,11 11v32a11,11 0,0 1,-11 11h-32a11,11 0,0 1,-11 -11v-32a11,11 0,0 1,11 -11z" fill="#1A1A1F" fillOpacity="0.9" />
      <path d="M31,33.5a8,8 0,0 1,7 -6.5h32a8,8 0,0 1,7 6.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M45,43.5L36.5,54L45,64.5" fill="none" stroke="#FFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M63,43.5L71.5,54L63,64.5" fill="none" stroke="#FFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M54,44.5C54.9,50.6 57.4,53.1 63.5,54C57.4,54.9 54.9,57.4 54,63.5C53.1,57.4 50.6,54.9 44.5,54C50.6,53.1 53.1,50.6 54,44.5Z" fill="#FF7A29" />
    </g>
  </svg>
);

export const PHONE = { w: 400, h: 840, r: 62, bezel: 11 } as const;

/** Borderless, notch-free phone. Children render inside the screen (378 x 818 at scale 1). */
export const Phone: React.FC<{ children?: React.ReactNode; sheen?: number; shadow?: boolean }> = ({
  children,
  sheen = 0,
  shadow = true,
}) => {
  const sw = PHONE.w - PHONE.bezel * 2;
  const sh = PHONE.h - PHONE.bezel * 2;
  return (
    <div
      style={{
        position: "relative",
        width: PHONE.w,
        height: PHONE.h,
        borderRadius: PHONE.r,
        background: "linear-gradient(145deg,#3A3B40 0%,#121215 40%,#2A2B30 100%)",
        boxShadow: shadow
          ? "0 50px 90px rgba(20,20,30,0.28), 0 12px 24px rgba(20,20,30,0.18), inset 0 0 0 2px rgba(255,255,255,0.08)"
          : "inset 0 0 0 2px rgba(255,255,255,0.08)",
      }}
    >
      <div style={{ position: "absolute", right: -4, top: 190, width: 4, height: 90, borderRadius: 2, background: "#2A2B30" }} />
      <div
        style={{
          position: "absolute",
          left: PHONE.bezel,
          top: PHONE.bezel,
          width: sw,
          height: sh,
          borderRadius: PHONE.r - PHONE.bezel,
          overflow: "hidden",
          background: C.appBg,
        }}
      >
        {children}
        {/* glass light sheen sweeping across the screen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen * 140 - 40}%, rgba(255,255,255,0.16) ${
              sheen * 140 - 25
            }%, rgba(255,255,255,0) ${sheen * 140 - 10}%)`,
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

const StatusBar: React.FC = () => (
  <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 28px 0", color: C.appText, fontFamily: F.body, fontSize: 15, fontWeight: 700 }}>
    <span>9:41</span>
    <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <svg width="18" height="12"><path d="M1 11h3V8H1zM6 11h3V5H6zM11 11h3V2h-3z" fill={C.appText} /></svg>
      <svg width="24" height="12"><rect x="0.5" y="0.5" width="20" height="11" rx="3" fill="none" stroke={C.appText} /><rect x="2" y="2" width="15" height="8" rx="2" fill={C.green} /></svg>
    </span>
  </div>
);

const Pill: React.FC<{ children: React.ReactNode; on?: boolean; small?: boolean }> = ({ children, on, small }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: small ? "3px 9px" : "5px 12px",
      borderRadius: 999,
      fontSize: small ? 11 : 13,
      fontWeight: 700,
      color: on ? "#fff" : C.appText2,
      background: on ? "linear-gradient(90deg,#D34115,#C64F14)" : "rgba(255,255,255,0.07)",
      border: on ? "none" : "1px solid rgba(255,255,255,0.12)",
    }}
  >
    {children}
  </span>
);

/** Home (v2.1.8): title, tool chips that light up as tools are injected, project cards, Honey-Drop bar. */
export const HomeScreen: React.FC<{ t: number; injected?: number[] }> = ({ t, injected = [] }) => (
  <div style={{ position: "absolute", inset: 0, fontFamily: F.body, color: C.appText, background: "radial-gradient(120% 60% at 0% 100%, rgba(244,81,30,0.22), rgba(11,11,13,0) 60%), #0B0B0D" }}>
    <StatusBar />
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "22px 24px 6px" }}>
      <AppIcon size={46} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.4 }}>Sketchware AI</div>
        <div style={{ fontSize: 12, color: C.appText2, fontWeight: 500 }}>Build Android apps on your phone</div>
      </div>
      <Pill on small>v2.1.8</Pill>
    </div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7, padding: "12px 22px 4px" }}>
      {TOOLS.map((tool, i) => {
        const at = injected[i];
        const on = at !== undefined && t >= at;
        const s = on ? sp(t - at, UI) : 0;
        return (
          <span
            key={tool.id}
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              padding: "5px 10px",
              borderRadius: 999,
              color: on ? "#fff" : "rgba(245,245,247,0.35)",
              background: on ? "rgba(244,81,30,0.9)" : "rgba(255,255,255,0.05)",
              border: on ? "1px solid rgba(255,184,119,0.8)" : "1px solid rgba(255,255,255,0.08)",
              scale: `${on ? 0.7 + 0.3 * s : 1}`,
              boxShadow: on ? `0 0 ${18 * (1 - clamp01((t - at) / 0.8))}px rgba(244,81,30,0.9)` : "none",
            }}
          >
            {on ? "✓ " : ""}
            {tool.label}
          </span>
        );
      })}
    </div>
    <div style={{ padding: "12px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
      {PROJECTS.map((p) => (
        <div
          key={p.mono}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: 14,
            borderRadius: 22,
            background: "linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03))",
            border: "1px solid rgba(255,255,255,0.09)",
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 15,
              background: `linear-gradient(140deg, ${p.hue}, #1A1A1F)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 18,
            }}
          >
            {p.mono}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
            <div style={{ fontSize: 11.5, color: C.appText2, marginTop: 3 }}>{p.pkg}</div>
          </div>
          <Pill small on={p.tag === "Public"}>
            {p.tag}
          </Pill>
        </div>
      ))}
    </div>
    <HoneyDropBar t={t} />
  </div>
);

export const HoneyDropBar: React.FC<{ t: number }> = ({ t }) => {
  const icons = ["⌂", "⟲", "+", "▶", "☰", "⚙"];
  return (
    <div
      style={{
        position: "absolute",
        left: 14,
        right: 14,
        bottom: 18,
        height: 70,
        borderRadius: 35,
        background: "rgba(28,28,32,0.92)",
        border: "1px solid rgba(255,255,255,0.1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      }}
    >
      {icons.map((ic, i) => (
        <div
          key={i}
          style={{
            width: i === 0 ? 50 : 40,
            height: i === 0 ? 50 : 40,
            borderRadius: 25,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: i === 0 ? 24 : 20,
            color: i === 0 ? "#fff" : C.appText2,
            background: i === 0 ? "radial-gradient(circle at 40% 35%, #FFD166, #FFB347 45%, #FF6D24 100%)" : "transparent",
            boxShadow: i === 0 ? `0 0 ${14 + 4 * Math.sin(t * 3)}px rgba(255,109,36,0.7)` : "none",
          }}
        >
          {ic}
        </div>
      ))}
    </div>
  );
};

// ---------- code editor -------------------------------------------------------------------------
const KW = /\b(public|private|protected|class|extends|void|super|new|return|import|final)\b/g;
const tokenize = (line: string): React.ReactNode[] => {
  // very small highlighter: strings, annotations, keywords, types, xml attrs
  const out: React.ReactNode[] = [];
  const re = /("[^"]*")|(@\w+)|(\b(?:public|private|protected|class|extends|void|super|new|return)\b)|(\b[A-Z][A-Za-z0-9]+\b)|(android:\w+|<\/?[\w.]+|\/>)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={k++}>{line.slice(last, m.index)}</span>);
    const color = m[1] ? "#A5E075" : m[2] ? "#FFB877" : m[3] ? "#FF7A29" : m[4] ? "#7CC4FF" : "#C6A0FF";
    out.push(
      <span key={k++} style={{ color, fontWeight: m[3] ? 700 : 400 }}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(<span key={k++}>{line.slice(last)}</span>);
  void KW;
  return out;
};

export const CodeCard: React.FC<{ title: string; lines: string[]; t: number; typeFrom?: number; width?: number; fontSize?: number }> = ({
  title,
  lines,
  t,
  typeFrom,
  width = 760,
  fontSize = 19,
}) => {
  const total = lines.join("\n").length;
  const shown = typeFrom === undefined ? total : Math.floor(clamp01((t - typeFrom) / 1.6) * total);
  let left = shown;
  return (
    <div
      style={{
        width,
        borderRadius: 26,
        background: "linear-gradient(180deg,#17171C,#0E0E12)",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 30px 60px rgba(20,20,30,0.25)",
        overflow: "hidden",
        fontFamily: F.mono,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        {["#E5484D", "#F5B301", "#22C55E"].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
        <span style={{ marginLeft: 10, color: C.appText2, fontFamily: F.body, fontWeight: 700, fontSize: 15 }}>{title}</span>
      </div>
      <div style={{ padding: "14px 0 18px" }}>
        {lines.map((ln, i) => {
          const vis = ln.slice(0, Math.max(0, left));
          left -= ln.length + 1;
          return (
            <div key={i} style={{ display: "flex", fontSize, lineHeight: 1.55, color: "#E8E8EC", whiteSpace: "pre" }}>
              <span style={{ width: 46, textAlign: "right", paddingRight: 14, color: "#55555E" }}>{i + 1}</span>
              <span>{tokenize(vis)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const JavaCard: React.FC<{ t: number; typeFrom?: number; width?: number }> = (p) => (
  <CodeCard title="MainActivity.java" lines={JAVA_SAMPLE} {...p} />
);
export const XmlCard: React.FC<{ t: number; typeFrom?: number; width?: number }> = (p) => (
  <CodeCard title="main.xml" lines={XML_SAMPLE} {...p} />
);

// ---------- logic blocks ------------------------------------------------------------------------
const Block: React.FC<{ color: string; children: React.ReactNode; hat?: boolean; indent?: number }> = ({ color, children, hat, indent = 0 }) => (
  <div
    style={{
      marginLeft: indent,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: hat ? "14px 18px 10px" : "9px 16px",
      borderRadius: hat ? "18px 18px 6px 6px" : 6,
      background: color,
      color: "#fff",
      fontWeight: 700,
      fontSize: 16,
      boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.18)",
    }}
  >
    {children}
  </div>
);
const Slot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: "#fff", color: "#1D1D1F", borderRadius: 12, padding: "2px 10px", fontWeight: 700, fontSize: 14 }}>{children}</span>
);

export const BlocksCard: React.FC<{ width?: number }> = ({ width = 560 }) => (
  <div
    style={{
      width,
      padding: 22,
      borderRadius: 26,
      background: "linear-gradient(180deg,#FFFFFF,#F1F1F4)",
      border: "1px solid rgba(0,0,0,0.06)",
      boxShadow: "0 30px 60px rgba(20,20,30,0.18)",
      fontFamily: F.body,
      display: "flex",
      flexDirection: "column",
      gap: 4,
      backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.08) 1.2px, transparent 1.3px)",
      backgroundSize: "22px 22px",
    }}
  >
    <Block color="#E8833A" hat>
      onCreate
    </Block>
    <Block color="#4C97FF" indent={14}>
      button1 <span style={{ opacity: 0.85 }}>setText</span> <Slot>Build APK</Slot>
    </Block>
    <Block color="#40BF4A" indent={14}>
      when button1 clicked
    </Block>
    <Block color="#9966FF" indent={28}>
      textview1 <span style={{ opacity: 0.85 }}>setText</span> <Slot>Built on my phone!</Slot>
    </Block>
    <Block color="#E8833A" indent={28}>
      Toast <Slot>Done</Slot>
    </Block>
  </div>
);

/** Build result card with a fill bar and a squish button. */
export const BuildCard: React.FC<{ t: number; tapAt: number; width?: number }> = ({ t, tapAt, width = 520 }) => {
  const press = t >= tapAt ? Math.sin(clamp01((t - tapAt) / 0.18) * Math.PI) : 0;
  const fill = ramp(t, tapAt + 0.1, 1.0, easeOutExpo);
  const done = fill >= 0.999;
  return (
    <div
      style={{
        width,
        padding: 26,
        borderRadius: 26,
        background: "linear-gradient(180deg,#17171C,#0E0E12)",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 30px 60px rgba(20,20,30,0.25)",
        fontFamily: F.body,
        color: C.appText,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800 }}>Run build</div>
      <div style={{ fontSize: 13, color: C.appText2, marginTop: 4 }}>aapt2 · ECJ · D8 · signed v1 + v2 + v3</div>
      <div style={{ height: 12, borderRadius: 6, background: "rgba(255,255,255,0.08)", marginTop: 18, overflow: "hidden" }}>
        <div
          style={{
            width: `${fill * 100}%`,
            height: "100%",
            background: done ? C.appGreen : "linear-gradient(90deg,#D34115,#FF7A29)",
            backgroundImage: done ? undefined : "linear-gradient(90deg,#D34115,#FF7A29)",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
        <span style={{ fontSize: 15, color: done ? C.appGreen : C.appText2, fontWeight: 700 }}>
          {done ? "✓ app-release.apk ready" : `${Math.round(fill * 100)}%`}
        </span>
        <span
          style={{
            padding: "10px 22px",
            borderRadius: 999,
            fontWeight: 800,
            fontSize: 15,
            color: "#fff",
            background: "linear-gradient(90deg,#D34115,#C64F14)",
            scale: `${1 - 0.08 * press}`,
          }}
        >
          Build APK
        </span>
      </div>
    </div>
  );
};

/** Translucent touch: circle appears, presses (squish), emits a ripple ring. */
export const Touch: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const u = t - at;
  if (u < -0.25 || u > 0.7) return null;
  const appear = clamp01((u + 0.25) / 0.2);
  const press = u >= 0 ? Math.sin(clamp01(u / 0.18) * Math.PI) : 0;
  const ring = clamp01(u / 0.55);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - 34,
          top: y - 34,
          width: 68,
          height: 68,
          borderRadius: 34,
          background: "rgba(255,255,255,0.5)",
          border: "2px solid rgba(255,255,255,0.85)",
          boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
          opacity: appear * (1 - ramp(u, 0.35, 0.3)),
          scale: `${1 - 0.18 * press}`,
        }}
      />
      {u >= 0 ? (
        <div
          style={{
            position: "absolute",
            left: x - 34 - ring * 60,
            top: y - 34 - ring * 60,
            width: 68 + ring * 120,
            height: 68 + ring * 120,
            borderRadius: 999,
            border: `3px solid rgba(255,255,255,${0.8 * (1 - ring)})`,
          }}
        />
      ) : null}
    </>
  );
};
