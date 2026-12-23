import { $, mk } from '../shared/dom.js';

const DURATION = 2200;

export function runBoot(messages) {
  return new Promise(done => {
    const el = $('boot'), lines = $('boot-lines'), fill = $('boot-fill'), pct = $('boot-pct');
    lines.replaceChildren();
    fill.style.width = '0%';
    pct.textContent = '0%';
    el.classList.remove('out');
    el.classList.add('on');

    let shown = 0, skip = false;
    el.onclick = () => { skip = true; };
    const t0 = performance.now();

    const end = () => {
      el.classList.add('out');
      done();
      setTimeout(() => { el.classList.remove('on', 'out'); el.onclick = null; }, 650);
    };

    (function step(now) {
      const k = skip ? 1 : Math.max(0, Math.min(1, (now - t0) / DURATION));
      const want = Math.ceil(k * messages.length);
      while (shown < want) lines.appendChild(mk('div', '', '> ' + messages[shown++]));
      fill.style.width = k * 100 + '%';
      pct.textContent = Math.floor(k * 100) + '%';
      if (k < 1) requestAnimationFrame(step); else setTimeout(end, skip ? 0 : 400);
    })(t0);
  });
}
