// Gate helper: compiles AutoStageDirector.ts and walks an assembly.json frame by frame (every `step` frames), computing for every actor the opacity RivalryStage would give it:
// the same smooth "is talking" weight (ActorView in src/engine/RivalryStage.tsx) fed to ambientOpacity(). Prints {max_speaker, min_speaker, max_silent, ...} as JSON.
//   node scripts/gate/ambient-sweep.cjs <assembly.json> [step]
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const root = path.resolve(__dirname, '..', '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-amb-'));
try {
  cp.execFileSync(path.join(root, 'node_modules', '.bin', 'tsc'), [path.join(root, 'engine/autodynamic/AutoStageDirector.ts'), '--target', 'ES2023', '--module', 'commonjs', '--strict', '--skipLibCheck', '--outDir', tmp], { stdio: 'inherit' });
  const d = require(path.join(tmp, 'AutoStageDirector.js'));
  const a = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), step = Number(process.argv[3] || 6);
  const byActor = {};
  a.scenes.forEach((s) => s.turns.forEach((t) => { (byActor[t.actor] ||= []).push(t); }));
  let maxSpeaker = 0, minSpeaker = 1, maxSilent = 0, minSilent = 1, nSpeaking = 0, nSilent = 0, over = 0;
  for (let f = 0; f < a.total_frames; f += step) {
    for (const [actor, turns] of Object.entries(byActor)) {
      let w = 0;
      for (const tr of turns) w = Math.max(w, d.ss((f - (tr.speech_start_f - 8)) / 8) * (1 - d.ss((f - (tr.speech_end_f - 2)) / 10)));
      const o = d.ambientOpacity(w, 1);
      if (o > d.AMBIENT.max + 1e-9) over++;
      if (w >= 0.999) { nSpeaking++; maxSpeaker = Math.max(maxSpeaker, o); minSpeaker = Math.min(minSpeaker, o); }
      if (w <= 0.001) { nSilent++; maxSilent = Math.max(maxSilent, o); minSilent = Math.min(minSilent, o); }
    }
  }
  process.stdout.write(JSON.stringify({ frames_sampled: Math.ceil(a.total_frames / step), speaking_samples: nSpeaking, silent_samples: nSilent, max_speaker: maxSpeaker, min_speaker: minSpeaker, max_silent: maxSilent, min_silent: minSilent, over_cap: over, cap: d.AMBIENT.max, silent_cap: d.AMBIENT.silentMax }));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
