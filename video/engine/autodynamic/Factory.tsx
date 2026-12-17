// "Factory" pattern (an ORIGINAL implementation: nothing here is copied from a product or a library of that name): a living 2.5D / isometric
// print-shop drawn in SVG behind the open floor. Miniature workers walk a loop between the stations, calendar boxes ride a belt, job tickets
// glow red / amber over the stations that are stuck while the scene is a crisis (rasa karuna / raudra / bhayanaka / bibhatsa) and turn green when
// the crisis is over. Everything is a closed-form function of the frame, so any frame renders alike. Brand: the off-white studio and its dot grid
// stay visible through the soft, desaturated shop; accents are the video orange; no third-party logos; every word is English letters.
//
// Pure planning (crisis level, worker path, ticket pulse) lives in AutoStageDirector.ts and is unit-tested there.
import React from 'react';
import { crisisLevel, pathAt, ticketPulse, ss } from './AutoStageDirector';
import { BRAND, FONT } from './look';

type Tone = { top: string; left: string; right: string };
const TONES: Record<string, Tone> = {
  white: { top: '#FFFFFF', left: '#ECECF0', right: '#D6D6DD' },
  grey: { top: '#F1F1F4', left: '#DCDCE2', right: '#C6C6CF' },
  dark: { top: '#6B6D78', left: '#4A4C57', right: '#383A44' },
  wood: { top: '#F6E7CF', left: '#E3CBA6', right: '#C9AC82' },
  orange: { top: '#FFC27A', left: '#FF9A3C', right: '#E57A1C' },
  paper: { top: '#FFFFFF', left: '#F2F2F4', right: '#E1E1E6' },
  blue: { top: '#D6E5F7', left: '#B4CDEB', right: '#93B2D8' },
};

/** A 2.5D (oblique) box: x / y = the bottom-left corner of its FRONT face, w = width, h = height, d = depth receding up and to the right. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; d: number; tone: Tone; z?: number; children?: React.ReactNode }> = ({ x, y, w, h, d, tone, z = 0, children }) => {
  const dx = d * 0.62, dy = d * 0.42, by = y - z;
  const pts = (...p: [number, number][]) => p.map((q) => q.join(',')).join(' ');
  return (
    <g>
      <polygon points={pts([x + w, by], [x + w + dx, by - dy], [x + w + dx, by - h - dy], [x + w, by - h])} fill={tone.right} />
      <polygon points={pts([x, by - h], [x + w, by - h], [x + w + dx, by - h - dy], [x + dx, by - h - dy])} fill={tone.top} />
      <rect x={x} y={by - h} width={w} height={h} fill={tone.left} />
      {children}
    </g>
  );
};

/** A stack of calendar proofs standing on a surface: thin white sheets with dots for the date grid and a coloured header band. */
const ProofStack: React.FC<{ x: number; y: number; n: number; w?: number }> = ({ x, y, n, w = 70 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => <Box key={i} x={x} y={y} z={i * 6} w={w} h={5} d={48} tone={TONES.paper} />)}
    {Array.from({ length: 12 }).map((_, j) => <circle key={j} cx={x + 14 + (j % 4) * 14 + 14} cy={y - n * 6 - 12 - Math.floor(j / 4) * 7 - 7} r={1.8} fill="#8A8A93" opacity={0.65} />)}
  </g>
);

const SKIN = ['#E8B48A', '#C98E64', '#A9714B', '#D9A27A', '#8D5A3B'];
const SHIRT = ['#FF9230', '#5E8BC9', '#6FAE8A', '#B9A0D8', '#E56F6F'];

/** A miniature worker: ellipse shadow, two swinging legs, a body, a head with a cap; optionally carrying a box. */
const Worker: React.FC<{ x: number; y: number; dir: number; step: number; k: number; carry: boolean; s: number }> = ({ x, y, dir, step, k, carry, s }) => {
  const sw = Math.sin(step) * 16, bob = Math.abs(Math.sin(step)) * -2.4;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <ellipse cx={0} cy={1} rx={13} ry={4} fill="#262934" opacity={0.18} />
      <g transform={`translate(0,${bob})`}>
        <line x1={-3} y1={-26} x2={-3 - sw * 0.3} y2={-2} stroke="#3C3F4C" strokeWidth={5} strokeLinecap="round" />
        <line x1={3} y1={-26} x2={3 + sw * 0.3} y2={-2} stroke="#2E313C" strokeWidth={5} strokeLinecap="round" />
        <rect x={-8} y={-52} width={16} height={28} rx={6} fill={SHIRT[k % SHIRT.length]} />
        <line x1={-7} y1={-48} x2={carry ? 8 : -9 - sw * 0.2} y2={carry ? -38 : -32} stroke={SKIN[k % SKIN.length]} strokeWidth={4} strokeLinecap="round" />
        <line x1={7} y1={-48} x2={carry ? 8 : 9 + sw * 0.2} y2={carry ? -38 : -32} stroke={SKIN[k % SKIN.length]} strokeWidth={4} strokeLinecap="round" />
        {carry ? <rect x={4} y={-50} width={16} height={13} rx={2} fill="#F3E2C8" stroke="#C2A57B" strokeWidth={1.2} /> : null}
        <circle cx={0} cy={-60} r={8.5} fill={SKIN[k % SKIN.length]} />
        <path d="M-8.5 -62 A8.5 8.5 0 0 1 8.5 -62 Z" fill={k % 2 ? '#3A3C47' : '#FF7900'} />
      </g>
    </g>
  );
};

/** A job ticket floating over a station: red / amber and pulsing in a crisis, green with a tick when it is over. */
const Ticket: React.FC<{ x: number; y: number; label: string; level: number; pulse: number; calm: number }> = ({ x, y, label, level, pulse, calm }) => {
  const hot = level > 0.05;
  const base = hot ? (pulse > 0.55 ? '#E5483B' : '#FFB020') : '#2FAF6B';
  const w = Math.max(96, label.length * 12.4 + 44), hw = w / 2;
  return (
    <g transform={`translate(${x},${y})`}>
      {hot ? <circle cx={0} cy={0} r={hw + pulse * 22} fill={base} opacity={0.14 + pulse * 0.22} /> : null}
      <rect x={-hw} y={-21} width={w} height={42} rx={11} fill="#FFFFFF" stroke={base} strokeWidth={3.4} />
      <rect x={-hw} y={-21} width={20} height={42} rx={10} fill={base} />
      <text x={10} y={7} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={19} letterSpacing={0.6} fill="#111114">{label}</text>
      {!hot && calm > 0 ? <path d="M0 0 l5 6 l9 -12" transform={`translate(${-hw + 3},0)`} stroke="#FFFFFF" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
    </g>
  );
};

/** The order board: real print-shop jobs (never traffic or issue-tracker words). */
const BOARD = ['Christian calendar x12 · URGENT', 'Wedding cards x200 · PROOFING', 'Visiting cards x500 · PRINTING', 'Flex banner 6 ft · READY', 'Church posters x50 · 1 DAY'];

/** `avoid`: screen x of every ambient actor on the floor; a worker fades out while it walks behind one (a see-through silhouette with a worker's dark legs inside it reads as a smear). */
export type FactoryProps = { frame: number; fps: number; rasa?: string; opacity?: number; avoid?: number[]; avoidHalf?: number };

/** 1 well away from every actor, 0 inside `half` px of one's centre, smooth in between (80 px). */
export const workerVisibility = (x: number, avoid: number[], half: number): number =>
  avoid.reduce((m, c) => Math.min(m, ss((Math.abs(x - c) - half) / 80)), 1);

/** The path the workers loop on (screen coordinates, behind the characters' feet). */
export const WORKER_LOOP: [number, number][] = [[260, 700], [560, 740], [980, 716], [1420, 756], [1760, 706], [1360, 650], [840, 646], [470, 640]];

export const Factory: React.FC<FactoryProps> = ({ frame, fps, rasa, opacity = 1, avoid = [], avoidHalf = 150 }) => {
  const t = frame / fps;
  const level = crisisLevel(rasa);
  const calm = 1 - level;
  const pulse = ticketPulse(t, level, 0), pulse2 = ticketPulse(t, level, 1.9), pulse3 = ticketPulse(t, level, 3.6);
  const printerGlow = level * (0.55 + 0.45 * Math.sin(t * 5.4));
  // belt boxes ride left to right along the printer's belt; in a crisis they bunch up at the stalled end
  const belt = Array.from({ length: 5 }).map((_, i) => {
    const raw = (t * (0.1 + 0.08 * calm) + i / 5) % 1;
    const u = level > 0.5 ? 0.62 + raw * 0.3 * (1 - level * 0.6) + (i % 2) * 0.015 : raw;
    return { x: 1400 + u * 330 };
  });
  const workers = Array.from({ length: 5 }).map((_, i) => {
    const speed = (level > 0.5 ? 70 : 104) + i * 8;
    const p = pathAt(WORKER_LOOP, t * speed + i * 640);
    const stuck = level > 0.5 && (p.seg === 3 || p.seg === 4) && Math.sin(t * 1.1 + i) > 0.55;   // a worker waits at the jammed printer
    return { p, step: stuck ? 0 : t * (speed / 11), k: i, carry: i % 2 === 0, s: 1.55 + ((p.y - 640) / 120) * 0.5 };
  });
  const dotCol = (v: number) => (level > 0.05 ? (v > 0.5 ? '#E5483B' : '#FFB020') : '#2FAF6B');
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity, filter: 'blur(2.5px) sepia(0.14) saturate(1.1)' }}>
      <defs>
        <radialGradient id="fx-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FF4A3A" stopOpacity="0.55" /><stop offset="0.55" stopColor="#FFB020" stopOpacity="0.22" /><stop offset="1" stopColor="#FFB020" stopOpacity="0" /></radialGradient>
        <radialGradient id="fx-warm" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#FFD08A" stopOpacity="0.30" /><stop offset="0.6" stopColor="#FFB86B" stopOpacity="0.12" /><stop offset="1" stopColor="#E58A28" stopOpacity="0.18" /></radialGradient>
        <linearGradient id="fx-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ECECF0" stopOpacity="0" /><stop offset="1" stopColor="#E2E2E8" stopOpacity="0.85" /></linearGradient>
      </defs>
      {/* back wall: the shop sign, framed calendar proofs and the order board */}
      <rect x={0} y={130} width={1920} height={450} fill="#F0F0F3" opacity={0.6} />
      <rect x={0} y={576} width={1920} height={6} fill="#D2D2D9" />
      <rect x={610} y={160} width={700} height={64} rx={14} fill="#FFFFFF" stroke="#E0E0E6" strokeWidth={2} />
      <text x={960} y={204} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={34} letterSpacing={8} fill={BRAND.ink}>PRINT SHOP</text>
      <circle cx={650} cy={192} r={9} fill={BRAND.orange} /><circle cx={1270} cy={192} r={9} fill={BRAND.gold} />
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i} transform={`translate(${640 + i * 100}, 262)`}>
          <rect x={0} y={0} width={74} height={104} rx={5} fill="#FFFFFF" stroke="#D9D9DF" strokeWidth={2} />
          <rect x={5} y={5} width={64} height={34} rx={3} fill={['#FFC247', '#8FB0D6', '#FF9230', '#A5D1B4', '#E3A6A6', '#C9B6E4', '#FFD98A'][i]} />
          {Array.from({ length: 12 }).map((__, j) => <circle key={j} cx={12 + (j % 4) * 16} cy={52 + Math.floor(j / 4) * 14} r={2.2} fill="#9A9AA3" />)}
        </g>
      ))}
      <rect x={60} y={150} width={500} height={272} rx={12} fill="#FFFFFF" stroke="#D5D5DC" strokeWidth={2.4} />
      <text x={310} y={186} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={22} letterSpacing={5} fill="#5A5A63">ORDER BOARD</text>
      {BOARD.map((row, i) => {
        const col = level > 0.05 && i < 3 ? dotCol([pulse, pulse2, pulse3][i]) : '#2FAF6B';
        return (
          <g key={i}>
            <rect x={78} y={200 + i * 41} width={464} height={36} rx={9} fill="#FAFAFB" stroke={col} strokeWidth={2.4} />
            <rect x={78} y={200 + i * 41} width={16} height={36} rx={8} fill={col} />
            <text x={106} y={226 + i * 41} fontFamily={FONT.ui} fontWeight={800} fontSize={21} fill="#111114">{row}</text>
          </g>
        );
      })}
      <rect x={0} y={582} width={1920} height={498} fill="url(#fx-floor)" />

      {/* left: the design desk with proofs, a monitor and a rack of poster tubes */}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={64 + i * 24} y={548 - i * 6} width={16} height={150 + i * 6} rx={8} fill={['#FF9230', '#8FB0D6', '#E3C48A', '#A5D1B4'][i]} opacity={0.95} />)}
      <Box x={170} y={702} w={300} h={92} d={92} tone={TONES.wood} />
      <ProofStack x={190} y={610} n={6} />
      <ProofStack x={290} y={606} n={3} w={60} />
      <Box x={372} y={610} w={70} h={4} d={20} tone={TONES.dark} />
      <rect x={374} y={546} width={66} height={44} rx={5} fill="#2F313B" /><rect x={378} y={550} width={58} height={34} rx={3} fill={level > 0.05 ? '#3A4A66' : '#4A7A5A'} />
      <Ticket x={320} y={470} label="URGENT ORDER" level={level} pulse={pulse} calm={calm} />

      {/* centre: the counter with the register and the thermal receipt printer */}
      <Box x={600} y={640} w={700} h={96} d={62} tone={TONES.grey} />
      <Box x={650} y={544} w={90} h={34} d={34} tone={TONES.white} />
      <Box x={780} y={544} w={64} h={26} d={30} tone={TONES.dark} />
      <rect x={800} y={494} width={26} height={22} fill="#FFFFFF" stroke="#D2D2D9" strokeWidth={1.4} transform="rotate(-4 812 505)" />
      <ProofStack x={960} y={548} n={4} />
      <ProofStack x={1070} y={546} n={5} w={64} />
      <Ticket x={760} y={452} label="1-DAY DEADLINE" level={Math.min(1, level * 0.8)} pulse={pulse2} calm={calm} />

      {/* right: the wide-format printer (the bottleneck), its belt and the packing table */}
      {printerGlow > 0.02 ? <ellipse cx={1580} cy={500} rx={340} ry={200} fill="url(#fx-halo)" opacity={printerGlow} /> : null}
      <Box x={1400} y={712} w={380} h={176} d={96} tone={TONES.white} />
      <rect x={1426} y={560} width={330} height={24} rx={12} fill="#2F313B" />
      <rect x={1426} y={570} width={330} height={6} rx={3} fill={BRAND.orange} opacity={0.9} />
      <rect x={1460} y={628} width={250} height={70} rx={8} fill="#DADAE0" />
      <rect x={1472} y={690} width={226} height={64} rx={3} fill="#FFFFFF" stroke="#E0E0E6" strokeWidth={2} />
      {Array.from({ length: 8 }).map((_, j) => <circle key={j} cx={1496 + (j % 4) * 44} cy={712 + Math.floor(j / 4) * 20} r={3} fill="#9A9AA3" opacity={0.6} />)}
      <circle cx={1730} cy={606} r={9} fill={dotCol(pulse)} /><circle cx={1730} cy={606} r={16} fill={dotCol(pulse)} opacity={0.2 + pulse * 0.25} />
      <Ticket x={1560} y={474} label={level > 0.05 ? 'PROOFING' : 'READY'} level={level} pulse={pulse} calm={calm} />
      <Ticket x={1700} y={500} label={level > 0.05 ? 'PRINTING' : 'PACKED'} level={Math.min(1, level * 0.9)} pulse={pulse3} calm={calm} />
      <Box x={1390} y={782} w={430} h={20} d={40} tone={TONES.dark} />
      {belt.map((b, i) => <Box key={i} x={b.x} y={776} z={20} w={44} h={30} d={26} tone={TONES.wood} />)}
      <Box x={1800} y={812} w={110} h={60} d={52} tone={TONES.orange} />

      <rect x={0} y={0} width={1920} height={1080} fill="url(#fx-warm)" style={{ mixBlendMode: 'multiply' }} />
      {/* the miniature workers, nearest to the viewer drawn last */}
      {workers.sort((a, b) => a.p.y - b.p.y).map((w) => { const v = workerVisibility(w.p.x, avoid, avoidHalf); return v < 0.02 ? null : <g key={w.k} opacity={v}><Worker x={w.p.x} y={w.p.y} dir={w.p.dir} step={w.step} k={w.k} carry={w.carry} s={w.s} /></g>; })}

    </svg>
  );
};

export { ss };
