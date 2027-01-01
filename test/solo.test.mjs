import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, createState } from '../src/engine/game.js';
import { buildCategories, seededRng, knows } from '../src/engine/cards.js';
import { DEFAULT_PLAYERS, FAMILY_2 } from '../src/data/defaults.js';

const cats = buildCategories();
function setup(players, seed = 5, phones = players.map(p => p.id)) {
  const g = new Game(createState({ code: 'SOLO1', players }), { categories: cats, rng: seededRng(seed) });
  for (const id of phones) { g.claim('d_' + id, id); g.setOnline('d_' + id, true); }
  return g;
}
// Eén beurt uitspelen met zoveel goed
function play(g, good, now = 1e6) {
  const t = g.s.turn;
  g.startTurn(now); g.tick(t.startAt + 1);
  for (let i = 0; i < Math.min(good, t.card.length); i++) g.mark(i, true);
  if (t.state === 'playing') g.finishEarly();
  g.confirm(now);
  if (t.state === 'bonus') g.skipBonus(now);
  return t;
}
const P = ids => DEFAULT_PLAYERS.filter(p => ids.includes(p.id));

test('ieder voor zich: elk een eigen team met eigen naam, vanaf twee spelers', () => {
  const g = setup(DEFAULT_PLAYERS);
  g.autoTeams('solo');
  assert.equal(g.s.teams.length, 7);
  assert.ok(g.s.teams.every(t => t.solo && t.members.length === 1 && t.name === g.player(t.members[0]).name));
  assert.equal(new Set(g.s.teams.map(t => t.color)).size, 7, 'elk een eigen kleur');
  assert.deepEqual(g.teamProblems(), []);
  assert.equal(g.target, 15, 'korter potje');
  const two = setup(P(['lara', 'roel'])); two.autoTeams('solo');
  assert.deepEqual(two.teamProblems(), []); assert.ok(two.startGame());
  const kidOnly = setup(P(['roel', 'nolan'])); kidOnly.autoTeams('solo');
  assert.match(kidOnly.teamProblems().join(), /Voor Roel is er niemand/); assert.equal(kidOnly.startGame(), false);
});

test('alleen: een ander legt uit, jij raadt; het begrip past bij jou en de helpers wisselen af', () => {
  const g = setup(DEFAULT_PLAYERS, 8); g.s.settings.targetSolo = 200;
  g.autoTeams('solo'); g.startGame();
  const helped = {}; let mine = 0, solo = 0;
  for (let i = 0; i < 70; i++) {
    const t = g.s.turn, owner = g.player(g.team(t.team).members[0]);
    assert.equal(t.solo, owner.id);
    if (owner.age < 8) {
      assert.equal(t.helper, null); assert.equal(t.describer, owner.id, 'kind vertelt zelf over de plaatjes');
      assert.equal(g.guessers().length, 6, 'iedereen mag raden'); assert.equal(t.dieApplies, false);
    } else {
      solo++;
      assert.ok(t.helper && t.helper !== owner.id); assert.equal(t.describer, t.helper);
      assert.ok(g.player(t.helper).age >= 8, 'helper kan lezen');
      assert.deepEqual(g.guessers().map(p => p.id), [owner.id]);
      assert.equal(t.card.length, owner.terms); assert.ok(t.time >= owner.time);
      for (const c of t.card) { const cat = cats.find(x => x.key === c.c); assert.ok(knows(owner, { m: false, v: false, ...cat?.terms.find(x => x.id === c.id), ...c }, cat), `${owner.name} kan "${c.t}" kennen`); }
      if (t.card.some(c => c.f === owner.id)) mine++;
      helped[t.helper] = (helped[t.helper] || 0) + 1;
    }
    play(g, i % 5); g.nextTurn();
  }
  assert.ok(mine > solo * 0.9, `eigen thema's: ${mine} van ${solo}`);
  const n = Object.values(helped); assert.equal(n.length, 5); assert.ok(Math.max(...n) - Math.min(...n) <= 3, JSON.stringify(helped));
});

test('helperpunt: bij minstens de helft goed krijgt ook de helper een punt', () => {
  const g = setup(P(['lara', 'maarten', 'roel'])); g.s.settings.die = false; g.autoTeams('solo'); g.startGame();
  let t = play(g, 3);
  assert.equal(g.team(t.team).score, 3); assert.equal(g.teamOf(t.helper).score, 1); assert.equal(t.helpPts, 1);
  assert.equal(g.publicState(0).turn.helpPts, 1);
  g.nextTurn(); const before = g.s.teams.map(x => x.score).reduce((a, b) => a + b);
  t = play(g, 2);
  assert.equal(t.helpPts, 0); assert.equal(g.s.teams.map(x => x.score).reduce((a, b) => a + b), before + 2);
});

test('helper kan met een helperpunt winnen; bij gelijke stand wint wie aan de beurt was', () => {
  for (const [solo, help, want] of [[5, 14, 'help'], [12, 14, 'solo'], [11, 13, null]]) {
    const g = setup(P(['lara', 'maarten', 'roel'])); g.s.settings.die = false; g.autoTeams('solo'); g.startGame();
    const t = g.s.turn, a = g.team(t.team), b = g.teamOf(t.helper); a.score = solo; b.score = help;
    play(g, 3);
    assert.equal(g.s.phase, want ? 'end' : 'play'); if (want) assert.equal(g.s.winner, want === 'help' ? b.id : a.id);
  }
});

test('gemengd: één speler alleen tegen de teams, en weer terug', () => {
  const g = setup([...DEFAULT_PLAYERS, ...FAMILY_2], 4);
  g.autoTeams(2); g.toggleSolo('roel');
  assert.equal(g.s.teams.length, 3); assert.ok(g.teamOf('roel').solo); assert.equal(g.solo, false); assert.equal(g.target, 30);
  assert.equal(g.teamProblems().filter(x => /Roel/.test(x)).length, 0);
  g.reshuffle();
  assert.ok(g.teamOf('roel').solo, 'blijft alleen na opnieuw verdelen'); assert.equal(g.s.teams.filter(t => !t.solo).length, 2);
  assert.equal(g.s.teams.flatMap(t => t.members).length, 11);
  g.updatePlayer('roel', { name: 'Roel R', avatar: '🦊' }); assert.equal(g.teamOf('roel').name, 'Roel R'); assert.equal(g.teamOf('roel').emoji, '🦊');
  assert.ok(g.startGame());
  const kinds = new Set();
  for (let i = 0; i < 9; i++) { const t = g.s.turn; kinds.add(!!t.helper); if (t.helper) assert.equal(t.solo, 'roel'); else assert.ok(g.team(t.team).members.includes(t.describer)); play(g, 1); g.nextTurn(); }
  assert.equal(kinds.size, 2);
  const late = g.addPlayer({ name: 'Bep', age: 76 }); assert.ok(!g.teamOf(late.id).solo, 'nieuwe speler komt bij een team');
  g.rematch(); g.toggleSolo('roel');
  assert.ok(!g.teamOf('roel').solo); assert.equal(g.s.teams.length, 2, 'eigen team verdwijnt');
});

test('spelers erbij en eraf tijdens ieder voor zich; iedereen uit de teams halen', () => {
  const g = setup(P(['lara', 'maarten', 'roel', 'toos'])); g.autoTeams('solo'); g.startGame();
  const bep = g.addPlayer({ name: 'Bep', age: 76, avatar: '👵' }); assert.ok(g.teamOf(bep.id).solo); assert.equal(g.s.teams.length, 5);
  const was = g.s.turn.solo; g.removePlayer(was);
  assert.equal(g.s.teams.length, 4); assert.notEqual(g.s.turn.solo, was); assert.ok(g.player(g.s.turn.describer));
  const helper = g.s.turn.helper, n = g.s.turn.n; g.removePlayer(helper);
  assert.ok(g.s.turn.n > n && g.player(g.s.turn.describer), 'helper weg: volgende beurt');
  assert.equal(g.target, 15);
  const h = setup(P(['lara', 'maarten', 'roel'])); h.autoTeams(2);
  for (const id of ['lara', 'maarten', 'roel']) if (!h.teamOf(id).solo) h.toggleSolo(id);
  assert.equal(h.s.teams.length, 3); assert.ok(h.solo); assert.deepEqual(h.teamProblems(), []);
  h.reshuffle(); assert.equal(h.s.teams.length, 3); assert.ok(h.s.teams.every(t => t.solo));
});

test('team dat door wisselen één speler overhoudt speelt gewoon mee; leeg team niet', () => {
  const g = setup(P(['lara', 'maarten', 'roel'])); g.autoTeams(2);
  assert.deepEqual(g.teamProblems(), []); assert.ok(g.startGame());
  let solo = 0; for (let i = 0; i < 4; i++) { if (g.s.turn.helper) solo++; play(g, 2); g.nextTurn(); } assert.equal(solo, 2);
  g.rematch(); const one = g.s.teams.find(t => t.members.length === 1); g.cyclePlayer(one.members[0]);
  assert.match(g.teamProblems().join(), /nog geen spelers/);
});

test('helper: het liefst iemand met een telefoon, die de beurt ook echt bedient', () => {
  const g = setup(DEFAULT_PLAYERS, 3, ['lara', 'roel']); g.s.settings.targetSolo = 200; g.autoTeams('solo'); g.startGame();
  for (let i = 0; i < 21; i++) { const t = g.s.turn; if (t.helper) { assert.ok(['lara', 'roel'].includes(t.helper)); assert.ok(g.canControlTurn('d_' + t.helper)); assert.ok(!g.canControlTurn('d_' + t.solo) ); } g.nextTurn(); }
});

test('ander gezin kiezen in de lobby: je blijft in de lobby', () => {
  const g = setup(DEFAULT_PLAYERS); g.autoTeams(2); g.backToLobby();
  g.setPlayers(FAMILY_2); assert.equal(g.s.phase, 'lobby'); assert.deepEqual(g.s.teams.flatMap(t => t.members).sort(), FAMILY_2.map(p => p.id).sort());
  g.autoTeams('solo'); g.backToLobby(); g.setPlayers(DEFAULT_PLAYERS); assert.equal(g.s.phase, 'lobby');
  g.autoTeams(3); g.setPlayers(FAMILY_2); assert.equal(g.s.phase, 'teams', 'vanuit het teamscherm blijf je daar');
});

test('randgevallen lopen niet vast: spelers vallen weg, en een bewaard spel van een oudere versie', () => {
  const g = setup(P(['lara', 'roel', 'nolan'])); g.autoTeams('solo'); g.startGame();
  g.removePlayer('lara'); for (let i = 0; i < 4; i++) { play(g, 2); if (g.s.phase !== 'play') break; g.nextTurn(); g.publicState(0); }
  g.removePlayer('nolan'); if (g.s.phase === 'play') { play(g, 1); g.publicState(0); }
  const o = setup(DEFAULT_PLAYERS); o.autoTeams(2); o.startGame();
  const s = JSON.parse(JSON.stringify(o.s)); delete s.solo; delete s.helped; delete s.settings.targetSolo; delete s.turn.solo; delete s.turn.helper; delete s.turn.helpPts;
  const old = new Game(s, { categories: cats, rng: seededRng(2) });
  const pub = old.publicState(0); assert.equal(pub.settings.target, 30); assert.equal(pub.turn.guessers.length, old.team(s.turn.team).members.length - 1);
  play(old, 2); old.nextTurn(); assert.ok(old.s.turn);
});
