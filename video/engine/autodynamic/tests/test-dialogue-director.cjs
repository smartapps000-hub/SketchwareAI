// node engine/autodynamic/tests/test-dialogue-director.cjs   (needs tsc: PATH=$PWD/node_modules/.bin:$PATH)
// Checks AutoDialogueDirector.gapFor against the golden table the Python assembler writes (engine/rivalry/tests/dialogue-gaps-golden.json),
// the 60 % interruption rule, and the -80 ms L-cut / +80 ms snap / 120 ms everywhere else of script v1.6.0 (owner: no gaps after a spoken line).
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict'), os = require('os'), cp = require('child_process');
const engine = path.resolve(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aitech-dir-'));
try {
  cp.execFileSync('tsc', [path.join(engine, 'AutoDialogueDirector.ts'), '--target', 'ES2023', '--module', 'commonjs', '--strict', '--skipLibCheck', '--outDir', tmp], { stdio: 'inherit' });
  const m = require(path.join(tmp, 'AutoDialogueDirector.js'));
  const golden = JSON.parse(fs.readFileSync(path.join(engine, '..', 'rivalry', 'tests', 'dialogue-gaps-golden.json'), 'utf8'));
  for (const r of golden.rows) {
    const got = m.gapFor(r.prev, r.cur, { pair: r.pair, changed: r.changed });
    assert.equal(got.ms, r.ms, JSON.stringify(r)); assert.equal(got.why, r.why, JSON.stringify(r));
  }
  assert.deepEqual({ ...m.GAP_MS }, { lcut: -80, snap: 80, pair: 120, punch: 120, same: 120, react: 120, default: 120, breath: 450 });
  assert.deepEqual(m.gapFor({ actor: 'A', emotion_tag: 'x' }, { actor: 'F', emotion_tag: 'x' }, { breath: true, changed: true }), { ms: 450, why: 'breath' });
  assert.deepEqual(m.gapFor({ actor: 'A', emotion_tag: 'x' }, { actor: 'B', emotion_tag: 'x' }, { pair: true, breath: true }), { ms: 450, why: 'breath' });
  assert.equal(m.INTERRUPT_AT, 0.6);

  // a listener who speaks next leans in once 60 % of the current clause has been spoken (only for a quick counter)
  const turn = (id, actor, a, b, gap) => ({ id, actor, emotion_tag: 'x', start_f: a, end_f: b + 6, speech_start_f: a, speech_end_f: b, phrases: [{ start_f: a, end_f: b }], gap_kind: gap });
  const turns = [turn('T1', 'A', 0, 100, 'lead-in'), turn('T2', 'S', 110, 200, 'snap')];
  assert.equal(m.listenerState(turns, 'S', 30).state, 'listening');
  assert.equal(m.listenerState(turns, 'S', 59).leanIn, 0);
  const at = m.listenerState(turns, 'S', 80);
  assert.equal(at.state, 'request_turn'); assert(at.leanIn > 0 && at.leanIn < 1);
  assert(Math.abs(m.listenerState(turns, 'S', 100).leanIn - 1) < 1e-9);
  assert.equal(m.listenerState(turns, 'A', 50).state, 'speaking');
  const punch = [turn('T1', 'A', 0, 100, 'lead-in'), turn('T2', 'S', 150, 200, 'punch')];
  assert.equal(m.listenerState(punch, 'S', 90).state, 'listening');                  // a punch gap is a new beat, not an interruption
  console.log(`${golden.rows.length} gap rows, the owner's numbers and the 60 % interruption rule match`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
