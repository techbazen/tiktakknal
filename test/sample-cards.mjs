import { buildCategories, makeCard, seededRng } from '../src/engine/cards.js';
import { DEFAULT_PLAYERS, defaultTermsFor } from '../src/data/defaults.js';
const cats = buildCategories();
console.log('categorieën:', cats.length, 'begrippen:', cats.reduce((a,c)=>a+c.terms.length,0));
for (const c of cats) { const by=[1,2,3,4].map(l=>c.terms.filter(t=>t.l===l).length); console.log(c.key.padEnd(16), by.join('/')); }
const P = Object.fromEntries(DEFAULT_PLAYERS.map(p=>[p.id,{...p, terms: defaultTermsFor(p.age)}]));
const teams = [['lara','hans','nolan','roel'],['maarten','toos','lune']];
const rng = seededRng(42); const used = new Set();
for (const team of teams) for (const d of team) {
  const g = team.filter(x=>x!==d).map(x=>P[x]);
  for (let k=0;k<3;k++){
    const card = makeCard({describer:P[d], guessers:g, allPlayers:Object.values(P), categories:cats, used, rng});
    card.forEach(t=>used.add(t.id));
    console.log(P[d].name.padEnd(8), '|', card.map(t=>`${t.t}${t.e?' '+t.e:''} [${t.c}/${t.l}]`).join(' · '));
  }
}
