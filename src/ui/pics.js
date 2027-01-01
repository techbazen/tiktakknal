// Plaatjes voor kinderen: een echte foto, of een getekende kleur, vorm of hoeveelheid.
import { esc } from './common.js';
import { photoOf, photoUrl } from '../data/pictures.js';

const SHAPES = { rond: '<circle cx="50" cy="50" r="42"/>', vierkant: '<rect x="10" y="10" width="80" height="80" rx="4"/>', driehoek: '<path d="M50 8 94 88H6Z"/>',
  hart: '<path d="M50 90C-20 45 15 0 50 28 85 0 120 45 50 90Z"/>', ster: '<path d="M50 5 63 38 98 40 71 62 80 96 50 77 20 96 29 62 2 40 37 38Z"/>' };
const shape = v => `<svg class="shape" viewBox="0 0 100 100">${SHAPES[v] || ''}</svg>`;

// Groot, voor de telefoon van het kind
export function bigPic(c) {
  if (c.k === 'kleur') return `<span class="swatch" style="background:${esc(c.val)}"></span>`;
  if (c.k === 'getal') return `<span class="digit">${Number(c.val)}</span><span class="dots">${'<i></i>'.repeat(Number(c.val))}</span>`;
  if (c.k === 'vorm') return shape(c.val);
  const src = photoOf(c);
  return src ? `<img src="${esc(src)}" alt="${esc(c.t)}" draggable="false">` : `<span class="em">${c.e || '❓'}</span>`;
}

// Klein, naast of boven het woord op de TV en in lijstjes
export function smallPic(c) {
  if (c.k === 'kleur') return `<span class="e pic"><span class="swatch" style="background:${esc(c.val)}"></span></span>`;
  if (c.k === 'getal') return `<span class="e pic"><span class="num">${Number(c.val)}</span></span>`;
  if (c.k === 'vorm') return `<span class="e pic">${shape(c.val)}</span>`;
  const src = photoOf(c);
  return src ? `<span class="e pic"><img src="${esc(src)}" alt=""></span>` : c.e ? `<span class="e">${c.e}</span>` : '';
}

// Telvraag: zoveel foto's als er te tellen zijn
export function countPics(b) {
  const row = n => `<span class="tel">${`<img src="${esc(photoUrl(b.foto || 'bal'))}" alt="">`.repeat(n)}</span>`;
  return b.kind === 'tel' ? row(b.a) : b.kind === 'som' ? `${row(b.a)}<span class="plus">+</span>${row(b.b)}` : '';
}

// Alle foto's van een kaart alvast ophalen, zodat het volgende plaatje er meteen staat
const loaded = new Set();
export function preloadPics(card) {
  for (const src of card.map(photoOf)) if (src && !loaded.has(src)) { loaded.add(src); new Image().src = src; }
}
