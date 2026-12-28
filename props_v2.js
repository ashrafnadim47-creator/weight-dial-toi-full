// props_v2.js - Cinema v2 upgrade: universal dynamic camera rig, rich props, debris, crowd, transitions.
const { W, H, INK, clamp, lerp, noise, hash, rgba } = require('./engine/core');

function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// Universal live camera wrapper: ALWAYS keeps the frame moving smoothly (no static wallpaper!)
function applyCam(c, t, o = {}, drawFn) {
  const z = o.zoom ?? 1.0;
  const px = o.panX ?? 0;
  const py = o.panY ?? 0;
  const rot = o.tilt ?? 0;
  const driftK = o.drift ?? 1.0;
  const dx = noise(t * 0.85, 11) * 7 * driftK;
  const dy = noise(t * 0.72, 23) * 5 * driftK;
  const dr = noise(t * 0.48, 37) * 0.005 * driftK;
  const sx = o.shakeX ?? 0;
  const sy = o.shakeY ?? 0;

  c.save();
  // Always maintain slight overscan margin so pan/tilt/drift never expose black edges
  const safeZ = Math.max(1.03, z);
  c.translate(W / 2 + px + dx + sx, H / 2 + py + dy + sy);
  c.rotate(rot + dr);
  c.scale(safeZ, safeZ);
  c.translate(-W / 2, -H / 2);
  drawFn();
  c.restore();
}

function drawParkedCar(c, x, y, s = 1, bodyCol = '#3b6cb7') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(14,8,34,0.34)'; c.beginPath(); c.ellipse(0, 32, 165, 18, 0, 0, 7); c.fill();
  c.fillStyle = bodyCol; c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-155, 12); c.lineTo(-155, -32); c.lineTo(-98, -78);
  c.lineTo(68, -78); c.lineTo(132, -30); c.lineTo(158, -18); c.lineTo(158, 12); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#9fd4ff';
  c.beginPath(); c.moveTo(-88, -32); c.lineTo(-55, -68); c.lineTo(-6, -68); c.lineTo(-6, -32); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(8, -32); c.lineTo(8, -68); c.lineTo(60, -68); c.lineTo(106, -32); c.closePath(); c.fill(); c.stroke();
  for (const wx of [-92, 92]) {
    c.beginPath(); c.arc(wx, 14, 30, 0, 7); c.fillStyle = '#1b1d2e'; c.fill(); c.stroke();
    c.beginPath(); c.arc(wx, 14, 14, 0, 7); c.fillStyle = '#cdd6e8'; c.fill(); c.stroke();
  }
  c.restore();
}

function drawCrowdSilhouettes(c, t, baseY = 665, count = 7, excited = 0, col = 'rgba(28,18,54,0.68)', x0 = 60, x1 = W - 60) {
  c.save(); c.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1);
    const x = lerp(x0, x1, f) + (hash(i + 5) - 0.5) * 60;
    const h = 115 + hash(i + 13) * 48;
    const bob = Math.sin(t * (excited ? 7 : 2.3) + i * 1.9) * (excited ? 10 : 3);
    // Body
    c.beginPath(); c.roundRect(x - 24, baseY - h * 0.65 + bob, 48, h * 0.65, 18); c.fill();
    // Head
    c.beginPath(); c.arc(x, baseY - h * 0.78 + bob, 22, 0, 7); c.fill();
    // Excited raised arms
    if (excited > 0.3) {
      c.strokeStyle = col; c.lineWidth = 12; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - 18, baseY - h * 0.55 + bob); c.lineTo(x - 42, baseY - h * 0.92 + bob); c.stroke();
      c.beginPath(); c.moveTo(x + 18, baseY - h * 0.55 + bob); c.lineTo(x + 42, baseY - h * 0.92 + bob); c.stroke();
    }
  }
  c.restore();
}

function drawLeaves(c, t, n = 14, dir = 1, col = '#6cc464') {
  c.save();
  for (let i = 0; i < n; i++) {
    const sp = 210 + (i % 5) * 90;
    const x = dir > 0
      ? ((t * sp + hash(i + 2) * W) % (W + 160)) - 80
      : W + 80 - ((t * sp + hash(i + 2) * W) % (W + 160));
    const y = (hash(i + 29) * (H - 180) + Math.sin(t * 3.5 + i * 1.7) * 55) % H;
    c.save(); c.translate(x, y); c.rotate(t * (2.5 + (i % 3)) + i);
    c.fillStyle = i % 3 === 0 ? '#ffd166' : col; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.ellipse(0, 0, 15, 7, 0, 0, 7); c.fill(); c.stroke();
    c.restore();
  }
  c.restore();
}

function drawDebrisChips(c, x, y, u, count = 16, spread = 420, col = '#d5d0e6') {
  if (u <= 0 || u > 2.2) return;
  const g = 980;
  c.save();
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.1 - hash(i + 7) * Math.PI * 0.8;
    const spd = (0.35 + hash(i + 19) * 0.75) * spread;
    const px = x + Math.cos(ang) * spd * u;
    const py = y + Math.sin(ang) * spd * u + 0.5 * g * u * u;
    const sz = 10 + hash(i + 31) * 16;
    const al = clamp(1 - u / 2.2);
    c.save(); c.globalAlpha = al; c.translate(px, py); c.rotate(u * 6 * (i % 2 ? 1 : -1) + i);
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4;
    c.fillRect(-sz / 2, -sz / 2, sz, sz * 0.75); c.strokeRect(-sz / 2, -sz / 2, sz, sz * 0.75);
    c.restore();
  }
  c.restore();
}

function drawGlassShards(c, x, y, u, count = 20) {
  if (u <= 0 || u > 1.8) return;
  c.save();
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + hash(i) * 0.3;
    const spd = 220 + hash(i + 41) * 520;
    const px = x + Math.cos(ang) * spd * u;
    const py = y + Math.sin(ang) * spd * u + 320 * u * u;
    const sz = 12 + hash(i + 53) * 20;
    c.save(); c.globalAlpha = clamp(1 - u / 1.8); c.translate(px, py); c.rotate(u * 9 + i);
    c.fillStyle = i % 2 === 0 ? 'rgba(180,235,255,0.88)' : 'rgba(255,255,255,0.92)';
    c.strokeStyle = '#3878a8'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -sz); c.lineTo(sz * 0.65, sz * 0.5); c.lineTo(-sz * 0.55, sz * 0.35); c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }
  c.restore();
}

function drawCrashTree(c, x, y, shake = 0, tilt = 0) {
  c.save(); c.translate(x + shake, y); c.rotate(tilt);
  c.fillStyle = '#5c3c2e'; c.strokeStyle = INK; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-26, 0); c.lineTo(-16, -240); c.lineTo(18, -240); c.lineTo(30, 0); c.closePath(); c.fill(); c.stroke();
  // Lush canopy circles
  const cols = ['#2f7349', '#3f9658', '#52b86a'];
  const pts = [[-85, -245, 78], [75, -250, 74], [0, -325, 96], [-45, -295, 70], [45, -295, 68]];
  pts.forEach(([px, py, r], i) => {
    c.fillStyle = cols[i % 3]; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); c.stroke();
  });
  c.restore();
}

function drawSpeedLines(c, t, alpha = 0.25, col = '#ffffff', count = 32) {
  if (alpha <= 0.01) return;
  c.save(); c.translate(W / 2, H / 2); c.globalAlpha = alpha; c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.floor(t * 24) * 0.09;
    const r0 = 280 + ((i * 67 + Math.floor(t * 30) * 41) % 240);
    const r1 = 1120;
    c.lineWidth = 3 + (i % 4) * 2.5;
    c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke();
  }
  c.restore();
}

function drawSweatDrop(c, x, y, s = 1, t = 0) {
  const dy = (t * 24) % 18;
  c.save(); c.translate(x, y + dy); c.scale(s, s);
  c.fillStyle = '#9be7ff'; c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(18, 4, 0, 22); c.quadraticCurveTo(-18, 4, 0, -24); c.closePath();
  c.fill(); c.stroke();
  c.restore();
}

function drawFlash(c, strength = 0, col = '#ffffff') {
  if (strength <= 0.01) return;
  c.save(); c.globalAlpha = clamp(strength); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore();
}

function drawHazardLight(c, x, y, t, r = 34) {
  const on = Math.sin(t * 14) > 0;
  if (!on) return;
  const g = c.createRadialGradient(x, y, 4, x, y, r * 2.4);
  g.addColorStop(0, 'rgba(255,190,60,0.95)'); g.addColorStop(1, 'rgba(255,140,20,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, 7); c.fill();
}

function drawOverheadWires(c, t, sway = 14) {
  c.save(); c.strokeStyle = 'rgba(24,18,48,0.55)'; c.lineWidth = 4;
  for (let i = 0; i < 2; i++) {
    const y0 = 135 + i * 28;
    const sag = 72 + Math.sin(t * 2.4 + i) * sway;
    c.beginPath(); c.moveTo(-20, y0); c.quadraticCurveTo(W / 2, y0 + sag, W + 20, y0 - 10); c.stroke();
  }
  c.restore();
}

module.exports = {
  applyCam, drawParkedCar, drawCrowdSilhouettes, drawLeaves,
  drawDebrisChips, drawGlassShards, drawCrashTree, drawSpeedLines,
  drawSweatDrop, drawFlash, drawHazardLight, drawOverheadWires,
};
