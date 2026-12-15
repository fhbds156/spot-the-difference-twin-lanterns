// render.js — painting the frame: twin panels, found markers, hint
// spotlight, combo banner, particles, scene-map cards and end screens.
// The judge-facing moments live here: markers on both pictures, a big
// remaining counter, and time pressure you can see draining.

import { LEVELS } from './scenes.js';
import { paintPanel } from './paint.js';
import { differencesLeft, formatClock } from './engine.js';

export const VIEW = { w: 1096, h: 600 };
export const PANELS = [
  { x: 10, y: 42, w: 528, h: 546, label: '✦ THE ORIGINAL' },
  { x: 558, y: 42, w: 528, h: 546, label: '🏮 THE TWIN — one of them lies' },
];

const panelCanvases = PANELS.map(() => {
  const c = document.createElement('canvas');
  c.width = PANELS[0].w; c.height = PANELS[0].h;
  return c;
});
const thumbnailCache = new Map();

function levelThumbnail(level) {
  if (!thumbnailCache.has(level.id)) {
    const c = document.createElement('canvas');
    c.width = 420; c.height = 420;
    paintPanel(c.getContext('2d'), level, level.objects.filter((o) => !o.id.startsWith('extra')), 420, 420, 1.2);
    thumbnailCache.set(level.id, c);
  }
  return thumbnailCache.get(level.id);
}

// ------------------------------------------------------------- particles
const particles = [];
const floaters = [];

export function spawnFindBurst(px, py, combo) {
  const colors = ['#ffc857', '#ffe9b0', '#ff7a59', '#3fd0c9', '#ff8fab'];
  const n = 26 + combo * 7;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 230;
    particles.push({
      x: px, y: py, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 70,
      life: 0, maxLife: 0.75 + Math.random() * 0.6,
      size: 2.5 + Math.random() * 4.5, color: colors[i % colors.length],
      shape: i % 4 === 0 ? 'star' : 'dot', rot: Math.random() * 6,
    });
  }
}

export function spawnConfetti() {
  const colors = ['#ffc857', '#ff7a59', '#3fd0c9', '#ff8fab', '#9be15d', '#b88ae8'];
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * VIEW.w, y: -20 - Math.random() * 220,
      vx: -35 + Math.random() * 70, vy: 90 + Math.random() * 150,
      life: 0, maxLife: 2.6 + Math.random() * 1.6,
      size: 4 + Math.random() * 6, color: colors[i % colors.length],
      shape: 'rect', rot: Math.random() * 6, spin: -4 + Math.random() * 8,
    });
  }
}

export function spawnScoreFloater(px, py, text, color = '#ffe9b0') {
  floaters.push({ x: px, y: py, text, color, life: 0, maxLife: 1.5 });
}

function stepParticles(ctx, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life > p.maxLife) { particles.splice(i, 1); continue; }
    p.vy += (p.shape === 'rect' ? 55 : 300) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += (p.spin || 2) * dt;
    const alpha = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else if (p.shape === 'star') {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4, r = k % 2 ? p.size * 0.45 : p.size;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
    } else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.life += dt;
    if (f.life > f.maxLife) { floaters.splice(i, 1); continue; }
    const rise = f.life * 46;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (f.maxLife - f.life) / 0.5);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(30,16,40,0.85)';
    ctx.strokeText(f.text, f.x, f.y - rise);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - rise);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- helpers
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function drawButton(ctx, game, id, x, y, w, h, label, primary = false) {
  game._buttons.push({ id, x, y, w, h });
  const hover = game.mouse && game.mouse.x >= x && game.mouse.x <= x + w
    && game.mouse.y >= y && game.mouse.y <= y + h;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (primary) { g.addColorStop(0, '#e8a83d'); g.addColorStop(1, '#c97e1e'); }
  else { g.addColorStop(0, hover ? '#4a3870' : '#382a52'); g.addColorStop(1, '#2a1f42'); }
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = primary || hover ? '#ffe9b0' : '#5a4480';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = primary ? '#3a2405' : '#f6ead2';
  ctx.font = `bold ${h > 48 ? 21 : 18}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function hitButton(game, x, y) {
  const list = game._buttons || [];
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

export function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      return { panel: i, nx: (x - p.x) / p.w, ny: (y - p.y) / p.h };
    }
  }
  return null;
}

// ------------------------------------------------------------------- menu
function drawMenu(ctx, game, now) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#2a1c44'); g.addColorStop(1, '#170f2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // drifting lantern glows
  for (let i = 0; i < 9; i++) {
    const x = ((i * 137 + now * 9) % (VIEW.w + 80)) - 40;
    const y = 60 + ((i * 71) % 480) + Math.sin(now * 0.9 + i * 2) * 12;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, 46);
    rg.addColorStop(0, 'rgba(255,180,94,0.5)'); rg.addColorStop(1, 'rgba(255,180,94,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('🏮 Twin Lanterns 🏮', VIEW.w / 2, 56);
  ctx.fillStyle = '#c9b48c';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Six scenes, each painted twice. One picture lies — find every difference before the light runs out.', VIEW.w / 2, 88);

  const cardW = 344, cardH = 224, gap = 16, x0 = (VIEW.w - cardW * 3 - gap * 2) / 2, y0 = 108;
  LEVELS.forEach((level, i) => {
    const x = x0 + (i % 3) * (cardW + gap);
    const y = y0 + Math.floor(i / 3) * (cardH + 14);
    const hover = game.mouse && game.mouse.x >= x && game.mouse.x <= x + cardW
      && game.mouse.y >= y && game.mouse.y <= y + cardH;
    game._buttons.push({ id: `level-${i}`, x, y, w: cardW, h: cardH });
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = hover ? 26 : 14; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#241a38';
    rr(ctx, x, y, cardW, cardH, 16); ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, x + 6, y + 6, cardW - 12, 148, 12); ctx.clip();
    ctx.drawImage(levelThumbnail(level), 0, 70, 420, 280, x + 6, y + 6, cardW - 12, 148);
    ctx.restore();
    ctx.strokeStyle = hover ? '#ffc857' : '#4a3566';
    ctx.lineWidth = hover ? 3.5 : 2;
    rr(ctx, x, y, cardW, cardH, 16); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`${i + 1}. ${level.name}`, x + 16, y + 182);
    const stars = game.progress.stars[level.id] || 0;
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#ffc857';
    ctx.fillText('★★★'.slice(0, stars), x + 16, y + 208);
    ctx.fillStyle = '#6a5a84';
    ctx.fillText('★★★'.slice(0, 3 - stars), x + 16 + stars * 21, y + 208);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c9b48c';
    ctx.font = '15px Georgia, serif';
    const best = game.progress.bestTimes[level.id];
    ctx.fillText(best ? `best ${formatClock(best)}` : 'not solved yet', x + cardW - 16, y + 208);
    ctx.fillStyle = '#8fd8d2';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('PLAY ▸', x + cardW - 16, y + 182);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9b48c';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Pick a difficulty on the right, then a scene.  Click a difference in either picture — combos pay, misclicks cost 3 seconds.', VIEW.w / 2, VIEW.h - 12);
}

// ------------------------------------------------------------------- play
function drawFoundMarker(ctx, cx, cy, radius, age, now) {
  const pulse = age < 0.6 ? 1 + (0.6 - age) * 0.55 : 1 + Math.sin(now * 3 + cx) * 0.03;
  const r = radius * pulse;
  ctx.save();
  ctx.shadowColor = 'rgba(255,200,87,0.95)';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#ffc857';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,243,214,0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.stroke();
  // check badge
  const bx = cx + r * 0.72, by = cy - r * 0.72;
  ctx.fillStyle = '#ffc857';
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#5e3c05'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 7, by + 0.5); ctx.lineTo(bx - 2, by + 5.5); ctx.lineTo(bx + 7.5, by - 5.5);
  ctx.stroke();
  ctx.restore();
}

function drawHintSpotlight(ctx, cx, cy, now) {
  const r = 58 + Math.sin(now * 5) * 9;
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.7);
  g.addColorStop(0, 'rgba(120,240,230,0.34)');
  g.addColorStop(1, 'rgba(120,240,230,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3fd0c9';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -now * 46;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#0e3f44';
  rr(ctx, cx - 34, cy - r - 34, 68, 26, 13); ctx.fill();
  ctx.strokeStyle = '#3fd0c9'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#b8fff8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('💡 HERE', cx, cy - r - 16);
  ctx.restore();
}

function drawPlay(ctx, game, now, dt) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, '#241839'); bg.addColorStop(1, '#150e26');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // draining time bar across the very top
  const ratio = Math.max(0, game.timeLeft / game.timeTotal);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(0, 0, VIEW.w, 7);
  ctx.fillStyle = ratio > 0.35 ? '#3fd0c9' : ratio > 0.16 ? '#ffc857' : '#ff5d5d';
  ctx.fillRect(0, 0, VIEW.w * ratio, 7);

  const shaking = now < game.shakeUntil;
  const shakeX = shaking ? Math.sin(now * 90) * 6 : 0;

  PANELS.forEach((panel, i) => {
    const objects = i === 0 ? game.panels.original : game.panels.twin;
    paintPanel(panelCanvases[i].getContext('2d'), game.level, objects, panel.w, panel.h, now);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 7;
    ctx.fillStyle = '#000';
    rr(ctx, panel.x + shakeX, panel.y, panel.w, panel.h, 14); ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, panel.x + shakeX, panel.y, panel.w, panel.h, 14); ctx.clip();
    ctx.drawImage(panelCanvases[i], panel.x + shakeX, panel.y);
    ctx.restore();
    ctx.strokeStyle = i === 0 ? '#8a6ab8' : '#ffc857';
    ctx.lineWidth = 3;
    rr(ctx, panel.x + shakeX, panel.y, panel.w, panel.h, 14); ctx.stroke();
    // panel label
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = i === 0 ? 'left' : 'right';
    ctx.fillStyle = i === 0 ? '#c9b8e8' : '#ffd98a';
    ctx.fillText(panel.label, i === 0 ? panel.x + 4 : panel.x + panel.w - 4, 30);
  });

  // markers on both panels
  for (const d of game.panels.differences) {
    for (const panel of PANELS) {
      const cx = panel.x + shakeX + d.x * panel.w;
      const cy = panel.y + d.y * panel.h;
      if (d.found) {
        drawFoundMarker(ctx, cx, cy, Math.min(64, Math.max(34, d.radius * panel.w * 0.86)), now - (d.foundAt || 0), now);
      } else if (game.screen === 'lose') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,93,93,0.95)';
        ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(62, Math.max(32, d.radius * panel.w * 0.86)), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  // centre medallion: differences remaining, readable at a glance
  const left = differencesLeft(game);
  const mx = VIEW.w / 2, my = 300;
  ctx.save();
  ctx.shadowColor = 'rgba(255,180,94,0.8)'; ctx.shadowBlur = 22;
  const mg = ctx.createRadialGradient(mx - 8, my - 10, 4, mx, my, 42);
  mg.addColorStop(0, '#ffe9b0'); mg.addColorStop(0.6, '#ffc857'); mg.addColorStop(1, '#c97e1e');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a2c05';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(String(left), mx, my + 6);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(left === 1 ? 'LEFT' : 'LEFT', mx, my + 24);
  ctx.fillStyle = '#c9b48c';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('vs', mx, 30);

  if (game.hintTarget && game.screen === 'play') {
    for (const panel of PANELS) {
      drawHintSpotlight(ctx, panel.x + game.hintTarget.x * panel.w, panel.y + game.hintTarget.y * panel.h, now);
    }
  }

  // misclick X
  if (game.lastMiss && now - game.lastMiss.at < 0.85) {
    const panel = PANELS[game.lastMiss.panel];
    const cx = panel.x + game.lastMiss.x * panel.w;
    const cy = panel.y + game.lastMiss.y * panel.h;
    const a = 1 - (now - game.lastMiss.at) / 0.85;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy - 17); ctx.lineTo(cx + 17, cy + 17);
    ctx.moveTo(cx + 17, cy - 17); ctx.lineTo(cx - 17, cy + 17);
    ctx.stroke();
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8a8a';
    ctx.fillText('−3s', cx, cy - 30);
    ctx.restore();
  }

  // combo banner
  if (game.lastFind && game.lastFind.combo >= 2 && now - game.lastFind.at < 1.7 && game.screen === 'play') {
    const age = now - game.lastFind.at;
    const pop = age < 0.18 ? 0.7 + (age / 0.18) * 0.42 : 1.12 - Math.min(0.12, (age - 0.18) * 0.2);
    ctx.save();
    ctx.translate(VIEW.w / 2, 84);
    ctx.scale(pop, pop);
    ctx.globalAlpha = age > 1.25 ? 1 - (age - 1.25) / 0.45 : 1;
    const g = ctx.createLinearGradient(-190, 0, 190, 0);
    g.addColorStop(0, '#c9403d'); g.addColorStop(0.5, '#ff7a59'); g.addColorStop(1, '#ffc857');
    ctx.fillStyle = g;
    rr(ctx, -196, -31, 392, 62, 31); ctx.fill();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff8ea';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 COMBO ×${game.lastFind.combo}   +${game.lastFind.points}`, 0, 12);
    ctx.restore();
  }

  // low-time heartbeat vignette
  if (game.screen === 'play' && game.timeLeft < 15 && !game.frozen) {
    const a = 0.16 + Math.sin(now * 6) * 0.1;
    const g = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.w * 0.34, VIEW.w / 2, VIEW.h / 2, VIEW.w * 0.62);
    g.addColorStop(0, 'rgba(255,40,40,0)');
    g.addColorStop(1, `rgba(255,40,40,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }

  // magnifier lens
  if (game.zoom && game.screen === 'play' && game.mouse) {
    const hit = panelAt(game.mouse.x, game.mouse.y);
    if (hit) {
      const panel = PANELS[hit.panel];
      const R = 112, zoomK = 1.9;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, R, 0, Math.PI * 2);
      ctx.fillStyle = '#000'; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      ctx.drawImage(
        panelCanvases[hit.panel],
        hit.nx * panel.w - R / zoomK, hit.ny * panel.h - R / zoomK,
        (R * 2) / zoomK, (R * 2) / zoomK,
        game.mouse.x - R, game.mouse.y - R, R * 2, R * 2,
      );
      ctx.restore();
      ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, R - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#4a2c05';
      rr(ctx, game.mouse.x - 30, game.mouse.y + R - 14, 60, 26, 13); ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('🔍 1.9×', game.mouse.x, game.mouse.y + R + 4);
    }
  }

  if (game.screen === 'play') stepParticles(ctx, dt);
}

// ------------------------------------------------------------- end screens
function drawEndCard(ctx, game, now) {
  const r = game.result;
  ctx.fillStyle = r.won ? 'rgba(18,10,32,0.62)' : 'rgba(18,10,32,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const cw = 580, ch = 470, x = (VIEW.w - cw) / 2, y = (VIEW.h - ch) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(0, y, 0, y + ch);
  g.addColorStop(0, '#342452'); g.addColorStop(1, '#211638');
  ctx.fillStyle = g;
  rr(ctx, x, y, cw, ch, 22); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = r.won ? '#ffc857' : '#8a6ab8';
  ctx.lineWidth = 3;
  rr(ctx, x, y, cw, ch, 22); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(r.won ? '🏮 Scene Solved!' : '🌙 The Light Ran Out', VIEW.w / 2, y + 58);
  ctx.fillStyle = '#c9b48c';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(`${game.level.name} · ${game.difficulty} · found ${r.found} of ${r.total}`, VIEW.w / 2, y + 88);

  if (r.won) {
    for (let i = 0; i < 3; i++) {
      const sx = VIEW.w / 2 + (i - 1) * 92, sy = y + 148;
      const earned = i < r.stars;
      const popAge = now - (game.resultAt || now) - i * 0.28;
      const scale = earned && popAge > 0 && popAge < 0.4 ? 0.4 + (popAge / 0.4) * 0.85 : 1;
      ctx.save();
      ctx.translate(sx, sy); ctx.scale(scale, scale);
      if (earned) { ctx.shadowColor = 'rgba(255,200,87,0.95)'; ctx.shadowBlur = 26; }
      ctx.fillStyle = earned ? '#ffc857' : '#4a3a66';
      ctx.font = '72px Georgia, serif';
      ctx.fillText('★', 0, 26);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#ff8a8a';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('The dashed rings show what stayed hidden.', VIEW.w / 2, y + 140);
  }

  const rows = r.won
    ? [
        ['Differences found', `${r.found} / ${r.total}`],
        ['Time bonus', `+${r.timeBonus}`],
        ...(r.flawlessBonus ? [['Flawless hunt', `+${r.flawlessBonus}`]] : []),
        ['Best combo', `×${r.bestCombo}`],
        ['Misclicks · hints', `${r.mistakes} · ${r.hintsUsed}`],
      ]
    : [
        ['Differences found', `${r.found} / ${r.total}`],
        ['Best combo', `×${r.bestCombo}`],
        ['Misclicks · hints', `${r.mistakes} · ${r.hintsUsed}`],
      ];
  let ry = y + (r.won ? 198 : 196);
  ctx.font = '19px Georgia, serif';
  for (const [k, v] of rows) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#c9b48c';
    ctx.fillText(k, x + 92, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = '#f6ead2';
    ctx.fillText(v, x + cw - 92, ry);
    ctx.strokeStyle = 'rgba(201,180,140,0.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 92, ry + 10); ctx.lineTo(x + cw - 92, ry + 10); ctx.stroke();
    ry += 32;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Score  ${r.score.toLocaleString('en-US')}`, VIEW.w / 2, ry + 14);

  const by = y + ch - 72;
  if (r.won && game.levelIndex < LEVELS.length - 1) {
    drawButton(ctx, game, 'next', x + 52, by, 218, 52, 'Next scene ▸', true);
    drawButton(ctx, game, 'replay', x + 286, by, 118, 52, '↻ Replay');
    drawButton(ctx, game, 'menu', x + 420, by, 108, 52, '🗺 Map');
  } else {
    drawButton(ctx, game, 'replay', x + 92, by, 190, 52, r.won ? '↻ Replay' : '↻ Try again', true);
    drawButton(ctx, game, 'menu', x + 298, by, 190, 52, '🗺 Scene map');
  }
}

function drawPause(ctx, game) {
  ctx.fillStyle = 'rgba(14,8,28,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('⏸ Paused', VIEW.w / 2, 218);
  ctx.fillStyle = '#c9b48c';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The lanterns wait. The twin picture is not getting any more honest.', VIEW.w / 2, 254);
  drawButton(ctx, game, 'resume', VIEW.w / 2 - 130, 292, 260, 56, '▶ Resume', true);
  drawButton(ctx, game, 'replay', VIEW.w / 2 - 130, 362, 124, 50, '↻ Restart');
  drawButton(ctx, game, 'menu', VIEW.w / 2 + 6, 362, 124, 50, '🗺 Map');
}

export function renderFrame(ctx, game, now, dt) {
  game._buttons = [];
  if (game.screen === 'menu') {
    drawMenu(ctx, game, now);
    stepParticles(ctx, dt);
    return;
  }
  drawPlay(ctx, game, now, dt);
  if (game.screen === 'win' || game.screen === 'lose') drawEndCard(ctx, game, now);
  if (game.screen === 'pause') drawPause(ctx, game);
  if (game.screen !== 'play') stepParticles(ctx, dt);
}
