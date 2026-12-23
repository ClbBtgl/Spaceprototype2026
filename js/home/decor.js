import { $ } from '../shared/dom.js';

const SPOTS = [[8,14],[18,32],[30,8],[46,20],[62,10],[78,26],[90,12],[12,48],[88,44],[24,62],[72,60],[40,72],[58,80],[10,82],[90,78],[50,50],[34,40],[68,40]];

export function initGlitter() {
  const box = $('glitter');
  SPOTS.forEach(([x, y], i) => {
    const t = document.createElement('span');
    t.className = 'tw' + (i % 5 === 0 ? ' big' : '') + (i % 4 === 3 ? ' cy' : '');
    t.style.setProperty('--z', (i % 5 === 0 ? 34 : Math.random() * 12 + 10) + 'px');
    t.style.left = x + (Math.random() - .5) * 4 + '%';
    t.style.top = y + (Math.random() - .5) * 4 + '%';
    t.style.setProperty('--d', (Math.random() * 2.2 + 2.2).toFixed(2) + 's');
    t.style.setProperty('--dl', (Math.random() * 4).toFixed(2) + 's');
    box.appendChild(t);
  });
  const glow = document.createElement('span');
  glow.className = 'title-glow';
  document.querySelector('.title').appendChild(glow);
}

export function initTilt() {
  const wrap = $('winWrap');
  let raf = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', e => {
    tx = (e.clientX / window.innerWidth - .5) * 2;
    ty = (e.clientY / window.innerHeight - .5) * 2;
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      wrap.style.setProperty('--ry', (tx * 6).toFixed(2) + 'deg');
      wrap.style.setProperty('--rx', (-ty * 5).toFixed(2) + 'deg');
    });
  }, { passive: true });
}
