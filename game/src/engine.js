// engine.js — the rules of Twin Lanterns: hunt state, timer, combo
// scoring, misclick penalties, hints, stars and saved progress.
// Rendering and sound live elsewhere; this file only decides outcomes.

import { LEVELS, DIFFICULTIES, buildTwinPanels } from './scenes.js';

const SAVE_KEY = 'twin-lanterns-progress-v1';
const COMBO_WINDOW_SECONDS = 7;
const MISCLICK_TIME_PENALTY = 3;
const MISCLICK_SCORE_PENALTY = 50;
const HINT_SCORE_COST = 75;
const HINT_COOLDOWN_SECONDS = 8;

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: play without saving */ }
  return { stars: {}, bestTimes: {}, bestScores: {}, difficulty: 'classic' };
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

export function createGame() {
  return {
    screen: 'menu', // menu | play | pause | win | lose
    levelIndex: 0,
    difficulty: 'classic',
    level: null,
    panels: null,
    timeLeft: 0,
    timeTotal: 0,
    elapsed: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsLeft: 0,
    hintsUsed: 0,
    hintCooldown: 0,
    hintTarget: null, // {x, y, until}
    message: 'Pick a scene to begin the hunt.',
    lastFind: null, // {x, y, points, combo, at}
    lastMiss: null, // {x, y, panel, at}
    shakeUntil: 0,
    zoom: false,
    frozen: false, // screenshot scenes hold the clock
    result: null,
    progress: loadProgress(),
  };
}

export function startLevel(game, levelIndex, difficultyKey) {
  const level = LEVELS[levelIndex];
  const diff = DIFFICULTIES[difficultyKey];
  game.levelIndex = levelIndex;
  game.difficulty = difficultyKey;
  game.level = level;
  game.panels = buildTwinPanels(level, difficultyKey);
  game.timeTotal = diff.seconds;
  game.timeLeft = diff.seconds;
  game.elapsed = 0;
  game.score = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = diff.hints;
  game.hintsUsed = 0;
  game.hintCooldown = 0;
  game.hintTarget = null;
  game.lastFind = null;
  game.lastMiss = null;
  game.result = null;
  game.screen = 'play';
  game.message = `${level.name}: find ${game.panels.differences.length} differences. Click either picture.`;
  game.progress.difficulty = difficultyKey;
  saveProgress(game.progress);
  return game;
}

export function differencesLeft(game) {
  if (!game.panels) return 0;
  return game.panels.differences.filter((d) => !d.found).length;
}

export function comboMultiplier(combo) {
  return 1 + Math.min(combo - 1, 6) * 0.5; // x1, x1.5, x2 ... x4
}

// A click in normalised panel coordinates. Returns an outcome object the
// caller turns into particles, sound and HUD updates.
export function clickPanel(game, panel, nx, ny, now) {
  if (game.screen !== 'play') return { kind: 'ignored' };
  const hit = game.panels.differences.find(
    (d) => !d.found && Math.hypot(d.x - nx, (d.y - ny) * 1.02) <= d.radius,
  );
  if (hit) {
    hit.found = true;
    hit.foundAt = now;
    game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
    game.comboTimer = COMBO_WINDOW_SECONDS;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const scale = DIFFICULTIES[game.difficulty].scoreScale;
    const points = Math.round(100 * comboMultiplier(game.combo) * scale / 5) * 5;
    game.score += points;
    game.lastFind = { x: hit.x, y: hit.y, points, combo: game.combo, at: now, label: hit.label };
    if (game.hintTarget && game.hintTarget.index === hit.index) game.hintTarget = null;
    const left = differencesLeft(game);
    game.message = left > 0
      ? `${hit.label}. ${left} to go!`
      : `${hit.label}. That was the last one!`;
    if (left === 0) finishLevel(game, true);
    return { kind: 'found', difference: hit, points, combo: game.combo, won: left === 0 };
  }
  // Already-found spot: a gentle no-op, not a penalty.
  const already = game.panels.differences.some(
    (d) => d.found && Math.hypot(d.x - nx, (d.y - ny) * 1.02) <= d.radius,
  );
  if (already) {
    game.message = 'Already found that one — keep hunting.';
    return { kind: 'already' };
  }
  game.mistakes += 1;
  game.combo = 0;
  game.comboTimer = 0;
  game.score = Math.max(0, game.score - MISCLICK_SCORE_PENALTY);
  game.timeLeft = Math.max(0, game.timeLeft - MISCLICK_TIME_PENALTY);
  game.lastMiss = { x: nx, y: ny, panel, at: now };
  game.shakeUntil = now + 0.35;
  game.message = `Nothing there — minus ${MISCLICK_TIME_PENALTY} seconds. The lanterns flicker.`;
  if (game.timeLeft <= 0) finishLevel(game, false);
  return { kind: 'miss', mistakes: game.mistakes };
}

export function useHint(game, now) {
  if (game.screen !== 'play') return null;
  if (game.hintsLeft <= 0) { game.message = 'No hints left — trust your eyes.'; return null; }
  if (game.hintCooldown > 0) { game.message = 'The lantern needs a moment to recharge…'; return null; }
  const unfound = game.panels.differences.filter((d) => !d.found);
  if (!unfound.length) return null;
  // Spotlight the difference nearest the middle of the hunt so far, which
  // feels like guidance rather than a giveaway of the hardest one.
  const target = unfound[Math.floor(unfound.length / 2)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.hintCooldown = HINT_COOLDOWN_SECONDS;
  game.score = Math.max(0, game.score - HINT_SCORE_COST);
  game.hintTarget = { index: target.index, x: target.x, y: target.y, until: now + 3.2 };
  game.message = 'A lantern beam settles somewhere… look there.';
  return target;
}

export function tickGame(game, dt, now) {
  if (game.screen !== 'play' || game.frozen) return null;
  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }
  if (game.hintCooldown > 0) game.hintCooldown -= dt;
  if (game.hintTarget && now > game.hintTarget.until) game.hintTarget = null;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    finishLevel(game, false);
    return 'timeout';
  }
  return null;
}

export function starsForResult(game) {
  const timeRatio = game.timeLeft / game.timeTotal;
  if (game.mistakes <= 1 && game.hintsUsed <= 1 && timeRatio > 0.32) return 3;
  if (game.mistakes <= 3 && timeRatio > 0.14) return 2;
  return 1;
}

export function finishLevel(game, won) {
  const timeBonus = won ? Math.round(game.timeLeft) * 10 : 0;
  const flawlessBonus = won && game.mistakes === 0 ? 300 : 0;
  if (won) game.score += timeBonus + flawlessBonus;
  const stars = won ? starsForResult(game) : 0;
  game.result = {
    won,
    stars,
    score: game.score,
    timeBonus,
    flawlessBonus,
    timeLeft: Math.ceil(game.timeLeft),
    elapsed: Math.round(game.elapsed),
    mistakes: game.mistakes,
    hintsUsed: game.hintsUsed,
    bestCombo: game.bestCombo,
    found: game.panels.differences.filter((d) => d.found).length,
    total: game.panels.differences.length,
  };
  game.screen = won ? 'win' : 'lose';
  game.message = won
    ? `${game.level.name} solved — every lie the twin picture told, found.`
    : `Time. ${differencesLeft(game)} difference(s) stayed hidden in ${game.level.name}.`;
  if (won) {
    const id = game.level.id;
    const p = game.progress;
    p.stars[id] = Math.max(p.stars[id] || 0, stars);
    const clearTime = Math.round(game.elapsed);
    if (!p.bestTimes[id] || clearTime < p.bestTimes[id]) p.bestTimes[id] = clearTime;
    if (!p.bestScores[id] || game.score > p.bestScores[id]) p.bestScores[id] = game.score;
    saveProgress(p);
  }
  return game.result;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
