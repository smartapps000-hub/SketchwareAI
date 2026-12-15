// node engine/autodynamic/tests/test-audio-profile.cjs   (needs tsc on PATH: PATH=$PWD/node_modules/.bin:$PATH)
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict'), os = require('os'), cp = require('child_process');
const engine = path.resolve(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aitech-audio-'));
try {
  cp.execFileSync('tsc', [path.join(engine, 'audioProfile.ts'), '--target', 'ES2023', '--module', 'commonjs', '--strict', '--skipLibCheck', '--resolveJsonModule', '--esModuleInterop', '--outDir', tmp], { stdio: 'inherit' });
  const m = require(path.join(tmp, 'autodynamic', 'audioProfile.js'));
  const golden = JSON.parse(fs.readFileSync(path.join(engine, '..', 'rivalry', 'tests', 'audio-profile-golden.json'), 'utf8'));
  let n = 0;
  for (const r of golden.rows) {
    const { w, kind } = m.speechWeight(golden.spans, r.t, m.audioProfile.attack_ms / 1000, m.audioProfile.release_ms / 1000);
    assert(Math.abs(w - r.w) < 1e-8, `weight at ${r.t}: ${w} vs ${r.w}`);
    assert.equal(kind, r.kind);
    assert(Math.abs(m.levelFor(m.audioProfile, w, kind, r.punch) - r.level) < 1e-8, `level at ${r.t} punch=${r.punch}`);
    n++;
  }
  // the owner's rules, stated once in numbers
  assert.equal(m.audioProfile.pre_rise_ms, 1000);
  assert(m.audioProfile.speech.tutorial >= 0.02 && m.audioProfile.speech.emotional <= 0.03, '2-3 % speech ducking');
  assert(m.audioProfile.peak > m.audioProfile.gap && m.audioProfile.gap > m.audioProfile.speech.emotional);
  console.log(`${n} golden rows and the owner's ducking numbers match`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
