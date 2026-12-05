// Kinetic captions: words rise 0.5 em out of an 8-22 px blur (ease-out-expo ~0.9 s, 60 ms stagger),
// wait at 18% (#D1D1D6), snap to 100% on the spoken syllable with a small UI-spring pop, and leave
// in reverse with blur. Focal words 1.35-1.75x Bold, setup words 1.0x Regular, display = Anton hero line (M13).
import React from "react";
import { C, F, TYPE } from "./tokens";
import { clamp01, easeOutExpo, sp, UI, ramp, drift } from "./motion";
import type { Layout, Line, Word } from "../data/videoData";

const POS: Record<Layout, React.CSSProperties> = {
  topLeft: { left: 150, top: 120, alignItems: "flex-start", textAlign: "left" },
  bottomLeft: { left: 150, bottom: 150, alignItems: "flex-start", textAlign: "left" },
  topRight: { right: 150, top: 120, alignItems: "flex-end", textAlign: "right" },
  bottomRight: { right: 150, bottom: 150, alignItems: "flex-end", textAlign: "right" },
  center: { left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center", textAlign: "center" },
  centerHigh: { left: 0, right: 0, top: 120, alignItems: "center", textAlign: "center" },
  centerLow: { left: 0, right: 0, bottom: 150, alignItems: "center", textAlign: "center" },
  leftMid: { left: 150, top: 0, bottom: 0, justifyContent: "center", alignItems: "flex-start", textAlign: "left" },
  rightMid: { right: 150, top: 0, bottom: 0, justifyContent: "center", alignItems: "flex-end", textAlign: "right" },
  // end lockup: three stacked rows right of the emblem
  lockupA: { left: 1010, top: 318, alignItems: "flex-start", textAlign: "left" },
  lockupB: { left: 1000, top: 396, alignItems: "flex-start", textAlign: "left" },
  lockupC: { left: 1010, top: 560, alignItems: "flex-start", textAlign: "left" },
};

const wordScale = (w: Word) =>
  w.scale ?? (w.role === "focal" ? TYPE.focal.scale : w.role === "display" ? 2.0 : TYPE.setup.scale);

const KWord: React.FC<{ w: Word; i: number; t: number; line: Line; base: number }> = ({ w, i, t, line, base }) => {
  const enterT = t - line.in - i * 0.06;
  const rise = easeOutExpo(enterT / 0.9);
  const blurIn = 8 + 14 * (w.role === "display" ? 1 : 0.4);
  const exitT = t - line.out + (line.words.length - 1 - i) * 0.03;
  const out = ramp(exitT, 0, 0.28, (x) => x * x);
  const spoken = t >= w.at;
  const snap = spoken ? sp(t - w.at, UI) : 0;
  const size = base * wordScale(w);
  const isDisplay = w.role === "display";
  const color = spoken ? (w.accent ? C.accent : C.ink) : C.inkUpcoming;
  // the reveal bar wipes in over 0.16 s ending on the syllable, the word turns light on it
  const bar = w.bar ? ramp(t, w.at - 0.16, 0.16, easeOutExpo) : 0;
  const pop = spoken ? 1 + 0.08 * (1 - snap) : 1;
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        marginRight: size * 0.24,
        fontFamily: isDisplay ? F.display : F.body,
        fontWeight: isDisplay ? 400 : w.role === "focal" ? 800 : 400,
        fontStyle: w.italic ? "italic" : "normal",
        fontSize: size,
        lineHeight: 1.02,
        letterSpacing: isDisplay ? size * 0.01 : w.role === "focal" ? -size * 0.025 : -size * 0.01,
        textTransform: isDisplay ? "uppercase" : "none",
        color: w.bar && bar > 0.6 ? C.canvas : color,
        opacity: clamp01(rise * 1.4) * (1 - out),
        translate: `0px ${(1 - rise) * size * 0.5 - out * size * 0.3}px`,
        filter: `blur(${(1 - rise) * blurIn + out * 12}px)`,
        scale: `${pop}`,
        // italic display words lean on a momentum bridge
        skewX: w.italic && isDisplay ? "-4deg" : undefined,
        padding: w.bar ? `0 ${size * 0.12}px` : undefined,
        zIndex: 1,
      } as React.CSSProperties}
    >
      {w.bar ? (
        <span
          style={{
            position: "absolute",
            left: 0,
            top: size * 0.12,
            bottom: size * 0.06,
            width: `${bar * 100}%`,
            background: C.ink,
            borderRadius: size * 0.06,
            zIndex: -1,
          }}
        />
      ) : null}
      {w.text}
    </span>
  );
};

export const KineticLine: React.FC<{ line: Line; t: number }> = ({ line, t }) => {
  if (t < line.in - 0.01 || t > line.out + 0.5) return null;
  const base = TYPE.base * (line.size ?? 1);
  const dx = drift(t, line.id + "x", 2.5);
  const dy = drift(t, line.id + "y", 2);
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        translate: `${dx}px ${dy}px`,
        ...POS[line.layout],
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", flexWrap: "nowrap", whiteSpace: "nowrap" }}>
        {line.words.map((w, i) => (
          <KWord key={i} w={w} i={i} t={t} line={line} base={base} />
        ))}
      </div>
    </div>
  );
};
