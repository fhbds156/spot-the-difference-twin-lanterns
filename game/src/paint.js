// paint.js — every picture in Twin Lanterns is drawn here, from code.
// Six themed backdrops (harbour dawn, night market, mountain cabin,
// aquarium, garden tea house, orbital station) plus a library of
// hand-drawn vector objects. A scene is data: backdrop + object list,
// so the twin panel is the same painting with a few objects changed.

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  circ(ctx, x, y, r); ctx.fill();
  ctx.restore();
}
function softShadow(ctx, x, y, rx) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#10101e';
  ell(ctx, x, y, rx, rx * 0.24); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- backdrops

function paintHarbourBackdrop(ctx, w, h, t, rnd) {
  ctx.fillStyle = vgrad(ctx, 0, h * 0.62, [[0, '#3b2a63'], [0.45, '#9c4a72'], [0.8, '#f08a4b'], [1, '#ffc46b']]);
  ctx.fillRect(0, 0, w, h * 0.62);
  glow(ctx, w * 0.72, h * 0.55, w * 0.34, '#ffd98a', 0.85);
  ctx.fillStyle = '#ffe9b0'; circ(ctx, w * 0.72, h * 0.55, w * 0.055); ctx.fill();
  // banded dawn clouds
  for (let i = 0; i < 7; i++) {
    const cy = h * (0.08 + i * 0.065), cw = w * (0.24 + rnd() * 0.3), cx = rnd() * w;
    ctx.fillStyle = i % 2 ? 'rgba(255,180,150,0.5)' : 'rgba(90,50,110,0.55)';
    ell(ctx, cx, cy, cw / 2, h * 0.016); ctx.fill();
    ell(ctx, cx + cw * 0.2, cy + 5, cw / 3, h * 0.012); ctx.fill();
  }
  // far headland + lighthouse silhouette
  ctx.fillStyle = '#4a2c52';
  poly(ctx, [[0, h * 0.6], [w * 0.2, h * 0.5], [w * 0.38, h * 0.585], [w * 0.46, h * 0.62], [0, h * 0.62]]); ctx.fill();
  ctx.fillStyle = '#5d3760';
  poly(ctx, [[w * 0.82, h * 0.62], [w * 0.93, h * 0.55], [w, h * 0.585], [w, h * 0.62]]); ctx.fill();
  // water
  ctx.fillStyle = vgrad(ctx, h * 0.62, h, [[0, '#e8835a'], [0.25, '#7a4a72'], [1, '#2c2a55']]);
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  for (let i = 0; i < 90; i++) {
    const y = h * 0.63 + rnd() * h * 0.34;
    const nearSun = Math.abs(rnd() - 0.72) < 0.14;
    const x = nearSun ? w * (0.6 + rnd() * 0.24) : rnd() * w;
    ctx.strokeStyle = nearSun ? 'rgba(255,220,150,0.75)' : 'rgba(255,190,170,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 + rnd() * 22, y); ctx.stroke();
  }
  // pier planks in the foreground
  ctx.fillStyle = '#3a2440'; ctx.fillRect(0, h * 0.93, w, h * 0.07);
  ctx.strokeStyle = 'rgba(255,200,150,0.25)'; ctx.lineWidth = 2;
  for (let x = 0; x < w; x += w / 9) { ctx.beginPath(); ctx.moveTo(x, h * 0.93); ctx.lineTo(x - 14, h); ctx.stroke(); }
}

function paintMarketBackdrop(ctx, w, h, t, rnd) {
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#141b3d'], [0.55, '#2b2350'], [1, '#3d2450']]);
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = `rgba(255,246,220,${0.35 + rnd() * 0.6})`;
    circ(ctx, rnd() * w, rnd() * h * 0.34, 1 + rnd() * 1.6); ctx.fill();
  }
  glow(ctx, w * 0.86, h * 0.13, w * 0.16, '#fff3cf', 0.8);
  ctx.fillStyle = '#fff3cf'; circ(ctx, w * 0.86, h * 0.13, w * 0.042); ctx.fill();
  ctx.fillStyle = '#23204a'; circ(ctx, w * 0.885, h * 0.115, w * 0.036); ctx.fill();
  // rooftops
  ctx.fillStyle = '#1d1838';
  const roofs = [[0, 0.3], [0.16, 0.24], [0.34, 0.31], [0.55, 0.25], [0.74, 0.32], [0.9, 0.27]];
  for (const [rx, ry] of roofs) {
    ctx.fillRect(w * rx, h * ry, w * 0.2, h * 0.42);
    poly(ctx, [[w * rx - 6, h * ry], [w * (rx + 0.1), h * (ry - 0.07)], [w * (rx + 0.2) + 6, h * ry]]); ctx.fill();
  }
  for (let i = 0; i < 26; i++) { // lit windows
    ctx.fillStyle = rnd() > 0.3 ? 'rgba(255,205,110,0.9)' : 'rgba(140,170,255,0.5)';
    ctx.fillRect(w * (0.02 + rnd() * 0.94), h * (0.3 + rnd() * 0.3), 9, 13);
  }
  // cobbled street
  ctx.fillStyle = vgrad(ctx, h * 0.72, h, [[0, '#4a2c50'], [1, '#2a1a38']]);
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.strokeStyle = 'rgba(255,205,160,0.16)'; ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = h * (0.76 + row * 0.07);
    for (let x = (row % 2) * 26; x < w; x += 52) { ell(ctx, x, y, 24, 8); ctx.stroke(); }
  }
  glow(ctx, w * 0.5, h * 0.66, w * 0.55, '#ffb46b', 0.28);
}

function paintCabinBackdrop(ctx, w, h, t, rnd) {
  ctx.fillStyle = vgrad(ctx, 0, h * 0.6, [[0, '#173a52'], [0.6, '#3f7d8c'], [1, '#f2c48d']]);
  ctx.fillRect(0, 0, w, h * 0.62);
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = `rgba(255,250,235,${0.25 + rnd() * 0.55})`;
    circ(ctx, rnd() * w, rnd() * h * 0.3, 1 + rnd() * 1.5); ctx.fill();
  }
  // snow peaks
  const peaks = [[-0.05, 0.58, 0.3, 0.22], [0.22, 0.58, 0.52, 0.15], [0.5, 0.58, 0.78, 0.26], [0.74, 0.58, 1.05, 0.19]];
  for (const [x0, y0, x1, y1] of peaks) {
    ctx.fillStyle = '#5d84a0';
    poly(ctx, [[w * x0, h * y0], [w * ((x0 + x1) / 2), h * y1], [w * x1, h * y0]]); ctx.fill();
    ctx.fillStyle = '#eef6fb';
    const mx = w * ((x0 + x1) / 2);
    poly(ctx, [[mx - w * 0.045, h * (y1 + 0.09)], [mx, h * y1], [mx + w * 0.045, h * (y1 + 0.09)],
               [mx + w * 0.018, h * (y1 + 0.065)], [mx, h * (y1 + 0.095)], [mx - w * 0.02, h * (y1 + 0.06)]]); ctx.fill();
  }
  // pine forest band
  for (let i = 0; i < 30; i++) {
    const x = rnd() * w, s = 26 + rnd() * 40, y = h * 0.6 + rnd() * h * 0.05;
    ctx.fillStyle = i % 2 ? '#1d4a44' : '#26584e';
    poly(ctx, [[x - s / 2, y], [x, y - s * 1.5], [x + s / 2, y]]); ctx.fill();
  }
  // snowfield + frozen pond
  ctx.fillStyle = vgrad(ctx, h * 0.6, h, [[0, '#dfeef5'], [1, '#b9d4e4']]);
  ctx.fillRect(0, h * 0.6, w, h * 0.4);
  ctx.fillStyle = '#a8cfe0'; ell(ctx, w * 0.68, h * 0.86, w * 0.26, h * 0.085); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ell(ctx, w * 0.68, h * 0.86, w * 0.2, h * 0.06); ctx.stroke();
  for (let i = 0; i < 40; i++) { // falling snow, same flakes both panels
    const x = (rnd() * w + t * 12) % w, y = (rnd() * h + t * 26) % h;
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    circ(ctx, x, y, 1.6 + rnd() * 1.8); ctx.fill();
  }
}

function paintAquariumBackdrop(ctx, w, h, t, rnd) {
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#1b6f8e'], [0.5, '#0f4a73'], [1, '#082c52']]);
  ctx.fillRect(0, 0, w, h);
  // god rays
  ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = '#c8f4ff';
  for (let i = 0; i < 5; i++) {
    const x = w * (0.08 + i * 0.2) + Math.sin(t * 0.4 + i) * 8;
    poly(ctx, [[x, 0], [x + w * 0.07, 0], [x + w * 0.16, h * 0.8], [x + w * 0.02, h * 0.8]]); ctx.fill();
  }
  ctx.restore();
  // distant rock arches
  ctx.fillStyle = '#0a3a5e';
  ell(ctx, w * 0.1, h * 0.98, w * 0.3, h * 0.3); ctx.fill();
  ell(ctx, w * 0.95, h * 1.0, w * 0.34, h * 0.36); ctx.fill();
  ctx.fillStyle = '#0d4a6e';
  ell(ctx, w * 0.5, h * 1.04, w * 0.42, h * 0.26); ctx.fill();
  // sand
  ctx.fillStyle = vgrad(ctx, h * 0.86, h, [[0, '#e8d9a8'], [1, '#c9ae72']]);
  ctx.beginPath(); ctx.moveTo(0, h * 0.9);
  for (let x = 0; x <= w; x += w / 8) ctx.lineTo(x, h * 0.9 + Math.sin(x * 0.02) * 7);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 46; i++) { // bubbles rising, identical in both panels
    const x = rnd() * w, y = h - ((rnd() * h + t * (14 + rnd() * 20)) % h);
    ctx.strokeStyle = 'rgba(210,245,255,0.55)'; ctx.lineWidth = 1.4;
    circ(ctx, x, y, 2 + rnd() * 4.5); ctx.stroke();
  }
  for (let i = 0; i < 60; i++) { // marine snow
    ctx.fillStyle = 'rgba(220,245,255,0.35)';
    circ(ctx, rnd() * w, rnd() * h, 1.2); ctx.fill();
  }
}

function paintGardenBackdrop(ctx, w, h, t, rnd) {
  ctx.fillStyle = vgrad(ctx, 0, h * 0.55, [[0, '#8fd0e8'], [0.7, '#cfe8c8'], [1, '#f6e3ae']]);
  ctx.fillRect(0, 0, w, h * 0.55);
  glow(ctx, w * 0.14, h * 0.13, w * 0.2, '#fff2bb', 0.9);
  ctx.fillStyle = '#fff7d0'; circ(ctx, w * 0.14, h * 0.13, w * 0.04); ctx.fill();
  // bamboo fence
  ctx.fillStyle = '#a8b878'; ctx.fillRect(0, h * 0.4, w, h * 0.2);
  for (let x = 0; x < w; x += 17) {
    ctx.fillStyle = (x / 17) % 2 ? '#97a866' : '#b5c484';
    ctx.fillRect(x, h * 0.4, 13, h * 0.2);
    ctx.fillStyle = 'rgba(90,110,50,0.6)'; ctx.fillRect(x, h * 0.47, 13, 3); ctx.fillRect(x, h * 0.54, 13, 3);
  }
  ctx.fillStyle = '#6d7f42'; ctx.fillRect(0, h * 0.395, w, 7);
  // lawn
  ctx.fillStyle = vgrad(ctx, h * 0.6, h, [[0, '#7cb45e'], [1, '#4c8438']]);
  ctx.fillRect(0, h * 0.6, w, h * 0.4);
  for (let i = 0; i < 130; i++) { // grass flecks + tiny wildflowers
    const x = rnd() * w, y = h * 0.61 + rnd() * h * 0.37;
    ctx.strokeStyle = 'rgba(40,90,30,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 6); ctx.stroke();
    if (rnd() > 0.86) { ctx.fillStyle = ['#fff', '#ffd7e8', '#ffe98a'][i % 3]; circ(ctx, x, y - 4, 2.4); ctx.fill(); }
  }
  // koi pond
  ctx.fillStyle = '#3f8f9e'; ell(ctx, w * 0.76, h * 0.85, w * 0.23, h * 0.1); ctx.fill();
  ctx.fillStyle = '#57a8b4'; ell(ctx, w * 0.74, h * 0.84, w * 0.19, h * 0.08); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ell(ctx, w * 0.7, h * 0.85, w * 0.06, h * 0.02); ctx.stroke();
  ell(ctx, w * 0.83, h * 0.88, w * 0.04, h * 0.014); ctx.stroke();
  // stepping stones
  ctx.fillStyle = '#9aa38e';
  for (const [sx, sy, sr] of [[0.3, 0.95, 0.055], [0.42, 0.9, 0.048], [0.53, 0.85, 0.042]]) {
    ell(ctx, w * sx, h * sy, w * sr, h * sr * 0.42); ctx.fill();
  }
}

function paintStationBackdrop(ctx, w, h, t, rnd) {
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#2b3350'], [0.7, '#1d2338'], [1, '#141a2c']]);
  ctx.fillRect(0, 0, w, h);
  // wall panels + rivets
  ctx.strokeStyle = 'rgba(150,180,230,0.18)'; ctx.lineWidth = 2;
  for (let x = 0; x <= w; x += w / 4) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h * 0.82); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, h * 0.41); ctx.lineTo(w, h * 0.41); ctx.stroke();
  ctx.fillStyle = 'rgba(180,205,245,0.5)';
  for (let x = 14; x < w; x += w / 4) for (const y of [14, h * 0.41 - 12, h * 0.41 + 12]) { circ(ctx, x, y, 3); ctx.fill(); }
  // great round window onto Earth
  const wx = w * 0.5, wy = h * 0.4, wr = w * 0.31;
  ctx.save();
  circ(ctx, wx, wy, wr); ctx.clip();
  ctx.fillStyle = '#050914'; ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`;
    circ(ctx, wx - wr + rnd() * wr * 2, wy - wr + rnd() * wr * 2, 0.8 + rnd() * 1.4); ctx.fill();
  }
  const eg = ctx.createRadialGradient(wx - wr * 0.3, wy + wr * 0.75, wr * 0.2, wx, wy + wr * 1.55, wr * 1.5);
  eg.addColorStop(0, '#7fd4ff'); eg.addColorStop(0.55, '#2a7fd4'); eg.addColorStop(1, '#123a7d');
  ctx.fillStyle = eg; circ(ctx, wx, wy + wr * 1.55, wr * 1.5); ctx.fill();
  ctx.fillStyle = 'rgba(90,200,130,0.85)'; // continents
  ell(ctx, wx - wr * 0.45, wy + wr * 0.52, wr * 0.34, wr * 0.16, -0.4); ctx.fill();
  ell(ctx, wx + wr * 0.4, wy + wr * 0.66, wr * 0.28, wr * 0.13, 0.3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; // cloud swirls
  for (let i = 0; i < 7; i++) ell(ctx, wx - wr * 0.7 + rnd() * wr * 1.4, wy + wr * (0.35 + rnd() * 0.5), wr * (0.12 + rnd() * 0.16), wr * 0.045); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#8fa8cc'; ctx.lineWidth = 13; circ(ctx, wx, wy, wr + 5); ctx.stroke();
  ctx.strokeStyle = '#54688c'; ctx.lineWidth = 3; circ(ctx, wx, wy, wr + 13); ctx.stroke();
  ctx.fillStyle = '#c8d8f2';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(ctx, wx + Math.cos(a) * (wr + 5), wy + Math.sin(a) * (wr + 5), 4); ctx.fill();
  }
  // deck floor
  ctx.fillStyle = vgrad(ctx, h * 0.82, h, [[0, '#39466a'], [1, '#202a44']]);
  ctx.fillRect(0, h * 0.82, w, h * 0.18);
  ctx.strokeStyle = 'rgba(160,195,245,0.3)'; ctx.lineWidth = 2;
  for (let x = -w * 0.2; x < w * 1.2; x += w / 7) {
    ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(w / 2 + (x - w / 2) * 0.55, h * 0.82); ctx.stroke();
  }
  glow(ctx, w * 0.5, h * 0.4, w * 0.5, '#6fb7ff', 0.16);
}

const BACKDROPS = {
  harbour: paintHarbourBackdrop,
  market: paintMarketBackdrop,
  cabin: paintCabinBackdrop,
  aquarium: paintAquariumBackdrop,
  garden: paintGardenBackdrop,
  station: paintStationBackdrop,
};

// ------------------------------------------------------------------- objects
// Each painter draws one object centred at (0,0), s = its width in px,
// c / c2 = its colours. The caller translates, flips and bobs.

function drawLantern(ctx, s, c, c2, t) {
  glow(ctx, 0, 0, s * 1.15, '#ffb45e', 0.55 + Math.sin(t * 7 + s) * 0.08);
  ctx.strokeStyle = '#5e3c1e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, -s * 0.42); ctx.stroke();
  const g = ctx.createRadialGradient(0, -s * 0.08, 2, 0, 0, s * 0.52);
  g.addColorStop(0, '#fff3cf'); g.addColorStop(0.55, c); g.addColorStop(1, c2);
  ctx.fillStyle = g; ell(ctx, 0, 0, s * 0.42, s * 0.5); ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,20,0.55)'; ctx.lineWidth = 2;
  for (const k of [-0.26, 0, 0.26]) { ell(ctx, 0, 0, Math.abs(k) * s + 3, s * 0.5); ctx.stroke(); }
  ctx.fillStyle = '#7a4a1e';
  rr(ctx, -s * 0.2, -s * 0.58, s * 0.4, s * 0.14, 3); ctx.fill();
  rr(ctx, -s * 0.2, s * 0.44, s * 0.4, s * 0.14, 3); ctx.fill();
  ctx.strokeStyle = '#c9403d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, s * 0.58); ctx.lineTo(0, s * 0.86); ctx.stroke();
}

function drawBoat(ctx, s, c, c2, t) {
  softShadow(ctx, 0, s * 0.34, s * 0.55);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.78); ctx.lineTo(0, s * 0.1); ctx.stroke();
  ctx.fillStyle = c2; // sail
  poly(ctx, [[3, -s * 0.76], [3, -s * 0.02], [s * 0.42, -s * 0.02]]); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  poly(ctx, [[3, -s * 0.76], [s * 0.2, -s * 0.02], [s * 0.42, -s * 0.02]]); ctx.fill();
  ctx.fillStyle = '#fff3e0';
  poly(ctx, [[-3, -s * 0.68], [-3, -s * 0.02], [-s * 0.3, -s * 0.02]]); ctx.fill();
  ctx.fillStyle = c; // hull
  poly(ctx, [[-s * 0.52, s * 0.02], [s * 0.52, s * 0.02], [s * 0.36, s * 0.3], [-s * 0.36, s * 0.3]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-s * 0.52, s * 0.02, s * 1.04, s * 0.07);
  ctx.fillStyle = '#ffe9b0';
  for (const k of [-0.28, 0, 0.28]) { circ(ctx, s * k, s * 0.18, s * 0.045); ctx.fill(); }
}

function drawFish(ctx, s, c, c2) {
  ctx.fillStyle = c;
  ell(ctx, 0, 0, s * 0.5, s * 0.27); ctx.fill();
  poly(ctx, [[-s * 0.42, 0], [-s * 0.72, -s * 0.3], [-s * 0.66, 0], [-s * 0.72, s * 0.3]]); ctx.fill();
  ctx.fillStyle = c2; // stripes
  for (const k of [-0.12, 0.12, 0.32]) { ell(ctx, s * k, 0, s * 0.07, s * 0.24); ctx.fill(); }
  poly(ctx, [[-s * 0.05, -s * 0.22], [s * 0.16, -s * 0.44], [s * 0.26, -s * 0.18]]); ctx.fill();
  ctx.fillStyle = '#fff'; circ(ctx, s * 0.34, -s * 0.07, s * 0.075); ctx.fill();
  ctx.fillStyle = '#16202e'; circ(ctx, s * 0.36, -s * 0.07, s * 0.04); ctx.fill();
}

function drawPine(ctx, s, c, c2) {
  ctx.fillStyle = '#5e4028'; ctx.fillRect(-s * 0.06, s * 0.3, s * 0.12, s * 0.34);
  for (let i = 0; i < 3; i++) {
    const y = s * (0.36 - i * 0.34), half = s * (0.5 - i * 0.13);
    ctx.fillStyle = i % 2 ? c2 : c;
    poly(ctx, [[-half, y], [0, y - s * 0.52], [half, y]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    poly(ctx, [[-half * 0.4, y - s * 0.34], [0, y - s * 0.52], [half * 0.4, y - s * 0.34],
               [half * 0.16, y - s * 0.4], [0, y - s * 0.33], [-half * 0.18, y - s * 0.41]]); ctx.fill();
  }
}

function drawRoundTree(ctx, s, c, c2) {
  ctx.fillStyle = '#6b4a2e';
  poly(ctx, [[-s * 0.07, s * 0.62], [-s * 0.03, -s * 0.1], [s * 0.05, -s * 0.1], [s * 0.09, s * 0.62]]); ctx.fill();
  ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.lineTo(-s * 0.3, -s * 0.34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 0.08); ctx.lineTo(s * 0.32, -s * 0.3); ctx.stroke();
  for (const [x, y, r, col] of [[-0.3, -0.38, 0.34, c2], [0.3, -0.36, 0.36, c], [0, -0.58, 0.42, c], [-0.05, -0.3, 0.34, c2]]) {
    ctx.fillStyle = col; circ(ctx, s * x, s * y, s * r); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const [x, y] of [[-0.22, -0.62], [0.18, -0.72], [0.34, -0.44]]) { circ(ctx, s * x, s * y, s * 0.05); ctx.fill(); }
}

function drawHouse(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.52, s * 0.6);
  ctx.fillStyle = c; rr(ctx, -s * 0.42, -s * 0.08, s * 0.84, s * 0.58, 4); ctx.fill();
  ctx.fillStyle = c2; // roof with snow
  poly(ctx, [[-s * 0.56, -s * 0.06], [0, -s * 0.52], [s * 0.56, -s * 0.06]]); ctx.fill();
  ctx.fillStyle = '#f4fafc';
  poly(ctx, [[-s * 0.56, -s * 0.06], [0, -s * 0.52], [s * 0.56, -s * 0.06], [s * 0.44, -s * 0.06],
             [0, -s * 0.42], [-s * 0.44, -s * 0.06]]); ctx.fill();
  ctx.fillStyle = '#8a8f96'; ctx.fillRect(s * 0.24, -s * 0.52, s * 0.14, s * 0.3);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  circ(ctx, s * 0.31, -s * 0.62, s * 0.09); ctx.fill();
  circ(ctx, s * 0.38, -s * 0.76, s * 0.12); ctx.fill();
  glow(ctx, -s * 0.2, s * 0.16, s * 0.34, '#ffcf7d', 0.7);
  ctx.fillStyle = '#ffd98a'; rr(ctx, -s * 0.32, s * 0.04, s * 0.24, s * 0.24, 3); ctx.fill();
  ctx.strokeStyle = '#5e4028'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.04); ctx.lineTo(-s * 0.2, s * 0.28);
  ctx.moveTo(-s * 0.32, s * 0.16); ctx.lineTo(-s * 0.08, s * 0.16); ctx.stroke();
  ctx.fillStyle = '#5e3a24'; rr(ctx, s * 0.1, s * 0.06, s * 0.24, s * 0.44, 8); ctx.fill();
  ctx.fillStyle = '#ffc857'; circ(ctx, s * 0.28, s * 0.3, s * 0.035); ctx.fill();
}

function drawCloud(ctx, s, c) {
  ctx.fillStyle = c;
  ell(ctx, 0, 0, s * 0.5, s * 0.2); ctx.fill();
  circ(ctx, -s * 0.24, -s * 0.1, s * 0.22); ctx.fill();
  circ(ctx, s * 0.05, -s * 0.18, s * 0.28); ctx.fill();
  circ(ctx, s * 0.32, -s * 0.08, s * 0.2); ctx.fill();
}

function drawBird(ctx, s, c, c2) {
  ctx.fillStyle = c; ell(ctx, 0, 0, s * 0.42, s * 0.26, -0.15); ctx.fill();
  ctx.fillStyle = c2; ell(ctx, -s * 0.05, -s * 0.12, s * 0.3, s * 0.14, -0.5); ctx.fill(); // wing
  circ(ctx, s * 0.38, -s * 0.18, s * 0.19); ctx.fillStyle = c; ctx.fill();
  ctx.fillStyle = '#f5a623';
  poly(ctx, [[s * 0.54, -s * 0.2], [s * 0.78, -s * 0.12], [s * 0.54, -s * 0.05]]); ctx.fill();
  poly(ctx, [[-s * 0.4, -s * 0.05], [-s * 0.72, -s * 0.28], [-s * 0.66, s * 0.08]]); ctx.fillStyle = c2; ctx.fill();
  ctx.fillStyle = '#16202e'; circ(ctx, s * 0.42, -s * 0.22, s * 0.045); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ell(ctx, s * 0.08, s * 0.1, s * 0.26, s * 0.13, -0.1); ctx.fill();
}

function drawStar(ctx, s, c) {
  glow(ctx, 0, 0, s * 0.9, '#ffe9a8', 0.6);
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? s * 0.22 : s * 0.5;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill();
}

function drawFlower(ctx, s, c, c2) {
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, s * 0.62); ctx.quadraticCurveTo(s * 0.08, s * 0.2, 0, -s * 0.05); ctx.stroke();
  ctx.fillStyle = '#57a047';
  ell(ctx, -s * 0.18, s * 0.34, s * 0.2, s * 0.09, -0.5); ctx.fill();
  ell(ctx, s * 0.18, s * 0.46, s * 0.2, s * 0.09, 0.5); ctx.fill();
  ctx.fillStyle = c;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ell(ctx, Math.cos(a) * s * 0.24, -s * 0.22 + Math.sin(a) * s * 0.24, s * 0.2, s * 0.13, a); ctx.fill();
  }
  ctx.fillStyle = c2; circ(ctx, 0, -s * 0.22, s * 0.15); ctx.fill();
}

function drawMushroom(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.5, s * 0.4);
  ctx.fillStyle = '#f2e4c8';
  poly(ctx, [[-s * 0.16, s * 0.48], [-s * 0.1, -s * 0.05], [s * 0.1, -s * 0.05], [s * 0.16, s * 0.48]]); ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.5, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c2;
  for (const [x, y, r] of [[-0.26, -0.24, 0.09], [0.05, -0.36, 0.11], [0.3, -0.2, 0.08], [-0.05, -0.14, 0.06]]) {
    circ(ctx, s * x, s * y, s * r); ctx.fill();
  }
}

function drawCat(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.5, s * 0.48);
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.4);
  ctx.quadraticCurveTo(s * 0.78, s * 0.34, s * 0.7, -s * 0.18); ctx.stroke();
  ctx.fillStyle = c; ell(ctx, 0, s * 0.18, s * 0.4, s * 0.34); ctx.fill(); // body
  circ(ctx, -s * 0.08, -s * 0.28, s * 0.3); ctx.fill(); // head
  poly(ctx, [[-s * 0.34, -s * 0.42], [-s * 0.3, -s * 0.72], [-s * 0.08, -s * 0.52]]); ctx.fill();
  poly(ctx, [[s * 0.02, -s * 0.54], [s * 0.2, -s * 0.74], [s * 0.24, -s * 0.4]]); ctx.fill();
  ctx.fillStyle = c2;
  poly(ctx, [[-s * 0.29, -s * 0.48], [-s * 0.27, -s * 0.64], [-s * 0.14, -s * 0.5]]); ctx.fill();
  poly(ctx, [[s * 0.07, -s * 0.54], [s * 0.17, -s * 0.66], [s * 0.19, -s * 0.46]]); ctx.fill();
  ell(ctx, -s * 0.02, s * 0.3, s * 0.22, s * 0.2); ctx.fill(); // chest patch
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3;
  for (const dx of [-0.18, 0.04]) { // closed happy eyes
    ctx.beginPath(); ctx.arc(s * dx, -s * 0.3, s * 0.055, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  ctx.fillStyle = '#e87a90'; poly(ctx, [[-s * 0.1, -s * 0.2], [-s * 0.03, -s * 0.2], [-s * 0.065, -s * 0.14]]); ctx.fill();
  ctx.strokeStyle = 'rgba(43,33,24,0.6)'; ctx.lineWidth = 2;
  for (const dy of [-0.16, -0.1]) {
    ctx.beginPath(); ctx.moveTo(-s * 0.2, s * dy); ctx.lineTo(-s * 0.46, s * (dy - 0.03)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.08, s * dy); ctx.lineTo(s * 0.34, s * (dy - 0.03)); ctx.stroke();
  }
  ctx.fillStyle = c;
  ell(ctx, -s * 0.24, s * 0.48, s * 0.16, s * 0.08); ctx.fill();
  ell(ctx, s * 0.14, s * 0.48, s * 0.16, s * 0.08); ctx.fill();
}

function drawBalloon(ctx, s, c, c2) {
  const g = ctx.createRadialGradient(-s * 0.16, -s * 0.3, 2, 0, -s * 0.12, s * 0.55);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, c); g.addColorStop(1, c2);
  ctx.fillStyle = g; ell(ctx, 0, -s * 0.12, s * 0.44, s * 0.54); ctx.fill();
  ctx.fillStyle = c2; poly(ctx, [[-s * 0.07, s * 0.4], [s * 0.07, s * 0.4], [0, s * 0.52]]); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,60,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, s * 0.52);
  ctx.bezierCurveTo(s * 0.16, s * 0.68, -s * 0.16, s * 0.82, 0, s * 1.02); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ell(ctx, -s * 0.18, -s * 0.34, s * 0.1, s * 0.18, 0.4); ctx.fill();
}

function drawKite(ctx, s, c, c2) {
  poly(ctx, [[0, -s * 0.62], [s * 0.42, -s * 0.05], [0, s * 0.62], [-s * 0.42, -s * 0.05]]);
  ctx.fillStyle = c; ctx.fill();
  poly(ctx, [[0, -s * 0.62], [s * 0.42, -s * 0.05], [0, -s * 0.05]]);
  ctx.fillStyle = c2; ctx.fill();
  poly(ctx, [[0, s * 0.62], [-s * 0.42, -s * 0.05], [0, -s * 0.05]]);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,70,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, s * 0.62);
  ctx.bezierCurveTo(s * 0.3, s * 0.85, -s * 0.25, s * 1.05, s * 0.05, s * 1.3); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const y = s * (0.82 + i * 0.2), x = s * (0.14 - i * 0.12);
    ctx.fillStyle = i % 2 ? c : c2;
    poly(ctx, [[x - s * 0.11, y], [x + s * 0.11, y], [x, y + s * 0.12]]); ctx.fill();
  }
}

function drawDuck(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.36, s * 0.5);
  ctx.fillStyle = c; ell(ctx, 0, s * 0.08, s * 0.48, s * 0.3); ctx.fill();
  poly(ctx, [[-s * 0.44, -s * 0.02], [-s * 0.68, -s * 0.3], [-s * 0.5, s * 0.16]]); ctx.fill();
  circ(ctx, s * 0.36, -s * 0.26, s * 0.24); ctx.fill();
  ctx.fillStyle = c2; ell(ctx, -s * 0.04, s * 0.02, s * 0.3, s * 0.16, -0.25); ctx.fill(); // wing
  ctx.fillStyle = '#f58a2a';
  ell(ctx, s * 0.62, -s * 0.2, s * 0.17, s * 0.08); ctx.fill(); // bill
  ctx.fillStyle = '#16202e'; circ(ctx, s * 0.42, -s * 0.32, s * 0.04); ctx.fill();
}

function drawCrab(ctx, s, c, c2) {
  ctx.strokeStyle = c2; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(side * s * 0.34, s * (0.08 + i * 0.12));
    ctx.lineTo(side * s * 0.62, s * (0.2 + i * 0.14));
    ctx.lineTo(side * s * 0.72, s * (0.38 + i * 0.12));
    ctx.stroke();
  }
  ctx.fillStyle = c; ell(ctx, 0, 0, s * 0.44, s * 0.3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ell(ctx, 0, -s * 0.1, s * 0.3, s * 0.14); ctx.fill();
  for (const side of [-1, 1]) { // claws
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.1;
    ctx.beginPath(); ctx.moveTo(side * s * 0.36, -s * 0.14); ctx.lineTo(side * s * 0.56, -s * 0.34); ctx.stroke();
    ctx.fillStyle = c; circ(ctx, side * s * 0.62, -s * 0.42, s * 0.17); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    poly(ctx, [[side * s * 0.62, -s * 0.42], [side * s * 0.8, -s * 0.56], [side * s * 0.78, -s * 0.34]]); ctx.fill();
    ctx.strokeStyle = c2; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(side * s * 0.12, -s * 0.26); ctx.lineTo(side * s * 0.16, -s * 0.42); ctx.stroke();
    ctx.fillStyle = '#fff'; circ(ctx, side * s * 0.17, -s * 0.46, s * 0.075); ctx.fill();
    ctx.fillStyle = '#16202e'; circ(ctx, side * s * 0.17, -s * 0.46, s * 0.04); ctx.fill();
  }
}

function drawUmbrella(ctx, s, c, c2) {
  ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.lineTo(0, s * 0.62);
  ctx.arc(s * 0.11, s * 0.62, s * 0.11, Math.PI, 0, true); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i * Math.PI) / 6, a1 = Math.PI + ((i + 1) * Math.PI) / 6;
    ctx.fillStyle = i % 2 ? c2 : c;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.14);
    ctx.arc(0, -s * 0.14, s * 0.58, a0, a1);
    ctx.quadraticCurveTo(Math.cos((a0 + a1) / 2) * s * 0.46, -s * 0.14 + Math.sin((a0 + a1) / 2) * s * 0.46, 0, -s * 0.14);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4a2e'; circ(ctx, 0, -s * 0.76, s * 0.05); ctx.fill();
}

function drawCoral(ctx, s, c, c2) {
  ctx.strokeStyle = c; ctx.lineCap = 'round';
  const branch = (x, y, len, ang, wid, depth) => {
    if (depth === 0 || len < 4) {
      ctx.fillStyle = c2; circ(ctx, x, y, wid * 0.75); ctx.fill(); return;
    }
    const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
    ctx.lineWidth = wid;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
    branch(nx, ny, len * 0.74, ang - 0.42, wid * 0.72, depth - 1);
    branch(nx, ny, len * 0.78, ang + 0.36, wid * 0.72, depth - 1);
    if (depth > 2) branch(nx, ny, len * 0.6, ang + 0.02, wid * 0.6, depth - 1);
  };
  branch(0, s * 0.55, s * 0.34, -Math.PI / 2, s * 0.13, 4);
}

function drawShell(ctx, s, c, c2) {
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(0, s * 0.42);
  ctx.arc(0, s * 0.42, s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = c2; ctx.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.1 + i * 0.133);
    ctx.beginPath(); ctx.moveTo(0, s * 0.42);
    ctx.lineTo(Math.cos(a) * s * 0.5, s * 0.42 + Math.sin(a) * s * 0.5); ctx.stroke();
  }
  ctx.fillStyle = c2; ell(ctx, 0, s * 0.44, s * 0.14, s * 0.08); ctx.fill();
}

function drawJellyfish(ctx, s, c, c2, t) {
  glow(ctx, 0, -s * 0.1, s * 0.85, c, 0.4);
  ctx.strokeStyle = c2; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x = s * (-0.32 + i * 0.16);
    ctx.beginPath(); ctx.moveTo(x, s * 0.08);
    ctx.bezierCurveTo(x + Math.sin(t * 2 + i) * 7, s * 0.34, x - Math.sin(t * 2 + i) * 7, s * 0.52, x, s * 0.78);
    ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, -s * 0.55, 0, s * 0.15);
  g.addColorStop(0, c2); g.addColorStop(1, c);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.48, Math.PI, 0);
  ctx.quadraticCurveTo(s * 0.24, s * 0.24, 0, s * 0.12);
  ctx.quadraticCurveTo(-s * 0.24, s * 0.24, -s * 0.48, s * 0.1);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ell(ctx, -s * 0.18, -s * 0.24, s * 0.13, s * 0.2, 0.4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const [x, y] of [[0.12, -0.3], [0.28, -0.12], [-0.3, -0.05]]) { circ(ctx, s * x, s * y, s * 0.045); ctx.fill(); }
}

function drawTurtle(ctx, s, c, c2) {
  ctx.fillStyle = c2;
  ell(ctx, -s * 0.42, s * 0.24, s * 0.2, s * 0.1, 0.6); ctx.fill(); // flippers
  ell(ctx, s * 0.3, s * 0.3, s * 0.22, s * 0.1, -0.5); ctx.fill();
  ell(ctx, s * 0.62, -s * 0.05, s * 0.17, s * 0.13); ctx.fill(); // head
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.48, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,60,40,0.55)'; ctx.lineWidth = 3;
  for (const k of [-0.28, 0, 0.28]) { ell(ctx, s * k, -s * 0.02, s * 0.14, s * 0.2); ctx.stroke(); }
  ctx.fillStyle = '#16202e'; circ(ctx, s * 0.68, -s * 0.1, s * 0.035); ctx.fill();
}

function drawTeapot(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.44, s * 0.5);
  ctx.fillStyle = c; ell(ctx, 0, s * 0.05, s * 0.46, s * 0.38); ctx.fill();
  ctx.fillStyle = c2; ell(ctx, 0, s * 0.16, s * 0.46, s * 0.24); ctx.fill();
  ctx.fillStyle = c;
  poly(ctx, [[s * 0.38, -s * 0.12], [s * 0.78, -s * 0.4], [s * 0.8, -s * 0.22], [s * 0.44, s * 0.12]]); ctx.fill(); // spout
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.1;
  ctx.beginPath(); ctx.arc(-s * 0.48, 0, s * 0.24, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke(); // handle
  ell(ctx, 0, -s * 0.34, s * 0.24, s * 0.09); ctx.fill();
  circ(ctx, 0, -s * 0.46, s * 0.09); ctx.fillStyle = c2; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const [x, y] of [[-0.2, -0.05], [0.05, 0.08], [0.24, -0.12]]) { circ(ctx, s * x, s * y, s * 0.045); ctx.fill(); }
}

function drawCup(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.42, s * 0.46);
  ctx.fillStyle = c2; ell(ctx, 0, s * 0.38, s * 0.52, s * 0.1); ctx.fill(); // saucer
  ctx.fillStyle = c;
  poly(ctx, [[-s * 0.38, -s * 0.3], [s * 0.38, -s * 0.3], [s * 0.3, s * 0.34], [-s * 0.3, s * 0.34]]); ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.09;
  ctx.beginPath(); ctx.arc(s * 0.44, 0, s * 0.18, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
  ctx.fillStyle = '#6b3a1e'; ell(ctx, 0, -s * 0.3, s * 0.38, s * 0.09); ctx.fill(); // tea
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ell(ctx, -s * 0.1, -s * 0.32, s * 0.12, s * 0.04); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-0.14, 0.1]) {
    ctx.beginPath(); ctx.moveTo(s * dx, -s * 0.44);
    ctx.bezierCurveTo(s * (dx - 0.1), -s * 0.58, s * (dx + 0.1), -s * 0.68, s * dx, -s * 0.84); ctx.stroke();
  }
}

function drawBookStack(ctx, s, c, c2) {
  const books = [[0.92, c, 0.3], [0.78, c2, 0.02], [0.62, '#3f7d8c', -0.26]];
  for (const [kw, col, ky] of books) {
    ctx.fillStyle = col; rr(ctx, -s * kw / 2, s * ky, s * kw, s * 0.26, 4); ctx.fill();
    ctx.fillStyle = '#f6ecd8'; ctx.fillRect(-s * kw / 2 + 5, s * ky + 4, s * kw - 12, s * 0.26 - 8);
    ctx.fillStyle = col; ctx.fillRect(-s * kw / 2, s * ky, 9, s * 0.26);
    ctx.fillStyle = 'rgba(255,220,140,0.9)'; ctx.fillRect(-s * kw / 2 + 2, s * ky + 5, 4, s * 0.26 - 10);
  }
}

function drawLamp(ctx, s, c, c2, t) {
  glow(ctx, 0, -s * 0.34, s * 1.05, '#ffd98a', 0.55 + Math.sin(t * 5 + s) * 0.06);
  ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, s * 0.62); ctx.lineTo(0, -s * 0.2); ctx.stroke();
  ctx.fillStyle = '#3a3f4a'; ell(ctx, 0, s * 0.66, s * 0.3, s * 0.08); ctx.fill();
  const g = ctx.createLinearGradient(0, -s * 0.62, 0, -s * 0.1);
  g.addColorStop(0, c); g.addColorStop(1, c2);
  ctx.fillStyle = g;
  poly(ctx, [[-s * 0.26, -s * 0.62], [s * 0.26, -s * 0.62], [s * 0.44, -s * 0.08], [-s * 0.44, -s * 0.08]]); ctx.fill();
  ctx.fillStyle = '#fff3cf'; ell(ctx, 0, -s * 0.08, s * 0.44, s * 0.07); ctx.fill();
}

function drawChair(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.62, s * 0.46);
  ctx.fillStyle = c;
  rr(ctx, -s * 0.4, -s * 0.62, s * 0.14, s * 0.95, 5); ctx.fill();
  rr(ctx, s * 0.26, -s * 0.62, s * 0.14, s * 0.95, 5); ctx.fill();
  rr(ctx, -s * 0.4, -s * 0.62, s * 0.8, s * 0.16, 6); ctx.fill();
  rr(ctx, -s * 0.4, -s * 0.3, s * 0.8, s * 0.13, 6); ctx.fill();
  ctx.fillStyle = c2; rr(ctx, -s * 0.46, s * 0.08, s * 0.92, s * 0.16, 6); ctx.fill(); // cushion seat
  ctx.fillStyle = c;
  ctx.fillRect(-s * 0.4, s * 0.24, s * 0.13, s * 0.4);
  ctx.fillRect(s * 0.27, s * 0.24, s * 0.13, s * 0.4);
}

function drawPlant(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.58, s * 0.4);
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = s * (0.55 - Math.abs(i - 3) * 0.06);
    const x = Math.cos(a) * len, y = -s * 0.05 + Math.sin(a) * len;
    ctx.beginPath(); ctx.moveTo(0, s * 0.12); ctx.quadraticCurveTo(x * 0.4, y * 0.7, x, y); ctx.stroke();
    ctx.fillStyle = i % 2 ? c2 : c;
    ell(ctx, x, y, s * 0.16, s * 0.08, a + 0.5); ctx.fill();
  }
  ctx.fillStyle = '#b45a32';
  poly(ctx, [[-s * 0.34, s * 0.1], [s * 0.34, s * 0.1], [s * 0.26, s * 0.58], [-s * 0.26, s * 0.58]]); ctx.fill();
  ctx.fillStyle = '#cd6c3e'; rr(ctx, -s * 0.38, s * 0.02, s * 0.76, s * 0.15, 4); ctx.fill();
}

function drawClock(ctx, s, c, c2) {
  ctx.fillStyle = c; circ(ctx, 0, 0, s * 0.5); ctx.fill();
  ctx.fillStyle = '#f8f1de'; circ(ctx, 0, 0, s * 0.42); ctx.fill();
  ctx.fillStyle = '#3a3244';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(ctx, Math.sin(a) * s * 0.35, -Math.cos(a) * s * 0.35, i % 3 === 0 ? 3.4 : 2); ctx.fill();
  }
  ctx.strokeStyle = '#3a3244'; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.16, -s * 0.2); ctx.stroke(); // hour ~1
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s * 0.08, -s * 0.34); ctx.stroke(); // minute
  ctx.strokeStyle = c2; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, s * 0.08); ctx.lineTo(s * 0.3, s * 0.16); ctx.stroke();
  ctx.fillStyle = c2; circ(ctx, 0, 0, s * 0.05); ctx.fill();
}

function drawPicture(ctx, s, c, c2) {
  ctx.fillStyle = '#7a5526'; rr(ctx, -s * 0.5, -s * 0.42, s, s * 0.84, 5); ctx.fill();
  ctx.fillStyle = '#a87c3a'; rr(ctx, -s * 0.44, -s * 0.36, s * 0.88, s * 0.72, 3); ctx.fill();
  const g = ctx.createLinearGradient(0, -s * 0.32, 0, s * 0.32);
  g.addColorStop(0, c); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(-s * 0.38, -s * 0.3, s * 0.76, s * 0.6);
  ctx.fillStyle = '#ffe9a8'; circ(ctx, s * 0.18, -s * 0.14, s * 0.09); ctx.fill();
  ctx.fillStyle = 'rgba(30,50,70,0.8)';
  poly(ctx, [[-s * 0.38, s * 0.3], [-s * 0.1, -s * 0.05], [s * 0.12, s * 0.3]]); ctx.fill();
  poly(ctx, [[-s * 0.02, s * 0.3], [s * 0.24, s * 0.02], [s * 0.38, s * 0.3]]); ctx.fill();
}

function drawBottle(ctx, s, c, c2) {
  ctx.fillStyle = c;
  rr(ctx, -s * 0.2, -s * 0.02, s * 0.4, s * 0.62, 9); ctx.fill();
  poly(ctx, [[-s * 0.2, 0], [-s * 0.09, -s * 0.34], [s * 0.09, -s * 0.34], [s * 0.2, 0]]); ctx.fill();
  ctx.fillRect(-s * 0.09, -s * 0.52, s * 0.18, s * 0.2);
  ctx.fillStyle = c2; rr(ctx, -s * 0.11, -s * 0.62, s * 0.22, s * 0.12, 3); ctx.fill(); // cork/cap
  ctx.fillStyle = '#f6ecd8'; rr(ctx, -s * 0.15, s * 0.14, s * 0.3, s * 0.3, 3); ctx.fill();
  ctx.fillStyle = c2; circ(ctx, 0, s * 0.29, s * 0.07); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-s * 0.15, -s * 0.28, s * 0.06, s * 0.8);
}

function drawRocket(ctx, s, c, c2, t) {
  const flame = 0.34 + Math.sin(t * 22) * 0.07;
  ctx.fillStyle = '#ff9a3d';
  poly(ctx, [[-s * 0.14, s * 0.42], [0, s * (0.42 + flame)], [s * 0.14, s * 0.42]]); ctx.fill();
  ctx.fillStyle = '#ffd23d';
  poly(ctx, [[-s * 0.08, s * 0.42], [0, s * (0.42 + flame * 0.62)], [s * 0.08, s * 0.42]]); ctx.fill();
  ctx.fillStyle = c2; // fins
  poly(ctx, [[-s * 0.2, s * 0.05], [-s * 0.48, s * 0.48], [-s * 0.18, s * 0.46]]); ctx.fill();
  poly(ctx, [[s * 0.2, s * 0.05], [s * 0.48, s * 0.48], [s * 0.18, s * 0.46]]); ctx.fill();
  const g = ctx.createLinearGradient(-s * 0.24, 0, s * 0.24, 0);
  g.addColorStop(0, '#c9d4e4'); g.addColorStop(0.45, c); g.addColorStop(1, '#93a5bd');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.72);
  ctx.quadraticCurveTo(s * 0.26, -s * 0.34, s * 0.24, s * 0.1);
  ctx.lineTo(s * 0.24, s * 0.44); ctx.lineTo(-s * 0.24, s * 0.44); ctx.lineTo(-s * 0.24, s * 0.1);
  ctx.quadraticCurveTo(-s * 0.26, -s * 0.34, 0, -s * 0.72);
  ctx.fill();
  ctx.fillStyle = c2; rr(ctx, -s * 0.24, s * 0.28, s * 0.48, s * 0.11, 3); ctx.fill();
  ctx.fillStyle = '#274b73'; circ(ctx, 0, -s * 0.14, s * 0.14); ctx.fill();
  ctx.fillStyle = '#9fdcff'; circ(ctx, -s * 0.04, -s * 0.19, s * 0.09); ctx.fill();
  ctx.fillStyle = '#fff'; circ(ctx, -s * 0.07, -s * 0.23, s * 0.035); ctx.fill();
}

function drawPlanet(ctx, s, c, c2) {
  glow(ctx, 0, 0, s * 0.95, c, 0.35);
  const g = ctx.createRadialGradient(-s * 0.18, -s * 0.2, 2, 0, 0, s * 0.52);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, c); g.addColorStop(1, c2);
  ctx.fillStyle = g; circ(ctx, 0, 0, s * 0.42); ctx.fill();
  ctx.save(); circ(ctx, 0, 0, s * 0.42); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (const ky of [-0.18, 0.02, 0.22]) { ell(ctx, 0, s * ky, s * 0.44, s * 0.07); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = c2; ctx.lineWidth = s * 0.09;
  ctx.beginPath(); ctx.ellipse(0, s * 0.06, s * 0.68, s * 0.2, -0.28, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = s * 0.035;
  ctx.beginPath(); ctx.ellipse(0, s * 0.06, s * 0.68, s * 0.2, -0.28, Math.PI * 0.15, Math.PI * 0.8); ctx.stroke();
}

function drawSatellite(ctx, s, c, c2) {
  ctx.fillStyle = '#31508c';
  for (const side of [-1, 1]) {
    rr(ctx, side * s * 0.24, -s * 0.2, side * s * 0.44, s * 0.4, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(170,210,255,0.7)'; ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * s * (0.24 + i * 0.147), -s * 0.2);
      ctx.lineTo(side * s * (0.24 + i * 0.147), s * 0.2); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(side * s * 0.24, 0); ctx.lineTo(side * s * 0.68, 0); ctx.stroke();
  }
  ctx.fillStyle = c; rr(ctx, -s * 0.24, -s * 0.3, s * 0.48, s * 0.6, 8); ctx.fill();
  ctx.fillStyle = c2; rr(ctx, -s * 0.24, -s * 0.3, s * 0.48, s * 0.16, 8); ctx.fill();
  ctx.fillStyle = '#9fdcff'; circ(ctx, 0, s * 0.02, s * 0.11); ctx.fill();
  ctx.strokeStyle = '#c9d4e4'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.3); ctx.lineTo(0, -s * 0.58); ctx.stroke();
  ctx.fillStyle = '#ff5d5d'; circ(ctx, 0, -s * 0.62, s * 0.06); ctx.fill();
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath(); ctx.arc(0, s * 0.44, s * 0.2, Math.PI * 0.15, Math.PI * 0.85); ctx.fill(); // dish
}

function drawSign(ctx, s, c, c2) {
  ctx.fillStyle = '#5e4028'; ctx.fillRect(-s * 0.05, -s * 0.1, s * 0.1, s * 0.72);
  ctx.fillStyle = c; rr(ctx, -s * 0.52, -s * 0.52, s * 1.04, s * 0.46, 7); ctx.fill();
  ctx.strokeStyle = c2; ctx.lineWidth = 3.5; rr(ctx, -s * 0.46, -s * 0.46, s * 0.92, s * 0.34, 5); ctx.stroke();
  ctx.fillStyle = c2;
  circ(ctx, -s * 0.2, -s * 0.29, s * 0.09); ctx.fill(); // painted moon
  ctx.fillStyle = c; circ(ctx, -s * 0.16, -s * 0.33, s * 0.075); ctx.fill();
  ctx.fillRect(s * 0.02, -s * 0.36, s * 0.34, s * 0.07);
  ctx.fillRect(s * 0.02, -s * 0.24, s * 0.26, s * 0.07);
}

function drawBarrel(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.56, s * 0.42);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(-s * 0.36, -s * 0.5);
  ctx.quadraticCurveTo(-s * 0.5, 0, -s * 0.36, s * 0.54);
  ctx.lineTo(s * 0.36, s * 0.54);
  ctx.quadraticCurveTo(s * 0.5, 0, s * 0.36, -s * 0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = c2; ell(ctx, 0, -s * 0.5, s * 0.36, s * 0.1); ctx.fill();
  ctx.strokeStyle = 'rgba(50,30,18,0.65)'; ctx.lineWidth = 3;
  for (const kx of [-0.2, 0, 0.2]) {
    ctx.beginPath(); ctx.moveTo(s * kx, -s * 0.48);
    ctx.quadraticCurveTo(s * kx * 1.35, 0, s * kx, s * 0.52); ctx.stroke();
  }
  ctx.strokeStyle = '#3d3d48'; ctx.lineWidth = 6;
  for (const ky of [-0.3, 0.34]) {
    ctx.beginPath(); ctx.ellipse(0, s * ky, s * 0.455, s * 0.09, 0, 0, Math.PI); ctx.stroke();
  }
}

function drawCrate(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.52, s * 0.5);
  ctx.fillStyle = c; rr(ctx, -s * 0.48, -s * 0.42, s * 0.96, s * 0.92, 4); ctx.fill();
  ctx.strokeStyle = c2; ctx.lineWidth = 5;
  rr(ctx, -s * 0.48, -s * 0.42, s * 0.96, s * 0.92, 4); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.48, -s * 0.42); ctx.lineTo(s * 0.48, s * 0.5);
  ctx.moveTo(s * 0.48, -s * 0.42); ctx.lineTo(-s * 0.48, s * 0.5);
  ctx.stroke();
  ctx.fillStyle = c2;
  for (const [x, y] of [[-0.4, -0.34], [0.4, -0.34], [-0.4, 0.42], [0.4, 0.42]]) { circ(ctx, s * x, s * y, 3.4); ctx.fill(); }
}

function drawPumpkin(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.44, s * 0.46);
  ctx.fillStyle = '#4c7a35';
  poly(ctx, [[-s * 0.05, -s * 0.34], [s * 0.08, -s * 0.58], [s * 0.18, -s * 0.34]]); ctx.fill();
  for (const [kx, col] of [[-0.3, c2], [0.3, c2], [-0.15, c], [0.15, c], [0, c]]) {
    ctx.fillStyle = col; ell(ctx, s * kx, 0, s * 0.24, s * 0.42); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ell(ctx, -s * 0.14, -s * 0.16, s * 0.07, s * 0.18, 0.3); ctx.fill();
}

function drawSnowman(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.66, s * 0.48);
  ctx.fillStyle = '#f2f8fc';
  circ(ctx, 0, s * 0.34, s * 0.4); ctx.fill();
  circ(ctx, 0, -s * 0.22, s * 0.28); ctx.fill();
  ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.34, s * 0.2); ctx.lineTo(-s * 0.68, -s * 0.14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.56, -s * 0.04); ctx.lineTo(-s * 0.72, -s * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.2); ctx.lineTo(s * 0.66, -s * 0.02); ctx.stroke();
  ctx.fillStyle = c; // scarf
  rr(ctx, -s * 0.26, -s * 0.02, s * 0.52, s * 0.14, 7); ctx.fill();
  rr(ctx, s * 0.1, s * 0.06, s * 0.15, s * 0.4, 5); ctx.fill();
  ctx.fillStyle = c2;
  for (const ky of [0.2, 0.34, 0.48]) ctx.fillRect(s * 0.1, s * ky, s * 0.15, s * 0.05);
  ctx.fillStyle = '#2b3244'; // hat
  rr(ctx, -s * 0.3, -s * 0.52, s * 0.6, s * 0.09, 4); ctx.fill();
  rr(ctx, -s * 0.2, -s * 0.86, s * 0.4, s * 0.36, 4); ctx.fill();
  ctx.fillStyle = c; ctx.fillRect(-s * 0.2, -s * 0.6, s * 0.4, s * 0.09);
  ctx.fillStyle = '#2b3244';
  circ(ctx, -s * 0.1, -s * 0.28, s * 0.035); ctx.fill();
  circ(ctx, s * 0.1, -s * 0.28, s * 0.035); ctx.fill();
  ctx.fillStyle = '#f58a2a';
  poly(ctx, [[0, -s * 0.22], [s * 0.3, -s * 0.17], [0, -s * 0.13]]); ctx.fill(); // carrot
  ctx.fillStyle = '#2b3244';
  for (const ky of [0.3, 0.46]) { circ(ctx, -s * 0.08, s * ky, s * 0.04); ctx.fill(); }
}

function drawGift(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.52, s * 0.46);
  ctx.fillStyle = c; rr(ctx, -s * 0.42, -s * 0.18, s * 0.84, s * 0.68, 5); ctx.fill();
  ctx.fillStyle = c2; rr(ctx, -s * 0.48, -s * 0.36, s * 0.96, s * 0.22, 5); ctx.fill();
  ctx.fillRect(-s * 0.08, -s * 0.36, s * 0.16, s * 0.86);
  ctx.strokeStyle = c2; ctx.lineWidth = s * 0.09;
  ell(ctx, -s * 0.17, -s * 0.48, s * 0.17, s * 0.11, -0.5); ctx.stroke();
  ell(ctx, s * 0.17, -s * 0.48, s * 0.17, s * 0.11, 0.5); ctx.stroke();
}

function drawCandle(ctx, s, c, c2, t) {
  glow(ctx, 0, -s * 0.42, s * 0.85, '#ffcf7d', 0.6 + Math.sin(t * 9 + s) * 0.1);
  ctx.fillStyle = c; rr(ctx, -s * 0.2, -s * 0.24, s * 0.4, s * 0.78, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ell(ctx, -s * 0.1, -s * 0.1, s * 0.06, s * 0.2); ctx.fill();
  ctx.fillStyle = c2; ell(ctx, 0, s * 0.56, s * 0.36, s * 0.09); ctx.fill(); // dish
  const flick = Math.sin(t * 11 + s * 2) * s * 0.03;
  ctx.fillStyle = '#ff9a3d';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.72);
  ctx.quadraticCurveTo(s * 0.16 + flick, -s * 0.44, 0, -s * 0.3);
  ctx.quadraticCurveTo(-s * 0.16 + flick, -s * 0.44, 0, -s * 0.72);
  ctx.fill();
  ctx.fillStyle = '#fff3b0'; ell(ctx, flick * 0.5, -s * 0.42, s * 0.055, s * 0.11); ctx.fill();
}

function drawAnchor(ctx, s, c, c2) {
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round';
  circ(ctx, 0, -s * 0.52, s * 0.14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 0.38); ctx.lineTo(0, s * 0.44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.2); ctx.lineTo(s * 0.3, -s * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.46, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
  ctx.fillStyle = c;
  poly(ctx, [[-s * 0.46, s * 0.16], [-s * 0.62, -s * 0.12], [-s * 0.3, -s * 0.02]]); ctx.fill();
  poly(ctx, [[s * 0.46, s * 0.16], [s * 0.62, -s * 0.12], [s * 0.3, -s * 0.02]]); ctx.fill();
  ctx.strokeStyle = c2; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.6);
  ctx.bezierCurveTo(s * 0.44, -s * 0.44, s * 0.3, -s * 0.1, s * 0.05, s * 0.06); ctx.stroke();
}

function drawButterfly(ctx, s, c, c2, t) {
  const flap = 0.55 + Math.abs(Math.sin(t * 6 + s)) * 0.45;
  for (const side of [-1, 1]) {
    ctx.fillStyle = c;
    ell(ctx, side * s * 0.3 * flap, -s * 0.16, s * 0.3 * flap, s * 0.22, side * -0.5); ctx.fill();
    ctx.fillStyle = c2;
    ell(ctx, side * s * 0.26 * flap, s * 0.2, s * 0.24 * flap, s * 0.17, side * 0.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    circ(ctx, side * s * 0.34 * flap, -s * 0.2, s * 0.06); ctx.fill();
  }
  ctx.fillStyle = '#3a2c44'; ell(ctx, 0, 0, s * 0.07, s * 0.34); ctx.fill();
  circ(ctx, 0, -s * 0.36, s * 0.09); ctx.fill();
  ctx.strokeStyle = '#3a2c44'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -s * 0.42);
    ctx.quadraticCurveTo(side * s * 0.2, -s * 0.62, side * s * 0.3, -s * 0.58); ctx.stroke();
  }
}

function drawFrog(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.42, s * 0.48);
  ctx.fillStyle = c; ell(ctx, 0, s * 0.08, s * 0.48, s * 0.36); ctx.fill();
  ctx.fillStyle = c2; ell(ctx, 0, s * 0.22, s * 0.3, s * 0.2); ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = c; circ(ctx, side * s * 0.24, -s * 0.3, s * 0.15); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, side * s * 0.24, -s * 0.32, s * 0.1); ctx.fill();
    ctx.fillStyle = '#16202e'; circ(ctx, side * s * 0.24, -s * 0.32, s * 0.055); ctx.fill();
    ctx.fillStyle = c; ell(ctx, side * s * 0.46, s * 0.38, s * 0.18, s * 0.09, side * 0.3); ctx.fill();
  }
  ctx.strokeStyle = '#2c5a26'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.24, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,170,0.65)';
  circ(ctx, -s * 0.34, -s * 0.02, s * 0.08); ctx.fill();
  circ(ctx, s * 0.34, -s * 0.02, s * 0.08); ctx.fill();
}

function drawBuoy(ctx, s, c, c2, t) {
  softShadow(ctx, 0, s * 0.44, s * 0.44);
  ctx.fillStyle = c;
  poly(ctx, [[-s * 0.34, s * 0.42], [-s * 0.2, -s * 0.3], [s * 0.2, -s * 0.3], [s * 0.34, s * 0.42]]); ctx.fill();
  ctx.fillStyle = c2;
  poly(ctx, [[-s * 0.28, s * 0.08], [-s * 0.24, -s * 0.14], [s * 0.24, -s * 0.14], [s * 0.28, s * 0.08]]); ctx.fill();
  ctx.fillStyle = '#3a3f4a'; ctx.fillRect(-s * 0.05, -s * 0.52, s * 0.1, s * 0.24);
  glow(ctx, 0, -s * 0.6, s * 0.6, '#ff8a7a', 0.45 + Math.sin(t * 4 + s) * 0.2);
  ctx.fillStyle = '#ff5d5d'; circ(ctx, 0, -s * 0.6, s * 0.11); ctx.fill();
}

function drawStall(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.62, s * 0.62);
  ctx.fillStyle = '#5e4028';
  ctx.fillRect(-s * 0.52, -s * 0.3, s * 0.09, s * 0.92);
  ctx.fillRect(s * 0.43, -s * 0.3, s * 0.09, s * 0.92);
  ctx.fillStyle = '#7a5526'; rr(ctx, -s * 0.58, s * 0.18, s * 1.16, s * 0.42, 4); ctx.fill();
  ctx.fillStyle = '#8f683a'; ctx.fillRect(-s * 0.58, s * 0.18, s * 1.16, s * 0.1);
  // striped awning with scalloped edge
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? c2 : c;
    const x = -s * 0.62 + i * s * 0.207;
    poly(ctx, [[x, -s * 0.3], [x + s * 0.1, -s * 0.62], [x + s * 0.31, -s * 0.62], [x + s * 0.207, -s * 0.3]]); ctx.fill();
    circ(ctx, x + s * 0.1, -s * 0.28, s * 0.1); ctx.fill();
  }
  // goods on the counter
  const goods = ['#ffb347', '#ff7a59', '#ffd23d', '#9be15d', '#ff8fab'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = goods[i];
    circ(ctx, s * (-0.4 + i * 0.2), s * 0.1, s * 0.085); ctx.fill();
    circ(ctx, s * (-0.3 + i * 0.2), s * 0.02, s * 0.075); ctx.fill();
  }
}

function drawTableSet(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.58, s * 0.62);
  ctx.fillStyle = c; // cloth
  poly(ctx, [[-s * 0.62, -s * 0.08], [s * 0.62, -s * 0.08], [s * 0.5, s * 0.34], [-s * 0.5, s * 0.34]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 5; i++) ctx.fillRect(s * (-0.5 + i * 0.25), -s * 0.08, s * 0.09, s * 0.42);
  ctx.fillStyle = '#5e4028';
  ctx.fillRect(-s * 0.44, s * 0.34, s * 0.1, s * 0.26);
  ctx.fillRect(s * 0.34, s * 0.34, s * 0.1, s * 0.26);
  ctx.fillStyle = c2; ell(ctx, 0, -s * 0.1, s * 0.64, s * 0.09); ctx.fill(); // tabletop rim
}

function drawTent(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.52, s * 0.66);
  ctx.fillStyle = c;
  poly(ctx, [[-s * 0.66, s * 0.5], [0, -s * 0.58], [s * 0.66, s * 0.5]]); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  poly(ctx, [[0, -s * 0.58], [s * 0.66, s * 0.5], [s * 0.18, s * 0.5]]); ctx.fill();
  glow(ctx, 0, s * 0.18, s * 0.4, '#ffcf7d', 0.75);
  ctx.fillStyle = '#ffd98a';
  poly(ctx, [[-s * 0.2, s * 0.5], [0, -s * 0.16], [s * 0.2, s * 0.5]]); ctx.fill();
  ctx.strokeStyle = c2; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.58); ctx.lineTo(0, -s * 0.5); ctx.stroke();
  ctx.fillStyle = c2;
  poly(ctx, [[0, -s * 0.82], [s * 0.3, -s * 0.72], [0, -s * 0.62]]); ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,40,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.18); ctx.lineTo(-s * 0.86, s * 0.54); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.18); ctx.lineTo(s * 0.86, s * 0.54); ctx.stroke();
}

function drawAstronaut(ctx, s, c, c2) {
  softShadow(ctx, 0, s * 0.66, s * 0.4);
  ctx.fillStyle = c2; rr(ctx, -s * 0.44, -s * 0.34, s * 0.24, s * 0.62, 9); ctx.fill(); // backpack
  ctx.fillStyle = c;
  rr(ctx, -s * 0.3, -s * 0.28, s * 0.62, s * 0.68, 16); ctx.fill(); // torso suit
  rr(ctx, -s * 0.26, s * 0.36, s * 0.24, s * 0.34, 9); ctx.fill(); // legs
  rr(ctx, s * 0.06, s * 0.36, s * 0.24, s * 0.34, 9); ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.19; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.14); ctx.lineTo(-s * 0.52, s * 0.24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.14); ctx.quadraticCurveTo(s * 0.62, -s * 0.3, s * 0.58, -s * 0.62); ctx.stroke(); // waving
  ctx.fillStyle = c2; circ(ctx, s * 0.58, -s * 0.66, s * 0.11); ctx.fill(); // glove
  circ(ctx, -s * 0.54, s * 0.3, s * 0.11); ctx.fill();
  // helmet + gold visor
  ctx.fillStyle = c; circ(ctx, 0, -s * 0.52, s * 0.34); ctx.fill();
  const g = ctx.createRadialGradient(-s * 0.1, -s * 0.62, 2, 0, -s * 0.5, s * 0.3);
  g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.6, '#f5a623'); g.addColorStop(1, '#b45a1e');
  ctx.fillStyle = g; ell(ctx, s * 0.03, -s * 0.5, s * 0.24, s * 0.26); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ell(ctx, -s * 0.08, -s * 0.62, s * 0.07, s * 0.12, 0.4); ctx.fill();
  // chest controls
  ctx.fillStyle = '#d7e2f0'; rr(ctx, -s * 0.17, -s * 0.12, s * 0.36, s * 0.3, 6); ctx.fill();
  const btns = ['#ff5d5d', '#3fd0c9', '#ffc857', '#7dd87d'];
  btns.forEach((col, i) => {
    ctx.fillStyle = col;
    circ(ctx, s * (-0.08 + (i % 2) * 0.17), s * (-0.03 + Math.floor(i / 2) * 0.14), s * 0.045); ctx.fill();
  });
  ctx.fillStyle = c2; rr(ctx, -s * 0.3, s * 0.62, s * 0.28, s * 0.1, 4); ctx.fill(); // boots
  rr(ctx, s * 0.04, s * 0.62, s * 0.28, s * 0.1, 4); ctx.fill();
}

const OBJECT_PAINTERS = {
  lantern: drawLantern, boat: drawBoat, fish: drawFish, pine: drawPine,
  tree: drawRoundTree, house: drawHouse, cloud: drawCloud, bird: drawBird,
  star: drawStar, flower: drawFlower, mushroom: drawMushroom, cat: drawCat,
  balloon: drawBalloon, kite: drawKite, duck: drawDuck, crab: drawCrab,
  umbrella: drawUmbrella, coral: drawCoral, shell: drawShell, jelly: drawJellyfish,
  turtle: drawTurtle, teapot: drawTeapot, cup: drawCup, books: drawBookStack,
  lamp: drawLamp, chair: drawChair, plant: drawPlant, clock: drawClock,
  picture: drawPicture, bottle: drawBottle, rocket: drawRocket, planet: drawPlanet,
  satellite: drawSatellite, sign: drawSign, barrel: drawBarrel, crate: drawCrate,
  pumpkin: drawPumpkin, snowman: drawSnowman, gift: drawGift, candle: drawCandle,
  anchor: drawAnchor, butterfly: drawButterfly, frog: drawFrog, buoy: drawBuoy,
  stall: drawStall, table: drawTableSet, tent: drawTent, astronaut: drawAstronaut,
};

// Kinds that gently bob or drift; both panels share the phase, so a bobbing
// object is still identical in the twin picture.
const BOBBING = { boat: 3, buoy: 4, duck: 3, fish: 4, jelly: 5, turtle: 3, balloon: 5, kite: 4, satellite: 4, planet: 2, astronaut: 4, butterfly: 5, bird: 3, cloud: 2 };

export function paintPanel(ctx, level, objects, w, h, t) {
  const rnd = seededRandom(level.seed);
  BACKDROPS[level.theme](ctx, w, h, t, rnd);
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const o of sorted) {
    const bob = BOBBING[o.k] ? Math.sin(t * 1.6 + o.x * 9 + o.y * 5) * BOBBING[o.k] : 0;
    ctx.save();
    ctx.translate(o.x * w, o.y * h + bob);
    if (o.f) ctx.scale(-1, 1);
    if (o.r) ctx.rotate(o.r);
    OBJECT_PAINTERS[o.k](ctx, o.s * w, o.c, o.c2 || '#ffffff', t);
    ctx.restore();
  }
  // vignette so both panels feel like one lit picture
  const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.42, w / 2, h / 2, w * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,24,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
