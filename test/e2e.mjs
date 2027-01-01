// End-to-end test: hoofdscherm + telefoons van de 7 standaardspelers spelen een heel spel
// via een lokale broker. Maakt screenshots in test/shots/ (of $SHOTS).
//
//   npm run build && node test/e2e.mjs
//   Sneller, tegelijk: npm run e2e:snel
//
// Hans heeft geen telefoon (Toos neemt zijn beurt over), Roel speelt ook voor Nolan,
// Lune speelt op een tablet, en halverwege komt oma Bep erbij met een nieuwe telefoon.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
import { knows, buildCategories } from '../src/engine/cards.js';
import { photoOf } from '../src/data/pictures.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.env.SHOTS || 'test/shots';
mkdirSync(OUT, { recursive: true });
const PORT = Number(process.env.E2E_PORT || 8091);
// SPECIALS=0: alleen een gewoon potje (zonder pauze, middernacht, herladen, enz.); TARGET=punten om te winnen
const SPECIALS = process.env.SPECIALS !== '0';
const TARGET = Number(process.env.TARGET || 0);
const BASE = `http://localhost:${PORT}`;
const B = encodeURIComponent(`ws://localhost:${PORT}/mqtt`);
const cats = buildCategories();
const catBy = Object.fromEntries(cats.map(c => [c.key, c]));

const problems = [];
const errors = [];
const log = (...a) => console.log(...a);
const check = (cond, msg) => { if (!cond) { problems.push(msg); log('  ✗ ' + msg); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const srv = await startServer(PORT);
const browser = await chromium.launch();

function watch(page, name) {
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
}
const shots = new Set();
async function shot(page, name, once = true) {
  if (once && shots.has(name)) return;
  shots.add(name);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

// ───── Hoofdscherm ─────
const tvCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
let tv = await tvCtx.newPage(); watch(tv, 'TV');
await tv.goto(`${BASE}/?tv&broker=${B}`);
await tv.click('#gate');
await tv.waitForFunction(() => document.querySelector('.qr svg'));
const code = (await tv.textContent('.big-code')).trim();
log('spelcode', code);
await tv.waitForFunction(() => window.__ttk.sound.buffers.size >= 60, null, { timeout: 15000 }).catch(() => {});
const nbuf = await tv.evaluate(() => window.__ttk.sound.buffers.size);
check(nbuf >= 60, `stemclips geladen en gedecodeerd (${nbuf})`);
log('✓ ' + nbuf + ' geluidsclips geladen');
const host = () => tv.evaluate(() => JSON.parse(JSON.stringify(window.__ttk.game.s)));

// ───── Telefoons ─────
const phones = {};
async function openPhone(label, viewport = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); watch(page, label);
  await page.goto(`${BASE}/?g=${code}&broker=${B}`);
  await page.waitForSelector('.who-grid', { timeout: 20000 });
  page.dev = await page.evaluate(() => JSON.parse(localStorage.getItem('ttk_dev')));
  phones[label] = page;
  return page;
}
async function claim(page, pid) {
  await page.click(`.who[data-pid="${pid}"]`);
  await page.waitForSelector(`.who.mine[data-pid="${pid}"]`);
  await tv.waitForFunction(p => window.__ttk.game.player(p).devs.length > 0, pid);
}

for (const [label, pid] of [['Lara', 'lara'], ['Maarten', 'maarten'], ['Toos', 'toos']]) {
  const p = await openPhone(label);
  await claim(p, pid);
  if (label === 'Lara') await shot(p, 'phone-01-wie-ben-jij');
  await p.click('[data-act=done]');
}
const lune = await openPhone('Lune', { width: 820, height: 1180 });
await claim(lune, 'lune'); await lune.click('[data-act=done]');
const roel = await openPhone('Roel');
await claim(roel, 'roel'); await claim(roel, 'nolan');
await shot(roel, 'phone-02-roel-en-nolan');
await roel.click('[data-act=done]');
await sleep(800);
await shot(tv, 'tv-01-lobby');
await shot(phones.Lara, 'phone-03-lobby');
const online = await tv.evaluate(() => window.__ttk.game.players.filter(p => window.__ttk.game.isOnline(p.id)).map(p => p.name));
check(online.length === 6, `6 spelers online verwacht (Hans zonder telefoon), kreeg: ${online.join(', ')}`);

// Profiel aanpassen vanaf de telefoon (Maarten voegt 'reizen' toe)
await phones.Maarten.click('[data-act=profile][data-pid=maarten]');
await phones.Maarten.click('[data-act=fInt][data-key=reizen]');
await phones.Maarten.click('[data-act=fSave]');
await tv.waitForFunction(() => window.__ttk.game.player('maarten').interests.includes('reizen'));
log('✓ profiel aangepast vanaf telefoon');

// Uitleg + instellingen openen
await tv.click('.lobby-actions [data-act=rules]');
await shot(tv, 'tv-02-uitleg');
await tv.click('[data-act=closeModal]');
await tv.click('.lobby-actions [data-act=settings]');
await shot(tv, 'tv-03-instellingen-spelers');
await tv.click('[data-act=editInts][data-pid=lune]');
await shot(tv, 'tv-04-instellingen-interesses');
await tv.click('[data-act=tab][data-tab=themas]');
await tv.click('[data-act=editCat][data-key=dikkiedik]');
await shot(tv, 'tv-05-instellingen-themas');
await tv.click('[data-act=tab][data-tab=regels]');
await shot(tv, 'tv-06-instellingen-regels');
await tv.click('[data-act=closeModal]');

// ───── Teams ─────
await tv.click('[data-act=makeTeams]');
await tv.waitForSelector('.teams-screen');
await sleep(500);
await shot(tv, 'tv-07-teams');
await shot(phones.Lune, 'tablet-01-teams-lune');
let s = await host();
for (const t of s.teams) log(`team ${t.name}: ${t.members.map(id => s.players[id].name).join(', ')}`);
check(s.teams.every(t => t.members.some(id => s.players[id].age >= 8)), 'elk team heeft een volwassene');
check(Math.abs(s.teams[0].members.length - s.teams[1].members.length) <= 1, 'teams even groot');
const kidTeams = ['lune', 'nolan'].map(k => s.teams.findIndex(t => t.members.includes(k)));
check(kidTeams[0] !== kidTeams[1], 'Lune en Nolan zitten in verschillende teams');
if (TARGET) await tv.evaluate(n => { window.__ttk.game.s.settings.target = n; window.__ttk.game.changed(); }, TARGET);
await tv.click('[data-act=startGame]');
await tv.waitForFunction(() => window.__ttk.game.s.phase === 'play');

// ───── Spelen ─────
const phoneFor = (st, pid) => Object.values(phones).find(p => st.players[pid]?.devs.includes(p.dev));
// Kinderen: steeds precies één groot plaatje; tikken = geraden en dan het volgende
async function playPictures(ctrl, tv, t, d) {
  const n = t.card.length, seen = [];
  for (let k = 0; k < n; k++) {
    await ctrl.waitForFunction(k => document.querySelectorAll('.pic-stars span:not(:has(i))').length === k && document.querySelector('.bigpic[data-act=picOk]'), k, { timeout: 5000 });
    check(await ctrl.locator('.bigpic').count() === 1 && await ctrl.locator('.term').count() === 0, `${d.name} ziet precies één plaatje`);
    const fotoOk = await ctrl.waitForFunction(() => { const b = document.querySelector('.bigpic'), im = b.querySelector('img'); return !b.querySelector('.em') && (im ? im.naturalWidth > 100 : b.querySelector('.swatch,.digit,.shape')); }, null, { timeout: 5000 }).catch(() => null);
    check(fotoOk, `${d.name} ziet een echte foto, kleur, getal of vorm`);
    let i = Number(await ctrl.getAttribute('.bigpic', 'data-i'));
    if (k === 0 && n > 1) { // overslaan: ander plaatje, deze komt achteraan terug
      await sleep(500);
      await shot(ctrl, `phone-07-kaart-kind-${d.id}`);
      await ctrl.click('[data-act=picSkip]');
      await ctrl.waitForFunction(old => Number(document.querySelector('.bigpic').dataset.i) !== old, i, { timeout: 3000 });
      i = Number(await ctrl.getAttribute('.bigpic', 'data-i'));
      await sleep(450);
    }
    check(!seen.includes(i), 'elk plaatje één keer'); seen.push(i);
    if (k === 0) await ctrl.dblclick('.bigpic', { force: true }); else await ctrl.click('.bigpic', { force: true });
    await tv.waitForFunction(k => window.__ttk.game.s.turn.ok.filter(Boolean).length >= k, k + 1, { timeout: 5000 });
    await sleep(750);
    const done = await tv.evaluate(() => window.__ttk.game.s.turn.ok.filter(Boolean).length);
    check(done === k + 1, `dubbeltik telt maar één keer (${done} van ${k + 1})`);
  }
}
const cardLog = [];
let didTimeout = !SPECIALS, didPause = !SPECIALS, didMidnight = !SPECIALS, didReload = !SPECIALS, bepJoined = !SPECIALS, didTakeover = false, didAutoNext = !SPECIALS;
let luneWrongDone = false;

for (let turnNo = 1; turnNo <= 40; turnNo++) {
  await tv.waitForFunction(() => { const s = window.__ttk.game.s; return s.phase === 'end' || (s.turn && s.turn.state === 'ready'); }, null, { timeout: 30000 });
  s = await host();
  if (s.phase === 'end') break;
  const t = s.turn;
  const d = s.players[t.describer];
  const team = s.teams.find(x => x.id === t.team);
  const guessers = team.members.filter(id => id !== d.id).map(id => s.players[id]);
  const kid = d.age < 8;

  // kaart controleren
  const line = t.card.map(c => `${c.t}${c.e ? ' ' + c.e : ''} [${c.c}/L${c.l}]`).join(' · ');
  cardLog.push(`${turnNo}. ${d.name} (${d.age}) → ${guessers.map(g => g.name).join(', ')}: ${line}`);
  log(`beurt ${turnNo}: ${d.name} (${team.name}) ${t.time}s, dobbelsteen ${t.die}${t.dieApplies ? '' : ' (telt niet)'}\n   ${line}`);
  check(t.card.length === d.terms, `${d.name}: ${d.terms} begrippen verwacht, ${t.card.length} gekregen`);
  for (const c of t.card) {
    const cat = catBy[c.c];
    check(knows(d, c, cat) || c.h, `${d.name} kent "${c.t}" (${c.c}) waarschijnlijk niet`);
    check(guessers.some(g => knows(g, c, cat)), `niemand in het team van ${d.name} kent "${c.t}"`);
    if (!kid && cat.group !== 'algemeen') check(guessers.some(g => g.interests.includes(c.c)) || c.l <= 2, `"${c.t}" (${c.c}) is geen thema van een rader`);
    if (kid) check(c.c.startsWith('pl_') && (!!c.k || !!photoOf(c)) && c.l <= (d.age < 5 ? 1 : 2), `kinderkaart van ${d.name}: "${c.t}" komt niet uit de plaatjesset of is te moeilijk`);
  }
  if (kid) { check(!t.dieApplies, `dobbelsteen mag niet tellen voor ${d.name}`); check(t.time > 30, `${d.name} krijgt meer dan 30 seconden (${t.time})`); }
  else check(t.time === 30, `${d.name} heeft 30 seconden`);

  await sleep(400);
  // De balken lopen vol: hoogte hoort bij de punten
  const barsOk = await tv.waitForFunction(() => { const g = window.__ttk.game.s; return g.teams.every(t => { const l = document.querySelector(`.lane[data-team="${t.id}"]`);
    const h = l.querySelector('.fill').getBoundingClientRect().height / l.querySelector('.sky').getBoundingClientRect().height; return Math.abs(h - Math.min(1, t.score / g.settings.target)) < 0.02; }); }, null, { timeout: 4000 }).catch(() => null);
  check(barsOk, `beurt ${turnNo}: de balken staan op de juiste hoogte`);
  await shot(tv, 'tv-08-beurt-dobbelsteen'); if (turnNo === 6) await shot(tv, 'tv-08b-balken');

  // Wie bedient de beurt?
  let ctrl = phoneFor(s, d.id);
  if (!ctrl) {
    const toos = phones.Toos;
    await toos.waitForSelector(`[data-act=takeover][data-pid="${d.id}"]`, { timeout: 8000 });
    await shot(toos, 'phone-04-overnemen');
    await toos.click(`[data-act=takeover][data-pid="${d.id}"]`);
    await tv.waitForFunction(p => window.__ttk.game.player(p).devs.length > 0, d.id);
    ctrl = phones.Toos; didTakeover = true;
    log(`   ✓ Toos neemt de beurt van ${d.name} over`);
  }
  await ctrl.waitForSelector('[data-act=start]', { timeout: 8000 });
  await shot(ctrl, kid ? `phone-05-start-kind-${d.id}` : 'phone-05-start-volwassene');
  // guesser/opponent views
  const watcherPage = Object.entries(phones).find(([, p]) => p !== ctrl)?.[1];
  await ctrl.click('[data-act=start]', { force: true });
  await tv.waitForFunction(() => window.__ttk.game.s.turn.go === true, null, { timeout: 8000 });
  await sleep(300);

  // Halverwege: oma Bep doet mee met een nieuwe telefoon
  if (turnNo === 3 && !bepJoined) {
    const bep = await openPhone('Bep');
    await bep.click('[data-act=newForm]');
    await bep.fill('#fName', 'Bep');
    await bep.fill('#fAge', '76');
    await bep.click('[data-act=fAv][data-av="👵"]');
    await bep.click('[data-act=fInt][data-key=tuinieren]');
    await bep.click('[data-act=fInt][data-key=muziek6070]');
    await shot(bep, 'phone-06-nieuwe-speler');
    await bep.click('[data-act=fSave]');
    await tv.waitForFunction(() => window.__ttk.game.players.some(p => p.name === 'Bep'));
    const st = await host();
    const bp = Object.values(st.players).find(p => p.name === 'Bep');
    check(st.teams.some(tm => tm.members.includes(bp.id)), 'Bep is in een team gezet');
    log(`   ✓ Bep (76) doet mee in ${st.teams.find(tm => tm.members.includes(bp.id)).name}`);
    bepJoined = true;
  }

  const n = t.card.length;
  const plan = kid ? n : Math.max(1, Math.min(n, 2 + (turnNo % 4)));
  const timeoutTurn = !didTimeout && !kid && turnNo >= 2;

  // Tijdens de beurt: screenshots, pauze, middernacht
  const others = Object.values(phones).filter(p => p !== ctrl);
  const guesserPage = others.find(p => guessers.some(g => g.devs.includes(p.dev)));
  const oppPage = others.find(p => !guessers.some(g => g.devs.includes(p.dev)));
  if (kid) await playPictures(ctrl, tv, t, d);
  else for (let i = 0; i < plan; i++) {
    await ctrl.click(`.term[data-i="${i}"]`);
    await sleep(250);
    if (i === 0) {
      await shot(tv, 'tv-09-tijd-loopt');
      await shot(ctrl, 'phone-07-kaart-volwassene');
      if (guesserPage) await shot(guesserPage, 'phone-08-teamgenoot-raadt');
      if (oppPage) await shot(oppPage, 'phone-09-tegenstander-kijkt');
    }
  }
  await ctrl.waitForFunction(k => document.querySelectorAll('.term.ok').length >= k, plan, { timeout: 5000 }).catch(() => check(false, 'vinkjes zichtbaar op telefoon'));

  let special = false;
  if (!didPause && turnNo >= 2 && plan < n) {
    special = true;
    await tv.click('[data-act=pause]');
    await tv.waitForFunction(() => window.__ttk.game.s.paused);
    const l1 = await tv.evaluate(() => window.__ttk.game.s.paused.left);
    await sleep(2000);
    await shot(tv, 'tv-10-pauze');
    await shot(ctrl, 'phone-10-pauze');
    const l2 = await tv.evaluate(() => window.__ttk.game.s.paused.left);
    check(l1 === l2, 'tijd staat stil tijdens pauze');
    await tv.click('[data-act=resume]');
    await tv.waitForFunction(() => !window.__ttk.game.s.paused);
    didPause = true; log('   ✓ pauze en verder');
  }

  if (!special && !didMidnight && turnNo >= 4 && plan < n) {
    special = true;
    await tv.click('.tv-foot [data-act=settings]');
    await tv.click('[data-act=tab][data-tab=regels]');
    await tv.click('[data-act=testMidnight]');
    await sleep(2000);
    await shot(tv, 'tv-11-middernacht-banner');
    await shot(phones.Maarten, 'phone-11a-middernacht-banner');
    await tv.waitForFunction(() => window.__ttk.game.s.paused, null, { timeout: 12000 });
    await sleep(2500);
    await shot(tv, 'tv-12-middernacht-aftellen');
    await shot(ctrl, 'phone-11-middernacht-aftellen');
    await tv.waitForSelector('[data-act=midClose]', { timeout: 15000 });
    await sleep(1500);
    await shot(tv, 'tv-13-gelukkig-nieuwjaar');
    await shot(phones.Lara, 'phone-12-gelukkig-nieuwjaar');
    await tv.click('[data-act=midClose]');
    await tv.waitForFunction(() => !window.__ttk.game.s.paused);
    didMidnight = true; log('   ✓ middernacht-aftelling, pauze en hervatten');
  }

  if (!special && !didReload && turnNo >= 5 && plan < n) {
    special = true;
    await tv.reload();
    await tv.click('#gate');
    await tv.waitForFunction(() => window.__ttk && window.__ttk.room && window.__ttk.game.s.phase === 'play');
    const st = await host();
    check(st.turn.n === t.n, 'na herladen dezelfde beurt');
    await sleep(2500);
    const on = await tv.evaluate(() => window.__ttk.game.players.filter(p => window.__ttk.game.isOnline(p.id)).length);
    check(on >= 6, `na herladen zijn telefoons weer online (${on})`);
    didReload = true; log('   ✓ hoofdscherm herladen tijdens beurt, spel loopt door');
  }

  if (timeoutTurn) {
    log('   … tijd laten aflopen');
    await tv.waitForFunction(() => window.__ttk.game.s.turn.state === 'review', null, { timeout: 45000 });
    didTimeout = true;
  } else if (plan < n) {
    await ctrl.click('[data-act=finish]');
  }
  await tv.waitForFunction(() => window.__ttk.game.s.turn.state === 'review', null, { timeout: 10000 });
  await sleep(500);
  await shot(tv, 'tv-14-controle');
  await shot(ctrl, kid ? 'phone-13-controle-kind' : 'phone-13-controle');
  // correctie in de controle: één vinkje terugdraaien bij een volwassene
  if (!kid && plan >= 2 && turnNo % 3 === 0) {
    await ctrl.click(`.term[data-i="${plan - 1}"]`);
    await tv.waitForFunction(i => !window.__ttk.game.s.turn.ok[i], plan - 1);
  }
  await ctrl.click('[data-act=confirm]');

  if (kid) {
    await tv.waitForFunction(() => window.__ttk.game.s.turn.state === 'bonus', null, { timeout: 8000 });
    const b = await tv.evaluate(() => window.__ttk.game.s.turn.bonus);
    log(`   bonus: ${b.q} (antwoord ${b.answer}, opties ${b.options.join('/')})`);
    check(d.age <= 4 ? b.kind === 'tel' : b.kind === 'som', `${d.name} krijgt de juiste soort bonus (${b.kind})`);
    await sleep(500);
    await shot(tv, `tv-15-bonus-${d.id}`);
    await shot(ctrl, `phone-14-bonus-${d.id}`);
    if (d.id === 'lune' && !luneWrongDone) {
      const wrong = b.options.find(o => o !== b.answer);
      await ctrl.click(`[data-act=bonus][data-v="${wrong}"]`);
      await tv.waitForFunction(() => window.__ttk.game.s.turn.bonus.tries === 1);
      luneWrongDone = true;
    }
    await ctrl.click(`[data-act=bonus][data-v="${b.answer}"]`);
  }
  await tv.waitForFunction(() => ['scored'].includes(window.__ttk.game.s.turn?.state) || window.__ttk.game.s.phase === 'end', null, { timeout: 10000 });
  s = await host();
  if (s.phase === 'end') break;
  const tt = s.turn;
  const expected = Math.max(0, tt.okCount - (tt.dieApplies ? tt.die : 0)) + (tt.bonusPts || 0);
  check(tt.total === expected, `score klopt (${tt.total} vs ${expected})`);
  log(`   → ${tt.okCount} goed, ${tt.total} punt(en). Stand: ${s.teams.map(x => `${x.name} ${x.score}`).join(' – ')}`);
  await sleep(700);
  await shot(tv, 'tv-16-score');
  await shot(ctrl, 'phone-15-score');
  if (!didAutoNext && turnNo >= 6) {
    await tv.waitForFunction(n => window.__ttk.game.s.turn.n > n, tt.n, { timeout: 12000 });
    didAutoNext = true; log('   ✓ volgende beurt start vanzelf');
  } else {
    await ctrl.click('[data-act=next]');
  }
}

s = await host();
check(s.phase === 'end', 'spel is afgelopen met een winnaar');
await sleep(1500);
await shot(tv, 'tv-17-einde');
await shot(phones.Lara, 'phone-16-einde');
await shot(phones.Lune, 'tablet-02-einde');
const w = s.teams.find(t => t.id === s.winner);
log(`\n🏆 ${w?.name} wint met ${w?.score} punten na ${s.log.length} beurten`);
check(didTimeout && didPause && didMidnight && didReload && bepJoined && didTakeover && didAutoNext, `alle scenario's gespeeld (timeout ${didTimeout}, pauze ${didPause}, middernacht ${didMidnight}, herladen ${didReload}, Bep ${bepJoined}, overnemen ${didTakeover}, auto ${didAutoNext})`);

// Rematch
await tv.click('[data-act=rematch]');
await tv.waitForFunction(() => window.__ttk.game.s.phase === 'play' && window.__ttk.game.s.turn?.state === 'ready');
log('✓ nog een potje gestart');

log('\nKaarten:\n' + cardLog.join('\n'));
const errs = errors.filter(e => !/favicon|ERR_CONNECTION|WebSocket/.test(e));
log(`\nConsolefouten: ${errs.length ? '\n' + errs.join('\n') : 'geen'}`);
log(`Problemen: ${problems.length ? '\n' + problems.join('\n') : 'geen'}`);
await browser.close();
srv.close();
process.exit(problems.length || errs.length ? 1 : 0);
