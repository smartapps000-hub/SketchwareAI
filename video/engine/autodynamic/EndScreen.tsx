// v2.0.0 finale end screen (owner, 18 Dec 2026: "04:55-05:28 33 s finale end-screen: crisp 6-sheet finished grid + bold Telugu CTA badges"). It is the FOREGROUND of the last two
// scenes (S12A after the price / time chart, and S12B): the six real 2027 Christian sheets pop into a 3 x 2 grid on the left, one pop (and one CC0 `ui_pop`) each; the three
// call-to-action badges arrive on the right exactly on the words of C12-04 that name them: the free link in the description, "comment the number of the sheet you like (1-6)"
// and the teaser card for the next video (a traditional B&W panchangam, drawn in code from flat shapes: no third-party picture, no Telugu letters in this file).
// Every Telugu string comes from the assembly (`finale.badges[].text`, christian_script.py): this module draws only Latin text itself.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { clamp, pop, smooth } from './Anima';
import { BRAND, FONT } from './look';

export type FinaleBadge = { kind: 'link' | 'comment' | 'next'; text: string; start_f: number; matched_word?: boolean };
export type Finale = { start_f: number; end_f: number; pops: number[]; heading: string; badges: FinaleBadge[] };

const TE = 'NotoTelugu, UiJakarta, "DejaVu Sans", sans-serif';
const INK = BRAND.ink;
/** Design pixels of the end screen (1920 x 1080 canvas). The grid never goes below y 880 (the bare captions start at y 916), the heading stays under the glass-widget row. */
export const END_BOX = {
  heading: { x: 100, y: 138, w: 900 },
  grid: { x: 100, y: 206, cellW: 222, cellH: 296, gapX: 26, gapY: 24, cols: 3 },
  badges: { x: 1060, y: 230, w: 760, gap: 26 },
} as const;
/** Pixels the grid is shifted right while no badge is up: it stands centred ((1920 - grid width) / 2 - grid x), then glides to the left column. */
export const CENTER_SHIFT = Math.round((1920 - (3 * END_BOX.grid.cellW + 2 * END_BOX.grid.gapX)) / 2 - END_BOX.grid.x);
export const cellOf = (i: number): { x: number; y: number; w: number; h: number } => {
  const g = END_BOX.grid;
  return { x: g.x + (i % g.cols) * (g.cellW + g.gapX), y: g.y + Math.floor(i / g.cols) * (g.cellH + g.gapY), w: g.cellW, h: g.cellH };
};
export const endScreenBottom = (): number => cellOf(5).y + cellOf(5).h;   // for the layout test: must stay above the caption band

const src = (k: number) => staticFile(`plp-pages/christian_0${(k % 6) + 1}.jpg`);
const SHADOW = '0 20px 40px -14px rgba(17,17,20,0.34), 0 5px 12px rgba(17,17,20,0.14)';

const Sheet: React.FC<{ k: number; frame: number; at: number; fps: number }> = ({ k, frame, at, fps }) => {
  const u = clamp((frame - at) / (0.42 * fps));
  if (u <= 0.002) return null;
  const c = cellOf(k);
  const p = pop(u);
  const bob = Math.sin((frame / fps) * 0.95 + k * 1.3) * 3 * smooth(u);
  return (
    <div style={{ position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, opacity: Math.min(1, u * 2.4), translate: `0px ${(1 - p) * 60 + bob}px`, scale: `${0.6 + 0.4 * p}`, transformOrigin: '50% 60%' }}>
      <div style={{ width: c.w, height: c.h, borderRadius: 10, overflow: 'hidden', background: '#FFFFFF', boxShadow: SHADOW, border: '1px solid rgba(17,17,20,0.08)' }}>
        <Img src={src(k)} style={{ width: c.w, height: c.h, display: 'block' }} />
      </div>
      <div style={{ position: 'absolute', left: 9, top: 9, minWidth: 40, padding: '3px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.95)', fontFamily: FONT.tech, fontWeight: 700, fontSize: 20, color: INK, boxShadow: '0 4px 10px rgba(17,17,20,0.16)', textAlign: 'center' }}>{k + 1}/6</div>
    </div>
  );
};

/** A small black-and-white panchangam sheet drawn in flat shapes (the teaser of the next video). It carries no text of its own beyond "B&W". */
const BwSheet: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const cell = 5, rows = 6, cols = 7;
  const gx = (w - 28) / cols, gy = (h * 0.5) / rows;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', background: '#FFFFFF', borderRadius: 8, boxShadow: '0 8px 18px rgba(17,17,20,0.22)', border: '1.5px solid #D7D7DC' }}>
      <rect x={0} y={0} width={w} height={h * 0.2} rx={7} fill={INK} />
      <text x={w / 2} y={h * 0.14} textAnchor="middle" fontFamily={FONT.tech} fontWeight={700} fontSize={h * 0.095} fill="#FFFFFF" letterSpacing={2}>B&amp;W</text>
      <rect x={14} y={h * 0.25} width={w - 28} height={h * 0.07} rx={3} fill="none" stroke={INK} strokeWidth={1.6} />
      {Array.from({ length: rows }).map((_, r) => Array.from({ length: cols }).map((__, c) => (
        <rect key={`${r}-${c}`} x={14 + c * gx + 1} y={h * 0.36 + r * gy + 1} width={gx - 2} height={gy - 2} fill="none" stroke="#A7A7B0" strokeWidth={1} />
      )))}
      <circle cx={w / 2} cy={h * 0.9} r={cell * 1.4} fill={INK} />
    </svg>
  );
};

const Badge: React.FC<{ b: FinaleBadge; frame: number; fps: number; y: number }> = ({ b, frame, fps, y }) => {
  const u = (frame - b.start_f) / fps;
  if (u < -0.02) return null;
  const p = pop(clamp(u / 0.4));
  const base: React.CSSProperties = { position: 'absolute', left: END_BOX.badges.x, top: y, width: END_BOX.badges.w, opacity: clamp(u / 0.12), translate: `${(1 - p) * 90}px 0px`, scale: `${0.86 + 0.14 * p}`, transformOrigin: '0% 50%' };
  if (b.kind === 'link') {
    const nudge = Math.sin(Math.max(0, u - 0.5) * 5) * 3 * smooth((u - 0.5) / 0.3) * (1 - smooth((u - 2.4) / 0.6));
    return (
      <div style={{ ...base, display: 'flex', alignItems: 'center', gap: 20, padding: '20px 30px', borderRadius: 40, background: `linear-gradient(110deg, ${BRAND.orange}, ${BRAND.gold})`, boxShadow: '0 18px 36px -12px rgba(255,121,0,0.55), 0 5px 12px rgba(17,17,20,0.14)' }}>
        <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', translate: `0px ${nudge}px` }}><path d="M12 4 V16 M6 11 L12 17 L18 11 M5 21 H19" /></svg>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 42, lineHeight: 1.3, color: INK }}>{b.text}</div>
      </div>
    );
  }
  if (b.kind === 'comment') {
    return (
      <div style={{ ...base, padding: '20px 30px 22px', borderRadius: 34, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: '0 16px 34px -12px rgba(17,17,20,0.3), 0 4px 10px rgba(17,17,20,0.1)' }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 36, lineHeight: 1.3, color: INK }}>{b.text}</div>
        <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
          {[1, 2, 3, 4, 5, 6].map((n, i) => {
            const q = pop(clamp((u - 0.25 - i * 0.07) / 0.3));
            return <div key={n} style={{ width: 54, height: 54, borderRadius: 27, display: 'grid', placeItems: 'center', background: `linear-gradient(135deg, ${BRAND.orange}, ${BRAND.gold})`, fontFamily: FONT.tech, fontWeight: 700, fontSize: 28, color: INK, scale: `${0.4 + 0.6 * q}`, opacity: clamp(q * 2) }}>{n}</div>;
          })}
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...base, display: 'flex', alignItems: 'center', gap: 24, padding: '18px 28px 18px 18px', borderRadius: 34, background: '#FFFFFF', border: `2.5px solid ${INK}`, boxShadow: '0 16px 34px -12px rgba(17,17,20,0.34), 0 4px 10px rgba(17,17,20,0.12)' }}>
      <BwSheet w={118} h={156} />
      <div>
        <div style={{ fontFamily: FONT.tech, fontWeight: 700, fontSize: 19, letterSpacing: 4, color: BRAND.orange }}>NEXT VIDEO</div>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 38, lineHeight: 1.3, color: INK }}>{b.text}</div>
      </div>
    </div>
  );
};

export const EndScreen: React.FC<{ finale: Finale; frame: number; fps: number }> = ({ finale, frame, fps }) => {
  if (frame < finale.start_f - 2) return null;
  const k = smooth((frame - finale.start_f) / (0.25 * fps));
  const hp = pop(clamp((frame - finale.start_f - 0.05 * fps) / (0.4 * fps)));
  const byKind = (kind: string) => finale.badges.find((b) => b.kind === kind);
  const order = ['link', 'comment', 'next'].map(byKind).filter((b): b is FinaleBadge => !!b);
  // until the first badge arrives the sheet grid stands in the middle of the screen (no empty right half); on the first badge it glides to the left and makes room for the badge column
  const firstBadge = order.length ? order[0].start_f : Infinity;
  const shift = (1 - smooth((frame - firstBadge + 40) / (0.55 * fps))) * CENTER_SHIFT;   // the glide ends 7 frames before the badge appears
  const gaps = [0, 200, 440];   // slots: link 230-400, comment 430-640, next 670-860 (the caption band starts at 916)
  return (
    <div data-end-screen="1" style={{ position: 'absolute', inset: 0, opacity: k }}>
      <div style={{ position: 'absolute', inset: 0, translate: `${shift}px 0px` }}>
        <div style={{ position: 'absolute', left: END_BOX.heading.x, top: END_BOX.heading.y, width: END_BOX.heading.w, fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, letterSpacing: 1, color: INK, opacity: hp, translate: `0px ${(1 - hp) * 14}px` }}>
          <span style={{ color: BRAND.orange }}>{finale.heading.split(' · ')[0]}</span>{finale.heading.split(' · ').slice(1).map((s) => ` · ${s}`).join('')}
        </div>
        {finale.pops.map((pf, i) => <Sheet key={i} k={i} frame={frame} at={pf} fps={fps} />)}
      </div>
      {order.map((b, i) => <Badge key={b.kind} b={b} frame={frame} fps={fps} y={END_BOX.badges.y + gaps[i]} />)}
    </div>
  );
};
