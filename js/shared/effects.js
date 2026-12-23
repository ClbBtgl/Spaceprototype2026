import { $, REDUCED } from './dom.js';

const MAX_TRAIL = 18;
let glyphs = ['✦'];
let falling = false;
let trailCount = 0;
let lastTrail = 0;

export function setTrail(list, fall = false) {
  glyphs = list;
  falling = fall;
}

export function spawnTrail(x, y, big) {
  if (trailCount >= MAX_TRAIL) return;
  trailCount++;
  const t = document.createElement('span');
  t.className = 'trail';
  t.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
  t.style.left = x + 'px';
  t.style.top = y + 'px';
  t.style.fontSize = (big ? Math.random() * 14 + 12 : Math.random() * 8 + 8) + 'px';
  const spread = falling ? (big ? 150 : 14) : (big ? 120 : 40);
  const drop = falling
    ? (big ? Math.random() * 90 + 40 : Math.random() * 50 + 30)
    : (big ? (Math.random() - 0.5) * 120 : Math.random() * 40 + 10);
  t.style.setProperty('--dx', (Math.random() - 0.5) * spread + 'px');
  t.style.setProperty('--dy', drop + 'px');
  document.body.appendChild(t);
  setTimeout(() => { t.remove(); trailCount--; }, 900);
}

export function burst(x, y, count = 8) {
  for (let i = 0; i < count; i++) spawnTrail(x, y, true);
}

export function burstFrom(el, e) {
  const r = el.getBoundingClientRect();
  if (e?.detail) burst(e.clientX, e.clientY);
  else burst(r.left + r.width / 2, r.top + r.height / 2);
}

export function initTrail() {
  window.addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - lastTrail < 90) return;
    lastTrail = now;
    spawnTrail(e.clientX, e.clientY, false);
  }, { passive: true });
}

export function initSparkles(list, count) {
  const box = $('sparkles');
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'sp';
    s.textContent = list[Math.floor(Math.random() * list.length)];
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = (Math.random() * 14 + 8).toFixed(0) + 'px';
    s.style.setProperty('--d', (Math.random() * 16 + 14).toFixed(1) + 's');
    s.style.setProperty('--x', ((Math.random() - 0.5) * 140).toFixed(0) + 'px');
    s.style.setProperty('--o', (Math.random() * 0.5 + 0.25).toFixed(2));
    s.style.animationDelay = '-' + (Math.random() * 28).toFixed(1) + 's';
    box.appendChild(s);
  }
}

export function scramble(el, target, dur) {
  if (REDUCED) { el.textContent = target; return; }
  const chars = '▓▒░#@%&*+x01/\\<>';
  const t0 = performance.now();
  (function step(now) {
    const k = Math.min(1, (now - t0) / dur);
    const fixed = Math.floor(target.length * k);
    let out = target.slice(0, fixed);
    for (let i = fixed; i < target.length; i++) out += target[i] === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)];
    el.textContent = out;
    if (k < 1) requestAnimationFrame(step); else el.textContent = target;
  })(t0);
}
