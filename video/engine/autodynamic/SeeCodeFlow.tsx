// "SeeCode" / "Anima" pattern (ORIGINAL implementation): a clean animated workflow diagram. The steps are plain data (a tiny code-like list), the
// layout turns it into rounded step cards joined by connectors that draw on, a dot that travels along them and a highlight that walks the steps.
// Used for ZArchiver -> Extract -> Open .plp -> 4K Ultra PNG, frame-synced to the narration.
import React from 'react';
import { clamp, drawOn, pop, smooth, stagger } from './Anima';
import { BRAND, FONT } from './look';

export type Step = { id: string; label: string; sub: string; icon: 'zip' | 'extract' | 'file' | 'image' };
export const CALENDAR_FLOW: Step[] = [
  { id: 'zarchiver', label: 'ZArchiver', sub: 'open the ZIP', icon: 'zip' },
  { id: 'extract', label: 'Extract', sub: '6 PLP files', icon: 'extract' },
  { id: 'open', label: 'Open .plp', sub: 'inside the app', icon: 'file' },
  { id: 'export', label: '4K Ultra PNG', sub: '300 DPI', icon: 'image' },
];

const Icon: React.FC<{ kind: Step['icon']; c: string }> = ({ kind, c }) => {
  const s = { fill: 'none', stroke: c, strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (kind) {
    case 'zip': return <g {...s}><rect x={-15} y={-18} width={30} height={36} rx={5} /><path d="M0 -18 V6 M-5 -10 H5 M-5 -3 H5" /><rect x={-5} y={6} width={10} height={9} rx={2} /></g>;
    case 'extract': return <g {...s}><path d="M-16 4 V16 H16 V4" /><path d="M0 -18 V8 M-8 0 L0 9 L8 0" /></g>;
    case 'file': return <g {...s}><path d="M-13 -18 H4 L14 -8 V18 H-13 Z" /><path d="M4 -18 V-8 H14" /><path d="M-6 3 H7 M-6 10 H7" /></g>;
    case 'image': return <g {...s}><rect x={-17} y={-15} width={34} height={30} rx={5} /><circle cx={-6} cy={-5} r={4} /><path d="M-17 12 L-4 1 L5 9 L11 3 L17 9" /></g>;
  }
};

export type FlowProps = { frame: number; start: number; end: number; fps: number; x: number; y: number; w: number; h: number; steps?: Step[]; title?: string };

export const WorkflowDiagram: React.FC<FlowProps> = ({ frame, start, end, fps, x, y, w, h, steps = CALENDAR_FLOW, title = 'THE WHOLE WORKFLOW' }) => {
  const u = (frame - start) / fps, len = (end - start) / fps;
  if (u < -0.05 || u > len + 0.4) return null;
  const enter = smooth(u / 0.3), leave = 1 - smooth((u - (len - 0.45)) / 0.45);
  const n = steps.length, pad = 40, cardW = (w - pad * 2 - (n - 1) * 56) / n, cardH = h - 112, cy = 72;
  const active = Math.min(n - 1, Math.floor(clamp((u - 0.5) / Math.max(0.5, len - 1.2)) * n));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: '0 24px 48px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.12)', overflow: 'hidden', opacity: enter * leave, scale: `${0.92 + 0.08 * enter}`, transformOrigin: '50% 0%' }}>
      <div style={{ position: 'absolute', left: 30, top: 16, fontFamily: FONT.tech, fontWeight: 700, fontSize: 15, letterSpacing: 3.4, color: BRAND.orange }}>{title}</div>
      <div style={{ position: 'absolute', right: 30, top: 16, fontFamily: FONT.mono, fontSize: 13, letterSpacing: 1.2, color: 'rgba(17,17,20,0.4)' }}>{steps.map((s) => s.id).join(' -> ')}</div>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        {steps.slice(0, -1).map((_, i) => {
          const x0 = pad + i * (cardW + 56) + cardW, x1 = x0 + 56, p = clamp((u - 0.35 - i * 0.35) / 0.4);
          const travelling = i === active - 1 || (i === active && false);
          return (
            <g key={i}>
              <path d={`M${x0 + 4} ${cy + cardH / 2} H${x1 - 4}`} stroke={BRAND.ink} strokeWidth={4} strokeLinecap="round" fill="none" style={drawOn(52, p)} opacity={0.85} />
              <path d={`M${x1 - 14} ${cy + cardH / 2 - 9} L${x1 - 3} ${cy + cardH / 2} L${x1 - 14} ${cy + cardH / 2 + 9}`} stroke={BRAND.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={p > 0.9 ? 1 : 0} />
              {travelling ? <circle cx={x0 + 4 + ((u * 1.6) % 1) * 46} cy={cy + cardH / 2} r={6} fill={BRAND.orange} /> : null}
            </g>
          );
        })}
        {steps.map((s, i) => {
          const px = pad + i * (cardW + 56), p = pop(stagger(frame, start + 0.3 * fps, i, 0.35 * fps, 0.45 * fps)), on = i <= active && u > 0.5;
          return (
            <g key={s.id} transform={`translate(${px + cardW / 2},${cy + cardH / 2}) scale(${0.7 + 0.3 * p}) translate(${-(px + cardW / 2)},${-(cy + cardH / 2)})`} opacity={clamp(p * 1.5)}>
              <rect x={px} y={cy} width={cardW} height={cardH} rx={22} fill={on ? '#FFF6E8' : '#F5F5F7'} stroke={on ? BRAND.orange : '#D6D6DB'} strokeWidth={on ? 4 : 2.5} />
              <g transform={`translate(${px + 44},${cy + cardH / 2})`}><Icon kind={s.icon} c={on ? BRAND.orange : '#5A5A63'} /></g>
              <text x={px + 82} y={cy + cardH / 2 - 4} fontFamily={FONT.ui} fontWeight={800} fontSize={25} fill={BRAND.ink}>{s.label}</text>
              <text x={px + 82} y={cy + cardH / 2 + 24} fontFamily={FONT.mono} fontWeight={700} fontSize={15} fill="#5A5A63">{`0${i + 1} · ${s.sub}`}</text>
              {on && i === active ? <circle cx={px + cardW - 22} cy={cy + 22} r={8} fill={BRAND.green} /> : null}
              {on && i < active ? <path d={`M${px + cardW - 30} ${cy + 22} l6 7 l12 -14`} stroke={BRAND.green} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
