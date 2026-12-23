const playable = {};
const positions = {};
let localAudio = null;
let userPaused = false;
let request = 0;

export function getBgm() {
  try { return window.parent.document.getElementById('bgm'); } catch (e) { return null; }
}
export const inParent = () => window.parent !== window && !!getBgm();
export const currentAudio = () => localAudio || (inParent() ? getBgm() : null);

export function togglePlay() {
  const a = currentAudio();
  if (!a) return;
  userPaused = !a.paused;
  if (a.paused) a.play().catch(() => {}); else a.pause();
}

function resolve(file) {
  return new URL(file, inParent() ? window.parent.location.href : location.href).href;
}

function fadeTo(a, vol, ms, done) {
  const from = a.volume, t0 = performance.now();
  (function st(now) {
    const k = Math.min(1, (now - t0) / ms);
    a.volume = Math.max(0, Math.min(1, from + (vol - from) * k));
    if (k < 1) requestAnimationFrame(st); else if (done) done();
  })(t0);
}

function canPlay(url) {
  return playable[url] ||= new Promise(done => {
    const a = new Audio();
    a.addEventListener('loadedmetadata', () => done(true), { once: true });
    a.addEventListener('error', () => done(false), { once: true });
    a.preload = 'metadata';
    a.src = url;
  });
}

function savePosition(a) {
  if (a.readyState >= 1) positions[a.currentSrc] = a.currentTime;
}

function resumePosition(a, url) {
  const t = positions[url];
  if (!t) return;
  a.addEventListener('loadedmetadata', () => {
    if (a.currentSrc === url && t < a.duration - 1) a.currentTime = t;
  }, { once: true });
}

function playInParent(url) {
  const bgm = getBgm();
  const volume = bgm.volume > 0.05 ? bgm.volume : 0.8;
  fadeTo(bgm, 0, 350, () => {
    savePosition(bgm);
    resumePosition(bgm, url);
    bgm.src = url;
    bgm.load();
    if (!userPaused) bgm.play().catch(() => {});
    fadeTo(bgm, volume, 900);
  });
}

function playLocal(url) {
  if (localAudio) {
    const old = localAudio;
    savePosition(old);
    fadeTo(old, 0, 350, () => old.pause());
  }
  localAudio = new Audio(url);
  resumePosition(localAudio, url);
  localAudio.loop = true;
  localAudio.volume = 0;
  if (!userPaused) localAudio.play().catch(() => {});
  fadeTo(localAudio, 0.8, 900);
}

export function preloadMusic(file) {
  canPlay(resolve(file));
}

export async function changeMusic(file) {
  const id = ++request;
  const url = resolve(file);
  const ok = await canPlay(url);
  if (id !== request) return;
  if (!ok) {
    console.warn('No se encontró la canción:', url);
    return;
  }
  if (inParent()) playInParent(url); else playLocal(url);
}
