// The six real 2027 Christian calendar sheets as FOREGROUND presentation elements (owner's Hard Rule 2, 17 Dec 2026). The pictures are public/plp-pages/christian_01..06.jpg
// (made from the owner's own .plp files, git-ignored; scripts/preview-rivalry.sh stages them next to the render). Three modes, planned by assemble.py (`sheet_runs`):
//   hero  one large crisp sheet at a time, cycling through all six (slide-in with a whoosh locked to each entry); it dims slightly while the chat bubble and the receipt animate in
//   strip a clean, slow, continuous horizontal preview strip across the upper presentation area (no collision with the meme pill above or the captions below)
//   fan   a 3 x 2 floating grid in the hero area, each sheet popping in one after another (a pop locked to each entry)
// Sheets are flat pictures with a soft shadow; nothing here is a character (the cast lives on the background layer, AmbientActor.tsx).
import React from 'react';
import { Img, staticFile } from 'remotion';
import { HERO_DIM, SHEET_BOX, SHEET_COUNT, SHEET_TITLES, fanCell, fanPop, heroDim, heroSheet, sheetW, ss, stripOffset } from './AutoStageDirector';

export type SheetRun = { mode: 'hero' | 'strip' | 'fan'; start_f: number; end_f: number; scenes: string[]; pops: number[]; dim: { start_f: number; end_f: number }[] };

const INK = '#111114';
const SHADOW = '0 22px 44px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.14)';
const src = (k: number) => staticFile(`plp-pages/christian_0${(k % SHEET_COUNT) + 1}.jpg`);
const back = (u: number) => { const c = 1.70158, t = Math.min(1, Math.max(0, u)) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };   // ease-out-back (a small overshoot)

const SheetImg: React.FC<{ k: number; w: number; h: number; radius?: number }> = ({ k, w, h, radius = 10 }) => (
  <div style={{ width: w, height: h, borderRadius: radius, overflow: 'hidden', background: '#FFFFFF', boxShadow: SHADOW, border: '1px solid rgba(17,17,20,0.08)' }}>
    <Img src={src(k)} style={{ width: w, height: h, display: 'block' }} />
  </div>
);

const NumberChip: React.FC<{ k: number; size?: number }> = ({ k, size = 20 }) => (
  <div style={{ position: 'absolute', left: 10, top: 10, padding: `${size * 0.22}px ${size * 0.6}px`, borderRadius: 999, background: 'rgba(255,255,255,0.94)', fontFamily: 'UiGrotesk, sans-serif', fontWeight: 700, fontSize: size, color: INK, boxShadow: '0 4px 10px rgba(17,17,20,0.16)' }}>
    {(k % SHEET_COUNT) + 1}/6
  </div>
);

const Hero: React.FC<{ run: SheetRun; frame: number; fps: number }> = ({ run, frame, fps }) => {
  const { cx, y, h } = SHEET_BOX.hero, w = sheetW(h);
  const dim = heroDim(frame, run.dim, fps);
  const dimK = 1 - (1 - HERO_DIM) * dim;
  return (
    <>
      {run.pops.map((_, k) => {
        const s = heroSheet(frame, run.pops, k, fps);
        if (!s.visible) return null;
        const px = (1 - s.enter) * 150 - s.leave * 150;
        const a = Math.min(s.enter, 1 - s.leave) * dimK;
        return (
          <div key={k} style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, opacity: a, filter: dim > 0.01 ? `brightness(${(1 - 0.12 * dim).toFixed(3)}) saturate(${(1 - 0.1 * dim).toFixed(3)})` : undefined, translate: `${px}px ${(1 - s.enter) * 18}px`, scale: `${0.94 + 0.06 * s.enter}`, transformOrigin: '50% 60%' }}>
            <SheetImg k={k} w={w} h={h} />
            <div style={{ position: 'absolute', left: w + 36, top: 34, width: 440, opacity: s.enter * (1 - s.leave) }}>
              <div style={{ fontFamily: 'UiGrotesk, sans-serif', fontWeight: 700, fontSize: 76, lineHeight: 1, color: '#FF7900', letterSpacing: -2 }}>{(k % SHEET_COUNT) + 1}<span style={{ fontSize: 40, color: INK, opacity: 0.55 }}>/6</span></div>
              <div style={{ marginTop: 6, fontFamily: 'UiJakarta, sans-serif', fontWeight: 800, fontSize: 29, lineHeight: 1.12, color: INK }}>{SHEET_TITLES[k % SHEET_COUNT].split(' · ').slice(1).join(' · ')}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const Strip: React.FC<{ run: SheetRun; frame: number; fps: number }> = ({ run, frame, fps }) => {
  const { y, h, gap } = SHEET_BOX.strip, w = sheetW(h), pitch = w + gap;
  const off = stripOffset(frame, run.start_f, fps);
  const first = Math.floor(off / pitch) - 1, last = Math.floor((off + 1920) / pitch) + 1;
  const items: number[] = [];
  for (let j = first; j <= last; j++) items.push(j);
  const mask = 'linear-gradient(90deg, rgba(0,0,0,0) 0, #000 7%, #000 93%, rgba(0,0,0,0) 100%)';
  return (
    <div style={{ position: 'absolute', left: 0, top: y - 20, width: 1920, height: h + 60, WebkitMaskImage: mask, maskImage: mask, overflow: 'hidden' }}>
      {items.map((j) => (
        <div key={j} style={{ position: 'absolute', left: 60 + j * pitch - off, top: 20, width: w, height: h }}>
          <SheetImg k={((j % SHEET_COUNT) + SHEET_COUNT) % SHEET_COUNT} w={w} h={h} />
          <NumberChip k={((j % SHEET_COUNT) + SHEET_COUNT) % SHEET_COUNT} size={19} />
        </div>
      ))}
    </div>
  );
};

const Fan: React.FC<{ run: SheetRun; frame: number; fps: number }> = ({ run, frame, fps }) => {
  const t = frame / fps;
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: '50% 40%' }}>
      {run.pops.map((pop, i) => {
        const u = fanPop(frame, pop, fps);
        if (u <= 0.002) return null;
        const c = fanCell(i);
        const col = i % 3;
        const bob = Math.sin(t * 0.95 + i * 1.3) * 5 * u;
        return (
          <div key={i} style={{ position: 'absolute', left: c.cx - c.w / 2, top: c.cy - c.h / 2, width: c.w, height: c.h, opacity: Math.min(1, u * 2), translate: `0px ${(1 - u) * 70 + bob}px`, scale: `${0.55 + 0.45 * back(u)}`, transform: `rotateY(${(col - 1) * -7}deg)`, transformOrigin: '50% 50%' }}>
            <SheetImg k={i} w={c.w} h={c.h} />
            <NumberChip k={i} size={19} />
          </div>
        );
      })}
    </div>
  );
};

/** One run of the showcase (a stretch of consecutive scenes with the same mode); it fades in a little before the run and out a little after it, so two runs cross-fade. */
export const SheetShowcase: React.FC<{ run: SheetRun; frame: number; fps: number }> = ({ run, frame, fps }) => {
  const a = ss((frame - (run.start_f - 0.15 * fps)) / (0.4 * fps)) * (1 - ss((frame - (run.end_f - 0.1 * fps)) / (0.4 * fps)));
  if (a <= 0.003) return null;
  return (
    <div data-sheet-run={run.mode} style={{ position: 'absolute', inset: 0, opacity: a, translate: run.mode === 'strip' ? `0px ${(1 - ss((frame - run.start_f) / (0.6 * fps))) * 36}px` : undefined }}>
      {run.mode === 'hero' ? <Hero run={run} frame={frame} fps={fps} /> : run.mode === 'strip' ? <Strip run={run} frame={frame} fps={fps} /> : <Fan run={run} frame={frame} fps={fps} />}
    </div>
  );
};
