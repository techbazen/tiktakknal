// Standaardinstellingen voor de oudejaarsavond. Alles is in het spel aan te passen
// (spelers toevoegen/verwijderen, interesses, thema's) en wordt op het hoofdscherm bewaard.

export const DEFAULT_PLAYERS = [
  { id: 'lara', name: 'Lara', age: 36, avatar: '📈', interests: ['technologie', 'beleggen', 'crypto', 'wiskunde'] },
  { id: 'maarten', name: 'Maarten', age: 34, avatar: '🎹', interests: ['technologie', 'voetbal', 'sport', 'natuur', 'japan', 'muziek', 'piano'] },
  { id: 'lune', name: 'Lune', age: 5, avatar: '💙', interests: ['tekenen', 'rekenen', 'speelgoed', 'stitch', 'frozen', 'dikkiedik', 'familie', 'dieren', 'sprookjes', 'kindertv'] },
  { id: 'hans', name: 'Hans', age: 69, avatar: '🏎️', interests: ['gereedschap', 'houtbewerking', 'formule1', 'voetbal', 'wiskunde', 'muziek6070'] },
  { id: 'toos', name: 'Toos', age: 69, avatar: '🌷', interests: ['tuinieren', 'boeken', 'kunst', 'keramiek', 'muziek6070', 'sterren_vroeger'] },
  { id: 'nolan', name: 'Nolan', age: 3, avatar: '🐢', interests: ['autootjes', 'schildpadden', 'zwemmen', 'bouwen', 'dikkiedik', 'familie', 'dieren', 'kindertv'] },
  { id: 'roel', name: 'Roel', age: 44, avatar: '🤖', interests: ['technologie', 'ai', 'games', 'films_series', 'computers'] }
];

export const TEAM_PRESETS = [
  { name: 'De Oliebollen', emoji: '🍩', color: '#ffb703' },
  { name: 'De Vuurpijlen', emoji: '🚀', color: '#ff4d8d' },
  { name: 'De Sterretjes', emoji: '✨', color: '#4cc9f0' },
  { name: 'De Champagneknallers', emoji: '🍾', color: '#80ed99' }
];

export const DEFAULT_SETTINGS = {
  target: 30,          // punten om te winnen
  die: true,           // dobbelsteen (0, 0, 1, 1, 2, 2 eraf)
  kidsNoDie: true,     // dobbelsteen telt niet voor kinderen (< 8 jaar)
  difficulty: 'normaal', // makkelijk | normaal | pittig
  kidBonus: true,      // rekenbonus / telspelletje na een kinderbeurt
  voice: true,         // stem van de presentator
  volume: 0.9,
  midnight: true,      // automatische aftelling naar middernacht
  autoNext: 6          // seconden tot de volgende beurt na de score
};

export const AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🦄', '🐙', '🐢', '🐧', '🦉', '🐝', '🐞', '🦋', '🐬', '🦖',
  '🎩', '👑', '🎸', '🎹', '🎨', '📚', '🌷', '⚽', '🏎️', '🚀', '🤖', '🎮', '💻', '📈', '🍩', '🍾', '✨', '🎆', '❄️', '💙',
  '👴', '👵', '👨', '👩', '👦', '👧', '🧔', '👱‍♀️', '🧑‍🍳', '🧑‍🔧', '🧑‍🎨', '🧑‍💻'];

// Standaardtijd en aantal begrippen per leeftijd. Per speler aan te passen.
export function defaultTimeFor(age) {
  if (age <= 3) return 90;
  if (age <= 6) return 60;
  if (age <= 9) return 45;
  return 30;
}
export function defaultTermsFor(age) {
  if (age <= 3) return 3;
  if (age <= 6) return 4;
  return 5;
}
export function isKid(age) { return age < 8; }
