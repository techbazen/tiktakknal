import test from 'node:test';
import assert from 'node:assert/strict';
import { HINTS } from '../src/data/hints.js';
import { CATEGORIES } from '../src/data/terms.js';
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
  assert.ok(n > 1100, `${n} hulpjes`);
});

test('thema\'s Eindhoven & Brabant en Typisch Nederland zijn er voor iedereen', () => {
  for (const k of ['eindhoven', 'nederland']) {
    assert.equal(cats[k].group, 'algemeen'); assert.ok(cats[k].enabled);
    assert.ok(cats[k].terms.length > 100, `${k}: ${cats[k].terms.length}`);
    assert.ok(cats[k].terms.filter(t => t.l <= 2).every(t => t.e), 'makkelijke woorden hebben een plaatje');
    assert.ok(cats[k].terms.filter(t => t.l === 4).every(t => t.h), 'pittige woorden hebben een hulpje');
  }
});

test('nieuwe thema\'s: genoeg begrippen voor volwassenen, hulpjes compleet, geen dubbele', () => {
  const gevraagd = ['dierenwereld', 'geschiedenis', 'sagen', 'etendrinken', 'unesco'];
  for (const k of [...gevraagd, 'spreekwoorden', 'lichaam', 'beroepen', 'jeugd', 'wetenschap', 'feesten', 'merken']) {
    const c = cats[k]; assert.ok(c, k); assert.equal(c.group, 'algemeen'); assert.ok(c.enabled);
    const groot = c.terms.filter(t => t.l >= 3);
    assert.ok(groot.length >= (gevraagd.includes(k) ? 90 : 75), `${k}: ${groot.length} voor volwassenen`);
    assert.ok(c.terms.filter(t => t.l <= 2).every(t => t.e), `${k}: makkelijke woorden hebben een plaatje`);
    assert.deepEqual(c.terms.filter(t => t.l === 4 && !t.h).map(t => t.t), [], `${k}: hulpje ontbreekt`);
  }
});

test('geen dubbele begrippen binnen een thema en geen rare tekens', () => {
  const fout = [];
  for (const c of CATEGORIES) {
    const seen = new Set();
    for (const src of Object.values(c.terms)) for (const raw of src.split('|')) {
      const t = raw.replace(/[*^~]+$/, '').trim(), k = norm(t.replace(/\s\S*\p{Extended_Pictographic}.*$/u, ''));
      if (!k || seen.has(k)) fout.push(`${c.key}: ${raw}`);
      if (/[=`]/.test(t.replace('E=mc²', '')) || t.length > 62) fout.push(`${c.key}: ${raw}`);
      seen.add(k);
    }
  }
  assert.deepEqual(fout, []);
});
