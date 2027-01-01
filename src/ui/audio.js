// Geluid op het hoofdscherm: stemclips (ElevenLabs), met de ingebouwde spraak van de
// browser als terugvaloptie (voor nieuwe namen), plus synthetische geluidseffecten.

export const LINES = {
  intro: 'Welkom bij Tik Tak Knal, het oudejaars-raadspel! Pak je telefoon, scan de code en doe mee!',
  teams: 'De teams zijn bekend! Laat het feest maar beginnen.',
  gameStart: 'Daar gaan we! Veel plezier, en knallen maar!',
  go: 'Raden maar!',
  tenLeft: 'Nog tien seconden!',
  timeUp: 'Tijd is om!',
  allDone: 'Alles geraden! Wat een knaller!',
  die0: 'De dobbelsteen zegt nul. Geluk gehad, alles telt!',
  die1: 'De dobbelsteen zegt één. Er gaat er eentje af.',
  die2: 'Oei! De dobbelsteen zegt twee. Er gaan er twee af.',
  dieKid: 'Voor de kleintjes telt de dobbelsteen niet. Alles telt!',
  score0: 'Ach, nul punten. Volgende keer beter!',
  score1: 'Eén punt. Elk punt telt!',
  score2: 'Twee punten. Lekker bezig!',
  score3: 'Drie punten. Goed gedaan!',
  score4: 'Vier punten. Wat een team!',
  score5: 'Vijf punten! Fantastisch!',
  bonusSom: 'Rekenbonus! Weet jij het antwoord?',
  bonusTel: 'Telspelletje! Hoeveel zie je er?',
  bonusRight: 'Goed zo! Een bonuspunt!',
  bonusWrong: 'Bijna! Probeer het nog eens.',
  bonusMiss: 'Knap geprobeerd! Volgende keer lukt het vast.',
  close: 'Het wordt spannend, we zijn bijna bij de finish!',
  pause: 'Even pauze! Tijd voor een oliebol.',
  resume: 'We gaan weer verder!',
  skipped: 'Deze beurt slaan we over.',
  win: 'En we hebben een winnaar! Gefeliciteerd, wat een kanjers!',
  newPlayer: 'Er doet een nieuwe speler mee. Welkom!',
  midnightSoon: 'Let op, let op! Nog één minuut tot het nieuwe jaar!',
  c10: 'Tien!', c9: 'Negen!', c8: 'Acht!', c7: 'Zeven!', c6: 'Zes!', c5: 'Vijf!', c4: 'Vier!', c3: 'Drie!', c2: 'Twee!', c1: 'Eén!',
  happyNewYear: 'Gelukkig nieuwjaar! Proost op een fantastisch tweeduizend zevenentwintig!',
  solo: 'Ieder voor zich! Elk punt is voor jou alleen.',
  allGuess: 'En iedereen mag meeraden!',
  helpPoint: 'En een punt voor de helper!'
};

export function turnLine(name, kid) { return kid ? `${name}, jij bent aan de beurt! Kijk maar naar de plaatjes.` : `${name}, jij mag uitleggen!`; }
export function joinLine(name) { return `${name} is erbij!`; }
export function teamLine(teamName) { return `${teamName} zijn aan de beurt!`; }
// Wie alleen speelt
export function guessLine(name) { return `${name}, jij mag raden!`; }
export function winSoloLine(name) { return `${name} heeft gewonnen! Gefeliciteerd!`; }
export function winTeamLine(teamName) { return `${teamName} hebben gewonnen! Gefeliciteerd!`; }

export class Sound {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.manifest = null;
    this.queue = [];
    this.playing = false;
    this.voice = true;
    this.volume = 0.9;
    this.lastPop = 0;
  }

  async unlock() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (!this.manifest) {
      try { this.manifest = await (await fetch('audio/manifest.json', { cache: 'no-cache' })).json(); } catch { this.manifest = { clips: {} }; }
      // alvast de belangrijkste clips laden
      Object.keys(this.manifest.clips || {}).forEach(k => this.load(k));
    }
    // spraak van de browser "wakker maken"
    try { speechSynthesis.getVoices(); } catch { /* */ }
  }

  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }

  has(key) { return !!this.manifest?.clips?.[key]; }

  load(key) {
    if (this.buffers.has(key)) return Promise.resolve(this.buffers.get(key));
    if (this.loading.has(key)) return this.loading.get(key);
    const file = this.manifest?.clips?.[key];
    if (!file || !this.ctx) return Promise.resolve(null);
    const p = fetch('audio/' + file).then(r => r.arrayBuffer()).then(b => this.ctx.decodeAudioData(b)).then(buf => { this.buffers.set(key, buf); return buf; }).catch(() => null);
    this.loading.set(key, p);
    return p;
  }

  // Zet een zin in de wachtrij: clip als die bestaat, anders browserspraak.
  say(key, text, { priority = false } = {}) {
    if (!this.voice) return;
    if (priority) this.queue = [];
    if (this.queue.length > 3) this.queue.shift();
    this.queue.push({ key, text: text ?? LINES[key] });
    this.pump();
  }

  stopSpeech() { this.queue = []; try { speechSynthesis.cancel(); } catch { /* */ } this.current?.stop?.(); }

  async pump() {
    if (this.playing) return;
    const item = this.queue.shift();
    if (!item) return;
    this.playing = true;
    try {
      if (item.key && this.has(item.key) && this.ctx) {
        const buf = await this.load(item.key);
        if (buf) { await this.playBuffer(buf, 1); }
        else await this.speak(item.text);
      } else if (item.text) {
        await this.speak(item.text);
      }
    } catch { /* */ }
    this.playing = false;
    this.pump();
  }

  playBuffer(buf, gain = 1) {
    return new Promise(res => {
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain(); g.gain.value = gain;
      src.buffer = buf; src.connect(g); g.connect(this.master);
      src.onended = () => res();
      this.current = src;
      src.start();
      setTimeout(res, (buf.duration + 0.5) * 1000);
    });
  }

  speak(text) {
    return new Promise(res => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'nl-NL';
        const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('nl'));
        if (v) u.voice = v;
        u.rate = 1.02; u.pitch = 1.05; u.volume = this.volume;
        u.onend = () => res(); u.onerror = () => res();
        speechSynthesis.speak(u);
        setTimeout(res, 2000 + text.length * 90);
      } catch { res(); }
    });
  }

  // ───── geluidseffecten (synthetisch of als bestand) ─────
  sfx(name) {
    if (!this.ctx) return;
    if (this.has('sfx_' + name)) {
      if (name === 'pop') { const now = performance.now(); if (now - this.lastPop < 260) return; this.lastPop = now; }
      const vol = name === 'pop' ? 0.35 + Math.random() * 0.3 : ({ fanfare: 0.6, buzzer: 0.4, ding: 1, drum: 0.9 })[name] ?? 0.8;
      const rate = name === 'pop' ? 0.8 + Math.random() * 0.45 : 1;
      this.load('sfx_' + name).then(b => b && this.playFx(b, vol, rate));
      return;
    }
    const t = this.ctx.currentTime;
    const o = (type, f, start, dur, vol = .3, f2) => {
      const osc = this.ctx.createOscillator(); const g = this.ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t + start);
      if (f2) osc.frequency.exponentialRampToValueAtTime(f2, t + start + dur);
      g.gain.setValueAtTime(0.0001, t + start); g.gain.exponentialRampToValueAtTime(vol, t + start + .015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
      osc.connect(g); g.connect(this.master); osc.start(t + start); osc.stop(t + start + dur + .05);
    };
    const noise = (start, dur, vol = .25, freq = 1800, q = .8) => {
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      const g = this.ctx.createGain(); g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(this.master); src.start(t + start);
    };
    switch (name) {
      case 'tick': o('square', 1400, 0, .05, .12); break;
      case 'ding': o('sine', 988, 0, .25, .35); o('sine', 1480, .09, .4, .3); break;
      case 'buzzer': o('sawtooth', 150, 0, .8, .35, 110); o('square', 75, 0, .8, .15); break;
      case 'fanfare': [523, 659, 784, 1047].forEach((f, i) => o('triangle', f, i * .11, .35 + (i === 3 ? .5 : 0), .3)); break;
      case 'drum': for (let i = 0; i < 14; i++) noise(i * .07, .06, .3, 300 + i * 30, 1.2); noise(1.0, .3, .5, 220, .7); break;
      case 'pop': { const now = performance.now(); if (now - this.lastPop < 90) return; this.lastPop = now; noise(0, .35, .22, 900 + Math.random() * 1600, .6); break; }
      case 'whoosh': noise(0, .6, .18, 600, .4); break;
      case 'click': o('triangle', 700, 0, .06, .15); break;
      case 'sad': o('triangle', 392, 0, .3, .25); o('triangle', 330, .25, .3, .25); o('triangle', 262, .5, .6, .25); break;
      default: break;
    }
  }

  playFx(buf, vol = .8, rate = 1) {
    const src = this.ctx.createBufferSource(); const g = this.ctx.createGain(); g.gain.value = vol;
    src.buffer = buf; src.playbackRate.value = rate; src.connect(g); g.connect(this.master); src.start();
  }
}
