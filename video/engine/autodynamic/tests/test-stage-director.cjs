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
  assert.deepEqual(d.presentActors('hook', ['A', 'F']), ['A', 'B', 'F']);   // Madam stands on the right, nearest the shop door
  assert.deepEqual(d.presentActors('situation', ['A', 'S']), ['A', 'S']);
  assert.deepEqual(d.presentActors('demo', ['S']), ['A', 'B', 'S']);   // v1.6.0: Editor A and Chitti listen at the side while Samba teaches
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

  // ---- v1.6.0 effects, factory and camera planning
  assert.deepEqual(d.EFFECT_KINDS, ['spotlight', 'todo', 'toggles', 'glass_widgets', 'orbit', 'match_cut']);
  // crisis scenes glow red / amber, calm scenes are green
  assert.equal(d.crisisLevel('raudra'), 1); assert.equal(d.crisisLevel('bhayanaka'), 1); assert(d.crisisLevel('karuna') > 0.5); assert.equal(d.crisisLevel('shanta'), 0); assert.equal(d.crisisLevel(undefined), 0);
  assert.equal(d.ticketPulse(1.2, 0), 0); for (let t = 0; t < 4; t += 0.1) { const p = d.ticketPulse(t, 1); assert(p >= 0 && p <= 1); }
  // the spotlight follows the speech, never darker than SPOT_DIM, and is off before / long after the line
  const speech = [{ start: 600, end: 900 }, { start: 1000, end: 1200 }];
  assert.equal(d.spotlightWeight(100, speech, 60), 0); assert(d.spotlightWeight(700, speech, 60) > 0.99); assert.equal(d.spotlightWeight(1500, speech, 60), 0);
  assert(d.spotlightWeight(910, speech, 60) > 0 && d.spotlightWeight(910, speech, 60) < 1, 'falls over 0.35 s');
  assert(d.SPOT_DIM <= 0.3, 'the off-white studio and the caption stay readable');
  // todo ticks as spoken; toggles slide ON over 0.4 s with a small overshoot
  const td = d.todoState([100, 200, 300], 250, 60); assert.deepEqual(td.map((x) => x.on), [true, true, false]); assert.equal(td[0].k, 1); assert.equal(td[2].k, 0);
  assert.equal(d.toggleProgress(50, 100, 60), 0); assert.equal(d.toggleProgress(200, 100, 60), 1);
  let peak = 0; for (let f = 100; f <= 124; f++) { const v = d.toggleProgress(f, 100, 60); assert(v >= 0 && v <= 1.06); peak = Math.max(peak, v); } assert(peak > 1, 'a little overshoot');
  // orbit: items spread around the circle; the nearest is the biggest
  const o = [0, 1, 2, 3, 4].map((i) => d.orbitPos(i, 5, 3.3, 340, 300)); const front = o.reduce((a, b) => (b.depth > a.depth ? b : a));
  assert(o.every((q) => q.scale <= front.scale + 1e-9) && o.every((q) => q.depth >= 0 && q.depth <= 1));
  assert.equal(new Set(o.map((q) => q.x.toFixed(2))).size, 5);
  // match-cut: a SOFT dissolve, never shorter than 0.6 s even when asked for less (no fast cuts), 0 outside it, peak 1 in the middle
  assert.equal(d.MATCH_CUT_MIN_S, 0.6);
  assert.equal(d.matchCutVeil(99, 100, 60, 0.1), 0); assert.equal(d.matchCutVeil(137, 100, 60, 0.1), 0);   // 0.1 s asked: 0.6 s given (36 frames), over by frame 136
  assert(d.matchCutVeil(118, 100, 60, 0.1) > 0.99); let rise = 0; for (let f = 100; f < 118; f++) rise = Math.max(rise, d.matchCutVeil(f + 1, 100, 60, 0.1) - d.matchCutVeil(f, 100, 60, 0.1)); assert(rise < 0.2, 'no step bigger than 20 % per frame: ' + rise);
  // workers walk a closed loop continuously (no jump) and always face their walking direction
  const loop = [[0, 0], [300, 0], [300, 100], [0, 100]];
  let last = d.pathAt(loop, 0); for (let dist = 5; dist < 1700; dist += 5) { const q = d.pathAt(loop, dist); assert(Math.hypot(q.x - last.x, q.y - last.y) < 7, 'continuous at ' + dist); last = q; }
  assert.equal(d.pathAt(loop, 100).dir, 1); assert.equal(d.pathAt(loop, 700).dir, -1);
  // Madam's three scoldings are three different motions; flinch grows from insult to aggressive; the camera pushes in differently
  const mm = ['insult', 'growl', 'aggressive'].map((k) => d.scoldMotion(k, 2.2, 0.8, -1));
  assert.equal(new Set(mm.map((m) => [m.lean, m.lunge, m.rot, m.shakeX].map((v) => v.toFixed(2)).join('|'))).size, 3, 'three different motions');
  assert.deepEqual(d.scoldMotion(undefined, 1, 1, 1), { lean: 0, lunge: 0, rot: 0, sx: 1, sy: 1, shakeX: 0 });
  assert(d.flinch('insult', 0.5) < d.flinch('growl', 0.5) && d.flinch('growl', 0.5) < d.flinch('aggressive', 0.5) && d.flinch(undefined, 1) === 0);
  assert.equal(d.pushScale(undefined, 0.5), 1); for (const k of ['cry', 'insult', 'growl', 'aggressive']) { assert(d.pushScale(k, 0) <= 1.01 && d.pushScale(k, 1) > 1.15 && d.pushScale(k, 1) < 1.5, k + ' close-up 1.15-1.5x'); }
  assert(d.pushScale('growl', 0.3) > d.pushScale('insult', 0.3), 'a growl snaps in faster than an insult creeps');
  assert.equal(d.DEMO_LISTENER_SCALE < d.LISTENER_SCALE, true);
  console.log('stage director: seats, presence, antics, camera, one-line captions, v1.6.0 effects / factory / scolds OK');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
