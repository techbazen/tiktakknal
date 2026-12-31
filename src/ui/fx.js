// Vuurwerk en confetti op een canvas over het scherm.
const COLORS = ['#ffd166', '#ff4d8d', '#4cc9f0', '#5ef0a6', '#9b5de5', '#ffffff', '#ff9f1c'];

export class Fireworks {
  // maxDpr: scherpte van het canvas (op telefoons lager, dat scheelt accu)
  constructor(canvas, { maxDpr = 2 } = {}) {
    this.c = canvas;
    this.maxDpr = maxDpr;
    this.running = false;
    this._ambient = 0;
    this.ctx = canvas.getContext('2d');
    this.parts = [];
    this.rockets = [];
    this.last = performance.now();
    this.onSound = null;
    this.resize();
    this.c.style.visibility = 'hidden';
    addEventListener('resize', () => this.resize());
  }

  // Gemiddeld aantal pijlen per seconde op de achtergrond
  get ambient() { return this._ambient; }
  set ambient(v) { this._ambient = v; if (v > 0) this.wake(); }

  // De tekenlus draait alleen als er iets te zien is; anders kost het onnodig stroom
  wake() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.c.style.visibility = 'visible';
    requestAnimationFrame(t => this.loop(t));
  }

  resize() {
    const dpr = Math.min(this.maxDpr, devicePixelRatio || 1);
    this.w = innerWidth; this.h = innerHeight;
    this.c.width = this.w * dpr; this.c.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  launch(x = Math.random() * this.w, color) {
    const tx = x + (Math.random() - .5) * this.w * .2;
    const ty = this.h * (.12 + Math.random() * .35);
    this.rockets.push({ x, y: this.h + 10, tx, ty, vx: (tx - x) / 60, vy: -(this.h + 10 - ty) / 60, color: color || COLORS[Math.floor(Math.random() * COLORS.length)], t: 0 });
    this.wake();
  }

  burst(x, y, color, n = 80, power = 1) {
    const col = color || COLORS[Math.floor(Math.random() * COLORS.length)];
    const col2 = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * .2;
      const sp = (2 + Math.random() * 4.5) * power;
      this.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: .008 + Math.random() * .012, color: Math.random() < .7 ? col : col2, size: 1.5 + Math.random() * 2.2, sparkle: Math.random() < .3 });
    }
    this.wake();
    this.onSound?.('pop');
  }

  confetti(n = 140) {
    for (let i = 0; i < n; i++) {
      this.parts.push({ x: Math.random() * this.w, y: -20 - Math.random() * this.h * .3, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, life: 1, decay: .003 + Math.random() * .003, color: COLORS[Math.floor(Math.random() * COLORS.length)], size: 4 + Math.random() * 5, confetti: true, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 });
    }
    this.wake();
  }

  show(seconds = 4, perSecond = 3) {
    const end = performance.now() + seconds * 1000;
    const tick = () => {
      if (performance.now() > end) return;
      for (let i = 0; i < perSecond / 5; i++) if (Math.random() < perSecond / 5) this.launch();
      this.launch();
      setTimeout(tick, 1000 / perSecond);
    };
    tick();
  }

  loop(t) {
    const dt = Math.min(50, t - this.last); this.last = t;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    if (this.ambient > 0 && Math.random() < this.ambient * dt / 1000) this.launch();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.x += r.vx; r.y += r.vy; r.t++;
      ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(r.x, r.y, 2.5, 0, 7); ctx.fill();
      for (let k = 0; k < 2; k++) this.parts.push({ x: r.x, y: r.y, vx: (Math.random() - .5) * .6, vy: Math.random() * .8, life: .6, decay: .04, color: '#ffcf8a', size: 1.4 });
      if (r.t >= 60) { this.rockets.splice(i, 1); this.burst(r.x, r.y, r.color, 70 + Math.floor(Math.random() * 50)); }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.confetti) { p.vx *= .99; p.rot += p.vr; p.vy = Math.min(p.vy + .02, 3.5); }
      else { p.vx *= .985; p.vy = p.vy * .985 + .045; }
      p.life -= p.decay;
      if (p.life <= 0 || p.y > this.h + 30) { this.parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life) * (p.sparkle && Math.random() < .3 ? .3 : 1);
      ctx.fillStyle = p.color;
      if (p.confetti) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (this.parts.length || this.rockets.length || this._ambient > 0) requestAnimationFrame(tt => this.loop(tt));
    else { this.running = false; this.c.style.visibility = 'hidden'; }
  }
}
