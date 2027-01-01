// Hoofdscherm (TV): draait de spelmotor, praat met de telefoons en laat alles zien en horen.
import { Game, createState, newCode, cleanPlayer } from '../engine/game.js';
import { buildCategories } from '../engine/cards.js';
import { CATEGORIES, GROUP_LABELS } from '../data/terms.js';
import { DEFAULT_PLAYERS, DEFAULT_SETTINGS, AVATARS, FAMILIES, isKid } from '../data/defaults.js';
import { connectHost } from '../net.js';
import { $, esc, store, deviceId, toast, patch, params, teamStyle, fmtSecs, setAwake, dieFaceHTML, joinNames, uid } from './common.js';
import { Sound, turnLine, joinLine, teamLine, winTeamLine, guessLine, winSoloLine } from './audio.js';
import { Fireworks } from './fx.js';
import { smallPic, countPics } from './pics.js';
import { qrSVG } from './qr.js';

const LVL_LABELS = { 1: 'Niveau 1 · peuter (met plaatje)', 2: 'Niveau 2 · kleuter (met plaatje)', 3: 'Niveau 3 · algemeen', 4: 'Niveau 4 · kenner / pittig' };
const C = 2 * Math.PI * 45;
const TEAM_CHOICES = [[2, '2 teams'], [3, '3 teams'], [4, '4 teams'], ['solo', 'Ieder voor zich']];
const teamChoice = v => (v === 'solo' ? 'solo' : Number(v) || 2);

// Vooraf ingesproken naamclip alleen gebruiken als de speler nog zo heet
const NAMED = new Map(FAMILIES.flatMap(f => f.players).map(p => [p.id, p.name]));
const nameClip = (prefix, pid, name) => (NAMED.get(pid) === name ? prefix + pid : null);

// ───────── Configuratie (bewaard op dit apparaat) ─────────
function loadConfig() {
  const c = store('config') || {};
  return {
    players: Array.isArray(c.players) ? c.players : DEFAULT_PLAYERS.map(p => ({ ...p })),
    settings: { ...DEFAULT_SETTINGS, ...(c.settings || {}) },
    catOverrides: c.catOverrides || {},
    customCats: Array.isArray(c.customCats) ? c.customCats : [],
    teamCount: c.teamCount || 2
  };
}

export function startTV(root) {
  const P = params();
  const override = P.get('broker') || '';
  const dev = deviceId();
  const cfg = loadConfig();
  let saved = store('host');
  if (P.has('new') || !saved || !saved.state || Date.now() - (saved.savedAt || 0) > 16 * 3600e3) saved = null;
  const code = saved?.code || newCode();
  const state = saved?.state || createState({ code, players: cfg.players, settings: cfg.settings });
  state.settings = { ...DEFAULT_SETTINGS, ...state.settings };
  let categories = buildCategories(cfg.catOverrides, cfg.customCats);
  const game = new Game(state, { categories });
  const sound = new Sound();
  sound.voice = state.settings.voice; sound.setVolume(state.settings.volume);

  root.innerHTML = `
    <canvas id="fx"></canvas>
    <div id="app"><div class="tv">
      <div class="tv-head" id="head"></div>
      <div class="tv-main" id="main"></div>
      <div class="tv-foot" id="foot"></div>
    </div></div>
    <div id="banner"></div><div id="midnight"></div><div id="modal"></div>
    <div class="status-pill" id="status">verbinden…</div>
    <div class="sound-gate" id="gate"><div class="box panel"><div class="ic">🔊</div><div class="logo" style="font-size:2.6rem;margin:10px 0"><span class="t1">Tik</span> <span class="t2">Tak</span> <span class="t3">Knal!</span></div>Klik of tik hier om te beginnen<div class="muted" style="font-size:1rem;margin-top:10px">Zo mag het geluid aan. Tip: zet dit scherm via Chrome op de TV (⋮ → Casten → Tabblad casten).</div></div></div>`;
  document.body.classList.add('is-tv');
  const fx = new Fireworks($('#fx'));
  fx.onSound = () => sound.sfx('pop');
  fx.ambient = 0.25;

  let room = null;
  let lastRev = -1, lastMidKey = '';
  let dirty = false;
  let modal = null; // { kind: 'settings'|'rules', tab, edit }
  const ui = { firstSeen: new Map(), popUntil: {}, newStar: -1, newStarUntil: 0, cdLast: null, secLast: null, closeSaid: new Set(), gateOpen: false };

  window.__ttk = { game, sound, get room() { return room; } };

  // ───────── Verbinding ─────────
  async function connect() {
    setStatus('verbinden…', false);
    try {
      room = await connectHost({
        code, dev, override,
        onCmd: cmd => { game.handleCommand(cmd, Date.now()); step(); },
        onPresence: (d, on) => { game.setOnline(d, on); step(); if (on) syncClock(); },
        onStatus: s => { setStatus(s === 'online' ? '● online' : s === 'connecting' ? 'verbinden…' : '● geen verbinding', s !== 'online'); }
      });
      setStatus('● online', false);
      publish();
      render(true);
    } catch (e) {
      setStatus('● geen verbinding met de spelserver – nieuwe poging…', true);
      setTimeout(connect, 5000);
    }
  }
  function setStatus(txt, bad) { const el = $('#status'); el.textContent = txt; el.classList.toggle('bad', !!bad); }

  function joinUrl() {
    const q = new URLSearchParams({ g: code });
    if (override) q.set('broker', override); else q.set('b', String(room?.brokerIndex ?? 0));
    return location.origin + location.pathname + '?' + q.toString();
  }

  // ───────── Middernacht ─────────
  const mid = { at: nextMidnight(), year: new Date(nextMidnight()).getFullYear(), test: false, soon: false, paused: false, cele: false, celeUntil: 0, last: null, closed: false };
  function nextMidnight() { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); }
  function midActive(now) { return (game.s.settings.midnight || mid.test) && !mid.closed; }
  function midKey(now) {
    if (!midActive(now)) return '';
    const left = mid.at - now;
    if (left > 65000) return '';
    if (left > 0) return 'pre';
    return mid.cele ? 'cele' : '';
  }
  function testMidnight() {
    Object.assign(mid, { at: Date.now() + 15000, year: new Date(nextMidnight()).getFullYear(), test: true, soon: false, paused: false, cele: false, last: null, closed: false });
    closeModal();
    toast('Test: over 15 seconden is het "middernacht" 🎆');
  }
  function midnightTick(now) {
    const el = $('#midnight'), bn = $('#banner');
    if (!midActive(now)) { patch(el, ''); patch(bn, ''); return; }
    const left = mid.at - now;
    const year = mid.year;
    if (left > 60000) { patch(bn, ''); if (!mid.cele) patch(el, ''); }
    if (left <= 60000 && left > 10500) {
      if (!mid.soon) { mid.soon = true; sound.say('midnightSoon', null, { priority: true }); }
      patch(bn, `<div class="midnight-banner">🎆 Nog ${Math.ceil(left / 1000)} seconden tot ${year}! 🎆</div>`);
      patch(el, '');
    }
    if (left <= 10500 && left > 0) {
      patch(bn, '');
      if (!mid.paused) {
        mid.paused = true;
        if (game.s.phase === 'play' && !game.s.paused) { ui.silentPause = true; game.pause(now); mid.didPause = true; }
        sound.stopSpeech();
      }
      const n = Math.ceil(left / 1000);
      if (n <= 10 && n !== mid.last) {
        mid.last = n;
        sound.say('c' + n, String(n), { priority: true });
        sound.sfx(n === 3 ? 'drum' : 'tick');
        fx.launch();
      }
      patch(el, `<div class="midnight"><div><div class="msg">Nog even en het is ${year}…</div><div class="n"><span>${Math.min(10, n)}</span></div></div></div>`);
    }
    if (left <= 0 && !mid.cele) {
      mid.cele = true; mid.celeUntil = now + 120000;
      sound.stopSpeech();
      sound.sfx('fanfare');
      sound.say(year === 2027 ? 'happyNewYear' : null, `Gelukkig nieuwjaar! Proost op een fantastisch ${year}!`, { priority: true });
      fx.show(45, 5); fx.confetti(260); setTimeout(() => fx.confetti(200), 4000);
      patch(el, `<div class="midnight"><div><div class="msg">Gelukkig nieuwjaar!<span class="y">${year}</span></div><div class="sub">🥂 Proost! Knuffel iedereen even 🎆</div><button class="btn gold big" data-act="midClose">Verder spelen ▶</button></div></div>`);
      lastMidKey = '';
    }
    if (mid.cele && now > mid.celeUntil) closeMidnight();
  }
  function closeMidnight() {
    patch($('#midnight'), ''); patch($('#banner'), '');
    if (mid.didPause && game.s.paused) game.resume(Date.now());
    const wasTest = mid.test;
    Object.assign(mid, { at: nextMidnight(), year: new Date(nextMidnight() + 1000).getFullYear(), test: false, soon: false, paused: false, cele: false, last: null, didPause: false, closed: !wasTest && true });
    if (wasTest) mid.closed = false;
    fx.ambient = game.s.phase === 'play' ? 0 : 0.25;
    step();
  }

  // ───────── Publiceren & bewaren ─────────
  function publicState(now) {
    const ps = game.publicState(now);
    const k = midKey(now);
    if (k) ps.mid = { at: mid.at, cele: mid.cele, year: mid.year };
    return ps;
  }
  function publish() { if (room) room.publishState(publicState(Date.now())); }
  function save() {
    if (!dirty) return;
    dirty = false;
    store('host', { code, state: game.s, savedAt: Date.now() });
    store('config', {
      players: game.players.map(p => ({ id: p.id, name: p.name, age: p.age, avatar: p.avatar, interests: p.interests, time: p.time, terms: p.terms })),
      settings: game.s.settings, catOverrides: cfg.catOverrides, customCats: cfg.customCats, teamCount: cfg.teamCount
    });
  }
  setInterval(save, 1000);
  addEventListener('beforeunload', () => { dirty = true; save(); });

  // ───────── Hoofdlus ─────────
  function step() {
    const now = Date.now();
    game.tick(now);
    const evts = game.drain();
    if (evts.length) handleEvents(evts, now);
    const mk = midKey(now);
    if (game.s.rev !== lastRev || mk !== lastMidKey) {
      lastRev = game.s.rev; lastMidKey = mk;
      dirty = true;
      publish();
      render();
    }
    renderTimer(now);
    midnightTick(now);
  }
  setInterval(step, 100);
  // Klok gelijkzetten: elke stand bevat de tijd al, dus af en toe is genoeg (elk bericht maakt alle telefoons wakker)
  setInterval(() => room?.publishClock(Date.now()), 20000);
  let syncTimers = [];
  function syncClock() {
    syncTimers.forEach(clearTimeout);
    syncTimers = [300, 1200, 2500].map(ms => setTimeout(() => room?.publishClock(Date.now()), ms));
  }

  // ───────── Gebeurtenissen → geluid en vuurwerk ─────────
  function handleEvents(evts, now) {
    for (const e of evts) {
      switch (e.type) {
        case 'reply': room?.reply(e.dev, { re: e.re, pid: e.pid }); break;
        case 'joined': {
          ui.popUntil[e.pid] = performance.now() + 900;
          sound.sfx('pop');
          if (!isBusy()) sound.say(nameClip('join_', e.pid, e.name), joinLine(e.name));
          fx.burst(innerWidth * (0.55 + Math.random() * 0.4), innerHeight * (0.25 + Math.random() * 0.3), null, 50, 0.8);
          break;
        }
        case 'gameStart': sound.sfx('fanfare'); sound.say('gameStart', null, { priority: true }); fx.show(3, 3); fx.ambient = 0; break;
        case 'turn': {
          const tm = game.team(e.team);
          ui.firstSeen.delete('roll'); ui.cdLast = null; ui.secLast = null;
          sound.sfx('drum');
          if (!tm?.solo) sound.say('team_' + e.team, teamLine(tm?.name || 'Het volgende team'));
          sound.say(nameClip('turn_', e.describer, e.name), turnLine(e.name, e.kid));
          if (e.helper) sound.say(nameClip('guess_', e.solo, e.soloName), guessLine(e.soloName));
          else if (e.solo) sound.say('allGuess');
          if (game.s.settings.die) sound.say(e.dieApplies ? 'die' + e.die : 'dieKid');
          break;
        }
        case 'countdown': ui.cdLast = null; sound.stopSpeech(); break;
        case 'go': sound.sfx('ding'); sound.say('go', null, { priority: true }); break;
        case 'correct': {
          sound.sfx('ding');
          ui.newStar = e.count - 1; ui.newStarUntil = performance.now() + 900;
          const st = document.querySelector('.stars');
          const r = st ? st.getBoundingClientRect() : { left: innerWidth * 0.3, width: 200, top: innerHeight * 0.7, height: 40 };
          fx.burst(r.left + r.width * Math.random(), r.top + r.height / 2, null, 45, 0.7);
          break;
        }
        case 'allDone': sound.sfx('fanfare'); sound.say('allDone', null, { priority: true }); fx.show(2.5, 4); break;
        case 'tenLeft': sound.say('tenLeft', null, { priority: true }); break;
        case 'timeUp': sound.sfx('buzzer'); if (!e.early) sound.say('timeUp', null, { priority: true }); break;
        case 'bonus': sound.say(e.kind === 'tel' ? 'bonusTel' : 'bonusSom', null, { priority: true }); break;
        case 'bonusRight': sound.sfx('fanfare'); sound.say('bonusRight', null, { priority: true }); fx.confetti(140); break;
        case 'bonusWrong': {
          sound.sfx('sad');
          const b = game.s.turn?.bonus;
          sound.say(b && b.solved && !b.picked.includes(b.answer) ? 'bonusMiss' : 'bonusWrong', null, { priority: true });
          break;
        }
        case 'scored': {
          sound.sfx('whoosh');
          if (game.s.phase !== 'end') sound.say('score' + Math.min(5, e.points));
          if (e.points >= 4) fx.show(2, 3);
          if (e.help && game.s.phase !== 'end') sound.say('helpPoint');
          const tgt = game.target;
          if (game.s.phase !== 'end' && e.score >= tgt - 5 && !ui.closeSaid.has(e.team)) { ui.closeSaid.add(e.team); sound.say('close'); }
          break;
        }
        case 'win': sound.sfx('fanfare'); fx.show(14, 4); fx.confetti(220); if (e.solo) sound.say(nameClip('winp_', e.solo, e.name), winSoloLine(e.name), { priority: true }); else sound.say('win_' + e.team, winTeamLine(e.name), { priority: true }); sound.say('win'); ui.closeSaid.clear(); break;
        case 'skipped': sound.say('skipped', null, { priority: true }); break;
        case 'pause': if (!ui.silentPause) sound.say('pause', null, { priority: true }); ui.silentPause = false; break;
        case 'resume': sound.say('resume', null, { priority: true }); break;
        default: break;
      }
    }
  }
  function isBusy() { const t = game.s.turn; return game.s.phase === 'play' && t && ['playing', 'bonus'].includes(t.state); }

  // Animaties maar één keer laten zien, ook als het scherm opnieuw wordt opgebouwd
  function fresh(key, ms = 1300) {
    const now = performance.now();
    if (!ui.firstSeen.has(key)) ui.firstSeen.set(key, now);
    return now - ui.firstSeen.get(key) < ms;
  }

  // ───────── Tekenen ─────────
  const catMeta = key => categories.find(c => c.key === key);
  function teamOf(pid) { return game.teamOf(pid); }

  function render(force) {
    if (force) { $('#head').__html = null; $('#main').__html = null; }
    renderHead();
    const ph = game.s.phase;
    const main = $('#main');
    if (ph === 'lobby') patch(main, lobbyHTML());
    else if (ph === 'teams') patch(main, teamsHTML());
    else if (ph === 'play') renderGame(main);
    else if (ph === 'end') patch(main, endHTML());
    patch($('#foot'), footHTML());
    if (modal?.kind === 'settings' && modal.liveRefresh) renderModal();
  }

  function renderHead() {
    patch($('#head'), `
      <div class="logo"><span class="t1">Tik</span> <span class="t2">Tak</span> <span class="t3">Knal!</span></div>
      <div class="muted" style="font-size:.9em">het oudejaars-raadspel</div>
      <div class="spacer"></div>
      ${game.s.phase !== 'lobby' ? `<div class="code chip">📱 meedoen: <b>${esc(code)}</b></div>` : ''}
      <div class="clock" id="clock"></div>`);
  }

  function lobbyHTML() {
    const url = joinUrl();
    const ps = game.players;
    const shortUrl = (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
    return `<div class="lobby">
      <div class="join-card panel">
        <div style="font-size:1.4em;font-weight:600">📱 Doe mee met je telefoon!</div>
        <div class="qr">${room ? qrSVG(url) : '<div class="muted" style="color:#555">verbinden…</div>'}</div>
        <div class="steps"><span>1 · Scan de code</span><span>2 · Kies je naam</span><span>3 · Klaar!</span></div>
        <div class="muted">of ga naar <b>${esc(shortUrl)}</b> en vul deze code in:</div>
        <div class="big-code">${esc(code)}</div>
      </div>
      <div class="lobby-right">
        <div class="row"><h2>Wie doen er mee? 🎉</h2><span class="grow"></span><span class="muted">${ps.filter(p => p.devs.length).length} van ${ps.length} ingelogd</span></div>
        <div class="fam-row">${famChips('family')}</div>
        <div class="player-grid ${ps.length > 8 ? 'many' : ''}">${ps.map(pcardHTML).join('')}</div>
        <div class="lobby-tip">Kinderen zonder telefoon? Een ouder tikt ze erbij aan op de eigen telefoon. Niet iedereen hoeft ingelogd te zijn: wie aan de beurt is zonder telefoon, kan op elk toestel worden overgenomen.</div>
        <div class="lobby-actions">
          <button class="btn ghost" data-act="rules">📜 Uitleg</button>
          <button class="btn ghost" data-act="settings">⚙️ Spelers & thema's</button>
          <select id="teamCount" data-act-change="teamCount" style="font-size:1em">${TEAM_CHOICES.map(([n, l]) => `<option value="${n}" ${cfg.teamCount === n ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <button class="btn gold big" data-act="makeTeams" ${ps.length < 2 ? 'disabled' : ''}>${cfg.teamCount === 'solo' ? 'Verder' : 'Maak de teams'} ➜</button>
        </div>
      </div>
    </div>`;
  }

  function famKey() {
    const ids = game.s.order.slice().sort().join();
    return FAMILIES.find(f => f.players.map(p => p.id).sort().join() === ids)?.key || '';
  }
  function famChips(act) {
    const cur = famKey();
    return FAMILIES.map(f => `<button class="chip click ${act === 'family' && cur === f.key ? 'on' : ''}" data-act="${act}" data-key="${f.key}">${f.emoji} ${esc(f.label)} <small class="muted">${f.players.length}</small></button>`).join('');
  }

  function pcardHTML(p) {
    const on = game.isOnline(p.id);
    const claimed = p.devs.length > 0;
    const pop = (ui.popUntil[p.id] || 0) > performance.now();
    const icons = p.interests.map(k => catMeta(k)?.icon).filter(Boolean).slice(0, 5).join('');
    const st = on ? '📱 ingelogd' : claimed ? '✅ ingelogd, scherm uit' : isKid(p.age) ? '🧸 via een ouder' : 'nog niet ingelogd';
    return `<div class="pcard panel ${claimed ? 'on' : ''} ${pop ? 'pop' : ''}">
      ${p.time > 30 ? `<span class="kidtime">⏱ ${p.time}s</span>` : ''}
      <div class="avatar">${esc(p.avatar)}</div>
      <div class="nm">${esc(p.name)}</div>
      <div class="st">${st}</div>
      <div class="ints">${icons}</div>
    </div>`;
  }

  function teamsHTML() {
    const teams = game.s.teams;
    const probs = game.teamProblems();
    const normal = teams.filter(t => !t.solo);
    const mode = normal.length ? (normal.length === teams.length ? normal.length : 0) : 'solo';
    const tag = p => (p.time > 30 ? `<span class="kid-tag">⏱ ${p.time}s · ${p.terms} ${isKid(p.age) ? 'plaatjes' : 'begrippen'}</span>` : `<span class="kid-tag muted">${p.devs.length ? '📱' : ''}</span>`);
    const col = t => {
      const ps = t.members.map(id => game.player(id)).filter(Boolean);
      if (t.solo) return `<div class="team-col panel alone" style="${teamStyle(t)}"><div class="alone-av">${esc(t.emoji)}</div><h3>${esc(t.name)}</h3>
          <div class="muted alone-sub">${normal.length ? '<span>speelt alleen</span>' : ''}${ps.map(tag).join('')}</div>
          ${normal.length ? `<button class="btn small ghost" data-act="solo" data-pid="${t.members[0]}">↩ Bij een team</button>` : ''}</div>`;
      return `<div class="team-col panel" style="${teamStyle(t)}">
          <h3>${esc(t.emoji)} ${esc(t.name)}</h3>
          ${ps.map(p => `<div class="member" data-act="cycle" data-pid="${p.id}"><span class="avatar">${esc(p.avatar)}</span><span class="nm">${esc(p.name)}</span>${tag(p)}<button class="alone-btn" data-act="solo" data-pid="${p.id}" title="${esc(p.name)} alleen laten spelen">🙋 alleen</button></div>`).join('')}
          <div class="grow"></div><div class="muted" style="font-size:.85em">${ps.length} speler${ps.length === 1 ? '' : 's'}</div>
        </div>`;
    };
    return `<div class="teams-screen">
      <div class="row"><h2 style="margin:0;font-size:1.8em">${normal.length ? 'De teams 🎊' : 'Ieder voor zich 🙋'}</h2><span class="muted">${normal.length ? 'Klik op een speler om van team te wisselen, of op 🙋 om alleen te spelen' : 'Een ander legt uit, jij raadt. De punten zijn voor jou!'}</span><span class="grow"></span>
        ${TEAM_CHOICES.map(([n, l]) => `<button class="chip click ${mode === n ? 'on' : ''}" data-act="teamsN" data-n="${n}">${l}</button>`).join('')}
        ${normal.length ? '<button class="btn small ghost" data-act="shuffle">🎲 Opnieuw verdelen</button>' : ''}</div>
      <div class="teams-row ${teams.length > 4 ? 'many' : ''}" style="grid-template-columns:repeat(${teams.length > 4 ? Math.min(6, Math.ceil(teams.length / 2)) : teams.length},minmax(0,1fr))">${teams.map(col).join('')}</div>
      <div class="row">${probs.length ? `<div class="problems">⚠️ ${esc(probs.join(' '))}</div>` : `<div class="muted">Doel: als eerste ${game.target} punten! ${game.s.settings.die ? '🎲 Met dobbelsteen.' : ''}</div>`}
        <span class="grow"></span><button class="btn ghost" data-act="lobby">← Terug</button>
        <button class="btn gold big" data-act="startGame" ${probs.length ? 'disabled' : ''}>Start het spel! 🚀</button></div>
    </div>`;
  }

  function renderGame(main) {
    if (!main.querySelector('.game')) {
      main.__html = null;
      main.innerHTML = `<div class="game"><div class="stage panel" id="stage"><div class="stage-inner" id="stageInner"></div><div class="cd-layer" id="cd"></div><div id="pausedB"></div></div><div class="track panel" id="track"></div></div>`;
    }
    const t = game.s.turn;
    const tm = t && game.team(t.team);
    $('#stage').setAttribute('style', teamStyle(tm));
    patch($('#stageInner'), stageHTML(t, tm));
    patch($('#pausedB'), game.s.paused ? '<div class="paused-banner"><div class="center">⏸ Pauze<div class="muted" style="font-size:.4em;margin-top:.4em">Tijd voor een oliebol 🍩</div></div></div>' : '');
    renderTrack();
  }

  function stageHTML(t, tm) {
    if (!t || !tm) return '<div class="big-msg">Even geduld…</div>';
    const d = game.player(t.describer);
    if (!d) return '';
    const all = t.solo && !t.helper; // kind alleen: iedereen mag raden
    const names = all ? 'iedereen' : joinNames(game.guessers(t).map(g => g.name));
    const badge = `<div class="team-badge">${t.helper ? 'Punten voor ' : ''}${esc(tm.emoji)} ${esc(tm.name)}</div>`;
    const who = `<div class="speaker"><span class="avatar">${esc(d.avatar)}</span>${esc(d.name)}</div>`;
    const kid = isKid(d.age);
    const dieOn = game.s.settings.die;
    const stars = `<div class="stars">${t.card.map((_, i) => `<span class="s ${t.ok[i] ? 'on' : ''} ${i === ui.newStar && performance.now() < ui.newStarUntil ? 'new' : ''}">⭐</span>`).join('')}</div>`;
    switch (t.state) {
      case 'ready': {
        const roll = fresh('roll', 1400);
        const dieLbl = !dieOn ? '' : !t.dieApplies ? 'De dobbelsteen telt niet voor de kleintjes! 🧸' : t.die === 0 ? 'Nul! Alle goede antwoorden tellen 🎉' : `Er ${t.die === 1 ? 'gaat 1 punt' : 'gaan 2 punten'} af van ${t.solo ? 'de' : 'jullie'} score`;
        return `${badge}${who}
          ${t.helper ? `<div class="hint to">legt uit aan <b>${esc(tm.emoji)} ${esc(names)}</b></div>` : `<div class="hint">${kid && t.solo ? 'vertelt over de plaatjes, iedereen mag raden!' : `legt uit aan ${esc(names)}`}</div>`}
          ${dieOn ? `<div class="die-wrap"><div class="die ${roll ? 'roll' : ''}">${dieFaceHTML(t.die)}</div></div><div class="die-label ${roll ? 'hidden' : ''}">${dieLbl}</div>` : ''}
          <div class="next-up">${game.isOnline(t.describer)
            ? `📱 ${esc(d.name)}, druk op <b>START</b> op je telefoon · ${t.time} sec · ${t.card.length} ${kid ? 'plaatjes' : 'begrippen'}`
            : d.devs.length ? `📱 ${esc(d.name)}, pak je telefoon erbij en ontgrendel hem 🔓 · daarna op <b>START</b>`
            : `<div class="kidhint" style="font-size:1em">📱 ${esc(d.name)} heeft geen telefoon verbonden. Open het spel op een telefoon en tik op <b>“Neem de beurt over”</b>.</div>`}</div>`;
      }
      case 'playing':
        return `${badge}${who}
          <div class="timer" id="timer"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="45" fill="none" stroke-width="8"/><circle class="fg" id="ring" cx="50" cy="50" r="45" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div class="num" id="tnum"></div><div class="sub">${kid ? '🧸 kindertijd' : ''}</div></div>
          ${stars}
          <div class="hint">${esc(all ? 'Iedereen' : names)}: raden maar! 🗣️</div>`;
      case 'review': {
        const all = t.ok.every(Boolean);
        return `${badge}${who}
          <div class="big-msg">${all ? 'Alles geraden! 🎉' : 'Tijd is om! ⏰'}</div>
          ${revealHTML(t)}
          <div class="next-up muted">${esc(d.name)} controleert op de telefoon… (${t.ok.filter(Boolean).length} van ${t.card.length} goed)</div>`;
      }
      case 'bonus': {
        const b = t.bonus;
        const vis = countPics(b);
        return `${badge}
          <div class="big-msg">⭐ Bonusvraag voor ${esc(d.name)}!</div>
          ${vis ? `<div class="bonus-visual">${vis}</div>` : ''}
          <div class="bonus-q">${esc(b.q)}</div>
          <div class="bonus-opts">${b.options.map(o => `<div class="o ${b.picked.includes(o) ? (o === b.answer ? 'right' : 'wrong') : ''} ${b.solved && o === b.answer ? 'right' : ''}">${o}</div>`).join('')}</div>
          <div class="next-up muted">${esc(d.name)} kiest op de telefoon</div>`;
      }
      case 'scored': {
        const okc = t.okCount ?? t.ok.filter(Boolean).length;
        const calc = `${okc} goed${t.dieApplies && t.die ? ` − ${t.die} dobbelsteen` : ''}${t.bonusPts ? ' + 1 bonus ⭐' : ''} = ${t.total} punt${t.total === 1 ? '' : 'en'}`;
        const burst = fresh('burst' + t.n, 1000);
        return `${badge}${who}
          <div class="points-burst ${burst ? '' : 'noanim'}">+${t.total}</div>
          <div class="calc">${calc}</div>
          ${t.helpPts ? `<div class="help-pt">🤝 Goed uitgelegd: ook 1 punt voor ${esc(d.name)}!</div>` : ''}
          ${revealHTML(t, true)}
          <div class="next-up" id="nextIn"></div>`;
      }
      default: return '';
    }
  }

  function revealHTML(t, small) {
    const anim = fresh('reveal' + t.n, 1200);
    return `<div class="reveal ${small ? 'small' : ''} ${anim ? '' : 'noanim'}">${t.card.map((c, i) => `<div class="term-tile ${t.ok[i] ? 'ok' : 'no'}" style="animation-delay:${i * 90}ms">${smallPic(c)}${esc(c.t)}${t.ok[i] ? ' ✅' : ''}<span class="cat">${esc(c.cl || catMeta(c.c)?.label || '')}</span></div>`).join('')}</div>`;
  }

  // Raketbaan: wordt één keer opgebouwd en daarna alleen bijgewerkt, zodat de raketten vliegen.
  function renderTrack() {
    const el = $('#track');
    const teams = game.s.teams;
    const sig = teams.map(t => t.id + t.name + t.emoji + ':' + t.members.join(',')).join('|') + '/' + game.target;
    if (el.dataset.sig !== sig) {
      el.dataset.sig = sig;
      el.innerHTML = `<h3><span>🏁 Op weg naar ${game.target}</span><span class="muted" id="turnNo"></span></h3>
        <div class="lanes ${teams.length > 4 ? 'many' : ''} ${teams.length > 7 ? 'wide' : ''}" style="grid-template-columns:repeat(${teams.length},minmax(0,1fr))">
        ${teams.map(t => `<div class="lane" data-team="${t.id}" style="${teamStyle(t)}">
          <div class="finish"></div>
          <div class="adj"><button data-act="adj" data-team="${t.id}" data-d="-1" title="punt eraf">−</button><button data-act="adj" data-team="${t.id}" data-d="1" title="punt erbij">+</button></div>
          <div class="sky"><div class="fill" style="height:0%"></div><div class="ticks"></div><div class="rocket" style="bottom:0%"><span class="em">${esc(t.emoji)}</span></div></div>
          <div class="base"><div class="score">0</div><div class="tn">${esc(t.name)}</div>${game.solo ? '' : `<div class="mem">${t.solo ? '&nbsp;' : t.members.map(id => esc(game.player(id)?.avatar || '')).join('')}</div>`}</div>
        </div>`).join('')}</div>`;
    }
    const cur = game.s.turn?.team;
    for (const t of teams) {
      const lane = el.querySelector(`.lane[data-team="${t.id}"]`);
      if (!lane) continue;
      lane.classList.toggle('active', t.id === cur && game.s.phase === 'play');
      lane.querySelector('.score').textContent = t.score;
      const frac = Math.min(1, t.score / game.target);
      // De balk loopt vol in de teamkleur; het teamplaatje drijft er bovenop. Vol = precies bij de finish.
      const pct = (100 * Math.max(0, frac)).toFixed(1) + '%';
      lane.querySelector('.fill').style.height = pct;
      lane.querySelector('.rocket').style.bottom = pct;
      lane.classList.toggle('leeg', t.score <= 0);
    }
    const tn = el.querySelector('#turnNo');
    if (tn) tn.textContent = game.s.turn ? `beurt ${game.s.turn.n}` : '';
  }

  function endHTML() {
    const w = game.team(game.s.winner);
    const ranking = [...game.s.teams].sort((a, b) => b.score - a.score);
    const per = {};
    for (const l of game.s.log) per[l.describer] = (per[l.describer] || 0) + l.points + l.bonus;
    const best = Object.entries(per).sort((a, b) => b[1] - a[1])[0];
    const bp = best && game.player(best[0]);
    const perfect = game.s.log.filter(l => l.ok === l.of).length;
    return `<div class="end-screen">
      <div class="trophy">🏆</div>
      <h1>${w ? `${esc(w.emoji)} ${esc(w.name)} ${w.solo ? 'wint' : 'winnen'}!` : 'Einde van het spel'}</h1>
      <div class="ranking ${ranking.length > 4 ? 'many' : ''}">${ranking.map((t, i) => `<div class="r panel" style="${teamStyle(t)};border-top:6px solid var(--tc)"><div>${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${esc(t.emoji)} ${esc(t.name)}</div><div class="score" style="color:var(--tc)">${t.score}</div>${t.solo ? '' : `<div>${t.members.map(id => esc(game.player(id)?.avatar || '')).join(' ')}</div>`}</div>`).join('')}</div>
      <div class="muted" style="font-size:1.1em">${bp ? `🌟 Beste uitlegger: <b>${esc(bp.name)}</b> ${esc(bp.avatar)} met ${best[1]} punten · ` : ''}${perfect} keer alles goed · ${game.s.log.length} beurten</div>
      <div class="row" style="justify-content:center"><button class="btn gold big" data-act="rematch">Nog een potje 🔁</button><button class="btn cyan big" data-act="newTeams">${game.solo ? 'Spelers aanpassen' : 'Nieuwe teams 🎲'}</button><button class="btn ghost" data-act="lobby">Naar het begin</button></div>
    </div>`;
  }

  function footHTML() {
    const ph = game.s.phase, t = game.s.turn;
    const b = [];
    if (ph === 'play') {
      b.push(game.s.paused ? '<button class="btn small green" data-act="resume">▶ Verder</button>' : '<button class="btn small" data-act="pause">⏸ Pauze</button>');
      if (t?.state === 'review') b.push('<button class="btn small green" data-act="confirm">✔ Punten tellen</button>');
      if (t?.state === 'playing') b.push('<button class="btn small" data-act="finish">⏹ Tijd stoppen</button>');
      if (t?.state === 'bonus') b.push('<button class="btn small" data-act="skipBonus">Bonus overslaan</button>');
      if (t?.state === 'scored') b.push('<button class="btn small green" data-act="next">▶ Volgende beurt</button>');
      b.push('<button class="btn small" data-act="skip">⏭ Beurt overslaan</button>');
      b.push('<button class="btn small" data-act="stop">⏹ Stoppen</button>');
    }
    b.push('<span class="sep"></span>');
    b.push('<button class="btn small" data-act="rules">📜 Uitleg</button>');
    b.push('<button class="btn small" data-act="settings">⚙️ Instellingen</button>');
    b.push(`<button class="btn small" data-act="mute">${game.s.settings.voice ? '🔊 Stem aan' : '🔇 Stem uit'}</button>`);
    b.push('<button class="btn small" data-act="fs">⛶ Volledig scherm</button>');
    return b.join('');
  }

  // Alles wat per tiende seconde verandert
  function renderTimer(now) {
    const clock = $('#clock');
    if (clock) {
      const d = new Date(now);
      const hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
      const left = nextMidnight() - now;
      const y = new Date(nextMidnight()).getFullYear();
      const lt = left < 6 * 3600e3 ? `nog ${Math.floor(left / 3600e3)}:${String(Math.floor(left / 60000) % 60).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')} tot ${y} 🎆` : '';
      const html = `<b>${hh}:${mm}</b><br><span class="muted">${lt}</span>`;
      if (clock.__h !== html) { clock.__h = html; clock.innerHTML = html; }
    }
    if (game.s.phase !== 'play') return;
    const t = game.s.turn;
    const cd = $('#cd');
    if (!t) return;
    if (t.state === 'playing') {
      const p = game.s.paused;
      const at = p ? p.at : now;
      const toStart = t.startAt - at;
      if (toStart > 0) {
        const n = Math.ceil(toStart / 1000);
        if (n <= 3) {
          if (n !== ui.cdLast && !p) { ui.cdLast = n; sound.say('c' + n, String(n), { priority: true }); sound.sfx('tick'); }
          patch(cd, `<div class="countdown-big"><span>${n}</span></div>`);
        } else patch(cd, '<div class="countdown-big"><span>🎲</span></div>');
      } else patch(cd, '');
      const left = Math.max(0, (p ? p.left : t.endAt - now) / 1000);
      const shown = Math.min(t.time, toStart > 0 ? t.time : left);
      const num = $('#tnum'), ring = $('#ring'), timer = $('#timer');
      if (num) {
        num.textContent = fmtSecs(shown);
        ring.setAttribute('stroke-dashoffset', String(C * (1 - shown / t.time)));
        timer.classList.toggle('warn', shown <= 10 && toStart <= 0);
      }
      const sec = Math.ceil(left);
      if (toStart <= 0 && !p && sec !== ui.secLast) { ui.secLast = sec; if (sec <= 10 && sec > 0) sound.sfx('tick'); }
    } else {
      patch(cd, '');
    }
    if (t.state === 'scored') {
      const el = $('#nextIn');
      if (el) {
        const nt = nextTeamPreview();
        const s = game.s.paused ? '' : ` over ${Math.max(0, Math.ceil((t.nextAt - now) / 1000))} sec`;
        const html = !nt ? '' : nt.team.members.length === 1 ? `Volgende: ${esc(nt.p.avatar)} <b>${esc(nt.p.name)}</b> ${isKid(nt.p.age) ? 'vertelt' : 'raadt'}${s}` : `Volgende: ${esc(nt.team.emoji)} <b>${esc(nt.team.name)}</b> met ${esc(nt.p.avatar)} ${esc(nt.p.name)}${s}`;
        if (el.__h !== html) { el.__h = html; el.innerHTML = html; }
      }
    }
  }

  function nextTeamPreview() {
    const teams = game.s.teams;
    let idx = game.s.teamIdx;
    for (let i = 0; i < teams.length; i++) { idx = (idx + 1) % teams.length; if (teams[idx].members.length) break; }
    const team = teams[idx];
    if (!team) return null;
    const p = game.player(team.members[team.next % team.members.length]);
    return p ? { team, p } : null;
  }

  // ───────── Instellingen ─────────
  function closeModal() { modal = null; patch($('#modal'), ''); }
  function openSettings(tab = 'spelers') { modal = { kind: 'settings', tab, edit: null }; renderModal(); }

  function renderModal() {
    const el = $('#modal');
    if (!modal) { patch(el, ''); return; }
    if (modal.kind === 'rules') {
      const s = game.s.settings;
      patch(el, `<div class="overlay" data-act="closeModalBg"><div class="modal panel rules"><div class="modal-head"><h2>📜 Zo speel je Tik Tak Knal</h2><button class="btn small" data-act="closeModal">✕</button></div><div class="modal-body"><ol>
        <li>De teams zijn om de beurt. Eén speler legt uit, de teamgenoten raden.</li>
        <li>De uitlegger ziet de begrippen op de <b>eigen telefoon</b> en drukt op <b>START</b>. Het hoofdscherm laat alleen de tijd zien.</li>
        <li>Uitleggen mag met woorden, gebaren en geluiden, maar zeg het woord (of een deel ervan) niet, niet spellen en niet vertalen.</li>
        <li>Tik een begrip aan zodra het geraden is. Alles geraden? Dan stopt de tijd meteen.</li>
        <li>${s.die ? 'De dobbelsteen haalt 0, 1 of 2 punten van je score af' + (s.kidsNoDie ? ', maar voor de kinderen telt hij niet.' : '.') : 'De dobbelsteen staat uit: alle goede antwoorden tellen.'}</li>
        <li>Kinderen die nog niet lezen krijgen meer tijd en steeds één groot plaatje. Geraden? Tik op het plaatje voor het volgende${s.kidBonus ? ', en daarna een reken- of telbonus voor een extra punt!' : '.'}</li>
        <li>🎯 Jouw hobby's worden áán jou gevraagd: een teamgenoot legt uit, jij raadt. Weet de uitlegger zelf niet wat het is? Dan staat er een hulpje 💡 bij dat je mag voorlezen.</li>
        <li>🙋 <b>Alleen spelen</b> kan ook. Iemand uit een ander team legt uit en jij raadt; de punten zijn voor jou. Raad je minstens de helft, dan krijgt de uitlegger ook 1 punt. Een kind dat nog niet leest vertelt zelf over de plaatjes en dan mag iedereen raden.</li>
        <li>Wie het eerst <b>${game.target} punten</b> heeft, wint. ${s.midnight ? 'Om middernacht pauzeren we vanzelf voor de aftelling en het vuurwerk! 🎆' : ''}</li>
      </ol></div></div></div>`);
      return;
    }
    const tabs = [['spelers', '👪 Spelers'], ['themas', '🗂️ Thema\'s'], ['regels', '🎲 Spelregels']];
    const body = modal.tab === 'spelers' ? playersTab() : modal.tab === 'themas' ? themesTab() : rulesTab();
    el.__html = null;
    const scroll = el.querySelector('.modal-body')?.scrollTop || 0;
    el.innerHTML = `<div class="overlay"><div class="modal panel">
      <div class="modal-head"><h2>⚙️ Instellingen</h2><div class="tabs">${tabs.map(([k, l]) => `<div class="tab ${modal.tab === k ? 'on' : ''}" data-act="tab" data-tab="${k}">${l}</div>`).join('')}</div><button class="btn small" data-act="closeModal">✕ Sluiten</button></div>
      <div class="modal-body">${body}</div></div></div>`;
    const mb = el.querySelector('.modal-body'); if (mb) mb.scrollTop = scroll;
  }

  function interestChips(p) {
    const groups = ['interesse', 'algemeen', 'kids'];
    return `<div class="int-picker">${groups.map(g => `<div class="group-title">${esc(GROUP_LABELS[g])}</div><div class="chips">${categories.filter(c => c.group === g).map(c => `<span class="chip click ${p.interests.includes(c.key) ? 'on' : ''}" data-act="toggleInt" data-pid="${p.id}" data-key="${c.key}">${c.icon} ${esc(c.label)}</span>`).join('')}</div>`).join('')}</div>`;
  }

  function playersTab() {
    const ps = game.players;
    const rows = ps.map(p => {
      const ed = modal.edit && modal.edit.pid === p.id ? modal.edit.kind : null;
      const ints = p.interests.map(k => catMeta(k)).filter(Boolean);
      return `<tr data-pid="${p.id}">
        <td><button class="av-btn" data-act="editAv" data-pid="${p.id}" title="ander plaatje">${esc(p.avatar)}</button></td>
        <td><input class="nm" data-pf="name" value="${esc(p.name)}" maxlength="20"></td>
        <td><input type="number" data-pf="age" min="1" max="110" value="${p.age}"></td>
        <td><input type="number" data-pf="time" min="5" max="300" step="5" value="${p.time}"></td>
        <td><input type="number" data-pf="terms" min="1" max="8" value="${p.terms}"></td>
        <td><div class="int-list">${ints.map(c => `<span class="chip">${c.icon} ${esc(c.label)}</span>`).join('')}<span class="chip click on" data-act="editInts" data-pid="${p.id}">✏️ ${ed === 'ints' ? 'klaar' : 'aanpassen'}</span></div></td>
        <td>${p.devs.length ? '📱' : ''}</td>
        <td><button class="btn small" data-act="delPlayer" data-pid="${p.id}" title="verwijderen">🗑️</button></td>
      </tr>${ed === 'ints' ? `<tr><td colspan="8">${interestChips(p)}</td></tr>` : ''}${ed === 'av' ? `<tr><td colspan="8"><div class="emoji-pick">${AVATARS.map(a => `<button class="${a === p.avatar ? 'on' : ''}" data-act="setAv" data-pid="${p.id}" data-av="${a}">${a}</button>`).join('')}</div></td></tr>` : ''}`;
    }).join('');
    return `<p class="muted" style="margin-top:0">Spelers kunnen zich ook zelf toevoegen via hun telefoon. Tijd en aantal begrippen worden automatisch op de leeftijd afgestemd (kinderen krijgen meer tijd), maar zijn hier per speler aan te passen. Leeftijden blijven op dit scherm.</p>
      <table class="set-table"><tr><th></th><th>Naam</th><th>Leeftijd</th><th>Tijd (sec)</th><th>Begrippen</th><th>Interesses</th><th></th><th></th></tr>${rows}</table>
      <div class="row" style="margin-top:10px"><button class="btn green" data-act="addPlayer">＋ Speler toevoegen</button><span class="grow"></span><span class="muted">↺ Standaard terugzetten:</span>${famChips('restorePlayers')}</div>`;
  }

  function themesTab() {
    const ed = modal.edit?.cat;
    const groups = ['algemeen', 'interesse', 'kids'];
    const row = c => {
      const open = ed === c.key;
      const def = CATEGORIES.find(x => x.key === c.key);
      const custom = cfg.customCats.find(x => x.key === c.key);
      const src = cfg.catOverrides[c.key]?.terms || custom?.terms || def?.terms || {};
      const lines = l => String(src[l] || '').split(/[|\n]/).map(s => s.trim()).filter(Boolean).join('\n');
      return `<div class="cat-row"><span class="ic">${c.icon}</span><span class="lbl">${esc(c.label)} <span class="muted" style="font-size:.85em">· ${c.terms.length} begrippen${c.dynamicPlayers ? ' + namen van de spelers' : ''}</span></span>
          <button class="btn small" data-act="editCat" data-key="${c.key}">✏️ ${open ? 'Sluiten' : 'Bewerken'}</button>
          <button class="switch ${c.enabled ? 'on' : ''}" data-act="toggleCat" data-key="${c.key}" title="aan/uit"></button></div>
        ${open ? `<div class="cat-edit" data-cat="${c.key}">
          <div class="row"><label>Naam <input data-cf="label" value="${esc(c.label)}"></label><label>Icoon <input data-cf="icon" value="${esc(c.icon)}" style="width:4em"></label>
          ${custom ? `<label>Groep <select data-cf="group">${groups.map(g => `<option value="${g}" ${c.group === g ? 'selected' : ''}>${esc(GROUP_LABELS[g])}</option>`).join('')}</select></label>` : ''}</div>
          <p class="muted" style="font-size:.85rem">Eén begrip per regel. Zet een emoji aan het eind voor een plaatje (handig voor kinderen), bijvoorbeeld <i>Olifant 🐘</i>.</p>
          <div class="lvl-grid">${[1, 2, 3, 4].map(l => `<div><div class="group-title">${LVL_LABELS[l]}</div><textarea data-lvl="${l}">${esc(lines(l))}</textarea></div>`).join('')}</div>
          <div class="row" style="margin-top:8px"><button class="btn green small" data-act="saveCat" data-key="${c.key}">💾 Opslaan</button>
          ${custom ? `<button class="btn small" data-act="delCat" data-key="${c.key}">🗑️ Thema verwijderen</button>` : (cfg.catOverrides[c.key] ? `<button class="btn small ghost" data-act="resetCat" data-key="${c.key}">↺ Standaard herstellen</button>` : '')}</div>
        </div>` : ''}`;
    };
    return `<p class="muted" style="margin-top:0">Zet thema's aan of uit en pas de begrippen aan. De interesses van de spelers bepalen welke thema's vaker voorkomen; de algemene thema's zorgen dat iedereen mee kan raden.</p>
      ${groups.map(g => `<div class="group-title">${esc(GROUP_LABELS[g])}</div>${categories.filter(c => c.group === g).map(row).join('')}`).join('')}
      <div class="row" style="margin-top:12px"><select id="newCatGroup">${groups.map(g => `<option value="${g}">${esc(GROUP_LABELS[g])}</option>`).join('')}</select><button class="btn green" data-act="newCat">＋ Nieuw thema</button><span class="grow"></span><a class="muted" href="fotos.html" target="_blank" rel="noopener">📷 Makers van de foto's</a></div>`;
  }

  function rulesTab() {
    const s = game.s.settings;
    const sw = (k, on) => `<button class="switch ${on ? 'on' : ''}" data-act="toggleSet" data-key="${k}"></button>`;
    return `<div class="set-grid">
      <div class="set-item"><label>🏁 Punten om te winnen</label><input type="number" min="5" max="200" data-sf="target" value="${s.target}"><div class="desc">Een potje met 7 spelers duurt met 30 punten ongeveer 40 minuten.</div>
        <label style="margin-top:10px">🙋 Bij ieder voor zich</label><input type="number" min="5" max="200" data-sf="targetSolo" value="${s.targetSolo}"></div>
      <div class="set-item"><label>🎲 Dobbelsteen</label><div class="row">${sw('die', s.die)}<span>0, 0, 1, 1, 2 of 2 punten eraf</span></div><div class="row" style="margin-top:8px">${sw('kidsNoDie', s.kidsNoDie)}<span>Telt niet voor kinderen</span></div></div>
      <div class="set-item"><label>🌶️ Moeilijkheid</label><select data-sf="difficulty">${['makkelijk', 'normaal', 'pittig'].map(d => `<option ${s.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}</select><div class="desc">Pittig = meer moeilijke begrippen voor volwassenen. Kinderen houden altijd hun eigen plaatjes.</div></div>
      <div class="set-item"><label>⭐ Bonusvraag voor kinderen</label><div class="row">${sw('kidBonus', s.kidBonus)}<span>Tellen of rekenen na hun beurt (+1 punt)</span></div></div>
      <div class="set-item"><label>🔊 Presentator</label><div class="row">${sw('voice', s.voice)}<span>Stem aan</span></div><input type="range" min="0" max="1" step="0.05" data-sf="volume" value="${s.volume}" style="width:100%;margin-top:10px"><button class="btn small" data-act="testVoice" style="margin-top:6px">▶ Test de stem</button></div>
      <div class="set-item"><label>🎆 Aftellen naar middernacht</label><div class="row">${sw('midnight', s.midnight)}<span>Om 23:59:50 pauzeren en samen aftellen</span></div><button class="btn small" data-act="testMidnight" style="margin-top:8px">Test de aftelling (15 sec)</button></div>
      <div class="set-item"><label>⏭ Volgende beurt automatisch na</label><input type="number" min="3" max="60" data-sf="autoNext" value="${s.autoNext}"> sec</div>
      <div class="set-item"><label>🔄 Opnieuw beginnen</label><div class="row"><button class="btn small" data-act="newGame">Nieuw spel (nieuwe code)</button><button class="btn small ghost" data-act="factory">Alles terug naar standaard</button></div><div class="desc">Spelcode: <b>${esc(code)}</b></div></div>
    </div>`;
  }

  function refreshCats() {
    categories = buildCategories(cfg.catOverrides, cfg.customCats);
    game.categories = categories;
    game.changed();
    dirty = true;
  }

  function confirmBox(msg, onYes) {
    const el = document.createElement('div');
    el.className = 'overlay'; el.style.zIndex = 70;
    el.innerHTML = `<div class="panel" style="padding:24px;max-width:480px;text-align:center"><p style="font-size:1.2rem">${esc(msg)}</p><div class="row" style="justify-content:center"><button class="btn green" data-yes>Ja</button><button class="btn ghost" data-no>Nee</button></div></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-yes]').onclick = () => { el.remove(); onYes(); };
    el.querySelector('[data-no]').onclick = () => el.remove();
  }

  function resetUrl(extra) {
    const q = new URLSearchParams(location.search);
    q.delete('new'); if (extra) q.set(extra, '1');
    return location.pathname + '?' + q.toString();
  }

  // ───────── Klikken ─────────
  root.addEventListener('click', ev => {
    if (!ui.gateOpen) return;
    const a = ev.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    const now = Date.now();
    const pid = a.dataset.pid;
    sound.sfx('click');
    switch (act) {
      case 'settings': openSettings(); break;
      case 'rules': modal = { kind: 'rules' }; renderModal(); break;
      case 'closeModal': closeModal(); break;
      case 'closeModalBg': if (ev.target === a) closeModal(); break;
      case 'tab': modal.tab = a.dataset.tab; modal.edit = null; renderModal(); break;
      case 'makeTeams': {
        const n = teamChoice($('#teamCount')?.value || cfg.teamCount);
        cfg.teamCount = n; game.autoTeams(n); sound.say(n === 'solo' ? 'solo' : 'teams', null, { priority: true }); fx.show(1.5, 3); break;
      }
      case 'teamsN': cfg.teamCount = teamChoice(a.dataset.n); game.autoTeams(cfg.teamCount); break;
      case 'shuffle': game.reshuffle(); sound.sfx('drum'); break;
      case 'solo': game.toggleSolo(pid); break;
      case 'cycle': game.cyclePlayer(pid); break;
      case 'lobby': game.backToLobby(); fx.ambient = 0.25; break;
      case 'startGame': game.startGame(); break;
      case 'pause': game.pause(now); break;
      case 'resume': game.resume(now); break;
      case 'confirm': game.confirm(now); break;
      case 'finish': game.finishEarly(); break;
      case 'skipBonus': game.skipBonus(now); break;
      case 'next': if (game.s.turn?.state === 'scored') game.nextTurn(); break;
      case 'skip': confirmBox('Deze beurt overslaan?', () => { game.skip(); step(); }); break;
      case 'stop': confirmBox('Het spel stoppen en terug naar de teams?', () => { game.rematch(); fx.ambient = 0.25; step(); }); break;
      case 'adj': game.adjustScore(a.dataset.team, Number(a.dataset.d)); break;
      case 'rematch': game.rematch(); game.startGame(); break;
      case 'newTeams': game.rematch(); game.reshuffle(); fx.ambient = 0.25; break;
      case 'mute': game.s.settings.voice = !game.s.settings.voice; sound.voice = game.s.settings.voice; if (!sound.voice) sound.stopSpeech(); game.changed(); break;
      case 'fs': if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); break;
      case 'midClose': closeMidnight(); break;
      // spelers
      case 'editAv': modal.edit = modal.edit?.pid === pid && modal.edit.kind === 'av' ? null : { pid, kind: 'av' }; renderModal(); break;
      case 'setAv': game.updatePlayer(pid, { avatar: a.dataset.av }); modal.edit = null; renderModal(); break;
      case 'editInts': modal.edit = modal.edit?.pid === pid && modal.edit.kind === 'ints' ? null : { pid, kind: 'ints' }; renderModal(); break;
      case 'toggleInt': {
        const p = game.player(pid); if (!p) break;
        const k = a.dataset.key;
        game.updatePlayer(pid, { interests: p.interests.includes(k) ? p.interests.filter(x => x !== k) : [...p.interests, k] });
        renderModal(); break;
      }
      case 'delPlayer': { const p = game.player(pid); confirmBox(`${p?.name || 'Deze speler'} verwijderen?`, () => { game.removePlayer(pid); renderModal(); step(); }); break; }
      case 'addPlayer': {
        const p = game.addPlayer({ name: 'Nieuwe speler', age: 30, avatar: AVATARS[Math.floor(Math.random() * 16)] });
        game.events = game.events.filter(e => e.type !== 'joined');
        modal.edit = { pid: p.id, kind: 'ints' }; renderModal();
        setTimeout(() => { const i = document.querySelector(`tr[data-pid="${p.id}"] input.nm`); i?.focus(); i?.select(); }, 30);
        break;
      }
      case 'restorePlayers': {
        const f = FAMILIES.find(x => x.key === a.dataset.key) || FAMILIES[0];
        confirmBox(`${f.label} terugzetten naar de standaard? Andere spelers en aanpassingen verdwijnen.`, () => { game.setPlayers(f.players, { fresh: true }); renderModal(); step(); });
        break;
      }
      case 'family': {
        const f = FAMILIES.find(x => x.key === a.dataset.key);
        if (!f || famKey() === f.key) break;
        const go = () => { game.setPlayers(f.players); sound.sfx('ding'); step(); };
        if (game.s.phase === 'play') confirmBox(`Wisselen naar “${f.label}”? Het spel stopt en de teams worden opnieuw gemaakt.`, go); else go();
        break;
      }
      // thema's
      case 'toggleCat': {
        const k = a.dataset.key; const c = categories.find(x => x.key === k);
        cfg.catOverrides[k] = { ...(cfg.catOverrides[k] || {}), enabled: !c.enabled };
        refreshCats(); renderModal(); break;
      }
      case 'editCat': modal.edit = modal.edit?.cat === a.dataset.key ? null : { cat: a.dataset.key }; renderModal(); break;
      case 'saveCat': {
        const k = a.dataset.key; const box = document.querySelector(`.cat-edit[data-cat="${k}"]`);
        const terms = {}; box.querySelectorAll('textarea[data-lvl]').forEach(t => { terms[t.dataset.lvl] = t.value.split('\n').map(s => s.trim()).filter(Boolean).join('|'); });
        const label = box.querySelector('[data-cf=label]').value.trim(), icon = box.querySelector('[data-cf=icon]').value.trim();
        const custom = cfg.customCats.find(x => x.key === k);
        if (custom) { Object.assign(custom, { terms, label: label || custom.label, icon: icon || custom.icon }); const g = box.querySelector('[data-cf=group]'); if (g) custom.group = g.value; }
        else cfg.catOverrides[k] = { ...(cfg.catOverrides[k] || {}), terms, label: label || undefined, icon: icon || undefined };
        refreshCats(); modal.edit = null; renderModal(); toast('Thema opgeslagen ✔'); break;
      }
      case 'resetCat': { const k = a.dataset.key; const en = cfg.catOverrides[k]?.enabled; delete cfg.catOverrides[k]; if (en === false) cfg.catOverrides[k] = { enabled: false }; refreshCats(); modal.edit = null; renderModal(); break; }
      case 'delCat': confirmBox('Dit thema verwijderen?', () => { cfg.customCats = cfg.customCats.filter(x => x.key !== a.dataset.key); refreshCats(); modal.edit = null; renderModal(); }); break;
      case 'newCat': {
        const key = 'eigen_' + uid().slice(0, 6);
        cfg.customCats.push({ key, label: 'Nieuw thema', icon: '⭐', group: $('#newCatGroup')?.value || 'algemeen', terms: {} });
        refreshCats(); modal.edit = { cat: key }; renderModal(); break;
      }
      // regels
      case 'toggleSet': {
        const k = a.dataset.key; game.s.settings[k] = !game.s.settings[k];
        if (k === 'voice') { sound.voice = game.s.settings.voice; if (!sound.voice) sound.stopSpeech(); }
        if (k === 'midnight') mid.closed = false;
        game.changed(); renderModal(); break;
      }
      case 'testVoice': sound.say('intro', null, { priority: true }); break;
      case 'testMidnight': testMidnight(); break;
      case 'newGame': confirmBox('Een nieuw spel starten met een nieuwe code? De telefoons moeten dan opnieuw scannen.', () => { store('host', null); dirty = false; location.href = resetUrl('new'); }); break;
      case 'factory': confirmBox('Alles terugzetten naar de standaard (spelers, thema\'s en regels)?', () => { store('host', null); store('config', null); dirty = false; location.href = resetUrl('new'); }); break;
      default: return;
    }
    step();
  });

  root.addEventListener('change', ev => {
    const el = ev.target;
    if (el.dataset.actChange === 'teamCount') { cfg.teamCount = teamChoice(el.value); dirty = true; render(true); return; }
    if (el.dataset.pf) {
      const pid = el.closest('tr')?.dataset.pid;
      const f = el.dataset.pf;
      const v = f === 'name' ? el.value : Number(el.value);
      if (pid) { game.updatePlayer(pid, { [f]: v }); if (f === 'age') renderModal(); step(); }
    }
    if (el.dataset.sf) {
      const f = el.dataset.sf;
      const v = f === 'difficulty' ? el.value : Number(el.value);
      game.s.settings[f] = v;
      if (f === 'volume') sound.setVolume(v);
      game.changed(); step();
    }
  });

  addEventListener('keydown', ev => {
    if (!ui.gateOpen || ev.target.matches('input, textarea, select')) return;
    if (ev.key === ' ' && game.s.phase === 'play') { ev.preventDefault(); if (game.s.paused) game.resume(Date.now()); else game.pause(Date.now()); step(); }
    if (ev.key === 'f') root.querySelector('[data-act=fs]')?.click();
    if (ev.key === 'Escape' && modal) closeModal();
  });

  $('#gate').addEventListener('click', async () => {
    ui.gateOpen = true;
    setAwake(true); // laptop niet in slaap laten vallen tijdens het casten
    $('#gate').remove();
    await sound.unlock();
    if (game.s.phase === 'lobby') sound.say('intro');
    fx.show(2, 3);
  });

  if (game.s.phase === 'play') fx.ambient = 0;
  render(true);
  connect();
}
