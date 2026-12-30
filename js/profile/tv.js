import { mk } from '../shared/dom.js';

const FONT = '"Protest Revolution"';
const FRAME = 55;
const rnd = (min, max) => min + Math.random() * (max - min);
const chance = p => Math.random() < p;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function makeNoise() {
  const c = canvas(256, 256), g = c.getContext('2d'), image = g.createImageData(256, 256);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 1] = image.data[i + 2] = Math.random() * 255;
    image.data[i + 3] = 255;
  }
  g.putImageData(image, 0, 0);
  return c;
}

function makeText(text, color) {
  const size = 200, probe = canvas(1, 1).getContext('2d');
  probe.font = size + 'px ' + FONT;
  probe.letterSpacing = '8px';
  const width = probe.measureText(text).width;
  const c = canvas(width + 90, size * 1.02), g = c.getContext('2d');
  g.font = probe.font;
  g.letterSpacing = '8px';
  g.fillStyle = g.strokeStyle = color;
  g.lineWidth = 7;
  g.lineJoin = 'miter';
  g.transform(1, 0, -.2, 1, 55, size * .84);
  g.strokeText(text, 0, 0);
  g.fillText(text, 0, 0);
  return c;
}

const makeWord = text => ({ white: makeText(text, '#fff'), red: makeText(text, '#ff1a3c'), blue: makeText(text, '#18c8ff'), black: makeText(text, '#0a0508') });

export function playTv(layer, { phrase, channel }, ms) {
  const screen = mk('div', 'tv-screen');
  const shown = canvas(1, 1), g = shown.getContext('2d');
  const scale = Math.min(1, 960 / Math.max(window.innerWidth, window.innerHeight));
  const W = shown.width = Math.round(window.innerWidth * scale);
  const H = shown.height = Math.round(window.innerHeight * scale);
  const tall = H > W;
  const mini = canvas(W, H), mg = mini.getContext('2d');
  const noise = [makeNoise(), makeNoise(), makeNoise()];
  screen.append(shown, mk('div', 'tv-lines'), mk('div', 'tv-roll'), mk('div', 'tv-osd', channel), mk('div', 'tv-glass'));
  layer.append(screen);

  let words = [], full = null, raf = 0, last = 0, tiles = [], shuffleAt = 0;

  function drawWord(word, x, y, w, h, split, invert) {
    const k = Math.min(w / word.white.width, h / word.white.height);
    const dw = word.white.width * k, dh = word.white.height * k, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
    if (invert) return g.drawImage(word.black, dx, dy, dw, dh);
    g.globalCompositeOperation = 'screen';
    g.drawImage(word.red, dx - split, dy, dw, dh);
    g.drawImage(word.blue, dx + split, dy + split * .3, dw, dh);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(word.white, dx, dy, dw, dh);
  }

  function drawBig(split) {
    if (!tall) return drawWord(full, W * .04, H * .1, W * .92, H * .8, split);
    words.forEach((word, i) => drawWord(word, W * .06, H * (.17 + i * .22), W * .88, H * .22, split));
  }

  function backdrop(light) {
    g.fillStyle = '#0b0708';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      const y = rnd(-.1, 1) * H, h = rnd(.08, .35) * H, shade = g.createLinearGradient(0, y, 0, y + h);
      const tone = chance(.3) ? '150,12,34' : '190,186,190';
      shade.addColorStop(0, 'rgba(' + tone + ',0)');
      shade.addColorStop(.5, 'rgba(' + tone + ',' + rnd(.1, .3) * light + ')');
      shade.addColorStop(1, 'rgba(' + tone + ',0)');
      g.fillStyle = shade;
      g.fillRect(0, y, W, h);
    }
  }

  function snow(alpha) {
    const tile = noise[Math.floor(rnd(0, 3))], ox = -rnd(0, 256), oy = -rnd(0, 256);
    g.globalAlpha = alpha;
    g.globalCompositeOperation = 'screen';
    for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) g.drawImage(tile, x, y);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  }

  function tear(count, reach) {
    for (let i = 0; i < count; i++) {
      const y = Math.floor(rnd(0, H * .96)), h = Math.max(2, Math.floor(rnd(.01, .08) * H));
      g.drawImage(shown, 0, y, W, h, rnd(-reach, reach), y, W, h);
    }
  }

  function pixelate(x, y, w, h, block) {
    const sw = Math.max(1, Math.round(w / block)), sh = Math.max(1, Math.round(h / block));
    mg.clearRect(0, 0, sw, sh);
    mg.drawImage(shown, x, y, w, h, 0, 0, sw, sh);
    g.imageSmoothingEnabled = false;
    g.drawImage(mini, 0, 0, sw, sh, x, y, w, h);
    g.imageSmoothingEnabled = true;
  }

  function shuffle(level) {
    const cols = (tall ? [1, 2, 2, 3] : [2, 3, 4, 5])[level], rows = (tall ? [4, 6, 9, 12] : [3, 4, 6, 8])[level];
    tiles = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const kind = Math.random();
      tiles.push({
        x: c * W / cols, y: r * H / rows, w: W / cols, h: H / rows,
        fill: kind < .14 ? '#efe9eb' : kind < .28 ? '#a80f2c' : kind < .5 ? 'rgba(0,0,0,.55)' : '',
        invert: kind < .14, zoom: chance(.16) ? 2.2 : 1, block: chance(.2) ? rnd(5, 12) : 0, off: chance(.08)
      });
    }
  }

  function drawMosaic(split) {
    tiles.forEach(t => {
      g.save();
      g.beginPath();
      g.rect(t.x, t.y, t.w, t.h);
      g.clip();
      if (t.fill) { g.fillStyle = t.fill; g.fillRect(t.x, t.y, t.w, t.h); }
      const jx = chance(.12) ? rnd(-.12, .12) * t.w : 0, pad = t.w * .05, gw = t.w * (t.zoom - 1) / 2, gh = t.h * (t.zoom - 1) / 2;
      if (!t.off) drawWord(full, t.x + pad + jx - gw, t.y + t.h * .1 - gh, t.w - pad * 2 + gw * 2, t.h * .8 + gh * 2, split * .5, t.invert);
      if (t.block) pixelate(t.x, t.y, t.w, t.h, t.block);
      g.restore();
    });
    g.strokeStyle = 'rgba(0,0,0,.7)';
    g.lineWidth = 2;
    tiles.forEach(t => g.strokeRect(t.x, t.y, t.w, t.h));
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < FRAME) return;
    last = now;
    const k = (now - t0) / ms, hit = chance(.22);
    const split = hit ? rnd(7, 16) : rnd(2, 4);
    if (!full || k < .16) {
      backdrop(.6);
      if (full && k > .09 && hit) drawBig(split);
      snow(.55);
      return tear(5, 40);
    }
    backdrop(1);
    if (k < .32) {
      drawBig(split);
      if (hit) pixelate(0, 0, W, H, rnd(8, 22));
      snow(.2);
    } else if (k < .72) {
      if (now > shuffleAt) {
        shuffle(Math.min(3, Math.floor((k - .32) / .1)));
        shuffleAt = now + 420;
      }
      drawMosaic(split);
      snow(.13);
    } else if (k < .84) {
      const word = words[Math.min(words.length - 1, Math.floor((k - .72) / .12 * words.length))];
      drawWord(word, W * .08, H * .08, W * .84, H * .84, split * 1.5);
      snow(.16);
    } else {
      drawBig(split);
      snow(.12);
    }
    tear(hit ? 9 : 2, hit ? 70 : 12);
  }

  const t0 = performance.now();
  const ready = () => {
    words = phrase.map(makeWord);
    full = makeWord(phrase.join(' '));
  };
  document.fonts.load('200px ' + FONT, phrase.join(' ')).then(ready, ready);
  raf = requestAnimationFrame(frame);
  const off = setTimeout(() => screen.classList.add('off'), ms - 450);
  return () => { clearTimeout(off); cancelAnimationFrame(raf); };
}
