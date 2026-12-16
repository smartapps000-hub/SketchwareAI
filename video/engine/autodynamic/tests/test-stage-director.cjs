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
  assert.deepEqual(d.presentActors('hook', ['A']), ['A']);   // v1.7.0: Chitti steps in beside Editor A later
  assert.deepEqual(d.presentActors('hook', ['A', 'F']), ['A', 'F']);   // Madam stands on the right, nearest the shop door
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

  // ---- v1.7.0: shop blocking, camera shots, walk-forward, no rotation
  const sp = d.shopSeats(['A', 'B', 'F']);
  assert.equal(sp.B - sp.A, d.SHOP_X.PAIR_GAP); assert(sp.B - sp.A < 200, 'Chitti stands right beside Editor A (centres a hand apart)');
  assert(d.shopSeats(['A']).A === d.SHOP_X.A && d.shopSeats(['A', 'F']).F === d.SHOP_X.F_ALONE);
  for (const set of [['A'], ['A', 'B'], ['A', 'F'], ['A', 'B', 'F'], ['A', 'B', 'F', 'S'], ['A', 'B', 'S']]) { const o2 = d.shopSeats(set); for (const [k, x] of Object.entries(o2)) assert(x < d.INSERT_X + 220, k + ' stays left of the insert zone (' + x + ')'); }
  assert(d.INSERT_X >= 1000, 'the chat bubble and the receipt live in the open right-centre');
  // camera: wide is the identity; a close shot puts the head top at its screen row and the subject at the chosen screen x; blends are straight lines
  assert.deepEqual(d.shotCam('wide', 500, 500), { s: 1, tx: 0, ty: 0 });
  const cc = d.shotCam('close', 470, 700); assert(cc.s > 2 && cc.s < 2.4, '85 mm waist-up');
  assert(Math.abs(cc.s * 470 + cc.tx - 700) < 1e-9 && Math.abs(cc.s * (d.FLOOR_Y - 680) + cc.ty - d.SHOT_HEAD_Y.close) < 1e-9);
  assert(d.shotCam('two', 548, 820).s > 1.6 && d.shotCam('two', 548, 820).s < d.SHOT_ZOOM.close);
  const mid = d.blendCam(d.CAM_WIDE, cc, 0.5); assert(Math.abs(mid.s - (1 + cc.s) / 2) < 1e-9 && Math.abs(mid.tx - cc.tx / 2) < 1e-9);
  const pc = d.pushCam(d.CAM_WIDE, 1, 0.04); assert(Math.abs(pc.s - 1.04) < 1e-9 && Math.abs(960 * pc.s + pc.tx - 960) < 1e-9, 'push-in about the screen centre, 3-5 %');
  assert(d.pushCam(d.CAM_WIDE, 0, 0.04).s === 1 && d.CAM_EASE_S >= 0.5, 'a camera move is eased over at least half a second: no fast cuts');
  assert.equal(d.closeScreenX(470), 700); assert.equal(d.closeScreenX(1230), 1180);
  // walking forward from the counter: depth grows monotonically, feet come down, bounce only while walking, and stops exactly at the seat
  let lastU = -1, lastScale = 0; for (let t = 0; t <= 2.4; t += 0.05) { const w = d.walkForward(t, 2.4); assert(w.u >= lastU - 1e-12 && w.scale >= lastScale - 1e-12 && w.bob <= 0 && w.bob >= -10.01); lastU = w.u; lastScale = w.scale; }
  const wk0 = d.walkForward(0, 2.4), wk1 = d.walkForward(2.4, 2.4);
  assert.equal(wk0.scale, d.WALK_FAR_SCALE); assert.equal(wk1.scale, 1); assert.equal(wk1.lift, 0); assert.equal(wk1.bob, 0); assert(wk1.done && !wk0.done);
  assert.equal(d.turnSquash(0, 1), 1); assert(d.turnSquash(1.2, 1) < 0.9 && d.turnSquash(1.2, 1) > 0.8); assert.equal(d.turnSquash(2, 1), 1);
  const pat = d.patMotion(0.1, 0.8, -1); assert(pat.dx <= 0 && pat.dy >= 0); assert(Math.abs(d.patMotion(0.1, 0.8, 1).dx + pat.dx) < 1e-9);
  assert.equal(d.rimLight(0), undefined); assert(/drop-shadow/.test(d.rimLight(1)));
  // owner's rule: no character ever rotates. The puppet and the stage may not use a rotate( in code (comments excluded).
  const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '')).join('\n');
  const puppet = stripComments(fs.readFileSync(path.join(engine, 'RigPuppet.tsx'), 'utf8'));
  assert(!/rotate\s*\(/.test(puppet) && !/rotate\s*:/.test(puppet), 'RigPuppet must not rotate (cardboard-cutout sway)');
  // v1.8.0: the framed cast (waist-up cards): widths, rows, areas, pose cycling, cross-fades, crops, breathing; no rotation in the card file either
  assert.equal(d.cardWidth(1, 1800), 440); assert.equal(d.cardWidth(2, 860), 410); assert.equal(d.cardWidth(3, 860), 260); assert.equal(d.cardWidth(4, 800), 250);
  const row = d.cardRow(['A', 'B', 'S'], [60, 1860]);
  assert.equal(row.w, 440);
  assert(row.x.A < row.x.B && row.x.B < row.x.S && row.x.B - row.x.A === row.w + d.CARD.gap);
  assert(row.x.A - row.w / 2 >= 60 && row.x.S + row.w / 2 <= 1860);
  const rev = d.cardRow(['A', 'S'], [1000, 1860], true); assert(rev.x.S < rev.x.A, 'phone on the left: the teacher stands nearest the phone');
  assert.deepEqual(d.cardArea('left', false, false), [1000, 1860]); assert.deepEqual(d.cardArea(null, false, true), [60, 1150]);
  assert.equal(d.cardTop(440), 852 - 640); assert(d.cardTop(220) > d.cardTop(440));
  const tlB = d.poseTimeline('B', [
    { start_f: 100, tag: 'EMPATHY_SUPPORT', demo: false, celebrate: false }, { start_f: 300, tag: 'EMPATHY_SUPPORT', demo: false, celebrate: false },
    { start_f: 500, tag: 'REGULAR_ANCHOR', demo: true, celebrate: false }, { start_f: 700, tag: 'REGULAR_ANCHOR', demo: true, celebrate: false },
    { start_f: 900, tag: 'COMEDIC_PLAYFUL', demo: false, celebrate: true }]);
  for (let i = 1; i < tlB.length; i++) assert.notEqual(tlB[i].pose, tlB[i - 1].pose, 'never the same pose twice in a row');
  assert.equal(tlB[1].pose, 'r02_open_palms'); assert.equal(tlB[tlB.length - 1].pose, 'celebrate');
  assert.deepEqual(d.poseTimeline('A', [{ start_f: 5, tag: 'X', demo: false, celebrate: false }]), [{ start_f: -1e9, pose: 'neutral' }]);
  const pa = d.poseAt(tlB, 150, 20); assert.equal(pa.cur, tlB[1].pose); assert(pa.u > 0.9 && pa.u <= 1);
  assert(d.poseAt(tlB, 105, 20).u < 0.5); assert.equal(d.poseAt(tlB, 105, 20).prev, 'r02_neutral');
  assert.equal(d.closeCrop('REGULAR_ANCHOR', false, 2), 1); assert(Math.abs(d.closeCrop('SAD_HEARTBROKEN', false, 2) - 1.28) < 1e-9); assert.equal(d.closeCrop('SAD_HEARTBROKEN', false, 0), 1);
  for (let t = 0; t < 20; t += 0.37) { const b = d.breathScale(t, 1.3, 1); assert(b >= 1 && b <= 1.0151, 'breathing stays 1.00 -> 1.015'); }
  const card = stripComments(fs.readFileSync(path.join(engine, 'CastCard.tsx'), 'utf8'));
  assert(!/rotate\s*\(/.test(card) && !/rotate\s*:/.test(card), 'CastCard must not rotate');
  console.log('stage director: seats, presence, antics, camera, one-line captions, v1.6.0 effects / factory / scolds, v1.7.0 blocking / shots / walk / no rotation, v1.8.0 framed cast OK');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
