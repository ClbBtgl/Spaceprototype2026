import { $, REDUCED } from '../shared/dom.js';
import { getBgm, inParent, currentAudio } from './music.js';

const GROUPS = [[0, 1], [2, 4], [5, 8], [9, 15], [16, 28]];

let config;
let analyser = null, data = null, busy = false, drawing = false;
let bassAnalyser = null, bassData = null, bassAverage = 0, bassPeak = 0, beat = 0;
let bars, pulse, aurora;

const isPlaying = () => {
  const a = currentAudio();
  return !!a && !a.paused && !a.ended;
};

export function connectEqualizer() {
  if (!config.realEqualizer || analyser || busy || !inParent()) return;
  busy = true;
  try {
    const AC = window.parent.AudioContext || window.parent.webkitAudioContext;
    const ctx = new AC();
    ctx.resume().then(() => {
      if (ctx.state !== 'running') { ctx.close(); busy = false; return; }
      const source = ctx.createMediaElementSource(getBgm());
      const an = ctx.createAnalyser();
      an.fftSize = 64;
      an.smoothingTimeConstant = 0.78;
      source.connect(an);
      an.connect(ctx.destination);
      analyser = an;
      data = new Uint8Array(an.frequencyBinCount);
      if (!REDUCED) {
        bassAnalyser = ctx.createAnalyser();
        bassAnalyser.fftSize = 1024;
        bassAnalyser.smoothingTimeConstant = 0.35;
        source.connect(bassAnalyser);
        bassData = new Uint8Array(bassAnalyser.frequencyBinCount);
      }
      $('now-playing').classList.add('real');
    }).catch(() => { busy = false; });
  } catch (e) {
    busy = false;
  }
}

function paintBeat() {
  const strength = beat * config.beat;
  pulse.style.opacity = Math.min(1, strength).toFixed(3);
  aurora.style.transform = beat > .005 ? `scale(${(1 + strength * .09).toFixed(4)})` : '';
}

function drawBeat() {
  if (!bassAnalyser) return;
  bassAnalyser.getByteFrequencyData(bassData);
  let sum = 0;
  for (let j = 1; j <= 4; j++) sum += bassData[j];
  const level = sum / 4 / 255;
  bassAverage += (level - bassAverage) * .04;
  const over = Math.max(0, level - bassAverage);
  bassPeak = Math.max(over, bassPeak * .992, .04);
  beat = Math.max(over / bassPeak, beat * .9);
  paintBeat();
}

function draw() {
  if (!isPlaying() || document.hidden) {
    drawing = false;
    bars.forEach(b => { b.style.height = ''; });
    beat = 0;
    paintBeat();
    return;
  }
  requestAnimationFrame(draw);
  analyser.getByteFrequencyData(data);
  drawBeat();
  bars.forEach((bar, i) => {
    const [lo, hi] = GROUPS[i] || [0, 4];
    let sum = 0;
    for (let j = lo; j <= hi; j++) sum += data[j] || 0;
    bar.style.height = 3 + (sum / (hi - lo + 1) / 255) * 11 + 'px';
  });
}

export function initEqualizer(cfg) {
  config = cfg;
  bars = [...document.querySelectorAll('#nw-bars .nw-bar')];
  pulse = $('pulse');
  aurora = $('aurora');
  connectEqualizer();
  window.addEventListener('pointerdown', connectEqualizer, { once: true });
  setInterval(() => {
    if (drawing || !analyser || !isPlaying() || document.hidden) return;
    drawing = true;
    draw();
  }, 400);
}
