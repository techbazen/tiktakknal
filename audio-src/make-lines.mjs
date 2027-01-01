// Maakt de lijst met alle stemclips (sleutel → tekst) voor ElevenLabs.
import { LINES, turnLine, joinLine, teamLine, winTeamLine, guessLine, winSoloLine } from '../src/ui/audio.js';
import { FAMILIES, TEAM_PRESETS, isKid } from '../src/data/defaults.js';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const all = { ...LINES };
const players = [...new Map(FAMILIES.flatMap(f => f.players).map(p => [p.id, p])).values()];
for (const p of players) { all['turn_' + p.id] = turnLine(p.name, isKid(p.age)); all['join_' + p.id] = joinLine(p.name); }
TEAM_PRESETS.forEach((t, i) => { all['team_t' + (i + 1)] = teamLine(t.name); all['win_t' + (i + 1)] = winTeamLine(t.name); });
for (const p of players) { if (!isKid(p.age)) all['guess_' + p.id] = guessLine(p.name); all['winp_' + p.id] = winSoloLine(p.name); }
// Bestaande batches (al opgenomen) blijven staan; nieuwe zinnen komen in extra batches.
const prev = existsSync('audio-src/lines.json') ? JSON.parse(readFileSync('audio-src/lines.json', 'utf8')) : { batches: [] };
const done = new Set(prev.batches.flat());
const keys = Object.keys(all).filter(k => !done.has(k));
// in batches van ~450 tekens
const batches = [...prev.batches]; let cur = [], len = 0;
for (const k of keys) { if (len + all[k].length > 450 && cur.length) { batches.push(cur); cur = []; len = 0; } cur.push(k); len += all[k].length + 2; }
if (cur.length) batches.push(cur);
writeFileSync('audio-src/lines.json', JSON.stringify({ lines: all, batches }, null, 1));
console.log(keys.length, 'clips,', Object.values(all).join('').length, 'tekens,', batches.length, 'batches');
batches.slice(prev.batches.length).forEach((b, j) => { const i = j + prev.batches.length; console.log(`--- batch ${i}\n` + b.map(k => all[k]).join('\n')); });
