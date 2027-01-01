// Alleen meespelen, door de ogen van de spelers: een potje ieder voor zich met twee telefoons of meer,
// plus een potje waarin één speler alleen tegen de teams speelt.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
// Losse delen, tegelijk te draaien: DEEL=1 (ieder voor zich), DEEL=2 (gemengd en elf spelers)
const DEEL = process.env.DEEL || '12', PORT = 8096 + Number(DEEL[0]), BASE = `http://localhost:${PORT}`, B = encodeURIComponent(`ws://localhost:${PORT}/mqtt`);
const problems = [], errs = [];
const check = (ok, msg) => { if (!ok) { problems.push(msg); console.log('✗', msg); } };
mkdirSync('test/shots', { recursive: true });
await startServer(PORT);
const browser = await chromium.launch();
const open = async (name, w, h, url) => {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on('pageerror', e => errs.push(`${name}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errs.push(`${name}: ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400) errs.push(`${name}: ${r.status()} ${r.url()}`); });
  await page.goto(url);
  return page;
};
const tv = await open('tv', 1920, 1080, `${BASE}/?tv&new&broker=${B}`);
await tv.click('#gate');
const host = () => tv.evaluate(() => JSON.parse(JSON.stringify(window.__ttk.game.s)));
const shot = (p, n) => p.screenshot({ path: `test/shots/solo-${n}.png` });
// Past alles op het scherm? (geen teksten of knoppen buiten beeld)
const fits = async (sel, what) => {
  const bad = await tv.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1; }).length, sel);
  check(bad === 0, `${what}: ${bad} × ${sel} buiten beeld`);
};
const code = (await host()).code;
const phones = {};
const login = async (key, ids) => {
  const p = await open(key, 390, 844, `${BASE}/?g=${code}&broker=${B}`);
  for (const pid of ids) { await p.waitForSelector(`.who[data-pid="${pid}"]`, { timeout: 15000 }); await p.click(`.who[data-pid="${pid}"]`); await p.waitForSelector(`.who.mine[data-pid="${pid}"]`); phones[pid] = p; }
  await p.click('[data-act=done]');
};
// Lune en Nolan hebben geen eigen telefoon; Toos speelt zonder telefoon
await login('lara', ['lara', 'lune']); await login('roel', ['roel', 'nolan']); await login('maarten', ['maarten']); await login('hans', ['hans']);

async function playTurn(good, shots = {}) {
  await tv.waitForFunction(() => { const s = window.__ttk.game.s; return s.phase === 'end' || s.turn?.state === 'ready'; }, null, { timeout: 30000 });
  let s = await host();
  if (s.phase === 'end') return null;
  const t = s.turn, d = s.players[t.describer], tm = s.teams.find(x => x.id === t.team), solo = t.solo && s.players[t.solo];
  const before = Object.fromEntries(s.teams.map(x => [x.id, x.score]));
  const p = phones[d.id];
  check(!!p, `${d.name} legt uit maar heeft geen telefoon`);
  await p.waitForSelector('[data-act=start]', { timeout: 8000 });
  const ready = await p.innerText('.handoff'), big = await tv.innerText('#main');
  if (t.helper) {
    check(t.helper !== t.solo && d.age >= 8, 'helper klopt'); check(ready.includes(`Leg uit aan ${solo.name}`), `telefoon: leg uit aan ${solo.name}`);
    check(ready.includes(`punten zijn voor ${solo.name}`), 'telefoon: punten voor de ander'); check(big.includes(`Punten voor`) && big.includes(solo.name), 'tv: wie krijgt de punten');
    const g = phones[t.solo];
    if (g && g !== p) { await g.waitForFunction(() => /Jij raadt en de punten zijn voor jou/.test(document.body.innerText), null, { timeout: 5000 }).catch(() => check(false, `telefoon van ${solo.name}: jij raadt`)); if (shots.guess) await shot(g, shots.guess); }
    const o = Object.entries(phones).find(([id, x]) => x !== p && x !== g)?.[1];
    if (o) await o.waitForFunction(() => /mag raden\. Niet voorzeggen/.test(document.body.innerText), null, { timeout: 5000 }).catch(() => check(false, 'andere telefoon: niet voorzeggen'));
  } else if (solo) { check(d.id === solo.id && d.age < 8, 'kind vertelt zelf'); check(/Iedereen mag raden/.test(ready), 'telefoon: iedereen mag raden'); check(/iedereen mag raden/i.test(big), 'tv: iedereen mag raden'); }
  if (shots.tvReady) await shot(tv, shots.tvReady);
  if (shots.ready) await shot(p, shots.ready);
  await p.click('[data-act=start]', { force: true });
  await tv.waitForFunction(() => { const x = window.__ttk.game.s.turn; return x.state === 'playing' && Date.now() > x.startAt; }, null, { timeout: 12000 });
  const kid = d.age < 8;
  await p.waitForSelector(kid ? '.bigpic[data-act=picOk]' : '[data-act=mark]', { timeout: 6000 });
  const g = t.helper && phones[t.solo];
  if (g && g !== p) check(!(await g.innerText('body')).includes(t.card[0].t), `${solo.name} mag het begrip niet zien`);
  const n = Math.min(good, t.card.length);
  for (let i = 0; i < n; i++) {
    if (kid) { await p.waitForFunction(k => document.querySelectorAll('.pic-stars span:not(:has(i))').length === k && document.querySelector('.bigpic[data-act=picOk]'), i, { timeout: 5000 }); await p.waitForTimeout(800); /* dubbeltik-beveiliging */ await p.click('.bigpic', { force: true }); } else await p.click(`[data-act=mark][data-i="${i}"]`);
    await tv.waitForFunction(k => window.__ttk.game.s.turn.ok.filter(Boolean).length >= k, i + 1, { timeout: 4000 });
  }
  if (n && shots.tvPlay) { await tv.waitForTimeout(300); await shot(tv, shots.tvPlay); }
  if ((await host()).turn.state === 'playing') await p.click('[data-act=finish]');
  await p.waitForSelector('[data-act=confirm]', { timeout: 8000 });
  const ok = (await host()).turn.ok.filter(Boolean).length;
  await p.click('[data-act=confirm]');
  await tv.waitForFunction(() => ['scored', 'bonus'].includes(window.__ttk.game.s.turn?.state) || window.__ttk.game.s.phase === 'end', null, { timeout: 8000 });
  s = await host();
  if (s.turn.state === 'bonus') { await p.click(`[data-act=bonus][data-v="${s.turn.bonus.answer}"]`); await tv.waitForFunction(() => window.__ttk.game.s.turn?.state === 'scored' || window.__ttk.game.s.phase === 'end', null, { timeout: 12000 }); s = await host(); }
  const gain = id => s.teams.find(x => x.id === id).score - before[id];
  const want = Math.max(0, ok - (t.dieApplies ? t.die : 0));
  check(gain(t.team) === want + (s.turn.bonusPts || 0), `${tm.name}: +${gain(t.team)} in plaats van ${want}`);
  const ht = t.helper && s.teams.find(x => x.members.includes(t.helper)).id;
  if (ht) check(gain(ht) === (ok * 2 >= t.card.length ? 1 : 0), `helperpunt ${d.name}: ${gain(ht)} bij ${ok} van ${t.card.length}`);
  check(s.teams.every(x => x.id === t.team || x.id === ht || x.score === before[x.id]), 'niemand anders krijgt punten');
  console.log(`${String(t.n).padStart(2)}. ${t.helper ? `${d.name} → ${solo.name}` : solo ? `${d.name} → iedereen` : `${d.name} (${tm.name})`}: ${ok}/${t.card.length}${t.dieApplies ? `, 🎲 ${t.die}` : ''}${s.turn.helpPts ? ', helper +1' : ''}`);
  if (s.phase !== 'end') {
    await tv.waitForTimeout(shots.tvScore ? 1700 : 100);
    if (shots.tvScore) await shot(tv, shots.tvScore);
    if (shots.score) await shot(p, shots.score);
    await p.click('[data-act=next]').catch(() => {});
  }
  return { t, s };
}

// ── 1. Ieder voor zich met z'n zevenen ──
if (DEEL.includes('1')) {
await tv.selectOption('#teamCount', 'solo'); await shot(tv, '01-lobby');
check((await tv.innerText('[data-act=makeTeams]')).includes('Verder'), 'knop heet Verder');
await tv.click('[data-act=makeTeams]'); await tv.waitForTimeout(500);
check((await host()).teams.length === 7, 'zeven spelers, zeven kleuren'); await shot(tv, '02-teams-7'); await fits('.team-col, .btn', 'teams 7');
await phones.roel.waitForFunction(() => /Ieder voor zich/.test(document.body.innerText)); await shot(phones.roel, '03-telefoon-teams');
await tv.evaluate(() => { window.__ttk.game.s.settings.targetSolo = 5; });
await tv.click('[data-act=startGame]');
const kinds = { kid: 0, help: 0 }; let last = null, turns = 0;
for (; turns < 60; turns++) {
  const s = await host(), t = s.turn;
  const first = t && (t.helper ? !kinds.help : !kinds.kid);
  const r = await playTurn(1 + (turns * 2) % 4, first ? (t.helper ? { tvReady: '04-tv-helper', ready: '05-telefoon-helper', guess: '06-telefoon-rader', tvPlay: '07-tv-raden', tvScore: '08-tv-score', score: '09-telefoon-score' } : { tvReady: '10-tv-kind', ready: '11-telefoon-kind' }) : {});
  if (!r) break; kinds[r.t.helper ? 'help' : 'kid']++; last = r;
  if (turns === 0) await fits('.lane, .stage', 'baan 7');
  if (r.s.phase === 'end') { turns++; break; }
}
let e = await host(); check(e.phase === 'end', 'potje uitgespeeld'); check(kinds.kid > 0 && kinds.help > 3, `beurten: ${JSON.stringify(kinds)}`);
const w = e.teams.find(x => x.id === e.winner); check(w.score === Math.max(...e.teams.map(x => x.score)) && w.score >= 5, 'winnaar heeft de meeste punten');
await tv.waitForTimeout(900); await shot(tv, '12-tv-einde'); check((await tv.innerText('#main')).includes(`${w.name} wint!`), 'X wint!'); await fits('.ranking .r, .btn', 'einde 7'); await shot(phones.hans, '13-telefoon-einde');
console.log(`ieder voor zich: ${turns} beurten, ${w.name} wint; ${e.teams.map(x => `${x.name} ${x.score}`).join(', ')}`);
await tv.click('[data-act=newTeams]'); await tv.waitForTimeout(300); check((await host()).teams.length === 7 && (await host()).phase === 'teams', 'blijft ieder voor zich');
}

// ── 2. Roel alleen tegen de teams ──
if (DEEL.includes('2')) {
if (DEEL === '2') await tv.click('[data-act=makeTeams]');
await tv.click('[data-act=teamsN][data-n="2"]'); await tv.hover('.member[data-pid=roel]'); await tv.click('.alone-btn[data-pid=roel]'); await tv.waitForTimeout(400);
let s = await host(); check(s.teams.length === 3 && s.teams.some(x => x.solo && x.members[0] === 'roel'), 'Roel speelt alleen'); await shot(tv, '14-teams-gemengd');
await tv.click('[data-act=solo][data-pid=roel]'); check((await host()).teams.length === 2, 'Roel terug bij een team'); await tv.click('.alone-btn[data-pid=roel]');
await tv.click('[data-act=shuffle]'); check((await host()).teams.find(x => x.members.includes('roel')).solo, 'blijft alleen na opnieuw verdelen');
const pr = await tv.innerText('.teams-screen .row:last-child'); check(pr.includes('30 punten'), `doel gemengd: ${pr}`);
await tv.click('[data-act=startGame]'); await tv.waitForTimeout(400);
check(await tv.evaluate(() => new Set([...document.querySelectorAll('.lane .sky')].map(e => Math.round(e.getBoundingClientRect().height))).size === 1), 'gemengd: alle banen even lang');
let sawSolo = false, sawTeam = false;
for (let i = 0; i < 6 && !(sawSolo && sawTeam); i++) {
  // zonder telefoon (Toos) neemt een ander toestel over: hier slaan we die beurt over
  const t = (await host()).turn; if (!phones[t.describer]) { await tv.evaluate(() => window.__ttk.game.nextTurn()); continue; }
  const r = await playTurn(3, t.helper ? { tvReady: '15-tv-gemengd' } : {}); if (r.t.solo) sawSolo = true; else sawTeam = true;
}
check(sawSolo && sawTeam, 'gemengd: beurten van team en van Roel');
// ── 3. Elf spelers ieder voor zich ──
await tv.evaluate(() => { const g = window.__ttk.game; g.rematch(); }); await tv.click('[data-act=lobby]'); await tv.waitForTimeout(300);
await tv.click('[data-act=family][data-key=samen]'); await tv.selectOption('#teamCount', 'solo'); await tv.click('[data-act=makeTeams]'); await tv.waitForTimeout(500);
await shot(tv, '16-teams-11'); await fits('.team-col, .btn', 'teams 11'); check(new Set((await host()).teams.map(x => x.color)).size === 11, 'elf kleuren');
await tv.click('[data-act=startGame]'); await tv.waitForTimeout(400);
await tv.evaluate(() => { const g = window.__ttk.game; g.s.teams.forEach((t, i) => { t.score = i + 2; }); g.changed(); }); await tv.waitForTimeout(1900);
await shot(tv, '17-baan-11'); await fits('.lane, .stage', 'baan 11');
check(await tv.evaluate(() => [...document.querySelectorAll('.lane .tn')].every(e => e.scrollWidth <= e.clientWidth)), 'alle namen passen onder de banen');
}
console.log('Consolefouten:', errs.length ? errs : 'geen');
console.log('Problemen:', problems.length ? problems : 'geen');
await browser.close();
process.exit(problems.length || errs.length ? 1 : 0);
