// props_v3.js - Lived-in classroom benches, open notebooks, chalkboard, clocks, bulletin boards, and home study tables!
// Thick-indigo #24055c outline style matching toi-style, zero slow CPU blur.
const { W, H, INK } = require('./engine/core');

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}

// Classroom green chalkboard with wooden frame, tray, chalk, and physics doodle
function drawChalkboard(c, x, y, w, h, label = 'F = m × a') {
  c.save();
  c.translate(x, y);
  // Shadow
  c.fillStyle = 'rgba(36,5,92,0.18)';
  rr(c, -w / 2 + 8, -h / 2 + 10, w, h, 10); c.fill();
  // Wood frame
  c.fillStyle = '#a46b3e'; c.strokeStyle = INK; c.lineWidth = 6;
  rr(c, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 12); c.fill(); c.stroke();
  // Slate green board
  c.fillStyle = '#2b5e4c';
  rr(c, -w / 2, -h / 2, w, h, 6); c.fill(); c.stroke();
  // Subtle chalk smudge
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.beginPath(); c.ellipse(-w * 0.14, 0, w * 0.28, h * 0.30, -0.15, 0, Math.PI * 2); c.fill();
  // Physics chalk lines
  c.fillStyle = 'rgba(245,250,242,0.88)';
  c.font = `700 ${Math.round(h * 0.20)}px "Segoe UI", sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, 0, -h * 0.10);
  c.strokeStyle = 'rgba(245,250,242,0.58)'; c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-w * 0.28, h * 0.16); c.lineTo(w * 0.28, h * 0.16);
  c.moveTo(-w * 0.16, h * 0.28); c.lineTo(w * 0.12, h * 0.28);
  c.stroke();
  // Chalk tray
  c.fillStyle = '#8b5730';
  rr(c, -w / 2 - 18, h / 2 + 6, w + 36, 18, 5); c.fill(); c.stroke();
  // Chalk stick & duster
  c.fillStyle = '#fff'; rr(c, -w * 0.22, h / 2 - 2, 34, 9, 4); c.fill();
  c.fillStyle = '#d98a4a'; rr(c, w * 0.18, h / 2 - 10, 56, 18, 4); c.fill(); c.stroke();
  c.restore();
}

// Crisp analog wall clock
function drawWallClock(c, x, y, r = 42, hour = 8, min = 30) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#f8f5f0'; c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.strokeStyle = INK; c.lineWidth = i % 3 === 0 ? 4 : 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
    c.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
    c.stroke();
  }
  const ha = ((hour % 12) + min / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = (min / 60) * Math.PI * 2 - Math.PI / 2;
  c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * r * 0.48, Math.sin(ha) * r * 0.48); c.stroke();
  c.strokeStyle = '#e0483f'; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma) * r * 0.68, Math.sin(ma) * r * 0.68); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
  c.restore();
}

// Cork notice / bulletin board with colorful pinned papers
function drawNoticeBoard(c, x, y, w = 220, h = 150) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#a46b3e'; c.strokeStyle = INK; c.lineWidth = 5;
  rr(c, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 8); c.fill(); c.stroke();
  c.fillStyle = '#cf9c67';
  rr(c, -w / 2, -h / 2, w, h, 4); c.fill(); c.stroke();
  const notes = [
    [-w * 0.28, -h * 0.12, 58, 72, -0.07, '#fff6cc', '#e0483f'],
    [0, -h * 0.08, 62, 76, 0.05, '#dff3ff', '#3b82f6'],
    [w * 0.28, h * 0.02, 54, 68, -0.04, '#ffd9df', '#10b981'],
  ];
  for (const [nx, ny, nw, nh, rot, col, pin] of notes) {
    c.save(); c.translate(nx, ny); c.rotate(rot);
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2.5;
    c.fillRect(-nw / 2, -nh / 2, nw, nh); c.strokeRect(-nw / 2, -nh / 2, nw, nh);
    c.strokeStyle = 'rgba(36,5,92,0.28)'; c.lineWidth = 2;
    for (let ly = -nh * 0.2; ly <= nh * 0.28; ly += 12) {
      c.beginPath(); c.moveTo(-nw * 0.34, ly); c.lineTo(nw * 0.34, ly); c.stroke();
    }
    c.fillStyle = pin; c.beginPath(); c.arc(0, -nh / 2 + 8, 5, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.restore();
}

// Single wooden school desk/bench with open notebook, pen & stacked books
function drawSchoolDesk(c, x, y, s = 1, hasNotebook = true, hasBooks = true) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // Contact shadow
  c.fillStyle = 'rgba(36,5,92,0.20)';
  c.beginPath(); c.ellipse(0, 12, 138, 20, 0, 0, Math.PI * 2); c.fill();
  // Steel legs
  c.fillStyle = '#475569'; c.strokeStyle = INK; c.lineWidth = 5;
  c.fillRect(-108, -98, 16, 106); c.strokeRect(-108, -98, 16, 106);
  c.fillRect(92, -98, 16, 106); c.strokeRect(92, -98, 16, 106);
  // Under-desk shelf
  c.fillStyle = '#8b5e34';
  rr(c, -98, -68, 196, 16, 4); c.fill(); c.stroke();
  // Wooden bench top
  c.fillStyle = '#d49a60';
  rr(c, -130, -118, 260, 28, 7); c.fill(); c.stroke();
  c.fillStyle = '#e6b782';
  rr(c, -124, -114, 248, 10, 4); c.fill();

  // Open spiral notebook + ruled lines + pen
  if (hasNotebook) {
    c.save(); c.translate(-34, -126); c.rotate(-0.04);
    c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 3.5;
    c.fillRect(-52, -16, 104, 26); c.strokeRect(-52, -16, 104, 26);
    c.strokeStyle = 'rgba(59,130,246,0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 9); c.stroke();
    c.strokeStyle = '#ef4444'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-40, -10); c.lineTo(-8, -10); c.stroke();
    // Yellow pencil
    c.fillStyle = '#facc15'; c.strokeStyle = INK; c.lineWidth = 2.5;
    rr(c, 12, -20, 44, 9, 4); c.fill(); c.stroke();
    c.restore();
  }
  // Stacked hardcover books
  if (hasBooks) {
    c.fillStyle = '#3b82f6'; c.strokeStyle = INK; c.lineWidth = 3.5;
    rr(c, 34, -136, 78, 18, 4); c.fill(); c.stroke();
    c.fillStyle = '#ef5d5d';
    rr(c, 40, -152, 68, 17, 4); c.fill(); c.stroke();
  }
  c.restore();
}

// Pair/row of classroom foreground/midground desks (edges only so characters stay 100% clear!)
function drawClassroomEdgeProps(c, yBase = 980, s = 0.92) {
  drawSchoolDesk(c, 225, yBase, s, true, true);
  drawSchoolDesk(c, W - 225, yBase, s, true, false);
}

// Lived-in home/canteen wooden table with open notebook, stack of books & ceramic mug
function drawStudyTableProps(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // Open notebook left
  c.save(); c.translate(-125, -10); c.rotate(-0.05);
  c.fillStyle = '#fffdf8'; c.strokeStyle = INK; c.lineWidth = 4;
  c.fillRect(-58, -18, 116, 30); c.strokeRect(-58, -18, 116, 30);
  c.strokeStyle = INK; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 12); c.stroke();
  c.strokeStyle = '#3b82f6'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-46, -6); c.lineTo(-10, -6); c.moveTo(10, -6); c.lineTo(46, -6); c.stroke();
  c.restore();
  // Ceramic coffee/milk mug right
  c.fillStyle = '#f8fafc'; c.strokeStyle = INK; c.lineWidth = 4;
  rr(c, 165, -48, 42, 48, 8); c.fill(); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 4;
  c.beginPath(); c.arc(210, -24, 12, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  // Blue textbook right-back
  c.fillStyle = '#2563eb'; c.strokeStyle = INK; c.lineWidth = 3.5;
  rr(c, 75, -24, 78, 22, 4); c.fill(); c.stroke();
  c.restore();
}

module.exports = { drawChalkboard, drawWallClock, drawNoticeBoard, drawSchoolDesk, drawClassroomEdgeProps, drawStudyTableProps };
