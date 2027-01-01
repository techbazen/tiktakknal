// Kaartgenerator: stelt per beurt een kaart samen die past bij de uitlegger én
// zijn of haar teamgenoten. Pure functies, zodat alles los te testen is.
import { CATEGORIES } from '../data/terms.js';
import { PICTURES, BASICS, INTEREST_PICTURES, photoOf } from '../data/pictures.js';
import { HINTS } from '../data/hints.js';

const PICTO = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u;

export function norm(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// Hulpjes voor de uitlegger, opgezocht op begrip-id
const HINT_BY_ID = new Map(Object.entries(HINTS).flatMap(([key, src]) => src.split('|').map(raw => {
  const i = raw.indexOf('=');
  return [key + ':' + norm(raw.slice(0, i)), raw.slice(i + 1).trim()];
})));

export function parseTerm(raw, catKey, level) {
  let s = raw.trim();
  let e = '';
  const sp = s.lastIndexOf(' ');
  if (sp > 0) {
    const tail = s.slice(sp + 1);
    if (PICTO.test(tail) && !/[a-z]{2}/i.test(tail)) { e = tail; s = s.slice(0, sp).trim(); }
  } else if (PICTO.test(s) && s.length <= 4) {
    // alleen een emoji: niet bruikbaar
    return null;
  }
  // * = modern (onbekend bij 60+), ^ = van vroeger (onbekend onder 45), ~ = niets voor kinderen onder 13
  let m = false, v = false, a = false;
  while (/[*^~]$/.test(s)) {
    if (s.endsWith('*')) m = true; else if (s.endsWith('^')) v = true; else a = true;
    s = s.slice(0, -1).trim();
  }
  if (!s) return null;
  return { id: catKey + ':' + norm(s), t: s, e, c: catKey, l: level, m, v, a };
}

// Zet de categorie-definities (eventueel met aanpassingen van de spelleider) om naar
// een kant-en-klare lijst met begrippen per categorie.
export function buildCategories(overrides = {}, customCats = []) {
  const all = [...CATEGORIES.map(c => ({ ...c })), ...customCats.map(c => ({ ...c, custom: true }))];
  return all.map(c => {
    const o = overrides[c.key] || {};
    const termsSrc = o.terms || c.terms || {};
    const terms = [];
    const seen = new Set();
    for (const lvl of [1, 2, 3, 4]) {
      const src = termsSrc[lvl];
      if (!src) continue;
      const parts = Array.isArray(src) ? src : String(src).split(/[|\n]/);
      for (const raw of parts) {
        const t = parseTerm(raw, c.key, lvl);
        if (!t || seen.has(t.id)) continue;
        seen.add(t.id);
        const h = HINT_BY_ID.get(t.id);
        if (h) t.h = h;
        terms.push(t);
      }
    }
    return {
      key: c.key, label: o.label || c.label, icon: o.icon || c.icon, group: o.group || c.group,
      weight: c.weight || 1, enabled: o.enabled !== undefined ? o.enabled : (c.enabled !== false),
      dynamicPlayers: !!c.dynamicPlayers, custom: !!c.custom, ownTerms: !!(c.custom || o.terms), terms
    };
  });
}

// ───────────── Kennismodel ─────────────
// Volwassenen van 55+ kennen de 'vroeger'-thema's ook zonder ze als interesse op te geven.
export function knowledgeSet(p) {
  const s = new Set(p.interests || []);
  if (p.age >= 55) { s.add('sterren_vroeger'); s.add('muziek6070'); }
  return s;
}

// Algemene thema's waarvan kinderen van 10-12 jaar niveau 3 al kennen (landen, vakantie, sport, in huis, oud & nieuw)
const EVERYDAY_L3 = new Set(['landen', 'reizen', 'sport', 'huishouden', 'oudnieuw', 'dierenwereld', 'etendrinken', 'beroepen', 'feesten']);
// Thema's waarvan niveau 3 vooral volwassenen-kennis is (oude films, BN'ers, hoofdsteden): onder 12 alleen niveau 2
const KID_L3_SKIP = new Set(['films_series', 'beroemdheden', 'hoofdsteden']);

export function knows(p, t, cat, ks = knowledgeSet(p)) {
  const inter = ks.has(t.c);
  let l = t.l;
  const modernMiss = t.m && p.age >= 60 && !inter;
  const vintageMiss = t.v && (p.age < 13 || (p.age < 45 && !inter));
  const adultMiss = t.a && p.age < 13;
  if (modernMiss || vintageMiss || adultMiss) l = Math.max(l, 4);
  if (l <= 1) return p.age >= 2;
  if (l === 2) return p.age >= 5 || (p.age >= 3 && inter);
  if (l === 3) return p.age >= 12 || (p.age >= 8 && inter && !KID_L3_SKIP.has(t.c)) || (p.age >= 10 && EVERYDAY_L3.has(t.c));
  if (p.age < 12) return false;
  if (inter) return true;
  // Pittige algemene kennis: voor alle volwassenen (tenzij te modern/vintage)
  return cat && cat.group === 'algemeen' && t.l === 4 && !modernMiss && !vintageMiss;
}

// ───────────── Kaart samenstellen ─────────────
function pickWeighted(items, weightOf, rng) {
  let total = 0;
  const ws = items.map(it => { const w = Math.max(0, weightOf(it)); total += w; return w; });
  if (total <= 0) return null;
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function playerTerms(players) {
  return players.map(p => ({ id: 'familie:' + norm(p.name), t: p.name, e: p.avatar || '🙂', c: 'familie', l: 1, m: false, v: false, pid: p.id }));
}

const L4_GENERAL = { makkelijk: 0, normaal: 0.35, pittig: 0.9 };
// Kans op een kennersbegrip uit het eigen thema van een rader
const L4_OWN = { makkelijk: 0.2, normaal: 0.8, pittig: 1.5 };

/**
 * @param {object} o
 *  describer: speler {id,name,age,interests,terms}
 *  guessers: teamgenoten
 *  allPlayers: alle spelers (voor familie-namen)
 *  categories: uitvoer van buildCategories
 *  used: Set met ids die al gespeeld zijn
 *  difficulty: makkelijk|normaal|pittig
 *  rng: random-functie
 *  recentCats: categorieën van de vorige kaarten (voor afwisseling)
 */
export function makeCard(o) {
  const { describer, guessers, allPlayers = [], categories, used = new Set(), difficulty = 'normaal', rng = Math.random, recentCats = [] } = o;
  const n = Math.max(1, describer.terms || 5);
  const kidDesc = describer.age < 8;
  const enabled = categories.filter(c => c.enabled && c.terms.length + (c.dynamicPlayers ? 1 : 0) > 0);
  const catByKey = Object.fromEntries(enabled.map(c => [c.key, c]));
  const dKs = knowledgeSet(describer);
  const gKs = guessers.map(knowledgeSet);
  const famTerms = playerTerms(allPlayers.filter(p => p.id !== describer.id));

  const chosen = [];
  const chosenIds = new Set();
  const cardCats = new Map();
  const recent = new Set(recentCats);
  // Hetzelfde begrip kan in twee thema's staan: ook dan niet twee keer op een avond
  const textOf = id => id.slice(id.indexOf(':') + 1);
  const usedText = new Set([...used].map(textOf));
  // De uitlegger moet het begrip kennen, of er staat een hulpje bij (alleen voor wie goed kan lezen)
  const canExplain = (t, cat) => knows(describer, t, cat, dKs) || (!!t.h && describer.age >= 13);

  const termsOf = (cat) => cat.dynamicPlayers ? [...cat.terms, ...famTerms] : cat.terms;

  function candidates(catKeys, { levels, guesserIdx = null, allowUsed = false }) {
    const out = [];
    for (const key of catKeys) {
      const cat = catByKey[key];
      if (!cat) continue;
      for (const t of termsOf(cat)) {
        if (!levels.includes(t.l)) continue;
        if (chosenIds.has(t.id) || [...chosenIds].some(id => id.split(':')[1] === t.id.split(':')[1])) continue;
        if (!allowUsed && usedText.has(textOf(t.id))) continue;
        if (t.pid && t.pid === describer.id) continue;
        if (!canExplain(t, cat)) continue;
        if (guesserIdx !== null) {
          if (!knows(guessers[guesserIdx], t, cat, gKs[guesserIdx])) continue;
        } else if (guessers.length && !guessers.some((g, i) => knows(g, t, cat, gKs[i]))) continue;
        out.push(t);
      }
    }
    return out;
  }

  function take(catKeys, opts, levelWeight = () => 1) {
    for (const allowUsed of [false, true]) {
      const cands = candidates(catKeys, { ...opts, allowUsed });
      if (!cands.length) continue;
      // Eerst een categorie kiezen (zodat grote categorieën niet overheersen), dan een begrip.
      const byCat = new Map();
      for (const t of cands) { if (!byCat.has(t.c)) byCat.set(t.c, []); byCat.get(t.c).push(t); }
      const catKey = pickWeighted([...byCat.keys()], k => {
        let w = catByKey[k].weight || 1;
        if (cardCats.has(k)) w *= 0.08;
        if (recent.has(k)) w *= 0.5;
        return w;
      }, rng);
      const list = byCat.get(catKey);
      const t = pickWeighted(list, levelWeight, rng);
      if (t) {
        // f = voor wie dit begrip bedoeld is (het thema van die teamgenoot)
        chosen.push(opts.guesserIdx != null ? { ...t, f: guessers[opts.guesserIdx].id } : t); chosenIds.add(t.id); cardCats.set(t.c, (cardCats.get(t.c) || 0) + 1);
        return t;
      }
    }
    return null;
  }

  const generalKeys = enabled.filter(c => c.group === 'algemeen').map(c => c.key);
  const allKeys = enabled.map(c => c.key);
  const interestKeys = (p) => (p.interests || []).filter(k => catByKey[k]);
  const guesserKeys = [...new Set(guessers.flatMap(interestKeys))];

  if (kidDesc) return kidCard({ describer, categories: enabled, used, rng, n });
  if (guessers.length && guessers.every(g => g.age < 8)) {
    // Volwassene legt uit aan alleen kinderen: kindvriendelijke kaart, maar wel gemengd.
    const minGeneral = n >= 4 ? 2 : 1;
    for (const gi of shuffle(guessers.map((g, i) => i), rng)) {
      if (chosen.length >= n - minGeneral) break;
      take(interestKeys(guessers[gi]), { levels: [1, 2], guesserIdx: gi }, t => (t.l === 2 ? 1.5 : 1));
    }
    let guard = 0;
    while (chosen.length < n && guard++ < 20) {
      if (!take(generalKeys, { levels: [2] })) if (!take(allKeys, { levels: [2] })) take(allKeys, { levels: [1, 2] });
    }
  } else {
    // Iemands thema wordt áán die persoon gevraagd: persoonlijke begrippen komen altijd uit de thema's
    // van de raders. Thema's die alleen de uitlegger heeft doen niet mee, want die kan niemand raden.
    const minGeneral = n >= 4 ? 2 : 1;
    const personal = Math.min(Math.max(1, n - minGeneral), Math.max(2, guessers.length));
    // Jonge uitlegger (8-12) of alleen jonge raders: ook niveau 2 (met plaatje) erbij
    const youngCard = describer.age < 13 || (guessers.length > 0 && guessers.every(g => g.age < 13));
    const fill = youngCard ? [2, 3] : [3, 4];
    const l4own = L4_OWN[difficulty] ?? 0.8;
    // Eerst iets voor de kinderen, dan de rest; bij weinig raders krijgt iemand er twee
    const order = shuffle(guessers.map((g, i) => i), rng).sort((a, b) => (guessers[a].age < 8 ? -1 : 0) - (guessers[b].age < 8 ? -1 : 0));
    for (let round = 0; round < 2; round++) {
      for (const gi of order) {
        if (chosen.length >= personal) break;
        const g = guessers[gi];
        if (g.age < 8) take(interestKeys(g), { levels: [1, 2], guesserIdx: gi }, t => (t.l === 2 ? 1.5 : 1));
        else take(interestKeys(g), { levels: youngCard ? [2, 3, 4] : [3, 4], guesserIdx: gi }, t => (t.l === 4 ? l4own : t.l === 2 ? 0.6 : 1));
      }
    }
    // Aanvullen met algemene thema's
    const l4w = L4_GENERAL[difficulty] ?? 0.35;
    let guard = 0;
    while (chosen.length < n && guard++ < 20) {
      const lv = youngCard ? fill : (l4w > 0 ? [3, 4] : [3]);
      if (!take(generalKeys, { levels: lv }, t => (t.l === 4 ? l4w : t.l === 2 ? 0.8 : 1))) {
        if (!take(guesserKeys, { levels: fill }) && !take(allKeys, { levels: fill })) break;
      }
    }
  }
  // Een emoji gaat alleen mee als er een echte foto bij hoort, of als de spelleider hem zelf heeft gekozen (ook: avatar van een speler)
  const keep = t => t.e && (t.pid || catByKey[t.c]?.ownTerms || photoOf(t));
  return shuffle(chosen, rng).map(t => ({ id: t.id, t: t.t, ...(keep(t) ? { e: t.e } : {}), c: t.c, l: t.l, ...(t.h ? { h: t.h } : {}), ...(t.f ? { f: t.f } : {}) }));
}

// ───────────── Kaart voor een kind dat nog niet leest ─────────────
// Alleen plaatjes die precies laten zien wat het woord is: één kleur/getal/vorm/familielid,
// één ding uit de eigen interesses en verder afwisselend uit de andere groepen.
export function kidCard({ describer, categories = [], used = new Set(), rng = Math.random, n = 3 }) {
  const max = describer.age < 5 ? 1 : 2;
  // Zelfgemaakte thema's (met plaatje) van de spelleider doen ook mee
  const own = categories.filter(c => c.custom).flatMap(c => c.terms.filter(t => t.e && t.l <= max).map(t => ({ ...t, cl: c.label })));
  const all = [...PICTURES.filter(p => p.l <= max), ...own];
  const likes = new Set((describer.interests || []).flatMap(k => INTEREST_PICTURES[k] || []));
  const chosen = [];
  const take = (pred) => {
    for (const allowUsed of [false, true]) {
      const cands = all.filter(p => pred(p) && (allowUsed || !used.has(p.id)) && !chosen.some(c => c.id === p.id || c.c === p.c));
      if (!cands.length) continue;
      const groups = [...new Set(cands.map(p => p.c))];
      const g = groups[Math.floor(rng() * groups.length)];
      const t = pickWeighted(cands.filter(p => p.c === g), p => (p.l === max ? 1.4 : 1), rng);
      if (t) { chosen.push(t); return true; }
    }
    return false;
  };
  take(p => BASICS.includes(p.c));
  if (chosen.length < n) take(p => !BASICS.includes(p.c) && (likes.has(p.c) || likes.has(p.t)));
  while (chosen.length < n && take(p => !BASICS.includes(p.c)));
  while (chosen.length < n && take(() => true));
  return shuffle(chosen, rng).map(({ id, t, e, c, l, cl, k, val }) => ({ id, t, c, l, cl, ...(e ? { e } : {}), ...(k ? { k, val } : {}) }));
}

// ───────────── Kinderbonus ─────────────
// Waar getallenvragen over gaan: woord van de foto en het meervoud
const BONUS_PICS = { autootjes: ["Auto", "auto's"], schildpadden: ['Schildpad', 'schildpadden'], dieren: ['Hond', 'honden'], dikkiedik: ['Poes', 'poezen'], zwemmen: ['Eend', 'eenden'],
  bouwen: ['Tractor', 'tractors'], frozen: ['Sneeuwpop', 'sneeuwpoppen'], stitch: ['Palmboom', 'palmbomen'], tekenen: ['Bloem', 'bloemen'], speelgoed: ['Knuffelbeer', 'knuffelberen'],
  sprookjes: ['Kasteel', 'kastelen'], kindertv: ['Brandweerauto', "brandweerauto's"] };

export function makeBonus(kid, rng = Math.random) {
  const favs = (kid.interests || []).map(k => BONUS_PICS[k]).filter(Boolean);
  const [foto, meer] = favs.length ? favs[Math.floor(rng() * favs.length)] : ['Bal', 'ballen'];
  const opts = (answer, lo, hi) => {
    const set = new Set([answer]);
    let g = 0;
    while (set.size < 3 && g++ < 50) {
      const d = answer + (Math.floor(rng() * 5) - 2);
      if (d >= lo && d <= hi) set.add(d);
    }
    return shuffle([...set], rng);
  };
  if (kid.age <= 4) {
    const a = 1 + Math.floor(rng() * 4);
    return { kind: 'tel', foto, a, answer: a, q: `Hoeveel ${meer} zie je?`, options: opts(a, 1, 6) };
  }
  if (kid.age <= 7) {
    const a = 1 + Math.floor(rng() * 4), b = 1 + Math.floor(rng() * 4);
    return { kind: 'som', foto, a, b, answer: a + b, q: `Hoeveel is ${a} + ${b}?`, options: opts(a + b, 1, 10) };
  }
  const a = 2 + Math.floor(rng() * 8), b = 2 + Math.floor(rng() * 8);
  return { kind: 'keer', em, a, b, answer: a * b, q: `Hoeveel is ${a} × ${b}?`, options: opts(a * b, 1, 100) };
}

// Kleine deterministische random generator voor tests en herhaalbaarheid.
export function seededRng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
