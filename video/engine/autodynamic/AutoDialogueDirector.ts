// Engine 3, AutoDialogueDirector: who talks when, how tight the cuts are, who is about to interrupt.
//  * gapFor()        the silence between one line's measured speech end and the next line's measured speech start. The numbers are the
//                    ones assemble.py uses (GAP_MS there); tests/test-dialogue-director.cjs checks both against a golden table written by
//                    engine/rivalry/tests/test_rivalry.py. Script v1.6.0 (owner: "no gaps after a spoken line, no gap cuts, no fast cuts"): -80 ms L-cut for a
//                    comforting line, +80 ms snap for a counter, 120 ms everywhere else (meme pair, rasa change, same speaker, reaction);
//                    nothing is longer than a breath, so the 0.5-1.0 s punch windows of the BGM plan no longer occur.
//  * listenerState() a listener who speaks next shows an interruption attempt once 60 % of the current clause has been spoken.
// It reads the assembly's measured frames only; it never decides what is said (the script and the TTS do) and never touches the audio.

export const GAP_MS = { lcut: -80, snap: 80, pair: 120, punch: 120, same: 120, react: 120, default: 120, breath: 450 } as const;
export const INTERRUPT_AT = 0.6;

export type TurnMeta = { actor: string; emotion_tag: string };
export type GapKind = keyof typeof GAP_MS;

export function gapFor(prev: TurnMeta, cur: TurnMeta, o: { pair?: boolean; changed?: boolean; breath?: boolean }): { ms: number; why: GapKind } {
  if (o.breath) return { ms: GAP_MS.breath, why: 'breath' };   // owner, 16 Dec 2026: 450 ms only at the four flagged Navarasa transitions
  if (o.pair) return { ms: GAP_MS.pair, why: 'pair' };
  if (o.changed) return { ms: GAP_MS.punch, why: 'punch' };
  if (cur.emotion_tag === 'EMPATHY_SUPPORT' && prev.actor !== cur.actor) return { ms: GAP_MS.lcut, why: 'lcut' };
  if (cur.actor === 'S' && prev.actor !== 'S') return { ms: GAP_MS.snap, why: 'snap' };
  if (prev.actor === cur.actor) return { ms: GAP_MS.same, why: 'same' };
  if (cur.actor === 'A') return { ms: GAP_MS.react, why: 'react' };
  return { ms: GAP_MS.default, why: 'default' };
}

export type DTurn = {
  id: string; actor: string; emotion_tag: string; start_f: number; end_f: number; speech_start_f: number; speech_end_f: number;
  phrases: { start_f: number; end_f: number }[]; gap_kind?: string;
};

/** Progress (0..1) through the clause (caption phrase) being spoken at frame f; 1 after the last phrase, 0 before the first. */
export function clauseProgress(t: DTurn, f: number): number {
  if (f < t.speech_start_f) return 0;
  if (f > t.speech_end_f) return 1;
  const p = t.phrases.find((x) => f >= x.start_f && f < x.end_f) ?? t.phrases[t.phrases.length - 1];
  if (!p) return (f - t.speech_start_f) / Math.max(1, t.speech_end_f - t.speech_start_f);
  return Math.min(1, Math.max(0, (f - p.start_f) / Math.max(1, p.end_f - p.start_f)));
}

export type ListenerState = { state: 'speaking' | 'listening' | 'request_turn' | 'idle'; progress: number; leanIn: number };

/** The state of `actor` at frame f among the turns of one scene (in order). */
export function listenerState(turns: DTurn[], actor: string, f: number): ListenerState {
  const cur = turns.find((t) => f >= t.start_f && f < t.end_f);
  if (!cur) return { state: 'idle', progress: 0, leanIn: 0 };
  if (cur.actor === actor) return { state: 'speaking', progress: clauseProgress(cur, f), leanIn: 0 };
  const idx = turns.indexOf(cur);
  const next = turns[idx + 1];
  const progress = clauseProgress(cur, f);
  // only a quick counter (snap / L-cut / pair / reaction) is an interruption; a punch gap is a new beat
  const quick = next && next.actor === actor && ['snap', 'lcut', 'pair', 'react', 'default'].includes(next.gap_kind ?? 'default');
  if (quick && f <= cur.speech_end_f && progress >= INTERRUPT_AT) {
    const u = Math.min(1, (progress - INTERRUPT_AT) / (1 - INTERRUPT_AT));
    return { state: 'request_turn', progress, leanIn: u * u * (3 - 2 * u) };
  }
  return { state: 'listening', progress, leanIn: 0 };
}
