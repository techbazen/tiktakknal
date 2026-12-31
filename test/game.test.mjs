import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, createState } from '../src/engine/game.js';
import { buildCategories, seededRng } from '../src/engine/cards.js';
import { DEFAULT_PLAYERS } from '../src/data/defaults.js';

function setup(seed = 11) {
  const g = new Game(createState({ code: 'TEST1', players: DEFAULT_PLAYERS }), { categories: buildCategories(), rng: seededRng(seed) });
  // ieder apparaat claimt een speler; Roel's telefoon ook Nolan
  const devs = { lara: 'd1', maarten: 'd2', lune: 'd3', hans: 'd4', toos: 'd5', nolan: 'd6', roel: 'd6' };
  let id = 0;
  const cmd = (dev, c, now) => g.handleCommand({ id: 'c' + (++id), dev, ...c }, now);
  for (const [pid, dev] of Object.entries(devs)) { cmd(dev, { type: 'claim', pid }, 0); g.setOnline(dev, true); }
  return { g, devs, cmd };
}

test('eerlijke teams: kinderen en senioren verspreid', () => {
  const { g } = setup();
  g.autoTeams(2);
  const [a, b] = g.s.teams;
  assert.equal(a.members.length + b.members.length, 7);
  assert.ok(Math.abs(a.members.length - b.members.length) <= 1);
  for (const t of g.s.teams) {
    assert.equal(t.members.filter(id => ['lune', 'nolan'].includes(id)).length, 1, 'één kind per team');
    assert.equal(t.members.filter(id => ['hans', 'toos'].includes(id)).length, 1, 'één senior per team');
    assert.ok(g.player(t.members[0]).age >= 8, 'volwassene begint');
  }
  assert.deepEqual(g.teamProblems(), []);
});

test('volledig spel tot de winnaar, met kindertijd, dobbelsteen en bonus', () => {
  const { g, devs, cmd } = setup(3);
  g.autoTeams(2);
  g.s.settings.target = 25;
  assert.ok(g.startGame());
  let now = 1000;
  const seen = new Set(); const times = {}; let bonusTurns = 0; let turns = 0;
  while (g.s.phase === 'play' && turns < 200) {
    const t = g.s.turn; turns++;
    const d = g.player(t.describer); const dev = devs[d.id];
    seen.add(d.id); times[d.id] = t.time;
    assert.equal(t.state, 'ready');
    assert.equal(g.publicState(now).turn.card.length, 0, 'kaart verborgen voor de start');
    cmd('d2' === dev ? 'd1' : 'd2', { type: 'start', n: t.n }, now); // ander apparaat mag niet starten
    if (dev !== 'd2' && dev !== 'd1') assert.equal(t.state, 'ready');
    cmd(dev, { type: 'start', n: t.n }, now);
    assert.equal(t.state, 'playing');
    now = t.startAt + 1; g.tick(now);
    // raad een paar begrippen
    const guess = Math.min(t.card.length, 1 + (t.n % 4));
    for (let i = 0; i < guess; i++) cmd(dev, { type: 'mark', n: t.n, i, ok: true }, now + i * 1000);
    if (t.state === 'playing') { now = t.endAt + 5; g.tick(now); }
    assert.equal(t.state, 'review');
    cmd(dev, { type: 'confirm', n: t.n }, now);
    if (t.state === 'bonus') {
      bonusTurns++;
      const wrong = t.bonus.options.find(o => o !== t.bonus.answer);
      cmd(dev, { type: 'bonus', n: t.n, value: wrong }, now);
      cmd(dev, { type: 'bonus', n: t.n, value: t.bonus.answer }, now);
      assert.equal(t.bonusPts, 1);
    }
    const expect = Math.max(0, guess - (t.dieApplies ? t.die : 0)) + (t.bonusPts || 0);
    assert.equal(t.total, expect);
    if (g.s.phase === 'play') { assert.equal(t.state, 'scored'); now = t.nextAt + 1; g.tick(now); }
  }
  assert.equal(g.s.phase, 'end');
  assert.ok(g.s.winner);
  assert.ok(g.team(g.s.winner).score >= 25);
  assert.equal(seen.size, 7, 'iedereen is aan de beurt geweest');
  assert.equal(times.nolan, 90); assert.equal(times.lune, 60); assert.equal(times.lara, 30);
  assert.ok(bonusTurns >= 2, 'kinderbonus gespeeld');
  const kidTurns = g.s.log.filter(l => ['nolan', 'lune'].includes(l.describer));
  assert.ok(kidTurns.every(l => l.die === 0), 'dobbelsteen telt niet voor kinderen');
});

test('pauze bevriest de tijd', () => {
  const { g, devs, cmd } = setup();
  g.autoTeams(2); g.startGame();
  const t = g.s.turn; const dev = devs[t.describer];
  cmd(dev, { type: 'start', n: t.n }, 0);
  g.tick(t.startAt + 10000);
  const leftBefore = t.endAt - (t.startAt + 10000);
  g.pause(t.startAt + 10000);
  g.tick(t.endAt + 60000);
  assert.equal(t.state, 'playing');
  g.resume(500000);
  assert.equal(t.endAt - 500000, leftBefore);
});

test('alles geraden stopt de beurt direct; opdrachten voor een oude beurt worden genegeerd', () => {
  const { g, devs, cmd } = setup();
  g.autoTeams(2); g.startGame();
  const t = g.s.turn; const dev = devs[t.describer];
  cmd(dev, { type: 'start', n: t.n }, 0);
  t.card.forEach((_, i) => cmd(dev, { type: 'mark', n: t.n, i, ok: true }, 100));
  assert.equal(t.state, 'review');
  cmd(dev, { type: 'mark', n: t.n + 5, i: 0, ok: false }, 100);
  assert.equal(t.ok[0], true);
});

test('nieuwe speler via telefoon komt in het kleinste team', () => {
  const { g, cmd } = setup();
  g.autoTeams(2); g.startGame();
  const small = [...g.s.teams].sort((a, b) => a.members.length - b.members.length)[0];
  cmd('d9', { type: 'newPlayer', name: 'Opa Piet', age: 75, avatar: '👴', interests: ['tuinieren'] }, 0);
  const p = g.players.find(p => p.name === 'Opa Piet');
  assert.ok(p && p.devs.includes('d9'));
  assert.ok(small.members.includes(p.id));
  assert.equal(p.time, 30);
});
