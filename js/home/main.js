import { $, REDUCED, loadJSON, fillTexts, showLoadError } from '../shared/dom.js';
import { setTrail, initTrail, initSparkles, burstFrom } from '../shared/effects.js';
import { fire } from './fire.js';
import { initGlitchCanvas } from './glitch.js';
import { initGlitter, initTilt } from './decor.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const glitchNoise = initGlitchCanvas();
const root = document.documentElement;
let musicReady = Promise.resolve();

function startMusic(volume) {
  const bgm = $('bgm');
  bgm.volume = 0;
  if (bgm.src) bgm.play().catch(() => {});
  else musicReady.then(() => bgm.play()).catch(() => {});
  let v = 0;
  const timer = setInterval(() => {
    v = Math.min(v + .03, volume);
    bgm.volume = v;
    if (v >= volume) clearInterval(timer);
  }, 100);
}

function showProfile() {
  const frame = $('profile-frame');
  frame.classList.add('visible');
  frame.focus();
  setTimeout(() => root.classList.add('inside'), 900);
}

async function enter(home) {
  const btn = $('startBtn'), flash = $('flash'), frame = $('profile-frame'), overlay = $('glitch-overlay');
  if (btn.disabled) return;
  btn.disabled = true;
  startMusic(home.volume);

  if (REDUCED) {
    frame.addEventListener('load', () => { fire.stop(); showProfile(); }, { once: true });
    frame.src = home.profilePage;
    return;
  }

  burstFrom(btn);
  await wait(350);
  $('splash').classList.add('exit');
  await wait(700);

  overlay.classList.add('active');
  overlay.style.pointerEvents = 'all';
  glitchNoise.start();
  fire.stop();
  document.body.style.animation = 'glitchShake .1s steps(1) infinite';
  frame.src = home.profilePage;
  await wait(550);

  flash.style.background = '#fff';
  flash.style.transition = 'opacity .05s';
  flash.classList.add('on');
  await wait(80);
  flash.classList.remove('on');
  flash.style.background = '#04000a';
  await wait(420);

  glitchNoise.stop();
  document.body.style.animation = '';
  flash.style.transition = 'opacity .1s';
  flash.classList.add('on');
  await wait(120);
  overlay.classList.remove('active');
  overlay.style.pointerEvents = 'none';
  showProfile();
  await wait(150);
  flash.classList.remove('on');
}

async function init() {
  const home = await loadJSON('data/home.json');
  fillTexts(home);
  musicReady = loadJSON('data/profile.json').then(profile => { $('bgm').src = profile.versions.v1.music; });
  musicReady.catch(showLoadError);
  setTrail(home.trail);
  initSparkles(home.particles, 14);
  initTrail();
  initGlitter();
  initTilt();
  $('startBtn').addEventListener('click', () => enter(home));
  document.addEventListener('keydown', e => {
    if ((e.code === 'Enter' || e.code === 'Space') && !$('startBtn').disabled) {
      e.preventDefault();
      enter(home);
    }
  });
  if (window.earlyEnter) enter(home);
}

init().catch(showLoadError);
