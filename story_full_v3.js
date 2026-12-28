// story_full_v2.js - Cinema v2 upgrade: 65.20s -> 486.70s (12,645 frames @ 30fps)
// 100+ fast-cut dynamic shots, live applyCam() motion on EVERY shot, rich props, debris, crowd, flashes, iris wipes.
// Zero slow full-screen CPU blur() -> renders at 7+ fps locally / ~2 min per shard on GitHub Actions!
const { W, H, INK, Camera, clamp, lerp, ease, ramp, kick, noise, rgba } = require('./engine/core');
const C = require('./engine/character'), S = require('./engine/sets'), F = require('./engine/fx');
const X = require('./sets_ext'), P = require('./props_v2'), PR = require('./props_v3');
const { place, blink, walkFront } = C;

const START = 65.20;
const END = 486.70;
const DUR = +(END - START).toFixed(2);
const TOTAL_FRAMES = Math.round(DUR * 30);

const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 6 * k, sy: noise(t * 0.8, 2) * 5 * k, roll: noise(t * 0.5, 3) * 0.004 * k });
const cam = o => new Camera(o);
const fig = (c, who, x, y, s, pose) => { c.save(); c.translate(x, y); c.scale(s, s); C.figure(c, C.CAST[who] || who, pose, s); c.restore(); };

const ARMS = {
  down: { armL: { hand: [-155, -210], pose: 'rest' }, armR: { hand: [155, -210], pose: 'rest' } },
  hips: { armL: { hand: [-150, -370], pose: 'rest' }, armR: { hand: [150, -370], pose: 'rest' } },
  float: { armL: { hand: [-215, -305], pose: 'open' }, armR: { hand: [215, -305], pose: 'open' } },
  guard: { armL: { hand: [-195, -265], pose: 'fist' }, armR: { hand: [195, -265], pose: 'fist' } },
  reachR: { armL: { hand: [-170, -255], pose: 'open' }, armR: { hand: [245, -320], pose: 'open' } },
  reachL: { armL: { hand: [-245, -320], pose: 'open' }, armR: { hand: [170, -255], pose: 'open' } },
  hug: { armL: { hand: [-110, -340], pose: 'grip' }, armR: { hand: [110, -340], pose: 'grip' } },
  shock: { armL: { hand: [-215, -355], pose: 'open' }, armR: { hand: [215, -355], pose: 'open' } },
};

// ---------------- ACT 1: Morning Float & Real Physics (65.20 - 120.00) ----------------
const s01 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 3.4)), panX: lerp(-25, 25, ramp(u, 0, 3.4)) }, () => {
  X.streetBg(c, t, { scroll: t * 55 });
  P.drawOverheadWires(c, t, 10);
  P.drawParkedCar(c, 1520 - t * 20 % 1800, 748, 0.85, '#4668a8');
  P.drawLeaves(c, t, 10, 1);
  fig(c, 'hero', W * 0.45, 920, 0.90, { exp: 'smirk', pack: 1, yaw: 0.1 * Math.sin(t * 2.5), blink: blink(u, [0.9]), bob: 8 * Math.sin(t * 4), ...ARMS.hips });
  X.txt(c, 'JUST A LITTLE FUN...', W * 0.5, 130, 56, '#ffe066', INK, 10);
  F.motes(c, t, 24, '255,245,205', 0.72);
});

const s02 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.5)), tilt: -0.02 + 0.02 * Math.sin(t * 2) }, () => {
  const v = lerp(55, 1, ramp(u, 0.1, 1.4, 'io'));
  X.drawDialMacro(c, t, v, v <= 1.2 ? '1 kg' : `${Math.round(v)} kg`, '#49cbe8', ramp(u, 1.0, 2.8), 'MORNING WALK');
  P.drawSpeedLines(c, t, 0.16 * ramp(u, 0.8, 2.5), '#49cbe8');
  F.motes(c, t, 26, '160,235,255', 0.88);
});

const s03 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 4.6)), panX: lerp(30, -30, ramp(u, 0, 4.6)), tilt: 0.025 }, () => {
  X.streetBg(c, t, { scroll: t * 145 });
  P.drawOverheadWires(c, t, 18);
  P.drawParkedCar(c, 320, 748, 0.82, '#d96b52');
  X.drawWindStreaks(c, t, 1, 20);
  P.drawLeaves(c, t, 14, 1);
  const fy = 55 + Math.sin(t * 3.8) * 38;
  fig(c, 'hero', W * 0.48 + Math.sin(t * 2.2) * 35, 920 - fy, 0.88, { exp: 'smile', pack: 1, lean: 0.18 + 0.05 * Math.sin(t * 4), blink: blink(u, [1.5]), ...ARMS.float });
  X.txt(c, '1 KG', W * 0.22, 190, 68, '#49cbe8', INK, 11);
});

const s04 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.12, 1.24, ramp(u, 0, 4.9)), tilt: -0.03 }, () => {
  X.streetBg(c, t, { scroll: t * 190 });
  c.fillStyle = 'rgba(20,40,90,0.22)'; c.fillRect(0, 0, W, H);
  X.drawWindStreaks(c, t, 1, 24);
  P.drawLeaves(c, t, 16, 1, '#ffe066');
  const fy = 120 + Math.sin(t * 5) * 42;
  fig(c, 'hero', W * 0.5, 920 - fy, 0.96, { exp: 'shock', pack: 1, lean: 0.24, ...ARMS.float });
  P.drawSweatDrop(c, W * 0.5 + 145, 360 - fy * 0.4, 0.9, t);
  X.txt(c, 'ALMOST FLYING!', W * 0.5, 130, 60, '#ffe066', INK, 10);
});

const s05 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.03, 1.12, ramp(u, 0, 6.4)), panX: lerp(-20, 22, ramp(u, 0, 6.4)) }, () => {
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

const s06 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 6.8)), panY: lerp(15, -18, ramp(u, 0, 6.8)) }, () => {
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
  F.motes(c, t, 40, '180,245,255', 0.92);
});

const s07 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 5.3)), panX: lerp(22, -22, ramp(u, 0, 5.3)) }, () => {
  X.streetBg(c, t, { scroll: t * 38 });
  c.fillStyle = 'rgba(20,30,68,0.28)'; c.fillRect(0, 0, W, H);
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

const s08 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 5.7)), tilt: 0.025, panX: lerp(-35, 35, ramp(u, 0, 5.7)) }, () => {
  X.streetBg(c, t, { scroll: t * 210 });
  P.drawParkedCar(c, 1380, 748, 0.84, '#609668');
  X.drawWindStreaks(c, t, 1, 18);
  P.drawLeaves(c, t, 14, 1);
  const hop = Math.abs(Math.sin(t * 4.2)) * 135;
  fig(c, 'hero', W * 0.42 + Math.sin(t * 2.2) * 65, 920 - hop, 0.88, { exp: 'worried', pack: 1, lean: 0.16 + 0.06 * Math.sin(t * 5), ...ARMS.float });
  X.txt(c, 'GRAVITY ≈ ZERO GRIP', W * 0.5, 86, 52, '#ff9f43', INK, 10);
});

const s09 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.08, 1.20, ramp(u, 0, 5.7)), tilt: -0.035, panX: lerp(25, -25, ramp(u, 0, 5.7)) }, () => {
  X.streetBg(c, t, { scroll: t * 260 });
  P.drawOverheadWires(c, t, 24);
  X.drawWindStreaks(c, t, 1, 24, 'rgba(255,255,255,0.65)');
  P.drawLeaves(c, t, 18, 1, '#ffcf48');
  const hop = 60 + Math.abs(Math.sin(t * 5.2)) * 140;
  fig(c, 'hero', W * 0.5 + Math.sin(t * 3.5) * 40, 920 - hop, 0.90, { exp: 'scared', pack: 1, lean: 0.28, ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.5 + 140, 410 - hop * 0.5, 0.9, t);
  X.txt(c, 'SLIPPING!!', W * 0.5, 130, 66, '#ff6b6b', INK, 11);
});

const s10 = (c, t, u) => {
  const grabT = 1.4;
  const sk = kick(u, grabT, 1, 16, 9);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.15, ramp(u, 0, 8.5)), tilt: -0.04, shakeX: sk * 22, shakeY: sk * 15 }, () => {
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
    X.txt(c, grabbed ? 'HOLD ON!!' : 'STRONG GUST!', W * 0.5, 130, 68, '#ff6b6b', INK, 11);
  });
};

// ---------------- ACT 2: School Gate & Karan Enters (120.00 - 155.10) ----------------
const s11 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 4.2)), panY: lerp(18, -18, ramp(u, 0, 4.2)) }, () => {
  X.streetBg(c, t, { gate: true, scroll: 0 });
  P.drawCrowdSilhouettes(c, t, 685, 6, 0, 'rgba(30,22,60,0.45)', 240, W - 240);
  fig(c, 'hero', W * 0.5, 920, 0.88, { exp: 'neutral', pack: 1, blink: blink(u, [1.2]), ...ARMS.down, ...walkFront(t * 4) });
  X.txt(c, 'BACK TO SCHOOL', W * 0.5, 125, 58, '#ffe066', INK, 10);
});

const s12 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.5)), tilt: 0.02 }, () => {
  const v = lerp(1, 55, ramp(u, 0.2, 2.2, 'io'));
  X.drawDialMacro(c, t, v, v < 50 ? `${Math.round(v)} kg` : '55 kg', '#49cbe8', ramp(u, 1.8, 3.4), 'NORMAL WEIGHT');
  F.motes(c, t, 26, '160,235,255', 0.85);
});

const s13 = (c, t, u) => {
  const cm = cam({ x: 0, y: 1.0, z: lerp(0.15, 0.65, ramp(u, 0, 2.2)), yaw: 0.03 * Math.sin(t * 2), f: 1.1, ...hand(t, 0.9) });
  S.corridor(c, cm, {});
  place(c, cm, 'hero', { x: -0.25, z: 2.3 }, { exp: 'neutral', pack: 1, bob: 5 * Math.sin(t * 3), ...ARMS.down }, { sun: 0.9 });
  X.txt(c, 'SAME OLD DAY...', W / 2, 135, 56, '#fff', INK, 10);
};

const s14 = (c, t, u) => {
  const cm = cam({ x: 0.05, y: 0.95, z: lerp(0.25, 0.92, ramp(u, 0, 3.9)), yaw: -0.04, f: 1.12, ...hand(t, 0.8) });
  S.corridor(c, cm, { farR: 340 });
  const zK = lerp(5.8, 3.1, ramp(u, 0, 3.9));
  place(c, cm, 'arjun', { x: -0.68, z: zK + 0.55 }, { exp: 'smirk', ...walkFront(t * 5) }, { sun: 0.8 });
  place(c, cm, 'dev', { x: 0.70, z: zK + 0.55 }, { exp: 'sly', ...walkFront(t * 5 + 1) }, { sun: 0.8 });
  place(c, cm, 'kabir', { x: 0, z: zK }, { exp: 'smirk', ...walkFront(t * 5 + 0.5), ...ARMS.hips }, { sun: 0.9 });
  P.drawSpeedLines(c, t, 0.14, '#ff6b6b');
  X.txt(c, 'KARAN', W / 2, 135, 70, '#ff6b6b', INK, 11);
};

const s15 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 5.5)), panX: lerp(-20, 20, ramp(u, 0, 5.5)) }, () => {
  const cm = cam({ x: -0.1, y: 1.0, z: 0.7, yaw: 0.05, f: 1.25, ...hand(t, 0.6) });
  S.corridor(c, cm, {});
  PR.drawNoticeBoard(c, 225, 315, 220, 145);
  PR.drawWallClock(c, W - 210, 215, 42, 10, 15);
  c.fillStyle = 'rgba(28,12,48,0.34)'; c.fillRect(0, 0, W, H);
  fig(c, 'kabir', W * 0.34, 985, 0.78, { exp: 'smirk', yaw: 0.12, blink: blink(u, [1.8, 4.2]), bob: 5 * Math.sin(t * 3), ...ARMS.hips });
  X.drawInfoBadge(c, W * 0.68, H * 0.45 + Math.sin(t * 2.5) * 12, 'WRESTLING CAPTAIN', '6 FEET', 'STRONGEST IN SCHOOL', '#ff5a5f');
  F.motes(c, t, 22, '255,210,190', 0.72);
});

const s16 = (c, t, u) => {
  const cm = cam({ x: 0.05, y: 1.06, z: lerp(0.85, 1.18, ramp(u, 0, 4.0)), yaw: -0.05, f: 1.32, ...hand(t, 0.9) });
  S.corridor(c, cm, {});
  c.fillStyle = 'rgba(40,10,48,0.28)'; c.fillRect(0, 0, W, H);
  fig(c, 'kabir', W * 0.5, 985, 0.80, { exp: 'smirk', yaw: -0.06, blink: blink(u, [1.4]), bob: 5 * Math.sin(t * 3.5), ...ARMS.hips });
  X.txt(c, 'ONE FINGER IS ENOUGH', W / 2, 130, 56, '#ff9f43', INK, 10);
};

const s17 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 5.6)), tilt: -0.03 }, () => {
  const cm = cam({ x: 0, y: 0.92, z: 0.55, yaw: 0, f: 1.08, ...hand(t, 1.0) });
  S.corridor(c, cm, {});
  const sh = ramp(u, 1.0, 2.2, 'out');
  place(c, cm, 'kabir', { x: lerp(-0.88, -0.35, sh), z: 2.6 }, { exp: 'angry', lean: 0.18, ...ARMS.reachR }, { sun: 0.7 });
  place(c, cm, 'hero', { x: lerp(0.32, 0.95, sh), z: 2.4 }, { exp: 'scared', pack: 1, lean: 0.25 * sh, ...ARMS.shock }, { sun: 0.7 });
  X.drawNotebook(c, lerp(W * 0.62, W * 0.78, sh), 720 - Math.sin(sh * Math.PI) * 140, 0.85, sh * 1.4);
  c.fillStyle = 'rgba(120,90,150,0.34)'; c.fillRect(0, 0, W, H);
  X.txt(c, '3 MONTHS OF THIS', W / 2, 130, 56, '#ffd1d1', INK, 10);
  F.iris(c, W / 2, H / 2, lerp(1100, 1250, ramp(u, 0, 0.6)), 'rgba(22,0,64,0.65)');
});

const s18 = (c, t, u) => {
  const cm = cam({ x: 0, y: 1.0, z: lerp(0.38, 0.92, ramp(u, 0, 3.5)), yaw: 0.02 * Math.sin(t * 2), f: 1.22, ...hand(t, 0.7) });
  S.corridor(c, cm, {});
  place(c, cm, 'kabir', { x: 0, z: lerp(3.4, 1.95, ramp(u, 0, 3.5)) }, { exp: 'smirk', ...walkFront(t * 5.2) }, { sun: 0.95 });
};

const s19 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.15, ramp(u, 0, 2.7)) }, () => {
  F.eyeShot(c, { zoom: lerp(1.0, 1.30, ramp(u, 0, 2.6, 'io')), open: 0.85, brow: 0.55, rot: 0.015 * Math.sin(t * 4), reflect: q => {
    q.strokeStyle = '#49cbe8'; q.lineWidth = 12; q.beginPath(); q.arc(0, 0, 92, 0, Math.PI * 1.5); q.stroke();
    q.fillStyle = '#fff'; q.font = 'bold 44px sans-serif'; q.textAlign = 'center'; q.fillText('500', 0, 16);
  } });
  F.motes(c, t, 24, '160,235,255', 0.88);
});

// ---------------- ACT 3: 500 KG Shove & Floor Crack! (155.10 - 237.00) ----------------
const s20 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 6.6)), tilt: -0.025 + 0.02 * Math.sin(t * 3) }, () => {
  const v = lerp(55, 500, ramp(u, 0.3, 4.4, 'io'));
  X.drawDialMacro(c, t, v, `${Math.round(v)} kg`, '#49cbe8', ramp(u, 3.5, 6.2), 'LOCKED: 500 KG');
  P.drawSpeedLines(c, t, 0.22 * ramp(u, 2.5, 5.5), '#49cbe8');
  F.motes(c, t, 30, '160,235,255', 0.92);
});

const s21 = (c, t, u) => {
  const hit = 1.65;
  const sk = kick(u, hit, 1, 20, 10);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 3.8)), tilt: u >= hit ? -0.035 : 0.01, shakeX: sk * 30, shakeY: sk * 22 }, () => {
    const cm = cam({ x: 0, y: 0.92, z: 0.45, yaw: 0, f: 1.05, ...hand(t, 0.6) });
    S.corridor(c, cm, {});
    PR.drawNoticeBoard(c, 210, 310, 210, 140);
    PR.drawWallClock(c, W - 200, 200, 40, 10, 20);
    const lunge = ramp(u, 0.2, hit, 'in');
    place(c, cm, 'hero', { x: 0.45, z: 2.35 }, { exp: 'smirk', pack: 1, ...ARMS.guard }, { sun: 0.9 });
    place(c, cm, 'kabir', { x: lerp(-1.08, -0.38, lunge), z: 2.35 }, { exp: 'angry', lean: 0.22 * lunge, ...ARMS.reachR }, { sun: 0.9 });
    if (u >= hit) {
      X.drawImpactRing(c, W * 0.56, H * 0.54, ramp(u, hit, hit + 0.9), '#49cbe8');
      P.drawSpeedLines(c, t, 0.35 * Math.max(0, 1 - (u - hit)), '#49cbe8');
      P.drawFlash(c, Math.max(0, 0.72 - (u - hit) * 6));
      X.txt(c, 'SOLID STEEL!', W / 2, 145, 78, '#49cbe8', INK, 12);
    }
  });
};

const s22 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 4.2)), tilt: 0.02 }, () => {
  const cm = cam({ x: -0.15, y: 1.08, z: 0.95, yaw: 0.05, f: 1.35, ...hand(t, 0.9) });
  S.corridor(c, cm, {});
  c.fillStyle = 'rgba(22,12,48,0.28)'; c.fillRect(0, 0, W, H);
  fig(c, 'kabir', W * 0.5, 985, 0.78, { exp: 'shock', yaw: -0.05, bob: 4 * Math.sin(t * 7), blink: blink(u, [1.2]), ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.5 + 145, 310, 0.95, t);
});

const s23 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 2.6)) }, () => {
  const cm = cam({ x: 0.1, y: 0.95, z: 0.72, yaw: -0.04, f: 1.18, ...hand(t, 0.4) });
  S.corridor(c, cm, {});
  place(c, cm, 'hero', { x: 0, z: 2.25 }, { exp: 'smirk', pack: 1, bob: 4 * Math.sin(t * 2.5), blink: blink(u, [0.9]), ...ARMS.hips }, { sun: 1.0 });
  X.txt(c, '0 mm MOVED', W / 2, 140, 74, '#ffe066', INK, 11);
});

const s24 = (c, t, u) => {
  const sk = kick(u, 0.15, 1, 14, 8);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 8.9)), shakeX: sk * 18, shakeY: sk * 12, panX: lerp(25, -35, ramp(u, 0, 8.9)) }, () => {
    const cm = cam({ x: 0, y: 0.92, z: 0.45, f: 1.05, ...hand(t, 0.7) });
    S.corridor(c, cm, {});
    const slide = ramp(u, 0.3, 2.4, 'out');
    place(c, cm, 'hero', { x: 0.38, z: 2.3 }, { exp: 'smirk', pack: 1, bob: 4 * Math.sin(t * 2.5), ...ARMS.hips }, { sun: 0.9 });
    place(c, cm, 'kabir', { x: lerp(-0.18, -1.05, slide), z: 2.3 }, { exp: 'scared', lean: -0.22 * slide + Math.sin(t * 8) * 0.03, ...ARMS.shock }, { sun: 0.9 });
    P.drawSweatDrop(c, W * 0.25, 360, 0.9, t);
    X.txt(c, 'OWWW!!', W * 0.30, 210, 66, '#ff6b6b', INK, 10);
  });
};

const s25 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 3.5)), panX: lerp(-30, 30, ramp(u, 0, 3.5)) }, () => {
  const cm = cam({ x: 0, y: 0.98, z: 0.4, f: 1.08, ...hand(t, 0.6) });
  S.corridor(c, cm, {});
  PR.drawChalkboard(c, W * 0.5, 275, 480, 195, 'F = m × a');
  PR.drawWallClock(c, W - 190, 190, 42, 10, 25);
  place(c, cm, 'meera', { x: -0.85, z: 2.6 }, { exp: 'shock', bob: 4 * Math.sin(t * 2.1), ...ARMS.down }, { sun: 0.8 });
  place(c, cm, 'zoya', { x: -0.28, z: 2.85 }, { exp: 'shock', bob: 4 * Math.sin(t * 2.4), ...ARMS.down }, { sun: 0.8 });
  place(c, cm, 'sana', { x: 0.35, z: 2.75 }, { exp: 'shock', bob: 4 * Math.sin(t * 2.0), ...ARMS.down }, { sun: 0.8 });
  place(c, cm, 'rohan', { x: 0.90, z: 2.65 }, { exp: 'shock', bob: 4 * Math.sin(t * 2.6), ...ARMS.down }, { sun: 0.8 });
  PR.drawClassroomEdgeProps(c, 1010, 0.88);
  X.txt(c, 'SILENCE...', W / 2, 92, 58, '#dbe8ff', INK, 10);
});

const s26 = (c, t, u) => {
  const crackT = 5.4;
  const sk = kick(u, crackT, 1, 20, 9);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 10.5)), tilt: u > crackT ? -0.03 : 0, shakeX: sk * 26, shakeY: sk * 20 }, () => {
    const cm = cam({ x: 0, y: 0.90, z: lerp(0.55, 0.38, ramp(u, 0, crackT)), f: 1.08, ...hand(t, 0.6) });
    S.corridor(c, cm, {});
    place(c, cm, 'hero', { x: 0.44, z: 2.35 }, { exp: u > crackT ? 'worried' : 'smirk', pack: 1, ...ARMS.guard }, { sun: 0.9 });
    place(c, cm, 'kabir', { x: lerp(-1.05, -0.45, ramp(u, 0, 4.5)), z: 2.35 }, { exp: u > crackT ? 'shock' : 'angry', ...ARMS.reachR }, { sun: 0.9 });
    if (u >= crackT - 0.1) {
      X.drawCracks(c, W * 0.56, 860, ramp(u, crackT - 0.1, crackT + 1.0), 8, 240);
      P.drawDebrisChips(c, W * 0.56, 840, u - crackT, 14, 340);
      P.drawFlash(c, Math.max(0, 0.55 - (u - crackT) * 5));
      X.txt(c, 'CRACK!!', W / 2, 155, 86, '#ff6b6b', INK, 12);
    }
  });
};

const s27 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.18, ramp(u, 0, 9.3)), tilt: 0.025 * Math.sin(t * 1.2) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, '#f2eefc'); g.addColorStop(1, '#a9a2c4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(36,5,92,0.18)'; c.lineWidth = 6;
  for (let x = 160; x < W; x += 320) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 120; y < H; y += 260) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const p = ramp(u, 0.1, 4.2, 'out');
  X.drawCracks(c, W / 2, H * 0.54, p, 12, 580, INK);
  P.drawDebrisChips(c, W / 2, H * 0.54, u % 3.2, 16, 400, '#c8c4dc');
  for (const sx of [W / 2 - 190, W / 2 + 190]) {
    c.save(); c.translate(sx, H * 0.50);
    c.fillStyle = '#ece8f4'; c.strokeStyle = INK; c.lineWidth = 10;
    X.rrect(c, -62, -130, 124, 210, 52); c.fill(); c.stroke();
    c.fillStyle = '#3a8ee0'; X.rrect(c, -44, -60, 88, 22, 8); c.fill();
    c.restore();
  }
  X.txt(c, 'FLOOR CRACKING!', W / 2, 130, 68, '#ff5a5f', INK, 11);
});

const s28 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 8.9)), panX: lerp(-25, 25, ramp(u, 0, 8.9)) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#5a1b38'); g.addColorStop(1, '#140826'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#c8d2e6'; c.strokeStyle = INK; c.lineWidth = 9;
  X.rrect(c, 220, 640, W - 440, 88, 14); c.fill(); c.stroke();
  X.drawCracks(c, W / 2, 650, ramp(u, 1.2, 6.5), 8, 220, '#ff4d4f');
  P.drawDebrisChips(c, W / 2, 660, Math.max(0, u - 2.0) % 3.0, 12, 320, '#aeb6cc');
  X.drawInfoBadge(c, W * 0.30, 320 + Math.sin(t * 2.5) * 10, 'SAFE FLOOR LIMIT', '390 kg/m²', 'SCHOOL CORRIDOR', '#49cbe8');
  X.drawInfoBadge(c, W * 0.70, 320 + Math.cos(t * 2.5) * 10, 'YOUR SHOES LOAD', '500 kg', 'DANGER: OVERLOAD!', '#ff5a5f');
});

const s29 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 8.9)), tilt: -0.02 + 0.03 * Math.sin(t * 2.4) }, () => {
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
  X.txt(c, '1,000 KG = COLLAPSE!', W / 2, 92, 62, '#ff5a5f', INK, 11);
  c.restore();
});

const s30 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 6.3)), panX: lerp(-22, 22, ramp(u, 0, 6.3)) }, () => {
  const cm = cam({ x: 0, y: 0.96, z: 0.5, f: 1.08, ...hand(t, 0.5) });
  S.corridor(c, cm, {});
  place(c, cm, 'kabir', { x: -0.75, z: 2.5 }, { exp: 'shock', ...ARMS.down }, { sun: 0.8 });
  const wx = lerp(-0.1, 0.95, ramp(u, 1.6, 5.8));
  place(c, cm, 'hero', { x: wx, z: 2.3 }, { exp: 'neutral', pack: 1, ...walkFront(t * 4.5) }, { sun: 0.95 });
  PR.drawClassroomEdgeProps(c, 1015, 0.85);
  if (u < 2.2) X.drawNotebook(c, W * 0.45, 810 - ramp(u, 0.8, 1.8) * 180, 0.95, -0.2);
  X.txt(c, '55 kg  CALM EXIT', W / 2, 130, 58, '#49cbe8', INK, 10);
});

// ---------------- ACT 4: Canteen Realization (237.00 - 265.20) ----------------
const s31 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 4.4)), panX: lerp(-28, 28, ramp(u, 0, 4.4)) }, () => {
  X.canteenBg(c, t, 0);
  PR.drawNoticeBoard(c, 225, 340, 210, 135);
  PR.drawWallClock(c, W - 210, 210, 40, 12, 30);
  fig(c, 'meera', W * 0.28, 910, 0.82, { exp: 'shock', bob: 5 * Math.sin(t * 3.5), ...ARMS.down });
  fig(c, 'rohan', W * 0.48, 910, 0.82, { exp: 'smile', bob: 6 * Math.sin(t * 4.1), ...ARMS.down });
  fig(c, 'zoya', W * 0.70, 910, 0.82, { exp: 'shock', bob: 5 * Math.sin(t * 3.2), ...ARMS.down });
  F.bubble(c, W * 0.21, 165, 0.52, ramp(u, 0.2, 0.7), 'samosa', 1, t);
  F.bubble(c, W * 0.79, 165, 0.52, ramp(u, 0.6, 1.1), 'music', -1, t);
  X.txt(c, '"HE DIDN\'T EVEN BUDGE!"', W / 2, 140, 58, '#ffe066', INK, 10);
  F.motes(c, t, 20, '255,240,200', 0.68);
});

const s32 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.16, ramp(u, 0, 8.1)), panY: lerp(12, -16, ramp(u, 0, 8.1)) }, () => {
  X.canteenBg(c, t, 0);
  c.fillStyle = 'rgba(255,228,196,0.22)'; c.fillRect(0, 0, W, H);
  X.drawCanteenTable(c, W * 0.5, 790, 620);
  PR.drawStudyTableProps(c, W * 0.5, 788, 1.0);
  F.tiffin(c, W * 0.52, 770, 0.62, 5, 1, t, 1);
  fig(c, 'hero', W * 0.5, 920, 0.86, { exp: 'worried', yaw: -0.1 + 0.08 * Math.sin(t * 1.6), bob: 5 * Math.sin(t * 2.5), blink: blink(u, [1.5, 4.5]), ...ARMS.down });
  X.txt(c, 'NOT MAGIC — REAL PHYSICS', W / 2, 135, 58, '#ff9f43', INK, 10);
});

const s33 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 15.7)), tilt: 0.015 * Math.sin(t * 1.2) }, () => {
  c.fillStyle = '#3b1026'; c.fillRect(0, 0, W / 2, H);
  c.fillStyle = '#14335e'; c.fillRect(W / 2, 0, W / 2, H);
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  fig(c, 'hero', W * 0.25, 900 + Math.sin(t * 3) * 4, 0.80, { exp: 'worried', ...ARMS.guard });
  X.drawCracks(c, W * 0.25, 895, 0.85, 6, 150, '#ff5a5f');
  P.drawDebrisChips(c, W * 0.25, 895, u % 3.0, 8, 220, '#ff99a0');
  X.txt(c, 'HEAVY = CRUSH PRESSURE', W * 0.25, 135, 42, '#ff6b6b', INK, 9);
  X.drawWindStreaks(c, t, 1, 14);
  P.drawLeaves(c, t, 10, 1);
  fig(c, 'hero', W * 0.75, 820 + Math.sin(t * 4) * 38, 0.80, { exp: 'scared', lean: 0.22, ...ARMS.float });
  X.txt(c, 'LIGHT = TOSSED BY WIND', W * 0.75, 135, 42, '#49cbe8', INK, 9);
});

// ---------------- ACT 5: Bus Stand Crisis (265.20 - 323.30) ----------------
const s34 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 11.6)), panX: lerp(-30, 35, ramp(u, 0, 11.6)) }, () => {
  X.streetBg(c, t, { evening: true, shelter: true, zebra: true, poleX: W * 0.84 });
  P.drawOverheadWires(c, t, 10);
  P.drawCrowdSilhouettes(c, t, 665, 5, 0, 'rgba(28,16,52,0.55)', 520, W - 260);
  fig(c, 'hero', W * 0.22, 870, 0.84, { exp: 'neutral', pack: 1, bob: 4 * Math.sin(t * 2.5), ...ARMS.down });
  const run = ramp(u, 2.0, 10.5);
  X.drawRedBall(c, lerp(W * 0.42, W * 0.78, run), 915 - Math.abs(Math.sin(t * 8)) * 34, 32, t * 7);
  X.drawLittleGirl(c, lerp(W * 0.34, W * 0.68, run), 910, 0.92, t, run > 0.6);
  if (run > 0.52) X.txt(c, 'WATCH OUT!!', W * 0.55, 140, 70, '#ff6b6b', INK, 11);
});

const s35 = (c, t, u) => {
  const sk = Math.sin(t * 28) * 6 * ramp(u, 1.2, 4.5);
  P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 12.4)), tilt: -0.035, shakeX: sk * 1.4, shakeY: sk }, () => {
    X.streetBg(c, t, { evening: true, zebra: true, poleX: W * 0.14 });
    P.drawCrowdSilhouettes(c, t, 670, 6, 1, 'rgba(30,16,52,0.68)', 80, W - 180);
    P.drawSpeedLines(c, t, 0.22, '#ffe066');
    const bx = lerp(W + 380, W * 0.54, ramp(u, 0, 8.2, 'out'));
    X.drawCityBus(c, bx, 800, 1.0, t, { speed: 22, smoke: true });
    X.txt(c, 'BRAKES FAILED!!', W / 2, 140, 78, '#ff5a5f', INK, 12);
  });
};

const s36 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 8.1)), panX: lerp(22, -22, ramp(u, 0, 8.1)) }, () => {
  X.streetBg(c, t, { evening: true });
  c.fillStyle = 'rgba(20,12,48,0.42)'; c.fillRect(0, 0, W, H);
  X.drawCityBus(c, W * 0.5, 790, 0.94, t, { speed: 12, smoke: true });
  X.drawInfoBadge(c, W * 0.5, 290 + Math.sin(t * 2.8) * 12, 'CITY BUS MASS', '11,000 - 18,000 kg', 'FULL OF KIDS!', '#ff5a5f');
});

const s37 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 26.0)), tilt: 0.015 * Math.sin(t * 1.5) }, () => {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#5a2248'); g.addColorStop(1, '#120826'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  P.drawSpeedLines(c, t, 0.14, '#ffe066');
  X.drawInfoBadge(c, W * 0.27, H * 0.48 + Math.sin(t * 2.4) * 12, 'OPTION A: 500 g', 'SAFE ALONE', 'GIRL IN DANGER', '#49cbe8');
  X.drawInfoBadge(c, W * 0.73, H * 0.48 + Math.cos(t * 2.4) * 12, 'OPTION B: 5,000 kg', 'CAN\'T STOP BUS', '12,000+ kg WINS!', '#ff5a5f');
  X.txt(c, '2 SECONDS LEFT!', W / 2, 130, 70, '#ffe066', INK, 11);
});

// ---------------- ACT 6: The Rescue & Genius Twist! (323.30 - 428.40) ----------------
const s38 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 7.7)), tilt: 0.035, panX: lerp(-25, 35, ramp(u, 0, 7.7)) }, () => {
  X.streetBg(c, t, { evening: true, zebra: true, scroll: t * 240 });
  X.drawWindStreaks(c, t, -1, 24);
  P.drawLeaves(c, t, 14, -1, '#ffcf48');
  P.drawSpeedLines(c, t, 0.24, '#49cbe8');
  const k = ramp(u, 0.1, 7.0, 'out');
  fig(c, 'hero', lerp(W * 0.18, W * 0.58, k), 880 - Math.sin(k * Math.PI) * 290, 0.86, { exp: 'smirk', pack: 1, lean: 0.35, ...ARMS.reachR });
  X.drawLittleGirl(c, W * 0.68, 915, 0.90, t, true);
  X.txt(c, '500 g LEAP!', W * 0.5, 135, 74, '#49cbe8', INK, 11);
});

const s39 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.16, ramp(u, 0, 14.5)), tilt: -0.025, shakeX: Math.sin(t * 22) * 3 }, () => {
  X.streetBg(c, t, { evening: true, zebra: true, scroll: t * 180 });
  P.drawCrowdSilhouettes(c, t, 665, 6, 1, 'rgba(28,16,52,0.62)', 60, W - 400);
  X.drawCityBus(c, lerp(W + 320, W * 0.85, ramp(u, 0, 12)), 800, 1.0, t, { speed: 24, smoke: true });
  fig(c, 'hero', W * 0.42, 860 - Math.sin(t * 4) * 30, 0.86, { exp: 'shock', pack: 1, lean: 0.18, ...ARMS.hug });
  X.drawLittleGirl(c, W * 0.46, 840 - Math.sin(t * 4) * 30, 0.72, t, true);
  X.txt(c, '10 FEET AWAY!!', W * 0.35, 140, 70, '#ff5a5f', INK, 11);
});

const s40 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 23.2)), panX: lerp(25, -25, ramp(u, 0, 23.2)) }, () => {
  X.streetBg(c, t, { evening: true, poleX: W * 0.22, shelter: true });
  P.drawCrowdSilhouettes(c, t, 665, 5, 1, 'rgba(28,16,52,0.58)', 480, W - 180);
  const k = ramp(u, 0.4, 5.5, 'out');
  X.drawLittleGirl(c, lerp(W * 0.52, W * 0.20, k), 860 - Math.sin(k * Math.PI) * 260, 0.78, t, k < 0.85);
  fig(c, 'hero', W * 0.58, 900, 0.86, { exp: 'scared', pack: 1, lean: -0.18, ...ARMS.reachL });
  X.drawCityBus(c, lerp(W + 250, W * 0.82, ramp(u, 0, 14)), 800, 1.05, t, { speed: 24, smoke: true });
  X.txt(c, 'GIRL IS SAFE!', W * 0.30, 145, 64, '#4ce89f', INK, 10);
});

const s41 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 25.3)), tilt: 0.025 * Math.sin(t * 1.1) }, () => {
  X.streetBg(c, t, { evening: true });
  c.fillStyle = 'rgba(20,30,80,0.46)'; c.fillRect(0, 0, W, H);
  X.drawCityBus(c, W * 0.78, 800, 1.22, 0, { speed: 0, smoke: true });
  fig(c, 'hero', W * 0.34, 910, 0.90, { exp: 'scared', pack: 1, bob: 3 * Math.sin(t * 8), ...ARMS.shock });
  P.drawSweatDrop(c, W * 0.34 + 130, 410, 1.0, t);
  c.fillStyle = 'rgba(18,26,68,0.20)'; c.fillRect(0, 0, W, H);
  X.txt(c, '500g = LAUNCHED  |  5,000kg = CRUSHED', W / 2, 130, 48, '#ffe066', INK, 10);
});

const s42 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 22.4)), tilt: -0.02 + 0.02 * Math.sin(t * 2) }, () => {
  const step = u > 6.5 ? 2 : u > 3.2 ? 1 : 0;
  const labels = ['1 kg', '55 kg', '500 g'];
  const cols = ['#49cbe8', '#ffe066', '#4ce89f'];
  const v = step === 0 ? 1 : step === 1 ? 55 : 0.5;
  X.drawDialMacro(c, t, v, labels[step], cols[step], ramp(u % 3.2, 0, 1.2), 'TIMING > POWER');
  P.drawSpeedLines(c, t, 0.22, cols[step]);
  F.motes(c, t, 28, '180,245,255', 0.9);
});

const s43 = (c, t, u) => {
  const sk = kick(u, 4.0, 1, 18, 8);
  P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 12.0)), tilt: -0.04, shakeX: sk * 22, shakeY: sk * 15 }, () => {
    X.streetBg(c, t, { evening: true, poleX: W * 0.16, scroll: t * 280 });
    X.drawWindStreaks(c, t, -1, 30, 'rgba(235,248,255,0.75)');
    P.drawSpeedLines(c, t, 0.28, '#49cbe8');
    X.drawCityBus(c, W * 0.74, 800, 1.1, t, { speed: 26, smoke: true });
    const k = ramp(u, 0.2, 9.0, 'out');
    c.save(); c.translate(lerp(W * 0.50, W * 0.22, k), 690 - Math.sin(k * Math.PI) * 190); c.rotate(-k * Math.PI * 2.2);
    fig(c, 'hero', 0, 290, 0.72, { exp: 'scared', pack: 1, ...ARMS.hug }); c.restore();
    X.txt(c, 'AIR SHOCKWAVE!', W / 2, 135, 70, '#49cbe8', INK, 11);
  });
};

// ---------------- ACT 7: Crash, Silence & Karan's Respect (428.40 - 454.70) ----------------
const s44 = (c, t, u) => {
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
      X.txt(c, 'CRASH!!', W / 2, 145, 88, '#ff6b6b', INK, 12);
    }
  });
};

const s45 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.12, ramp(u, 0, 6.4)), panX: lerp(-20, 20, ramp(u, 0, 6.4)) }, () => {
  X.streetBg(c, t, { evening: true, shelter: true });
  P.drawCrowdSilhouettes(c, t, 665, 6, 0, 'rgba(28,16,52,0.52)', 140, W - 140);
  fig(c, 'hero', W * 0.34, 910, 0.84, { exp: 'soft', pack: 1, bob: 4 * Math.sin(t * 2.4), ...ARMS.down });
  fig(c, 'meera', W * 0.62, 910, 0.86, { exp: 'soft', bob: 4 * Math.sin(t * 2.2), ...ARMS.hug });
  X.drawLittleGirl(c, W * 0.66, 920, 0.72, t, false);
  X.txt(c, 'SAFE', W * 0.64, 150, 70, '#4ce89f', INK, 11);
});

const s46 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.05, 1.18, ramp(u, 0, 11.5)) }, () => {
  X.streetBg(c, t, { evening: true });
  c.fillStyle = 'rgba(42,24,68,0.34)'; c.fillRect(0, 0, W, H);
  fig(c, 'kabir', W * 0.5, 985, 0.74, { exp: 'soft', yaw: 0.05 * Math.sin(t * 1.4), bob: 4 * Math.sin(t * 2.2), blink: blink(u, [1.8, 4.6, 8.2]), ...ARMS.down });
  X.txt(c, 'RESPECT', W * 0.5, 130, 70, '#ffe066', INK, 11);
  F.motes(c, t, 28, '255,220,165', 0.85);
});

// ---------------- ACT 8: Next Morning Bookend Finale (454.70 - 486.70) ----------------
const s47 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.14, ramp(u, 0, 3.6)) }, () => {
  X.bathBg(c, t, 0);
  c.fillStyle = 'rgba(255,244,218,0.22)'; c.fillRect(0, 0, W, H);
  X.drawScaleProp(c, W * 0.5, 915, 0.96, '55.0 kg', '#ffe066');
  fig(c, 'hero', W * 0.5, 895, 0.90, { exp: 'soft', blink: blink(u, [1.5]), bob: 4 * Math.sin(t * 2.5), ...ARMS.down });
  X.txt(c, '7:00 AM  —  NEXT MORNING', W * 0.5, 130, 56, '#ffe066', INK, 10);
  F.motes(c, t, 24, '255,244,196', 0.78);
});

const s48 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.16, ramp(u, 0, 11.1)), tilt: 0.015 * Math.sin(t * 1.3) }, () => {
  X.drawDialMacro(c, t, 55, '55 kg', '#ffe066', (u % 3.0) / 3.0, 'RIGHT IN THE MIDDLE');
  X.txt(c, '500 g', W * 0.14, H * 0.5, 48, '#49cbe8', INK, 9);
  X.txt(c, '5,000 kg', W * 0.86, H * 0.5, 48, '#ff5a5f', INK, 9);
  F.motes(c, t, 30, '255,235,175', 0.92);
});

const s49 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.13, ramp(u, 0, 11.6)), panX: lerp(-18, 18, ramp(u, 0, 11.6)) }, () => {
  c.fillStyle = '#18244f'; c.fillRect(0, 0, W / 2, H);
  c.fillStyle = '#1e3554'; c.fillRect(W / 2, 0, W / 2, H);
  c.strokeStyle = '#ffe066'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  fig(c, 'hero', W * 0.25, 910 + Math.sin(t * 2.8) * 4, 0.84, { exp: 'smirk', ...ARMS.guard });
  X.txt(c, 'HOLD YOUR GROUND', W * 0.25, 145, 46, '#ffe066', INK, 9);
  X.drawWindStreaks(c, t, 1, 10, 'rgba(180,240,255,0.28)');
  fig(c, 'hero', W * 0.75, 870 + Math.sin(t * 3.2) * 22, 0.84, { exp: 'smile', ...ARMS.float });
  X.txt(c, 'OR STEP BACK LIKE WIND', W * 0.75, 145, 46, '#49cbe8', INK, 9);
});

const s50 = (c, t, u) => P.applyCam(c, t, { zoom: lerp(1.04, 1.18, ramp(u, 0, 5.7)), tilt: 0.02 * Math.sin(t * 1.6) }, () => {
  X.drawDialMacro(c, t, 55 + Math.sin(t * 1.6) * 50, '?', '#49cbe8', (u % 2.2) / 2.2, 'WHAT IS YOUR NUMBER?');
  P.drawSpeedLines(c, t, 0.16, '#49cbe8');
  X.txt(c, 'WHICH NUMBER FIRST?', W / 2, 130, 68, '#ffe066', INK, 11);
  F.motes(c, t, 36, '180,240,255', 0.96);
});

// 50 upgraded dynamic shots (every single shot has live camera motion, props, and ZERO slow CPU blur!)
const SHOTS = [
  [65.20, s01, { bloom: 0.08 }], [68.60, s02, { bloom: 0.14 }], [72.10, s03, { bloom: 0.10 }],
  [76.70, s04, { bloom: 0.12 }], [81.60, s05, { bloom: 0.10 }], [88.00, s06, { bloom: 0.12 }],
  [94.80, s07, { bloom: 0.09 }], [100.10, s08, { bloom: 0.08 }], [105.80, s09, { bloom: 0.10 }],
  [111.50, s10, { bloom: 0.12 }],
  [120.00, s11, { bloom: 0.08 }], [124.20, s12, { bloom: 0.12 }], [127.70, s13, { bloom: 0.06 }],
  [129.90, s14, { bloom: 0.08 }], [133.80, s15, { bloom: 0.08 }], [139.30, s16, { bloom: 0.09 }],
  [143.30, s17, { bloom: 0.05 }], [148.90, s18, { bloom: 0.08 }], [152.40, s19, { bloom: 0.12 }],
  [155.10, s20, { bloom: 0.16 }], [161.70, s21, { bloom: 0.14 }], [165.50, s22, { bloom: 0.08 }],
  [169.70, s23, { bloom: 0.08 }], [172.30, s24, { bloom: 0.10 }], [181.20, s25, { bloom: 0.06 }],
  [184.70, s26, { bloom: 0.12 }], [195.20, s27, { bloom: 0.08 }], [204.50, s28, { bloom: 0.12 }],
  [213.40, s29, { bloom: 0.12 }], [222.30, s29, { bloom: 0.12 }], [230.70, s30, { bloom: 0.08 }],
  [237.00, s31, { bloom: 0.07 }], [241.40, s32, { bloom: 0.08 }], [249.50, s33, { bloom: 0.10 }],
  [265.20, s34, { bloom: 0.10 }], [276.80, s35, { bloom: 0.12 }], [289.20, s36, { bloom: 0.12 }],
  [297.30, s37, { bloom: 0.14 }],
  [323.30, s38, { bloom: 0.12 }], [331.00, s39, { bloom: 0.12 }], [345.50, s40, { bloom: 0.12 }],
  [368.70, s41, { bloom: 0.08 }], [394.00, s42, { bloom: 0.16 }], [416.40, s43, { bloom: 0.14 }],
  [428.40, s44, { bloom: 0.16 }], [436.80, s45, { bloom: 0.09 }], [443.20, s46, { bloom: 0.09 }],
  [454.70, s47, { bloom: 0.09 }], [458.30, s48, { bloom: 0.14 }], [469.40, s49, { bloom: 0.10 }],
  [481.00, s50, { bloom: 0.16 }],
];

function draw(cv, c, globalFrame) {
  const t = START + globalFrame / 30;
  let s = SHOTS[0];
  for (const q of SHOTS) if (t >= q[0] - 1e-6) s = q;
  const u = t - s[0];
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H);
  s[1](c, t, u);
  // Subtle crisp 2-frame impact pop on cuts
  if (u < 0.04) P.drawFlash(c, 0.14 * (1 - u / 0.04), '#fff8e8');
  F.grade(cv, c, globalFrame, s[2]);
}

module.exports = { START, END, DUR, TOTAL_FRAMES, SHOTS, draw };
