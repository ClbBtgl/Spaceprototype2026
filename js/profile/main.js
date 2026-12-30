import { $, loadJSON, fillTexts, showLoadError } from '../shared/dom.js';
import { initSparkles, initTrail } from '../shared/effects.js';
import { initCard } from './card.js';
import { initLetters, setLetters, isLetterOpen, closeLetter } from './letters.js';
import { initFriends, buildFriends, showFriendsError, isPanelOpen, togglePanel } from './friends.js';
import { buildWall } from './wall.js';
import { initPlayer } from './player.js';
import { initVersions } from './versions.js';

function initCompactMode() {
  const update = () => document.documentElement.classList.toggle('mini', window.innerWidth <= 820 || window.scrollY > 140);
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

async function loadFriends(profile) {
  try {
    const friends = await loadJSON('data/friends.json');
    setLetters(friends);
    buildFriends(friends);
    buildWall(friends, profile.wall.show);
  } catch (err) {
    console.error(err);
    showFriendsError(profile.friendsPanel.error);
  }
}

async function init() {
  const profile = await loadJSON('data/profile.json');
  fillTexts(profile);
  $('shop').href = profile.shop.url;
  initSparkles(profile.particles, 12);
  initTrail();
  initCompactMode();
  initCard();
  initLetters(profile.letters);
  initFriends();
  initPlayer(profile.player);
  initVersions(profile);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (isLetterOpen()) closeLetter();
    else if (isPanelOpen()) togglePanel();
  });
  await loadFriends(profile);
}

init().catch(showLoadError);
