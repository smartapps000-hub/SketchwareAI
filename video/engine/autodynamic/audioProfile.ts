// BGM gain model shared with engine/rivalry/audio_mix.py (the same numbers come from engine/rivalry/audio-profile.json).
// Speech ducking is 2 % (tutorial lines) / 3 % (emotional lines) of the normalised bed, 5 % between lines, and a stronger swell (peak)
// inside the punch gap after a change of rasa. The golden table engine/rivalry/tests/audio-profile-golden.json is produced by the Python
// side; engine/autodynamic/tests/test-audio-profile.cjs checks this file against it.
import profile from '../rivalry/audio-profile.json';

export type SpeechSpan = [start: number, end: number, kind: 'tutorial' | 'emotional'];
export type AudioProfile = typeof profile;
export const audioProfile: AudioProfile = profile;

const smoothstep = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };

/** Speech weight (0..1) and the kind of the line that wins at time t (seconds). */
export function speechWeight(spans: SpeechSpan[], t: number, attackS: number, releaseS: number): { w: number; kind: 'tutorial' | 'emotional' | null } {
  let w = 0; let kind: 'tutorial' | 'emotional' | null = null;
  for (const [s, e, k] of spans) {
    const v = s <= t && t < e ? 1 : t < s ? smoothstep(1 - (s - t) / attackS) : smoothstep(1 - (t - e) / releaseS);
    if (v > w) { w = v; kind = k; }
  }
  return { w, kind };
}

/** The BGM gain for a speech weight w of a line of `kind`, inside a punch gap (punch = true) or not. */
export function levelFor(p: AudioProfile, w: number, kind: 'tutorial' | 'emotional' | null, punch: boolean): number {
  const base = punch ? p.peak : p.gap;
  const target = p.speech[kind ?? 'emotional'];
  return base + (target - base) * w;
}

export const bgmGainAt = (p: AudioProfile, spans: SpeechSpan[], punchWindows: [number, number][], t: number): number => {
  const { w, kind } = speechWeight(spans, t, p.attack_ms / 1000, p.release_ms / 1000);
  return levelFor(p, w, kind, punchWindows.some(([a, b]) => t >= a && t < b));
};
