import { $, mk, REDUCED } from '../shared/dom.js';
import { burstFrom } from '../shared/effects.js';
import { openLetter, initialOf } from './letters.js';
import { isPanelOpen, togglePanel } from './friends.js';

const TILTS = [-2, 1.4, -1, 2.2, 1, -1.8, 1.8];

function note(friend, index, n) {
  const el = mk('button', 'note' + (n % 3 === 1 ? ' dark' : ''));
  el.type = 'button';
  el.style.setProperty('--r', TILTS[n % TILTS.length] + 'deg');
  el.style.setProperty('--c', n % 4);
  const avatar = mk('span', 'note-av', initialOf(friend));
  if (friend.avatar) {
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => img.remove();
    img.src = friend.avatar;
    avatar.appendChild(img);
  }
  el.append(avatar, mk('span', 'note-name', friend.nombre), mk('span', 'note-alias', friend.alias), mk('span', 'note-text', friend.dedicatoria));
  el.addEventListener('click', e => { burstFrom(el, e); openLetter(index); });
  return el;
}

export function buildWall(friends, visible) {
  if (!visible) return;
  const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    target.classList.add('in');
    setTimeout(() => target.classList.add('done'), 1000);
  }), { threshold: .1 });

  let n = 0;
  friends.forEach((f, index) => {
    if (f.oculto) return;
    const el = note(f, index, n++);
    $('wall-grid').appendChild(el);
    seen.observe(el);
  });
  $('wall-count').textContent = n;
  $('muro').hidden = !n;
  $('fp-wall').hidden = !n;
  $('fp-wall').addEventListener('click', () => {
    if (isPanelOpen()) togglePanel();
    $('muro').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  });
}
