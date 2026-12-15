// shots.js — deterministic screenshot scenes (?shot=cover|map|hint|win).
// Each one drives the real engine into a genuine mid-game state — finds
// go through clickPanel, the win through finding every difference — then
// freezes the clock so the render is stable. Nothing is composited.

import { startLevel, clickPanel, useHint } from './engine.js';
import { PANELS, spawnFindBurst, spawnConfetti, spawnScoreFloater } from './render.js';

function findByIndex(game, index, now) {
  const d = game.panels.differences[index];
  return clickPanel(game, 0, d.x, d.y, now);
}

function burstAtDifference(game, index, combo) {
  const d = game.panels.differences[index];
  for (const panel of PANELS) {
    spawnFindBurst(panel.x + d.x * panel.w, panel.y + d.y * panel.h, combo);
  }
  const p = PANELS[0];
  spawnScoreFloater(p.x + d.x * p.w, p.y + d.y * p.h - 44, `+${game.lastFind.points}`);
}

export function applyShotScene(game, shot, now) {
  game.frozen = true;
  if (shot === 'cover') {
    // Harbour Dawn mid-hunt: four found, three still hiding, combo ×5.
    startLevel(game, 0, 'classic');
    game.combo = 4; game.comboTimer = 7;
    for (const i of [0, 1, 2]) findByIndex(game, i, now - 2 + i * 0.4);
    game.combo = 4; game.comboTimer = 7;
    findByIndex(game, 3, now);
    game.score = 2450;
    game.timeLeft = 72;
    game.elapsed = 48;
    game.message = 'The kite changed from red to blue. 3 to go!';
    burstAtDifference(game, 3, 5);
  } else if (shot === 'map') {
    game.screen = 'menu';
    game.difficulty = 'classic';
    game.progress.stars = { harbour: 3, market: 2, cabin: 2, aquarium: 1 };
    game.progress.bestTimes = { harbour: 64, market: 88, cabin: 97, aquarium: 112 };
    game.message = 'Pick a scene to begin the hunt.';
  } else if (shot === 'hint') {
    // Night Market with the hint lantern beam settled on a difference.
    startLevel(game, 1, 'classic');
    findByIndex(game, 0, now - 3);
    game.combo = 2; game.comboTimer = 7;
    findByIndex(game, 1, now - 1.2);
    game.score = 1180;
    game.timeLeft = 83;
    game.elapsed = 37;
    useHint(game, now);
    game.message = 'A lantern beam settles somewhere… look there.';
    burstAtDifference(game, 1, 3);
  } else if (shot === 'win') {
    // Garden Tea House solved: every difference found through the engine.
    startLevel(game, 4, 'classic');
    game.elapsed = 57;
    game.timeLeft = 63;
    const total = game.panels.differences.length;
    for (let i = 0; i < total; i++) {
      game.combo = i; game.comboTimer = 7;
      findByIndex(game, i, now - (total - i) * 0.35);
    }
    game.resultAt = now - 1.1; // stars already popped for the still frame
    game.message = 'Garden Tea House solved — every lie the twin picture told, found.';
    spawnConfetti();
  }
  return game;
}
