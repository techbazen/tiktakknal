import test from 'node:test';
import assert from 'node:assert/strict';
import { HINTS } from '../src/data/hints.js';
import { buildCategories, norm } from '../src/engine/cards.js';

const cats = Object.fromEntries(buildCategories().map(c => [c.key, c]));

test('hulpjes: horen bij een bestaand kennersbegrip, zijn kort en verklappen het woord niet', () => {
  const fout = []; let n = 0;
  for (const [key, src] of Object.entries(HINTS)) {
    assert.ok(cats[key], `thema ${key}`);
    const seen = new Set();
    for (const raw of src.split('|')) {
      const i = raw.indexOf('='), t = raw.slice(0, i), h = raw.slice(i + 1); n++;
      const term = cats[key].terms.find(x => x.id === key + ':' + norm(t));
      if (!term || term.l !== 4) fout.push(`${key}: "${t}" bestaat niet op niveau 4`);
      if (term && term.h !== h) fout.push(`${key}: "${t}" kreeg het hulpje niet mee`);
      if (seen.has(norm(t))) fout.push(`${key}: "${t}" dubbel`);
      seen.add(norm(t));
      if (h.length < 4 || h.length > 75) fout.push(`${key}: "${t}" lengte ${h.length}`);
      const woorden = norm(t.replace(/\(.*\)/, '')).split(' ').filter(w => w.length >= 4 && w !== 'voor');
      for (const w of norm(h).split(' ')) if (woorden.some(x => x === w || (w.length >= 5 && x.includes(w)) || w.includes(x))) fout.push(`${key}: "${t}" verklapt "${w}"`);
    }
  }
  assert.deepEqual(fout, []);
  assert.ok(n > 650, `${n} hulpjes`);
});

test('thema\'s Eindhoven & Brabant en Typisch Nederland zijn er voor iedereen', () => {
  for (const k of ['eindhoven', 'nederland']) {
    assert.equal(cats[k].group, 'algemeen'); assert.ok(cats[k].enabled);
    assert.ok(cats[k].terms.length > 100, `${k}: ${cats[k].terms.length}`);
    assert.ok(cats[k].terms.filter(t => t.l <= 2).every(t => t.e), 'makkelijke woorden hebben een plaatje');
    assert.ok(cats[k].terms.filter(t => t.l === 4).every(t => t.h), 'pittige woorden hebben een hulpje');
  }
});
