import { REDUCED } from '../shared/dom.js';

const c = document.getElementById('rain'), x = c.getContext('2d');
let W = 0, H = 0, drops = [], ripples = [], run = false, raf = 0, rgb = '92,200,255';
const N = 70;
const floor = () => H * (0.72 + Math.random() * 0.28);
const mk = (init) => ({ end: floor(), x: Math.random() * (W + 200) - 100, y: init ? Math.random() * H : -30, l: 12 + Math.random() * 22, v: 9 + Math.random() * 11, b: Math.floor(Math.random() * 3) });
function size() { W = c.width = window.innerWidth; H = c.height = window.innerHeight; }
size(); window.addEventListener('resize', size);
let paused = false, flip = false;
function frame() {
  if (!run || paused) return;
  raf = requestAnimationFrame(frame);
  flip = !flip; if (flip) return;
  x.clearRect(0, 0, W, H);
  x.lineWidth = 1.1; x.lineCap = 'round';
  for (let b = 0; b < 3; b++) {
    x.strokeStyle = 'rgba(' + rgb + ',' + (0.14 + b * 0.14) + ')';
    x.beginPath();
    for (const d of drops) if (d.b === b) { x.moveTo(d.x, d.y); x.lineTo(d.x - d.l * 0.18, d.y + d.l); }
    x.stroke();
  }
  for (const d of drops) {
    d.y += d.v * 2; d.x -= d.v * 0.36;
    if (d.y > d.end) {
      if (ripples.length < 24) ripples.push({ x: d.x, y: d.y, r: 1 });
      d.end = floor(); d.y = -30; d.x = Math.random() * (W + 200) - 100;
    }
  }
  ripples = ripples.filter(p => p.r < 26);
  for (const p of ripples) {
    x.strokeStyle = 'rgba(' + rgb + ',' + (0.5 * (1 - p.r / 26)).toFixed(2) + ')';
    x.beginPath(); x.ellipse(p.x, p.y, p.r, p.r * 0.3, 0, 0, Math.PI * 2); x.stroke();
    p.r += 1.3;
  }
}
export function pauseRain(p) { paused = p; if (!p && run) { cancelAnimationFrame(raf); frame(); } }
export function setRain(on) {
  if (REDUCED) return;
  if (on) {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--ro').trim();
    if (v) rgb = v.replace(/\s+/g, '');
    size(); drops = Array.from({ length: N }, () => mk(true));
    if (!run) { run = true; frame(); }
  } else {
    setTimeout(() => { if (!document.documentElement.classList.contains('v2')) { run = false; cancelAnimationFrame(raf); x.clearRect(0, 0, W, H); } }, 1500);
  }
}
