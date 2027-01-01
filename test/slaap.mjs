// Telefoon valt in slaap en wordt weer wakker: komt hij snel terug, met de juiste stand?
//   npm run build && node test/slaap.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 8098, BASE = `http://localhost:${PORT}`, B = encodeURIComponent(`ws://localhost:${PORT}/mqtt`);
const OUT = 'test/shots'; mkdirSync(OUT, { recursive: true });
const bad = []; const check = (ok, m) => { console.log(ok ? '✓' : '✗', m); if (!ok) bad.push(m); };
await startServer(PORT);
const b = await chromium.launch();
const tv = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
await tv.goto(`${BASE}/?tv&new&broker=${B}`); await tv.click('#gate');
const code = await tv.evaluate(() => window.__ttk.game.s.code);
async function phone(id, w = 390, h = 844) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => {
    window.__ws = []; window.__slaapt = false; const W = window.WebSocket;
    window.WebSocket = new Proxy(W, { construct(t, a) { if (window.__slaapt) throw new Error('slaapt'); const s = new t(...a); window.__ws.push(s); return s; } });
    window.__awake = 0;
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__awake++; const l = new EventTarget(); l.release = async () => { window.__awake--; l.dispatchEvent(new Event('release')); }; return l; } } });
    window.__zet = hidden => { window.__slaapt = hidden; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => hidden ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); };
  });
  const p = await ctx.newPage(); p.on('pageerror', e => { if (!/slaapt/.test(e.message)) bad.push(`${id}: ${e.message}`); });
  await p.goto(`${BASE}/?g=${code}&broker=${B}`);
  await p.click(`.who[data-pid="${id}"]`); await p.waitForSelector(`.who.mine[data-pid="${id}"]`); await p.click('[data-act=done]');
  return p;
}
const [toos, lara] = await Promise.all([phone('toos'), phone('lara', 360, 640)]);
await tv.click('[data-act=makeTeams]'); await tv.waitForTimeout(400); await tv.click('[data-act=startGame]');
await tv.waitForFunction(() => window.__ttk.game.s.turn?.state === 'ready');
// Beurt aan een bepaalde speler geven, met een kaart die daarbij hoort
const give = (id, mates) => tv.evaluate(async ([id, mates]) => {
  const g = window.__ttk.game, s = g.s, tm = s.teams[0], o = s.teams[1];
  o.members = s.order.filter(x => x !== id && !mates.includes(x)); tm.members = [id, ...mates]; tm.next = 0; s.teamIdx = 1; s.turn.team = o.id;
  for (let i = 0; i < 4 && s.turn.describer !== id; i++) { tm.next = 0; g.nextTurn(); }
  return s.turn.describer;
}, [id, mates]);

// De teams zijn geloot: eerst iemand anders de beurt geven, anders is Toos soms zelf aan de beurt
check(await give('maarten', ['roel']) === 'maarten', 'Maarten is aan de beurt'); await tv.waitForTimeout(500);
check(await toos.evaluate(() => window.__awake) === 0, 'wachtende telefoon mag slapen');
// 1. Toos' telefoon slaapt (verbinding weg) en dan is Toos aan de beurt
await toos.evaluate(() => { window.__zet(true); window.__ws.at(-1).close(); });
await tv.waitForFunction(() => !window.__ttk.game.isOnline('toos'), null, { timeout: 8000 });
check(await give('toos', ['hans', 'roel']) === 'toos', 'Toos is aan de beurt');
await tv.waitForSelector('text=pak je telefoon erbij', { timeout: 5000 });
check(true, 'TV vraagt om de telefoon erbij te pakken');
await lara.waitForSelector('[data-act=takeover]', { timeout: 5000 }); check(true, 'een ander kan de beurt overnemen als dat nodig is');
await tv.screenshot({ path: `${OUT}/tv-30-telefoon-slaapt.png` });
let t0 = Date.now(); await toos.evaluate(() => window.__zet(false));
await toos.waitForSelector('[data-act=start]', { timeout: 8000 }); let ms = Date.now() - t0;
check(ms < 1500, `START staat ${ms} ms na ontgrendelen klaar`);
await tv.waitForFunction(() => window.__ttk.game.isOnline('toos'), null, { timeout: 5000 }); check(true, 'TV ziet Toos weer');
check(await toos.evaluate(() => window.__awake) === 1, 'scherm blijft aan tijdens de eigen beurt');
await toos.click('[data-act=start]', { force: true });
await tv.waitForFunction(() => { const x = window.__ttk.game.s.turn; return x.state === 'playing' && Date.now() > x.startAt; }, null, { timeout: 12000 });
await toos.waitForTimeout(1300); await toos.screenshot({ path: `${OUT}/phone-30-hulpjes.png` });
const [a, c] = await Promise.all([toos.textContent('#ttxt'), tv.textContent('#tnum')]);
check(Math.abs(Number(a) - Number(c)) <= 1, `klok gelijk na het slapen (telefoon ${a}, TV ${c})`);
await toos.click('.term[data-i="0"]'); await toos.click('[data-act=finish]'); await toos.click('[data-act=confirm]');
await tv.waitForFunction(() => window.__ttk.game.s.turn.state === 'scored'); await toos.waitForTimeout(400);
check(await toos.evaluate(() => window.__awake) === 0, 'na de beurt mag het scherm weer uit');
// 2. Lang geslapen, verbinding lijkt nog goed maar kan dood zijn: toch opnieuw verbinden
const before = await lara.evaluate(() => { window.__zet(true); return window.__ws.length; });
check(await give('lara', ['hans', 'maarten']) === 'lara', 'Lara is aan de beurt');
await lara.waitForTimeout(8300); t0 = Date.now(); await lara.evaluate(() => window.__zet(false));
await lara.waitForFunction(n => window.__ws.length > n, before, { timeout: 5000 });
await lara.waitForSelector('[data-act=start]', { timeout: 8000 });
check(true, `na lang slapen opnieuw verbonden (${Date.now() - t0} ms)`);
await lara.waitForFunction(() => document.querySelector('#status').classList.contains('hidden'), null, { timeout: 5000 });
await lara.click('[data-act=start]', { force: true });
await tv.waitForFunction(() => { const x = window.__ttk.game.s.turn; return x.state === 'playing' && Date.now() > x.startAt; }, null, { timeout: 12000 });
await lara.waitForTimeout(800); await lara.screenshot({ path: `${OUT}/phone-31-hulpjes-klein.png`, fullPage: true });
// 3. Schakelaar "altijd aan" (bij wie niet aan de beurt is)
await toos.click('[data-act=awake]'); await toos.waitForTimeout(200);
check(await toos.evaluate(() => window.__awake) === 1, 'schakelaar: scherm altijd aan'); await toos.screenshot({ path: `${OUT}/phone-32-wachten.png` });
await toos.click('[data-act=awake]'); await toos.waitForTimeout(200);
check(await toos.evaluate(() => window.__awake) === 0, 'schakelaar: weer zuinig');
await b.close(); console.log(bad.length ? 'PROBLEMEN: ' + bad.join(' | ') : 'slaapstand: in orde'); process.exit(bad.length ? 1 : 0);
