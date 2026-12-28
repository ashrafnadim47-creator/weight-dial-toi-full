// sets_ext.js - Rich painted thick-indigo (#24055c) TOI-style environments & props for Acts 1-8.
const { W, H, INK, clamp, lerp, ease, ramp, noise, rgba } = require('./engine/core');
const S = require('./engine/sets');

function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

function txt(c, s, x, y, size, fill = '#fff', stroke = INK, sw = 9, align = 'center') {
  c.save();
  c.font = `900 ${size}px "Segoe UI", "DejaVu Sans", "Arial Black", sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (sw > 0 && stroke !== 'transparent') { c.strokeStyle = stroke; c.lineWidth = sw; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
  c.restore();
}

function bathBg(c, t, blurAmt = 0) {
  c.save(); if (blurAmt > 0) c.filter = `blur(${blurAmt}px)`;
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#ffe8c2'); g.addColorStop(0.45, '#f4e0c8'); g.addColorStop(1, '#d3c2b0');
  c.fillStyle = g; c.fillRect(-40, -40, W + 80, H + 80);
  c.strokeStyle = 'rgba(90, 50, 120, 0.08)'; c.lineWidth = 3;
  for (let x = -40; x <= W + 40; x += 130) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 740); c.stroke(); }
  for (let y = 0; y <= 740; y += 92) { c.beginPath(); c.moveTo(-40, y); c.lineTo(W + 40, y); c.stroke(); }
  const dg = c.createLinearGradient(0, 520, 0, 740);
  dg.addColorStop(0, '#b5c8e8'); dg.addColorStop(1, '#7c96c2');
  c.fillStyle = dg; c.fillRect(-40, 520, W + 80, 220);
  const fg = c.createLinearGradient(0, 740, 0, H);
  fg.addColorStop(0, '#5a6e9c'); fg.addColorStop(1, '#2b3963');
  c.fillStyle = fg; c.fillRect(-40, 740, W + 80, H - 700);
  c.strokeStyle = 'rgba(200,225,255,0.14)'; c.lineWidth = 3;
  for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(W / 2 + i * 140, 740); c.lineTo(W / 2 + i * 380, H + 20); c.stroke(); }
  // Sunlit window left
  rrect(c, 80, 80, 310, 460, 18);
  const wg = c.createLinearGradient(80, 80, 390, 540);
  wg.addColorStop(0, '#fffce0'); wg.addColorStop(1, '#a9ddff');
  c.fillStyle = wg; c.fill(); c.strokeStyle = 'rgba(36,5,92,0.35)'; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.moveTo(235, 80); c.lineTo(235, 540); c.moveTo(80, 310); c.lineTo(390, 310); c.stroke();
  // Mirror
  rrect(c, 710, 70, 520, 410, 28);
  const mg = c.createLinearGradient(710, 70, 1230, 480);
  mg.addColorStop(0, '#d8f1ff'); mg.addColorStop(0.55, '#eef8ff'); mg.addColorStop(1, '#9cc2ed');
  c.fillStyle = mg; c.fill(); c.strokeStyle = 'rgba(36,5,92,0.4)'; c.lineWidth = 10; c.stroke();
  // Warm sunlight beam
  c.save(); c.globalCompositeOperation = 'screen';
  const sg = c.createLinearGradient(100, 100, 1300, H);
  sg.addColorStop(0, 'rgba(255,240,170,0.34)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
  c.fillStyle = sg;
  c.beginPath(); c.moveTo(80, 80); c.lineTo(390, 80); c.lineTo(1650, H); c.lineTo(420, H); c.closePath(); c.fill();
  c.restore();
  c.restore();
}

function drawScaleProp(c, x, y, s, label, col = '#49cbe8') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(18,0,40,0.38)'; c.beginPath(); c.ellipse(0, 46, 250, 36, 0, 0, 7); c.fill();
  rrect(c, -220, -34, 440, 82, 24);
  const sg = c.createLinearGradient(0, -34, 0, 48); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#c8d6eb');
  c.fillStyle = sg; c.fill(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke();
  rrect(c, -110, -14, 220, 48, 12);
  c.fillStyle = '#121038'; c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
  txt(c, label, 0, 12, 34, col, 'transparent', 0);
  c.restore();
}

function streetBg(c, t, o = {}) {
  const scroll = o.scroll || 0;
  const evening = o.evening || false;
  const blurAmt = o.blur || 0;
  c.save();
  if (blurAmt > 0) c.filter = `blur(${blurAmt}px)`;

  // Sky gradient
  const sky = c.createLinearGradient(0, 0, 0, 620);
  if (evening) {
    sky.addColorStop(0, '#2c2262'); sky.addColorStop(0.42, '#8b468c'); sky.addColorStop(0.76, '#f07c62'); sky.addColorStop(1, '#ffd080');
  } else {
    sky.addColorStop(0, '#5a9be8'); sky.addColorStop(0.55, '#a8d6ff'); sky.addColorStop(1, '#fff3cf');
  }
  c.fillStyle = sky; c.fillRect(-40, -40, W + 80, 680);

  // Sun glow
  const sx = evening ? W * 0.72 : W * 0.22;
  const sy = evening ? 390 : 210;
  const sg = c.createRadialGradient(sx, sy, 20, sx, sy, 290);
  sg.addColorStop(0, evening ? 'rgba(255,235,160,0.95)' : 'rgba(255,252,215,0.95)');
  sg.addColorStop(0.35, evening ? 'rgba(255,155,95,0.45)' : 'rgba(255,245,190,0.35)');
  sg.addColorStop(1, 'rgba(255,200,120,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 290, 0, 7); c.fill();
  c.fillStyle = evening ? '#fff0c4' : '#ffffea'; c.beginPath(); c.arc(sx, sy, evening ? 58 : 48, 0, 7); c.fill();

  // Soft parallax clouds
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 390 - scroll * 0.08 + t * (10 + i * 2)) % (W + 460)) - 230;
    const cy = 95 + (i % 3) * 65;
    c.fillStyle = evening ? 'rgba(255,190,155,0.42)' : 'rgba(255,255,255,0.68)';
    c.beginPath(); c.ellipse(cx, cy, 98, 28, 0, 0, 7); c.ellipse(cx - 42, cy - 16, 52, 24, 0, 0, 7); c.ellipse(cx + 42, cy - 12, 48, 20, 0, 0, 7); c.fill();
  }

  // Distant painted city skyline
  const cityCol = evening ? '#3d285c' : '#89a7cf';
  const cityLit = evening ? '#58397a' : '#a8c2e3';
  for (let i = -1; i < 16; i++) {
    const bx = ((i * 155 - scroll * 0.16) % (W + 310) + (W + 310)) % (W + 310) - 155;
    const bh = 120 + ((i * 73) % 160);
    c.fillStyle = i % 2 === 0 ? cityCol : cityLit;
    c.fillRect(bx, 610 - bh, 128, bh + 30);
    if (evening) {
      c.fillStyle = 'rgba(255,225,130,0.55)';
      for (let wy = 610 - bh + 22; wy < 590; wy += 34) {
        for (let wx = bx + 18; wx < bx + 108; wx += 32) {
          if (((wx + wy) % 3) !== 0) c.fillRect(wx, wy, 14, 18);
        }
      }
    }
  }

  // Park green strip & fence
  c.fillStyle = evening ? '#35584a' : '#58a85f';
  c.fillRect(-40, 560, W + 80, 120);
  for (let i = -1; i < 12; i++) {
    const tx = ((i * 235 - scroll * 0.45) % (W + 420) + (W + 420)) % (W + 420) - 210;
    S.foliage(c, tx, 505 - (i % 2) * 28, 76 + (i % 3) * 18, i + 4);
    c.fillStyle = evening ? '#3c2532' : '#5c3c2e';
    c.fillRect(tx - 10, 540, 20, 75);
  }

  // Footpath curb & sidewalk
  const sideG = c.createLinearGradient(0, 625, 0, 770);
  sideG.addColorStop(0, evening ? '#8a7a96' : '#dce0ec');
  sideG.addColorStop(1, evening ? '#5e5272' : '#b2bdd6');
  c.fillStyle = sideG; c.fillRect(-40, 625, W + 80, 145);
  c.strokeStyle = 'rgba(36,5,92,0.18)'; c.lineWidth = 4;
  for (let i = -2; i < 18; i++) {
    const px = ((i * 150 - scroll * 0.85) % (W + 300) + (W + 300)) % (W + 300) - 150;
    c.beginPath(); c.moveTo(px, 625); c.lineTo(px - 36, 770); c.stroke();
  }
  // Yellow-black curb stripe
  for (let i = -2; i < 20; i++) {
    const cx = ((i * 130 - scroll * 0.9) % (W + 260) + (W + 260)) % (W + 260) - 130;
    c.fillStyle = i % 2 === 0 ? '#ffd14c' : '#2a2442';
    c.fillRect(cx, 758, 130, 16);
  }

  // Main asphalt road
  const roadG = c.createLinearGradient(0, 774, 0, H);
  roadG.addColorStop(0, evening ? '#2d2846' : '#4a5068');
  roadG.addColorStop(1, evening ? '#171429' : '#2b3048');
  c.fillStyle = roadG; c.fillRect(-40, 774, W + 80, H - 740);
  // Dashed lane markings
  c.fillStyle = 'rgba(255,245,210,0.68)';
  for (let i = -2; i < 14; i++) {
    const lx = ((i * 220 - scroll * 1.1) % (W + 440) + (W + 440)) % (W + 440) - 220;
    rrect(c, lx, 895, 115, 14, 6); c.fill();
  }

  // Optional zebra crossing
  if (o.zebra) {
    c.fillStyle = 'rgba(250,248,255,0.78)';
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(760 + i * 70, 776); c.lineTo(810 + i * 70, 776);
      c.lineTo(845 + i * 76, 1080); c.lineTo(785 + i * 76, 1080);
      c.closePath(); c.fill();
    }
  }

  // Optional bus stand shelter
  if (o.shelter) {
    c.fillStyle = '#2c3d75'; c.strokeStyle = INK; c.lineWidth = 8;
    rrect(c, 95, 390, 390, 36, 12); c.fill(); c.stroke();
    c.fillStyle = 'rgba(155,215,255,0.28)';
    rrect(c, 120, 426, 340, 200, 8); c.fill(); c.stroke();
    c.fillStyle = '#4f6299';
    c.fillRect(118, 426, 18, 250); c.fillRect(444, 426, 18, 250);
    rrect(c, 145, 575, 290, 24, 6); c.fillStyle = '#d49a4e'; c.fill(); c.stroke();
    txt(c, 'BUS STOP', 290, 408, 24, '#ffe066', INK, 5);
  }

  // Optional school gate
  if (o.gate) {
    c.fillStyle = '#f2e4ce'; c.strokeStyle = INK; c.lineWidth = 9;
    rrect(c, 190, 280, 95, 420, 12); c.fill(); c.stroke();
    rrect(c, W - 285, 280, 95, 420, 12); c.fill(); c.stroke();
    rrect(c, 175, 210, W - 350, 92, 18); c.fillStyle = '#0049cf'; c.fill(); c.stroke();
    txt(c, 'PUBLIC HIGH SCHOOL', W / 2, 256, 48, '#ffe066', INK, 9);
    // Iron bars
    c.strokeStyle = '#1e2038'; c.lineWidth = 8;
    for (let x = 330; x <= W - 330; x += 64) {
      if (Math.abs(x - W / 2) < 160) continue; // open gate middle
      c.beginPath(); c.moveTo(x, 340); c.lineTo(x, 690); c.stroke();
    }
  }

  // Electric pole / streetlight
  if (o.poleX != null) {
    const px = o.poleX;
    c.fillStyle = '#5c6684'; c.strokeStyle = INK; c.lineWidth = 8;
    c.fillRect(px - 18, 120, 36, 560); c.strokeRect(px - 18, 120, 36, 560);
    // Crossbar + lamp arm
    rrect(c, px - 12, 118, 170, 24, 10); c.fill(); c.stroke();
    c.fillStyle = evening ? '#fff4a8' : '#d8e8ff';
    c.beginPath(); c.ellipse(px + 135, 146, 36, 14, 0, 0, 7); c.fill(); c.stroke();
    if (evening) {
      const lg = c.createRadialGradient(px + 135, 155, 10, px + 135, 360, 320);
      lg.addColorStop(0, 'rgba(255,240,155,0.45)'); lg.addColorStop(1, 'rgba(255,215,120,0)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(px + 100, 146); c.lineTo(px + 170, 146); c.lineTo(px + 420, 760); c.lineTo(px - 120, 760); c.closePath(); c.fill();
    }
  }

  c.restore();
}

function canteenBg(c, t, blurAmt = 0) {
  c.save(); if (blurAmt > 0) c.filter = `blur(${blurAmt}px)`;
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#f9e2c4'); bg.addColorStop(0.55, '#ead0b2'); bg.addColorStop(1, '#c29e80');
  c.fillStyle = bg; c.fillRect(-40, -40, W + 80, H + 80);

  // Big warm canteen window left
  rrect(c, 70, 90, 480, 390, 18);
  const wg = c.createLinearGradient(70, 90, 550, 480);
  wg.addColorStop(0, '#fffce0'); wg.addColorStop(1, '#b8e0ff');
  c.fillStyle = wg; c.fill(); c.strokeStyle = 'rgba(36,5,92,0.38)'; c.lineWidth = 10; c.stroke();
  c.beginPath(); c.moveTo(310, 90); c.lineTo(310, 480); c.moveTo(70, 285); c.lineTo(550, 285); c.stroke();

  // Serving counter right background
  rrect(c, 1080, 390, 760, 240, 16);
  c.fillStyle = '#5a78a6'; c.fill(); c.strokeStyle = 'rgba(36,5,92,0.45)'; c.lineWidth = 8; c.stroke();
  rrect(c, 1060, 360, 800, 44, 10); c.fillStyle = '#f2ede6'; c.fill(); c.stroke();
  txt(c, 'CANTEEN', 1460, 245, 58, '#ff7b54', INK, 9);

  // Checkered warm floor
  const fy = 630;
  c.fillStyle = '#70584c'; c.fillRect(-40, fy, W + 80, H - fy + 40);
  c.fillStyle = 'rgba(255,245,225,0.12)';
  for (let i = -2; i < 16; i++) {
    c.beginPath(); c.moveTo(i * 150, fy); c.lineTo(i * 150 + 75, fy); c.lineTo(i * 210 + 100, H); c.lineTo(i * 210, H); c.closePath(); c.fill();
  }

  // Hanging pendant lamps
  for (const lx of [520, 960, 1420]) {
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, 120); c.stroke();
    c.fillStyle = '#ffb84d'; c.beginPath(); c.arc(lx, 132, 42, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    const lg = c.createRadialGradient(lx, 140, 8, lx, 340, 280);
    lg.addColorStop(0, 'rgba(255,235,165,0.34)'); lg.addColorStop(1, 'rgba(255,215,135,0)');
    c.fillStyle = lg; c.beginPath(); c.arc(lx, 240, 240, 0, 7); c.fill();
  }
  c.restore();
}

function drawCanteenTable(c, x, y, w = 520) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(20,8,38,0.28)'; c.beginPath(); c.ellipse(0, 155, w * 0.48, 22, 0, 0, 7); c.fill();
  c.fillStyle = '#3f3654'; c.strokeStyle = INK; c.lineWidth = 7;
  c.fillRect(-w * 0.36, 20, 22, 135); c.strokeRect(-w * 0.36, 20, 22, 135);
  c.fillRect(w * 0.36 - 22, 20, 22, 135); c.strokeRect(w * 0.36 - 22, 20, 22, 135);
  rrect(c, -w / 2, -16, w, 46, 12);
  c.fillStyle = '#c9884c'; c.fill(); c.stroke();
  c.fillStyle = '#e0a56b'; c.fillRect(-w / 2 + 18, -10, w - 36, 12);
  c.restore();
}

function drawDialMacro(c, t, valueKg, label, col = '#49cbe8', pulseK = 0, sub = 'WEIGHT DIAL') {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  const isRed = col === '#ff5a5f' || col === '#ff4d4f';
  const isGold = col === '#ffe066' || col === '#ffd14c';
  g.addColorStop(0, isRed ? '#7a1c36' : isGold ? '#6b4f18' : '#3248a8');
  g.addColorStop(0.55, isRed ? '#360d2e' : isGold ? '#33240f' : '#191d5c');
  g.addColorStop(1, '#0b0624');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, H / 2); c.strokeStyle = rgba(col, 0.18); c.lineWidth = 5;
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2 + t * 0.42;
    c.beginPath(); c.moveTo(Math.cos(a) * 300, Math.sin(a) * 300); c.lineTo(Math.cos(a) * 1050, Math.sin(a) * 1050); c.stroke();
  }
  c.restore();
  c.save(); c.translate(W / 2, H / 2); c.rotate(-0.08 + 0.015 * Math.sin(t * 2.8));
  c.fillStyle = '#0049cf'; c.strokeStyle = INK; c.lineWidth = 11;
  rrect(c, -1080, -165, 840, 330, 48); c.fill(); c.stroke();
  c.fillStyle = '#49cbe8'; rrect(c, -265, -165, 28, 330, 8); c.fill(); c.stroke();
  c.fillStyle = '#fbfaff'; rrect(c, -240, -135, 1300, 270, 96); c.fill(); c.stroke();
  if (pulseK > 0) {
    c.save(); c.globalAlpha = Math.max(0, 1 - pulseK); c.strokeStyle = col; c.lineWidth = 18 * (1 - pulseK * 0.7);
    c.beginPath(); c.arc(0, 0, 240 + pulseK * 420, 0, 7); c.stroke(); c.restore();
  }
  const norm = clamp(Math.log10(Math.max(0.5, valueKg) / 0.5) / Math.log10(5000 / 0.5), 0, 1);
  const og = c.createRadialGradient(0, 0, 150, 0, 0, 330);
  og.addColorStop(0, rgba(col, 0.52)); og.addColorStop(1, rgba(col, 0));
  c.fillStyle = og; c.beginPath(); c.arc(0, 0, 330, 0, 7); c.fill();
  c.beginPath(); c.arc(0, 0, 250, 0, 7);
  c.fillStyle = 'rgba(14,10,46,0.94)'; c.fill();
  c.strokeStyle = col; c.lineWidth = 11; c.stroke();
  c.strokeStyle = col; c.lineWidth = 20; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, 206, -Math.PI * 0.78, -Math.PI * 0.78 + norm * Math.PI * 1.56); c.stroke();
  for (let i = 0; i <= 20; i++) {
    const a = -Math.PI * 0.78 + (i / 20) * Math.PI * 1.56;
    c.strokeStyle = i / 20 <= norm ? '#fff' : 'rgba(255,255,255,0.22)'; c.lineWidth = i % 5 === 0 ? 8 : 4;
    c.beginPath(); c.moveTo(Math.cos(a) * 165, Math.sin(a) * 165); c.lineTo(Math.cos(a) * 222, Math.sin(a) * 222); c.stroke();
  }
  const fsz = label.length >= 8 ? 72 : 92;
  txt(c, label, 0, -10, fsz, '#ffffff', INK, 12);
  txt(c, sub, 0, 74, 28, col, 'transparent', 0);
  c.restore();
}

function drawCityBus(c, x, y, s, t = 0, o = {}) {
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s);
  if (o.tilt) c.rotate(o.tilt);
  // Shadow
  c.fillStyle = 'rgba(10,4,30,0.42)'; c.beginPath(); c.ellipse(0, 96, 430, 32, 0, 0, 7); c.fill();
  // Headlight beams
  const bg = c.createLinearGradient(-430, 0, -960, 0);
  bg.addColorStop(0, 'rgba(255,248,180,0.52)'); bg.addColorStop(1, 'rgba(255,248,180,0)');
  c.fillStyle = bg; c.beginPath(); c.moveTo(-420, 12); c.lineTo(-960, -110); c.lineTo(-960, 145); c.lineTo(-420, 56); c.closePath(); c.fill();
  // Main bold bus body (facing LEFT by default)
  c.fillStyle = '#e64c3c'; c.strokeStyle = INK; c.lineWidth = 11; c.lineJoin = 'round';
  rrect(c, -420, -240, 840, 310, 34); c.fill(); c.stroke();
  // Cream horizontal stripe
  c.fillStyle = '#ffe6a3'; c.fillRect(-414, -40, 828, 44);
  // Destination LED board
  c.fillStyle = '#141236'; rrect(c, -395, -218, 175, 42, 8); c.fill(); c.stroke();
  txt(c, 'CITY 42', -308, -197, 24, '#ffd14c', 'transparent', 0);
  // Windshield + side windows
  c.fillStyle = '#9dd4ff';
  rrect(c, -405, -162, 130, 118, 16); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) {
    rrect(c, -245 + i * 160, -172, 138, 108, 12); c.fill(); c.stroke();
    // Little kid silhouette inside window
    c.fillStyle = 'rgba(25,20,62,0.52)';
    c.beginPath(); c.arc(-176 + i * 160, -114, 24, 0, 7); c.fill();
    c.fillRect(-200 + i * 160, -90, 48, 26);
    c.fillStyle = '#9dd4ff';
  }
  // Bumper + glowing headlights
  c.fillStyle = '#2d324c'; rrect(c, -432, 34, 864, 34, 10); c.fill(); c.stroke();
  c.fillStyle = '#fff59c'; c.beginPath(); c.arc(-410, 18, 22, 0, 7); c.fill(); c.stroke();
  // Spinning wheels
  for (const wx of [-255, 255]) {
    c.save(); c.translate(wx, 74); c.rotate(-t * (o.speed || 12));
    c.fillStyle = '#1b1d2e'; c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#cfd8ea'; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#5a627a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.moveTo(0, -24); c.lineTo(0, 24); c.stroke();
    c.restore();
  }
  // Brake screech smoke behind rear wheel
  if (o.smoke) {
    for (let i = 0; i < 6; i++) {
      const ph = ((t * 3 + i * 0.18) % 1);
      c.fillStyle = `rgba(235,235,245,${0.55 * (1 - ph)})`;
      c.beginPath(); c.arc(280 + ph * 220, 92 - ph * 55, 24 + ph * 48, 0, 7); c.fill();
    }
  }
  c.restore();
}

function drawRedBall(c, x, y, r = 34, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = '#ff4d4f'; c.strokeStyle = INK; c.lineWidth = 7;
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#ffd6d6'; c.lineWidth = 5;
  c.beginPath(); c.arc(-r * 0.25, -r * 0.25, r * 0.45, Math.PI * 0.9, Math.PI * 1.6); c.stroke();
  c.restore();
}

function drawLittleGirl(c, x, y, s = 1, t = 0, scare = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = Math.sin(t * 9) * 5;
  c.fillStyle = 'rgba(20,8,40,0.32)'; c.beginPath(); c.ellipse(0, 4, 48, 12, 0, 0, 7); c.fill();
  // Cute yellow frock dress
  c.fillStyle = '#ffcf48'; c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-28, -110 + bob); c.lineTo(28, -110 + bob); c.lineTo(52, -16 + bob); c.lineTo(-52, -16 + bob); c.closePath(); c.fill(); c.stroke();
  // Legs
  c.fillStyle = '#f8f0f5'; c.fillRect(-20, -18, 14, 24); c.fillRect(6, -18, 14, 24);
  // Head + pigtails
  c.fillStyle = '#4a2b20';
  c.beginPath(); c.arc(-52, -165 + bob, 22, 0, 7); c.arc(52, -165 + bob, 22, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#fbf7ff'; c.beginPath(); c.arc(0, -165 + bob, 50, 0, 7); c.fill(); c.stroke();
  // Eyes & mouth
  c.fillStyle = INK;
  c.beginPath(); c.ellipse(-18, -168 + bob, 7, scare ? 11 : 8, 0, 0, 7); c.ellipse(18, -168 + bob, 7, scare ? 11 : 8, 0, 0, 7); c.fill();
  if (scare) { c.beginPath(); c.ellipse(0, -142 + bob, 10, 12, 0, 0, 7); c.fill(); }
  else { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -148 + bob, 12, 0.2, Math.PI - 0.2); c.stroke(); }
  c.restore();
}

function drawCracks(c, x, y, progress, count = 8, spread = 240, col = INK) {
  if (progress <= 0) return;
  c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = 10; c.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.28;
    const len = (0.55 + (i % 3) * 0.35) * spread * clamp(progress);
    c.beginPath(); c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * len * 0.55, Math.sin(a) * len * 0.14);
    c.lineTo(Math.cos(a + 0.14) * len, Math.sin(a + 0.14) * len * 0.26);
    c.stroke();
  }
  c.restore();
}

function drawWindStreaks(c, t, dir = 1, n = 16, col = 'rgba(220,245,255,0.52)') {
  c.save(); c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const y = (i * 68 + (i % 3) * 29) % H;
    const spd = 680 + (i % 5) * 180;
    const x = dir > 0 ? ((t * spd + i * 270) % (W + 500)) - 250 : W + 250 - ((t * spd + i * 270) % (W + 500));
    const len = 140 + (i % 4) * 90;
    c.lineWidth = 4 + (i % 3) * 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + dir * len, y + Math.sin(t * 6 + i) * 14); c.stroke();
  }
  c.restore();
}

function drawInfoBadge(c, x, y, title, big, sub, col = '#49cbe8') {
  c.save(); c.translate(x, y);
  rrect(c, -210, -108, 420, 216, 28);
  c.fillStyle = 'rgba(18,12,52,0.88)'; c.fill();
  c.strokeStyle = col; c.lineWidth = 8; c.stroke();
  txt(c, title, 0, -64, 28, '#dbe8ff', 'transparent', 0);
  txt(c, big, 0, 2, 66, col, INK, 8);
  txt(c, sub, 0, 68, 24, '#ffd166', 'transparent', 0);
  c.restore();
}

function drawImpactRing(c, x, y, k, col = '#49cbe8') {
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalAlpha = 1 - k; c.strokeStyle = col; c.lineWidth = 22 * (1 - k * 0.65);
  c.beginPath(); c.ellipse(x, y, 80 + k * 420, 28 + k * 140, 0, 0, 7); c.stroke();
  c.restore();
}

function drawNotebook(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -48, -62, 96, 124, 10);
  c.fillStyle = '#4f9ef8'; c.strokeStyle = INK; c.lineWidth = 8; c.fill(); c.stroke();
  c.fillStyle = '#ffffff'; rrect(c, -28, -32, 56, 36, 4); c.fill(); c.stroke();
  c.fillStyle = '#1c2b66'; c.fillRect(-48, -62, 16, 124); c.strokeRect(-48, -62, 16, 124);
  c.restore();
}

module.exports = {
  rrect, txt, bathBg, drawScaleProp, streetBg, canteenBg, drawCanteenTable,
  drawDialMacro, drawCityBus, drawRedBall, drawLittleGirl, drawCracks,
  drawWindStreaks, drawInfoBadge, drawImpactRing, drawNotebook,
};
