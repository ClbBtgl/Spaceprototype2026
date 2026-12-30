import { mk, REDUCED } from '../shared/dom.js';
import { playTv } from './tv.js';

const rnd = (min, max) => min + Math.random() * (max - min);
const pick = list => list[Math.floor(Math.random() * list.length)];

let layer = null, stopTv = () => {};
let timers = [], moves = [];

function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

function move(el, frames, options) {
  if (el) moves.push(el.animate(frames, options));
}

function spots() {
  const cols = window.innerWidth < 700 ? 3 : 6, rows = window.innerWidth < 700 ? 6 : 4;
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    cells.push({ x: (c + rnd(.3, .7)) / cols * 100, y: (r + rnd(.3, .7)) / rows * 100 });
  }
  return cells.sort(() => Math.random() - .5);
}

function place(el, { x, y }, delay) {
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.setProperty('--dl', delay + 'ms');
  layer.append(el);
}

function flyApart(parts, box, dx, dy, turn, ms) {
  parts.forEach(({ el, pseudo }) => {
    const r = el.getBoundingClientRect();
    const origin = pseudo ? '50% 50%' : (box.x - r.left) + 'px ' + (box.y - r.top) + 'px';
    const at = (x, y, t, s, offset) => ({ translate: x + 'px ' + y + 'px', rotate: t + 'deg', scale: s, transformOrigin: origin, offset });
    move(el, [
      at(0, 0, 0, 1, 0), at(dx * .3, dy * .3, -turn * .4, 1.02, .12), at(dx, dy, turn, .86, .45),
      at(dx * 1.15, dy * .7, -turn * .8, .9, .8), at(0, 0, 0, 1, .9), at(0, 0, 0, 1, 1)
    ], { duration: ms, easing: 'ease-in-out', pseudoElement: pseudo });
  });
}

function glitchBurst(ms) {
  const slices = mk('div', 'cz-slices');
  layer.append(slices);
  const tick = () => slices.replaceChildren(...Array.from({ length: 9 }, (_, i) => {
    const el = mk('i', i < 6 ? 'cz-slice' : 'cz-block');
    el.style.top = rnd(0, 98) + '%';
    el.style.left = (i < 6 ? rnd(-12, 12) : rnd(0, 90)) + '%';
    el.style.setProperty('--h', rnd(.6, 6) + 'vh');
    el.style.setProperty('--hue', pick([110, 170, 230]) + 'deg');
    el.style.setProperty('--tone', pick(['#00e5ff', '#ff2d6f', '#2f6bff', '#0c0f1a']));
    return el;
  }));
  tick();
  const timer = setInterval(tick, 110);
  timers.push(timer);
  later(() => { clearInterval(timer); slices.remove(); }, ms);
  const split = (x, skew, cut) => ({ translate: x + 'px 0', transform: 'skewX(' + skew + 'deg)', clipPath: cut, filter: 'drop-shadow(' + -x + 'px 0 #ff2d6f) drop-shadow(' + x + 'px 0 #00e5ff)' });
  move(document.querySelector('.window'), [
    split(7, 0, 'inset(-5%)'), split(-12, 3, 'inset(8% -5% 0 -5%)'), split(9, -2, 'inset(-5%)'),
    split(-6, 0, 'inset(-5% -5% 16% -5%)'), split(14, 2, 'inset(-5%)'), split(-7, 0, 'inset(-5%)')
  ], { duration: ms, easing: 'steps(1)' });
}

function collapse({ words, things, finale }, ms) {
  const get = s => document.querySelector(s);
  const main = get('.main'), quote = get('.quote'), head = get('.about-head'), stickers = get('.stickers'), strip = get('.marquee');
  const m = main.getBoundingClientRect(), h = head.getBoundingClientRect(), s = strip.getBoundingClientRect(), side = get('.side').getBoundingClientRect();
  const x = m.left + m.width / 2, small = window.innerWidth < 821 ? .3 : 1;
  flyApart([{ el: main, pseudo: '::before' }, { el: quote }], { x, y: (m.top + h.top - 14) / 2 }, -90 * small, -60, -13, ms);
  flyApart([{ el: main, pseudo: '::after' }, { el: head }, { el: stickers }], { x, y: (h.top + s.top - 14) / 2 }, -50 * small, 70, 11, ms);
  flyApart([{ el: get('.side') }], { x: side.left + side.width / 2, y: side.top + side.height / 2 }, 110 * small, 20, 16, ms);
  flyApart([{ el: strip }], { x, y: s.top + s.height / 2 }, 60 * small, 60, -8, ms);

  layer.append(mk('div', 'cz-lines'));
  const cells = spots();
  words.forEach((word, i) => {
    const el = mk('span', 'cz-sfx', word);
    el.style.setProperty('--r', rnd(-22, 22) + 'deg');
    place(el, cells[i % cells.length], 300 + i * (ms * .55 / words.length));
  });
  for (let i = 0; i < 16; i++) {
    const el = mk('span', 'cz-thing', things[i % things.length] + '\uFE0E');
    el.style.setProperty('--z', rnd(60, 150) + 'px');
    el.style.setProperty('--dir', i % 2 ? 1 : -1);
    el.style.setProperty('--d', rnd(1.4, 2.4) + 's');
    place(el, { x: 50, y: rnd(0, 85) }, 200 + i * ms * .035);
  }
  [[.03, 450], [.27, 600], [.5, 500], [.72, 650]].forEach(([at, length]) => later(() => glitchBurst(length), ms * at));
  later(() => layer.append(mk('div', 'cz-finale', finale)), ms * .84);
}

export function stopCrazy() {
  if (!layer) return;
  timers.forEach(clearTimeout);
  moves.forEach(a => a.cancel());
  timers = [];
  moves = [];
  stopTv();
  stopTv = () => {};
  document.documentElement.classList.remove('crazy-on');
  const old = layer;
  layer = null;
  old.classList.add('out');
  setTimeout(() => old.remove(), 400);
}

export function startCrazy(version, config) {
  if (layer || REDUCED || !config) return;
  const ms = config.seconds * 1000;
  layer = mk('div', 'crazy-layer cz-' + version);
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  document.documentElement.classList.add('crazy-on');
  if (version === 'v1') stopTv = playTv(layer, config, ms); else collapse(config, ms);
  later(stopCrazy, ms);
}
