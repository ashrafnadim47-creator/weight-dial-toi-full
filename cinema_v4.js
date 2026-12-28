// cinema_v4.js — Shared fast @TOI-Histoire cinema helpers for full 8-min v4 video.
// Zero slow per-frame CPU blur(): pre-baked soft bokeh canvases render in ~0.1ms/frame!
const { createCanvas } = require('@napi-rs/canvas');
const { W, H, INK, clamp, lerp, hash } = require('./engine/core');

const easeOut = p => 1 - Math.pow(1 - clamp(p), 3);

// Lazy pre-baked soft bokeh cache (built once per shard worker)
const _bokehCache = new Map();
function getBokeh(key, drawFn, bw = 180, bh = 101) {
  if (_bokehCache.has(key)) return _bokehCache.get(key);
  const full = createCanvas(W, H);
  drawFn(full.getContext('2d'));
  const small = createCanvas(bw, bh);
  const sc = small.getContext('2d');
  sc.drawImage(full, 0, 0, bw, bh);
  const blur = createCanvas(W, H);
  const bc = blur.getContext('2d');
  bc.imageSmoothingEnabled = true;
  bc.drawImage(small, 0, 0, W, H);
  const s2 = createCanvas(Math.round(bw * 0.72), Math.round(bh * 0.72));
  s2.getContext('2d').drawImage(blur, 0, 0, s2.width, s2.height);
  bc.drawImage(s2, 0, 0, W, H);
  const entry = { full, blur };
  _bokehCache.set(key, entry);
  return entry;
}

// Warm diagonal window sunbeams matching @TOI-Histoire lighting
function drawSunbeams(c, t, alpha = 0.22, dir = 1, colRGB = '255,228,155') {
  c.save();
  c.globalCompositeOperation = 'screen';
  const drift = Math.sin(t * 0.45) * 26;
  for (let i = 0; i < 3; i++) {
    const x0 = dir > 0 ? 110 + i * 335 + drift : W - 110 - i * 335 + drift;
    const w = 165 + (i % 2) * 85;
    const g = c.createLinearGradient(x0, 0, x0 + dir * 480, H);
    g.addColorStop(0, `rgba(${colRGB}, ${alpha * (0.95 - i * 0.14)})`);
    g.addColorStop(0.58, `rgba(${colRGB}, ${alpha * 0.45})`);
    g.addColorStop(1, `rgba(${colRGB}, 0)`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x0, -20);
    c.lineTo(x0 + w, -20);
    c.lineTo(x0 + w + dir * 560, H + 20);
    c.lineTo(x0 + dir * 460, H + 20);
    c.closePath();
    c.fill();
  }
  c.restore();
}

// Subtle foreground occlusion edge (locker / doorway / bus pole) for real 3D depth
function drawForegroundEdge(c, side = 'left', width = 165, col = '#6e1026', vents = true) {
  c.save();
  const x = side === 'left' ? -20 : W - width + 20;
  c.fillStyle = col;
  c.strokeStyle = INK;
  c.lineWidth = 10;
  c.fillRect(x, -20, width, H + 40);
  c.strokeRect(x, -20, width, H + 40);
  if (vents) {
    c.fillStyle = 'rgba(20,5,35,0.42)';
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.roundRect(x + 34, 175 + i * 28, width - 68, 12, 6); c.fill();
    }
  }
  c.fillStyle = 'rgba(255,215,170,0.16)';
  c.fillRect(side === 'left' ? x + width - 18 : x + 4, -20, 14, H + 40);
  c.restore();
}

// Anchored contact shadow ellipse under feet/shoes
function drawFloorShadow(c, x, y, rx = 115, ry = 22, alpha = 0.36) {
  c.save();
  const g = c.createRadialGradient(x, y, rx * 0.1, x, y, rx);
  g.addColorStop(0, `rgba(22, 8, 52, ${alpha})`);
  g.addColorStop(1, 'rgba(22, 8, 52, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

// Floor-level corridor tile or street pavement background for shoe macros
function drawTileFloorMacro(c, blurBg, camX = 0, shake = 0, street = false) {
  c.save();
  c.drawImage(blurBg, -140 - camX * 0.4, -460, W + 280, H * 1.15);
  c.fillStyle = street ? 'rgba(255,195,130,0.16)' : 'rgba(255,224,155,0.16)';
  c.fillRect(0, 0, W, H * 0.56);
  c.restore();

  const horY = H * 0.52 + shake;
  const g = c.createLinearGradient(0, horY, 0, H);
  if (street) {
    g.addColorStop(0, '#44465e'); g.addColorStop(0.5, '#555873'); g.addColorStop(1, '#34364a');
  } else {
    g.addColorStop(0, '#cfc3e0'); g.addColorStop(0.45, '#e8e1f2'); g.addColorStop(1, '#c3b8d9');
  }
  c.fillStyle = g;
  c.fillRect(0, horY, W, H - horY);

  if (!street) {
    c.save();
    c.fillStyle = 'rgba(255, 232, 165, 0.36)';
    c.beginPath();
    c.moveTo(W * 0.18, horY); c.lineTo(W * 0.58, horY); c.lineTo(W * 0.92, H); c.lineTo(W * 0.25, H);
    c.closePath(); c.fill();
    c.restore();
  }

  c.save();
  c.strokeStyle = street ? 'rgba(255,255,255,0.16)' : 'rgba(55, 28, 102, 0.28)';
  c.lineWidth = 4;
  const vpX = W * 0.5 - camX * 0.8;
  for (let i = -7; i <= 7; i++) {
    c.beginPath(); c.moveTo(vpX + i * 95, horY); c.lineTo(vpX + i * 330, H + 40); c.stroke();
  }
  for (let r = 0; r < 6; r++) {
    const f = Math.pow((r + 0.5) / 6, 1.55);
    const ry = lerp(horY, H, f);
    c.beginPath(); c.moveTo(0, ry); c.lineTo(W, ry); c.stroke();
  }
  c.restore();
}

// Huge crisp hero sneakers with extended blue pant legs going cleanly off top (-1450)
function drawHeroFeetMacro(c, cx, footY, scale = 1.0, stomp = 0, shake = 0, diegeticLabel = '', dustU = -1) {
  c.save();
  c.translate(cx, footY + shake);
  c.scale(scale, scale);

  if (diegeticLabel) {
    c.save();
    c.strokeStyle = '#ffe066'; c.lineWidth = 7; c.setLineDash([18, 12]);
    c.beginPath(); c.moveTo(-250, 26); c.lineTo(250, 26); c.stroke(); c.setLineDash([]);
    c.fillStyle = INK;
    c.beginPath(); c.roundRect(262, -24, 168, 56, 14); c.fill();
    c.strokeStyle = '#ffe066'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#ffe066'; c.font = 'bold 32px sans-serif'; c.textAlign = 'center';
    c.fillText(diegeticLabel, 346, 16);
    c.restore();
  }

  drawFloorShadow(c, -135, 18, 145, 28, 0.42 + stomp * 0.14);
  drawFloorShadow(c, 135, 18, 145, 28, 0.42 + stomp * 0.14);

  if (dustU >= 0 && dustU < 1.1) {
    const p = dustU / 1.1;
    c.save();
    c.strokeStyle = `rgba(255, 250, 240, ${(1 - p) * 0.70})`;
    c.lineWidth = 10 * (1 - p * 0.6);
    c.beginPath(); c.ellipse(0, 14, lerp(110, 480, easeOut(p)), lerp(18, 78, easeOut(p)), 0, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dx = side * lerp(80, 320 + hash(i) * 140, easeOut(p));
      const dy = -lerp(0, 38 + hash(i + 7) * 58, Math.sin(p * Math.PI));
      const r = lerp(22, 46, p) * (1 - p * 0.7);
      c.fillStyle = `rgba(242, 236, 252, ${(1 - p) * 0.52})`;
      c.beginPath(); c.arc(dx, dy, Math.max(2, r), 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  for (const sx of [-135, 135]) {
    c.save();
    c.fillStyle = '#14288c'; c.strokeStyle = INK; c.lineWidth = 11;
    c.beginPath(); c.roundRect(sx - 68, -1450, 136, 1385, 24); c.fill(); c.stroke();
    c.fillStyle = '#0e1c6a'; c.fillRect(sx - 62, -1450, 36, 1375);
    c.fillStyle = '#1c36ab';
    c.beginPath(); c.roundRect(sx - 76, -104, 152, 44, 12); c.fill(); c.stroke();

    const dir = sx < 0 ? -1 : 1;
    c.save(); c.translate(sx, 0); c.scale(dir, 1);
    c.fillStyle = '#ece8f4';
    c.beginPath();
    c.moveTo(-78, -8); c.quadraticCurveTo(-84, -84, -22, -96);
    c.quadraticCurveTo(45, -102, 74, -46); c.quadraticCurveTo(135, -34, 132, -8);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#3a8ee0'; c.lineWidth = 14; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-50, -40); c.lineTo(74, -34); c.stroke();
    c.fillStyle = '#5c5584'; c.strokeStyle = INK; c.lineWidth = 10;
    c.beginPath(); c.roundRect(-84, -14, 222, 32, 12); c.fill(); c.stroke();
    c.restore();
    c.restore();
  }
  c.restore();
}

// First-person foreground hand holding glowing wrist dial (mirrors @TOI-Histoire 0:04 phone shot!)
function drawForegroundHandDial(c, t, val, label, maxVal = 500, charge = 0, turnAnim = 0, title = 'LOCKED MASS', accent = '#49cbe8') {
  c.save();
  const bx = W * 0.52 + Math.sin(t * 2.1) * 10;
  const by = H * 0.56 + Math.cos(t * 2.6) * 8;
  c.translate(bx, by);
  c.rotate(-0.09 + Math.sin(t * 1.8) * 0.02 + turnAnim * 0.05);

  // Foreground forearm (blue hoodie sleeve)
  c.save();
  c.fillStyle = '#0049cf'; c.strokeStyle = INK; c.lineWidth = 14;
  c.beginPath();
  c.moveTo(-420, 620); c.lineTo(-165, 210); c.lineTo(95, 255); c.lineTo(-120, 680); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#0038a4';
  c.beginPath(); c.roundRect(-185, 165, 295, 76, 32); c.fill(); c.stroke();
  c.fillStyle = '#f1ebf8';
  c.beginPath(); c.roundRect(-115, 75, 210, 125, 36); c.fill(); c.stroke();
  c.restore();

  // Dial strap
  c.fillStyle = '#1e1640'; c.strokeStyle = INK; c.lineWidth = 13;
  c.beginPath(); c.roundRect(-185, -52, 370, 114, 24); c.fill(); c.stroke();

  // Ambient bezel glow
  const glowR = 235 + charge * 40;
  const gg = c.createRadialGradient(0, -10, 110, 0, -10, glowR + 90);
  gg.addColorStop(0, `rgba(73, 203, 232, ${0.38 + charge * 0.34})`);
  gg.addColorStop(1, 'rgba(73, 203, 232, 0)');
  c.fillStyle = gg; c.beginPath(); c.arc(0, -10, glowR + 90, 0, Math.PI * 2); c.fill();

  c.fillStyle = '#151033'; c.strokeStyle = INK; c.lineWidth = 14;
  c.beginPath(); c.arc(0, -10, 215, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = accent; c.lineWidth = 10;
  c.beginPath(); c.arc(0, -10, 188, 0, Math.PI * 2); c.stroke();

  const frac = clamp(val / maxVal);
  c.strokeStyle = frac > 0.85 ? '#ff5a5f' : accent === '#ffe066' ? '#ffe066' : '#ffe066';
  c.lineWidth = 22; c.lineCap = 'round';
  c.beginPath(); c.arc(0, -10, 160, -Math.PI * 0.8, lerp(-Math.PI * 0.8, Math.PI * 0.8, frac)); c.stroke();

  // Diegetic LED readout inside dial
  c.fillStyle = frac > 0.85 ? '#ff6b6b' : accent;
  c.font = '900 92px sans-serif'; c.textAlign = 'center';
  c.fillText(label, 0, 18);
  c.fillStyle = '#dce8ff';
  c.font = 'bold 26px sans-serif';
  c.fillText(title, 0, -82);

  // Clean gripping right hand thumb + curled finger
  const ang = -0.22 + turnAnim * 0.25;
  c.save();
  c.translate(Math.cos(ang) * 204, -10 + Math.sin(ang) * 204);
  c.rotate(ang);
  c.fillStyle = '#f1ebf8'; c.strokeStyle = INK; c.lineWidth = 11;
  c.beginPath(); c.roundRect(12, -54, 72, 112, 34); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-24, -44, 62, 36, 18); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-16, 4, 58, 34, 17); c.fill(); c.stroke();
  c.restore();

  c.restore();
}

// Foreground over-the-shoulder hero silhouette (left edge)
function drawOTSHero(c) {
  c.save();
  c.fillStyle = '#0038a4'; c.strokeStyle = INK; c.lineWidth = 14;
  c.beginPath(); c.ellipse(150, 1060, 340, 420, 0.22, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#ece8f4';
  c.beginPath(); c.arc(210, 560, 235, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = 'rgba(18, 12, 52, 0.22)';
  c.beginPath(); c.ellipse(150, 1060, 340, 420, 0.22, 0, Math.PI * 2); c.fill();
  c.restore();
}

// Shared arm poses
const ARMS = {
  down: { armL: { hand: [-155, -210], pose: 'rest' }, armR: { hand: [155, -210], pose: 'rest' } },
  hips: { armL: { hand: [-150, -370], pose: 'rest' }, armR: { hand: [150, -370], pose: 'rest' } },
  float: { armL: { hand: [-215, -305], pose: 'open' }, armR: { hand: [215, -305], pose: 'open' } },
  guard: { armL: { hand: [-195, -275], pose: 'fist' }, armR: { hand: [195, -275], pose: 'fist' } },
  reachR: { armL: { hand: [-160, -260], pose: 'open' }, armR: { hand: [265, -345], pose: 'flat' } },
  reachL: { armL: { hand: [-245, -320], pose: 'open' }, armR: { hand: [170, -255], pose: 'open' } },
  hug: { armL: { hand: [-110, -340], pose: 'grip' }, armR: { hand: [110, -340], pose: 'grip' } },
  shock: { armL: { hand: [-225, -365], pose: 'open' }, armR: { hand: [225, -365], pose: 'open' } },
  lookDial: { armL: { hand: [-165, -235], pose: 'rest' }, armR: { hand: [80, -385], pose: 'grip' } },
};

// Tall-body (kabir) arm targets — shoulder is at y=-745
const KARMS = {
  down: { armL: { hand: [-175, -455], pose: 'rest' }, armR: { hand: [175, -455], pose: 'rest' } },
  hips: { armL: { hand: [-158, -565], pose: 'rest' }, armR: { hand: [158, -565], pose: 'rest' } },
  shove: { armL: { hand: [215, -565], pose: 'flat' }, armR: { hand: [305, -585], pose: 'flat' } },
  shock: { armL: { hand: [-215, -625], pose: 'open' }, armR: { hand: [215, -625], pose: 'open' } },
  clutch: { armL: { hand: [-35, -575], pose: 'grip' }, armR: { hand: [42, -595], pose: 'fist' } },
  lunge: { armL: { hand: [195, -545], pose: 'open' }, armR: { hand: [285, -575], pose: 'open' } },
};

module.exports = {
  easeOut, getBokeh, drawSunbeams, drawForegroundEdge, drawFloorShadow,
  drawTileFloorMacro, drawHeroFeetMacro, drawForegroundHandDial, drawOTSHero,
  ARMS, KARMS,
};
