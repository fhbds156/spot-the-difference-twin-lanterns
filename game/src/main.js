// main.js — boot, input and the frame loop for Twin Lanterns.
// Mouse clicks hunt differences (or press canvas buttons), the keyboard
// mirrors every tool, and ?shot= scenes stage the screenshots.

import { LEVELS } from './scenes.js';
import {
  createGame, startLevel, clickPanel, useHint, tickGame, differencesLeft,
} from './engine.js';
import { renderFrame, hitButton, panelAt, PANELS, spawnFindBurst, spawnConfetti, spawnScoreFloater } from './render.js';
import { refreshHud } from './ui.js';
import { applyShotScene } from './shots.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
game.difficulty = game.progress.difficulty || 'classic';
game.mouse = null;
game.resultAt = 0;
let lastTickSecond = -1;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShotScene(game, shot, performance.now() / 1000);

// Exposed for automated playtests: read state, drive real clicks.
window.__game = game;

function nowSeconds() { return performance.now() / 1000; }

function beginLevel(index) {
  startLevel(game, index, game.difficulty);
  game.frozen = false;
  sfx.playUiClick();
  refreshHud(game);
}

function goMenu() {
  game.screen = 'menu';
  game.level = null;
  game.panels = null;
  game.message = 'Pick a scene to begin the hunt.';
  sfx.playUiClick();
  refreshHud(game);
}

function togglePause() {
  if (game.screen === 'play') { game.screen = 'pause'; game.message = 'Paused.'; }
  else if (game.screen === 'pause') { game.screen = 'play'; game.message = 'Back to the hunt.'; }
  refreshHud(game);
}

function fireHint() {
  const target = useHint(game, nowSeconds());
  if (target) sfx.playHintSparkle();
  refreshHud(game);
}

function handleButton(id) {
  if (!id) return false;
  if (id.startsWith('level-')) { beginLevel(Number(id.slice(6))); return true; }
  if (id === 'next') { beginLevel(Math.min(game.levelIndex + 1, LEVELS.length - 1)); return true; }
  if (id === 'replay') { beginLevel(game.levelIndex); return true; }
  if (id === 'menu') { goMenu(); return true; }
  if (id === 'resume') { togglePause(); return true; }
  return false;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('pointermove', (event) => { game.mouse = canvasPoint(event); });
canvas.addEventListener('pointerleave', () => { game.mouse = null; });

canvas.addEventListener('pointerdown', (event) => {
  sfx.unlockAudio();
  const { x, y } = canvasPoint(event);
  game.mouse = { x, y };
  if (handleButton(hitButton(game, x, y))) return;
  if (game.screen !== 'play') return;
  const hit = panelAt(x, y);
  if (!hit) return;
  const outcome = clickPanel(game, hit.panel, hit.nx, hit.ny, nowSeconds());
  if (outcome.kind === 'found') {
    sfx.playFindChime(outcome.combo);
    for (const panel of PANELS) {
      spawnFindBurst(
        panel.x + outcome.difference.x * panel.w,
        panel.y + outcome.difference.y * panel.h,
        outcome.combo,
      );
    }
    spawnScoreFloater(x, y - 40, `+${outcome.points}`);
    if (outcome.won) {
      game.resultAt = nowSeconds();
      sfx.playWinFanfare(game.result.stars);
      spawnConfetti();
    }
  } else if (outcome.kind === 'miss') {
    sfx.playMisclickBuzz();
    if (game.screen === 'lose') { game.resultAt = nowSeconds(); sfx.playLoseTone(); }
  }
  refreshHud(game);
});

// Side-rail controls
for (const key of ['relaxed', 'classic', 'expert']) {
  document.getElementById(`diff-${key}`).addEventListener('click', () => {
    sfx.unlockAudio();
    game.difficulty = key;
    if (game.level && game.screen !== 'menu') beginLevel(game.levelIndex);
    else { sfx.playUiClick(); refreshHud(game); }
  });
}
document.getElementById('btnHint').addEventListener('click', () => { sfx.unlockAudio(); fireHint(); });
document.getElementById('btnZoom').addEventListener('click', () => {
  game.zoom = !game.zoom;
  game.message = game.zoom ? 'Magnifier on — hover a picture to inspect it.' : 'Magnifier off.';
  refreshHud(game);
});
document.getElementById('btnPause').addEventListener('click', togglePause);
document.getElementById('btnRestart').addEventListener('click', () => {
  if (game.level) beginLevel(game.levelIndex);
});
document.getElementById('btnMenu').addEventListener('click', goMenu);
document.getElementById('btnSound').addEventListener('click', (event) => {
  sfx.setMuted(!sfx.isMuted());
  event.currentTarget.textContent = sfx.isMuted() ? '🔇 Muted' : '🔊 Sound';
  if (!sfx.isMuted()) { sfx.unlockAudio(); sfx.playUiClick(); }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { sfx.unlockAudio(); fireHint(); }
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'r') { if (game.level) beginLevel(game.levelIndex); }
  else if (key === 'm') goMenu();
  else if (key === 'z') {
    game.zoom = !game.zoom;
    game.message = game.zoom ? 'Magnifier on — hover a picture to inspect it.' : 'Magnifier off.';
    refreshHud(game);
  } else if (key >= '1' && key <= '6' && game.screen === 'menu') {
    sfx.unlockAudio();
    beginLevel(Number(key) - 1);
  } else if (key === 'enter' && (game.screen === 'win' || game.screen === 'lose')) {
    if (game.result.won && game.levelIndex < LEVELS.length - 1) beginLevel(game.levelIndex + 1);
    else beginLevel(game.levelIndex);
  }
});

let lastFrame = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;
  const now = timestamp / 1000;
  const event = tickGame(game, dt, now);
  if (event === 'timeout') {
    game.resultAt = now;
    sfx.playLoseTone();
  }
  if (game.screen === 'play' && game.timeLeft <= 10.5 && !game.frozen) {
    const whole = Math.ceil(game.timeLeft);
    if (whole !== lastTickSecond && whole > 0) {
      lastTickSecond = whole;
      sfx.playTickTock();
    }
  }
  renderFrame(ctx, game, now, dt);
  refreshHud(game);
  requestAnimationFrame(frame);
}

refreshHud(game);
requestAnimationFrame(frame);

// Keep the hunt summary handy for anything embedding the page.
window.__twinLanterns = { game, differencesLeft: () => differencesLeft(game) };
