export function initGlitchCanvas() {
  const gc = document.getElementById('glitch-canvas');
  const g = gc.getContext('2d');
  let running = false;
  function size() { gc.width = Math.ceil(window.innerWidth / 2); gc.height = Math.ceil(window.innerHeight / 2); }
  size();
  function draw() {
    if (!running) return;
    const id = g.createImageData(gc.width, gc.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      if (Math.random() < .035) {
        d[i] = Math.random() < .5 ? 255 : 0; d[i + 1] = Math.random() < .3 ? 255 : 0; d[i + 2] = Math.random() < .5 ? 255 : 0;
        d[i + 3] = Math.floor(Math.random() * 160 + 60);
      }
    }
    g.putImageData(id, 0, 0);
    const n = Math.floor(Math.random() * 8) + 4;
    for (let b = 0; b < n; b++) {
      const y = Math.random() * gc.height, h = Math.random() * 6 + 1, sh = (Math.random() - .5) * 30;
      const r = Math.random();
      g.fillStyle = r < .33 ? 'rgba(224,36,94,.18)' : r < .66 ? 'rgba(0,240,255,.14)' : 'rgba(255,255,255,.12)';
      g.fillRect(sh, y, gc.width, h);
    }
    requestAnimationFrame(draw);
  }
  return {
    start() { running = true; size(); draw(); },
    stop() { running = false; g.clearRect(0, 0, gc.width, gc.height); }
  };
}
