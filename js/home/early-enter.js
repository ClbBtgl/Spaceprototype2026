(() => {
  const MARGIN = 26;
  let pressed = null;
  window.earlyEnter = false;

  function request() {
    window.earlyEnter = true;
    document.dispatchEvent(new Event('enter-request'));
  }

  function isNear({ x, y }) {
    const btn = document.getElementById('startBtn');
    if (!btn) return false;
    const now = btn.getBoundingClientRect();
    let left = 0, top = 0;
    for (let el = btn; el; el = el.offsetParent) { left += el.offsetLeft; top += el.offsetTop; }
    const inside = (l, t, w, h) => x >= l - MARGIN && x <= l + w + MARGIN && y >= t - MARGIN && y <= t + h + MARGIN;
    return inside(now.left, now.top, now.width, now.height) || inside(left, top, btn.offsetWidth, btn.offsetHeight);
  }

  document.addEventListener('pointerdown', e => {
    const point = { x: e.clientX, y: e.clientY };
    pressed = e.button === 0 ? { point, near: isNear(point) } : null;
  });

  document.addEventListener('pointerup', e => {
    if (!pressed) return;
    const point = { x: e.clientX, y: e.clientY }, start = pressed;
    pressed = null;
    const still = Math.hypot(point.x - start.point.x, point.y - start.point.y) < 40;
    if (still && (start.near || isNear(start.point) || isNear(point))) request();
  });

  document.addEventListener('click', e => {
    if (e.target.closest('#startBtn')) request();
  });

  document.addEventListener('keydown', e => {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    e.preventDefault();
    request();
  });
})();
