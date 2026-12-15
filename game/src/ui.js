// ui.js — the DOM chrome around the canvas: header HUD (differences left,
// clock, score, combo), the side rail (scene card, difficulty, hint and
// tools) and the footer progress pips. Canvas paints the pictures; this
// file keeps every number around them honest.

import { differencesLeft, formatClock } from './engine.js';

const el = (id) => document.getElementById(id);

export function refreshHud(game) {
  const inScene = game.level && game.screen !== 'menu';
  el('hudLeft').textContent = inScene ? String(differencesLeft(game)) : '–';
  el('hudTime').textContent = inScene ? formatClock(game.timeLeft) : '–';
  el('hudScore').textContent = game.score.toLocaleString('en-US');
  el('hudCombo').textContent = game.combo >= 2 ? `×${game.combo} 🔥` : game.combo === 1 ? '×1' : '—';
  el('statTime').classList.toggle('danger', inScene && game.screen === 'play' && game.timeLeft < 15);

  if (inScene) {
    el('levelKicker').textContent = `Scene ${game.levelIndex + 1} of 6 · ${game.difficulty}`;
    el('levelName').textContent = game.level.name;
    el('levelSub').textContent = game.level.sub;
    const stars = game.progress.stars[game.level.id] || 0;
    el('levelStars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  } else {
    el('levelKicker').textContent = 'Scene map';
    el('levelName').textContent = 'Choose a scene';
    el('levelSub').textContent = 'Two pictures, lit by twin lanterns. One of them is lying.';
    const total = Object.values(game.progress.stars).reduce((a, b) => a + b, 0);
    el('levelStars').textContent = total ? `★ ${total} / 18 earned` : '';
  }

  for (const key of ['relaxed', 'classic', 'expert']) {
    el(`diff-${key}`).classList.toggle('on', game.difficulty === key);
  }
  const hintBtn = el('btnHint');
  el('hintCount').textContent = inScene ? `(${game.hintsLeft} left)` : '';
  hintBtn.disabled = !(game.screen === 'play' && game.hintsLeft > 0 && game.hintCooldown <= 0);
  el('btnZoom').classList.toggle('on', game.zoom);
  el('btnPause').textContent = game.screen === 'pause' ? '▶ Resume' : '⏸ Pause';
  el('message').textContent = game.message;

  const pips = el('pips');
  const total = inScene ? game.panels.differences.length : 0;
  if (pips.childElementCount !== total) {
    pips.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pip = document.createElement('div');
      pip.className = 'pip';
      pip.textContent = '✓';
      pips.appendChild(pip);
    }
  }
  if (inScene) {
    game.panels.differences.forEach((d, i) => {
      pips.children[i].classList.toggle('found', d.found);
    });
  }

  const left = inScene ? differencesLeft(game) : 0;
  el('status').textContent = inScene
    ? `${game.screen}. ${game.level.name}. ${left} differences left. Score ${game.score}. Combo ${game.combo}. Time ${formatClock(game.timeLeft)}.`
    : `${game.screen}. Scene map.`;
}
