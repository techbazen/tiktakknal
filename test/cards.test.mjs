import test from 'node:test';
import assert from 'node:assert/strict';
import { photoOf } from '../src/data/pictures.js';
import { buildCategories, makeCard, knows, seededRng, makeBonus, parseTerm } from '../src/engine/cards.js';
import { DEFAULT_PLAYERS, defaultTermsFor } from '../src/data/defaults.js';

const cats = buildCategories();
const catBy = Object.fromEntries(cats.map(c => [c.key, c]));
const P = Object.fromEntries(DEFAULT_PLAYERS.map(p => [p.id, { ...p, terms: defaultTermsFor(p.age) }]));
const ALL = Object.values(P);

test('parseTerm haalt emoji en vlaggen eruit', () => {
  assert.deepEqual(parseTerm('Drie 3️⃣', 'x', 1).e, '3️⃣');
  assert.equal(parseTerm('Kinderen voor Kinderen 1', 'x', 4).e, '');
  const t = parseTerm('Billie Eilish*', 'x', 3); assert.equal(t.t, 'Billie Eilish'); assert.ok(t.m);
  const v = parseTerm('Bonanza^', 'x', 3); assert.ok(v.v);
});

test('elke categorie heeft begrippen en geldige niveaus', () => {
  for (const c of cats) {
    assert.ok(c.terms.length >= 15, c.key + ' heeft te weinig begrippen');
    for (const t of c.terms) assert.ok([1, 2, 3, 4].includes(t.l));
  }
});

test('alle interesses van de standaardspelers bestaan', () => {
  for (const p of ALL) for (const k of p.interests) assert.ok(catBy[k], `${p.name}: ${k}`);
});

function simulate(teams, turns = 400, seed = 7, difficulty = 'normaal') {
  const rng = seededRng(seed); const used = new Set(); const out = [];
  let ti = 0; const next = teams.map(() => 0);
  for (let i = 0; i < turns; i++) {
    const team = teams[ti]; const d = P[team[next[ti] % team.length]]; next[ti]++;
    const guessers = team.filter(x => x !== d.id).map(x => P[x]);
    const card = makeCard({ describer: d, guessers, allPlayers: ALL, categories: cats, used, rng, difficulty });
    card.forEach(t => used.add(t.id));
    out.push({ d, guessers, card });
    ti = (ti + 1) % teams.length;
  }
  return out;
}

for (const [label, teams] of [
  ['2 teams', [['lara', 'hans', 'nolan', 'roel'], ['maarten', 'toos', 'lune']]],
  ['3 teams', [['lara', 'toos', 'nolan'], ['maarten', 'hans'], ['roel', 'lune']]],
  ['kinderen samen', [['lune', 'nolan', 'hans'], ['lara', 'maarten', 'toos', 'roel']]]
]) {
  test(`kaarten kloppen voor iedereen (${label})`, () => {
    const turns = simulate(teams);
    for (const { d, guessers, card } of turns) {
      assert.equal(card.length, d.terms, `${d.name} krijgt ${card.length} begrippen`);
      const ids = new Set(card.map(t => t.t.toLowerCase()));
      assert.equal(ids.size, card.length, 'geen dubbele begrippen op één kaart');
      for (const t of card) {
        const full = { ...t, m: false, v: false, ...(catBy[t.c]?.terms.find(x => x.id === t.id) || {}) };
        assert.ok(knows(d, full, catBy[t.c]) || t.h, `${d.name} moet "${t.t}" kennen of een hulpje krijgen`);
        assert.ok(guessers.some(g => knows(g, full, catBy[t.c])), `iemand moet "${t.t}" kunnen raden`);
        if (d.age <= 3) assert.ok(t.l <= 2 && (t.k || photoOf(t)), `peuterkaart met plaatje: ${t.t}`);
        if (d.age < 8) assert.ok(t.l <= 2 && t.c.startsWith('pl_'), `kinderkaart komt uit de plaatjesset: ${t.t}`);
        if (d.age >= 12) assert.ok(t.l >= 3 || guessers.some(g => g.age < 8), `volwassen kaart is niet te kinderachtig: ${t.t}`);
      }
      if (d.age >= 12 && guessers.some(g => g.age >= 12)) {
        const gen = card.filter(t => catBy[t.c].group === 'algemeen').length;
        assert.ok(gen >= 2, `${d.name}: minstens 2 algemene thema's (had ${gen})`);
      }
    }
  });
}

test('thema\'s worden áán de persoon gevraagd, nooit alleen dóór de persoon', () => {
  for (const teams of [[['lara', 'hans', 'nolan', 'roel'], ['maarten', 'toos', 'lune']], [['lara', 'toos'], ['hans', 'roel'], ['maarten', 'lune']]]) {
    let own = 0, hinted = 0, turns = 0;
    for (const { d, guessers, card } of simulate(teams, 300, 11)) {
      if (d.age < 8) continue;
      turns++;
      for (const t of card) {
        if (catBy[t.c].group === 'algemeen') continue;
        assert.ok(guessers.some(g => g.interests.includes(t.c)) || t.l <= 2, `${d.name} → ${guessers.map(g => g.name)}: "${t.t}" (${t.c}) is van niemand die raadt`);
        if (t.f) { own++; assert.ok(guessers.some(g => g.id === t.f && g.interests.includes(t.c)), `"${t.t}" is voor ${t.f}`); }
        if (t.h) hinted++;
      }
    }
    assert.ok(own / turns >= 0.9, `per beurt iets uit het thema van een rader (${own}/${turns})`);
    assert.ok(hinted > 20, `kennersbegrippen met hulpje komen echt langs (${hinted})`);
  }
});

test('teams met een kind krijgen (bijna) altijd een kindvriendelijk begrip', () => {
  const turns = simulate([['lara', 'hans', 'nolan', 'roel'], ['maarten', 'toos', 'lune']], 200);
  const adultTurnsWithKid = turns.filter(x => x.d.age >= 12 && x.guessers.some(g => g.age < 8));
  const withKidTerm = adultTurnsWithKid.filter(x => x.card.some(t => t.l <= 2));
  assert.ok(withKidTerm.length / adultTurnsWithKid.length > 0.9, `${withKidTerm.length}/${adultTurnsWithKid.length}`);
});

test('begrippen herhalen niet binnen een avond van 60 beurten', () => {
  const turns = simulate([['lara', 'hans', 'nolan', 'roel'], ['maarten', 'toos', 'lune']], 60);
  const seen = new Map(); let dups = 0;
  for (const { card } of turns) for (const t of card) { if (seen.has(t.id)) dups++; seen.set(t.id, 1); }
  assert.equal(dups, 0);
});

test('makkelijk-modus geeft geen pittige algemene begrippen', () => {
  const turns = simulate([['lara', 'roel'], ['maarten', 'toos']], 80, 3, 'makkelijk');
  for (const { d, card, guessers } of turns) for (const t of card) {
    const interest = [d, ...guessers].some(p => p.interests.includes(t.c));
    if (catBy[t.c].group === 'algemeen' && !interest) assert.ok(t.l <= 3, t.t);
  }
});

test('kinderbonus past bij de leeftijd', () => {
  const rng = seededRng(5);
  for (let i = 0; i < 50; i++) {
    const b1 = makeBonus(P.nolan, rng); assert.equal(b1.kind, 'tel'); assert.ok(b1.options.includes(b1.answer)); assert.equal(b1.options.length, 3);
    const b2 = makeBonus(P.lune, rng); assert.equal(b2.kind, 'som'); assert.ok(b2.answer <= 8 && b2.options.includes(b2.answer));
  }
});
