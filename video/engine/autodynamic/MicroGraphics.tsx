// v2.0.0 micro-graphics (owner, 18 Dec 2026, "kill the dead-screen lag"): two small foreground illustrations for the situation scenes, drawn in code from flat shapes (no third-party
// picture, no Telugu letters: every Latin label here is on-screen English; the Telugu lives in the voice).
//   ZipBurst  S02S, locked ZIP box -> on "talaam" (lock) the padlock rattles -> on "teeyali" (open) the lid bursts and the six `.plp` file cards (the real six sheets as thumbnails) fly out
//   DateWarn  S04S, a sample date box wobbles red on "teedeela" (dates), snaps to a green lock on "mundu" (first: open the Layers panel)
// Timing comes from assemble.py (`zip_burst`, `date_warn`: frames locked to the spoken words, a CC0 sound on every state change). Every helper is a pure function of the frame.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { clamp, pop, smooth } from './Anima';
import { BRAND, FONT } from './look';

export type ZipBurstInfo = { start_f: number; lock_f: number; open_f: number; end_f: number };
export type DateWarnInfo = { start_f: number; warn_f: number; ok_f: number; end_f: number };
/** Design box of both graphics, in canvas px: the free area beside the phone (phone left: x 560-980 holds the chips, the cast stands at x 1010-1830). */
export const MICRO_BOX = { x: 1000, y: 176, w: 860, h: 384 } as const;
const INK = BRAND.ink;
const KRAFT = '#E8A800';
const SHADOW = '0 16px 34px -12px rgba(17,17,20,0.32), 0 4px 10px rgba(17,17,20,0.12)';
const fade = (frame: number, start: number, end: number) => smooth((frame - start) / 10) * (1 - smooth((frame - (end - 18)) / 18));
/** Frame at which file card k leaves the box (the CC0 pops are scheduled at open + 120 ms + k x 110 ms by assemble.py). */
export const cardFrame = (openF: number, k: number, fps: number) => openF + Math.round((0.12 + 0.11 * k) * fps);
export const ZIP_CARDS = 6;

const Padlock: React.FC<{ size: number; color: string; open?: boolean }> = ({ size, color, open }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d={open ? 'M7 11 V8 a5 5 0 0 1 9.5 -2' : 'M7 11 V8 a5 5 0 0 1 10 0 V11'} /><rect x={5} y={11} width={14} height={10} rx={2} fill={color} fillOpacity={0.18} />
  </svg>
);

export const ZipBurst: React.FC<{ info: ZipBurstInfo; frame: number; fps: number }> = ({ info, frame, fps }) => {
  if (frame < info.start_f - 2 || frame > info.end_f + 4) return null;
  const a = fade(frame, info.start_f, info.end_f);
  const inP = pop(clamp((frame - info.start_f) / (0.45 * fps)));
  const rattle = frame >= info.lock_f && frame < info.open_f ? Math.sin((frame - info.lock_f) * 1.7) * 6 * (1 - smooth((frame - info.lock_f) / (info.open_f - info.lock_f))) : 0;
  const burst = clamp((frame - info.open_f) / (0.3 * fps));
  const ring = clamp((frame - info.open_f) / (0.5 * fps));
  const boxCx = 175, boxCy = 222;
  return (
    <div data-micro="zip" style={{ position: 'absolute', left: MICRO_BOX.x, top: MICRO_BOX.y, width: MICRO_BOX.w, height: MICRO_BOX.h, opacity: a }}>
      {/* the locked box */}
      <div style={{ position: 'absolute', left: boxCx - 110, top: boxCy - 80, width: 220, height: 170, scale: `${0.5 + 0.5 * inP}`, opacity: clamp(inP * 2), transformOrigin: '50% 80%', translate: `${rattle * 0.5}px ${burst > 0 ? -burst * 6 : 0}px` }}>
        <div style={{ position: 'absolute', left: 0, top: 46, width: 220, height: 124, borderRadius: 14, background: `linear-gradient(180deg, #FFD36B, ${KRAFT})`, boxShadow: SHADOW, border: `3px solid ${INK}` }}>
          <div style={{ position: 'absolute', left: 90, top: 0, width: 40, height: '100%', background: 'rgba(17,17,20,0.14)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: FONT.tech, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: INK }}>.ZIP</div>
        </div>
        {/* the lid: closed, then thrown up and off by the burst */}
        <div style={{ position: 'absolute', left: -8, top: 8, width: 236, height: 44, borderRadius: 12, background: `linear-gradient(180deg, #FFE08A, #F2B91A)`, border: `3px solid ${INK}`, boxShadow: '0 6px 12px rgba(17,17,20,0.18)', transformOrigin: '0% 100%', translate: `${burst * -40}px ${-burst * 70}px`, rotate: `${-burst * 34}deg`, opacity: 1 - clamp(burst * 1.6) }} />
        {/* the padlock: rattles on "lock", drops off on "open" */}
        <div style={{ position: 'absolute', left: 82, top: 62, translate: `${rattle}px ${burst * 70}px`, rotate: `${rattle * 2.2 + burst * 40}deg`, opacity: 1 - burst }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: '#FFFFFF', border: `3px solid ${INK}`, display: 'grid', placeItems: 'center', boxShadow: '0 4px 10px rgba(17,17,20,0.2)' }}><Padlock size={34} color={BRAND.alert} /></div>
        </div>
      </div>
      {/* the burst ring */}
      {ring > 0 && ring < 1 ? <div style={{ position: 'absolute', left: boxCx - 150 * ring, top: boxCy - 110 - 150 * ring + 150, width: 300 * ring, height: 300 * ring, borderRadius: '50%', border: `${6 * (1 - ring)}px solid ${BRAND.gold}`, opacity: 1 - ring }} /> : null}
      {/* the six .plp file cards (the real sheets as thumbnails) fly out to a 3 x 2 grid */}
      {Array.from({ length: ZIP_CARDS }).map((_, k) => {
        const f0 = cardFrame(info.open_f, k, fps);
        const u = clamp((frame - f0) / (0.5 * fps));
        if (u <= 0) return null;
        const p = pop(u);
        const gx = 372 + (k % 3) * 160, gy = 28 + Math.floor(k / 3) * 176;
        const sx = boxCx - 62, sy = boxCy - 60;
        const arc = Math.sin(Math.min(1, u) * Math.PI) * -34;
        return (
          <div key={k} style={{ position: 'absolute', left: sx + (gx - sx) * p, top: sy + (gy - sy) * p + arc, width: 140, height: 160, opacity: clamp(u * 3), scale: `${0.5 + 0.5 * p}`, rotate: `${(1 - p) * (k % 2 ? 14 : -14)}deg`, transformOrigin: '50% 50%' }}>
            <div style={{ width: 140, height: 160, borderRadius: 14, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.1)', boxShadow: SHADOW, overflow: 'hidden', position: 'relative' }}>
              <Img src={staticFile(`plp-pages/christian_0${k + 1}.jpg`)} style={{ position: 'absolute', left: 25, top: 10, width: 90, height: 120, borderRadius: 4, objectFit: 'cover', border: '1px solid rgba(17,17,20,0.12)' }} />
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 28, background: INK, textAlign: 'center', fontFamily: FONT.tech, fontWeight: 700, fontSize: 17, lineHeight: '28px', color: '#FFFFFF', letterSpacing: 1.5 }}>.plp · {k + 1}/6</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const LayerRow: React.FC<{ label: string; locked: boolean; hot?: boolean; ok?: boolean }> = ({ label, locked, hot, ok }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 14, background: hot ? (ok ? 'rgba(22,163,74,0.14)' : 'rgba(229,72,77,0.1)') : '#F0F0F3', border: `2px solid ${hot ? (ok ? BRAND.green : BRAND.alert) : 'transparent'}` }}>
    <div style={{ width: 46, height: 34, borderRadius: 7, background: hot ? BRAND.gold : '#D7D7DC' }} />
    <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 22, color: INK, flex: 1 }}>{label}</div>
    <Padlock size={28} color={locked ? (ok ? BRAND.green : INK) : '#A7A7B0'} open={!locked} />
  </div>
);

export const DateWarn: React.FC<{ info: DateWarnInfo; frame: number; fps: number }> = ({ info, frame, fps }) => {
  if (frame < info.start_f - 2 || frame > info.end_f + 4) return null;
  const a = fade(frame, info.start_f, info.end_f);
  const inP = pop(clamp((frame - info.start_f) / (0.45 * fps)));
  const warn = frame >= info.warn_f && frame < info.ok_f;
  const ok = frame >= info.ok_f;
  const w = clamp((frame - info.warn_f) / (0.25 * fps));
  const wob = warn ? Math.sin((frame - info.warn_f) * 0.9) * 4.2 * w : 0;
  const snap = ok ? pop(clamp((frame - info.ok_f) / (0.4 * fps))) : 0;
  const col = ok ? BRAND.green : warn ? BRAND.alert : INK;
  const lockPop = ok ? pop(clamp((frame - info.ok_f - 3) / (0.35 * fps))) : 0;
  const layersGlow = ok ? 0.5 + 0.5 * Math.sin((frame - info.ok_f) * 0.22) : 0;
  return (
    <div data-micro="date" style={{ position: 'absolute', left: MICRO_BOX.x, top: MICRO_BOX.y, width: MICRO_BOX.w, height: MICRO_BOX.h, opacity: a }}>
      {/* the sample date box */}
      <div style={{ position: 'absolute', left: 30, top: 54, width: 280, height: 270, scale: `${0.55 + 0.45 * inP}`, opacity: clamp(inP * 2), transformOrigin: '50% 60%' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 26, background: ok ? 'rgba(22,163,74,0.1)' : warn ? 'rgba(229,72,77,0.1)' : '#FFFFFF', border: `5px solid ${col}`, boxShadow: SHADOW, translate: `${wob}px 0px`, scale: `${ok ? 1 + 0.08 * (1 - snap) : 1}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <div style={{ fontFamily: FONT.tech, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: col }}>SUN</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 120, lineHeight: 1, color: INK }}>14</div>
          <div style={{ fontFamily: FONT.tech, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: '#8A8A93' }}>SAMPLE DATE</div>
        </div>
        {warn ? <div style={{ position: 'absolute', right: -16, top: -16, width: 52, height: 52, borderRadius: 26, background: BRAND.alert, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, translate: `${wob}px 0px`, boxShadow: '0 6px 14px rgba(229,72,77,0.5)' }}>!</div> : null}
        {ok ? <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: BRAND.green, display: 'grid', placeItems: 'center', scale: `${0.3 + 0.7 * lockPop}`, boxShadow: '0 6px 16px rgba(22,163,74,0.5)' }}><Padlock size={36} color="#FFFFFF" /></div> : null}
      </div>
      <div style={{ position: 'absolute', left: 30, top: 336, width: 300, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 28, color: ok ? BRAND.greenText : BRAND.alert, opacity: warn || ok ? 1 : 0 }}>{ok ? 'Locked. Safe.' : "Don't touch dates!"}</div>
      {/* the Layers panel it points to */}
      <div style={{ position: 'absolute', left: 420, top: 70, width: 400, padding: '16px 16px 18px', borderRadius: 26, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: `${SHADOW}${ok ? `, 0 0 ${16 + 18 * layersGlow}px rgba(22,163,74,0.45)` : ''}`, opacity: clamp((frame - info.start_f - 12) / 14), translate: `${(1 - smooth((frame - info.start_f - 8) / 18)) * 40}px 0px` }}>
        <div style={{ fontFamily: FONT.tech, fontWeight: 700, fontSize: 18, letterSpacing: 4, color: BRAND.orange, marginBottom: 10 }}>LAYERS PANEL</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <LayerRow label="Header artwork" locked={ok} hot={ok} ok={ok} />
          <LayerRow label="Dates" locked={ok} hot ok={ok} />
          <LayerRow label="Footer" locked={ok} hot={ok} ok={ok} />
        </div>
        <div style={{ marginTop: 12, fontFamily: FONT.ui, fontWeight: 800, fontSize: 25, color: ok ? BRAND.greenText : '#6B6B73' }}>{ok ? 'Open Layers first' : 'Layers panel first'}</div>
      </div>
    </div>
  );
};
