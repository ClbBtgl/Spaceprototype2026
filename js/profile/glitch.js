export function runGlitch(onPeak, onEnd) {
  const root = document.documentElement, layer = document.getElementById('glitch'), win = document.querySelector('.window');
  const flash = layer.querySelector('.gflash');
  const COL = ['rgba(0,240,255,.45)', 'rgba(255,40,110,.4)', 'rgba(255,255,255,.35)', 'rgba(60,120,255,.45)'];
  root.classList.add('glitching');
  const tick = () => {
    layer.querySelectorAll('.gs').forEach(n => n.remove());
    const n = 5 + Math.floor(Math.random() * 7);
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'gs';
      d.style.top = (Math.random() * 100) + '%';
      d.style.height = (Math.random() * 7 + .6) + '%';
      d.style.background = COL[Math.floor(Math.random() * COL.length)];
      d.style.transform = 'translateX(' + ((Math.random() - .5) * 90) + 'px)';
      layer.appendChild(d);
    }
    const dx = (Math.random() - .5) * 26, dy = (Math.random() - .5) * 8, sp = (Math.random() * 7 + 3);
    win.style.translate = dx + 'px ' + dy + 'px';
    win.style.filter = 'hue-rotate(' + Math.floor((Math.random() - .5) * 90) + 'deg) drop-shadow(' + sp + 'px 0 rgba(255,0,80,.7))';
    if (Math.random() < .35) {
      const a = Math.random() * 70, b = Math.random() * (100 - a - 6);
      win.style.clipPath = 'inset(' + a + '% 0 ' + b + '% 0)';
    } else win.style.clipPath = '';
  };
  const timer = setInterval(tick, 65);
  tick();
  setTimeout(() => {
    flash.style.opacity = '.85';
    onPeak();
    setTimeout(() => { flash.style.opacity = '0'; }, 70);
  }, 480);
  setTimeout(() => {
    clearInterval(timer);
    layer.querySelectorAll('.gs').forEach(n => n.remove());
    win.style.translate = ''; win.style.filter = ''; win.style.clipPath = '';
    root.classList.remove('glitching');
    onEnd();
  }, 1150);
}
