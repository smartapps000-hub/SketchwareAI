// The six "/effects" overlays (ORIGINAL implementations of the patterns the owner named; nothing is copied from a tool of that name):
//   spotlight      dims the studio around the active speaker (scolding / crying beats), capped so the off-white look and the caption stay readable
//   todo           a live checklist beside Samba: the steps tick green as he says them (the white feature chips, with a tick box)
//   apple-toggles  mobile switches that slide ON when the narration names the setting (grid-layer lock, 4K Ultra export)
//   glass-widgets  floating frosted-glass summary pills with a gentle drift
//   orbit          calendar / app previews circling the presenter during an intro
//   match-cut      the keyword stays locked in place while the picture behind it dissolves: a SOFT dissolve (>= 0.6 s), because the owner asked
//                  for no fast cuts (16 Dec 2026), which overrides the "fast" of the effect's original brief
// All timing is closed-form in the frame; the planning numbers live in AutoStageDirector.ts (tested).
import React from 'react';
import { Img, staticFile } from 'remotion';
import { MATCH_CUT_MIN_S, SPOT_DIM, matchCutVeil, orbitPos, todoState, toggleProgress } from './AutoStageDirector';
import { clamp, pop, smooth, stagger } from './Anima';
import { BRAND, FONT } from './look';

/** Dim veil behind the actors with a soft hole around the speaker. w = spotlightWeight() 0..1. */
export const SpotlightVeil: React.FC<{ w: number; cx: number; cy: number }> = ({ w, cx, cy }) =>
  w <= 0.01 ? null : (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(ellipse 520px 700px at ${cx}px ${cy}px, rgba(17,17,20,0) 0%, rgba(17,17,20,0) 34%, rgba(17,17,20,${(w * SPOT_DIM).toFixed(3)}) 100%)` }} />
  );

export type TodoItem = { text: string; start_f: number; end_f: number };
export const TodoList: React.FC<{ items: TodoItem[]; frame: number; fps: number; sceneStart: number; x: number; y: number; w: number; step?: number }> = ({ items, frame, fps, sceneStart, x, y, w, step = 100 }) => {
  const st = todoState(items.map((i) => i.start_f), frame, fps);
  const k = smooth((frame - sceneStart) / (0.4 * fps));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: k }}>
      <div style={{ fontFamily: FONT.tech, fontWeight: 700, fontSize: 15, letterSpacing: 3.6, color: BRAND.grey, margin: '0 0 8px 8px' }}>TO-DO · LIVE</div>
      {items.map((it, i) => {
        const p = pop(stagger(frame, sceneStart + 4, i, 8, 24));
        const s = st[i];
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 30 + i * step, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '12px 24px 12px 14px', borderRadius: 999, background: '#FFFFFF', border: '1px solid rgba(17,17,20,0.07)', boxShadow: '0 8px 22px rgba(17,17,20,0.10), 0 2px 5px rgba(17,17,20,0.06)', opacity: clamp(p * 2), transform: `translateX(${(1 - p) * -30}px)`, fontFamily: FONT.ui, fontWeight: 700, fontSize: 27, color: s.on ? BRAND.ink : '#5A5A63', maxWidth: w }}>
            <svg width={34} height={34} viewBox="0 0 34 34" style={{ flex: 'none' }}>
              <circle cx={17} cy={17} r={14} fill={s.on ? BRAND.green : '#FFFFFF'} stroke={s.on ? BRAND.green : '#B9B9C1'} strokeWidth={3} style={{ transformOrigin: '17px 17px', transform: `scale(${s.on ? 0.9 + 0.2 * pop(s.k) : 1})` }} />
              <path d="M9.5 17.5 L15 23 L25 11.5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={26} strokeDashoffset={26 * (1 - s.k)} />
            </svg>
            <span style={{ textDecoration: s.on ? 'none' : 'none' }}>{it.text.replace(/^\+\s*/, '')}</span>
          </div>
        );
      })}
    </div>
  );
};

export type ToggleItem = { label: string; start_f: number };
export const AppleToggles: React.FC<{ items: ToggleItem[]; frame: number; fps: number; sceneStart: number; x: number; y: number; w: number }> = ({ items, frame, fps, sceneStart, x, y, w }) => {
  const k = smooth((frame - sceneStart) / (0.4 * fps));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, padding: '10px 18px', borderRadius: 26, background: 'rgba(255,255,255,0.88)', border: '1px solid rgba(17,17,20,0.08)', boxShadow: '0 14px 34px rgba(17,17,20,0.14), 0 3px 8px rgba(17,17,20,0.07)', opacity: k, translate: `0px ${(1 - k) * 16}px` }}>
      {items.map((it, i) => {
        const p = toggleProgress(frame, it.start_f, fps), on = p > 0.5;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 62, borderTop: i ? '1px solid rgba(17,17,20,0.08)' : undefined }}>
            <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 25, color: BRAND.ink }}>{it.label}</div>
            <div style={{ position: 'relative', width: 66, height: 40, borderRadius: 20, background: on ? BRAND.green : '#D1D1D6', boxShadow: 'inset 0 0 0 1px rgba(17,17,20,0.06)' }}>
              <div style={{ position: 'absolute', left: 3 + 26 * Math.min(1.06, p), top: 3, width: 34, height: 34, borderRadius: 17, background: '#FFFFFF', boxShadow: '0 3px 7px rgba(17,17,20,0.28)' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const GlassWidgets: React.FC<{ texts: string[]; frame: number; fps: number; sceneStart: number; x: number; y: number; w: number; vertical?: boolean }> = ({ texts, frame, fps, sceneStart, x, y, w, vertical }) => {
  const t = frame / fps, gap = w / texts.length;
  return (
    <>
      {texts.map((s, i) => {
        const p = pop(stagger(frame, sceneStart + 6, i, 10, 28));
        return (
          <div key={i} style={{ position: 'absolute', left: (vertical ? x : x + i * gap) + Math.sin(t * 0.9 + i * 2) * 7, top: (vertical ? y + i * 78 : y) + Math.cos(t * 0.8 + i * 1.7) * 7, padding: '12px 26px', borderRadius: 999, background: 'rgba(255,255,255,0.58)', backdropFilter: 'blur(14px) saturate(1.4)', WebkitBackdropFilter: 'blur(14px) saturate(1.4)', border: '1.5px solid rgba(255,255,255,0.9)', boxShadow: '0 14px 34px rgba(17,17,20,0.14), inset 0 1px 0 rgba(255,255,255,0.9)', fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, color: BRAND.ink, whiteSpace: 'nowrap', opacity: clamp(p * 2), scale: `${0.7 + 0.3 * p}` }}>
            <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 6, background: `linear-gradient(135deg, ${BRAND.orange}, ${BRAND.gold})`, marginRight: 12 }} />{s}
          </div>
        );
      })}
    </>
  );
};

export type OrbitCard = { kind: 'page' | 'tile'; src?: string; label: string; tint: string };
export const ORBIT_CARDS: OrbitCard[] = [
  { kind: 'page', src: 'plp-pages/christian_01.jpg', label: 'Jan-Feb', tint: BRAND.orange },
  { kind: 'tile', label: 'Blocks', tint: '#5E8BC9' },
  { kind: 'page', src: 'plp-pages/christian_04.jpg', label: 'Jul-Aug', tint: BRAND.gold },
  { kind: 'tile', label: 'Build', tint: BRAND.green },
  { kind: 'page', src: 'plp-pages/christian_06.jpg', label: 'Nov-Dec', tint: '#E56F6F' },
];
export const OrbitPreviews: React.FC<{ frame: number; fps: number; sceneStart: number; cx: number; cy: number; rx?: number; ry?: number; cards?: OrbitCard[] }> = ({ frame, fps, sceneStart, cx, cy, rx = 340, ry = 300, cards = ORBIT_CARDS }) => {
  const t = frame / fps, k = smooth((frame - sceneStart) / (0.6 * fps));
  const placed = cards.map((c, i) => ({ c, ...orbitPos(i, cards.length, t, rx, ry) })).sort((a, b) => a.depth - b.depth);
  return (
    <>
      {placed.map(({ c, x, y, depth, scale }) => (
        <div key={c.label} style={{ position: 'absolute', left: cx + x - 52, top: cy + y - 70, width: 104, height: 140, opacity: k * (0.55 + 0.45 * depth), scale: `${scale * (0.8 + 0.2 * k)}`, rotate: `${Math.sin(t + x) * 4}deg`, borderRadius: 12, background: '#FFFFFF', border: `3px solid ${c.tint}`, boxShadow: `0 ${8 + 10 * depth}px ${16 + 14 * depth}px rgba(17,17,20,${0.12 + 0.12 * depth})`, overflow: 'hidden' }}>
          {c.kind === 'page' && c.src ? <Img src={staticFile(c.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} /> : (
            <div style={{ width: '100%', height: '100%', background: `linear-gradient(160deg, ${c.tint}33, #FFFFFF)`, display: 'grid', placeItems: 'center' }}>
              <div style={{ width: 46, height: 46, borderRadius: 14, background: c.tint }} />
            </div>
          )}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '3px 0', textAlign: 'center', background: 'rgba(255,255,255,0.92)', fontFamily: FONT.ui, fontWeight: 800, fontSize: 15, color: BRAND.ink }}>{c.label}</div>
        </div>
      ))}
    </>
  );
};

/** The match-cut: the keyword stays locked at the same spot and size while a soft veil dissolves the scene behind it. */
export const MatchCutVeil: React.FC<{ text: string; at: number; frame: number; fps: number; x: number; y: number }> = ({ text, at, frame, fps, x, y }) => {
  const v = matchCutVeil(frame, at, fps, Math.max(MATCH_CUT_MIN_S, 1.1));
  if (v <= 0.002) return null;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(245,245,247,${(0.72 * v).toFixed(3)})`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: x - 500, top: y - 130, width: 1000, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 210, letterSpacing: -6, color: BRAND.ink, opacity: Math.min(1, v * 1.6), lineHeight: 1 }}>{text}</div>
    </>
  );
};
