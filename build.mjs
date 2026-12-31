// Bouwt de site naar dist/: één gebundeld script plus de statische bestanden.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'esm', minify: true, target: ['es2020', 'safari15', 'chrome90'],
  outfile: 'dist/app.js', platform: 'browser', legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' }
});
cpSync('public', 'dist', { recursive: true });
const v = createHash('sha1').update(readFileSync('dist/app.js')).update(readFileSync('dist/styles.css')).digest('hex').slice(0, 10);
const html = readFileSync('dist/index.html', 'utf8').replaceAll('__V__', v);
writeFileSync('dist/index.html', html);
writeFileSync('dist/.nojekyll', '');
if (!existsSync('dist/audio/manifest.json')) { mkdirSync('dist/audio', { recursive: true }); writeFileSync('dist/audio/manifest.json', JSON.stringify({ clips: {} })); }
const kb = Math.round(readFileSync('dist/app.js').length / 1024);
console.log(`gebouwd: dist/ (app.js ${kb} KB, versie ${v})`);
