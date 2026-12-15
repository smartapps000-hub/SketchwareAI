// node engine/autodynamic/tests/test-stage-director.cjs   (needs tsc: PATH=$PWD/node_modules/.bin:$PATH)
// Open-floor seating, speaker 100 % / listener 85 %, antics, camera punches and the strictly one-line captions of AutoStageDirector.
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict'), os = require('os'), cp = require('child_process');
const engine = path.resolve(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aitech-stage-'));
try {
  cp.execFileSync('tsc', [path.join(engine, 'AutoStageDirector.ts'), '--target', 'ES2023', '--module', 'commonjs', '--strict', '--skipLibCheck', '--outDir', tmp], { stdio: 'inherit' });
  const d = require(path.join(tmp, 'AutoStageDirector.js'));

  // scale: speaker 100 %, listeners 85 %
  assert.equal(d.scaleFor(true), 1.0); assert.equal(d.scaleFor(false), 0.85);

  // seats: left to right in SEAT_ORDER, equal slots inside the area, never outside it; the phone side leaves its half free
  const s3 = d.seats(['S', 'A', 'B'], [180, 1740]);
  assert(s3.A < s3.B && s3.B < s3.S, 'A, then Chitti, then Samba');
  for (const x of Object.values(s3)) assert(x > 180 && x < 1740);
  assert.deepEqual(d.seats(['S', 'A'], [1010, 1830], true), { S: 1215, A: 1625 });   // phone on the left: Samba stands nearest it
  assert.deepEqual(d.characterArea('left', false), [1010, 1830]); assert.deepEqual(d.characterArea('right', false), [100, 900]);
  const left = d.chipColumn('left'), right = d.chipColumn('right'), none = d.chipColumn(null);
  assert(left.x + left.w <= 1010 && right.x + right.w <= 1376 && right.x >= 900 && none.x >= 1260, 'chips never meet the phone or the characters');
  // the phone (96..544 left, 1376..1824 right) is clear of the chip column and the character area on both sides
  assert(544 <= left.x && 900 <= right.x);

  // presence by scene kind
  assert.deepEqual(d.presentActors('hook', ['A']), ['A', 'B']);
  assert.deepEqual(d.presentActors('hook', ['A', 'F']), ['A', 'F', 'B']);
  assert.deepEqual(d.presentActors('situation', ['A', 'S']), ['A', 'S']);
  assert.deepEqual(d.presentActors('demo', ['S']), ['A', 'S']);
  assert.deepEqual(d.presentActors('payoff', ['B', 'A', 'S']), ['A', 'B', 'S']);

  // antics are deterministic and every kind starts and ends at rest
  assert.deepEqual(d.planAntic('S02S', 'A', 'C02-02'), d.planAntic('S02S', 'A', 'C02-02'));
  // over the real episode's scene / actor / turn ids every kind shows up (the antics must not look like one repeated gag)
  const tl = JSON.parse(fs.readFileSync(path.join(engine, '..', '..', 'scripts', 'christian-timeline.json'), 'utf8'));
  const counts = {};
  for (const sc of tl.scenes) for (const t of sc.turns) for (const who of ['A', 'B', 'S']) { if (who === t.actor) continue; const k = d.planAntic(sc.id, who, t.id).kind; counts[k] = (counts[k] || 0) + 1; }
  for (const k of ['nudge', 'face_push', 'slip', 'jump', 'none']) assert(counts[k] > 0, 'antic kind ' + k + ' never planned: ' + JSON.stringify(counts));
  for (const k of ['nudge', 'face_push', 'slip', 'jump']) {
    assert.deepEqual(d.anticPose(k, 0, 1), d.NEUTRAL); assert.deepEqual(d.anticPose(k, 1, 1), d.NEUTRAL);
    let best = 0; for (let u = 0.05; u < 1; u += 0.05) { const q = d.anticPose(k, u, 1); best = Math.max(best, Math.abs(q.dx) + Math.abs(q.dy) + Math.abs(q.rot)); } assert(best > 10, k + ' moves');
  }
  assert(d.anticPose('face_push', 0.5, 1).dx > 0 && d.anticPose('face_push', 0.5, -1).dx < 0, 'toward the speaker');
  assert(d.joyPose(0.2).dy < -10 && d.joyPose(1 / 1.7).dy > -1, "a hop up, then landed");

  // walk in: arrives, with a bob only while walking
  const w0 = d.walkIn(2200, 1500, 0, 1.3), w1 = d.walkIn(2200, 1500, 1.3, 1.3);
  assert.equal(w0.x, 2200); assert.equal(w1.x, 1500); assert(w1.done && w1.bob === 0);

  // camera: snap zoom and reaction cut punch and return; the flashback shake dies out in 0.7 s
  const fx = [{ kind: 'snap_zoom', f: 100, dur_f: 20 }, { kind: 'reaction_cut', f: 200, dur_f: 40 }];
  assert.equal(d.camAt(fx, 50, null, 60).scale, 1); assert(d.camAt(fx, 110, null, 60).scale > 1.04);
  assert(d.camAt(fx, 205, null, 60).flash > 0.5); assert.equal(d.camAt(fx, 300, null, 60).flash, 0);
  assert(Math.abs(d.camAt([], 6, 0, 60).dx) > 0 && d.camAt([], 60, 0, 60).dx === 0);

  // captions: ONE line at a time; never wider than the area; each line lives from its first word to the next line's first word
  const words = 'arjentgaa okka rojulone kyaalendar kaavaalantundu naaku vachchi cheyyaali ra'.split(' ').map((r, i) => ({ te: '', roman: r, start_f: 100 + i * 20, end_f: 118 + i * 20 }));
  const lines = d.captionLines(words, 520, 52, 400);
  assert(lines.length >= 2);
  lines.forEach((l, i) => {
    const wd = l.words.reduce((s, x, k) => s + d.wordWidth(x.roman, 52) + (k ? 52 * 0.3 : 0), 0);
    assert(wd <= 520 || l.words.length === 1, 'line ' + i + ' fits');
    assert.equal(l.end_f, i + 1 < lines.length ? lines[i + 1].start_f : 400);
  });
  for (let f = 90; f < 420; f++) { const n = lines.filter((l) => d.lineAt(lines, f, 0) === l).length; assert(n <= 1); }
  assert.equal(d.lineAt(lines, 40, 6), null);
  assert.equal(d.lineAt(lines, 420, 6), null);
  assert.equal(d.lineAt(lines, 100, 6), lines[0]);
  assert.equal(d.chipTop(0), 190); assert.equal(d.chipTop(2), 398);
  console.log('stage director: seats, presence, antics, camera, one-line captions OK');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
