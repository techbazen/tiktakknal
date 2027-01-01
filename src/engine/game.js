// Spelmotor die op het hoofdscherm (TV) draait. Het hoofdscherm is de enige bron van
// waarheid: telefoons sturen opdrachten, de motor verwerkt ze en publiceert de stand.
import { makeCard, makeBonus } from './cards.js';
import { DEFAULT_SETTINGS, TEAM_PRESETS, SOLO_COLORS, defaultTimeFor, defaultTermsFor, isKid, isYouth } from '../data/defaults.js';

export const DIE_FACES = [0, 0, 1, 1, 2, 2];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function newCode(rng = Math.random) {
  let s = '';
  for (let i = 0; i < 5; i++) s += CODE_CHARS[Math.floor(rng() * CODE_CHARS.length)];
  return s;
}

export function cleanPlayer(p) {
  const age = Math.max(1, Math.min(110, Number(p.age) || 30));
  return {
    id: p.id || ('p' + Math.random().toString(36).slice(2, 8)),
    name: String(p.name || 'Speler').trim().slice(0, 20) || 'Speler',
    age,
    avatar: p.avatar || '🙂',
    interests: Array.isArray(p.interests) ? p.interests.slice(0, 30) : [],
    time: Number(p.time) || defaultTimeFor(age),
    terms: Number(p.terms) || defaultTermsFor(age),
    devs: Array.isArray(p.devs) ? p.devs : []
  };
}

export function createState({ code, players = [], settings = {} }) {
  const ps = players.map(cleanPlayer);
  return {
    v: 1, code, rev: 0, phase: 'lobby',
    settings: { ...DEFAULT_SETTINGS, ...settings },
    players: Object.fromEntries(ps.map(p => [p.id, p])),
    order: ps.map(p => p.id),
    teams: [],
    teamIdx: -1,
    turn: null,
    used: [],
    recentCats: [],
    log: [],
    paused: null,
    winner: null,
    cmdSeen: []
  };
}

export class Game {
  constructor(state, { categories, rng = Math.random } = {}) {
    this.s = state;
    this.categories = categories;
    this.rng = rng;
    this.events = [];
    this.online = new Set();
  }

  emit(type, data = {}) { this.events.push({ type, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }
  changed() { this.s.rev++; }

  get players() { return this.s.order.map(id => this.s.players[id]).filter(Boolean); }
  player(id) { return this.s.players[id]; }
  team(id) { return this.s.teams.find(t => t.id === id); }
  teamOf(pid) { return this.s.teams.find(t => t.members.includes(pid)); }
  // Ieder voor zich: elk team bestaat uit één speler. Tijdens een potje ligt dat vast.
  get solo() {
    if (['play', 'end'].includes(this.s.phase)) return !!this.s.solo;
    const ts = this.s.teams.filter(t => t.members.length);
    return ts.length > 1 && ts.every(t => t.members.length === 1);
  }
  get target() { return this.solo ? this.s.settings.targetSolo : this.s.settings.target; }
  // Wie mogen er raden in deze beurt?
  guessers(t = this.s.turn) {
    if (!t) return [];
    const ids = t.helper ? [t.solo] : t.solo ? this.s.order.filter(id => id !== t.solo) : (this.team(t.team)?.members || []).filter(id => id !== t.describer);
    return ids.map(id => this.player(id)).filter(Boolean);
  }
  isOnline(pid) { const p = this.player(pid); return !!p && p.devs.some(d => this.online.has(d)); }

  // ───────── Spelers ─────────
  addPlayer(data, dev) {
    const p = cleanPlayer(data);
    if (this.s.players[p.id]) p.id = p.id + Math.random().toString(36).slice(2, 4);
    if (dev && !p.devs.includes(dev)) p.devs.push(dev);
    this.s.players[p.id] = p;
    this.s.order.push(p.id);
    // Tijdens het spel: in het kleinste team erbij, maar niet bij iemand die alleen speelt
    if (this.s.teams.length) {
      const t = this.solo ? null : this.s.teams.filter(t => !t.solo).sort((a, b) => a.members.length - b.members.length)[0];
      if (t) t.members.push(p.id); else this.s.teams.push(this.soloTeam(p));
    }
    this.emit('joined', { pid: p.id, name: p.name, isNew: true });
    this.changed();
    return p;
  }

  updatePlayer(id, patch) {
    const p = this.player(id);
    if (!p) return;
    const merged = cleanPlayer({ ...p, ...patch, id, devs: p.devs });
    // tijd en aantal begrippen volgen de leeftijd als die verandert en niet expliciet is gezet
    if (patch.age !== undefined && patch.time === undefined) merged.time = defaultTimeFor(merged.age);
    if (patch.age !== undefined && patch.terms === undefined) merged.terms = defaultTermsFor(merged.age);
    this.s.players[id] = merged;
    const own = this.s.teams.find(t => t.solo && t.members[0] === id);
    if (own) Object.assign(own, { name: merged.name, emoji: merged.avatar });
    this.changed();
  }

  // Hele spelerslijst vervangen (ander gezin). Bestaande spelers houden hun toestel en
  // aanpassingen, tenzij fresh: dan worden ze teruggezet naar de standaard.
  setPlayers(list, { fresh = false } = {}) {
    const old = this.s.players;
    const ps = list.map(d => old[d.id] && !fresh ? old[d.id] : cleanPlayer({ ...d, devs: old[d.id]?.devs || [] }));
    this.s.players = Object.fromEntries(ps.map(p => [p.id, p]));
    this.s.order = ps.map(p => p.id);
    if (this.s.teams.length) {
      if (this.s.phase === 'play' || this.s.phase === 'end') this.rematch();
      const ph = this.s.phase;
      this.reshuffle();
      this.s.phase = ph; // in de lobby blijven als iemand daar van gezelschap wisselt
    }
    this.changed();
  }

  removePlayer(id) {
    if (!this.s.players[id]) return;
    delete this.s.players[id];
    this.s.order = this.s.order.filter(x => x !== id);
    for (const t of this.s.teams) t.members = t.members.filter(x => x !== id);
    if (this.s.phase !== 'end') this.s.teams = this.s.teams.filter(t => !t.solo || t.members.length);
    const t = this.s.turn;
    if (t && this.s.phase === 'play' && (t.describer === id || t.solo === id)) this.skip(true);
    this.changed();
  }

  claim(dev, pid) {
    const p = this.player(pid);
    if (!p || !dev) return;
    if (!p.devs.includes(dev)) {
      p.devs.push(dev);
      if (p.devs.length > 4) p.devs.shift();
      this.emit('joined', { pid, name: p.name });
      this.changed();
    }
  }

  unclaim(dev, pid) {
    const p = this.player(pid);
    if (!p) return;
    const before = p.devs.length;
    p.devs = p.devs.filter(d => d !== dev);
    if (p.devs.length !== before) this.changed();
  }

  setOnline(dev, on) {
    const had = this.online.has(dev);
    if (on) this.online.add(dev); else this.online.delete(dev);
    if (had !== on) this.changed();
  }

  // ───────── Teams ─────────
  // Een team van één: heet naar de speler zelf
  soloTeam(p) {
    const taken = new Set(this.s.teams.map(t => t.color));
    const color = SOLO_COLORS.find(c => !taken.has(c)) || SOLO_COLORS[this.s.teams.length % SOLO_COLORS.length];
    return { id: 's_' + p.id, name: p.name, emoji: p.avatar, color, members: [p.id], score: 0, next: 0, solo: true };
  }

  // count: aantal teams, of 'solo' voor ieder voor zich. alone: spelers die alleen spelen tegen de teams.
  autoTeams(count = 2, alone = []) {
    if (count === 'solo') alone = this.s.order;
    const on = new Set(alone);
    const ps = this.players.filter(p => !on.has(p.id));
    count = on.size ? Math.min(ps.length, Math.max(1, Number(count) || 1), 4) : Math.max(2, Math.min(4, Number(count) || 2));
    const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
    const young = p => p.age < 13;
    const kids = shuffle(ps.filter(p => isKid(p.age))).sort((a, b) => a.age - b.age);
    const youth = shuffle(ps.filter(p => isYouth(p.age))).sort((a, b) => a.age - b.age);
    const seniors = shuffle(ps.filter(p => !young(p) && p.age >= 60));
    const adults = shuffle(ps.filter(p => !young(p) && p.age < 60));
    const teams = TEAM_PRESETS.slice(0, count).map((t, i) => ({ id: 't' + (i + 1), ...t, members: [], score: 0, next: 0 }));
    const weight = t => t.members.reduce((a, id) => { const g = this.player(id).age; return a + (isKid(g) ? 0.5 : isYouth(g) ? 0.75 : 1); }, 0);
    const groupCount = (t, pred) => t.members.filter(id => pred(this.player(id))).length;
    for (const [group, pred] of [[kids, p => isKid(p.age)], [youth, young], [seniors, p => !young(p) && p.age >= 60], [adults, () => true]]) {
      for (const p of group) {
        const best = [...teams].sort((a, b) =>
          (a.members.length - b.members.length) || (groupCount(a, pred) - groupCount(b, pred)) || (weight(a) - weight(b)) || (this.rng() - 0.5))[0];
        best.members.push(p.id);
      }
    }
    // Volgorde binnen een team: volwassene begint, kinderen niet direct na elkaar
    for (const t of teams) {
      const ad = t.members.filter(id => !young(this.player(id)));
      const kd = t.members.filter(id => young(this.player(id)));
      const out = [];
      while (ad.length || kd.length) { if (ad.length) out.push(ad.shift()); if (kd.length) out.push(kd.shift()); }
      t.members = out;
    }
    this.s.teams = teams;
    for (const p of shuffle(this.players.filter(p => on.has(p.id)))) this.s.teams.push(this.soloTeam(p));
    if (this.s.phase === 'lobby') this.s.phase = 'teams';
    this.changed();
  }

  // Opnieuw verdelen: wie alleen speelt, blijft alleen
  reshuffle() {
    const alone = this.s.teams.filter(t => t.solo).flatMap(t => t.members).filter(id => this.player(id));
    const n = this.s.teams.filter(t => !t.solo).length;
    this.autoTeams(n || !alone.length ? n : 'solo', alone);
  }

  // Speler alleen laten spelen, of juist weer bij een team zetten
  toggleSolo(pid) {
    const p = this.player(pid), from = this.teamOf(pid);
    if (!p) return;
    if (from?.solo) { this.cyclePlayer(pid); return; }
    if (from) { from.members = from.members.filter(x => x !== pid); if (!from.members.length) this.s.teams = this.s.teams.filter(t => t !== from); }
    this.s.teams.push(this.soloTeam(p));
    this.changed();
  }

  movePlayer(pid, toIdx) {
    const from = this.teamOf(pid);
    const to = this.s.teams[toIdx];
    if (!to || from === to) return;
    if (from) from.members = from.members.filter(x => x !== pid);
    to.members.push(pid);
    this.changed();
  }

  // Naar het volgende gewone team; wie alleen speelde gaat naar het kleinste team
  cyclePlayer(pid) {
    const from = this.teamOf(pid);
    const normal = this.s.teams.filter(t => !t.solo);
    if (!normal.length) return;
    const to = from && !from.solo ? normal[(normal.indexOf(from) + 1) % normal.length] : [...normal].sort((a, b) => a.members.length - b.members.length)[0];
    this.movePlayer(pid, this.s.teams.indexOf(to));
    this.s.teams = this.s.teams.filter(t => !t.solo || t.members.length);
  }

  teamProblems() {
    const issues = [];
    if (this.s.teams.length < 2) issues.push('Er zijn minstens 2 teams of spelers nodig.');
    for (const t of this.s.teams) {
      if (!t.members.length) issues.push(`${t.name} heeft nog geen spelers.`);
      else if (t.members.length === 1) { if (this.s.teams.length > 1 && !this.helpersFor(t).length) issues.push(`Voor ${this.player(t.members[0]).name} is er niemand in een ander team die kan voorlezen (8 jaar of ouder).`); }
      else if (t.members.every(id => isKid(this.player(id).age))) issues.push(`${t.name} heeft een volwassene nodig.`);
    }
    return issues;
  }

  // Wie kunnen er uitleggen aan iemand die alleen speelt?
  helpersFor(team) { return this.players.filter(p => !isKid(p.age) && !team.members.includes(p.id)); }

  // Om de beurt helpen: wie het minst heeft geholpen gaat voor, het liefst iemand met een telefoon
  pickHelper(team) {
    const n = this.s.helped ||= {};
    const c = this.helpersFor(team).map(p => ({ p, k: (p.devs.length ? 0 : 1000) + (n[p.id] || 0) + this.rng() * 0.5 })).sort((a, b) => a.k - b.k)[0];
    if (c) n[c.p.id] = (n[c.p.id] || 0) + 1;
    return c?.p || null;
  }

  startGame() {
    if (this.teamProblems().length) return false;
    this.s.solo = this.solo;
    this.s.helped = {};
    for (const t of this.s.teams) { t.score = 0; t.next = 0; }
    this.s.phase = 'play';
    this.s.teamIdx = -1;
    this.s.turn = null;
    this.s.log = [];
    this.s.winner = null;
    this.s.paused = null;
    this.emit('gameStart');
    this.nextTurn();
    return true;
  }

  // ───────── Beurten ─────────
  nextTurn() {
    const teams = this.s.teams.filter(t => t.members.length);
    if (!teams.length) return;
    let idx = this.s.teamIdx;
    for (let i = 0; i < this.s.teams.length; i++) {
      idx = (idx + 1) % this.s.teams.length;
      if (this.s.teams[idx].members.length) break;
    }
    this.s.teamIdx = idx;
    const team = this.s.teams[idx];
    const describerId = team.members[team.next % team.members.length];
    team.next++;
    const own = this.player(describerId);
    // Alleen in een team: iemand van een ander team legt uit en jij raadt. Een kind dat nog niet leest
    // vertelt zelf over de plaatjes, en dan mag iedereen raden.
    const alone = team.members.length === 1;
    const helper = alone && !isKid(own.age) ? this.pickHelper(team) : null;
    const d = helper || own;
    const solo = alone ? own.id : null;
    const guessers = this.guessers({ team: team.id, describer: d.id, solo, helper: helper?.id });
    const used = new Set(this.s.used);
    const card = makeCard({
      describer: helper ? { ...d, terms: own.terms } : d, guessers, allPlayers: this.players, categories: this.categories, used,
      difficulty: this.s.settings.difficulty, rng: this.rng, recentCats: this.s.recentCats
    });
    this.s.used.push(...card.map(t => t.id));
    this.s.recentCats = [...this.s.recentCats, ...card.map(t => t.c)].slice(-12);
    const die = this.s.settings.die ? DIE_FACES[Math.floor(this.rng() * DIE_FACES.length)] : 0;
    const dieApplies = this.s.settings.die && !(this.s.settings.kidsNoDie && isKid(own.age));
    this.s.turn = {
      n: (this.s.turn?.n || 0) + 1,
      team: team.id, describer: d.id, solo, helper: helper?.id || null,
      die, dieApplies,
      state: 'ready',
      card, ok: card.map(() => false),
      time: Math.max(d.time || defaultTimeFor(d.age), helper ? own.time || 0 : 0),
      startAt: 0, endAt: 0, go: false, warned: false,
      points: 0, bonus: null, bonusPts: 0, helpPts: 0, nextAt: 0
    };
    this.emit('turn', { team: team.id, describer: d.id, name: d.name, die, dieApplies, kid: isKid(d.age), solo, soloName: solo ? own.name : '', helper: !!helper });
    this.changed();
  }

  startTurn(now) {
    const t = this.s.turn;
    if (!t || t.state !== 'ready' || this.s.paused) return;
    t.state = 'playing';
    t.startAt = now + 3500;
    t.endAt = t.startAt + t.time * 1000;
    t.go = false; t.warned = false;
    this.emit('countdown');
    this.changed();
  }

  mark(i, ok) {
    const t = this.s.turn;
    if (!t || !['playing', 'review'].includes(t.state) || i < 0 || i >= t.ok.length) return;
    if (t.ok[i] === !!ok) return;
    t.ok[i] = !!ok;
    if (t.state === 'playing') {
      if (ok) this.emit('correct', { count: t.ok.filter(Boolean).length });
      if (t.ok.every(Boolean)) { t.state = 'review'; t.endedEarly = true; this.emit('allDone'); }
    }
    this.changed();
  }

  finishEarly() {
    const t = this.s.turn;
    if (!t || t.state !== 'playing') return;
    t.state = 'review'; t.endedEarly = true;
    this.emit('timeUp', { early: true });
    this.changed();
  }

  confirm(now) {
    const t = this.s.turn;
    if (!t || t.state !== 'review') return;
    const okCount = t.ok.filter(Boolean).length;
    t.points = Math.max(0, okCount - (t.dieApplies ? t.die : 0));
    t.okCount = okCount;
    const d = this.player(t.describer);
    if (this.s.settings.kidBonus && d && isKid(d.age)) {
      t.state = 'bonus';
      t.bonus = { ...makeBonus(d, this.rng), tries: 0, solved: false, picked: [] };
      this.emit('bonus', { describer: t.describer, name: d.name, kind: t.bonus.kind });
      this.changed();
      return;
    }
    this.finalize(now);
  }

  answerBonus(value, now) {
    const t = this.s.turn;
    if (!t || t.state !== 'bonus' || !t.bonus || t.bonus.solved) return;
    value = Number(value);
    if (t.bonus.picked.includes(value)) return;
    t.bonus.picked.push(value);
    if (value === t.bonus.answer) {
      t.bonus.solved = true; t.bonusPts = 1;
      this.emit('bonusRight');
      this.finalize(now, 1800);
    } else {
      t.bonus.tries++;
      this.emit('bonusWrong');
      if (t.bonus.tries >= 2) { t.bonus.solved = true; this.finalize(now, 2500); } else this.changed();
    }
  }

  skipBonus(now) {
    const t = this.s.turn;
    if (t && t.state === 'bonus') { t.bonus.solved = true; this.finalize(now); }
  }

  finalize(now, delay = 0) {
    const t = this.s.turn;
    const team = this.team(t.team);
    const total = t.points + (t.bonusPts || 0);
    team.score += total;
    // Wie goed uitlegt aan iemand die alleen speelt, krijgt zelf ook een punt: zo heeft niemand belang bij slecht uitleggen
    const ok = t.okCount ?? t.ok.filter(Boolean).length;
    const helpTeam = t.helper && ok * 2 >= t.card.length ? this.teamOf(t.helper) : null;
    if (helpTeam) { helpTeam.score += 1; t.helpPts = 1; }
    this.s.log.unshift({ n: t.n, team: t.team, describer: t.describer, points: t.points, bonus: t.bonusPts || 0, ok, of: t.card.length, die: t.dieApplies ? t.die : 0 });
    this.s.log = this.s.log.slice(0, 40);
    t.state = 'scored';
    t.total = total;
    this.emit('scored', { team: t.team, points: total, all: t.ok.every(Boolean), score: team.score, help: !!helpTeam });
    // Meestal het team dat aan de beurt is; door een helperpunt kan ook de helper de finish halen
    const won = [team, helpTeam].filter(x => x && x.score >= this.target).sort((a, b) => b.score - a.score)[0];
    if (won) {
      this.s.phase = 'end';
      this.s.winner = won.id;
      this.emit('win', { team: won.id, name: won.name, solo: won.solo ? won.members[0] : null });
    } else {
      t.nextAt = now + delay + (this.s.settings.autoNext || 6) * 1000;
    }
    this.changed();
  }

  skip(silent = false) {
    const t = this.s.turn;
    if (!t || this.s.phase !== 'play') return;
    // Ongespeelde begrippen gaan terug in de pot
    if (t.state === 'ready') { const ids = new Set(t.card.map(c => c.id)); this.s.used = this.s.used.filter(id => !ids.has(id)); }
    if (!silent) this.emit('skipped');
    this.nextTurn();
  }

  adjustScore(teamId, delta) {
    const t = this.team(teamId);
    if (!t) return;
    t.score = Math.max(0, t.score + delta);
    this.changed();
  }

  pause(now) {
    if (this.s.paused || this.s.phase !== 'play') return;
    const t = this.s.turn;
    this.s.paused = { at: now, left: t && t.state === 'playing' ? t.endAt - now : 0, startLeft: t && t.state === 'playing' ? Math.max(0, t.startAt - now) : 0, nextLeft: t && t.state === 'scored' ? Math.max(0, t.nextAt - now) : 0 };
    this.emit('pause');
    this.changed();
  }

  resume(now) {
    const p = this.s.paused;
    if (!p) return;
    const t = this.s.turn;
    if (t && t.state === 'playing') { t.startAt = now + p.startLeft; t.endAt = now + Math.max(p.left, 1000); }
    if (t && t.state === 'scored') t.nextAt = now + Math.max(p.nextLeft, 2000);
    this.s.paused = null;
    this.emit('resume');
    this.changed();
  }

  rematch() {
    for (const t of this.s.teams) { t.score = 0; t.next = 0; }
    this.s.phase = 'teams';
    this.s.turn = null; this.s.winner = null; this.s.paused = null; this.s.log = [];
    this.changed();
  }

  backToLobby() {
    this.s.phase = 'lobby';
    this.s.turn = null; this.s.winner = null; this.s.paused = null;
    this.changed();
  }

  tick(now) {
    if (this.s.paused || this.s.phase !== 'play') return;
    const t = this.s.turn;
    if (!t) return;
    if (t.state === 'playing') {
      if (!t.go && now >= t.startAt) { t.go = true; this.emit('go'); }
      if (!t.warned && t.time >= 20 && t.endAt - now <= 10000 && now >= t.startAt) { t.warned = true; this.emit('tenLeft'); }
      if (now >= t.endAt) { t.state = 'review'; this.emit('timeUp'); this.changed(); }
    } else if (t.state === 'scored' && t.nextAt && now >= t.nextAt) {
      this.nextTurn();
    }
  }

  // ───────── Opdrachten van telefoons ─────────
  canControlTurn(dev) {
    const t = this.s.turn;
    if (!t) return false;
    const d = this.player(t.describer);
    return !!d && d.devs.includes(dev);
  }

  handleCommand(cmd, now) {
    if (!cmd || !cmd.type) return;
    if (cmd.id) {
      if (this.s.cmdSeen.includes(cmd.id)) return;
      this.s.cmdSeen.push(cmd.id);
      if (this.s.cmdSeen.length > 300) this.s.cmdSeen.splice(0, 100);
    }
    const dev = cmd.dev;
    const t = this.s.turn;
    const sameTurn = t && cmd.n === t.n;
    switch (cmd.type) {
      case 'claim': this.claim(dev, cmd.pid); break;
      case 'unclaim': this.unclaim(dev, cmd.pid); break;
      case 'newPlayer': {
        const p = this.addPlayer({ name: cmd.name, age: cmd.age, avatar: cmd.avatar, interests: cmd.interests }, dev);
        this.emit('reply', { dev, re: cmd.id, pid: p.id });
        break;
      }
      case 'profile': {
        const p = this.player(cmd.pid);
        if (p && p.devs.includes(dev)) {
          const patch = {};
          if (cmd.avatar) patch.avatar = cmd.avatar;
          if (Array.isArray(cmd.interests)) patch.interests = cmd.interests;
          if (cmd.name) patch.name = cmd.name;
          this.updatePlayer(cmd.pid, patch);
        }
        break;
      }
      case 'start': if (sameTurn && this.canControlTurn(dev)) this.startTurn(now); break;
      case 'mark': if (sameTurn && this.canControlTurn(dev)) this.mark(cmd.i, cmd.ok); break;
      case 'finish': if (sameTurn && this.canControlTurn(dev)) this.finishEarly(); break;
      case 'confirm': if (sameTurn && this.canControlTurn(dev)) this.confirm(now); break;
      case 'bonus': if (sameTurn && this.canControlTurn(dev)) this.answerBonus(cmd.value, now); break;
      case 'next': if (sameTurn && t.state === 'scored' && this.canControlTurn(dev)) this.nextTurn(); break;
      default: break;
    }
  }

  // ───────── Publieke stand voor de telefoons ─────────
  publicState(now) {
    const s = this.s;
    const t = s.turn;
    return {
      v: 1, code: s.code, rev: s.rev, now, phase: s.phase,
      settings: { target: this.target, die: s.settings.die, kidBonus: s.settings.kidBonus },
      players: this.players.map(p => ({
        id: p.id, name: p.name, avatar: p.avatar, kid: isKid(p.age), interests: p.interests,
        time: p.time, terms: p.terms, devs: p.devs, online: this.isOnline(p.id)
      })),
      teams: s.teams.map(tm => ({ id: tm.id, name: tm.name, emoji: tm.emoji, color: tm.color, members: tm.members, score: tm.score, solo: !!tm.solo })),
      turn: t ? {
        n: t.n, team: t.team, describer: t.describer, solo: t.solo || null, helper: t.helper || null, guessers: this.guessers(t).map(p => p.id), helpPts: t.helpPts || 0, die: t.die, dieApplies: t.dieApplies, state: t.state,
        card: t.state === 'ready' ? [] : t.card, count: t.card.length, ok: t.ok, time: t.time,
        startAt: t.startAt, endAt: t.endAt, points: t.points, total: t.total, okCount: t.okCount,
        bonus: t.bonus ? { kind: t.bonus.kind, foto: t.bonus.foto, a: t.bonus.a, b: t.bonus.b, q: t.bonus.q, options: t.bonus.options, picked: t.bonus.picked, solved: t.bonus.solved, answer: t.bonus.solved ? t.bonus.answer : null } : null,
        bonusPts: t.bonusPts, nextAt: t.nextAt, pl: s.paused ? s.paused.left : null, psl: s.paused ? s.paused.startLeft : null, describerOnline: this.isOnline(t.describer), endedEarly: !!t.endedEarly
      } : null,
      paused: !!s.paused,
      winner: s.winner,
      log: s.log.slice(0, 8),
      cats: (this.categories || []).filter(c => c.enabled).map(c => ({ key: c.key, label: c.label, icon: c.icon, group: c.group }))
    };
  }
}
