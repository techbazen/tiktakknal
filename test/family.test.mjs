import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, createState } from '../src/engine/game.js';
import { buildCategories, makeCard, knows, seededRng } from '../src/engine/cards.js';
import { FAMILIES, FAMILY_2, DEFAULT_PLAYERS } from '../src/data/defaults.js';
import { readFileSync } from 'node:fs';

const cats = buildCategories();
const catBy = Object.fromEntries(cats.map(c => [c.key, c]));
const fam = key => FAMILIES.find(f => f.key === key).players;

test('gezinnen: alle interesses bestaan, ids uniek en elke naam heeft een stemclip', () => {
  const clips = JSON.parse(readFileSync(new URL('../public/audio/manifest.json', import.meta.url))).clips;
  const all = fam('samen');
  assert.equal(new Set(all.map(p => p.id)).size, all.length);
  for (const p of all) {
    for (const k of p.interests) assert.ok(catBy[k], `${p.name}: onbekende interesse ${k}`);
    assert.ok(clips['turn_' + p.id] && clips['join_' + p.id], `stemclip voor ${p.name}`);
  }
});

test('Noa (11) en Max (8) krijgen meer tijd dan 30 seconden', () => {
  const g = new Game(createState({ code: 'TEST1', players: FAMILY_2 }), { categories: cats });
  assert.ok(g.player('noa').time > 30 && g.player('max').time > 30);
  assert.equal(g.player('dennis').time, 30);
});

test('teams gezin Dennis & Sanne: elk team een ouder en een kind', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const g = new Game(createState({ code: 'TEST1', players: FAMILY_2 }), { categories: cats, rng: seededRng(seed) });
    g.autoTeams(2);
    for (const t of g.s.teams) {
      const ages = t.members.map(id => g.player(id).age);
      assert.equal(ages.filter(a => a < 13).length, 1, `seed ${seed}: ${ages}`);
      assert.ok(ages[0] >= 13, 'een volwassene begint');
    }
  }
});

test('allemaal samen: kinderen en jongeren verdeeld over de teams', () => {
  for (const n of [2, 3, 4]) {
    const g = new Game(createState({ code: 'TEST1', players: fam('samen') }), { categories: cats, rng: seededRng(n) });
    g.autoTeams(n);
    const young = g.s.teams.map(t => t.members.filter(id => g.player(id).age < 13).length);
    assert.ok(Math.max(...young) - Math.min(...young) <= 1, `${n} teams: ${young}`);
    assert.ok(g.s.teams.every(t => t.members.some(id => g.player(id).age >= 13)));
  }
});

test('kaarten voor en met Noa en Max: altijd bekend, geen volwassenen-begrippen', () => {
  const g = new Game(createState({ code: 'TEST1', players: FAMILY_2 }), { categories: cats });
  const P = id => g.player(id);
  const pairs = [['dennis', 'noa'], ['sanne', 'max'], ['noa', 'dennis'], ['max', 'sanne'], ['dennis', 'max'], ['max', 'noa']];
  const rng = seededRng(5); const used = new Set();
  for (let i = 0; i < 20; i++) for (const [d, q] of pairs) {
    const card = makeCard({ describer: P(d), guessers: [P(q)], allPlayers: g.players, categories: cats, used, rng });
    assert.equal(card.length, P(d).terms);
    card.forEach(t => used.add(t.id));
    for (const t of card) {
      const full = catBy[t.c].terms.find(x => x.id === t.id) || t;
      assert.ok((knows(P(d), full, catBy[t.c]) || t.h) && knows(P(q), full, catBy[t.c]), `${d}→${q}: ${t.t}`);
      for (const kid of [d, q].filter(x => P(x).age < 13)) assert.ok(!full.a && !full.v, `${t.t} is niets voor ${kid}`);
    }
  }
});

test('ander gezin laden: toestellen blijven gekoppeld, teams opnieuw', () => {
  const g = new Game(createState({ code: 'TEST1', players: DEFAULT_PLAYERS }), { categories: cats, rng: seededRng(3) });
  g.claim('d1', 'roel');
  g.updatePlayer('roel', { interests: ['games'] });
  g.autoTeams(2);
  g.setPlayers(fam('samen'));
  assert.equal(g.players.length, 11);
  assert.deepEqual(g.player('roel').devs, ['d1']);
  assert.deepEqual(g.player('roel').interests, ['games'], 'aanpassingen blijven bij wisselen');
  assert.equal(g.s.teams.flatMap(t => t.members).length, 11);
  g.setPlayers(fam('dennis'));
  assert.deepEqual(g.s.order, ['dennis', 'sanne', 'noa', 'max']);
  assert.equal(g.s.teams.flatMap(t => t.members).length, 4);
  g.setPlayers(fam('familie'), { fresh: true });
  assert.notDeepEqual(g.player('roel').interests, ['games'], 'terugzetten = standaard');
});
