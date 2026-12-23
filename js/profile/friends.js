import { $, mk } from '../shared/dom.js';
import { burstFrom } from '../shared/effects.js';
import { openLetter } from './letters.js';

let open = false;
export const isPanelOpen = () => open;

export function togglePanel() {
  open = !open;
  const panel = $('friends-panel'), btn = $('friends-btn');
  if (open) {
    const b = btn.getBoundingClientRect(), p = panel.getBoundingClientRect();
    panel.style.setProperty('--ox', b.left + b.width / 2 - p.left + 'px');
    panel.style.setProperty('--oy', b.top + b.height / 2 - p.top + 'px');
    $('friends-inner').scrollTop = 0;
  }
  panel.classList.toggle('open', open);
  panel.setAttribute('aria-hidden', String(!open));
  btn.classList.toggle('open', open);
  (open ? $('fp-close') : btn).focus({ preventScroll: true });
}

function friendItem(friend, index, n) {
  const el = mk('button', 'friend-item');
  el.type = 'button';
  el.style.setProperty('--i', n);
  el.style.setProperty('--r', (n % 2 ? 1 : -1) * 1.2 + 'deg');
  const img = mk('img', 'friend-avatar');
  img.src = friend.avatar || '';
  img.alt = '';
  const info = mk('span', 'friend-info');
  info.append(mk('span', 'friend-name', friend.nick || friend.nombre), mk('span', 'friend-status', friend.alias));
  el.append(img, info, mk('span', 'friend-online ' + (friend.online === false ? 'offline-dot' : 'online-dot')));
  el.addEventListener('click', e => { burstFrom(el, e); openLetter(index); });
  return el;
}

export function buildFriends(friends) {
  const items = [];
  friends.forEach((f, index) => {
    if (f.destacado && !f.oculto) items.push(friendItem(f, index, items.length));
  });
  $('friends-inner').replaceChildren(...items);
  $('fp-count').textContent = items.length;
}

export function showFriendsError(message) {
  $('friends-inner').replaceChildren(mk('p', 'fp-error', message));
}

export function initFriends() {
  $('friends-btn').addEventListener('click', togglePanel);
  $('fp-close').addEventListener('click', togglePanel);
}
