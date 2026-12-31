// Plaatjes voor kinderen die nog niet lezen (jonger dan 8). Regel: het plaatje IS het woord.
// Dus een brandweerman wel, "Brandweerman Sam" niet. Niveau 1 = vanaf 3 jaar, niveau 2 = vanaf 5 jaar.
export const PICTURE_GROUPS = [
  { key: 'dieren', label: 'Dieren',
    1: 'Hond 🐶|Poes 🐱|Koe 🐮|Varken 🐷|Kip 🐔|Paard 🐴|Schaap 🐑|Eend 🦆|Konijn 🐰|Muis 🐭|Vis 🐟|Olifant 🐘|Leeuw 🦁|Aap 🐵|Giraf 🦒|Beer 🐻|Kikker 🐸|Schildpad 🐢|Slang 🐍|Krokodil 🐊|Vlinder 🦋|Bij 🐝|Lieveheersbeestje 🐞|Slak 🐌|Pinguïn 🐧|Dinosaurus 🦖|Kuiken 🐥|Spin 🕷️|Tijger 🐯',
    2: 'Zebra 🦓|Uil 🦉|Egel 🦔|Walvis 🐳|Dolfijn 🐬|Haai 🦈|Octopus 🐙|Krab 🦀|Eekhoorn 🐿️|Vos 🦊|Panda 🐼|Kameel 🐪|Kangoeroe 🦘|Neushoorn 🦏|Nijlpaard 🦛|Flamingo 🦩|Pauw 🦚|Papegaai 🦜|Zwaan 🦢|Eenhoorn 🦄|Draak 🐉|Mier 🐜|Haan 🐓|Geit 🐐|Vleermuis 🦇' },
  { key: 'eten', label: 'Eten & drinken',
    1: 'Appel 🍎|Banaan 🍌|Aardbei 🍓|Druiven 🍇|IJsje 🍦|Taart 🎂|Koekje 🍪|Ei 🥚|Brood 🍞|Kaas 🧀|Melk 🥛|Pizza 🍕|Patat 🍟|Wortel 🥕|Donut 🍩|Lolly 🍭|Peer 🍐|Sinaasappel 🍊|Tomaat 🍅|Pannenkoek 🥞|Watermeloen 🍉|Snoepje 🍬',
    2: 'Citroen 🍋|Ananas 🍍|Kersen 🍒|Maïs 🌽|Paddenstoel 🍄|Hamburger 🍔|Spaghetti 🍝|Popcorn 🍿|Chocola 🍫|Komkommer 🥒|Broccoli 🥦|Aardappel 🥔|Koffie ☕|Honing 🍯' },
  { key: 'voertuigen', label: 'Rijden & vliegen',
    1: 'Auto 🚗|Bus 🚌|Trein 🚂|Fiets 🚲|Vliegtuig ✈️|Boot ⛵|Brandweerauto 🚒|Politieauto 🚓|Ziekenauto 🚑|Vrachtwagen 🚚|Tractor 🚜|Helikopter 🚁|Raket 🚀|Motor 🏍️',
    2: 'Racewagen 🏎️|Taxi 🚕|Step 🛴|Stoplicht 🚦|Skateboard 🛹|Anker ⚓' },
  { key: 'familie', label: 'Familie',
    1: 'Baby 👶|Opa 👴|Oma 👵|Mama 👩|Papa 👨|Jongen 👦|Meisje 👧',
    2: '' },
  { key: 'lichaam', label: 'Je lijf',
    1: 'Neus 👃|Oor 👂|Hand ✋|Voet 🦶|Mond 👄|Ogen 👀|Tand 🦷',
    2: 'Tong 👅|Been 🦵|Spierballen 💪|Bot 🦴|Duim 👍' },
  { key: 'huis', label: 'In huis',
    1: 'Huis 🏠|Bed 🛏️|Stoel 🪑|Sleutel 🔑|Wc 🚽|Bad 🛁|Lepel 🥄|Deur 🚪|Lamp 💡|Telefoon 📱|Boek 📖|Wekker ⏰|Televisie 📺',
    2: 'Douche 🚿|Tandenborstel 🪥|Zeep 🧼|Schaar ✂️|Bezem 🧹|Bank 🛋️|Kaars 🕯️|Mes en vork 🍴|Emmer 🪣|Wc-papier 🧻|Fototoestel 📷|Computer 💻|Potlood ✏️' },
  { key: 'kleren', label: 'Kleren',
    1: 'Broek 👖|Schoen 👟|Sokken 🧦|Pet 🧢|Jas 🧥|T-shirt 👕|Bril 👓|Jurk 👗|Paraplu ☂️',
    2: 'Laars 👢|Sjaal 🧣|Handschoenen 🧤|Hoed 🎩|Kroon 👑|Ring 💍|Rugzak 🎒|Zonnebril 🕶️' },
  { key: 'buiten', label: 'Buiten',
    1: 'Zon ☀️|Maan 🌙|Regen 🌧️|Regenboog 🌈|Boom 🌳|Bloem 🌷|Sneeuwpop ⛄|Vuur 🔥|Wolk ☁️|Kerstboom 🎄',
    2: 'Sneeuwvlok ❄️|Bliksem ⚡|Cactus 🌵|Palmboom 🌴|Golven 🌊|Vulkaan 🌋|Tent ⛺|Wereldbol 🌍|Kasteel 🏰|Strand 🏖️|Reuzenrad 🎡|Draaimolen 🎠' },
  { key: 'speelgoed', label: 'Spelen & feest',
    1: 'Bal ⚽|Ballon 🎈|Knuffelbeer 🧸|Cadeau 🎁|Vuurwerk 🎆|Trommel 🥁|Robot 🤖|Gitaar 🎸',
    2: 'Vlieger 🪁|Puzzelstukje 🧩|Dobbelsteen 🎲|Trompet 🎺|Piano 🎹|Viool 🎻|Schaats ⛸️|Slee 🛷|Beker 🏆|Verf 🎨|Kleurkrijtje 🖍️' },
  { key: 'mensen', label: 'Mensen & figuren',
    1: 'Kerstman 🎅|Clown 🤡|Politieagent 👮|Brandweerman 👨‍🚒|Dokter 👨‍⚕️|Prinses 👸|Spook 👻',
    2: 'Kok 👨‍🍳|Boer 👨‍🌾|Astronaut 👨‍🚀|Zeemeermin 🧜‍♀️|Tovenaar 🧙‍♂️|Bouwvakker 👷' },
  { key: 'doen', label: 'Voelen & doen',
    1: 'Blij 😀|Verdrietig 😢|Boos 😠|Slapen 😴',
    2: 'Bang 😱|Verliefd 😍|Ziek 🤒|Kusje 😘|Zwemmen 🏊|Dansen 💃|Rennen 🏃|Klappen 👏' },
  { key: 'klussen', label: 'Bouwen',
    1: 'Hamer 🔨|Hijskraan 🏗️',
    2: 'Zaag 🪚|Bakstenen 🧱|Ladder 🪜|Schroevendraaier 🪛' }
];

const COLORS = [
  ['Rood', '#e5202b', '🔴', 1], ['Blauw', '#1f6fe5', '🔵', 1], ['Geel', '#ffd91a', '🟡', 1], ['Groen', '#22a745', '🟢', 1],
  ['Oranje', '#ff8a1c', '🟠', 1], ['Roze', '#ff7ab8', '🎀', 1], ['Zwart', '#0b0b0f', '⚫', 1], ['Wit', '#ffffff', '⚪', 1],
  ['Paars', '#8a3fd1', '🟣', 2], ['Bruin', '#7a4a24', '🟤', 2]
];
const SHAPES = [['Rondje', 'rond', '⭕', 1], ['Vierkant', 'vierkant', '🟦', 1], ['Driehoek', 'driehoek', '🔺', 1], ['Hart', 'hart', '❤️', 1], ['Ster', 'ster', '⭐', 1]];
const DIGITS = ['', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
const item = (group, label, l, t, e, extra = {}) => ({ id: 'plaatje:' + slug(t), t, e, c: 'pl_' + group, cl: label, l, ...extra });

export const PICTURES = [
  ...PICTURE_GROUPS.flatMap(g => [1, 2].flatMap(l => (g[l] || '').split('|').filter(Boolean).map(raw => {
    const i = raw.lastIndexOf(' ');
    return item(g.key, g.label, l, raw.slice(0, i), raw.slice(i + 1));
  }))),
  ...COLORS.map(([t, v, e, l]) => item('kleuren', 'Kleuren', l, t, e, { k: 'kleur', val: v })),
  ...SHAPES.map(([t, v, e, l]) => item('vormen', 'Vormen', l, t, e, { k: 'vorm', val: v })),
  ...Array.from({ length: 10 }, (_, i) => item('getallen', 'Getallen', i < 5 ? 1 : 2, String(i + 1), DIGITS[i + 1], { k: 'getal', val: i + 1 }))
];

// Dingen die kinderen goed herkennen: van elke kaart komt er één uit deze groepen
export const BASICS = ['pl_kleuren', 'pl_getallen', 'pl_familie', 'pl_vormen'];

// Interesse → passende plaatjes (hele groep met pl_, of losse woorden)
export const INTEREST_PICTURES = {
  dieren: ['pl_dieren'], autootjes: ['pl_voertuigen'], familie: ['pl_familie'], speelgoed: ['pl_speelgoed'], rekenen: ['pl_getallen'],
  tekenen: ['pl_kleuren', 'pl_vormen', 'Potlood', 'Kleurkrijtje', 'Verf'],
  bouwen: ['pl_klussen', 'Huis', 'Bouwvakker', 'Tractor', 'Vrachtwagen'],
  schildpadden: ['Schildpad', 'Krokodil', 'Kikker', 'Vis', 'Slak', 'Krab', 'Dolfijn', 'Slang'],
  zwemmen: ['Zwemmen', 'Vis', 'Dolfijn', 'Haai', 'Walvis', 'Eend', 'Boot', 'Golven', 'Strand', 'Bad'],
  dikkiedik: ['Poes', 'Muis', 'Vis', 'Melk', 'Bal', 'Slapen', 'Kuiken'],
  frozen: ['Sneeuwpop', 'Sneeuwvlok', 'Prinses', 'Kasteel', 'Kroon', 'Schaats', 'Slee'],
  stitch: ['Palmboom', 'Strand', 'Golven', 'Gitaar', 'Bloem'],
  sprookjes: ['Prinses', 'Kasteel', 'Draak', 'Eenhoorn', 'Kikker', 'Kroon', 'Tovenaar', 'Zeemeermin'],
  kindertv: ['Brandweerauto', 'Brandweerman', 'Politieauto', 'Politieagent', 'Hond', 'Varken', 'Trein', 'Schaap'],
  voetbal: ['Bal', 'Beker'], muziek: ['Trommel', 'Gitaar', 'Trompet', 'Piano', 'Viool']
};
