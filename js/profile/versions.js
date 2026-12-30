import { $, mk, REDUCED } from '../shared/dom.js';
import { scramble, setTrail, burstFrom } from '../shared/effects.js';
import { buildCard, setFlip } from './card.js';
import { changeMusic, preloadMusic } from './music.js';
import { fitTitle } from './player.js';
import { runBoot } from './boot.js';
import { runGlitch } from './glitch.js';
import { setRain } from './rain.js';
import { startCrazy, stopCrazy } from './crazy.js';

let data, current = 'v1', switching = false, request = 0;
const images = {};
const root = document.documentElement;
const other = key => (key === 'v1' ? 'v2' : 'v1');

function loadImage(url) {
  return images[url] ||= new Promise(done => {
    const img = new Image();
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = url;
  });
}

async function showImage(img, fallback, url, id) {
  const ok = await loadImage(url);
  if (id !== request) return;
  img.style.display = ok ? '' : 'none';
  fallback.style.display = ok ? 'none' : 'flex';
  if (ok) img.src = url; else console.warn('No se encontró la imagen:', url);
}

function setText(el, text, ms) {
  if (ms) scramble(el, text, ms); else el.textContent = text;
}

function buildQuote({ text, highlight, heart }) {
  const words = text.split(' ').map(w => mk('span', 'w' + (w === highlight ? ' die' : ''), w));
  if (heart) words.push(mk('span', 'w hrt', '♡'));
  words.forEach((w, i) => w.style.setProperty('--i', i));
  $('quote').replaceChildren(...words);
}

function buildStickers(key, ms) {
  const previous = data.versions[other(key)].stickers;
  $('stickers').replaceChildren(...data.versions[key].stickers.map(({ icon, label }, i) => {
    const el = mk('div', 'sticker s' + (i % 5 + 1));
    const ico = mk('i', '');
    ico.setAttribute('aria-hidden', 'true');
    if (icon === 'crazy') {
      ico.append($('icon-crazy').content.cloneNode(true));
      el.dataset.crazy = '';
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.append(mk('span', 'cz-hook', data.versions[key].crazy.hook));
    } else ico.textContent = icon;
    const text = mk('span', 'lbl', label);
    text.dataset.text = label;
    if (previous[i]?.label !== label) setText(text, label, ms);
    el.append(ico, text);
    return el;
  }));
}

function buildMarquee({ words, separator }) {
  const items = [];
  const copies = Math.ceil(8 / words.length) * 2;
  for (let i = 0; i < copies; i++) {
    words.forEach(word => {
      const span = mk('span', '', word + '  ');
      span.append(mk('em', '', separator));
      items.push(span);
    });
  }
  $('marquee-track').replaceChildren(...items);
}

function showTexts(key, ms) {
  const v = data.versions[key];
  buildQuote(v.quote);
  buildStickers(key, ms);
  setText($('scribble'), v.scribble, ms);
  setText($('caption'), v.caption, ms);
  setText($('nw-title'), v.song, ms);
  setTimeout(fitTitle, ms ? ms + 50 : 0);
}

function render(key, ms) {
  const v = data.versions[key], next = data.versions[other(key)];
  const id = ++request;
  current = key;
  root.classList.toggle('v2', key === 'v2');
  showImage($('avatar-img'), $('avatar-fallback'), v.avatar, id);
  showImage($('cover-img'), $('cover-fallback'), v.cover, id);
  setFlip(false);
  buildCard(v.card, v.name);
  buildMarquee(v.marquee);
  document.querySelectorAll('[data-v]').forEach(el => { el.textContent = v[el.dataset.v] || ''; });
  showTexts(key, ms);
  setTrail(v.trail, key === 'v2');

  const label = $('v2-label');
  label.textContent = label.dataset.text = v.switchLabel;
  $('v2-btn').setAttribute('aria-label', v.switchLabel);
  $('v2-mini').textContent = next.short;
}

function changeTo(key) {
  render(key, 700);
  changeMusic(data.versions[key].music);
  setRain(key === 'v2');
}

function switchVersion() {
  if (switching) return;
  stopCrazy();
  const key = other(current), btn = $('v2-btn');
  if (REDUCED) return changeTo(key);

  switching = true;
  btn.disabled = true;
  const finish = () => { btn.disabled = false; switching = false; };
  let boot = null;

  runGlitch(() => {
    if (key === 'v1') return changeTo(key);
    root.classList.add('booting');
    boot = runBoot(data.boot.lines);
    requestAnimationFrame(() => requestAnimationFrame(() => changeTo(key)));
  }, async () => {
    if (!boot) return finish();
    await boot;
    root.classList.remove('booting');
    showTexts(key, 800);
    document.querySelector('.window').animate([
      { scale: .94, opacity: .4, filter: 'brightness(2.2) saturate(1.8)' },
      { scale: 1, opacity: 1, filter: 'brightness(1) saturate(1)' }
    ], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' });
    finish();
  });
}

export function initVersions(profile) {
  data = profile;
  render('v1', 0);
  $('v2-btn').addEventListener('click', switchVersion);
  $('stickers').addEventListener('click', e => {
    const sticker = e.target.closest('.sticker');
    if (!sticker) return;
    burstFrom(sticker, e);
    if ('crazy' in sticker.dataset) startCrazy(current, data.versions[current].crazy);
  });
  $('stickers').addEventListener('keydown', e => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !('crazy' in e.target.dataset)) return;
    e.preventDefault();
    startCrazy(current, data.versions[current].crazy);
  });
  loadImage(data.versions.v2.avatar);
  loadImage(data.versions.v2.cover);
  preloadMusic(data.versions.v2.music);
  document.fonts.load('16px "Protest Revolution"');
  document.fonts.load('16px "Dela Gothic One"');
  document.fonts.load('700 16px "Zen Maru Gothic"');
}
