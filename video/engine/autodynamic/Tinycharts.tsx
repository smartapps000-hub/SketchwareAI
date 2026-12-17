// "Tinycharts" pattern (ORIGINAL implementation): small hand-drawn, animated comparison charts. Bars are sketched (wobbly outlines drawn on stroke by
// stroke, a marker fill that sweeps in), values count up, a hand-drawn arrow joins the two sides. Used for Rs 2,000 / 7 Days vs Rs 0 FREE / 2 Mins.
import React from 'react';
import { clamp, drawOn, pop, sketchPath, smooth, stagger, typed } from './Anima';
import { BRAND, FONT } from './look';

export type Bar = { label: string; value: string; big: string; ratio: number; color: string; ink: string };
export type ChartGroup = { title: string; bars: [Bar, Bar] };

export const PRICE_TIME: ChartGroup[] = [
  { title: 'WHAT IT COSTS', bars: [
    { label: 'Printing shop', value: 'Rs 2,000', big: '2000', ratio: 1, color: '#FFD0CC', ink: '#B42318' },
    { label: 'On your phone', value: 'Rs 0  FREE', big: '0', ratio: 0.045, color: '#BDEBD0', ink: BRAND.greenText },
  ] },
  { title: 'HOW LONG IT TAKES', bars: [
    { label: 'Outside', value: '7 Days', big: '7', ratio: 1, color: '#FFD9A8', ink: '#9A5200' },
    { label: 'With the app', value: '2 Mins', big: '2', ratio: 0.07, color: '#BDEBD0', ink: BRAND.greenText },
  ] },
];

const BAR_W = 150, BAR_H = 250;

/** v1.9.0 timings (owner's hard rule: "2 Mins" must render whole, the finished chart holds at least 1.5 s before it leaves, 17 Dec 2026). Seconds from the chart's start. */
export const CHART_GROUP_STEP_S = 0.5;     // the second group starts this long after the first
export const CHART_START_S = 0.35;         // the first bar starts after the card is in
export const CHART_BAR_S = 0.6;            // a bar grows and its value is typed out in this time (was 0.9 s: the value could still read "2 Mi" when the card left)
export const CHART_BAR_LAG_S = 0.35;       // the second bar of a group starts this long after the first
export const CHART_ARROW_LAG_S = 0.75;     // the hand-drawn arrow starts this long after its group
export const CHART_ARROW_S = 0.4;
export const CHART_HOLD_MIN_S = 1.5;       // the finished chart stays at least this long
export const CHART_LEAVE_S = 0.45;
/** Seconds from the start at which every bar, value and arrow of `groups` groups is complete. */
export const chartDoneS = (groups: number): number => CHART_START_S + (groups - 1) * CHART_GROUP_STEP_S + CHART_ARROW_LAG_S + CHART_ARROW_S;
/** The shortest card length (seconds) that lets the finished chart hold CHART_HOLD_MIN_S before it leaves. */
export const chartMinLenS = (groups: number): number => chartDoneS(groups) + CHART_HOLD_MIN_S + CHART_LEAVE_S;

const SketchBar: React.FC<{ b: Bar; u: number; x: number; baseY: number; seed: number }> = ({ b, u, x, baseY, seed }) => {
  const hgt = Math.max(14, BAR_H * b.ratio) * smooth(u);
  const top = baseY - hgt;
  const outline = sketchPath([[x, baseY], [x, top], [x + BAR_W, top], [x + BAR_W, baseY], [x - 4, baseY]], 2.2, seed);
  const len = 2 * hgt + BAR_W + BAR_W + 40;
  const hatch = Array.from({ length: Math.max(0, Math.floor(hgt / 18)) }).map((_, i) => `M${x + 6} ${baseY - 10 - i * 18} L${x + BAR_W - 6} ${baseY - 28 - i * 18}`).join(' ');
  return (
    <g>
      <rect x={x} y={top} width={BAR_W} height={hgt} fill={b.color} opacity={0.9} />
      <path d={hatch} stroke={b.ink} strokeWidth={2} opacity={0.18} fill="none" />
      <path d={outline} fill="none" stroke={BRAND.ink} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" style={drawOn(len, u)} />
    </g>
  );
};

export type ChartProps = { frame: number; start: number; end: number; fps: number; x: number; y: number; w: number; h: number; groups?: ChartGroup[] };

export const CompareChart: React.FC<ChartProps> = ({ frame, start, end, fps, x, y, w, h, groups = PRICE_TIME }) => {
  const u = (frame - start) / fps, len = (end - start) / fps;
  if (u < -0.05 || u > len + 0.4) return null;
  const enter = smooth(u / 0.3), leave = 1 - smooth((u - (len - CHART_LEAVE_S)) / CHART_LEAVE_S);
  const colW = w / groups.length;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: '0 24px 48px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.12)', overflow: 'hidden', opacity: enter * leave, scale: `${0.9 + 0.1 * enter}` }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        {groups.map((g, gi) => {
          const gx = gi * colW, baseY = h - 96;
          const t0 = CHART_START_S + gi * CHART_GROUP_STEP_S;
          const p0 = clamp((u - t0) / CHART_BAR_S), p1 = clamp((u - t0 - CHART_BAR_LAG_S) / CHART_BAR_S);
          const ax = gx + colW * 0.5 - BAR_W - 38, bx = gx + colW * 0.5 + 38;
          return (
            <g key={gi}>
              <text x={gx + colW / 2} y={58} textAnchor="middle" fontFamily={FONT.tech} fontWeight={700} fontSize={19} letterSpacing={4} fill={BRAND.grey}>{g.title}</text>
              <SketchBar b={g.bars[0]} u={p0} x={ax} baseY={baseY} seed={gi * 7 + 1} />
              <SketchBar b={g.bars[1]} u={p1} x={bx} baseY={baseY} seed={gi * 7 + 5} />
              <text x={ax + BAR_W / 2} y={baseY + 40} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={22} fill="#5A5A63">{g.bars[0].label}</text>
              <text x={bx + BAR_W / 2} y={baseY + 40} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={22} fill="#5A5A63">{g.bars[1].label}</text>
              <text x={ax + BAR_W / 2} y={baseY - BAR_H * g.bars[0].ratio * smooth(p0) - 18} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={40} fill={g.bars[0].ink} style={{ opacity: clamp(p0 * 2) }}>{typed(g.bars[0].value, p0)}</text>
              <text x={bx + BAR_W / 2} y={baseY - Math.max(14, BAR_H * g.bars[1].ratio) * smooth(p1) - 18} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={40} fill={g.bars[1].ink} style={{ opacity: clamp(p1 * 2), transform: `scale(${0.85 + 0.15 * pop(p1)})`, transformOrigin: `${bx + BAR_W / 2}px ${baseY}px` }}>{typed(g.bars[1].value, p1)}</text>
              {/* a hand-drawn arrow from the tall bar to the tiny one */}
              <path d={sketchPath([[ax + BAR_W + 4, baseY - BAR_H * 0.78], [ax + BAR_W + 26, baseY - BAR_H * 0.9], [bx - 6, baseY - BAR_H * 0.55]], 3, gi * 3 + 9)} fill="none" stroke={BRAND.orange} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={drawOn(150, clamp((u - t0 - CHART_ARROW_LAG_S) / CHART_ARROW_S))} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export { stagger };
