// Speelt een heel potje met het gezin Dennis, Sanne, Noa en Max (elk een eigen telefoon),
// en controleert het wisselen van gezelschap op het hoofdscherm.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
import { buildCategories, knows } from '../src/engine/cards.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 8095, BASE = `http://localhost:${PORT}`, B = encodeURIComponent(`ws://localhost:${PORT}/mqtt`);
const catBy = Object.fromEntries(buildCategories().map(c => [c.key, c]));
const problems = [], errs = [];
const check = (ok, msg) => { if (!ok) { problems.push(msg); console.log('✗', msg); } };
mkdirSync('test/shots', { recursive: true });
await startServer(PORT);
const browser = await chromium.launch();
const open = async (name, w, h, url) => {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on('pageerror', e => errs.push(`${name}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errs.push(`${name}: ${m.text()}`); });
  await page.goto(url);
  return page;
};
const tv = await open('tv', 1920, 1080, `${BASE}/?tv&new&broker=${B}`);
await tv.click('#gate');
const host = () => tv.evaluate(() => JSON.parse(JSON.stringify(window.__ttk.game.s)));
const code = (await host()).code;
await tv.click('[data-act=family][data-key=samen]');
check((await host()).order.length === 11, 'samen = 11 spelers');
await tv.screenshot({ path: 'test/shots/tv-21-allemaal-samen.png' });
await tv.click('[data-act=family][data-key=dennis]');
check((await host()).order.join() === 'dennis,sanne,noa,max', 'gezin Dennis geladen');
const phones = {};
for (const pid of ['dennis', 'sanne', 'noa', 'max']) {
  const p = phones[pid] = await open(pid, 390, 844, `${BASE}/?g=${code}&broker=${B}`);
  await p.waitForSelector(`.who[data-pid="${pid}"]`, { timeout: 15000 });
  await p.click(`.who[data-pid="${pid}"]`);
  await p.waitForSelector(`.who.mine[data-pid="${pid}"]`);
  await p.click('[data-act=done]');
}
await tv.waitForTimeout(800);
await tv.screenshot({ path: 'test/shots/tv-20-gezin-dennis.png' });
await tv.click('[data-act=makeTeams]');
await tv.waitForTimeout(600);
await tv.screenshot({ path: 'test/shots/tv-22-teams-dennis.png' });
await tv.click('[data-act=startGame]');
let turns = 0; const seen = new Set(), described = new Set();
for (; turns < 50; turns++) {
  await tv.waitForFunction(() => { const s = window.__ttk.game.s; return s.phase === 'end' || s.turn?.state === 'ready'; }, null, { timeout: 30000 });
  const s = await host();
  if (s.phase === 'end') break;
  const t = s.turn, d = s.players[t.describer], team = s.teams.find(x => x.id === t.team);
  const gs = team.members.filter(id => id !== d.id).map(id => s.players[id]);
  check(t.time === { dennis: 30, sanne: 30, noa: 40, max: 45 }[d.id], `${d.name}: tijd ${t.time}`);
  check(t.card.length === 5, `${d.name}: ${t.card.length} begrippen`);
  for (const c of t.card) {
    check(!seen.has(c.id), `herhaald: ${c.t}`); seen.add(c.id);
    const full = catBy[c.c].terms.find(x => x.id === c.id);
    if (full) check((knows(d, full, catBy[c.c]) || c.h) && gs.some(g => knows(g, full, catBy[c.c])), `onbekend: ${c.t}`);
  }
  console.log(`${String(turns + 1).padStart(2)}. ${d.name} → ${gs.map(g => g.name).join(', ')}: ${t.card.map(c => c.t + (c.e ? ' ' + c.e : '')).join(' · ')}`);
  const p = phones[d.id];
  await p.waitForSelector('[data-act=start]', { timeout: 8000 });
  await p.click('[data-act=start]', { force: true });
  await tv.waitForFunction(() => { const x = window.__ttk.game.s.turn; return x.state === 'playing' && Date.now() > x.startAt; }, null, { timeout: 12000 });
  await p.waitForSelector('[data-act=mark]');
  if (!described.has(d.id)) { await p.waitForTimeout(300); await p.screenshot({ path: `test/shots/phone-21-kaart-${d.id}.png` }); described.add(d.id); }
  const n = 3 + (turns % 3);
  for (let i = 0; i < n; i++) { await p.click(`[data-act=mark][data-i="${i}"]`); await p.waitForTimeout(80); }
  if (n < 5) await p.click('[data-act=finish]');
  await p.waitForSelector('[data-act=confirm]', { timeout: 8000 });
  await p.click('[data-act=confirm]');
  await tv.waitForFunction(() => ['scored', 'bonus'].includes(window.__ttk.game.s.turn?.state) || window.__ttk.game.s.phase === 'end', null, { timeout: 8000 });
  const a = await host();
  if (a.phase === 'end') continue;
  check(a.turn.state !== 'bonus', `${d.name} (${d.age}) hoort geen kleuterbonus te krijgen`);
  if (a.turn.state === 'scored') await p.click('[data-act=next]').catch(() => {});
}
const e = await host();
check(e.phase === 'end', 'spel is uitgespeeld');
check(described.size === 4, 'iedereen heeft uitgelegd');
await tv.waitForTimeout(500);
await tv.screenshot({ path: 'test/shots/tv-23-einde-dennis.png' });
console.log(`\n${turns} beurten; stand: ${e.teams.map(t => `${t.name} ${t.score} (${t.members.map(id => e.players[id].name).join(' + ')})`).join(' – ')}`);
console.log('Consolefouten:', errs.length ? errs : 'geen');
console.log('Problemen:', problems.length ? problems : 'geen');
await browser.close();
process.exit(problems.length || errs.length ? 1 : 0);
