import { $ } from '../shared/dom.js';
import { currentAudio, togglePlay } from './music.js';
import { initEqualizer, connectEqualizer } from './equalizer.js';

let dragging = false, texts;

function formatTime(t) {
  t = Math.max(0, Math.floor(t || 0));
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}

function update() {
  const a = currentAudio();
  const playing = !!a && !a.paused && !a.ended;
  $('now-playing').classList.toggle('paused', !playing);
  $('nw-state').textContent = playing ? texts.playing : texts.paused;
  $('nw-btn').setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
  if (!a) return;
  const { duration, currentTime } = a;
  if (isFinite(duration) && duration > 0) {
    if (!dragging) $('nw-fill').style.width = Math.min(100, currentTime / duration * 100) + '%';
    $('nw-time').textContent = formatTime(currentTime) + ' / ' + formatTime(duration);
  } else {
    $('nw-fill').style.width = '0%';
    $('nw-time').textContent = formatTime(currentTime);
  }
}

function seek(e) {
  const a = currentAudio();
  if (!a || !isFinite(a.duration)) return;
  const r = $('nw-prog').getBoundingClientRect();
  const k = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  $('nw-fill').style.width = k * 100 + '%';
  a.currentTime = k * a.duration;
}

export function fitTitle() {
  const title = $('nw-title');
  title.classList.remove('scroll');
  title.style.removeProperty('--scroll-dist');
  setTimeout(() => {
    const over = title.offsetWidth - title.parentElement.clientWidth;
    if (over <= 4) return;
    title.style.setProperty('--scroll-dist', -(over + 12) + 'px');
    title.style.setProperty('--scroll-time', Math.max(8, (over + 12) / 35 + 3).toFixed(1) + 's');
    title.classList.add('scroll');
  }, 900);
}

export function initPlayer(config) {
  texts = config;
  const bar = $('nw-prog');
  $('nw-btn').addEventListener('click', () => {
    togglePlay();
    connectEqualizer();
    setTimeout(update, 30);
  });
  bar.addEventListener('pointerdown', e => {
    dragging = true;
    bar.classList.add('drag');
    bar.setPointerCapture(e.pointerId);
    seek(e);
    connectEqualizer();
  });
  bar.addEventListener('pointermove', e => { if (dragging) seek(e); });
  const stop = () => { dragging = false; bar.classList.remove('drag'); };
  bar.addEventListener('pointerup', stop);
  bar.addEventListener('pointercancel', stop);
  initEqualizer(config);
  setInterval(() => { if (!document.hidden) update(); }, 500);
  update();
}
