// ------------------------------------------------------------------ shot 4 (v5): 360-degree build-in of the REAL Jan V10 sheet
// Every piece below is cut out of the owner's own 4500 x 6000 January PNG (scripts: scratchpad v5/build_asm.py + build_sprites.py): each ink pixel belongs to exactly
// one piece, the pieces are white-with-alpha sprites (area-averaged to 504 x 672, cumulative rounding so that the sum is exact) added with `plus-lighter` in an isolated
// group that is turned black (`brightness(0)`) over a white paper card. At the lock every piece sits at its own integer position with no transform: the result is the
// real sheet, nothing is redrawn. Pieces: 4 border sides, 4 header frames, 7 weekday boxes, the festival box, 31 date cells, 4 icons, 31 + 7 + 1 text blocks, 3 footer
// parts, 8 header parts.
type AsmPiece = { key: string; kind: string; step: number; rect: [number, number, number, number]; full: number[]; ink: number };
const ASM = (asmData as unknown as { scale: number; w: number; h: number; pieces: AsmPiece[] });
const AW = ASM.w, AH = ASM.h, AS = ASM.scale;
const CARD_L = Math.round((W - AW) / 2), CARD_T = 24;
const DIRS: [number, number][] = [[-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, -1], [1, 1], [-1, 1]];
const eo4 = (x: number) => 1 - Math.pow(1 - cl(x), 4);
const eoBack = (x: number) => { const t = cl(x) - 1, c = 1.7; return 1 + (c + 1) * t * t * t + c * t * t; };
type Anim = { a: number; dur: number; dx: number; dy: number; rot: number; s0: number; mode: "fly" | "pop" | "snap" };
const ANIMS: Record<string, Anim> = (() => {
  const out: Record<string, Anim> = {};
  const byStep: Record<number, AsmPiece[]> = {};
  for (const p of ASM.pieces) (byStep[p.step] ||= []).push(p);
  const order = (s: number, ps: AsmPiece[]) => {
    if (s === 1) { const o = ["b_T", "b_R", "b_B", "b_L"]; return ps.sort((a, b) => o.indexOf(a.key) - o.indexOf(b.key)); }
    if (s === 7) { const o = ["h_strip", "h_hbox_l", "h_hbox_r", "h_logo", "h_title", "h_official", "h_year", "h_month"]; return ps.sort((a, b) => o.indexOf(a.key) - o.indexOf(b.key)); }
    return ps.sort((a, b) => (a.full[1] - b.full[1]) || (a.full[0] - b.full[0]));
  };
  for (const sKey of Object.keys(byStep)) {
    const s = Number(sKey);
    const ps = order(s, byStep[s]);
    const [t0, t1] = TL.asm.steps[s - 1];
    const n = ps.length;
    ps.forEach((p, i) => {
      const dur = s === 1 ? (t1 - t0) * 0.85 : s === 3 ? 6.5 : s === 5 ? 5.5 : s === 4 ? 6 : s === 6 ? (t1 - t0) * 0.7 : s === 7 ? (t1 - t0) * 0.62 : 5.5;
      const a = n > 1 ? t0 + (t1 - t0 - dur) * (i / (n - 1)) : t0;
      let dx = 0, dy = 0, rot = 0, s0 = 1, mode: Anim["mode"] = "fly";
      const cx = p.rect[0] + p.rect[2] / 2, cy = p.rect[1] + p.rect[3] / 2;
      if (s === 1) { const d = p.key === "b_T" ? [0, -300] : p.key === "b_B" ? [0, 300] : p.key === "b_L" ? [-300, 0] : [300, 0]; dx = d[0]; dy = d[1]; }
      else if (s === 2) { const th = (i * 137.5 + 20) * Math.PI / 180; dx = Math.cos(th) * 210; dy = Math.sin(th) * 210; s0 = 0.92; rot = (i % 2 ? 1 : -1) * 4; }
      else if (s === 3) { const d = DIRS[(Math.round(cy / 10) * 3 + Math.round(cx / 10) * 5) % 8 < 0 ? 0 : (Math.round(cy / 10) * 3 + Math.round(cx / 10) * 5) % 8]; const k = Math.hypot(d[0], d[1]); dx = d[0] / k * 240; dy = d[1] / k * 240; s0 = 0.86; rot = (i % 2 ? 1 : -1) * 7; }
      else if (s === 4) { mode = "pop"; }
      else if (s === 5) { mode = "snap"; s0 = 1.38; dy = -8; }
      else if (s === 6) { dy = 170; s0 = 1; }
      else if (s === 7) { dy = -120; s0 = p.key === "h_month" || p.key === "h_year" ? 1.14 : 1; }
      out[p.key] = { a, dur, dx, dy, rot, s0, mode };
    });
  }
  return out;
})();

const pieceStyle = (p: AsmPiece, f: number): React.CSSProperties => {
  const A = ANIMS[p.key];
  const base: React.CSSProperties = { position: "absolute", left: p.rect[0], top: p.rect[1], width: p.rect[2], height: p.rect[3], mixBlendMode: "plus-lighter" as const, willChange: "auto" };
  const k = (f - A.a) / A.dur;
  if (k >= 1) return base;                 // locked: identity, own integer position
  if (k <= 0) return { ...base, opacity: 0 };
  if (A.mode === "pop") { const sc = k < 0.55 ? lerp(0, 1.3, eo(k / 0.55)) : lerp(1.3, 1, ss((k - 0.55) / 0.45)); return { ...base, opacity: cl(k * 5), transform: `scale(${sc})`, transformOrigin: "50% 50%" }; }
  if (A.mode === "snap") { const e = eo4(k); return { ...base, opacity: cl(k * 4.5), transform: `translate(0px, ${(1 - e) * A.dy}px) scale(${lerp(A.s0, 1, e)})`, transformOrigin: "50% 50%" }; }
  const e = eo4(k);
  return { ...base, opacity: cl(k * 3.2), transform: `translate(${(1 - e) * A.dx}px, ${(1 - e) * A.dy}px) rotate(${(1 - e) * A.rot}deg) scale(${lerp(A.s0, 1, e)})`, transformOrigin: "50% 50%" };
};

const Chip: React.FC<{ f: number; at: number; x: number; y: number; w: number; text: string; tint: string; lock?: boolean; side: "l" | "r" }> = ({ f, at, x, y, w, text, tint, lock, side }) => {
  if (f < at) return null;
  const p = pop(clamp((f - at) / 7));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 54, transform: `scale(${0.72 + 0.28 * p}) translateX(${(1 - clamp(p)) * (side === "r" ? 26 : -26)}px)`, transformOrigin: side === "r" ? "0% 50%" : "100% 50%", opacity: clamp(p * 1.7) }}>
      <GlassCard style={{ inset: 0, borderRadius: 18, border: `2px solid ${tint}B0`, boxShadow: "0 18px 28px -12px rgba(70,40,15,0.55), 0 6px 12px -4px rgba(70,40,15,0.28), inset 0 1.5px 0 rgba(255,255,255,1)" }} />
      <div style={{ position: "absolute", left: 18, right: lock ? 46 : 16, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 11 }}>
        <div style={{ width: 13, height: 13, borderRadius: 7, background: tint, boxShadow: `0 0 9px ${tint}88`, flex: "none" }} />
        <div style={{ fontFamily: F.te, fontWeight: 800, fontSize: 30, lineHeight: 1.25, color: INK, whiteSpace: "nowrap" }}>{text}</div>
      </div>
      {lock ? <div style={{ position: "absolute", right: 12, top: 12, transform: "scale(0.78)", transformOrigin: "100% 0%" }}><LockIcon color={tint} /></div> : null}
    </div>
  );
};

/** target rectangles on the locked sheet (screen px) the three callouts point at */
const rectOf = (key: string, pad: number) => { const p = ASM.pieces.find((q) => q.key === key)!; return { x: CARD_L + p.rect[0] - pad, y: CARD_T + p.rect[1] - pad, w: p.rect[2] + 2 * pad, h: p.rect[3] + 2 * pad }; };
const Callouts: React.FC<{ f: number }> = ({ f }) => {
  const [c0, c1, c2] = TL.asm.callouts;
  const logo = rectOf("h_logo", 5), title = rectOf("h_title", 5);
  const grid = { x: CARD_L + 875 * AS - 4, y: CARD_T + 1500 * AS - 4, w: (4318 - 875) * AS + 8, h: (5350 - 1500) * AS + 8 };
  const one = (at: number, r: { x: number; y: number; w: number; h: number }, tint: string, d: string, ax: number, ay: number) => {
    if (f < at) return null;
    const line = ss((f - at) / 6), fade = 0.9 - 0.3 * ss((f - at - 8) / 8);
    return (
      <>
        <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, border: `2.5px solid ${tint}`, borderRadius: 7, opacity: fade * clamp((f - at) / 3), boxShadow: `0 0 0 3px ${tint}22, 0 0 14px ${tint}55`, pointerEvents: "none" }} />
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", filter: "drop-shadow(0 2px 3px rgba(70,40,15,0.3))" }}>
          <path d={d} fill="none" stroke={tint} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
          <circle cx={ax} cy={ay} r={6.5 * pop(clamp((f - at) / 5))} fill={tint} stroke="#FFFFFF" strokeWidth={2} />
        </svg>
      </>
    );
  };
  const ly = Math.round(logo.y + logo.h / 2), gy = Math.round(grid.y + grid.h / 2), tx = Math.round(title.x + title.w / 2);
  const CHIP_R = CARD_L + AW + 40;
  return (
    <>
      {one(c0, logo, "#E5484D", `M ${CARD_L - 34} ${ly} L ${logo.x} ${ly}`, logo.x, ly)}
      {one(c1, title, "#FF7900", `M ${CHIP_R} 46 L ${tx} 46 L ${tx} ${title.y}`, tx, title.y)}
      {one(c2, grid, "#16A34A", `M ${CHIP_R} ${gy} L ${grid.x + grid.w} ${gy}`, grid.x + grid.w, gy)}
      <Chip f={f} at={c0} x={CARD_L - 34 - 214} y={ly - 27} w={214} text="మీ లోగో" tint="#E5484D" side="l" />
      <Chip f={f} at={c1} x={CHIP_R} y={46 - 27} w={214} text="మీ పేరు" tint="#FF7900" side="r" />
      <Chip f={f} at={c2} x={CHIP_R} y={gy - 27} w={262} text="తేదీలు లాక్" tint="#16A34A" lock side="r" />
    </>
  );
};

const Assembly: React.FC<{ f: number; verify?: boolean }> = ({ f, verify }) => {
  const card = eo((f - TL.asm.card[0]) / (TL.asm.card[1] - TL.asm.card[0]));
  const [s0, s1] = TL.asm.sheen;
  const sh = (f - s0) / (s1 - s0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: CARD_L, top: CARD_T, width: AW, height: AH, background: "#FFFFFF", opacity: card, transform: `scale(${lerp(0.94, 1, card)})`, boxShadow: "0 34px 50px -20px rgba(70,40,15,0.55), 0 9px 18px -6px rgba(70,40,15,0.30)" }} />
      <div style={{ position: "absolute", left: CARD_L, top: CARD_T, width: AW, height: AH, isolation: "isolate", filter: "brightness(0)" }}>
        {ASM.pieces.map((p) => (
          <Img key={p.key} src={staticFile(`calendar/asm/${p.key}.png`)} style={pieceStyle(p, f)} />
        ))}
      </div>
      {!verify && sh > 0 && sh < 1 && (
        <div style={{ position: "absolute", left: CARD_L, top: CARD_T, width: AW, height: AH, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: lerp(-360, AW + 140, ss(sh)), top: -80, width: 220, height: AH + 160, transform: "skewX(-18deg)", background: "linear-gradient(90deg, rgba(255,214,150,0), rgba(255,206,130,0.20) 46%, rgba(255,240,205,0.16) 56%, rgba(255,214,150,0))" }} />
        </div>
      )}
      {!verify && <Callouts f={f} />}
    </AbsoluteFill>
  );
};
