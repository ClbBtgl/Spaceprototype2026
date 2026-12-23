import { $, mk, loadJSON, fillTexts, showLoadError } from '../shared/dom.js';
import { initSparkles, initTrail } from '../shared/effects.js';
import { initCard } from './card.js';
import { initLetters, setLetters, isLetterOpen, closeLetter } from './letters.js';
import { initFriends, buildFriends, showFriendsError, isPanelOpen, togglePanel } from './friends.js';
import { buildWall } from './wall.js';
import { initPlayer } from './player.js';
import { initVersions } from './versions.js';

function buildMarquee(words) {
  const items = [];
  for (let i = 0; i < 4; i++) {
    words.forEach(word => {
      const span = mk('span', '', word + '  ');
      span.append(mk('em', '', '†'));
      items.push(span);
    });
  }
  $('marquee-track').replaceChildren(...items);
}

function initCompactMode() {
  const update = () => document.documentElement.classList.toggle('mini', window.innerWidth <= 640 || window.scrollY > 140);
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
  buildMarquee(profile.marquee);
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
