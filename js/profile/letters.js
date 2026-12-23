import { $, mk, REDUCED } from '../shared/dom.js';
import { pauseRain } from './rain.js';

let config, letters = [];
let current = null, returnFocus = null, follow = true, timer = 0;
let finishTyping = () => {};

export const initialOf = f => (Array.from((f.nombre || '').trim())[0] || '♡').toUpperCase();
export const isLetterOpen = () => current !== null;
export function setLetters(list) { letters = list; }

function showAvatar(friend) {
  const img = $('dedi-avatar'), fallback = $('dedi-avatar-fallback');
  const useInitial = () => { img.style.display = 'none'; fallback.style.display = 'flex'; };
  fallback.textContent = initialOf(friend);
  img.style.display = '';
  fallback.style.display = 'none';
  img.onerror = useInitial;
  if (friend.avatar) img.src = friend.avatar; else useInitial();
}

function showHome(friend) {
  let url = String(friend.web || '').trim();
  if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
  const valid = /^https?:\/\//i.test(url);
  const home = $('dedi-home');
  home.classList.toggle('empty', !valid);
  home.title = valid ? url : '';
  if (valid) {
    home.href = url;
    home.removeAttribute('aria-disabled');
  } else {
    home.removeAttribute('href');
    home.setAttribute('aria-disabled', 'true');
  }
  $('home-label').textContent = valid ? config.visit : config.noPage;
  $('home-note').textContent = valid ? '' : config.noPageNote;
}

function pauseAfter(char, next) {
  if (char === next) return 0;
  if (/[.!?…]/.test(char)) return 8;
  if (/[,;:\n]/.test(char)) return 4;
  return 0;
}

function write(text) {
  const textEl = $('dedi-text'), body = $('dedi-body');
  const chars = Array.from(text);
  body.scrollTop = 0;
  clearInterval(timer);
  finishTyping = () => {
    clearInterval(timer);
    textEl.textContent = text;
    body.classList.remove('typing');
    finishTyping = () => {};
  };
  if (REDUCED || !chars.length) return finishTyping();

  const spans = chars.map(c => mk('span', 'ch', c));
  textEl.replaceChildren(...spans);
  let total = 0;
  const startAt = chars.map((c, i) => {
    const t = total;
    total += 1 + pauseAfter(c, chars[i + 1]);
    return t;
  });
  const unit = Math.min(config.msPerChar, config.maxSeconds * 1000 / total);
  const t0 = performance.now() + 450;

  body.classList.add('typing');
  follow = true;
  let n = 0, nextScroll = 0;
  timer = setInterval(() => {
    const now = (performance.now() - t0) / unit;
    const from = n;
    while (n < spans.length && startAt[n] <= now) spans[n++].classList.add('on');
    if (n === from) return;
    if (from) spans[from - 1].classList.remove('pen');
    const pen = spans[n - 1];
    pen.classList.add('pen');
    if (follow && performance.now() > nextScroll) {
      const over = pen.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom + 40;
      if (over > 0) {
        body.scrollBy({ top: over + 64, behavior: 'smooth' });
        nextScroll = performance.now() + 500;
      }
    }
    if (n >= spans.length) {
      clearInterval(timer);
      timer = setTimeout(() => finishTyping(), 1000);
    }
  }, 30);
}

export function openLetter(index) {
  const friend = letters[index];
  if (!friend) return;
  if (current === index) return closeLetter();
  current = index;

  showAvatar(friend);
  $('dedi-name').textContent = friend.nombre || '';
  $('dedi-alias').textContent = friend.alias || '';
  showHome(friend);

  $('dedi-overlay').classList.add('show');
  $('dedi-modal').classList.add('show');
  document.body.style.overflow = 'hidden';
  document.documentElement.classList.add('modal-open');
  pauseRain(true);

  returnFocus = document.activeElement;
  $('dedi-close').focus({ preventScroll: true });
  write(friend.dedicatoria || '');
}

export function closeLetter() {
  $('dedi-overlay').classList.remove('show');
  $('dedi-modal').classList.remove('show');
  document.body.style.overflow = '';
  document.documentElement.classList.remove('modal-open');
  pauseRain(false);
  current = null;
  clearInterval(timer);
  finishTyping = () => {};
  returnFocus?.focus({ preventScroll: true });
  returnFocus = null;
}

export function initLetters(cfg) {
  config = cfg;
  const body = $('dedi-body');
  ['wheel', 'touchmove', 'pointerdown'].forEach(ev =>
    body.addEventListener(ev, () => { follow = false; }, { passive: true }));
  body.addEventListener('click', () => finishTyping());
  $('dedi-overlay').addEventListener('click', closeLetter);
  $('dedi-close').addEventListener('click', closeLetter);
  $('dedi-modal').addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll('button, a[href]')];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
