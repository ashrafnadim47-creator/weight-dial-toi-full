// story_full.js - Complete TOI-style visual continuation: 65.20s -> 486.70s (421.50s = 12,645 frames @ 30fps)
// Covers Lines 11–88 of Faraz Sir's untouched Hindi ElevenLabs voiceover across 8 distinct Acts!
const { W, H, INK, Camera, clamp, lerp, ease, ramp, kick, noise, rgba } = require('./engine/core');
const C = require('./engine/character'), S = require('./engine/sets'), F = require('./engine/fx');
const X = require('./sets_ext');
const { place, blink, walkFront, walkSide } = C;

const START = 65.20;
const END = 486.70;
const DUR = +(END - START).toFixed(2); // 421.50s = 12,645 frames @ 30fps
const TOTAL_FRAMES = Math.round(DUR * 30);

const hand = (t, k = 1) => ({ sx: noise(t * 0.9, 1) * 5 * k, sy: noise(t * 0.8, 2) * 4 * k, roll: noise(t * 0.5, 3) * 0.004 * k });
const cam = o => new Camera(o);
const fig = (c, who, x, y, s, pose) => { c.save(); c.translate(x, y); c.scale(s, s); C.figure(c, C.CAST[who] || who, pose, s); c.restore(); };

// Safe natural arm presets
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

// ---------------- ACT 1: Morning Float & Real Physics (65.20 - 120.13) ----------------
function a1_mood(c, t, u) {
  X.streetBg(c, t, { scroll: t * 35 });
  fig(c, 'hero', W * 0.45, 920, 0.90, { exp: 'smirk', pack: 1, yaw: 0.1 * Math.sin(t * 2), blink: blink(u, [0.9]), bob: 8 * Math.sin(t * 4), ...ARMS.hips });
  X.txt(c, 'JUST A LITTLE FUN...', W * 0.5, 130, 56, '#ffe066', INK, 10);
  F.motes(c, t, 22, '255,245,205', 0.7);
}
function a1_dial1kg(c, t, u) {
  const v = lerp(55, 1, ramp(u, 0.1, 1.3, 'io'));
  X.drawDialMacro(c, t, v, v <= 1.2 ? '1 kg' : `${Math.round(v)} kg`, '#49cbe8', ramp(u, 1.0, 2.5), 'MORNING WALK');
  F.motes(c, t, 26, '160,235,255', 0.85);
}
function a1_windHoodie(c, t, u) {
  X.streetBg(c, t, { scroll: t * 110 });
  X.drawWindStreaks(c, t, 1, 18);
  const fy = 50 + Math.sin(t * 3.8) * 38 + ramp(u, 0, 8) * 85;
  fig(c, 'hero', W * 0.48 + Math.sin(t * 2.2) * 35, 920 - fy, 0.88, { exp: 'smile', pack: 1, lean: 0.16 + 0.06 * Math.sin(t * 4), blink: blink(u, [1.5, 4.8]), ...ARMS.float });
  X.txt(c, '1 KG', W * 0.22, 190, 68, '#49cbe8', INK, 11);
  F.motes(c, t, 28, '220,248,255', 0.85);
}
function a1_physVol(c, t, u) {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#2a459e'); g.addColorStop(1, '#0e0a34'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Subtle blueprint grid
  c.strokeStyle = 'rgba(120,210,255,0.12)'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 80) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 80) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  fig(c, 'hero', W * 0.34, 920, 0.90, { exp: 'neutral', yaw: 0.15, blink: blink(u, [1.8]), ...ARMS.down });
  // Glowing outline ring around body
  c.strokeStyle = '#49cbe8'; c.lineWidth = 7; c.setLineDash([16, 10]);
  c.beginPath(); c.ellipse(W * 0.34, 570, 175, 315, 0, 0, 7); c.stroke(); c.setLineDash([]);
  X.drawInfoBadge(c, W * 0.68, H * 0.48, 'BODY VOLUME', '70 - 80 L', 'REAL HUMAN PHYSICS', '#49cbe8');
  F.motes(c, t, 24, '160,235,255', 0.85);
}
function a1_physAir(c, t, u) {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#224a78'); g.addColorStop(1, '#0b1030'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  X.drawWindStreaks(c, t, 1, 14, 'rgba(180,235,255,0.28)');
  // Floating cube of air
  const s = 1.0 + 0.04 * Math.sin(t * 3);
  c.save(); c.translate(W * 0.34, H * 0.50); c.scale(s, s);
  c.fillStyle = 'rgba(73,203,232,0.20)'; c.strokeStyle = '#49cbe8'; c.lineWidth = 8;
  X.rrect(c, -150, -150, 300, 300, 18); c.fill(); c.stroke();
  X.txt(c, '1 m³ AIR', 0, 0, 48, '#fff', INK, 8);
  c.restore();
  X.drawInfoBadge(c, W * 0.68, H * 0.48, 'AIR DENSITY', '1.225', 'kg / m³ AT SEA LEVEL', '#5fe0f5');
  F.motes(c, t, 36, '180,245,255', 0.9);
}
function a1_buoyancy(c, t, u) {
  X.streetBg(c, t, { scroll: t * 22, blur: 4.5 });
  fig(c, 'hero', W * 0.36, 900 - Math.sin(t * 3) * 20, 0.88, { exp: 'shock', pack: 1, ...ARMS.float });
  // Small cyan upward buoyancy arrow
  c.save(); c.strokeStyle = '#49cbe8'; c.fillStyle = '#49cbe8'; c.lineWidth = 14;
  c.beginPath(); c.moveTo(W * 0.36 - 210, 620); c.lineTo(W * 0.36 - 210, 410); c.stroke();
  c.beginPath(); c.moveTo(W * 0.36 - 210, 375); c.lineTo(W * 0.36 - 245, 435); c.lineTo(W * 0.36 - 175, 435); c.closePath(); c.fill();
  X.txt(c, '92 g UP', W * 0.36 - 210, 330, 36, '#49cbe8', INK, 8);
  c.restore();
  X.drawInfoBadge(c, W * 0.68, H * 0.46, 'UPWARD PUSH', '92 grams', 'NOT ENOUGH TO FLY!', '#ffe066');
}
function a1_noFlySteps(c, t, u) {
  X.streetBg(c, t, { scroll: t * 185 });
  X.drawWindStreaks(c, t, 1, 16);
  const hop = Math.abs(Math.sin(t * 3.8)) * 125;
  fig(c, 'hero', W * 0.42 + Math.sin(t * 1.9) * 55, 920 - hop, 0.88, { exp: 'worried', pack: 1, lean: 0.14 + 0.06 * Math.sin(t * 5), ...ARMS.float });
  X.txt(c, 'GRAVITY ≈ ZERO GRIP', W * 0.5, 130, 56, '#ff9f43', INK, 10);
}
function a1_poleGrab(c, t, u) {
  const sk = kick(u, 1.4, 1, 12, 8);
  c.save(); c.translate(sk * 18, sk * 12);
  X.streetBg(c, t, { scroll: t * 240 * (1 - ramp(u, 1.0, 2.5)), poleX: W * 0.52 });
  X.drawWindStreaks(c, t, 1, 24, 'rgba(255,255,255,0.68)');
  const grabbed = u > 1.25;
  const hx = grabbed ? W * 0.42 : lerp(W * 0.16, W * 0.42, ramp(u, 0, 1.25, 'out'));
  fig(c, 'hero', hx, grabbed ? 810 + Math.sin(t * 9) * 10 : 770, 0.88, { exp: 'scared', pack: 1, lean: grabbed ? -0.35 : 0.25, ...ARMS.reachR });
  if (grabbed) X.drawImpactRing(c, W * 0.52, 520, ramp(u, 1.25, 2.2), '#49cbe8');
  X.txt(c, grabbed ? 'HOLD ON!!' : 'STRONG GUST!', W * 0.5, 130, 66, '#ff6b6b', INK, 11);
  c.restore();
}

// ---------------- ACT 2: School Gate & Karan Enters (120.13 - 155.26) ----------------
function a2_gateReset(c, t, u) {
  X.streetBg(c, t, { gate: true, scroll: 0 });
  const v = lerp(1, 55, ramp(u, 2.0, 3.6, 'io'));
  fig(c, 'hero', W * 0.5, 920, 0.88, { exp: 'neutral', pack: 1, blink: blink(u, [1.2, 4.1]), ...ARMS.down, ...walkFront(t * 3.5 * (1 - ramp(u, 1.5, 2.5))) });
  X.txt(c, v < 50 ? `${Math.round(v)} kg` : '55 kg  NORMAL', W * 0.5, 125, 58, '#49cbe8', INK, 10);
}
function a2_usualScene(c, t, u) {
  const cm = cam({ x: 0, y: 1.0, z: lerp(0.2, 0.6, ramp(u, 0, 2)), yaw: 0, f: 1.1, ...hand(t, 0.8) });
  S.corridor(c, cm, {});
  place(c, cm, 'hero', { x: -0.25, z: 2.3 }, { exp: 'neutral', pack: 1, ...ARMS.down }, { sun: 0.9 });
  X.txt(c, 'SAME OLD DAY...', W / 2, 135, 56, '#fff', INK, 10);
}
function a2_karanEnters(c, t, u) {
  const cm = cam({ x: 0.05, y: 0.95, z: lerp(0.3, 0.9, ramp(u, 0, 3.5)), yaw: -0.04, f: 1.12, ...hand(t, 0.7) });
  S.corridor(c, cm, { farR: 340 });
  const zK = lerp(5.8, 3.2, ramp(u, 0, 3.5));
  place(c, cm, 'arjun', { x: -0.65, z: zK + 0.55 }, { exp: 'smirk', ...walkFront(t * 5) }, { sun: 0.8 });
  place(c, cm, 'dev', { x: 0.68, z: zK + 0.55 }, { exp: 'sly', ...walkFront(t * 5 + 1) }, { sun: 0.8 });
  place(c, cm, 'kabir', { x: 0, z: zK }, { exp: 'smirk', ...walkFront(t * 5 + 0.5), ...ARMS.hips }, { sun: 0.9 });
  X.txt(c, 'KARAN', W / 2, 135, 68, '#ff6b6b', INK, 11);
}
function a2_karanStats(c, t, u) {
  const cm = cam({ x: -0.1, y: 1.0, z: 0.7, yaw: 0.05, f: 1.25, ...hand(t, 0.6) });
  S.corridor(c, cm, { blur: 6.0 });
  fig(c, 'kabir', W * 0.34, 960, 0.92, { exp: 'smirk', yaw: 0.12, blink: blink(u, [1.8, 5.2]), ...ARMS.hips });
  X.drawInfoBadge(c, W * 0.68, H * 0.45, 'WRESTLING CAPTAIN', '6 FEET', 'STRONGEST IN SCHOOL', '#ff5a5f');
  F.motes(c, t, 20, '255,210,190', 0.7);
}
function a2_flashback(c, t, u) {
  const cm = cam({ x: 0, y: 0.92, z: 0.55, yaw: 0, f: 1.08, ...hand(t, 1.0) });
  S.corridor(c, cm, {});
  const sh = ramp(u, 1.0, 2.2, 'out');
  place(c, cm, 'kabir', { x: lerp(-0.85, -0.35, sh), z: 2.6 }, { exp: 'angry', lean: 0.18, ...ARMS.reachR }, { sun: 0.7 });
  place(c, cm, 'hero', { x: lerp(0.32, 0.95, sh), z: 2.4 }, { exp: 'scared', pack: 1, lean: 0.25 * sh, ...ARMS.shock }, { sun: 0.7 });
  // Flashback desaturated tint
  c.fillStyle = 'rgba(120,90,150,0.34)'; c.fillRect(0, 0, W, H);
  X.txt(c, '3 MONTHS OF THIS', W / 2, 130, 56, '#ffd1d1', INK, 10);
}
function a2_karanWalksUp(c, t, u) {
  const cm = cam({ x: 0, y: 1.0, z: lerp(0.4, 0.85, ramp(u, 0, 3.1)), yaw: 0, f: 1.2, ...hand(t, 0.6) });
  S.corridor(c, cm, { blur: 2.5 });
  place(c, cm, 'kabir', { x: 0, z: lerp(3.4, 2.0, ramp(u, 0, 3.1)) }, { exp: 'smirk', ...walkFront(t * 5.2) }, { sun: 0.95 });
}
function a2_heroNoFlinch(c, t, u) {
  F.eyeShot(c, { zoom: lerp(1.0, 1.28, ramp(u, 0, 2.2, 'io')), open: 0.85, brow: 0.55, rot: 0, reflect: q => {
    q.strokeStyle = '#49cbe8'; q.lineWidth = 12; q.beginPath(); q.arc(0, 0, 92, 0, Math.PI * 1.5); q.stroke();
    q.fillStyle = '#fff'; q.font = 'bold 44px sans-serif'; q.textAlign = 'center'; q.fillText('500', 0, 16);
  } });
  F.motes(c, t, 22, '160,235,255', 0.85);
}

// ---------------- ACT 3: 500 KG Shove & Floor Crack! (155.26 - 237.17) ----------------
function a3_dial500(c, t, u) {
  const v = lerp(55, 500, ramp(u, 0.4, 4.2, 'io'));
  X.drawDialMacro(c, t, v, `${Math.round(v)} kg`, '#49cbe8', ramp(u, 3.4, 5.8), 'LOCKED: 500 KG');
  F.motes(c, t, 28, '160,235,255', 0.9);
}
function a3_karanShove(c, t, u) {
  const hit = 1.65;
  const sk = kick(u, hit, 1, 18, 10);
  const cm = cam({ x: 0, y: 0.92, z: 0.45, yaw: 0, f: 1.05, ...hand(t, 0.6), sx: sk * 28, sy: sk * 22 });
  S.corridor(c, cm, {});
  const lunge = ramp(u, 0.2, hit, 'in');
  place(c, cm, 'hero', { x: 0.45, z: 2.35 }, { exp: 'smirk', pack: 1, ...ARMS.guard }, { sun: 0.9 });
  place(c, cm, 'kabir', { x: lerp(-1.05, -0.38, lunge), z: 2.35 }, { exp: 'angry', lean: 0.22 * lunge, ...ARMS.reachR }, { sun: 0.9 });
  if (u >= hit) X.drawImpactRing(c, W * 0.56, H * 0.54, ramp(u, hit, hit + 0.8), '#49cbe8');
  X.txt(c, u >= hit ? 'SOLID STEEL!' : '', W / 2, 145, 76, '#49cbe8', INK, 12);
}
function a3_smileGone(c, t, u) {
  const cm = cam({ x: -0.15, y: 1.08, z: lerp(0.95, 1.15, ramp(u, 0, 3.5)), yaw: 0.05, f: 1.38, ...hand(t, 0.9) });
  S.corridor(c, cm, { blur: 6.5 });
  fig(c, 'kabir', W * 0.5, 980, 0.98, { exp: 'shock', yaw: -0.05, blink: blink(u, [1.2]), ...ARMS.shock });
}
function a3_zeroMm(c, t, u) {
  const cm = cam({ x: 0.1, y: 0.95, z: 0.72, yaw: -0.04, f: 1.18, ...hand(t, 0.3) });
  S.corridor(c, cm, { blur: 3.0 });
  place(c, cm, 'hero', { x: 0, z: 2.25 }, { exp: 'smirk', pack: 1, blink: blink(u, [0.9]), ...ARMS.hips }, { sun: 1.0 });
  X.txt(c, '0 mm MOVED', W / 2, 140, 72, '#ffe066', INK, 11);
}
function a3_karanRecoil(c, t, u) {
  const sk = kick(u, 0.2, 1, 12, 8);
  const cm = cam({ x: 0, y: 0.92, z: 0.45, f: 1.05, ...hand(t, 0.7), sx: sk * 16, sy: sk * 10 });
  S.corridor(c, cm, {});
  const slide = ramp(u, 0.3, 2.2, 'out');
  place(c, cm, 'hero', { x: 0.38, z: 2.3 }, { exp: 'smirk', pack: 1, ...ARMS.hips }, { sun: 0.9 });
  place(c, cm, 'kabir', { x: lerp(-0.18, -1.05, slide), z: 2.3 }, { exp: 'scared', lean: -0.22 * slide, ...ARMS.shock }, { sun: 0.9 });
  X.txt(c, 'OWWW!!', W * 0.30, 210, 62, '#ff6b6b', INK, 10);
}
function a3_crowdSilence(c, t, u) {
  const cm = cam({ x: 0, y: 0.98, z: 0.4, f: 1.08, ...hand(t, 0.5) });
  S.corridor(c, cm, {});
  place(c, cm, 'meera', { x: -0.85, z: 2.6 }, { exp: 'shock', ...ARMS.down }, { sun: 0.8 });
  place(c, cm, 'zoya', { x: -0.28, z: 2.85 }, { exp: 'shock', ...ARMS.down }, { sun: 0.8 });
  place(c, cm, 'sana', { x: 0.35, z: 2.75 }, { exp: 'shock', ...ARMS.down }, { sun: 0.8 });
  place(c, cm, 'rohan', { x: 0.90, z: 2.65 }, { exp: 'shock', ...ARMS.down }, { sun: 0.8 });
  X.txt(c, 'SILENCE...', W / 2, 130, 62, '#dbe8ff', INK, 10);
}
function a3_karanAngryCrack(c, t, u) {
  const crackT = 5.4;
  const sk = kick(u, crackT, 1, 16, 9);
  const cm = cam({ x: 0, y: 0.90, z: lerp(0.55, 0.38, ramp(u, 0, crackT)), f: 1.08, ...hand(t, 0.6), sx: sk * 22, sy: sk * 18 });
  S.corridor(c, cm, {});
  place(c, cm, 'hero', { x: 0.44, z: 2.35 }, { exp: u > crackT ? 'worried' : 'smirk', pack: 1, ...ARMS.guard }, { sun: 0.9 });
  place(c, cm, 'kabir', { x: lerp(-1.05, -0.45, ramp(u, 0, 4.5)), z: 2.35 }, { exp: u > crackT ? 'shock' : 'angry', ...ARMS.reachR }, { sun: 0.9 });
  if (u >= crackT - 0.1) X.drawCracks(c, W * 0.54, 860, ramp(u, crackT - 0.1, crackT + 1.0), 8, 220);
  if (u >= crackT) X.txt(c, 'CRACK!!', W / 2, 155, 84, '#ff6b6b', INK, 12);
}
function a3_crackMacro(c, t, u) {
  // Dramatic top-down corridor white tile crack closeup
  const g = c.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, '#f2eefc'); g.addColorStop(1, '#a9a2c4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(36,5,92,0.18)'; c.lineWidth = 6;
  for (let x = 160; x < W; x += 320) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 120; y < H; y += 260) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // Huge sharp jagged crack spreading across center
  const p = ramp(u, 0.1, 4.2, 'out');
  X.drawCracks(c, W / 2, H * 0.54, p, 10, 560, INK);
  // Hero's two sneakers straddling the crack for dramatic scale
  for (const sx of [W / 2 - 190, W / 2 + 190]) {
    c.save(); c.translate(sx, H * 0.50);
    c.fillStyle = '#ece8f4'; c.strokeStyle = INK; c.lineWidth = 10;
    X.rrect(c, -62, -130, 124, 210, 52); c.fill(); c.stroke();
    c.fillStyle = '#3a8ee0'; X.rrect(c, -44, -60, 88, 22, 8); c.fill();
    c.restore();
  }
  X.txt(c, 'FLOOR CRACKING!', W / 2, 130, 66, '#ff5a5f', INK, 11);
}
function a3_floorLoadPhysics(c, t, u) {
  const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#4f1b38'); g.addColorStop(1, '#140826'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Structural floor slab bar
  c.fillStyle = '#c8d2e6'; c.strokeStyle = INK; c.lineWidth = 9;
  X.rrect(c, 220, 640, W - 440, 88, 14); c.fill(); c.stroke();
  X.drawCracks(c, W / 2, 650, ramp(u, 1.5, 7.0), 6, 180, '#ff4d4f');
  X.drawInfoBadge(c, W * 0.30, 320, 'SAFE FLOOR LIMIT', '390 kg/m²', 'SCHOOL CORRIDOR', '#49cbe8');
  X.drawInfoBadge(c, W * 0.70, 320, 'YOUR SHOES LOAD', '500 kg', 'DANGER: OVERLOAD!', '#ff5a5f');
}
function a3_collapseFear(c, t, u) {
  const sk = Math.sin(t * 24) * 5 * ramp(u, 2, 6);
  c.save(); c.translate(sk, sk * 0.7);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1240'); g.addColorStop(1, '#0e0620'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Broken floor halves dropping down
  const drop = ramp(u, 1.5, 7.5, 'in');
  c.save(); c.translate(W / 2, 620); c.rotate(-0.22 * drop);
  c.fillStyle = '#b5bed4'; c.strokeStyle = INK; c.lineWidth = 9; c.fillRect(-700, 0, 680, 90); c.strokeRect(-700, 0, 680, 90);
  c.restore();
  c.save(); c.translate(W / 2, 620); c.rotate(0.22 * drop);
  c.fillStyle = '#b5bed4'; c.strokeStyle = INK; c.lineWidth = 9; c.fillRect(20, 0, 680, 90); c.strokeRect(20, 0, 680, 90);
  c.restore();
  fig(c, 'hero', W / 2, 595 + drop * 210, 0.78, { exp: 'scared', pack: 1, ...ARMS.shock });
  X.txt(c, '1,000 KG = COLLAPSE!', W / 2, 145, 68, '#ff5a5f', INK, 11);
  c.restore();
}
function a3_calmWalkAway(c, t, u) {
  const cm = cam({ x: 0, y: 0.96, z: 0.5, f: 1.08, ...hand(t, 0.5) });
  S.corridor(c, cm, {});
  place(c, cm, 'kabir', { x: -0.75, z: 2.5 }, { exp: 'shock', ...ARMS.down }, { sun: 0.8 });
  const wx = lerp(-0.1, 0.95, ramp(u, 1.8, 5.8));
  place(c, cm, 'hero', { x: wx, z: 2.3 }, { exp: 'neutral', pack: 1, ...walkFront(t * 4.5) }, { sun: 0.95 });
  if (u < 2.2) X.drawNotebook(c, W * 0.45, 810 - ramp(u, 0.8, 1.8) * 180, 0.95, -0.2);
  X.txt(c, '55 kg  CALM EXIT', W / 2, 130, 56, '#49cbe8', INK, 10);
}

// ---------------- ACT 4: Canteen Realization (237.17 - 265.28) ----------------
function a4_gossip(c, t, u) {
  X.canteenBg(c, t, 3.0);
  fig(c, 'meera', W * 0.28, 910, 0.82, { exp: 'shock', ...ARMS.down });
  fig(c, 'rohan', W * 0.48, 910, 0.82, { exp: 'smile', ...ARMS.down });
  fig(c, 'zoya', W * 0.70, 910, 0.82, { exp: 'shock', ...ARMS.down });
  X.txt(c, '"HE DIDN\'T EVEN BUDGE!"', W / 2, 145, 58, '#ffe066', INK, 10);
  F.motes(c, t, 18, '255,240,200', 0.65);
}
function a4_canteenRealize(c, t, u) {
  X.canteenBg(c, t, 5.5);
  X.drawCanteenTable(c, W * 0.5, 790, 580);
  fig(c, 'hero', W * 0.5, 920, 0.86, { exp: 'worried', yaw: -0.1, blink: blink(u, [1.5, 4.5]), ...ARMS.down });
  X.txt(c, 'NOT MAGIC — REAL PHYSICS', W / 2, 135, 58, '#ff9f43', INK, 10);
}
function a4_splitRule(c, t, u) {
  // Left heavy crimson / Right light cyan split screen
  c.fillStyle = '#3b1026'; c.fillRect(0, 0, W / 2, H);
  c.fillStyle = '#14335e'; c.fillRect(W / 2, 0, W / 2, H);
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  // Heavy left
  fig(c, 'hero', W * 0.25, 900, 0.80, { exp: 'worried', ...ARMS.guard });
  X.drawCracks(c, W * 0.25, 895, 0.85, 6, 140, '#ff5a5f');
  X.txt(c, 'HEAVY = CRUSH PRESSURE', W * 0.25, 135, 42, '#ff6b6b', INK, 9);
  // Light right
  X.drawWindStreaks(c, t, 1, 10);
  fig(c, 'hero', W * 0.75, 820 + Math.sin(t * 4) * 35, 0.80, { exp: 'scared', lean: 0.22, ...ARMS.float });
  X.txt(c, 'LIGHT = TOSSED BY WIND', W * 0.75, 135, 42, '#49cbe8', INK, 9);
}

// ---------------- ACT 5: Bus Stand Crisis (265.28 - 323.29) ----------------
function a5_girlBall(c, t, u) {
  X.streetBg(c, t, { evening: true, shelter: true, zebra: true, poleX: W * 0.84 });
  fig(c, 'hero', W * 0.22, 870, 0.84, { exp: 'neutral', pack: 1, ...ARMS.down });
  const run = ramp(u, 2.5, 9.5);
  X.drawRedBall(c, lerp(W * 0.42, W * 0.76, run), 915 - Math.abs(Math.sin(t * 8)) * 30, 32, t * 7);
  X.drawLittleGirl(c, lerp(W * 0.34, W * 0.67, run), 910, 0.92, t, run > 0.65);
  if (run > 0.55) X.txt(c, 'WATCH OUT!!', W * 0.55, 140, 68, '#ff6b6b', INK, 11);
}
function a5_busIncoming(c, t, u) {
  const sk = Math.sin(t * 28) * 6 * ramp(u, 1.5, 4.5);
  c.save(); c.translate(sk, sk * 0.5);
  X.streetBg(c, t, { evening: true, zebra: true, poleX: W * 0.14 });
  const bx = lerp(W + 380, W * 0.56, ramp(u, 0, 7.2, 'out'));
  X.drawCityBus(c, bx, 800, 1.0, t, { speed: 20, smoke: true });
  X.txt(c, 'BRAKES FAILED!!', W / 2, 140, 76, '#ff5a5f', INK, 12);
  c.restore();
}
function a5_busWeight(c, t, u) {
  X.streetBg(c, t, { evening: true, blur: 4.0 });
  X.drawCityBus(c, W * 0.5, 790, 0.92, t, { speed: 12, smoke: true });
  X.drawInfoBadge(c, W * 0.5, 290, 'CITY BUS MASS', '11,000 - 18,000 kg', 'FULL OF KIDS!', '#ff5a5f');
}
function a5_choice(c, t, u) {
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#5a2248'); g.addColorStop(1, '#120826'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  X.drawInfoBadge(c, W * 0.27, H * 0.48, 'OPTION A: 500 g', 'SAFE ALONE', 'GIRL IN DANGER', '#49cbe8');
  X.drawInfoBadge(c, W * 0.73, H * 0.48, 'OPTION B: 5,000 kg', 'CAN\'T STOP BUS', '12,000+ kg WINS!', '#ff5a5f');
  X.txt(c, '2 SECONDS LEFT!', W / 2, 130, 68, '#ffe066', INK, 11);
}

// ---------------- ACT 6: The Rescue & Genius Twist! (323.29 - 428.37) ----------------
function a6_leap500g(c, t, u) {
  X.streetBg(c, t, { evening: true, zebra: true, scroll: t * 240 });
  X.drawWindStreaks(c, t, -1, 22);
  const k = ramp(u, 0.1, 7.0, 'out');
  fig(c, 'hero', lerp(W * 0.18, W * 0.58, k), 880 - Math.sin(k * Math.PI) * 290, 0.86, { exp: 'smirk', pack: 1, lean: 0.35, ...ARMS.reachR });
  X.drawLittleGirl(c, W * 0.68, 915, 0.90, t, true);
  X.txt(c, '500 g LEAP!', W * 0.5, 135, 72, '#49cbe8', INK, 11);
}
function a6_grabGirl(c, t, u) {
  X.streetBg(c, t, { evening: true, zebra: true, scroll: t * 180 });
  X.drawCityBus(c, lerp(W + 320, W * 0.86, ramp(u, 0, 12)), 800, 1.0, t, { speed: 22, smoke: true });
  fig(c, 'hero', W * 0.42, 860 - Math.sin(t * 4) * 30, 0.86, { exp: 'shock', pack: 1, lean: 0.18, ...ARMS.hug });
  X.drawLittleGirl(c, W * 0.46, 840 - Math.sin(t * 4) * 30, 0.72, t, true);
  X.txt(c, '10 FEET AWAY!!', W * 0.35, 140, 68, '#ff5a5f', INK, 11);
}
function a6_tossSafe(c, t, u) {
  X.streetBg(c, t, { evening: true, poleX: W * 0.22, shelter: true });
  const k = ramp(u, 0.4, 5.5, 'out');
  X.drawLittleGirl(c, lerp(W * 0.52, W * 0.20, k), 860 - Math.sin(k * Math.PI) * 260, 0.78, t, k < 0.85);
  fig(c, 'hero', W * 0.58, 900, 0.86, { exp: 'scared', pack: 1, lean: -0.18, ...ARMS.reachL });
  X.drawCityBus(c, lerp(W + 250, W * 0.82, ramp(u, 0, 14)), 800, 1.05, t, { speed: 24, smoke: true });
  X.txt(c, 'GIRL IS SAFE!', W * 0.30, 145, 62, '#4ce89f', INK, 10);
}
function a6_bumperFreeze(c, t, u) {
  // Dramatic cool monochrome freeze right before impact (fast soft veil, no heavy CPU blur)
  X.streetBg(c, t, { evening: true, blur: 0 });
  c.fillStyle = 'rgba(20,30,80,0.48)'; c.fillRect(0, 0, W, H);
  X.drawCityBus(c, W * 0.78, 800, 1.22, 0, { speed: 0, smoke: true });
  fig(c, 'hero', W * 0.34, 910, 0.90, { exp: 'scared', pack: 1, ...ARMS.shock });
  c.fillStyle = 'rgba(18,26,68,0.22)'; c.fillRect(0, 0, W, H);
  X.txt(c, '500g = LAUNCHED  |  5,000kg = CRUSHED', W / 2, 130, 48, '#ffe066', INK, 10);
}
function a6_geniusTwist(c, t, u) {
  const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, '#2a428f'); g.addColorStop(1, '#0c082a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const step = u > 6.5 ? 2 : u > 3.2 ? 1 : 0;
  const labels = ['1 kg', '55 kg', '500 g'];
  const cols = ['#49cbe8', '#ffe066', '#4ce89f'];
  const v = step === 0 ? 1 : step === 1 ? 55 : 0.5;
  X.drawDialMacro(c, t, v, labels[step], cols[step], ramp(u % 3.2, 0, 1.2), 'TIMING > POWER');
}
function a6_windBlastRoll(c, t, u) {
  const sk = kick(u, 4.0, 1, 14, 8);
  c.save(); c.translate(sk * 18, sk * 12);
  X.streetBg(c, t, { evening: true, poleX: W * 0.16, scroll: t * 280 });
  X.drawWindStreaks(c, t, -1, 28, 'rgba(235,248,255,0.72)');
  X.drawCityBus(c, W * 0.74, 800, 1.1, t, { speed: 26, smoke: true });
  const k = ramp(u, 0.2, 9.0, 'out');
  c.save(); c.translate(lerp(W * 0.50, W * 0.22, k), 690 - Math.sin(k * Math.PI) * 190); c.rotate(-k * Math.PI * 2.2);
  fig(c, 'hero', 0, 290, 0.72, { exp: 'scared', pack: 1, ...ARMS.hug });
  c.restore();
  X.txt(c, 'AIR SHOCKWAVE!', W / 2, 135, 68, '#49cbe8', INK, 11);
  c.restore();
}

// ---------------- ACT 7: Crash, Silence & Karan's Respect (428.37 - 454.83) ----------------
function a7_busCrash(c, t, u) {
  const sk = kick(u, 1.2, 1, 22, 10);
  c.save(); c.translate(sk * 28, sk * 22);
  X.streetBg(c, t, { evening: true, poleX: W * 0.18 });
  X.drawCityBus(c, W * 0.48, 800, 1.0, 0, { speed: 0, smoke: true, tilt: -0.05 });
  if (u > 1.2) {
    X.drawImpactRing(c, W * 0.25, 760, ramp(u, 1.2, 2.5), '#ffe066');
    X.drawCracks(c, W * 0.24, 920, ramp(u, 1.2, 3.0), 8, 220);
  }
  X.txt(c, u > 1.2 ? 'CRASH!!' : '', W / 2, 145, 86, '#ff6b6b', INK, 12);
  c.restore();
}
function a7_safeCrowd(c, t, u) {
  X.streetBg(c, t, { evening: true, shelter: true });
  fig(c, 'hero', W * 0.34, 910, 0.84, { exp: 'soft', pack: 1, ...ARMS.down });
  fig(c, 'meera', W * 0.62, 910, 0.86, { exp: 'soft', ...ARMS.hug });
  X.drawLittleGirl(c, W * 0.66, 920, 0.72, t, false);
  X.txt(c, 'SAFE', W * 0.64, 150, 68, '#4ce89f', INK, 11);
}
function a7_karanRespect(c, t, u) {
  X.streetBg(c, t, { evening: true, blur: 0 });
  c.fillStyle = 'rgba(42,24,68,0.34)'; c.fillRect(0, 0, W, H);
  fig(c, 'kabir', W * 0.5, 985, 0.74, { exp: 'soft', yaw: 0.05, blink: blink(u, [1.8, 4.6]), ...ARMS.down });
  X.txt(c, 'RESPECT', W * 0.5, 130, 68, '#ffe066', INK, 11);
  F.motes(c, t, 24, '255,220,165', 0.8);
}

// ---------------- ACT 8: Next Morning Bookend Finale (454.83 - 486.70) ----------------
function a8_morningBookend(c, t, u) {
  X.bathBg(c, t, 0);
  c.fillStyle = 'rgba(255,244,218,0.22)'; c.fillRect(0, 0, W, H);
  X.drawScaleProp(c, W * 0.5, 915, 0.96, '55.0 kg', '#ffe066');
  fig(c, 'hero', W * 0.5, 895, 0.90, { exp: 'soft', blink: blink(u, [1.5, 4.0]), ...ARMS.down });
  X.txt(c, '7:00 AM  —  NEXT MORNING', W * 0.5, 130, 56, '#ffe066', INK, 10);
  F.motes(c, t, 22, '255,244,196', 0.75);
}
function a8_middleDial(c, t, u) {
  X.drawDialMacro(c, t, 55, '55 kg', '#ffe066', ramp(u, 2.0, 5.0), 'RIGHT IN THE MIDDLE');
  X.txt(c, '500 g', W * 0.14, H * 0.5, 48, '#49cbe8', INK, 9);
  X.txt(c, '5,000 kg', W * 0.86, H * 0.5, 48, '#ff5a5f', INK, 9);
  F.motes(c, t, 28, '255,235,175', 0.9);
}
function a8_wisdomSplit(c, t, u) {
  c.fillStyle = '#18244f'; c.fillRect(0, 0, W / 2, H);
  c.fillStyle = '#1e3554'; c.fillRect(W / 2, 0, W / 2, H);
  c.strokeStyle = '#ffe066'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  fig(c, 'hero', W * 0.25, 910, 0.84, { exp: 'smirk', ...ARMS.guard });
  X.txt(c, 'HOLD YOUR GROUND', W * 0.25, 145, 46, '#ffe066', INK, 9);
  fig(c, 'hero', W * 0.75, 870 + Math.sin(t * 3) * 18, 0.84, { exp: 'smile', ...ARMS.float });
  X.txt(c, 'OR STEP BACK LIKE WIND', W * 0.75, 145, 46, '#49cbe8', INK, 9);
}
function a8_finalQuestion(c, t, u) {
  X.drawDialMacro(c, t, 55 + Math.sin(t * 1.4) * 50, '?', '#49cbe8', (u % 2.4) / 2.4, 'WHAT IS YOUR NUMBER?');
  X.txt(c, 'WHICH NUMBER FIRST?', W / 2, 130, 68, '#ffe066', INK, 11);
  F.motes(c, t, 34, '180,240,255', 0.95);
}

// Timeline table: [startSec, drawFn, gradeOpts]
const SHOTS = [
  [65.20, a1_mood, { bloom: 0.08 }],
  [68.60, a1_dial1kg, { bloom: 0.14 }],
  [72.10, a1_windHoodie, { bloom: 0.10 }],
  [81.60, a1_physVol, { bloom: 0.10 }],
  [88.00, a1_physAir, { bloom: 0.12 }],
  [94.80, a1_buoyancy, { bloom: 0.09 }],
  [100.10, a1_noFlySteps, { bloom: 0.08 }],
  [111.50, a1_poleGrab, { bloom: 0.10 }],

  [120.00, a2_gateReset, { bloom: 0.08 }],
  [127.70, a2_usualScene, { bloom: 0.06 }],
  [129.90, a2_karanEnters, { bloom: 0.08 }],
  [133.80, a2_karanStats, { bloom: 0.08 }],
  [143.30, a2_flashback, { bloom: 0.05 }],
  [148.90, a2_karanWalksUp, { bloom: 0.08 }],
  [152.40, a2_heroNoFlinch, { bloom: 0.12 }],

  [155.10, a3_dial500, { bloom: 0.16 }],
  [161.70, a3_karanShove, { bloom: 0.12 }],
  [165.50, a3_smileGone, { bloom: 0.08 }],
  [169.70, a3_zeroMm, { bloom: 0.08 }],
  [172.30, a3_karanRecoil, { bloom: 0.10 }],
  [181.20, a3_crowdSilence, { bloom: 0.06 }],
  [184.70, a3_karanAngryCrack, { bloom: 0.10 }],
  [195.20, a3_crackMacro, { bloom: 0.08 }],
  [204.50, a3_floorLoadPhysics, { bloom: 0.12 }],
  [222.30, a3_collapseFear, { bloom: 0.10 }],
  [230.70, a3_calmWalkAway, { bloom: 0.08 }],

  [237.00, a4_gossip, { bloom: 0.07 }],
  [241.40, a4_canteenRealize, { bloom: 0.08 }],
  [249.50, a4_splitRule, { bloom: 0.10 }],

  [265.20, a5_girlBall, { bloom: 0.10 }],
  [276.80, a5_busIncoming, { bloom: 0.12 }],
  [289.20, a5_busWeight, { bloom: 0.12 }],
  [297.30, a5_choice, { bloom: 0.14 }],

  [323.30, a6_leap500g, { bloom: 0.12 }],
  [331.00, a6_grabGirl, { bloom: 0.12 }],
  [345.50, a6_tossSafe, { bloom: 0.12 }],
  [368.70, a6_bumperFreeze, { bloom: 0.08 }],
  [394.00, a6_geniusTwist, { bloom: 0.16 }],
  [416.40, a6_windBlastRoll, { bloom: 0.14 }],

  [428.40, a7_busCrash, { bloom: 0.14 }],
  [436.80, a7_safeCrowd, { bloom: 0.09 }],
  [443.20, a7_karanRespect, { bloom: 0.09 }],

  [454.70, a8_morningBookend, { bloom: 0.09 }],
  [458.30, a8_middleDial, { bloom: 0.14 }],
  [469.40, a8_wisdomSplit, { bloom: 0.10 }],
  [481.00, a8_finalQuestion, { bloom: 0.16 }],
];

function draw(cv, c, globalFrame) {
  const t = START + globalFrame / 30;
  let s = SHOTS[0];
  for (const q of SHOTS) if (t >= q[0] - 1e-6) s = q;
  const u = t - s[0];
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H);
  s[1](c, t, u);
  F.grade(cv, c, globalFrame, s[2]);
}

module.exports = { START, END, DUR, TOTAL_FRAMES, SHOTS, draw };
