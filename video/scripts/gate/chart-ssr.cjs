// Gate helper: server-side renders the price / time chart (engine/autodynamic/Tinycharts.tsx, plain React + SVG, no Remotion runtime) at chosen seconds and prints the
// text nodes of the SVG as JSON, so a gate can read what the viewer would see ("2 Mins" whole, or "2 Mi" while it is still being typed).
//   node scripts/gate/chart-ssr.cjs <card length seconds> <fps> <second> [second ...]
const path = require('path'), fs = require('fs'), os = require('os');
const tmpRoot = path.resolve(__dirname, '..', '..', 'out'); fs.mkdirSync(tmpRoot, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpRoot, 'gate-chart-'));   // inside the project so node resolves react from node_modules
try {
  const root = path.resolve(__dirname, '..', '..');
  require(path.join(root, 'node_modules', 'esbuild')).buildSync({
    entryPoints: [path.join(root, 'engine/autodynamic/Tinycharts.tsx')], bundle: true, platform: 'node', format: 'cjs', outfile: path.join(tmp, 'tc.cjs'),
    external: ['react', 'react-dom'], jsx: 'transform', logLevel: 'silent',
  });
  const React = require(path.join(root, 'node_modules', 'react')), { renderToStaticMarkup } = require(path.join(root, 'node_modules', 'react-dom', 'server.node.js'));
  const { CompareChart } = require(path.join(tmp, 'tc.cjs'));
  const [lenS, fpsS, ...secs] = process.argv.slice(2).map(Number);
  const fps = fpsS, out = {};
  for (const s of secs) {
    const html = renderToStaticMarkup(React.createElement(CompareChart, { frame: Math.round(s * fps), start: 0, end: Math.round(lenS * fps), fps, x: 0, y: 0, w: 1260, h: 610 }));
    out[s] = { texts: [...html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]), visible: html.length > 0 };
  }
  process.stdout.write(JSON.stringify(out));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
