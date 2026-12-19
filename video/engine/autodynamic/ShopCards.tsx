// The opening's two crisis props (owner's cleanup spec, 16 Dec 2026): the client's urgent order as chat bubbles, and the outside shop's 2,000-rupee
// thermal receipt. Both are ILLUSTRATIVE and drawn in code (a made-up shop and a made-up chat, labelled as such): no real brand, person or number.
import React from 'react';
import { clamp, pop, smooth, stagger, typed } from './Anima';
import { BRAND, FONT } from './look';

type Box = { frame: number; start: number; end: number; fps: number; x: number; y: number };
const windowOf = (frame: number, start: number, end: number, fps: number, fadeIn = 0.3) => {
  const u = (frame - start) / fps, len = (end - start) / fps;
  return { u, len, vis: u >= -0.05 && u <= len + 0.4, k: smooth(u / fadeIn) * (1 - smooth((u - (len - 0.45)) / 0.45)) };
};

const CHAT = [
  { who: 'client', text: 'Need a 12-month Christian calendar', color: '#FFFFFF', ink: BRAND.ink },
  { who: 'client', text: 'URGENT: I need it today!', color: '#FFE3E0', ink: '#B42318' },
  { who: 'shop', text: 'Outside quote: Rs 2,000', color: '#FFF1D6', ink: '#7A4A00' },
];

// v2.0.0 (owner: the URGENT bubble must be readable at once): the card fades in over 0.12 s, the three bubbles follow 0.30 s apart and type in 0.22 s, so
// "URGENT: I need it today!" is complete about 0.6 s after the card starts (assemble.py starts the card 0.55 s before the spoken word "today")
const CHAT_DELAY = 0.08, CHAT_GAP = 0.3, CHAT_TYPE = 0.22;
export const OrderChat: React.FC<Box> = ({ frame, start, end, fps, x, y }) => {
  const { u, vis, k } = windowOf(frame, start, end, fps, 0.12);
  if (!vis) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 540, padding: '18px 20px 22px', borderRadius: 30, background: '#F0F0F3', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: '0 24px 48px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.12)', opacity: k, scale: `${0.9 + 0.1 * k}`, transformOrigin: '50% 0%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: `linear-gradient(135deg, ${BRAND.orange}, ${BRAND.gold})` }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 21, color: BRAND.ink }}>Client <span style={{ fontWeight: 600, color: BRAND.grey, fontSize: 16 }}> · online</span></div>
        <div style={{ marginLeft: 'auto', padding: '4px 12px', borderRadius: 999, background: '#E5484D', color: '#FFFFFF', fontFamily: FONT.tech, fontWeight: 700, fontSize: 14, letterSpacing: 2 }}>URGENT</div>
      </div>
      {CHAT.map((m, i) => {
        const p = pop(stagger(frame, start + CHAT_DELAY * fps, i, CHAT_GAP * fps, CHAT_TYPE * fps));
        const typing = clamp((u - CHAT_DELAY - i * CHAT_GAP) / CHAT_TYPE);
        return (
          <div key={i} style={{ display: 'flex', justifyContent: m.who === 'shop' ? 'flex-end' : 'flex-start', marginBottom: 8, opacity: clamp(p * 2), transform: `translateY(${(1 - p) * 14}px) scale(${0.9 + 0.1 * p})`, transformOrigin: m.who === 'shop' ? '100% 100%' : '0% 100%' }}>
            <div style={{ maxWidth: 420, padding: '10px 16px', borderRadius: 20, background: m.color, color: m.ink, fontFamily: FONT.ui, fontWeight: 700, fontSize: 22, lineHeight: 1.18, boxShadow: '0 2px 6px rgba(17,17,20,0.08)' }}>{typed(m.text, typing)}</div>
          </div>
        );
      })}
    </div>
  );
};

const ROWS: [string, string][] = [['Calendar design x12', '1,800.00'], ['Rush charge', '200.00']];

export const ThermalReceipt: React.FC<Box> = ({ frame, start, end, fps, x, y }) => {
  const { u, vis, k } = windowOf(frame, start, end, fps);
  if (!vis) return null;
  const feed = smooth(u / 0.9);   // the paper rolls out of the printer
  const H = 360 * feed;
  const zig = Array.from({ length: 12 }).map((_, i) => `${i * 20},${i % 2 ? 0 : 12}`).join(' ');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 240, height: 392, opacity: clamp(k * 2), transformOrigin: '50% 0%', rotate: `${-2.5 + 1.2 * Math.sin(u * 2.2)}deg` }}>
      <div style={{ position: 'absolute', left: -14, top: -8, width: 268, height: 30, borderRadius: 15, background: '#2F313B', boxShadow: '0 10px 18px rgba(17,17,20,0.3)' }} />
      <div style={{ position: 'absolute', left: 0, top: 10, width: 240, height: H, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 360 - 360 + (H - 360), width: 240, height: 360, background: '#FFFFFF', boxShadow: '0 18px 34px -10px rgba(17,17,20,0.35)', padding: '20px 18px', boxSizing: 'border-box', fontFamily: FONT.mono, color: BRAND.ink }}>
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: 18, letterSpacing: 2 }}>PRINT SHOP</div>
          <div style={{ textAlign: 'center', fontSize: 12, color: BRAND.grey, marginBottom: 10 }}>SAMPLE RECEIPT</div>
          <div style={{ borderTop: '2px dashed #C9C9CF', margin: '8px 0' }} />
          {ROWS.map(([a, b]) => (
            <div key={a} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, lineHeight: 1.9 }}><span>{a}</span><span>{b}</span></div>
          ))}
          <div style={{ borderTop: '2px dashed #C9C9CF', margin: '8px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 22 }}><span>TOTAL</span><span style={{ color: '#B42318' }}>Rs 2,000</span></div>
          <div style={{ marginTop: 14, fontSize: 12, color: BRAND.grey, textAlign: 'center' }}>1 week · pay first</div>
          <div style={{ marginTop: 10, height: 34, background: 'repeating-linear-gradient(90deg, #111114 0 3px, #FFFFFF 3px 5px, #111114 5px 6px, #FFFFFF 6px 9px)' }} />
        </div>
      </div>
      <svg width={240} height={14} style={{ position: 'absolute', left: 0, top: 10 + H - 1 }}><polygon points={`0,0 ${zig} 240,0`} fill="#FFFFFF" /></svg>
    </div>
  );
};
