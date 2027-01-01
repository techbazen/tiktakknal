// Telefoon / tablet van een speler: inloggen, kaart zien, aantikken wat geraden is.
import { Room, BROKERS, pickBrokerUrl } from '../net.js';
import { AVATARS } from '../data/defaults.js';
import { GROUP_LABELS } from '../data/terms.js';
import { $, esc, store, deviceId, toast, patch, params, teamStyle, fmtSecs, setAwake, joinNames, uid } from './common.js';
import { Fireworks } from './fx.js';
import { bigPic, smallPic, countPics, preloadPics } from './pics.js';

export function startPlayer(root) {
  const P = params();
  const code = (P.get('g') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const override = P.get('broker') || '';
  const dev = deviceId();

  document.body.classList.add('phone');
  root.innerHTML = `<canvas id="fx"></canvas><div id="app"><div class="ph" id="ph"></div></div><div id="ovl"></div><div class="status-pill hidden" id="status"></div>`;
  const fx = new Fireworks($('#fx'), { maxDpr: 1 });
  const ph = $('#ph');

  if (!code) { renderJoin(); return; }

  let room = null;
  let S = null;                 // laatste stand van het hoofdscherm
  let offsets = [];             // klokverschil met het hoofdscherm
  let view = store('ready_' + code) ? 'main' : 'who';
  let form = null;              // { kind: 'new'|'profile', pid, name, age, avatar, interests }
  const pendingOk = {};         // optimistisch aangetikte begrippen
  const pendingClaim = {};      // pid → { on, until }
  const buzzed = new Set();
  let hostSeen = false, hostOnline = true;
  let bIdx = Number(P.get('b') || 0) || 0;
  let lastTurnKey = '';
  let announced = 0, hiddenAt = 0, tickTimer = 0;

  const hostNow = () => Date.now() + (offsets.length ? Math.max(...offsets) : 0);
  const addOffset = o => { offsets.push(o); if (offsets.length > 12) offsets.shift(); };

  // ───────── Verbinden (met terugval naar andere servers) ─────────
  async function connect() {
    let tries = 0;
    for (;;) {
      const url = pickBrokerUrl(bIdx, override);
      setStatus('verbinden…', false);
      const r = new Room({
        code, dev, role: 'player', url,
        onState: (st, pk) => { if (!pk.retained) addOffset(st.now - Date.now()); onState(st); },
        onClock: now => { addOffset(now - Date.now()); schedule(); },
        onHost: on => { hostOnline = on; render(); },
        onReply: () => {},
        onStatus: s => setStatus(s === 'online' ? '' : s === 'connecting' ? 'verbinden…' : 'geen verbinding', s !== 'online')
      });
      try {
        await r.connect();
        room = r;
        const ok = await waitFor(() => S, 6500);
        if (ok || override) {
          if (ok && !override && Number(P.get('b')) !== bIdx) { const q = new URLSearchParams(location.search); q.set('b', bIdx); history.replaceState(null, '', '?' + q); }
          return;
        }
        r.close(); room = null;
      } catch { /* volgende */ }
      tries++;
      bIdx = (bIdx + 1) % BROKERS.length;
      if (tries >= BROKERS.length) render();
      await sleep(400);
    }
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function waitFor(fn, ms) { return new Promise(res => { const t0 = Date.now(); const iv = setInterval(() => { if (fn()) { clearInterval(iv); res(true); } else if (Date.now() - t0 > ms) { clearInterval(iv); res(false); } }, 100); }); }
  function setStatus(txt, bad) { const el = $('#status'); el.textContent = txt; el.classList.toggle('hidden', !txt); el.classList.toggle('bad', !!bad); }

  function send(type, extra = {}) {
    if (!room) { toast('Nog geen verbinding…'); return; }
    room.send({ type, id: uid(), dev, n: S?.turn?.n, ...extra });
  }

  function onState(st) {
    hostSeen = true;
    S = st;
    // optimistische vinkjes opruimen
    const t = S.turn;
    for (const k of Object.keys(pendingOk)) { const [n, i] = k.split(':').map(Number); if (!t || t.n !== n || t.ok[i] === pendingOk[k].v) delete pendingOk[k]; }
    for (const pid of Object.keys(pendingClaim)) { const p = S.players.find(x => x.id === pid); if (!p || p.devs.includes(dev) === pendingClaim[pid].on) delete pendingClaim[pid]; }
    // Staat dit toestel ten onrechte als weg te boek? Dan opnieuw melden.
    if (S.players.some(p => p.devs.includes(dev) && !p.online) && Date.now() - announced > 4000) { announced = Date.now(); room?.announce(); }
    buzz();
    render();
  }

  // ───────── Hulp ─────────
  const player = id => S?.players.find(p => p.id === id);
  const team = id => S?.teams.find(t => t.id === id);
  const teamOf = pid => S?.teams.find(t => t.members.includes(pid));
  function isMine(p) { const pc = pendingClaim[p.id]; if (pc && pc.until > Date.now()) return pc.on; return p.devs.includes(dev); }
  const mine = () => (S?.players || []).filter(isMine);
  function okOf(t, i) { const k = t.n + ':' + i; const p = pendingOk[k]; return p && p.until > Date.now() ? p.v : t.ok[i]; }

  function buzz() {
    const t = S.turn; if (!t || S.phase !== 'play') return;
    const d = player(t.describer);
    const ctrl = d && d.devs.includes(dev);
    const k = t.n + ':' + t.state;
    if (k === lastTurnKey) return;
    lastTurnKey = k;
    if (ctrl && t.state === 'ready' && !buzzed.has('r' + t.n)) { buzzed.add('r' + t.n); navigator.vibrate?.([120, 80, 120]); }
    if (ctrl && t.state === 'review' && !buzzed.has('e' + t.n)) { buzzed.add('e' + t.n); navigator.vibrate?.(500); }
  }

  // ───────── Schermen ─────────
  function header() {
    const ms = mine();
    return `<div class="ph-head"><div class="logo"><span class="t1">Tik</span> <span class="t2">Tak</span> <span class="t3">Knal!</span></div>
      <div class="me">${ms.map(p => `<span class="chip">${esc(p.avatar)} ${esc(p.name)}</span>`).join('')}${S && view === 'main' ? '<button class="chip click" data-act="who">✏️</button>' : ''}</div></div>`;
  }

  function render(force) { draw(force); schedule(); updateAwake(); }

  function draw(force) {
    if (!S) {
      patch(ph, `${header()}<div class="panel card bigmsg"><div class="ic">📡</div><h1>Verbinden met het spel…</h1><p class="muted">Code <b>${esc(code)}</b>. Staat het hoofdscherm aan? Dan lukt het zo.</p><a href="./" class="muted">Andere code invullen</a></div>`);
      return;
    }
    if (form) { if (force || !ph.querySelector('.ph-form')) patch(ph, header() + formHTML()); return; }
    const ms = mine();
    if (view === 'who' || !ms.length) { patch(ph, header() + whoHTML()); return; }
    let body = '';
    if (!hostOnline) body += `<div class="kidhint">📺 Het hoofdscherm is even weg. Zodra het terug is, gaat het spel verder.</div>`;
    if (S.phase === 'lobby') body += lobbyHTML(ms);
    else if (S.phase === 'teams') body += teamsHTML(ms);
    else if (S.phase === 'play') body += playHTML(ms);
    else if (S.phase === 'end') body += endHTML(ms);
    patch(ph, header() + body);
    tickUI();
  }

  function whoHTML() {
    const ps = S.players;
    return `<div class="panel card"><h1>Wie ben jij? 👋</h1>
      <p class="muted" style="margin-top:0">Tik op je naam. Speel je ook voor een kind zonder eigen telefoon? Tik die er dan ook bij.</p>
      <div class="who-grid">${ps.map(p => {
        const m = isMine(p);
        const other = !m && p.devs.length > 0;
        return `<div class="who ${m ? 'mine' : ''}" data-act="claim" data-pid="${p.id}"><div class="avatar">${esc(p.avatar)}</div><div>${esc(p.name)}</div>${m ? '<span class="claimed">✅</span>' : other ? '<span class="claimed" title="al op een ander toestel">📱</span>' : ''}${p.kid ? '<div class="muted" style="font-size:.8rem;font-weight:400">kind · meer tijd</div>' : ''}</div>`;
      }).join('')}
      <div class="who" data-act="newForm" style="border-style:dashed"><div class="avatar">＋</div><div>Ik sta er niet bij</div></div></div>
      <div style="margin-top:16px"><button class="btn gold big" style="width:100%" data-act="done" ${mine().length ? '' : 'disabled'}>Klaar, doe mee! 🎉</button></div></div>`;
  }

  function formHTML() {
    const f = form;
    const cats = S.cats || [];
    const groups = ['interesse', 'algemeen', 'kids'];
    return `<div class="panel card ph-form"><h1>${f.kind === 'new' ? 'Nieuwe speler ✨' : 'Jouw profiel ✏️'}</h1>
      <label>Naam</label><input type="text" id="fName" maxlength="20" value="${esc(f.name || '')}" placeholder="Voornaam">
      ${f.kind === 'new' ? `<label>Leeftijd</label><input type="number" id="fAge" min="1" max="110" value="${esc(f.age || '')}" placeholder="bijv. 42"><div class="muted" style="font-size:.85rem;margin-top:4px">Kinderen krijgen meer tijd en plaatjes. De leeftijd wordt alleen op het hoofdscherm gebruikt.</div>` : ''}
      <label>Kies een plaatje</label><div class="emoji-pick">${AVATARS.map(a => `<button class="${a === f.avatar ? 'on' : ''}" data-act="fAv" data-av="${a}">${a}</button>`).join('')}</div>
      <label>Waar weet je veel van? (daar vragen je teamgenoten jou over)</label>
      ${groups.map(g => { const cs = cats.filter(c => c.group === g); return cs.length ? `<div class="group-title">${esc(GROUP_LABELS[g])}</div><div class="chips">${cs.map(c => `<span class="chip click ${f.interests.includes(c.key) ? 'on' : ''}" data-act="fInt" data-key="${c.key}">${c.icon} ${esc(c.label)}</span>`).join('')}</div>` : ''; }).join('')}
      <div class="row" style="margin-top:18px"><button class="btn green big grow" data-act="fSave">${f.kind === 'new' ? 'Doe mee! 🎉' : 'Opslaan ✔'}</button><button class="btn ghost" data-act="fCancel">Annuleren</button></div></div>`;
  }

  function lobbyHTML(ms) {
    return `<div class="panel card bigmsg"><div class="ic">🎉</div><h1>Je doet mee!</h1><p class="muted">Kijk naar de TV. Zodra de teams gemaakt zijn, begint het spel.</p></div>
      <div class="panel card"><h2>Op deze telefoon</h2><div class="col">${ms.map(p => `<div class="row"><span class="avatar" style="font-size:1.4rem">${esc(p.avatar)}</span><b class="grow">${esc(p.name)}</b><button class="btn small" data-act="profile" data-pid="${p.id}">✏️ Profiel</button></div>`).join('')}</div>
      <div style="margin-top:12px"><button class="linkish" data-act="who">＋ Nog iemand op deze telefoon (bijv. een kind)</button></div></div>
      ${rulesHint()}${awakeHTML()}`;
  }

  function rulesHint() {
    return `<div class="panel card"><h2>Zo werkt het 📜</h2><ol style="margin:0;padding-left:1.2em;line-height:1.5">
      <li>Ben jij aan de beurt? Dan zie je hier de begrippen en druk je op <b>START</b>.</li>
      <li>Leg uit zonder het woord zelf te zeggen. Niet spellen, niet vertalen.</li>
      <li>🎯 = uit het thema van wie er raadt. Ken je het zelf niet? Lees het hulpje 💡 voor.</li>
      <li>Tik aan wat geraden is. Alles geraden? Dan stopt de tijd.</li>
      <li>${S.settings.die ? 'De dobbelsteen haalt er 0, 1 of 2 punten af (niet bij de kinderen).' : 'Elk goed antwoord is een punt.'}</li></ol></div>`;
  }

  function teamsHTML(ms) {
    const myTeams = [...new Set(ms.map(p => teamOf(p.id)).filter(Boolean))];
    return `<div class="panel card bigmsg"><div class="ic">🎊</div><h1>${S.teams.every(t => t.solo) ? 'Ieder voor zich!' : 'De teams zijn bekend!'}</h1><p class="muted">Het spel begint zo.</p></div>
      ${myTeams.map(t => t.solo ? `<div class="panel card" style="${teamStyle(t)}"><div class="teamtag">${esc(t.emoji)} ${esc(t.name)}</div><p class="muted" style="margin:.6em 0 0">🙋 ${player(t.members[0])?.kid ? 'Speelt alleen: vertel over de plaatjes, iedereen mag raden.' : 'Speelt alleen: een ander legt uit, jij raadt. Soms mag jij aan een ander uitleggen.'}</p></div>` : `<div class="panel card" style="${teamStyle(t)}"><div class="teamtag">${esc(t.emoji)} ${esc(t.name)}</div><div class="chips" style="margin-top:10px">${t.members.map(id => player(id)).filter(Boolean).map(p => `<span class="chip">${esc(p.avatar)} ${esc(p.name)}</span>`).join('')}</div></div>`).join('')}
      ${rulesHint()}`;
  }

  function scoreLine() {
    return `<div class="scoreline">${S.teams.map(t => `<span class="chip" style="${teamStyle(t)};border-color:var(--tc)">${esc(t.emoji)} ${t.score}</span>`).join('')}<span class="chip muted">🏁 ${S.settings.target}</span></div>`;
  }

  function playHTML(ms) {
    const t = S.turn;
    if (!t) return '<div class="panel card bigmsg"><h1>Even geduld…</h1></div>';
    const tm = team(t.team), d = player(t.describer);
    if (!tm || !d) return '';
    const ctrl = d.devs.includes(dev);
    const guessers = (t.guessers || tm.members.filter(id => id !== d.id)).map(player).filter(Boolean);
    const myGuessing = ms.some(p => guessers.some(g => g.id === p.id));
    let html = '';
    if (S.paused) html += `<div class="panel card bigmsg"><div class="ic">⏸</div><h1>Pauze</h1><p class="muted">Tijd voor een oliebol 🍩</p></div>`;
    if (!ctrl && !t.describerOnline && t.state !== 'scored') {
      html += `<div class="panel card takeover"><div class="row"><span class="avatar" style="font-size:1.6rem">${esc(d.avatar)}</span><div class="grow">${d.devs.length ? `<b>${esc(d.name)}</b> pakt de telefoon erbij… Lukt dat niet?` : `<b>${esc(d.name)}</b> is aan de beurt, maar heeft geen telefoon verbonden.`}</div></div>
        <button class="btn gold" style="width:100%;margin-top:10px" data-act="takeover" data-pid="${d.id}">📱 Neem de beurt over op deze telefoon</button></div>`;
    }
    if (ctrl) html += describerHTML(t, tm, d, guessers, ms);
    else html += watcherHTML(t, tm, d, guessers, myGuessing);
    html += scoreLine();
    if (!ctrl) html += awakeHTML();
    return html;
  }

  function describerHTML(t, tm, d, guessers, ms) {
    const kid = d.kid;
    const shared = ms.length > 1;
    const badge = `<div class="teamtag" style="${teamStyle(tm)}">${esc(tm.emoji)} ${esc(tm.name)}</div>`;
    switch (t.state) {
      case 'ready': {
        const dieTxt = !S.settings.die ? '' : !t.dieApplies ? '🎲 De dobbelsteen telt niet mee!' : `🎲 Dobbelsteen: ${t.die === 0 ? 'nul, alles telt!' : `er ${t.die === 1 ? 'gaat 1 punt' : 'gaan 2 punten'} af`}`;
        return `<div class="panel card handoff" style="${teamStyle(tm)}">${badge}
          ${shared ? `<p style="font-size:1.2rem;margin:.6em 0 0">👉 Geef de telefoon aan <b>${esc(d.name)}</b></p>` : ''}
          <div class="avatar" style="margin-top:10px">${esc(d.avatar)}</div>
          <h1>${esc(d.name)}, ${t.helper ? 'jij mag uitleggen' : 'jij bent aan de beurt'}!</h1>
          <p class="muted">${kid ? `Je ziet steeds één plaatje. Vertel erover of doe het na!${t.solo ? ' Iedereen mag raden.' : ''} Geraden? Tik op het plaatje.` : `Leg uit aan <b>${esc(joinNames(guessers.map(g => g.name)))}</b>.`}${t.helper ? `<br>🤝 De punten zijn voor ${esc(tm.name)}. Minstens de helft geraden? Dan krijg jij ook 1 punt.` : ''}<br>⏱ ${t.time} seconden · ${t.count} ${kid ? 'plaatjes' : 'begrippen'}<br>${dieTxt}</p>
          <button class="btn gold startbtn" data-act="start">START ▶</button>
          <p class="rule-hint">${kid ? 'Niet verklappen wat het is! 🤫 Een grote mag helpen.' : 'Niet het woord zelf zeggen · niet spellen · niet vertalen'}</p></div>`;
      }
      case 'playing': {
        if (kid) return pictureHTML(t);
        return `${timebarHTML(t)}
          <div id="pcd"></div>
          <div class="terms" id="terms">${t.card.map((c, i) => termHTML(c, i, okOf(t, i), true)).join('')}</div>
          <button class="btn ghost" data-act="finish" style="margin-top:6px">⏹ Klaar, stop de tijd</button>
          <p class="rule-hint">Tik een begrip aan zodra het geraden is ✅${t.card.some(c => c.h) ? '<br>💡 = hulpje, dat mag je voorlezen' : ''}</p>`;
      }
      case 'review': {
        const okc = t.card.filter((_, i) => okOf(t, i)).length;
        return `<div class="panel card center"><h1>${okc === t.count ? 'Alles geraden! 🎉' : 'Tijd is om! ⏰'}</h1><p class="muted" style="margin:0">Klopt het zo? Tik aan wat goed geraden is.</p></div>
          <div class="terms ${kid ? `kid n${t.card.length}` : ''}">${t.card.map((c, i) => termHTML(c, i, okOf(t, i))).join('')}</div>
          <div class="calcline">${okc} goed${t.dieApplies && t.die ? ` − ${t.die} dobbelsteen` : ''} = <b>${Math.max(0, okc - (t.dieApplies ? t.die : 0))} punt${Math.max(0, okc - (t.dieApplies ? t.die : 0)) === 1 ? '' : 'en'}</b></div>
          <button class="btn green big" data-act="confirm" style="width:100%">✔ Punten tellen</button>`;
      }
      case 'bonus': {
        const b = t.bonus;
        const vis = countPics(b);
        return `<div class="panel card center"><h1>⭐ Bonusvraag!</h1>${vis ? `<div class="bonus-visual">${vis}</div>` : ''}<h2>${esc(b.q)}</h2></div>
          <div class="bonus-opts">${b.options.map(o => `<button data-act="bonus" data-v="${o}" class="${b.picked.includes(o) ? (o === b.answer ? 'right' : 'wrong') : ''} ${b.solved && o === b.answer ? 'right' : ''}" ${b.solved || b.picked.includes(o) ? 'disabled' : ''}>${o}</button>`).join('')}</div>`;
      }
      case 'scored':
        return `<div class="panel card bigmsg" style="${teamStyle(tm)}">${badge}<div class="ic">${t.total >= 3 ? '🎆' : t.total > 0 ? '👏' : '🙈'}</div><h1>+${t.total} ${t.helper ? `voor ${esc(tm.name)}` : `punt${t.total === 1 ? '' : 'en'}`}!</h1>${t.helpPts ? `<h2>🤝 +1 voor ${esc(d.name)}</h2>` : ''}
          <p class="muted">${t.okCount ?? 0} goed${t.dieApplies && t.die ? `, ${t.die} eraf door de dobbelsteen` : ''}${t.bonusPts ? ', +1 bonus ⭐' : ''}</p>
          <button class="btn cyan" data-act="next">Volgende beurt ▶</button></div>`;
      default: return '';
    }
  }

  // Hoeveel tijd er nog is (ook tijdens een pauze goed)
  function remaining(t, now) {
    if (S.paused && t.pl !== null && t.pl !== undefined) return { toStart: t.psl || 0, left: Math.max(0, t.pl / 1000) };
    return { toStart: t.startAt - now, left: Math.max(0, (t.endAt - now) / 1000) };
  }

  function timebarHTML(t) {
    const { toStart, left } = remaining(t, hostNow());
    const shown = toStart > 0 ? t.time : left;
    return `<div class="timebar ${shown <= 10 ? 'warn' : ''}" id="tbar"><div style="width:${(100 * shown / t.time).toFixed(1)}%"></div></div><div class="timetxt" id="ttxt">${fmtSecs(shown)}</div>`;
  }

  // ───── Kinderen die nog niet lezen: één groot plaatje tegelijk ─────
  // Tikken = geraden, dan komt het volgende plaatje. Overgeslagen plaatjes komen achteraan.
  let pics = { n: -1, skipped: [], lock: 0, last: '' };
  function currentPic(t) {
    if (pics.n !== t.n) pics = { n: t.n, skipped: [], lock: 0, last: '' };
    const open = t.card.map((_, i) => i).filter(i => !okOf(t, i));
    open.sort((a, b) => (pics.skipped.lastIndexOf(a) - pics.skipped.lastIndexOf(b)) || (a - b));
    return { cur: open.length ? open[0] : -1, open: open.length };
  }
  function pictureHTML(t) {
    const { cur, open } = currentPic(t);
    preloadPics(t.card);
    const stars = `<div class="pic-stars">${t.card.map((_, i) => `<span>${okOf(t, i) ? '⭐' : '<i></i>'}</span>`).join('')}</div>`;
    if (cur < 0) return `${timebarHTML(t)}<div id="pcd"></div>${stars}<div class="bigpic done"><span class="em">🎉</span></div>`;
    const c = t.card[cur]; const key = t.n + ':' + cur;
    const isNew = pics.last !== key; pics.last = key;
    return `${timebarHTML(t)}<div id="pcd"></div>${stars}
      <button class="bigpic ${isNew ? 'in' : ''}" data-act="picOk" data-i="${cur}" aria-label="Geraden">${bigPic(c)}</button>
      <div class="pic-parent">Voor de ouder: <b>${esc(c.t)}</b> · geraden? Tik op het plaatje</div>
      <div class="pic-actions">${open > 1 ? `<button class="btn ghost" data-act="picSkip" data-i="${cur}">⏭ Ander plaatje</button>` : ''}<button class="btn ghost" data-act="finish">⏹ Stoppen</button></div>`;
  }

  // 🎯 = uit het thema van deze teamgenoot, 💡 = hulpje als je het zelf niet kent
  function termHTML(c, i, ok, help) {
    const who = c.f && player(c.f);
    return `<button class="term ${ok ? 'ok' : ''}" data-act="mark" data-i="${i}">${smallPic(c)}<span class="txt">${esc(c.t)}${help && c.h ? `<span class="hulp">💡 ${esc(c.h)}</span>` : ''}<span class="cat">${who ? `<b>🎯 voor ${esc(who.name)}</b> · ` : ''}${esc(c.cl || catLabel(c.c))}</span></span><span class="chk">${ok ? '✓' : ''}</span></button>`;
  }
  const catLabel = k => (S.cats || []).find(c => c.key === k)?.label || '';

  function watcherHTML(t, tm, d, guessers, myGuessing) {
    const badge = `<div class="teamtag" style="${teamStyle(tm)}">${esc(tm.emoji)} ${esc(tm.name)}</div>`;
    const okc = t.ok.filter(Boolean).length;
    const stars = `<div class="guess-count">${Array.from({ length: t.count }, (_, i) => t.ok[i] ? '⭐' : '▫️').join('')}</div>`;
    if (t.state === 'ready') {
      return `<div class="panel card bigmsg" style="${teamStyle(tm)}">${badge}<div class="ic">${esc(d.avatar)}</div>
        <h1>${myGuessing ? `${esc(d.name)} gaat uitleggen. Raden maar! 🗣️` : t.helper ? `${esc(d.name)} legt uit aan ${esc(tm.name)}` : `${esc(d.name)} is aan de beurt`}</h1>
        <p class="muted">${t.helper ? (myGuessing ? 'Jij raadt en de punten zijn voor jou. Roep alles wat in je opkomt!' : `Alleen ${esc(tm.name)} mag raden. Niet voorzeggen! 🤫`)
          : t.solo ? `Iedereen mag raden! De punten zijn voor ${esc(tm.name)}.`
          : myGuessing ? 'Jullie team is aan de beurt. Roep alles wat in je opkomt!' : `${esc(tm.name)} zijn aan de beurt. Let goed op: zeggen ze het woord niet zelf? 👀`}</p></div>`;
    }
    if (t.state === 'playing') {
      return `${timebarHTML(t)}<div id="pcd"></div>
        <div class="panel card bigmsg" style="${teamStyle(tm)}">${badge}<h1>${myGuessing ? 'Raden maar! 🗣️' : `${esc(d.name)} legt uit…`}</h1>${stars}<p class="muted">${okc} van ${t.count} geraden</p></div>`;
    }
    if (t.state === 'bonus') {
      return `<div class="panel card bigmsg">${badge}<div class="ic">⭐</div><h1>Bonusvraag voor ${esc(d.name)}</h1><p class="muted">${esc(t.bonus.q)}</p></div>`;
    }
    const cardList = t.card.length ? `<div class="terms">${t.card.map((c, i) => `<div class="term ro ${t.ok[i] ? 'ok' : ''}">${smallPic(c)}<span class="txt">${esc(c.t)}<span class="cat">${esc(c.cl || catLabel(c.c))}</span></span><span class="chk">${t.ok[i] ? '✓' : ''}</span></div>`).join('')}</div>` : '';
    if (t.state === 'review') return `<div class="panel card center">${badge}<h1>Tijd is om! ⏰</h1><p class="muted">${esc(d.name)} telt de punten…</p></div>${cardList}`;
    if (t.state === 'scored') return `<div class="panel card bigmsg" style="${teamStyle(tm)}">${badge}<h1>+${t.total} voor ${esc(tm.name)}</h1>${t.helpPts ? `<p class="muted">🤝 +1 voor ${esc(d.name)}, die goed uitlegde</p>` : ''}</div>${cardList}`;
    return '';
  }

  function endHTML(ms) {
    const w = team(S.winner);
    const mineWon = w && ms.some(p => w.members.includes(p.id));
    const ranking = [...S.teams].sort((a, b) => b.score - a.score);
    return `<div class="panel card bigmsg"><div class="ic">${mineWon ? '🏆' : '🎆'}</div><h1>${w ? `${esc(w.emoji)} ${esc(w.name)} ${w.solo ? 'wint' : 'winnen'}!` : 'Einde'}</h1><p class="muted">${mineWon ? 'Gefeliciteerd, kanjer!' : 'Goed gespeeld! Nog een potje?'}</p></div>
      <div class="panel card"><div class="col">${ranking.map((t, i) => `<div class="row"><span>${['🥇', '🥈', '🥉'][i] || `${i + 1}.`}</span><span class="grow">${esc(t.emoji)} ${esc(t.name)}</span><b>${t.score}</b></div>`).join('')}</div></div>`;
  }

  // ───────── Tijd, aftellen en middernacht (10× per seconde) ─────────
  function tickUI() {
    if (!S) return;
    const now = hostNow();
    const t = S.turn;
    if (S.phase === 'play' && t && t.state === 'playing') {
      const bar = $('#tbar'), txt = $('#ttxt'), pcd = $('#pcd');
      const { toStart, left } = remaining(t, now);
      if (pcd) {
        const n = Math.ceil(toStart / 1000);
        const h = toStart > 0 ? `<div class="cdphone">${n <= 3 ? n : '🎲'}</div>` : '';
        if (pcd.__h !== h) { pcd.__h = h; pcd.innerHTML = h; }
        const terms = $('#terms'); if (terms) terms.style.visibility = toStart > 0 ? 'hidden' : 'visible';
      }
      if (bar) {
        const shown = toStart > 0 ? t.time : left;
        bar.firstElementChild.style.width = (100 * shown / t.time) + '%';
        bar.classList.toggle('warn', shown <= 10);
        txt.textContent = fmtSecs(shown);
        const d = player(t.describer);
        if (d && d.devs.includes(dev) && shown <= 10 && toStart <= 0 && !buzzed.has('w' + t.n)) { buzzed.add('w' + t.n); navigator.vibrate?.(200); }
      }
    }
    midnight(now);
  }

  // De klok loopt alleen als er iets aftelt, en dan één keer per seconde (precies als het getal verspringt)
  function schedule() {
    clearTimeout(tickTimer);
    if (!S || document.hidden) return;
    const now = hostNow(), t = S.turn;
    let d = Infinity;
    const toNext = ms => { if (ms > 0) d = Math.min(d, ms % 1000 || 1000); };
    if (S.phase === 'play' && t && t.state === 'playing' && !S.paused) { const r = remaining(t, now); toNext(r.toStart > 0 ? r.toStart : r.left * 1000); }
    if (S.mid) { const left = S.mid.at - now; if (left > 60000) d = Math.min(d, left - 60000); else toNext(left); }
    if (d < Infinity) tickTimer = setTimeout(() => { tickUI(); schedule(); }, Math.max(40, d + 15));
  }

  // ───────── Accu: het scherm blijft alleen aan als je zelf aan de beurt bent ─────────
  const alwaysOn = () => !!store('altijdAan');
  function updateAwake() {
    const t = S?.turn, d = t && player(t.describer);
    const myTurn = S?.phase === 'play' && !S.paused && !!d && d.devs.includes(dev) && t.state !== 'scored';
    setAwake(alwaysOn() || myTurn || !!S?.mid);
  }
  function awakeHTML() {
    return `<button class="awake" data-act="awake">${alwaysOn() ? '☀️ Scherm blijft altijd aan' : '🔋 Spaarstand: je scherm mag uit tot jij aan de beurt bent'} <u>wijzig</u></button>`;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); clearTimeout(tickTimer); return; }
    room?.wake(hiddenAt ? Date.now() - hiddenAt : 0);
    render();
  });

  let midShown = '';
  function midnight(now) {
    const el = $('#ovl');
    const m = S?.mid;
    let h = '';
    if (m) {
      const left = m.at - now;
      if (m.cele || left <= 0) h = `<div class="midnight"><div><div class="msg">Gelukkig nieuwjaar!<span class="y">${m.year}</span></div><div class="sub">🥂 Proost!</div></div></div>`;
      else if (left <= 10500) h = `<div class="midnight"><div><div class="msg">Nog even…</div><div class="n"><span>${Math.min(10, Math.ceil(left / 1000))}</span></div></div></div>`;
      else if (left <= 60000) h = `<div class="midnight-banner">🎆 Nog ${Math.ceil(left / 1000)} sec tot ${m.year}!</div>`;
    }
    if (h !== midShown) {
      const wasCele = midShown.includes('nieuwjaar');
      midShown = h; el.innerHTML = h;
      if (h.includes('nieuwjaar') && !wasCele) { navigator.vibrate?.([300, 100, 300, 100, 600]); fx.show(8, 3); fx.confetti(120); }
      else if (h.includes('class="n"')) navigator.vibrate?.(60);
    }
  }

  // ───────── Klikken ─────────
  root.addEventListener('click', ev => {
    const a = ev.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act, pid = a.dataset.pid;
    const t = S?.turn;
    switch (act) {
      case 'claim': {
        const p = player(pid); if (!p) break;
        const on = !isMine(p);
        pendingClaim[pid] = { on, until: Date.now() + 4000 };
        send(on ? 'claim' : 'unclaim', { pid });
        if (on) navigator.vibrate?.(30);
        break;
      }
      case 'takeover': pendingClaim[pid] = { on: true, until: Date.now() + 4000 }; send('claim', { pid }); toast('Jij neemt de beurt over 👍'); break;
      case 'done': store('ready_' + code, 1); view = 'main'; fx.confetti(60); break;
      case 'who': view = 'who'; break;
      case 'newForm': form = { kind: 'new', name: '', age: '', avatar: AVATARS[Math.floor(Math.random() * 16)], interests: [] }; break;
      case 'profile': { const p = player(pid); if (p) form = { kind: 'profile', pid, name: p.name, avatar: p.avatar, interests: [...p.interests] }; break; }
      case 'fAv': readForm(); form.avatar = a.dataset.av; break;
      case 'fInt': { readForm(); const k = a.dataset.key; form.interests = form.interests.includes(k) ? form.interests.filter(x => x !== k) : [...form.interests, k]; break; }
      case 'fCancel': form = null; break;
      case 'fSave': {
        readForm();
        if (!form.name.trim()) { toast('Vul je naam in 🙂'); return; }
        if (form.kind === 'new') {
          const age = Number(form.age);
          if (!age || age < 1 || age > 110) { toast('Vul je leeftijd in'); return; }
          send('newPlayer', { name: form.name.trim(), age, avatar: form.avatar, interests: form.interests });
          store('ready_' + code, 1); view = 'main';
          toast('Welkom! 🎉');
        } else {
          send('profile', { pid: form.pid, name: form.name.trim(), avatar: form.avatar, interests: form.interests });
          toast('Opgeslagen ✔');
        }
        form = null;
        break;
      }
      case 'start': send('start'); navigator.vibrate?.(40); break;
      case 'mark': {
        if (!t) break;
        const i = Number(a.dataset.i);
        const v = !okOf(t, i);
        pendingOk[t.n + ':' + i] = { v, until: Date.now() + 3500 };
        send('mark', { i, ok: v });
        navigator.vibrate?.(v ? 35 : 15);
        if (v) { const r = a.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, null, 30, 0.6); }
        break;
      }
      case 'picOk': {
        // Even op slot na een tik, zodat een enthousiaste dubbeltik niet het volgende plaatje goedrekent
        if (!t || Date.now() < pics.lock) break;
        const i = Number(a.dataset.i);
        if (okOf(t, i)) break;
        pics.lock = Date.now() + 700;
        pendingOk[t.n + ':' + i] = { v: true, until: Date.now() + 3500 };
        send('mark', { i, ok: true });
        navigator.vibrate?.([30, 40, 60]);
        const r = a.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, null, 60, 0.9);
        break;
      }
      case 'picSkip': if (t && Date.now() >= pics.lock) { pics.skipped.push(Number(a.dataset.i)); pics.lock = Date.now() + 400; } break;
      case 'awake': store('altijdAan', alwaysOn() ? 0 : 1); break;
      case 'finish': send('finish'); break;
      case 'confirm': send('confirm'); break;
      case 'bonus': send('bonus', { value: Number(a.dataset.v) }); break;
      case 'next': send('next'); break;
      default: return;
    }
    render(true);
  });

  function readForm() {
    if (!form) return;
    const n = $('#fName'); if (n) form.name = n.value;
    const a = $('#fAge'); if (a) form.age = a.value;
  }

  window.__ttkPlayer = { get S() { return S; }, dev };
  render();
  connect();

  // ───────── Code invullen (zonder link) ─────────
  function renderJoin() {
    ph.innerHTML = `<div class="ph-head"><div class="logo"><span class="t1">Tik</span> <span class="t2">Tak</span> <span class="t3">Knal!</span></div></div>
      <div class="panel card center"><div style="font-size:4rem">📱</div><h1>Doe mee!</h1><p class="muted">Vul de code in die op de TV staat.</p>
      <input class="code-input" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="ABCDE">
      <button class="btn gold big" style="width:100%;margin-top:14px" id="go">Meedoen 🎉</button></div>
      <p class="muted center" style="font-size:.8rem"><a style="color:inherit" href="fotos.html" target="_blank" rel="noopener">📷 Makers van de foto's</a></p>`;
    const go = () => { const v = $('#code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length === 5) location.href = '?g=' + v; else toast('De code heeft 5 tekens'); };
    $('#go').onclick = go;
    $('#code').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }
}
