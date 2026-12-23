import { REDUCED } from '../shared/dom.js';

export const fire = (function () {
  const canvas = document.getElementById('fireCanvas'), ctx = canvas.getContext('2d');
  let W, H, cx, cy, run = true, raf = 0;
  function resize() {
    W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; cx = W / 2; cy = H / 2;
    ctx.fillStyle = '#050308'; ctx.fillRect(0, 0, W, H);
  }
  resize(); window.addEventListener('resize', resize);
  const COLORS = [[255,255,255],[255,200,210],[255,100,130],[220,40,70],[180,10,30],[120,0,20]];
  const randColor = bright => bright ? COLORS[Math.floor(Math.random() * 3)] : COLORS[2 + Math.floor(Math.random() * 4)];
  const cache = {};
  function sprite(c, bright, soft) {
    const k = c.join(',') + (bright ? 'b' : '') + (soft ? 's' : '');
    if (cache[k]) return cache[k];
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), r = c[0], gg = c[1], b = c[2];
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (soft) {
      grd.addColorStop(0, `rgba(${r},${gg},${b},1)`); grd.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    } else {
      grd.addColorStop(0, bright ? 'rgba(255,255,255,1)' : `rgba(${r},${gg},${b},1)`);
      grd.addColorStop(.14, `rgba(${r},${gg},${b},.9)`);
      grd.addColorStop(.3, `rgba(${r},${gg},${b},.35)`);
      grd.addColorStop(.6, `rgba(${r},${gg},${b},.08)`);
      grd.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    }
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return (cache[k] = s);
  }
  function blit(c, bright, soft, x, y, rad, a) {
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.drawImage(sprite(c, bright, soft), x - rad, y - rad, rad * 2, rad * 2);
  }
  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = cx + (Math.random() - .5) * W * .18;
      this.y = cy + (init ? (Math.random() - .5) * H * .6 : H * .25 + Math.random() * H * .15);
      this.vx = (Math.random() - .5) * 1.4; this.vy = -(Math.random() * 3.5 + 1.2);
      this.life = 0; this.maxLife = Math.random() * 100 + 60;
      this.size = Math.random() * 18 + 4; this.bright = Math.random() < .25; this.color = randColor(this.bright);
      this.wobble = (Math.random() - .5) * .08; this.expand = Math.random() < .5;
    }
    update() {
      this.life++; this.x += this.vx + Math.sin(this.life * .06) * .7; this.y += this.vy; this.vy *= .985; this.vx += this.wobble;
      this.vx += (cx - this.x) * .0015;
      if (this.life >= this.maxLife) this.reset(false);
    }
    draw() {
      const t = this.life / this.maxLife, a = t < .2 ? t / .2 : 1 - (t - .2) / .8;
      const sz = this.expand ? this.size * (1 + t * .5) : this.size * (1 - t * .3);
      blit(this.color, this.bright, false, this.x, this.y, sz * 2.6, a * .9);
    }
  }
  class Streak {
    constructor(side) { this.side = side; this.reset(); }
    reset() {
      this.x = cx + this.side * (W * .04 + Math.random() * W * .12); this.y = cy + (Math.random() - .5) * H * .22;
      this.vx = this.side * (Math.random() * 3 + 1.5); this.vy = (Math.random() - .5) * 1.2 - .6;
      this.life = 0; this.maxLife = Math.random() * 50 + 30; this.size = Math.random() * 10 + 3; this.color = randColor(Math.random() < .3);
    }
    update() { this.life++; this.x += this.vx; this.y += this.vy; this.vx *= .96; if (this.life >= this.maxLife) this.reset(); }
    draw() {
      const t = this.life / this.maxLife, a = t < .15 ? t / .15 : 1 - (t - .15) / .85;
      blit(this.color, false, false, this.x, this.y, this.size * (1 - t * .5) * 3.5, a * .8);
    }
  }
  class Spark {
    constructor() { this.reset(); }
    reset() {
      this.x = cx + (Math.random() - .5) * W * .35; this.y = cy + H * .18 + Math.random() * H * .08;
      this.vx = (Math.random() - .5) * 4; this.vy = Math.random() * -2.5 - .5;
      this.life = 0; this.maxLife = Math.random() * 30 + 15; this.size = Math.random() * 3 + 1;
    }
    update() { this.life++; this.x += this.vx; this.y += this.vy; this.vy += .1; if (this.life >= this.maxLife) this.reset(); }
    draw() {
      const t = this.life / this.maxLife, a = t < .2 ? t / .2 : 1 - (t - .2) / .8;
      ctx.globalAlpha = a * .9; ctx.fillStyle = '#ffc2d4';
      const r = this.size * (1 - t * .7); ctx.fillRect(this.x - r, this.y - r, r * 2, r * 2);
    }
  }
  class Wisp {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = cx + (Math.random() - .5) * W * .25; this.y = init ? cy - Math.random() * H * .4 : cy - H * .1;
      this.vx = (Math.random() - .5) * .8; this.vy = -(Math.random() * 1.2 + .4);
      this.life = 0; this.maxLife = Math.random() * 120 + 80; this.size = Math.random() * 40 + 20;
    }
    update() { this.life++; this.x += this.vx + Math.sin(this.life * .03) * .5; this.y += this.vy; this.vy *= .992; if (this.life >= this.maxLife) this.reset(false); }
    draw() {
      const t = this.life / this.maxLife, a = t < .1 ? t / .1 : (1 - (t - .1) / .9) * .12;
      blit([150, 30, 120], false, true, this.x, this.y, this.size * (1 + t * .8), a);
    }
  }
  const particles = Array.from({ length: 70 }, () => new Particle());
  const streaks = Array.from({ length: 18 }, () => { const s = new Streak(Math.random() < .5 ? -1 : 1); s.life = Math.floor(Math.random() * s.maxLife); return s; });
  const sparks = Array.from({ length: 26 }, () => { const s = new Spark(); s.life = Math.floor(Math.random() * s.maxLife); return s; });
  const wisps = Array.from({ length: 9 }, () => new Wisp());
  let phase = 0;
  function orb() {
    phase += .035;
    const pulse = .85 + Math.sin(phase) * .15, radius = Math.min(W, H) * .09 * pulse;
    blit([224, 36, 94], false, true, cx, cy, radius * 5, .16);
    blit([255, 200, 215], true, false, cx, cy, radius * 1.6, .85);
  }
  function loop() {
    if (!run) return;
    raf = requestAnimationFrame(loop);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(5, 3, 8, .36)';
    ctx.fillRect(0, 0, W, H);
    for (const w of wisps) { w.update(); w.draw(); }
    for (const s of streaks) { s.update(); s.draw(); }
    for (const p of particles) { p.update(); p.draw(); }
    for (const s of sparks) { s.update(); s.draw(); }
    orb();
    ctx.globalAlpha = 1;
  }
  loop();
  if (REDUCED) { run = false; cancelAnimationFrame(raf); }
  return { stop() { run = false; cancelAnimationFrame(raf); } };
})();
