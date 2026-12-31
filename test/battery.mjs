// Meet hoeveel werk een telefoon doet (accu): beeldjes tekenen, rekentijd en netwerkverkeer.
//   npm run build && node test/battery.mjs [--check]
import { createRequire } from 'node:module';
import { startServer } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 8099, BASE = `http://localhost:${PORT}`, B = encodeURIComponent(`ws://localhost:${PORT}/mqtt`);
await startServer(PORT);
const b = await chromium.launch();
const tv = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
await tv.goto(`${BASE}/?tv&new&broker=${B}`); await tv.click('#gate');
const code = await tv.evaluate(() => window.__ttk.game.s.code);
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  window.__raf = 0; window.__awake = false; const o = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => o(t => { window.__raf++; f(t); });
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__awake = true; const l = new EventTarget(); l.release = async () => { window.__awake = false; l.dispatchEvent(new Event('release')); }; return l; } } });
});
const p = await ctx.newPage();
let frames = 0; p.on('websocket', ws => ws.on('framereceived', () => frames++));
const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
await p.goto(`${BASE}/?g=${code}&broker=${B}`);
await p.click('.who[data-pid="hans"]'); await p.waitForSelector('.who.mine[data-pid="hans"]'); await p.click('[data-act=done]');
await p.waitForFunction(() => document.querySelector('#fx').style.visibility === 'hidden', null, { timeout: 20000 }).catch(() => {}); // confetti van het inloggen laten uitvallen
await p.waitForTimeout(2600);
const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
const out = {};
async function measure(name, secs = 6) {
  const a = await metrics(), r = await p.evaluate(() => window.__raf), f = frames, t0 = Date.now();
  await p.waitForTimeout(secs * 1000);
  const c = await metrics(), s = (Date.now() - t0) / 1000;
  const anims = await p.evaluate(() => document.getAnimations().filter(x => x.playState === 'running' && x.effect.getComputedTiming().iterations === Infinity).length);
  out[name] = { beeldjesPerSec: +(((await p.evaluate(() => window.__raf)) - r) / s).toFixed(1), rekentijdMsPerSec: +((c.TaskDuration - a.TaskDuration) * 1000 / s).toFixed(1), stijlPerSec: +((c.RecalcStyleCount - a.RecalcStyleCount) / s).toFixed(1), eindelozeAnimaties: anims, berichtenPerSec: +((frames - f) / s).toFixed(2), schermAan: await p.evaluate(() => window.__awake) };
  console.log(name.padEnd(16), JSON.stringify(out[name]));
}
await measure('lobby');
await tv.click('[data-act=makeTeams]'); await tv.waitForTimeout(400); await tv.click('[data-act=startGame]');
await tv.waitForFunction(() => window.__ttk.game.s.turn?.state === 'ready');
const turnFor = (id, state) => tv.evaluate(([id, state]) => {
  const g = window.__ttk.game, t = g.s.turn; t.describer = id; t.team = g.s.teams.find(x => x.members.includes(id)).id; t.time = 60;
  t.state = 'ready'; if (state === 'playing') { t.state = 'playing'; t.startAt = Date.now(); t.endAt = Date.now() + 60000; t.go = true; } g.changed();
}, [id, state]);
await turnFor('lara', 'ready'); await p.waitForTimeout(500); await measure('wachten');
await turnFor('lara', 'playing'); await p.waitForTimeout(500); await measure('ander-speelt');
await turnFor('hans', 'playing'); await p.waitForTimeout(500); await measure('eigen-beurt');
await b.close();
if (process.argv.includes('--check')) {
  const bad = [];
  for (const k of ['lobby', 'wachten']) { if (out[k].beeldjesPerSec > 1 || out[k].eindelozeAnimaties || out[k].schermAan || out[k].berichtenPerSec > 1.5 /* één klokbericht = 5 stukjes */) bad.push(k); }
  if (out['ander-speelt'].beeldjesPerSec > 5 || out['ander-speelt'].eindelozeAnimaties) bad.push('ander-speelt');
  if (!out['eigen-beurt'].schermAan) bad.push('eigen-beurt: scherm moet aan blijven');
  console.log(bad.length ? 'TE VEEL: ' + bad.join(', ') : 'accu: in orde'); process.exit(bad.length ? 1 : 0);
}
process.exit(0);
