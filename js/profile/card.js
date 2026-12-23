import { $, mk } from '../shared/dom.js';
import { burstFrom } from '../shared/effects.js';

export function buildCard(rows, version) {
  $('id-ver').textContent = version;
  const box = $('id-rows');
  box.style.setProperty('--dt', rows.some(([label]) => label.length > 7) ? '74px' : '46px');
  box.replaceChildren(...rows.map(([label, value], i) => {
    const row = mk('div', 'id-row');
    row.style.setProperty('--i', i);
    row.append(mk('dt', '', label), mk('dd', '', value));
    return row;
  }));
}

export function setFlip(on) {
  $('flip').classList.toggle('on', on);
  $('flip').setAttribute('aria-pressed', String(on));
  $('flip-back').setAttribute('aria-hidden', String(!on));
}

export function initCard() {
  const el = $('flip'), img = $('avatar-img');
  const toggle = () => setFlip(!el.classList.contains('on'));
  el.addEventListener('click', e => { toggle(); burstFrom(el, e); });
  el.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) toggle();
  });

  const syncGlitch = () => img.parentElement.style.setProperty('--av', img.naturalWidth ? `url("${img.currentSrc}")` : 'none');
  img.addEventListener('load', syncGlitch);
  img.addEventListener('error', syncGlitch);
}
