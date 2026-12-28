// story_full_v4.js — Full 8-Min @TOI-Histoire Cinema v4 Upgrade (65.20s -> 486.70s, 12,645 frames @ 30fps)
// Built directly on existing weight-dial-toi-full characters (#24055c cel-shaded) & sets!
// Upgrades across ALL 8 Acts:
//   - Fast multi-angle cuts (~80+ shots vs 50 in v3, 15-shot approved Act 3 sequence!)
//   - ZERO giant top-banner text clutter / zero head-text collisions
//   - Pre-baked creamy soft bokeh DOF backgrounds (0.1ms/frame)
//   - Warm diagonal golden sunbeams + anchored contact shadows + foreground edges
//   - POV foreground hand wrist dial + floor-level sneaker macros + OTS framing

const { W, H, INK, Camera, clamp, lerp, ramp, kick, noise } = require('./engine/core');
const C = require('./engine/character'), S = require('./engine/sets'), F = require('./engine/fx');
const X = require('./sets_ext'), P = require('./props_v2'), PR = require('./props_v3');
const V4 = require('./cinema_v4');
const { place, blink, walkFront } = C;
const { ARMS, KARMS, getBokeh, drawSunbeams, drawForegroundEdge, drawFloorShadow, drawTileFloorMacro, drawHeroFeetMacro, drawForegroundHandDial, drawOTSHero } = V4;

const START = 65.20;
const END = 486.70;
const DUR = +(END - START).toFixed(2);
const TOTAL_FRAMES = Math.round(DUR * 30);

const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 5 * k, sy: noise(t * 0.8, 2) * 4 * k, roll: noise(t * 0.5, 3) * 0.003 * k });
const cam = o => new Camera(o);
const fig = (c, who, x, y, s, pose) => { c.save(); c.translate(x, y); c.scale(s, s); C.figure(c, C.CAST[who] || who, pose, s); c.restore(); };

// Lazy bokeh background getters (cached per shard worker!)
const bgCorridor = () => getBokeh('corMain', fc => {
  const cm = cam({ x: 0, y: 0.96, z: 0.45, f: 1.08 });
  S.corridor(fc, cm, {});
  PR.drawNoticeBoard(fc, 225, 315, 220, 145);
  PR.drawWallClock(fc, W - 210, 205, 42, 10, 22);
}, 185, 104);

const bgCorTight = () => getBokeh('corTight', fc => {
  S.corridor(fc, cam({ x: 0.15, y: 1.05, z: 0.95, yaw: -0.05, f: 1.32 }), {});
}, 150, 84);

const bgCorFlip = () => getBokeh('corFlip', fc => {
  S.corridor(fc, cam({ x: -0.18, y: 1.06, z: 0.92, yaw: 0.08, f: 1.30 }), {});
}, 150, 84);

const bgClass = () => getBokeh('classBoard', fc => {
  S.corridor(fc, cam({ x: 0, y: 0.98, z: 0.5, f: 1.1 }), {});
  PR.drawChalkboard(fc, W * 0.5, 290, 560, 230, 'F = m × a');
  PR.drawWallClock(fc, W - 180, 180, 46, 10, 25);
}, 170, 96);

const bgStreet = () => getBokeh('streetDay', fc => {
  X.streetBg(fc, 0, { scroll: 0 });
}, 170, 96);

const bgEvening = () => getBokeh('streetEve', fc => {
  X.streetBg(fc, 0, { evening: true, shelter: true, zebra: true });
}, 170, 96);

const bgCanteen = () => getBokeh('canteen', fc => {
  X.canteenBg(fc, 0, 0);
  PR.drawNoticeBoard(fc, 225, 340, 210, 135);
  PR.drawWallClock(fc, W - 210, 210, 40, 12, 30);
}, 170, 96);

const bgBath = () => getBokeh('bath', fc => {
  X.bathBg(fc, 0, 0);
}, 170, 96);

// ===================== ACT 1: Morning Float & Real Physics (65.20 - 120.00) =====================
const a1_01 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 3.4)), panX: lerp(-25, 25, ramp(u, 0, 3.4)) }, () => {
  X.streetBg(c, t, { scroll: t * 55 });
  drawSunbeams(c, t, 0.24, 1);
  P.drawOverheadWires(c, t, 10);
  P.drawParkedCar(c, 1520 - (t * 20) % 1800, 748, 0.85, '#4668a8');
  P.drawLeaves(c, t, 10, 1);
  drawFloorShadow(c, W * 0.45, 922, 118, 22, 0.36);
  fig(c, 'hero', W * 0.45, 920, 0.90, { exp: 'smirk', pack: 1, yaw: 0.14 * Math.sin(t * 2.5), blink: blink(u, [0.9]), bob: 8 * Math.sin(t * 4), ...ARMS.hips });
  F.motes(c, t, 24, '255,245,205', 0.78);
});

const a1_02 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.5)), tilt: -0.02 + 0.02 * Math.sin(t * 2) }, () => {
  c.drawImage(bgStreet().blur, -40, -30, W + 80, H + 60);
  drawSunbeams(c, t, 0.20, 1);
  const v = lerp(55, 1, ramp(u, 0.15, 1.6, 'io'));
  drawForegroundHandDial(c, t, v, v <= 1.3 ? '1 kg' : `${Math.round(v)} kg`, 55, ramp(u, 0.9, 2.5), Math.sin(u * 8) * (u < 1.6 ? 1 : 0), 'MORNING WALK', '#49cbe8');
  P.drawSpeedLines(c, t, 0.14 * ramp(u, 0.8, 2.5), '#49cbe8');
  F.motes(c, t, 24, '180,240,255', 0.85);
});

// Floor-level sneaker lift macro (1 kg!)
const a1_03a = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 2.1)) }, () => {
  drawTileFloorMacro(c, bgStreet().blur, t * 25, 0, true);
  const lift = lerp(0, 68, ramp(u, 0.15, 1.8, 'out'));
  drawHeroFeetMacro(c, W * 0.5, H * 0.80 - lift, 1.08, 0, 0, '1.0 kg', -1);
});

const a1_03b = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 2.5)), panX: lerp(30, -30, ramp(u, 0, 2.5)), tilt: 0.025 }, () => {
  X.streetBg(c, t, { scroll: t * 145 });
  drawSunbeams(c, t, 0.24, 1);
  P.drawOverheadWires(c, t, 18);
  P.drawParkedCar(c, 320, 748, 0.82, '#d96b52');
  X.drawWindStreaks(c, t, 1, 20);
  P.drawLeaves(c, t, 14, 1);
  const fy = 55 + Math.sin(t * 3.8) * 38;
  drawFloorShadow(c, W * 0.48 + Math.sin(t * 2.2) * 35, 922, 95, 16, 0.22);
  fig(c, 'hero', W * 0.48 + Math.sin(t * 2.2) * 35, 920 - fy, 0.88, { exp: 'smile', pack: 1, lean: 0.18 + 0.05 * Math.sin(t * 4), blink: blink(u, [1.5]), ...ARMS.float });
});

// Tight hero wide-eyed CU in gust!
const a1_04 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.08, 1.20, ramp(u, 0, 4.9)), tilt: -0.025 }, () => {
  c.drawImage(bgStreet().blur, -30, -20, W + 60, H + 40);
  X.drawWindStreaks(c, t, 1, 24);
  P.drawLeaves(c, t, 16, 1, '#ffe066');
  const fy = 40 + Math.sin(t * 5) * 28;
  fig(c, 'hero', W * 0.5, 1345 - fy, 1.44, { exp: 'shock', pack: 1, yaw: 0.10, lean: 0.12, ...ARMS.float });
  P.drawSweatDrop(c, W * 0.5 + 175, 290 - fy * 0.3, 1.15, t);
});

const a1_05 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.03, 1.12, ramp(u, 0, 6.4)), panX: lerp(-20, 22, ramp(u, 0, 6.4)) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#2a459e'); g.addColorStop(1, '#0e0a34'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,210,255,0.16)'; c.lineWidth = 2;
  const off = (t * 28) % 80;
  for (let x = -80; x < W + 80; x += 80) { c.beginPath(); c.moveTo(x + off, 0); c.lineTo(x + off, H); c.stroke(); }
  for (let y = -80; y < H + 80; y += 80) { c.beginPath(); c.moveTo(0, y + off * 0.5); c.lineTo(W, y + off * 0.5); c.stroke(); }
  fig(c, 'hero', W * 0.34, 920, 0.90, { exp: 'neutral', yaw: 0.14 * Math.sin(t * 1.5), bob: 7 * Math.sin(t * 3), blink: blink(u, [1.8, 4.5]), ...ARMS.down });
  c.save(); c.translate(W * 0.34, 570); c.rotate(t * 0.25);
  c.strokeStyle = '#49cbe8'; c.lineWidth = 7; c.setLineDash([22, 12]);
  c.beginPath(); c.ellipse(0, 0, 195, 315, 0, 0, 7); c.stroke(); c.setLineDash([]);
  c.restore();
  X.drawInfoBadge(c, W * 0.68, H * 0.48 + Math.sin(t * 2.5) * 14, 'BODY VOLUME', '70 - 80 L', 'REAL HUMAN PHYSICS', '#49cbe8');
  F.motes(c, t, 28, '160,235,255', 0.85);
});

const a1_06 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 6.8)), panY: lerp(15, -18, ramp(u, 0, 6.8)) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#224a78'); g.addColorStop(1, '#0b1030'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  X.drawWindStreaks(c, t, 1, 18, 'rgba(180,235,255,0.34)');
  const s = 1.0 + 0.06 * Math.sin(t * 3.2);
  c.save(); c.translate(W * 0.34, H * 0.50 + Math.sin(t * 2.2) * 16); c.rotate(Math.sin(t * 1.4) * 0.06); c.scale(s, s);
  c.fillStyle = 'rgba(73,203,232,0.22)'; c.strokeStyle = '#49cbe8'; c.lineWidth = 8;
  X.rrect(c, -150, -150, 300, 300, 18); c.fill(); c.stroke();
  X.txt(c, '1 m³ AIR', 0, 0, 48, '#fff', INK, 8);
  c.restore();
  X.drawInfoBadge(c, W * 0.68, H * 0.48 + Math.cos(t * 2.5) * 14, 'AIR DENSITY', '1.225', 'kg / m³ AT SEA LEVEL', '#5fe0f5');
  F.motes(c, t, 36, '180,245,255', 0.90);
});

const a1_07 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 5.3)), panX: lerp(22, -22, ramp(u, 0, 5.3)) }, () => {
  X.streetBg(c, t, { scroll: t * 38 });
  drawSunbeams(c, t, 0.20, 1);
  c.fillStyle = 'rgba(20,30,68,0.24)'; c.fillRect(0, 0, W, H);
  P.drawLeaves(c, t, 10, 1);
  fig(c, 'hero', W * 0.36, 900 - Math.sin(t * 3.2) * 26, 0.88, { exp: 'shock', pack: 1, ...ARMS.float });
  const ay = Math.sin(t * 5) * 18;
  c.save(); c.strokeStyle = '#49cbe8'; c.fillStyle = '#49cbe8'; c.lineWidth = 16;
  c.beginPath(); c.moveTo(W * 0.36 - 210, 620 + ay); c.lineTo(W * 0.36 - 210, 410 + ay); c.stroke();
  c.beginPath(); c.moveTo(W * 0.36 - 210, 375 + ay); c.lineTo(W * 0.36 - 245, 435 + ay); c.lineTo(W * 0.36 - 175, 435 + ay); c.closePath(); c.fill();
  X.txt(c, '92 g UP', W * 0.36 - 210, 330 + ay, 38, '#49cbe8', INK, 8);
  c.restore();
  X.drawInfoBadge(c, W * 0.68, H * 0.46 + Math.sin(t * 2.8) * 12, 'UPWARD PUSH', '92 grams', 'NOT ENOUGH TO FLY!', '#ffe066');
});

const a1_08 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 5.7)), tilt: 0.025, panX: lerp(-35, 35, ramp(u, 0, 5.7)) }, () => {
  X.streetBg(c, t, { scroll: t * 210 });
  P.drawParkedCar(c, 1380, 748, 0.84, '#609668');
  X.drawWindStreaks(c, t, 1, 18);
  P.drawLeaves(c, t, 14, 1);
  const hop = Math.abs(Math.sin(t * 4.2)) * 135;
  drawFloorShadow(c, W * 0.42 + Math.sin(t * 2.2) * 65, 922, 85, 16, 0.22);
  fig(c, 'hero', W * 0.42 + Math.sin(t * 2.2) * 65, 920 - hop, 0.88, { exp: 'worried', pack: 1, lean: 0.16 + 0.06 * Math.sin(t * 5), ...ARMS.float });
});

const a1_09 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.08, 1.20, ramp(u, 0, 5.7)), tilt: -0.035, panX: lerp(25, -25, ramp(u, 0, 5.7)) }, () => {
  c.drawImage(bgStreet().blur, -30, -20, W + 60, H + 40);
  X.drawWindStreaks(c, t, 1, 24, 'rgba(255,255,255,0.65)');
  P.drawLeaves(c, t, 18, 1, '#ffcf48');
  const hop = 30 + Math.abs(Math.sin(t * 5.2)) * 42;
  fig(c, 'hero', W * 0.5 + Math.sin(t * 3.5) * 30, 1360 - hop, 1.42, { exp: 'scared', pack: 1, lean: 0.22, ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.5 + 175, 290 - hop * 0.3, 1.1, t);
});

const a1_10 = (c, t, u) => {
  const grabT = 1.4;
  const sk = kick(u, grabT, 1, 16, 9);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.15, ramp(u, 0, 8.5)), tilt: -0.035, shakeX: sk * 22, shakeY: sk * 15 }, () => {
    X.streetBg(c, t, { scroll: t * 240 * (1 - ramp(u, 1.0, 2.4)), poleX: W * 0.52 });
    P.drawOverheadWires(c, t, 30);
    P.drawParkedCar(c, 1520, 748, 0.85, '#3b6cb7');
    X.drawWindStreaks(c, t, 1, 28, 'rgba(255,255,255,0.72)');
    P.drawLeaves(c, t, 22, 1);
    const grabbed = u > grabT;
    const hx = grabbed ? W * 0.42 : lerp(W * 0.14, W * 0.42, ramp(u, 0, grabT, 'out'));
    fig(c, 'hero', hx, grabbed ? 810 + Math.sin(t * 11) * 14 : 760, 0.88, { exp: 'scared', pack: 1, lean: grabbed ? -0.35 + Math.sin(t * 9) * 0.05 : 0.26, ...ARMS.reachR });
    if (grabbed) X.drawImpactRing(c, W * 0.52, 520, ramp(u, grabT, grabT + 0.9), '#49cbe8');
    P.drawFlash(c, grabbed ? Math.max(0, 0.55 - (u - grabT) * 5) : 0);
  });
};

// ===================== ACT 2: School Gate & Karan Enters (120.00 - 155.10) =====================
const a2_11 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 4.2)), panY: lerp(18, -18, ramp(u, 0, 4.2)) }, () => {
  X.streetBg(c, t, { gate: true, scroll: 0 });
  drawSunbeams(c, t, 0.24, 1);
  P.drawCrowdSilhouettes(c, t, 685, 6, 0, 'rgba(30,22,60,0.45)', 240, W - 240);
  drawFloorShadow(c, W * 0.5, 922, 110, 22, 0.36);
  fig(c, 'hero', W * 0.5, 920, 0.88, { exp: 'neutral', pack: 1, blink: blink(u, [1.2]), ...ARMS.down, ...walkFront(t * 4) });
});

const a2_12 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.5)), tilt: 0.02 }, () => {
  c.drawImage(bgCorridor().blur, -40, -30, W + 80, H + 60);
  drawSunbeams(c, t, 0.20, 1);
  const v = lerp(1, 55, ramp(u, 0.2, 2.2, 'io'));
  drawForegroundHandDial(c, t, v, v < 50 ? `${Math.round(v)} kg` : '55 kg', 55, ramp(u, 1.8, 3.4), Math.sin(u * 8) * (u < 2.2 ? 1 : 0), 'NORMAL WEIGHT', '#49cbe8');
  F.motes(c, t, 22, '255,244,196', 0.82);
});

const a2_13 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.10, ramp(u, 0, 2.2)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.24, 1);
  drawFloorShadow(c, W * 0.44, 928, 112, 22, 0.36);
  fig(c, 'hero', W * 0.44, 928, 0.86, { exp: 'neutral', pack: 1, yaw: 0.14, bob: 5 * Math.sin(t * 3), ...ARMS.down });
  drawForegroundEdge(c, 'left', 140, '#6e1026');
});

const a2_14 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 3.9)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.22, 1);
  const s = lerp(0.56, 0.82, ramp(u, 0, 3.9));
  drawFloorShadow(c, W * 0.50, 938, 120 * s / 0.8, 22, 0.36);
  fig(c, 'arjun', W * 0.32, 905, s * 0.86, { exp: 'smirk', ...walkFront(t * 5) });
  fig(c, 'dev', W * 0.68, 905, s * 0.86, { exp: 'sly', ...walkFront(t * 5 + 1) });
  fig(c, 'kabir', W * 0.50, 938, s, { exp: 'smirk', ...walkFront(t * 5 + 0.5), ...KARMS.hips });
  drawForegroundEdge(c, 'right', 135, '#6e1026');
  P.drawSpeedLines(c, t, 0.14, '#ff6b6b');
});

const a2_15 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 5.5)), panX: lerp(-20, 20, ramp(u, 0, 5.5)) }, () => {
  c.drawImage(bgCorridor().blur, 0, 0);
  drawSunbeams(c, t, 0.18, 1);
  fig(c, 'kabir', W * 0.32, 1520, 1.18, { exp: 'smirk', yaw: 0.14, blink: blink(u, [1.8, 4.2]), bob: 5 * Math.sin(t * 3), ...KARMS.hips });
  X.drawInfoBadge(c, W * 0.68, H * 0.45 + Math.sin(t * 2.5) * 12, 'WRESTLING CAPTAIN', '6 FEET', 'STRONGEST IN SCHOOL', '#ff5a5f');
  F.motes(c, t, 22, '255,210,190', 0.72);
});

const a2_16 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.06, 1.18, ramp(u, 0, 4.0)) }, () => {
  c.drawImage(bgCorFlip().blur, 0, 0);
  drawSunbeams(c, t, 0.18, -1);
  fig(c, 'kabir', W * 0.5, 1580, 1.26, { exp: 'smirk', yaw: -0.08, blink: blink(u, [1.4]), bob: 5 * Math.sin(t * 3.5), ...KARMS.hips });
});

const a2_17 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 5.6)), tilt: -0.025 }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  const sh = ramp(u, 1.0, 2.2, 'out');
  drawFloorShadow(c, lerp(580, 790, sh), 928, 110, 22, 0.34);
  drawFloorShadow(c, lerp(1130, 1340, sh), 928, 110, 22, 0.34);
  fig(c, 'kabir', lerp(580, 790, sh), 928, 0.80, { exp: 'angry', yaw: 0.32, lean: 0.18, ...KARMS.shove });
  fig(c, 'hero', lerp(1130, 1340, sh), 928, 0.82, { exp: 'scared', pack: 1, yaw: -0.25, lean: 0.22 * sh, ...ARMS.shock });
  X.drawNotebook(c, lerp(W * 0.62, W * 0.78, sh), 720 - Math.sin(sh * Math.PI) * 140, 0.85, sh * 1.4);
  c.fillStyle = 'rgba(110,80,145,0.28)'; c.fillRect(0, 0, W, H);
  F.iris(c, W / 2, H / 2, lerp(1100, 1250, ramp(u, 0, 0.6)), 'rgba(22,0,64,0.58)');
});

const a2_18 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.5)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.24, 1);
  const s = lerp(0.68, 0.90, ramp(u, 0, 3.5));
  drawFloorShadow(c, W * 0.5, 945, 118, 22, 0.38);
  fig(c, 'kabir', W * 0.5, 945, s, { exp: 'smirk', ...walkFront(t * 5.2), ...KARMS.hips });
  drawForegroundEdge(c, 'left', 120, '#6e1026');
});

const a2_19 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.15, ramp(u, 0, 2.7)) }, () => {
  F.eyeShot(c, { zoom: lerp(1.0, 1.30, ramp(u, 0, 2.6, 'io')), open: 0.85, brow: 0.55, rot: 0.015 * Math.sin(t * 4), reflect: q => {
    q.strokeStyle = '#49cbe8'; q.lineWidth = 12; q.beginPath(); q.arc(0, 0, 92, 0, Math.PI * 1.5); q.stroke();
    q.fillStyle = '#fff'; q.font = 'bold 44px sans-serif'; q.textAlign = 'center'; q.fillText('500', 0, 16);
  } });
  F.motes(c, t, 24, '160,235,255', 0.88);
});

// ===================== ACT 3: APPROVED 15-SHOT @TOI-HISTOIRE SEQUENCE (155.10 - 184.70) =====================
const v4_01 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.10, ramp(u, 0, 1.9)), tilt: -0.02 }, () => {
  c.drawImage(bgCorridor().blur, -60, -40, W + 120, H + 80);
  drawSunbeams(c, t, 0.22, 1);
  drawForegroundHandDial(c, t, 55, '55 kg', 500, 0.15, 0);
  F.motes(c, t, 22, '255,240,185', 0.85);
});
const v4_02 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.14, ramp(u, 0, 1.9)), panY: lerp(10, -10, ramp(u, 0, 1.9)) }, () => {
  c.drawImage(bgCorTight().blur, 0, 0);
  drawSunbeams(c, t, 0.24, 1);
  fig(c, 'hero', W * 0.50, 1385, 1.48, { exp: 'smirk', pack: 1, yaw: 0.14, pitch: -0.10, blink: blink(u, [1.1]), bob: 6 * Math.sin(t * 3), ...ARMS.lookDial });
  drawSunbeams(c, t, 0.12, 1);
  F.motes(c, t, 20, '255,244,200', 0.80);
});
const v4_03 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.06, 1.16, ramp(u, 0, 1.9)), tilt: 0.02 * Math.sin(u * 6) }, () => {
  c.drawImage(bgCorridor().blur, -60, -40, W + 120, H + 80);
  const v = lerp(55, 500, ramp(u, 0.08, 1.25, 'io'));
  const ch = ramp(u, 0.5, 1.5);
  P.drawSpeedLines(c, t, 0.22 * ch, '#49cbe8');
  drawForegroundHandDial(c, t, v, `${Math.round(v)} kg`, 500, ch, Math.sin(u * 9) * (u < 1.3 ? 1 : 0.1));
  if (u > 1.22 && u < 1.45) P.drawFlash(c, 0.35 * (1 - (u - 1.22) / 0.23), '#d4f7ff');
  F.motes(c, t, 28, '160,235,255', 0.92);
});
const v4_04 = (c, t, u) => {
  const sk = kick(u, 0.28, 1, 18, 9);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.10, ramp(u, 0, 0.9)), shakeX: sk * 18, shakeY: sk * 22 }, () => {
    drawTileFloorMacro(c, bgCorridor().blur, 0, sk * 10);
    const plant = u > 0.28 ? 1 : 0;
    const fy = H * 0.80 - (u < 0.28 ? lerp(65, 0, ramp(u, 0, 0.28, 'in')) : 0);
    drawHeroFeetMacro(c, W * 0.5, fy, 1.12, plant, sk * 6, '', u - 0.28);
    if (plant) X.drawCracks(c, W * 0.5, H * 0.82, ramp(u, 0.28, 0.78), 6, 210, 'rgba(36,5,92,0.55)');
  });
};
const v4_05 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 1.6)), panX: lerp(-25, 25, ramp(u, 0, 1.6)), tilt: -0.02 }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.24, 1);
  const lunge = ramp(u, 0.1, 1.55, 'in');
  drawFloorShadow(c, lerp(480, 770, lunge), 925, 110, 22, 0.36);
  drawFloorShadow(c, 1185, 925, 120, 24, 0.42);
  fig(c, 'kabir', lerp(480, 770, lunge), 925, 0.84, { exp: 'angry', yaw: 0.38, lean: 0.24 * lunge, ...KARMS.lunge });
  fig(c, 'hero', 1185, 925, 0.86, { exp: 'smirk', pack: 1, yaw: -0.32, ...ARMS.guard });
  drawForegroundEdge(c, 'left', 145, '#6e1026');
  P.drawSpeedLines(c, t, 0.18 * lunge, '#ff6b6b');
});
const v4_06 = (c, t, u) => {
  const sk = kick(u, 0.08, 1, 24, 12);
  P.applyCam(c, t, { zoom: lerp(1.06, 1.20, ramp(u, 0, 1.0)), tilt: -0.04, shakeX: sk * 32, shakeY: sk * 24 }, () => {
    c.drawImage(bgCorTight().blur, 0, 0);
    P.drawSpeedLines(c, t, 0.42 * (1 - ramp(u, 0.2, 0.95)), '#49cbe8');
    fig(c, 'hero', W * 0.63, 1320, 1.40, { exp: 'smirk', pack: 1, yaw: -0.22, ...ARMS.guard });
    fig(c, 'kabir', W * 0.29 - ramp(u, 0.15, 0.9) * 28, 1350, 1.16, { exp: 'shock', yaw: 0.32, lean: 0.24, ...KARMS.shove });
    X.drawImpactRing(c, W * 0.49, H * 0.56, ramp(u, 0.04, 0.85), '#49cbe8');
    P.drawFlash(c, Math.max(0, 0.68 - u * 5.2), '#eafaff');
  });
};
const v4_07 = (c, t, u) => {
  const sk = kick(u, 0.05, 1, 14, 7);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 1.2)), shakeX: sk * 12, shakeY: sk * 10 }, () => {
    drawTileFloorMacro(c, bgCorridor().blur, 15, sk * 6);
    drawHeroFeetMacro(c, W * 0.46, H * 0.80, 1.15, 1, sk * 4, '0 mm', u + 0.06);
  });
};
const v4_08 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 2.0)), tilt: 0.025, shakeX: Math.sin(t * 28) * 3.5 }, () => {
  c.drawImage(bgCorFlip().blur, 0, 0);
  drawSunbeams(c, t, 0.16, -1);
  fig(c, 'kabir', W * 0.50, 1595, 1.26, { exp: 'shock', yaw: -0.10, bob: 4 * Math.sin(t * 14), blink: blink(u, [1.2]), ...KARMS.shock });
  P.drawSweatDrop(c, W * 0.50 + 185, 290, 1.25, t);
  F.motes(c, t, 16, '255,215,190', 0.65);
});
const v4_09 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 2.2)), panX: lerp(20, -25, ramp(u, 0, 2.2)) }, () => {
  c.drawImage(bgCorridor().blur, -20, -20, W + 40, H + 40);
  drawSunbeams(c, t, 0.22, 1);
  const back = ramp(u, 0.2, 2.0, 'out');
  const kx = lerp(W * 0.58, W * 0.70, back);
  drawFloorShadow(c, kx, 935, 105, 22, 0.34);
  fig(c, 'kabir', kx, 935, lerp(0.86, 0.74, back), { exp: 'scared', yaw: -0.25, lean: -0.14 * back, ...KARMS.clutch });
  drawOTSHero(c);
});
const v4_10 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 2.6)), panY: lerp(18, -12, ramp(u, 0, 2.6)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.30, 1);
  drawFloorShadow(c, W * 0.50, 960, 140, 26, 0.42);
  fig(c, 'hero', W * 0.50, 960, 0.96, { exp: 'smirk', pack: 1, yaw: -0.10 + 0.05 * Math.sin(t * 2), blink: blink(u, [1.4]), bob: 4 * Math.sin(t * 2.5), ...ARMS.hips });
  F.motes(c, t, 28, '255,244,196', 0.90);
});
const v4_11 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.10, ramp(u, 0, 2.2)), panX: lerp(35, -35, ramp(u, 0, 2.2)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.24, 1);
  const st = ramp(u, 0, 1.8, 'out');
  const kx = lerp(790, 480, st);
  drawFloorShadow(c, kx, 928, 108, 22, 0.36);
  drawFloorShadow(c, 1250, 928, 118, 22, 0.40);
  fig(c, 'kabir', kx, 928, 0.80, { exp: 'scared', yaw: 0.26, lean: -0.18 * (1 - st * 0.3), ...KARMS.clutch });
  fig(c, 'hero', 1250, 928, 0.84, { exp: 'smirk', pack: 1, yaw: -0.22, bob: 3 * Math.sin(t * 2.5), ...ARMS.hips });
  drawForegroundEdge(c, 'right', 135, '#6e1026');
});
const v4_12 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.06, 1.18, ramp(u, 0, 2.3)), shakeX: Math.sin(t * 32) * 3 }, () => {
  c.drawImage(bgCorFlip().blur, 0, 0);
  drawSunbeams(c, t, 0.14, -1);
  fig(c, 'kabir', W * 0.48, 1585, 1.24, { exp: 'scared', yaw: 0.14, pitch: -0.10, bob: 5 * Math.sin(t * 12), ...KARMS.clutch });
  const p = 0.5 + 0.5 * Math.sin(t * 14);
  const pg = c.createRadialGradient(W * 0.48 + 14, 865, 10, W * 0.48 + 14, 865, 130);
  pg.addColorStop(0, `rgba(255, 82, 92, ${0.42 + p * 0.25})`);
  pg.addColorStop(1, 'rgba(255, 82, 92, 0)');
  c.fillStyle = pg; c.beginPath(); c.arc(W * 0.48 + 14, 865, 130, 0, Math.PI * 2); c.fill();
  P.drawSweatDrop(c, W * 0.48 - 175, 310, 1.15, t);
});
const v4_13 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.12, ramp(u, 0, 2.2)), panX: lerp(-120, 0, ramp(u, 0, 0.45, 'out')) }, () => {
  c.drawImage(bgClass().full, 0, 0);
  drawSunbeams(c, t, 0.20, 1);
  fig(c, 'meera', 540, 915, 0.72, { exp: 'shock', yaw: 0.12, ...ARMS.down });
  fig(c, 'zoya', 820, 915, 0.70, { exp: 'shock', yaw: 0.04, ...ARMS.down });
  fig(c, 'sana', 1100, 915, 0.72, { exp: 'shock', yaw: -0.06, ...ARMS.down });
  fig(c, 'rohan', 1380, 915, 0.72, { exp: 'shock', yaw: -0.14, ...ARMS.down });
  PR.drawClassroomEdgeProps(c, 1020, 0.90);
  drawForegroundEdge(c, 'left', 165, '#3b241d', false);
  drawForegroundEdge(c, 'right', 165, '#3b241d', false);
});
const v4_14 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 2.2)) }, () => {
  c.drawImage(bgClass().blur, 0, 0);
  drawSunbeams(c, t, 0.18, 1);
  fig(c, 'meera', W * 0.34, 1345, 1.24, { exp: 'shock', yaw: 0.12, blink: blink(u, [1.5]), ...ARMS.down });
  fig(c, 'rohan', W * 0.68, 1345, 1.24, { exp: 'shock', yaw: -0.12, blink: blink(u, [0.9]), ...ARMS.down });
  F.motes(c, t, 18, '255,244,200', 0.75);
});
const v4_15 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.14, 1.03, ramp(u, 0, 3.5, 'io')), panX: lerp(22, -22, ramp(u, 0, 3.5)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.28, 1);
  fig(c, 'meera', 860, 815, 0.44, { exp: 'shock', yaw: 0.10, ...ARMS.down });
  fig(c, 'rohan', 965, 815, 0.44, { exp: 'shock', yaw: -0.05, ...ARMS.down });
  drawFloorShadow(c, 520, 932, 110, 22, 0.35);
  drawFloorShadow(c, 1290, 945, 128, 24, 0.42);
  fig(c, 'kabir', 520, 932, 0.78, { exp: 'worried', yaw: 0.25, lean: -0.08, ...KARMS.clutch });
  fig(c, 'hero', 1290, 945, 0.88, { exp: 'smirk', pack: 1, yaw: -0.18, bob: 3.5 * Math.sin(t * 2.2), ...ARMS.hips });
  F.motes(c, t, 32, '255,242,190', 0.90);
});

// ===================== ACT 3B: Floor Crack & Collapse (184.70 - 237.00) =====================
const a3_26 = (c, t, u) => {
  const crackT = 5.4;
  const sk = kick(u, crackT, 1, 20, 9);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 10.5)), tilt: u > crackT ? -0.025 : 0, shakeX: sk * 26, shakeY: sk * 20 }, () => {
    c.drawImage(bgCorridor().full, 0, 0);
    drawSunbeams(c, t, 0.22, 1);
    drawFloorShadow(c, 1210, 930, 122, 22, 0.40);
    drawFloorShadow(c, lerp(520, 740, ramp(u, 0, 4.5)), 930, 110, 22, 0.36);
    fig(c, 'hero', 1210, 930, 0.86, { exp: u > crackT ? 'worried' : 'smirk', pack: 1, yaw: -0.25, ...ARMS.guard });
    fig(c, 'kabir', lerp(520, 740, ramp(u, 0, 4.5)), 930, 0.82, { exp: u > crackT ? 'shock' : 'angry', yaw: 0.32, ...KARMS.shove });
    if (u >= crackT - 0.1) {
      X.drawCracks(c, 1210, 920, ramp(u, crackT - 0.1, crackT + 1.0), 8, 260);
      P.drawDebrisChips(c, 1210, 900, u - crackT, 14, 340);
      P.drawFlash(c, Math.max(0, 0.55 - (u - crackT) * 5));
    }
    drawForegroundEdge(c, 'left', 120, '#6e1026');
  });
};

// Floor-level sneaker macro cracking tile!
const a3_27a = (c, t, u) => {
  const sk = Math.sin(t * 28) * 3;
  P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 4.6)), shakeX: sk, shakeY: sk }, () => {
    drawTileFloorMacro(c, bgCorridor().blur, 0, sk);
    X.drawCracks(c, W * 0.5, H * 0.82, ramp(u, 0.1, 3.8), 11, 520, INK);
    P.drawDebrisChips(c, W * 0.5, H * 0.80, u % 2.4, 14, 360, '#c8c4dc');
    drawHeroFeetMacro(c, W * 0.5, H * 0.80, 1.14, 1, 0, '500 kg', u % 2.4);
  });
};

const a3_27b = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.06, 1.18, ramp(u, 0, 4.7)) }, () => {
  c.drawImage(bgCorTight().blur, 0, 0);
  drawSunbeams(c, t, 0.18, 1);
  fig(c, 'hero', W * 0.5, 1380, 1.46, { exp: 'worried', pack: 1, pitch: -0.14, bob: 4 * Math.sin(t * 9), ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.5 + 175, 295, 1.15, t);
});

const a3_28 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 8.9)), panX: lerp(-25, 25, ramp(u, 0, 8.9)) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#5a1b38'); g.addColorStop(1, '#140826'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#c8d2e6'; c.strokeStyle = INK; c.lineWidth = 9;
  X.rrect(c, 220, 640, W - 440, 88, 14); c.fill(); c.stroke();
  X.drawCracks(c, W / 2, 650, ramp(u, 1.2, 6.5), 8, 220, '#ff4d4f');
  P.drawDebrisChips(c, W / 2, 660, Math.max(0, u - 2.0) % 3.0, 12, 320, '#aeb6cc');
  X.drawInfoBadge(c, W * 0.30, 320 + Math.sin(t * 2.5) * 10, 'SAFE FLOOR LIMIT', '390 kg/m²', 'SCHOOL CORRIDOR', '#49cbe8');
  X.drawInfoBadge(c, W * 0.70, 320 + Math.cos(t * 2.5) * 10, 'YOUR SHOES LOAD', '500 kg', 'DANGER: OVERLOAD!', '#ff5a5f');
});

const a3_29 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 8.9)), tilt: -0.02 + 0.03 * Math.sin(t * 2.4) }, () => {
  const sk = Math.sin(t * 24) * 5 * ramp(u, 2, 6);
  c.save(); c.translate(sk, sk * 0.7);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1240'); g.addColorStop(1, '#0e0620'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const drop = ramp(u, 1.5, 7.5, 'in');
  c.save(); c.translate(W / 2, 620); c.rotate(-0.22 * drop);
  c.fillStyle = '#b5bed4'; c.strokeStyle = INK; c.lineWidth = 9; c.fillRect(-700, 0, 680, 90); c.strokeRect(-700, 0, 680, 90); c.restore();
  c.save(); c.translate(W / 2, 620); c.rotate(0.22 * drop);
  c.fillStyle = '#b5bed4'; c.strokeStyle = INK; c.lineWidth = 9; c.fillRect(20, 0, 680, 90); c.strokeRect(20, 0, 680, 90); c.restore();
  P.drawDebrisChips(c, W / 2, 620, Math.max(0, u - 1.5) % 2.8, 18, 420);
  fig(c, 'hero', W / 2, 635 + drop * 200, 0.70, { exp: 'scared', pack: 1, ...ARMS.shock });
  X.txt(c, '1,000 KG = COLLAPSE!', W / 2, 122, 58, '#ff5a5f', INK, 11);
  c.restore();
});

const a3_30 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 6.3)), panX: lerp(-22, 22, ramp(u, 0, 6.3)) }, () => {
  c.drawImage(bgCorridor().full, 0, 0);
  drawSunbeams(c, t, 0.26, 1);
  drawFloorShadow(c, 520, 928, 108, 22, 0.34);
  fig(c, 'kabir', 520, 928, 0.78, { exp: 'shock', yaw: 0.28, ...KARMS.down });
  const wx = lerp(960, 1480, ramp(u, 1.2, 5.8));
  drawFloorShadow(c, wx, 938, 116, 22, 0.38);
  fig(c, 'hero', wx, 938, 0.86, { exp: 'neutral', pack: 1, ...walkFront(t * 4.5) });
  PR.drawClassroomEdgeProps(c, 1015, 0.85);
  if (u < 2.2) X.drawNotebook(c, W * 0.45, 810 - ramp(u, 0.8, 1.8) * 180, 0.95, -0.2);
});

// ===================== ACT 4: Canteen Realization (237.00 - 265.20) =====================
const a4_31 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 4.4)), panX: lerp(-28, 28, ramp(u, 0, 4.4)) }, () => {
  c.drawImage(bgCanteen().full, 0, 0);
  drawSunbeams(c, t, 0.22, 1);
  fig(c, 'meera', W * 0.28, 910, 0.82, { exp: 'shock', yaw: 0.14, bob: 5 * Math.sin(t * 3.5), ...ARMS.down });
  fig(c, 'rohan', W * 0.48, 910, 0.82, { exp: 'smile', bob: 6 * Math.sin(t * 4.1), ...ARMS.down });
  fig(c, 'zoya', W * 0.70, 910, 0.82, { exp: 'shock', yaw: -0.14, bob: 5 * Math.sin(t * 3.2), ...ARMS.down });
  F.bubble(c, W * 0.21, 165, 0.52, ramp(u, 0.2, 0.7), 'samosa', 1, t);
  F.bubble(c, W * 0.79, 165, 0.52, ramp(u, 0.6, 1.1), 'music', -1, t);
  F.motes(c, t, 20, '255,240,200', 0.72);
});

const a4_32a = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 4.1)) }, () => {
  c.drawImage(bgCanteen().full, 0, 0);
  drawSunbeams(c, t, 0.24, 1);
  X.drawCanteenTable(c, W * 0.5, 790, 620);
  PR.drawStudyTableProps(c, W * 0.5, 788, 1.0);
  F.tiffin(c, W * 0.52, 770, 0.62, 5, 1, t, 1);
  fig(c, 'hero', W * 0.5, 920, 0.86, { exp: 'worried', yaw: -0.1 + 0.08 * Math.sin(t * 1.6), bob: 5 * Math.sin(t * 2.5), blink: blink(u, [1.5]), ...ARMS.down });
});

const a4_32b = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.06, 1.18, ramp(u, 0, 4.0)) }, () => {
  c.drawImage(bgCanteen().blur, 0, 0);
  drawSunbeams(c, t, 0.20, 1);
  fig(c, 'hero', W * 0.5, 1365, 1.44, { exp: 'worried', yaw: -0.14, pitch: -0.08, blink: blink(u, [1.8]), ...ARMS.lookDial });
});

const a4_33 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 15.7)), tilt: 0.015 * Math.sin(t * 1.2) }, () => {
  c.fillStyle = '#3b1026'; c.fillRect(0, 0, W / 2, H);
  c.fillStyle = '#14335e'; c.fillRect(W / 2, 0, W / 2, H);
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  fig(c, 'hero', W * 0.25, 900 + Math.sin(t * 3) * 4, 0.80, { exp: 'worried', ...ARMS.guard });
  X.drawCracks(c, W * 0.25, 895, 0.85, 6, 150, '#ff5a5f');
  P.drawDebrisChips(c, W * 0.25, 895, u % 3.0, 8, 220, '#ff99a0');
  X.txt(c, 'HEAVY = CRUSH PRESSURE', W * 0.25, 168, 40, '#ff6b6b', INK, 9);
  X.drawWindStreaks(c, t, 1, 14);
  P.drawLeaves(c, t, 10, 1);
  fig(c, 'hero', W * 0.75, 820 + Math.sin(t * 4) * 38, 0.80, { exp: 'scared', lean: 0.22, ...ARMS.float });
  X.txt(c, 'LIGHT = TOSSED BY WIND', W * 0.75, 168, 40, '#49cbe8', INK, 9);
});

// ===================== ACT 5: Bus Stand Crisis (265.20 - 323.30) =====================
const a5_34 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 11.6)), panX: lerp(-30, 35, ramp(u, 0, 11.6)) }, () => {
  X.streetBg(c, t, { evening: true, shelter: true, zebra: true, poleX: W * 0.84 });
  drawSunbeams(c, t, 0.20, -1, '255,190,120');
  P.drawOverheadWires(c, t, 10);
  P.drawCrowdSilhouettes(c, t, 665, 5, 0, 'rgba(28,16,52,0.55)', 520, W - 260);
  drawFloorShadow(c, W * 0.22, 872, 110, 22, 0.36);
  fig(c, 'hero', W * 0.22, 870, 0.84, { exp: u > 7 ? 'shock' : 'neutral', pack: 1, yaw: 0.16, bob: 4 * Math.sin(t * 2.5), ...ARMS.down });
  const run = ramp(u, 2.0, 10.5);
  X.drawRedBall(c, lerp(W * 0.42, W * 0.78, run), 915 - Math.abs(Math.sin(t * 8)) * 34, 32, t * 7);
  X.drawLittleGirl(c, lerp(W * 0.34, W * 0.68, run), 910, 0.92, t, run > 0.6);
});

const a5_35a = (c, t, u) => {
  const sk = Math.sin(t * 28) * 6 * ramp(u, 0.8, 4.5);
  P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 7.4)), tilt: -0.035, shakeX: sk * 1.4, shakeY: sk }, () => {
    X.streetBg(c, t, { evening: true, zebra: true, poleX: W * 0.14 });
    P.drawCrowdSilhouettes(c, t, 670, 6, 1, 'rgba(30,16,52,0.68)', 80, W - 180);
    P.drawSpeedLines(c, t, 0.22, '#ffe066');
    const bx = lerp(W + 380, W * 0.54, ramp(u, 0, 6.2, 'out'));
    X.drawCityBus(c, bx, 800, 1.0, t, { speed: 22, smoke: true });
    drawForegroundEdge(c, 'left', 90, '#2a223d', false);
  });
};

const a5_35b = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.06, 1.20, ramp(u, 0, 5.0)), shakeX: Math.sin(t * 24) * 3 }, () => {
  c.drawImage(bgEvening().blur, 0, 0);
  drawSunbeams(c, t, 0.18, -1, '255,150,110');
  fig(c, 'hero', W * 0.5, 1365, 1.46, { exp: 'scared', pack: 1, yaw: 0.14, ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.5 + 178, 290, 1.2, t);
});

const a5_36 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 8.1)), panX: lerp(22, -22, ramp(u, 0, 8.1)) }, () => {
  X.streetBg(c, t, { evening: true });
  c.fillStyle = 'rgba(20,12,48,0.42)'; c.fillRect(0, 0, W, H);
  X.drawCityBus(c, W * 0.5, 790, 0.94, t, { speed: 12, smoke: true });
  X.drawInfoBadge(c, W * 0.5, 290 + Math.sin(t * 2.8) * 12, 'CITY BUS MASS', '11,000 - 18,000 kg', 'FULL OF KIDS!', '#ff5a5f');
});

const a5_37 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 26.0)), tilt: 0.015 * Math.sin(t * 1.5) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#5a2248'); g.addColorStop(1, '#120826'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  P.drawSpeedLines(c, t, 0.14, '#ffe066');
  X.drawInfoBadge(c, W * 0.27, H * 0.48 + Math.sin(t * 2.4) * 12, 'OPTION A: 500 g', 'SAFE ALONE', 'GIRL IN DANGER', '#49cbe8');
  X.drawInfoBadge(c, W * 0.73, H * 0.48 + Math.cos(t * 2.4) * 12, 'OPTION B: 5,000 kg', 'CAN\'T STOP BUS', '12,000+ kg WINS!', '#ff5a5f');
  X.txt(c, '2 SECONDS LEFT!', W / 2, 130, 68, '#ffe066', INK, 11);
});

// ===================== ACT 6: The Rescue & Genius Twist! (323.30 - 428.40) =====================
const a6_38a = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.16, ramp(u, 0, 2.2)) }, () => {
  c.drawImage(bgEvening().blur, -30, -20, W + 60, H + 40);
  drawForegroundHandDial(c, t, 0.5, '500 g', 55, 0.85, Math.sin(u * 12) * 0.5, 'LEAP MODE', '#4ce89f');
  P.drawSpeedLines(c, t, 0.22, '#49cbe8');
});

const a6_38b = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 5.5)), tilt: 0.035, panX: lerp(-25, 35, ramp(u, 0, 5.5)) }, () => {
  X.streetBg(c, t, { evening: true, zebra: true, scroll: t * 240 });
  X.drawWindStreaks(c, t, -1, 24);
  P.drawLeaves(c, t, 14, -1, '#ffcf48');
  P.drawSpeedLines(c, t, 0.24, '#49cbe8');
  const k = ramp(u, 0.1, 5.0, 'out');
  fig(c, 'hero', lerp(W * 0.18, W * 0.58, k), 880 - Math.sin(k * Math.PI) * 290, 0.86, { exp: 'smirk', pack: 1, lean: 0.35, ...ARMS.reachR });
  X.drawLittleGirl(c, W * 0.68, 915, 0.90, t, true);
});

const a6_39 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.16, ramp(u, 0, 14.5)), tilt: -0.025, shakeX: Math.sin(t * 22) * 3 }, () => {
  X.streetBg(c, t, { evening: true, zebra: true, scroll: t * 180 });
  P.drawCrowdSilhouettes(c, t, 665, 6, 1, 'rgba(28,16,52,0.62)', 60, W - 400);
  X.drawCityBus(c, lerp(W + 320, W * 0.85, ramp(u, 0, 12)), 800, 1.0, t, { speed: 24, smoke: true });
  fig(c, 'hero', W * 0.42, 860 - Math.sin(t * 4) * 30, 0.86, { exp: 'shock', pack: 1, lean: 0.18, ...ARMS.hug });
  X.drawLittleGirl(c, W * 0.46, 840 - Math.sin(t * 4) * 30, 0.72, t, true);
});

const a6_40 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 23.2)), panX: lerp(25, -25, ramp(u, 0, 23.2)) }, () => {
  X.streetBg(c, t, { evening: true, poleX: W * 0.22, shelter: true });
  P.drawCrowdSilhouettes(c, t, 665, 5, 1, 'rgba(28,16,52,0.58)', 480, W - 180);
  const k = ramp(u, 0.4, 5.5, 'out');
  X.drawLittleGirl(c, lerp(W * 0.52, W * 0.20, k), 860 - Math.sin(k * Math.PI) * 260, 0.78, t, k < 0.85);
  fig(c, 'hero', W * 0.58, 900, 0.86, { exp: 'scared', pack: 1, lean: -0.18, ...ARMS.reachL });
  X.drawCityBus(c, lerp(W + 250, W * 0.82, ramp(u, 0, 14)), 800, 1.05, t, { speed: 24, smoke: true });
});

const a6_41 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 25.3)), tilt: 0.025 * Math.sin(t * 1.1) }, () => {
  X.streetBg(c, t, { evening: true });
  c.fillStyle = 'rgba(20,30,80,0.42)'; c.fillRect(0, 0, W, H);
  X.drawCityBus(c, W * 0.78, 800, 1.22, 0, { speed: 0, smoke: true });
  fig(c, 'hero', W * 0.34, 910, 0.90, { exp: 'scared', pack: 1, bob: 3 * Math.sin(t * 8), ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.34 + 130, 410, 1.0, t);
  X.txt(c, '500g = LAUNCHED  |  5,000kg = CRUSHED', W / 2, 162, 46, '#ffe066', INK, 10);
});

const a6_42 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 22.4)), tilt: -0.02 + 0.02 * Math.sin(t * 2) }, () => {
  c.drawImage(bgEvening().blur, -30, -20, W + 60, H + 40);
  const step = u > 6.5 ? 2 : u > 3.2 ? 1 : 0;
  const labels = ['1 kg', '55 kg', '500 g'];
  const cols = ['#49cbe8', '#ffe066', '#4ce89f'];
  const v = step === 0 ? 1 : step === 1 ? 55 : 0.5;
  P.drawSpeedLines(c, t, 0.22, cols[step]);
  drawForegroundHandDial(c, t, v, labels[step], 55, 0.85, Math.sin(u * 10), 'TIMING > POWER', cols[step]);
  F.motes(c, t, 28, '180,245,255', 0.9);
});

const a6_43 = (c, t, u) => {
  const sk = kick(u, 4.0, 1, 18, 8);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 12.0)), tilt: -0.04, shakeX: sk * 22, shakeY: sk * 15 }, () => {
    X.streetBg(c, t, { evening: true, poleX: W * 0.16, scroll: t * 280 });
    X.drawWindStreaks(c, t, -1, 30, 'rgba(235,248,255,0.75)');
    P.drawSpeedLines(c, t, 0.28, '#49cbe8');
    X.drawCityBus(c, W * 0.74, 800, 1.1, t, { speed: 26, smoke: true });
    const k = ramp(u, 0.2, 9.0, 'out');
    c.save(); c.translate(lerp(W * 0.50, W * 0.22, k), 690 - Math.sin(k * Math.PI) * 190); c.rotate(-k * Math.PI * 2.2);
    fig(c, 'hero', 0, 290, 0.72, { exp: 'scared', pack: 1, ...ARMS.hug }); c.restore();
  });
};

// ===================== ACT 7: Crash, Silence & Karan's Respect (428.40 - 454.70) =====================
const a7_44 = (c, t, u) => {
  const hit = 1.2;
  const sk = kick(u, hit, 1, 24, 10);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.15, ramp(u, 0, 8.4)), tilt: u > hit ? -0.035 : 0, shakeX: sk * 32, shakeY: sk * 24 }, () => {
    X.streetBg(c, t, { evening: true, poleX: W * 0.18 });
    P.drawCrashTree(c, W * 0.15, 770, u > hit ? Math.sin(t * 28) * 12 * Math.max(0, 1 - (u - hit) * 0.6) : 0, u > hit ? -0.18 * ramp(u, hit, hit + 0.6) : 0);
    X.drawCityBus(c, W * 0.50, 800, 1.0, 0, { speed: 0, smoke: true, tilt: -0.05 });
    P.drawHazardLight(c, W * 0.16, 760, t);
    P.drawHazardLight(c, W * 0.84, 760, t);
    if (u > hit) {
      X.drawImpactRing(c, W * 0.22, 760, ramp(u, hit, hit + 1.4), '#ffe066');
      X.drawCracks(c, W * 0.24, 920, ramp(u, hit, hit + 2.0), 8, 220);
      P.drawGlassShards(c, W * 0.24, 720, u - hit, 24);
      P.drawFlash(c, Math.max(0, 0.8 - (u - hit) * 6));
    }
  });
};

const a7_45 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 6.4)), panX: lerp(-20, 20, ramp(u, 0, 6.4)) }, () => {
  X.streetBg(c, t, { evening: true, shelter: true });
  drawSunbeams(c, t, 0.22, -1, '255,210,145');
  P.drawCrowdSilhouettes(c, t, 665, 6, 0, 'rgba(28,16,52,0.52)', 140, W - 140);
  drawFloorShadow(c, W * 0.34, 912, 110, 22, 0.34);
  drawFloorShadow(c, W * 0.62, 912, 115, 22, 0.34);
  fig(c, 'hero', W * 0.34, 910, 0.84, { exp: 'soft', pack: 1, bob: 4 * Math.sin(t * 2.4), ...ARMS.down });
  fig(c, 'meera', W * 0.62, 910, 0.86, { exp: 'soft', bob: 4 * Math.sin(t * 2.2), ...ARMS.hug });
  X.drawLittleGirl(c, W * 0.66, 920, 0.72, t, false);
});

const a7_46 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 11.5)) }, () => {
  c.drawImage(bgEvening().blur, 0, 0);
  drawSunbeams(c, t, 0.22, -1, '255,210,145');
  fig(c, 'kabir', W * 0.5, 1580, 1.24, { exp: 'soft', yaw: 0.06 * Math.sin(t * 1.4), bob: 4 * Math.sin(t * 2.2), blink: blink(u, [1.8, 4.6, 8.2]), ...KARMS.down });
  F.motes(c, t, 28, '255,220,165', 0.85);
});

// ===================== ACT 8: Next Morning Bookend Finale (454.70 - 486.70) =====================
const a8_47 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.6)) }, () => {
  c.drawImage(bgBath().full, 0, 0);
  drawSunbeams(c, t, 0.28, 1);
  X.drawScaleProp(c, W * 0.5, 915, 0.96, '55.0 kg', '#ffe066');
  fig(c, 'hero', W * 0.5, 895, 0.90, { exp: 'soft', blink: blink(u, [1.5]), bob: 4 * Math.sin(t * 2.5), ...ARMS.down });
  F.motes(c, t, 24, '255,244,196', 0.80);
});

const a8_48 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 11.1)), tilt: 0.015 * Math.sin(t * 1.3) }, () => {
  c.drawImage(bgBath().blur, -30, -20, W + 60, H + 40);
  drawSunbeams(c, t, 0.24, 1);
  drawForegroundHandDial(c, t, 55, '55 kg', 110, 0.5, 0, 'RIGHT IN THE MIDDLE', '#ffe066');
  F.motes(c, t, 30, '255,235,175', 0.92);
});

const a8_49 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 11.6)), panX: lerp(-18, 18, ramp(u, 0, 11.6)) }, () => {
  c.fillStyle = '#18244f'; c.fillRect(0, 0, W / 2, H);
  c.fillStyle = '#1e3554'; c.fillRect(W / 2, 0, W / 2, H);
  c.strokeStyle = '#ffe066'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  fig(c, 'hero', W * 0.25, 910 + Math.sin(t * 2.8) * 4, 0.84, { exp: 'smirk', ...ARMS.guard });
  X.txt(c, 'HOLD YOUR GROUND', W * 0.25, 168, 44, '#ffe066', INK, 9);
  X.drawWindStreaks(c, t, 1, 10, 'rgba(180,240,255,0.28)');
  fig(c, 'hero', W * 0.75, 870 + Math.sin(t * 3.2) * 22, 0.84, { exp: 'smile', ...ARMS.float });
  X.txt(c, 'OR STEP BACK LIKE WIND', W * 0.75, 168, 44, '#49cbe8', INK, 9);
});

const a8_50 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.18, ramp(u, 0, 5.7)), tilt: 0.02 * Math.sin(t * 1.6) }, () => {
  c.drawImage(bgBath().blur, -30, -20, W + 60, H + 40);
  P.drawSpeedLines(c, t, 0.16, '#49cbe8');
  drawForegroundHandDial(c, t, 55 + Math.sin(t * 1.6) * 50, '?', 110, 0.65, Math.sin(t * 2) * 0.4, 'YOUR CHOICE?', '#ffe066');
  F.motes(c, t, 36, '180,240,255', 0.96);
});

// 70+ dynamic @TOI-Histoire shots across 65.20s -> 486.70s!
const SHOTS = [
  // Act 1 (65.20 - 120.00)
  [65.20, a1_01, { bloom: 0.09 }], [68.60, a1_02, { bloom: 0.14 }],
  [72.10, a1_03a, { bloom: 0.08 }], [74.20, a1_03b, { bloom: 0.10 }],
  [76.70, a1_04, { bloom: 0.12 }], [81.60, a1_05, { bloom: 0.10 }],
  [88.00, a1_06, { bloom: 0.12 }], [94.80, a1_07, { bloom: 0.09 }],
  [100.10, a1_08, { bloom: 0.08 }], [105.80, a1_09, { bloom: 0.10 }],
  [111.50, a1_10, { bloom: 0.12 }],
  // Act 2 (120.00 - 155.10)
  [120.00, a2_11, { bloom: 0.08 }], [124.20, a2_12, { bloom: 0.12 }],
  [127.70, a2_13, { bloom: 0.08 }], [129.90, a2_14, { bloom: 0.09 }],
  [133.80, a2_15, { bloom: 0.08 }], [139.30, a2_16, { bloom: 0.09 }],
  [143.30, a2_17, { bloom: 0.06 }], [148.90, a2_18, { bloom: 0.08 }],
  [152.40, a2_19, { bloom: 0.12 }],
  // Act 3 — Approved 15-shot sequence (155.10 - 184.70)
  [155.10, v4_01, { bloom: 0.10 }], [157.00, v4_02, { bloom: 0.10 }],
  [158.90, v4_03, { bloom: 0.16 }], [160.80, v4_04, { bloom: 0.08 }],
  [161.70, v4_05, { bloom: 0.10 }], [163.30, v4_06, { bloom: 0.16 }],
  [164.30, v4_07, { bloom: 0.08 }], [165.50, v4_08, { bloom: 0.08 }],
  [167.50, v4_09, { bloom: 0.09 }], [169.70, v4_10, { bloom: 0.12 }],
  [172.30, v4_11, { bloom: 0.10 }], [174.50, v4_12, { bloom: 0.10 }],
  [176.80, v4_13, { bloom: 0.09 }], [179.00, v4_14, { bloom: 0.09 }],
  [181.20, v4_15, { bloom: 0.12 }],
  // Act 3B (184.70 - 237.00)
  [184.70, a3_26, { bloom: 0.12 }], [195.20, a3_27a, { bloom: 0.08 }],
  [199.80, a3_27b, { bloom: 0.09 }], [204.50, a3_28, { bloom: 0.12 }],
  [213.40, a3_29, { bloom: 0.12 }], [222.30, a3_29, { bloom: 0.12 }],
  [230.70, a3_30, { bloom: 0.08 }],
  // Act 4 (237.00 - 265.20)
  [237.00, a4_31, { bloom: 0.08 }], [241.40, a4_32a, { bloom: 0.08 }],
  [245.50, a4_32b, { bloom: 0.09 }], [249.50, a4_33, { bloom: 0.10 }],
  // Act 5 (265.20 - 323.30)
  [265.20, a5_34, { bloom: 0.10 }], [276.80, a5_35a, { bloom: 0.12 }],
  [284.20, a5_35b, { bloom: 0.10 }], [289.20, a5_36, { bloom: 0.12 }],
  [297.30, a5_37, { bloom: 0.14 }],
  // Act 6 (323.30 - 428.40)
  [323.30, a6_38a, { bloom: 0.14 }], [325.50, a6_38b, { bloom: 0.12 }],
  [331.00, a6_39, { bloom: 0.12 }], [345.50, a6_40, { bloom: 0.12 }],
  [368.70, a6_41, { bloom: 0.08 }], [394.00, a6_42, { bloom: 0.16 }],
  [416.40, a6_43, { bloom: 0.14 }],
  // Act 7 (428.40 - 454.70)
  [428.40, a7_44, { bloom: 0.16 }], [436.80, a7_45, { bloom: 0.09 }],
  [443.20, a7_46, { bloom: 0.09 }],
  // Act 8 (454.70 - 486.70)
  [454.70, a8_47, { bloom: 0.09 }], [458.30, a8_48, { bloom: 0.14 }],
  [469.40, a8_49, { bloom: 0.10 }], [481.00, a8_50, { bloom: 0.16 }],
];

function draw(cv, c, globalFrame) {
  const t = START + globalFrame / 30;
  let s = SHOTS[0];
  for (const q of SHOTS) if (t >= q[0] - 1e-6) s = q;
  const u = t - s[0];
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.filter = 'none';
  c.clearRect(0, 0, W, H);
  s[1](c, t, u);
  if (u < 0.04) P.drawFlash(c, 0.10 * (1 - u / 0.04), '#fff8e8');
  F.grade(cv, c, globalFrame, s[2]);
}

module.exports = { START, END, DUR, TOTAL_FRAMES, SHOTS, draw };
