import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PICTURES, INTEREST_PICTURES, BASICS, photoOf, photoUrl } from '../src/data/pictures.js';
import { kidCard, makeBonus, seededRng } from '../src/engine/cards.js';
import { DEFAULT_PLAYERS } from '../src/data/defaults.js';
const kid = id => DEFAULT_PLAYERS.find(p => p.id === id);

test('elk kinderplaatje is een echte foto met bronvermelding, geen emoji', () => {
  const files = new Set(readdirSync('public/fotos')), credits = readFileSync('public/fotos.html', 'utf8');
  const withPhoto = PICTURES.filter(p => !p.k);
  assert.ok(withPhoto.length > 300, String(withPhoto.length));
  for (const p of PICTURES) assert.ok(!p.e, `emoji bij ${p.t}`);
  for (const p of withPhoto) { const f = photoOf(p).replace('fotos/', ''); assert.ok(files.delete(f), `geen foto: ${p.t}`); assert.ok(credits.includes(`fotos/${f}"`), `geen bron: ${p.t}`); }
  assert.deepEqual([...files], [], 'foto zonder woord');
  for (const kind of ['nolan', 'lune']) for (let i = 0; i < 40; i++) assert.ok(existsSync('public/' + photoUrl(makeBonus(kid(kind), seededRng(i)).foto)));
  assert.ok(existsSync('public/' + photoUrl(makeBonus({ age: 4 }, seededRng(1)).foto)));
});

test('plaatjesset: uniek, elk met plaatje, geen merk- of tekenfilmfiguren', () => {
  assert.equal(new Set(PICTURES.map(p => p.id)).size, PICTURES.length);
  for (const p of PICTURES) {
    assert.ok(p.cl && (p.l === 1 || p.l === 2), p.t);
    assert.ok(!/brandweerman sam|elsa|olaf|stitch|lilo|dikkie|bumba|peppa|paw patrol|nijntje|k3/i.test(p.t), p.t);
  }
  for (const [k, l] of Object.entries(INTEREST_PICTURES)) for (const w of l) assert.ok(PICTURES.some(p => p.c === w || p.t === w), `${k}: ${w}`);
});

test('kinderkaart: één kleur/getal/vorm/familie, rest wisselend, getallen passend bij de leeftijd, geen herhaling', () => {
  for (const [id, n, max] of [['nolan', 3, 5], ['lune', 4, 10]]) {
    const used = new Set(), rng = seededRng(3); let basics = 0;
    for (let i = 0; i < 15; i++) {
      const c = kidCard({ describer: kid(id), used, rng, n });
      assert.equal(c.length, n);
      assert.equal(new Set(c.map(t => t.c)).size, n, 'elk plaatje uit een andere groep');
      for (const t of c) { assert.ok(!used.has(t.id), `herhaald: ${t.t}`); used.add(t.id); if (t.k === 'getal') assert.ok(t.val <= max); if (id === 'nolan') assert.equal(t.l, 1); }
      basics += c.filter(t => BASICS.includes(t.c)).length;
    }
    assert.equal(basics, 15);
  }
});
