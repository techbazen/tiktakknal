// Plaatjes voor kinderen die nog niet lezen (jonger dan 8). Regel: het plaatje IS het woord, dus een echte foto.
// Een brandweerman wel, "Brandweerman Sam" niet. Niveau 1 = vanaf 3 jaar, niveau 2 = vanaf 5 jaar.
// De foto van een woord staat in public/fotos/<woord zonder leestekens>.webp; makers en licentie in public/fotos.html.
export const PICTURE_GROUPS = [
  { key: 'dieren', label: 'Dieren',
    1: 'Hond|Poes|Koe|Varken|Kip|Paard|Schaap|Eend|Konijn|Muis|Vis|Olifant|Leeuw|Aap|Giraf|Beer|Kikker|Schildpad|Slang|Krokodil|Vlinder|Bij|Lieveheersbeestje|Slak|Pinguïn|Dinosaurus|Spin|Tijger|Zebra|Vogel',
    2: 'Uil|Egel|Walvis|Dolfijn|Haai|Octopus|Krab|Eekhoorn|Vos|Panda|Kameel|Kangoeroe|Neushoorn|Nijlpaard|Flamingo|Pauw|Papegaai|Zwaan|Mier|Haan|Geit|Vleermuis|Ezel|Zeehond|IJsbeer|Koala|Kwal|Zeester|Rups|Struisvogel|Hert|Alpaca|Libelle|Hamster|Kitten|Kalfje|Zeeschildpad|Luiaard|Stokstaartje|Bever|Ooievaar|Kameleon|Pelikaan|Meeuw|Wolf' },
  { key: 'eten', label: 'Eten & drinken',
    1: 'Appel|Banaan|Aardbeien|Druiven|IJsje|Taart|Koekje|Ei|Brood|Kaas|Melk|Pizza|Patat|Wortels|Donut|Lolly|Peer|Sinaasappels|Tomaat|Pannenkoeken|Watermeloen|Snoepjes',
    2: "Citroen|Ananas|Kersen|Maïs|Paddenstoel|Hamburger|Spaghetti|Popcorn|Chocola|Komkommer|Broccoli|Aardappels|Koffie|Pompoen|Paprika|Cupcakes|Wafel|Hotdog|Sushi|Kiwi|Ui|Soep|Radijsjes|Worst|Bloemkool|Sla|Pinda's|Frambozen|Blauwe bessen|Croissant|Bruidstaart" },
  { key: 'voertuigen', label: 'Rijden & vliegen',
    1: 'Auto|Bus|Trein|Fiets|Vliegtuig|Boot|Brandweerauto|Politieauto|Ziekenauto|Vrachtwagen|Tractor|Helikopter|Raket|Motor|Graafmachine|Vuilniswagen',
    2: 'Racewagen|Taxi|Step|Stoplicht|Skateboard|Luchtballon|Kano|Scooter|Stoomtrein|Tram|Kinderwagen|Stopbord|Anker|Caravan|Sneeuwschuiver|Zebrapad|Rolstoel' },
  { key: 'lichaam', label: 'Je lijf',
    1: 'Neus|Oor|Hand|Voet|Mond|Oog',
    2: '' },
  { key: 'familie', label: 'Familie',
    1: 'Opa|Oma|Mama|Papa|Babyvoetjes',
    2: '' },
  { key: 'huis', label: 'In huis',
    1: 'Huis|Bed|Stoel|Sleutels|Wc|Bad|Lepel|Deur|Lamp|Telefoon|Boek|Klok|Televisie|Tafel|Kussen|Beker',
    2: 'Wekker|Tandenborstel|Schaar|Bezem|Bank|Kaars|Vork|Emmer|Wc-papier|Fototoestel|Computer|Spiegel|Trap|Koelkast|Wasmachine|Stofzuiger|Theepot|Pan|Raam|Douche|Handdoek|Broodrooster|Toetsenbord|Koffers|Brievenbus|Winkelwagentje' },
  { key: 'kleren', label: 'Kleren',
    1: 'Broek|Schoen|Sok|Pet|Jas|T-shirt|Bril|Jurk|Paraplu',
    2: 'Laars|Sjaal|Handschoenen|Hoed|Kroon|Ring|Rugzak|Zonnebril|Slippers|Ketting|Muts|Fietshelm|Horloge|Hoge hakken|Stropdas' },
  { key: 'buiten', label: 'Buiten',
    1: 'Zon|Maan|Regen|Regenboog|Boom|Bloem|Sneeuwpop|Vuur|Wolken|Kerstboom|Glijbaan|Schommel',
    2: 'Sneeuwvlok|Bliksem|Cactus|Palmboom|Golven|Vulkaan|Tent|Wereldbol|Kasteel|Strand|Reuzenrad|Zweefmolen|Draaimolen|Molen|Windmolens|Berg|Waterval|Brug|Speeltuin|Veer|Vuurtoren|Zonnebloem|Roos|Blad|Dennenappel|Vogelnest|Fontein|IJspegels|Achtbaan|Schelp|Kerktoren|Eikels|Paardenbloem|Klavertje|Tulpen|Hooibaal|Zwembad' },
  { key: 'speelgoed', label: 'Spelen & feest',
    1: 'Bal|Ballonnen|Knuffelbeer|Cadeau|Vuurwerk|Trommel|Robot|Gitaar|Pop|Speelgoedauto|Zeepbel|Lego',
    2: 'Vlieger|Puzzelstukjes|Dobbelsteen|Trompet|Piano|Viool|Schaatsen|Slee|Prijsbeker|Verf|Kleurkrijt|Kleurpotloden|Trampoline|Speelkaarten|Accordeon|Bowlen|Schaakbord|Microfoon|Saxofoon|Basketbal|Tennisbal|Medaille|Poppenhuis' },
  { key: 'mensen', label: 'Mensen & figuren',
    1: 'Kerstman|Politieagent|Brandweerman|Dokter',
    2: 'Kok|Astronaut|Bouwvakker|Duiker|Ridder|Bruid|Kapper|Cowboy|Draak|Skelet' },
  { key: 'doen', label: 'Doen',
    1: 'Slapen',
    2: 'Rennen|Dansen|Paardrijden|Skiën|Vissen|Surfen|Klimmen' },
  { key: 'klussen', label: 'Bouwen',
    1: 'Hamer|Hijskraan',
    2: 'Zaag|Kettingzaag|Bakstenen|Ladder|Schroevendraaier|Boormachine|Kruiwagen|Schep|Gieter' }
];

const COLORS = [
  ['Rood', '#e5202b', 1], ['Blauw', '#1f6fe5', 1], ['Geel', '#ffd91a', 1], ['Groen', '#22a745', 1],
  ['Oranje', '#ff8a1c', 1], ['Roze', '#ff7ab8', 1], ['Zwart', '#0b0b0f', 1], ['Wit', '#ffffff', 1],
  ['Paars', '#8a3fd1', 2], ['Bruin', '#7a4a24', 2]
];
const SHAPES = [['Rondje', 'rond', 1], ['Vierkant', 'vierkant', 1], ['Driehoek', 'driehoek', 1], ['Hart', 'hart', 1], ['Ster', 'ster', 1]];

const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
const item = (group, label, l, t, extra = {}) => ({ id: 'plaatje:' + slug(t), t, c: 'pl_' + group, cl: label, l, ...extra });

export const photoUrl = name => `fotos/${slug(name)}.webp`;

export const PICTURES = [
  ...PICTURE_GROUPS.flatMap(g => [1, 2].flatMap(l => g[l].split('|').filter(Boolean).map(t => item(g.key, g.label, l, t)))),
  ...COLORS.map(([t, v, l]) => item('kleuren', 'Kleuren', l, t, { k: 'kleur', val: v })),
  ...SHAPES.map(([t, v, l]) => item('vormen', 'Vormen', l, t, { k: 'vorm', val: v })),
  ...Array.from({ length: 10 }, (_, i) => item('getallen', 'Getallen', i < 5 ? 1 : 2, String(i + 1), { k: 'getal', val: i + 1 }))
];

// Foto bij een begrip: altijd voor de kinderplaatjes, en ook voor een makkelijk begrip (met emoji) waar we een foto van hebben.
// Kleuren, vormen en getallen worden getekend.
const PHOTOS = new Set(PICTURES.filter(p => !p.k).map(p => slug(p.t)));
export function photoOf(c) {
  if (!c || c.k) return '';
  if (String(c.id || '').startsWith('plaatje:')) return photoUrl(c.t);
  if (!c.e) return '';
  return c.e === '🏆' ? photoUrl('Prijsbeker') : PHOTOS.has(slug(c.t)) ? photoUrl(c.t) : '';
}

// Dingen die kinderen goed herkennen: van elke kaart komt er één uit deze groepen
export const BASICS = ['pl_kleuren', 'pl_getallen', 'pl_familie', 'pl_vormen'];

// Interesse → passende plaatjes (hele groep met pl_, of losse woorden)
export const INTEREST_PICTURES = {
  dieren: ['pl_dieren'], autootjes: ['pl_voertuigen', 'Speelgoedauto'], familie: ['pl_familie'], speelgoed: ['pl_speelgoed'], rekenen: ['pl_getallen'],
  tekenen: ['pl_kleuren', 'pl_vormen', 'Kleurpotloden', 'Kleurkrijt', 'Verf'],
  bouwen: ['pl_klussen', 'Huis', 'Bouwvakker', 'Tractor', 'Vrachtwagen', 'Graafmachine', 'Lego'],
  schildpadden: ['Schildpad', 'Zeeschildpad', 'Krokodil', 'Kikker', 'Vis', 'Slak', 'Krab', 'Dolfijn', 'Slang'],
  zwemmen: ['Zwembad', 'Vis', 'Dolfijn', 'Haai', 'Walvis', 'Eend', 'Boot', 'Golven', 'Strand', 'Bad', 'Duiker'],
  dikkiedik: ['Poes', 'Kitten', 'Muis', 'Vis', 'Melk', 'Bal', 'Slapen', 'Eend'],
  frozen: ['Sneeuwpop', 'Sneeuwvlok', 'IJspegels', 'Kasteel', 'Kroon', 'Jurk', 'Schaatsen', 'Slee'],
  stitch: ['Palmboom', 'Strand', 'Golven', 'Gitaar', 'Bloem', 'Surfen', 'Raket'],
  sprookjes: ['Kasteel', 'Draak', 'Kikker', 'Kroon', 'Ridder', 'Wolf', 'Jurk', 'Roos'],
  kindertv: ['Brandweerauto', 'Brandweerman', 'Politieauto', 'Politieagent', 'Hond', 'Varken', 'Trein', 'Schaap'],
  voetbal: ['Bal', 'Prijsbeker', 'Medaille'], muziek: ['Trommel', 'Gitaar', 'Trompet', 'Piano', 'Viool', 'Saxofoon', 'Accordeon']
};
