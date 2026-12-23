window.earlyEnter = false;

document.addEventListener('click', e => {
  if (e.target.closest('#startBtn')) window.earlyEnter = true;
});

document.addEventListener('keydown', e => {
  if (e.code === 'Enter' || e.code === 'Space') window.earlyEnter = true;
});
