/* PocketRealms prototype: the playable slice. Gather, craft, light fires, survive the night, fight the Hollow. */
import { PAL, canvas, sprite, flip, silhouette, pixelize, heroSprites, HAIRS, SLIME, SHADE, drawHollow, makePine, makeRock, makeBush,
  icon, ITEM_NAMES, pline, boltPath, drawBolt } from './art.js';
import { T, N, GRASS, FOREST, SNOW, SHORE, genWorld, renderGround, renderMinimap, solidTile } from './world.js';
import { Net } from './net.js';

const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = a => a[(Math.random() * a.length) | 0];

/* ---------- screen ---------- */
const view = $('#view'), vx = view.getContext('2d');
const ui = $('#ui'), ux = ui.getContext('2d');
const lights = canvas(1, 1), lx = lights.getContext('2d');
let S = 2, VW = 200, VH = 400, DPR = 1;
function resize() {
  const w = innerWidth, h = innerHeight;
  S = Math.max(2, Math.round(Math.min(w, h * 0.62) / 195));
  VW = Math.ceil(w / S); VH = Math.ceil(h / S);
  view.width = lights.width = VW; view.height = lights.height = VH;
  view.style.width = VW * S + 'px'; view.style.height = VH * S + 'px';
  DPR = Math.min(2, devicePixelRatio || 1);
  ui.width = w * DPR; ui.height = h * DPR; ui.style.width = w + 'px'; ui.style.height = h + 'px';
  vx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize); resize();

/* ---------- world ---------- */
const SEED = 20261207;
const world = genWorld(SEED);
const ground = renderGround(world);
const miniBase = renderMinimap(world);
const ART = {
  pine: [0, 1, 2, 3].map(v => makePine(false, v)), pineSnow: [0, 1, 2, 3].map(v => makePine(true, v)),
  rock: makeRock(false), rockSnow: makeRock(true), bush: makeBush(true), bushBare: makeBush(false),
  slime: sprite(SLIME), shade: sprite(SHADE),
};
ART.slimeHit = silhouette(ART.slime); ART.shadeHit = silhouette(ART.shade);
ART.stump = (() => { const c = canvas(7, 4), x = c.getContext('2d'); x.fillStyle = '#3c271a'; x.fillRect(0, 1, 7, 3); x.fillStyle = '#b08a5a'; x.fillRect(1, 0, 5, 2); x.fillStyle = '#8a6440'; x.fillRect(3, 0, 1, 1); return c; })();
const bossC = canvas(84, 104), bx = bossC.getContext('2d', { willReadFrequently: true });

/* ---------- state ---------- */
const SAVE_KEY = 'pocketrealms.save.v1';
const DAY = 240; // seconds per full day
const P = {
  x: world.spawn.x, y: world.spawn.y + 18, face: 'down', angle: Math.PI / 2, walk: 0, moving: false,
  hp: 100, food: 90, warm: 100, charge: 0, atkT: 0, atkCd: 0, dashT: 0, dashCd: 0, dashA: 0, iT: 0, hurtFlash: 0,
  inv: { wood: 0, stone: 0, berry: 3, gel: 0, essence: 0, lantern: 0 }, blade: 1, cloak: false, kills: 0, bossKills: 0,
  name: '', scarf: ['#d8403a', '#8f2430'], trail: [], dead: false,
};
let heroArt = heroSprites(P.scarf);
const clock = { t: 0.05, day: 1, night: false };
let enemies = [], orbs = [], parts = [], bolts = [], texts = [], slashes = [], teles = [], fires = [], flakes = [];
let boss = null, shake = 0, flash = 0, spawnT = 0, saveT = 0, started = false, paused = false, time = 0;
const cam = { x: P.x, y: P.y };

/* ---------- other people ---------- */
const net = new Net();
const BOTS = [
  ['Mira', ['#e0b23a', '#9a7420'], HAIRS.ink], ['tobi_77', ['#47b8ff', '#2a6fb0'], HAIRS.chestnut],
  ['Kestrel', ['#b47cff', '#6b44b0'], HAIRS.silver], ['ashfern', ['#ff7aa8', '#b0456c'], HAIRS.ember], ['Duun', ['#7be08f', '#3f8f52'], HAIRS.moss],
];
const LINES = {
  idle: ['anyone got spare stone?', 'frostberries by the lake btw', 'this map is huge', 'storm blade is so good', 'brb chopping',
    'meet at the shrine later', 'slime got me lol', 'the north is so cold', 'craft a cloak before night 3', 'lf group for the Hollow'],
  dusk: ['night soon, light a fire', 'shades are coming out', 'fire up at the shrine!', 'stay in the light'],
  boss: ['HOLLOW!!', 'who rang the bell??', 'everyone to the boss', 'watch the green orbs', 'dodge the slam!'],
  win: ['gg!!', 'GG', 'we did it', 'that charm drop tho', 'ez (it was not ez)'],
};
const bots = BOTS.map(([name, scarf, hair], i) => {
  const a = i / BOTS.length * Math.PI * 2;
  const b = { name, bot: true, x: world.spawn.x + Math.cos(a) * 60, y: world.spawn.y + Math.sin(a) * 50, face: 'down', walk: 0, moving: false,
    art: heroSprites(scarf, hair), tx: 0, ty: 0, t: rand(0, 3), atkT: 0, say: '', sayT: 0, chatT: rand(8, 30), trail: [], home: null };
  b.home = { x: b.x, y: b.y }; b.tx = b.x; b.ty = b.y; return b;
});

/* ---------- collision ---------- */
function nearObjects(x, y, rad, fn) {
  const i0 = Math.max(0, Math.floor((x - rad) / T)), i1 = Math.min(N - 1, Math.floor((x + rad) / T));
  const j0 = Math.max(0, Math.floor((y - rad) / T)), j1 = Math.min(N - 1, Math.floor((y + rad) / T));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const o of world.grid[j * N + i]) fn(o);
}
function blocked(x, y, r) {
  for (const [a, b] of [[-r, 0], [r, 0], [0, -r * 0.6], [0, r * 0.6]]) if (solidTile(world.tileAt(x + a, y + b))) return true;
  let hit = false;
  nearObjects(x, y, 24, o => { if (!hit && o.solid && !o.down && (o.x - x) ** 2 + ((o.y - y) * 1.4) ** 2 < (o.r + r) ** 2) hit = true; });
  return hit;
}
function move(e, dx, dy, r = 4) {
  let moved = false;
  if (!blocked(e.x + dx, e.y, r)) { e.x += dx; moved = true; }
  if (!blocked(e.x, e.y + dy, r)) { e.y += dy; moved = true; }
  return moved;
}

/* ---------- input ---------- */
const input = { x: 0, y: 0 }, keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (!started || P.dead) return;
  if (e.code === 'Space' || e.code === 'KeyJ') { attack(); e.preventDefault(); }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') dash();
  if (e.code === 'KeyL' || e.code === 'KeyQ') storm();
  if (e.code === 'KeyE') use();
  if (e.code === 'KeyC' || e.code === 'KeyB' || e.code === 'Tab') { toggleBag(); e.preventDefault(); }
  if (e.code === 'Escape') toggleBag(false);
});
addEventListener('keyup', e => { keys[e.code] = false; });
function readKeys() {
  const kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const ky = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  return [kx, ky];
}
// floating joystick: touch anywhere on the left 55% of the screen
const pad = $('#pad'), knob = $('#knob'), stick = { id: null, ox: 0, oy: 0 };
addEventListener('touchstart', e => {
  if (!started || P.dead || $('#bag').classList.contains('open')) return;
  for (const t of e.changedTouches) {
    if (stick.id !== null || t.clientX > innerWidth * 0.55 || t.target.closest('button,#mini,#who')) continue;
    stick.id = t.identifier; stick.ox = t.clientX; stick.oy = t.clientY;
    pad.style.left = t.clientX + 'px'; pad.style.top = t.clientY + 'px'; pad.classList.add('on'); knob.style.transform = 'translate(-50%,-50%)';
  }
}, { passive: true });
addEventListener('touchmove', e => {
  for (const t of e.changedTouches) if (t.identifier === stick.id) {
    let dx = t.clientX - stick.ox, dy = t.clientY - stick.oy; const m = Math.hypot(dx, dy), R = 44;
    if (m > R) { dx = dx / m * R; dy = dy / m * R; }
    input.x = dx / R; input.y = dy / R; knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }
  e.preventDefault();
}, { passive: false });
const endTouch = e => { for (const t of e.changedTouches) if (t.identifier === stick.id) { stick.id = null; input.x = input.y = 0; pad.classList.remove('on'); } };
addEventListener('touchend', endTouch); addEventListener('touchcancel', endTouch);
const tap = (id, fn) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); fn(); }, { passive: false }); b.addEventListener('mousedown', e => { e.preventDefault(); fn(); }); };
tap('#bAtk', () => attack()); tap('#bDash', () => dash()); tap('#bStorm', () => storm()); tap('#bUse', () => use());
$('#bBag').addEventListener('click', () => toggleBag()); $('#bagClose').addEventListener('click', () => toggleBag(false));
// hold attack to keep swinging
let holdAtk = false;
$('#bAtk').addEventListener('touchstart', () => holdAtk = true, { passive: true }); $('#bAtk').addEventListener('touchend', () => holdAtk = false);

/* ---------- effects ---------- */
function burst(x, y, col, n = 8, sp = 40, life = 0.5, grav = 60) {
  for (let i = 0; i < n; i++) { const a = rand(0, 7); parts.push({ x, y, vx: Math.cos(a) * rand(sp * 0.3, sp), vy: Math.sin(a) * rand(sp * 0.3, sp) - 20, life, max: life, col, grav, sz: Math.random() < 0.3 ? 2 : 1 }); }
}
function float(x, y, text, col = '#fff', big = false) { texts.push({ x, y, text, col, life: 1.1, big }); }
function bolt(x0, y0, x1, y1, jag = 6, life = 0.22) { bolts.push({ ...boltPath(x0, y0, x1, y1, jag), life, max: life, x1, y1 }); }
let toastT = 0;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function chat(name, msg, cls = '') {
  const log = $('#chat'), row = document.createElement('div');
  row.className = 'line ' + cls; row.innerHTML = name ? `<b></b> <span></span>` : `<span></span>`;
  if (name) row.querySelector('b').textContent = name; row.querySelector('span').textContent = msg;
  log.appendChild(row); while (log.children.length > 6) log.firstChild.remove();
  setTimeout(() => row.classList.add('old'), 9000);
}
function botSay(b, msg) { b.say = msg; b.sayT = 4; chat(b.name, msg); }

/* ---------- combat ---------- */
const DIRS = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
function faceAngle(a) { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) > Math.abs(s) ? (c > 0 ? 'right' : 'left') : (s > 0 ? 'down' : 'up'); }
function bladeDmg() { return P.blade === 3 ? 4 : P.blade === 2 ? 3 : 2; }
function attack() {
  if (P.dead || P.atkCd > 0) return;
  // aim assist: swing at the nearest foe if one is close
  let tgt = null, bd = 44;
  for (const e of enemies) { const d = dist(e, P); if (d < bd) { bd = d; tgt = e; } }
  if (boss && boss.phase === 'fight' && Math.hypot(boss.x - P.x, boss.y - 22 - P.y) < 60) tgt = { x: boss.x, y: boss.y - 22 };
  if (tgt) { P.angle = Math.atan2(tgt.y - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); }
  P.atkT = 0.22; P.atkCd = 0.3;
  const hx = P.x + Math.cos(P.angle) * 11, hy = P.y - 5 + Math.sin(P.angle) * 11;
  slashes.push({ x: P.x, y: P.y - 6, a: P.angle, life: 0.16, max: 0.16, by: P });
  let hitSomething = false;
  for (const e of enemies) if (Math.hypot(e.x - hx, e.y - 4 - hy) < 16) { damage(e, bladeDmg(), P.angle); hitSomething = true; P.charge = Math.min(100, P.charge + (P.cloak ? 17 : 12)); }
  if (boss && boss.phase === 'fight' && Math.hypot(boss.x - hx, boss.y - 22 - hy) < 30) { hitBoss(bladeDmg()); hitSomething = true; P.charge = Math.min(100, P.charge + (P.cloak ? 15 : 10)); }
  if (!hitSomething) {
    let best = null, bd2 = 18;
    nearObjects(hx, hy, 20, o => { if (o.down || !'tree rock bush'.includes(o.type)) return; const d = Math.hypot(o.x - hx, o.y - 4 - hy); if (d < bd2) { bd2 = d; best = o; } });
    if (best) harvest(best);
  }
}
function harvest(o) {
  P.charge = Math.min(100, P.charge + 3); shake = Math.max(shake, 1.5); o.wob = 0.25;
  if (o.type === 'tree') {
    o.hp--; give('wood', 1, o.x, o.y - 14); burst(o.x, o.y - 10, o.snowy ? '#eef5fc' : '#4f9e7f', 5, 30);
    if (o.hp <= 0) { o.down = true; o.regrow = 90; give('wood', 2, o.x, o.y - 22); burst(o.x, o.y - 12, '#6b4630', 10, 50); }
  } else if (o.type === 'rock') {
    o.hp--; give('stone', 1, o.x, o.y - 8); burst(o.x, o.y - 4, '#aab4c5', 6, 35);
    if (o.hp <= 0) { o.down = true; o.regrow = 120; }
  } else if (o.type === 'bush') {
    if (o.berries > 0) { o.berries--; give('berry', 1, o.x, o.y - 8); burst(o.x, o.y - 4, '#8a9bff', 4, 25); if (o.berries === 0) o.regrow = 30; }
    else float(o.x, o.y - 10, 'no berries', '#9fb0c8');
  }
}
function give(item, n, x, y) {
  P.inv[item] = (P.inv[item] || 0) + n; float(x + rand(-3, 3), y, `+${n} ${ITEM_NAMES[item]}`, item === 'essence' ? '#7be08f' : '#eaf4ff'); renderInv();
}
function damage(e, n, a) {
  e.hp -= n; e.hit = 0.12; e.kx = Math.cos(a) * 90; e.ky = Math.sin(a) * 90;
  float(e.x, e.y - 14, String(n), '#ffe08a');
  burst(e.x, e.y - 4, e.kind === 'slime' ? '#5fd6c4' : '#4f88bd', 4, 40, 0.35);
  if (e.hp <= 0) {
    e.dead = true; P.kills++;
    burst(e.x, e.y - 4, e.kind === 'slime' ? '#5fd6c4' : '#7be08f', 14, 60, 0.6);
    if (e.kind === 'slime') give('gel', 1 + (Math.random() < 0.3 ? 1 : 0), e.x, e.y - 10);
    else give('essence', 1 + (Math.random() < 0.4 ? 1 : 0), e.x, e.y - 10);
  }
}
function hurt(n, fx, fy) {
  if (P.iT > 0 || P.dashT > 0 || P.dead) return;
  P.hp -= n; P.iT = 0.7; P.hurtFlash = 0.25; shake = 4;
  const a = Math.atan2(P.y - fy, P.x - fx); move(P, Math.cos(a) * 8, Math.sin(a) * 8);
  float(P.x, P.y - 18, '-' + n, '#ff6b7a', true);
  if (navigator.vibrate) navigator.vibrate(30);
  if (P.hp <= 0) die();
}
function dash() {
  if (P.dead || P.dashCd > 0) return;
  P.dashA = Math.hypot(input.x, input.y) > 0.2 ? Math.atan2(input.y, input.x) : P.angle;
  P.dashT = 0.16; P.dashCd = 0.75; burst(P.x, P.y, '#dfe9f5', 6, 30, 0.3, 0);
}
function storm() {
  if (P.dead) return;
  if (P.charge < 100) { toast('Storm charge ' + Math.floor(P.charge) + '%: hit things to fill it'); return; }
  P.charge = 0; flash = 0.5; shake = 7;
  const sx = P.x + Math.cos(P.angle) * 10, sy = P.y - 8 + Math.sin(P.angle) * 6;
  bolt(sx + rand(-20, 20), cam.y - VH / 2 - 10, sx, sy, 10, 0.35); // from the sky into the blade
  const targets = enemies.filter(e => dist(e, P) < 110).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 5 + (P.blade === 3 ? 2 : 0));
  let from = { x: sx, y: sy };
  for (const e of targets) { bolt(from.x, from.y, e.x, e.y - 5, 7, 0.3); damage(e, 7, Math.atan2(e.y - P.y, e.x - P.x)); from = { x: e.x, y: e.y - 5 }; }
  if (boss && boss.phase === 'fight' && Math.hypot(boss.x - P.x, boss.y - P.y) < 140) { bolt(from.x, from.y, boss.x, boss.y - 30, 9, 0.35); hitBoss(14); }
  if (!targets.length && !boss) for (let i = 0; i < 3; i++) { const a = P.angle + rand(-0.6, 0.6); bolt(sx, sy, sx + Math.cos(a) * 60, sy + Math.sin(a) * 60, 8, 0.3); }
  burst(sx, sy, '#bfe6ff', 20, 90, 0.5, 0);
}

/* ---------- the Hollow ---------- */
function summonBoss(why) {
  if (boss) return;
  const hp = 180 + (P.bossKills * 40);
  boss = { x: P.x, y: P.y - 60, hp, max: hp, t: 0, rise: 0, phase: 'rise', atkT: 3, step: 0, hit: 0, queue: [] };
  shake = 6; flash = 0.3;
  toast(why || 'The Hollow rises.', 3200); chat('', 'The Hollow has risen near the shrine.', 'sys');
  $('#bossbar').classList.add('on');
  setTimeout(() => { const b = pick(bots); botSay(b, pick(LINES.boss)); }, 900);
}
function hitBoss(n, bot = false) {
  if (!boss || boss.phase !== 'fight') return;
  boss.hp -= n;
  if (!bot) { boss.hit = 0.1; float(boss.x + rand(-10, 10), boss.y - 50, String(n), n > 8 ? '#bfe6ff' : '#ffe08a', n > 8); }
  if (boss.hp <= 0) {
    boss.phase = 'fade'; boss.t = 0; flash = 0.8; shake = 10;
    for (let i = 0; i < 6; i++) setTimeout(() => boss && bolt(boss.x + rand(-40, 40), cam.y - VH / 2, boss.x + rand(-20, 20), boss.y - rand(10, 60), 12, 0.4), i * 120);
  }
}
function updateBoss(dt) {
  const b = boss; b.t += dt; b.hit = Math.max(0, b.hit - dt);
  if (b.phase === 'rise') { b.rise = Math.min(1, b.t / 2.2); if (b.rise >= 1) b.phase = 'fight'; return; }
  if (b.phase === 'fade') {
    b.rise = Math.max(0, 1 - b.t / 2.4);
    if (Math.random() < 0.6) burst(b.x + rand(-30, 30), b.y - rand(0, 70), pick(['#3f74a8', '#7be08f', '#5b93c8']), 2, 30, 0.8, -20);
    if (b.t > 2.4) {
      boss = null; P.bossKills++; $('#bossbar').classList.remove('on');
      give('essence', 20, b.x, b.y - 40); give('lantern', 1, b.x, b.y - 52);
      toast('The Hollow fades... for now. You found its charm.', 3600); chat('', 'The Hollow was driven back.', 'sys');
      setTimeout(() => { for (const bt of bots.slice(0, 3)) setTimeout(() => botSay(bt, pick(LINES.win)), rand(0, 2000)); }, 500);
      orbs = []; teles = [];
    }
    return;
  }
  // hover above the player, slowly
  const tx = P.x + Math.sin(b.t * 0.4) * 30, ty = P.y - 42, d = Math.hypot(tx - b.x, ty - b.y);
  if (d > 2) { b.x += (tx - b.x) / d * Math.min(d, 24 * dt); b.y += (ty - b.y) / d * Math.min(d, 24 * dt); }
  for (const q of b.queue) q.t -= dt;
  while (b.queue.length && b.queue[0].t <= 0) b.queue.shift().fn();
  b.atkT -= dt;
  if (b.atkT <= 0) {
    const rage = 1 - b.hp / b.max, kind = ['ring', 'volley', 'slam', 'volley', 'ring', 'slam'][b.step++ % 6];
    b.atkT = 2.8 - rage * 1.2;
    const ox = b.x, oy = b.y - 34;
    if (kind === 'ring') { const n = 12 + Math.round(rage * 8), off = rand(0, 1); for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2; orbs.push({ x: ox, y: oy, vx: Math.cos(a) * 50, vy: Math.sin(a) * 50, life: 4 }); } }
    if (kind === 'volley') for (let k = 0; k < 3; k++) b.queue.push({ t: k * 0.28, fn: () => { if (!boss) return; const a = Math.atan2(P.y - 6 - (boss.y - 34), P.x - boss.x); for (const s of [-0.22, 0, 0.22]) orbs.push({ x: boss.x, y: boss.y - 34, vx: Math.cos(a + s) * 85, vy: Math.sin(a + s) * 85, life: 3 }); } });
    if (kind === 'slam') teles.push({ x: P.x, y: P.y, r: 26, t: 1.1, max: 1.1 });
  }
}
function drawBoss(ox, oy) {
  const b = boss;
  bx.clearRect(0, 0, bossC.width, bossC.height);
  bx.globalAlpha = b.rise;
  drawHollow(bx, 42, 30, 56, time, { fade: 1.25 });
  bx.globalAlpha = 1;
  pixelize(bossC);
  if (b.hit > 0) { bx.globalCompositeOperation = 'source-atop'; bx.fillStyle = 'rgba(255,255,255,.7)'; bx.fillRect(0, 0, 84, 104); bx.globalCompositeOperation = 'source-over'; }
  const bob = Math.sin(time * 1.6) * 2;
  vx.fillStyle = 'rgba(10,20,40,.25)'; vx.fillRect(Math.round(b.x - 16 - ox), Math.round(b.y - 1 - oy), 32, 3);
  vx.drawImage(bossC, Math.round(b.x - 42 - ox), Math.round(b.y - 72 + bob - oy));
}

/* ---------- survival ---------- */
function nearFire(x, y, r = 50) { for (const f of fires) if (Math.hypot(f.x - x, f.y - y) < r) return true; return Math.hypot(world.spawn.x - x, world.spawn.y - y) < 44; }
function updateSurvival(dt) {
  const tile = world.tileAt(P.x, P.y), cold = tile === SNOW, fire = nearFire(P.x, P.y);
  P.food = Math.max(0, P.food - dt * 0.3);
  let dw = 0;
  if (fire) dw = 6;
  else if (clock.night) dw = cold ? -1.6 : -0.9;
  else dw = cold ? -0.7 : 1.4;
  if (dw < 0 && P.cloak) dw *= 0.5;
  P.warm = clamp(P.warm + dw * dt, 0, 100);
  if (P.food <= 0 || P.warm <= 0) { P.hp -= dt * 2.2; if (P.hp <= 0) die(); }
  else if (P.food > 50 && P.warm > 40) P.hp = Math.min(100, P.hp + dt * (fire ? 2 : 0.5));
}
function die() {
  if (P.dead) return;
  P.dead = true; P.hp = 0;
  const lostW = Math.floor(P.inv.wood / 2), lostS = Math.floor(P.inv.stone / 2);
  P.inv.wood -= lostW; P.inv.stone -= lostS; renderInv();
  $('#deadMsg').textContent = lostW + lostS ? `You dropped ${lostW} wood and ${lostS} stone.` : 'Nothing was lost.';
  $('#dead').classList.add('on'); burst(P.x, P.y - 6, P.scarf[0], 20, 60, 0.8);
}
$('#respawn').addEventListener('click', () => {
  Object.assign(P, { x: world.spawn.x, y: world.spawn.y + 18, hp: 100, food: Math.max(P.food, 60), warm: Math.max(P.warm, 70), dead: false, iT: 2 });
  cam.x = P.x; cam.y = P.y; enemies = enemies.filter(e => dist(e, P) > 140); $('#dead').classList.remove('on');
});

/* ---------- use, eat, craft ---------- */
function useTarget() {
  let t = null;
  nearObjects(P.x, P.y, 28, o => { if (o.type === 'bell' && Math.hypot(o.x - P.x, o.y - P.y) < 26) t = o; });
  return t;
}
function use() {
  if (P.dead) return;
  const t = useTarget();
  if (t) { if (boss) toast('The Hollow is already here.'); else summonBoss('You rang the Hollow Bell. Something answers.'); return; }
  if (P.inv.berry > 0) { P.inv.berry--; P.food = Math.min(100, P.food + 14); P.hp = Math.min(100, P.hp + 3); float(P.x, P.y - 20, '+14 food', '#a9b6ff'); }
  else if (P.inv.gel > 0) { P.inv.gel--; P.food = Math.min(100, P.food + 8); float(P.x, P.y - 20, '+8 food', '#5fd6c4'); }
  else toast('Nothing to eat. Hit bushes for frostberries.');
  renderInv();
}
const RECIPES = [
  { id: 'fire', name: 'Campfire', note: 'Warmth and light. Shades keep away.', cost: { wood: 6, stone: 3 } },
  { id: 'bandage', name: 'Bandage', note: 'Heal 35 HP now.', cost: { berry: 3, gel: 2 } },
  { id: 'blade2', name: 'Spark Blade', note: 'Sword damage 2 to 3.', cost: { stone: 12, essence: 6 }, once: () => P.blade >= 2 },
  { id: 'cloak', name: 'Storm Cloak', note: 'Lose warmth at half speed, storm charges faster.', cost: { gel: 8, essence: 8, wood: 4 }, once: () => P.cloak },
  { id: 'blade3', name: 'Stormglass Blade', note: 'Damage 4, storm chains 2 more foes. Needs the Hollow’s charm.', cost: { lantern: 1, essence: 15 }, once: () => P.blade >= 3, need: () => P.blade >= 2 },
];
function canCraft(r) { return Object.entries(r.cost).every(([k, v]) => (P.inv[k] || 0) >= v) && !(r.once && r.once()) && !(r.need && !r.need()); }
function craft(id) {
  const r = RECIPES.find(r => r.id === id); if (!canCraft(r)) return;
  for (const [k, v] of Object.entries(r.cost)) P.inv[k] -= v;
  if (id === 'fire') {
    const f = { x: P.x + Math.cos(P.angle) * 14, y: P.y + Math.sin(P.angle) * 10 + 2, type: 'fire', r: 5, solid: true };
    fires.push(f); world.add(f);
    if (fires.length > 3) { const old = fires.shift(); old.down = true; old.gone = true; }
    toast('Campfire lit. Stand near it to get warm.'); toggleBag(false);
  }
  if (id === 'bandage') { P.hp = Math.min(100, P.hp + 35); float(P.x, P.y - 20, '+35 HP', '#3ddc84'); }
  if (id === 'blade2') { P.blade = 2; toast('Spark Blade forged.'); }
  if (id === 'cloak') { P.cloak = true; toast('Storm Cloak woven.'); }
  if (id === 'blade3') { P.blade = 3; toast('Stormglass Blade: the storm answers you now.'); flash = 0.4; }
  renderInv(); renderBag(); save();
}
function toggleBag(open) {
  const b = $('#bag'), on = open ?? !b.classList.contains('open');
  b.classList.toggle('open', on); paused = on; if (on) renderBag();
}
const ICON_URL = {}; for (const k of Object.keys(ITEM_NAMES)) ICON_URL[k] = icon(k).toDataURL();
function renderInv() {
  $('#inv').innerHTML = ['wood', 'stone', 'berry', 'gel', 'essence'].map(k => `<span class="slot"><img src="${ICON_URL[k]}" alt="${ITEM_NAMES[k]}"><b>${P.inv[k] || 0}</b></span>`).join('')
    + (P.inv.lantern ? `<span class="slot gold"><img src="${ICON_URL.lantern}" alt="Hollow charm"><b>${P.inv.lantern}</b></span>` : '');
}
function renderBag() {
  $('#bagItems').innerHTML = Object.keys(ITEM_NAMES).map(k => `<div class="item"><img src="${ICON_URL[k]}" alt=""><span>${ITEM_NAMES[k]}</span><b>${P.inv[k] || 0}</b></div>`).join('');
  $('#bagGear').textContent = `Sword: ${['', 'Old Blade', 'Spark Blade', 'Stormglass Blade'][P.blade]} · Cloak: ${P.cloak ? 'Storm Cloak' : 'none'} · Slain: ${P.kills} · Hollows: ${P.bossKills}`;
  $('#recipes').innerHTML = RECIPES.map(r => {
    const done = r.once && r.once(), locked = r.need && !r.need();
    const cost = Object.entries(r.cost).map(([k, v]) => `<span class="${(P.inv[k] || 0) >= v ? '' : 'short'}"><img src="${ICON_URL[k]}" alt="">${P.inv[k] || 0}/${v}</span>`).join('');
    return `<div class="recipe ${done ? 'done' : ''}"><div><b>${r.name}</b><small>${r.note}</small><div class="cost">${cost}</div></div>
      <button data-craft="${r.id}" ${canCraft(r) ? '' : 'disabled'}>${done ? 'Owned' : locked ? 'Locked' : 'Craft'}</button></div>`;
  }).join('');
}
$('#recipes').addEventListener('click', e => { const b = e.target.closest('[data-craft]'); if (b) craft(b.dataset.craft); });

/* ---------- enemies ---------- */
function walkable(x, y) { const t = world.tileAt(x, y); return t === GRASS || t === FOREST || t === SNOW || t === SHORE; }
function spawnEnemies(dt) {
  spawnT -= dt; if (spawnT > 0) return; spawnT = 1;
  const near = k => enemies.filter(e => e.kind === k && dist(e, P) < 300).length;
  const tryAt = kind => {
    for (let i = 0; i < 6; i++) {
      const a = rand(0, 7), d = rand(150, 230), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
      if (!walkable(x, y) || Math.hypot(x - world.spawn.x, y - world.spawn.y) < 90 || nearFire(x, y, 70)) continue;
      const hp = kind === 'slime' ? 4 : 6 + Math.floor(clock.day / 3);
      enemies.push({ kind, x, y, hp, max: hp, t: rand(0, 2), hit: 0, kx: 0, ky: 0, fade: kind === 'shade' ? 0 : 1, hop: 0 }); return;
    }
  };
  if (near('slime') < (clock.night ? 3 : 7)) tryAt('slime');
  if (clock.night && near('shade') < 3 + Math.min(clock.day, 6)) tryAt('shade');
}
function updateEnemies(dt) {
  for (const e of enemies) {
    e.t += dt; e.hit = Math.max(0, e.hit - dt);
    if (e.kx || e.ky) { move(e, e.kx * dt, e.ky * dt, 3); e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt); if (Math.abs(e.kx) + Math.abs(e.ky) < 2) e.kx = e.ky = 0; }
    // the nearest living person is the target: you, or a sim player
    let tgt = P.dead ? null : P, td = tgt ? dist(e, P) : 1e9;
    for (const b of bots) { const d = dist(e, b); if (d < td - 20) { td = d; tgt = b; } }
    if (e.kind === 'slime') {
      e.hop -= dt;
      if (e.hop <= 0) { e.hop = rand(0.9, 1.4); const a = tgt && td < 110 ? Math.atan2(tgt.y - e.y, tgt.x - e.x) : rand(0, 7); e.vx = Math.cos(a) * 42; e.vy = Math.sin(a) * 42; e.air = 0.35; }
      if (e.air > 0) { e.air -= dt; move(e, e.vx * dt, e.vy * dt, 3); }
      if (tgt === P && td < 8) hurt(7, e.x, e.y);
    } else {
      if (!clock.night || e.dying) { e.dying = true; e.fade -= dt * 0.8; if (e.fade <= 0) { e.dead = true; burst(e.x, e.y - 6, '#4f88bd', 6, 20, 0.6, -30); } continue; }
      e.fade = Math.min(1, e.fade + dt);
      if (tgt && td < 160) {
        let a = Math.atan2(tgt.y - e.y, tgt.x - e.x) + Math.sin(e.t * 3) * 0.5;
        const sp = 34 + clock.day;
        let nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt;
        if (nearFire(nx, ny, 54)) { a += Math.PI; nx = e.x + Math.cos(a) * sp * dt; ny = e.y + Math.sin(a) * sp * dt; } // fire repels shades
        e.x = nx; e.y = ny;
        if (tgt === P && td < 9) hurt(11, e.x, e.y);
      }
    }
    if (dist(e, P) > 420) e.dead = true;
  }
  enemies = enemies.filter(e => !e.dead);
}

/* ---------- sim players ---------- */
function updateBots(dt) {
  for (const b of bots) {
    b.t += dt; b.atkT -= dt; b.sayT -= dt; b.chatT -= dt;
    if (b.chatT <= 0) { b.chatT = rand(25, 55); botSay(b, pick(clock.night ? LINES.dusk.concat(LINES.idle) : LINES.idle)); }
    let goal = null, swing = null;
    if (boss && boss.phase === 'fight' && Math.hypot(boss.x - b.x, boss.y - b.y) < 500) {
      const a = bots.indexOf(b) / bots.length * Math.PI * 2 + time * 0.2;
      goal = { x: boss.x + Math.cos(a) * 34, y: boss.y + 8 + Math.sin(a) * 16 };
      if (Math.hypot(boss.x - b.x, boss.y - b.y) < 50) swing = () => hitBoss(1, true);
    } else {
      let foe = null, fd = 90; for (const e of enemies) { const d = dist(e, b); if (d < fd) { fd = d; foe = e; } }
      if (foe) { goal = { x: foe.x, y: foe.y }; if (fd < 14) swing = () => damage(foe, 1, Math.atan2(foe.y - b.y, foe.x - b.x)); }
      else {
        if (clock.night) b.home = { x: world.spawn.x + Math.cos(b.t * 0.05 + b.name.length) * 30, y: world.spawn.y + 22 + Math.sin(b.t * 0.05 + b.name.length) * 16 };
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 4 || b.t > 8) {
          b.t = 0; const a = rand(0, 7), r = clock.night ? rand(0, 16) : rand(20, 110);
          b.tx = b.home.x + Math.cos(a) * r; b.ty = b.home.y + Math.sin(a) * r;
          if (!clock.night && Math.random() < 0.35) b.chop = rand(2, 4); // stand and chop for a bit
        }
        goal = { x: b.tx, y: b.ty };
      }
    }
    if (b.chop > 0 && !swing && !boss) { b.chop -= dt; b.moving = false; if (b.atkT <= 0) { b.atkT = 0.7; slashes.push({ x: b.x, y: b.y - 6, a: DIRS[b.face], life: 0.16, max: 0.16, by: b }); } continue; }
    const d = Math.hypot(goal.x - b.x, goal.y - b.y);
    b.moving = d > (swing ? 10 : 3);
    if (b.moving) {
      const a = Math.atan2(goal.y - b.y, goal.x - b.x);
      if (!move(b, Math.cos(a) * 50 * dt, Math.sin(a) * 50 * dt)) b.t = 99;
      b.face = faceAngle(a); b.walk += dt * 8;
    }
    if (swing && b.atkT <= 0) {
      b.atkT = rand(0.5, 0.9); const a = boss ? Math.atan2(boss.y - 22 - b.y, boss.x - b.x) : DIRS[b.face];
      b.face = faceAngle(a); slashes.push({ x: b.x, y: b.y - 6, a, life: 0.16, max: 0.16, by: b }); swing();
    }
  }
}

/* ---------- clock ---------- */
function darkness(t) {
  if (t < 0.05) return 0.8 * (1 - t / 0.05);
  if (t < 0.6) return 0;
  if (t < 0.68) return 0.8 * (t - 0.6) / 0.08;
  return 0.8;
}
function updateClock(dt) {
  clock.t += dt / DAY;
  if (clock.t >= 1) {
    clock.t -= 1; clock.day++;
    toast(`Dawn. Day ${clock.day}.`); chat('', `Day ${clock.day} begins.`, 'sys');
  }
  const night = clock.t > 0.64 || clock.t < 0.03;
  if (night && !clock.night) {
    toast(clock.day % 3 === 0 ? 'A heavy night. The Hollow stirs in the north...' : 'Night falls. Shades are waking.');
    chat('', 'Night falls.', 'sys'); setTimeout(() => botSay(pick(bots), pick(LINES.dusk)), 1500);
    if (clock.day % 3 === 0) setTimeout(() => summonBoss('Night ' + clock.day + ': the Hollow comes for the light.'), 6000);
  }
  clock.night = night;
}

/* ---------- update ---------- */
function update(dt) {
  time += dt;
  if (!P.dead) {
    const [kx, ky] = readKeys();
    let ix = input.x + kx, iy = input.y + ky; const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }
    P.moving = mag > 0.15 || P.dashT > 0;
    if (mag > 0.15 && P.atkT <= 0) { P.angle = Math.atan2(iy, ix); P.face = faceAngle(P.angle); }
    let sp = 62 * (P.atkT > 0 ? 0.45 : 1);
    if (P.dashT > 0) { sp = 200; ix = Math.cos(P.dashA); iy = Math.sin(P.dashA); P.dashT -= dt; if (Math.random() < 0.7) parts.push({ x: P.x, y: P.y - 6, vx: 0, vy: 0, life: 0.2, max: 0.2, col: 'ghost', grav: 0, face: P.face }); }
    else if (mag <= 0.15) { ix = iy = 0; }
    move(P, ix * sp * dt, iy * sp * dt);
    if (P.moving) P.walk += dt * 8;
    P.atkT -= dt; P.atkCd -= dt; P.dashCd -= dt; P.iT -= dt; P.hurtFlash -= dt;
    if (holdAtk || keys.Space || keys.KeyJ) attack();
    updateSurvival(dt);
  }
  // scarf trail
  P.trail.unshift({ x: P.x, y: P.y }); if (P.trail.length > 10) P.trail.pop();
  for (const b of bots) { b.trail.unshift({ x: b.x, y: b.y }); if (b.trail.length > 10) b.trail.pop(); }

  updateClock(dt); spawnEnemies(dt); updateEnemies(dt); updateBots(dt);
  if (boss) updateBoss(dt);
  for (const o of orbs) {
    o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;
    if (!P.dead && Math.hypot(o.x - P.x, o.y - (P.y - 6)) < 6) { hurt(9, o.x, o.y); o.life = 0; burst(o.x, o.y, '#7be08f', 6, 30); }
  }
  orbs = orbs.filter(o => o.life > 0);
  for (const t of teles) { t.t -= dt; if (t.t <= 0) { shake = 6; burst(t.x, t.y, '#3f74a8', 18, 80, 0.6); burst(t.x, t.y, '#7be08f', 8, 50); if (Math.hypot(P.x - t.x, P.y - t.y) < t.r) hurt(22, t.x, t.y); } }
  teles = teles.filter(t => t.t > 0);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
  for (const b of bolts) b.life -= dt; bolts = bolts.filter(b => b.life > 0);
  for (const t of texts) { t.y -= dt * 18; t.life -= dt; } texts = texts.filter(t => t.life > 0);
  for (const s of slashes) s.life -= dt; slashes = slashes.filter(s => s.life > 0);
  // regrowth
  for (const o of world.objects) {
    if (o.wob > 0) o.wob -= dt;
    if (o.regrow > 0) { o.regrow -= dt; if (o.regrow <= 0) { if (o.type === 'bush') { o.berries = 3; } else if (!o.gone && Math.hypot(o.x - P.x, o.y - P.y) > 60) { o.down = false; o.hp = o.max; } else o.regrow = 5; } }
  }
  // snow drifts down on cold ground and at night
  const cold = world.tileAt(P.x, P.y) === SNOW;
  if (flakes.length < (cold ? 70 : clock.night ? 25 : 8)) flakes.push({ x: rand(0, VW), y: -2, vy: rand(10, 22), vx: rand(-6, 2), ph: rand(0, 7) });
  for (const f of flakes) { f.y += f.vy * dt; f.x += (f.vx + Math.sin(time * 1.5 + f.ph) * 6) * dt; }
  flakes = flakes.filter(f => f.y < VH + 2);

  shake = Math.max(0, shake - dt * 18); flash = Math.max(0, flash - dt * 2.5);
  const k = 1 - Math.exp(-dt * 8); cam.x += (P.x - cam.x) * k; cam.y += (P.y - 10 - cam.y) * k;
  // send my state to other tabs ten times a second
  net.tick(dt);
  if ((netT -= dt) <= 0) { netT = 0.1; net.post({ t: 'state', name: P.name, x: Math.round(P.x), y: Math.round(P.y), face: P.face, moving: P.moving, atk: P.atkT > 0, scarf: P.scarf, dead: P.dead }); }
  if ((saveT -= dt) <= 0) { saveT = 5; save(); }
  hud();
}
let netT = 0;
const peerArt = new Map();

/* ---------- draw ---------- */
function frameOf(e) { return e.moving ? 1 + (Math.floor(e.walk) % 2) : 0; }
function drawScarf(e, ox, oy, col) {
  const tr = e.trail, nx = e.x - ox, ny = e.y - 10 - oy;
  let px = nx, py = ny;
  for (let i = 1; i < 6; i++) {
    const back = tr[Math.min(tr.length - 1, i * 2)] || e;
    const wind = Math.sin(time * 7 + i * 0.9) * i * 0.45;
    const qx = nx + (back.x - e.x) * 1.4 - i * 1.1 + wind * 0.3, qy = ny + (back.y - e.y) * 1.4 + wind + i * 0.5;
    vx.fillStyle = i > 3 ? col[1] : col[0]; pline(vx, px, py, qx, qy, i > 3 ? 1 : 2); px = qx; py = qy;
  }
}
function drawPerson(e, art, ox, oy, opts = {}) {
  const fr = art[e.face][frameOf(e)], bob = e.moving && Math.floor(e.walk) % 2 ? -1 : 0;
  const x = Math.round(e.x - 6 - ox), y = Math.round(e.y - 16 - oy + bob);
  vx.fillStyle = 'rgba(10,20,40,.28)'; vx.fillRect(x + 2, Math.round(e.y - oy) - 1, 8, 2);
  if (e.face !== 'up') drawScarf(e, ox, oy, art.scarf);
  if (opts.ghost) vx.globalAlpha = 0.35;
  vx.drawImage(opts.flash ? art.flash[e.face][frameOf(e)] : fr, x, y);
  vx.globalAlpha = 1;
  if (e.face === 'up') drawScarf(e, ox, oy, art.scarf);
}
function drawSlash(s, ox, oy) {
  const u = 1 - s.life / s.max, a0 = s.a - 1.3, a1 = s.a + 1.3, cur = a0 + (a1 - a0) * Math.min(1, u * 1.6);
  const cx = s.x - ox, cy = s.y - oy, big = s.by === P && P.blade >= 2;
  // the blade itself
  vx.fillStyle = '#e8f3ff'; pline(vx, cx + Math.cos(cur) * 4, cy + Math.sin(cur) * 4, cx + Math.cos(cur) * 15, cy + Math.sin(cur) * 15, 1);
  vx.fillStyle = '#c9893f'; pline(vx, cx + Math.cos(cur) * 2, cy + Math.sin(cur) * 2, cx + Math.cos(cur) * 4, cy + Math.sin(cur) * 4, 2);
  // the arc behind it
  for (let a = a0; a < cur; a += 0.12) {
    const f = (a - a0) / (cur - a0 + 0.001), r = 13 + f * 3;
    vx.fillStyle = f > 0.7 ? '#ffffff' : big ? '#8fd3ff' : '#cfe0f2';
    vx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), f > 0.5 ? 2 : 1, f > 0.5 ? 2 : 1);
  }
  if (big && Math.random() < 0.5) { vx.fillStyle = '#bfe6ff'; vx.fillRect(Math.round(cx + Math.cos(cur) * rand(8, 16)), Math.round(cy + Math.sin(cur) * rand(8, 16)), 1, 1); }
}
function drawFire(f, ox, oy) {
  const x = Math.round(f.x - ox), y = Math.round(f.y - oy);
  vx.fillStyle = '#6b7789'; for (const [a, b] of [[-5, 0], [4, 0], [-3, 2], [2, 2], [-1, -1]]) vx.fillRect(x + a, y + b, 2, 2);
  vx.fillStyle = '#5a3b26'; vx.fillRect(x - 4, y - 1, 8, 2); vx.fillStyle = '#7a5236'; vx.fillRect(x - 2, y - 2, 5, 1);
  for (let i = 0; i < 7; i++) {
    const h = 3 + ((Math.sin(time * 13 + i * 2.1) + 1) * 2.5) | 0, fx = x - 3 + i;
    vx.fillStyle = '#ff6a2b'; vx.fillRect(fx, y - 2 - h, 1, h);
    if (h > 3) { vx.fillStyle = '#ffb347'; vx.fillRect(fx, y - 1 - h + 2, 1, h - 3); }
    if (h > 5 && i > 1 && i < 5) { vx.fillStyle = '#fff1b8'; vx.fillRect(fx, y - 3, 1, 2); }
  }
  if (Math.random() < 0.15) parts.push({ x: f.x + rand(-2, 2), y: f.y - 6, vx: rand(-4, 4), vy: -20, life: 0.8, max: 0.8, col: '#ffb347', grav: 0, sz: 1 });
}
function drawShrine(o, ox, oy) {
  const x = Math.round(o.x - ox), y = Math.round(o.y - oy);
  vx.fillStyle = 'rgba(10,20,40,.3)'; vx.fillRect(x - 10, y - 1, 20, 3);
  vx.fillStyle = '#5e6a80'; vx.fillRect(x - 10, y - 4, 20, 4); vx.fillStyle = '#848fa3'; vx.fillRect(x - 9, y - 5, 18, 2);
  vx.fillStyle = '#3b4456'; vx.fillRect(x - 5, y - 26, 10, 22); vx.fillStyle = '#6f7b90'; vx.fillRect(x - 4, y - 26, 3, 21);
  vx.fillStyle = '#2b3242'; vx.fillRect(x - 6, y - 28, 12, 3);
  const g = 0.6 + Math.sin(time * 2) * 0.4; vx.fillStyle = `rgba(123,224,143,${g})`; vx.fillRect(x - 1, y - 21, 2, 7); vx.fillRect(x - 3, y - 18, 6, 1);
}
function drawBell(o, ox, oy) {
  const x = Math.round(o.x - ox), y = Math.round(o.y - oy), sw = boss ? Math.round(Math.sin(time * 9) * 1.5) : 0;
  vx.fillStyle = '#3c271a'; vx.fillRect(x - 7, y - 22, 2, 22); vx.fillRect(x + 6, y - 22, 2, 22); vx.fillRect(x - 8, y - 23, 17, 2);
  vx.fillStyle = '#c99a3a'; vx.fillRect(x - 3 + sw, y - 18, 7, 6); vx.fillRect(x - 4 + sw, y - 13, 9, 2); vx.fillStyle = '#f2c65a'; vx.fillRect(x - 2 + sw, y - 17, 2, 4);
  vx.fillStyle = '#3c271a'; vx.fillRect(x + sw, y - 11, 1, 2);
}
function draw() {
  const sx = shake ? rand(-shake, shake) : 0, sy = shake ? rand(-shake, shake) : 0;
  const ox = Math.round(cam.x - VW / 2 + sx), oy = Math.round(cam.y - VH / 2 + sy);
  vx.fillStyle = '#27497d'; vx.fillRect(0, 0, VW, VH);
  vx.drawImage(ground, ox, oy, VW, VH, 0, 0, VW, VH);
  // water shimmer
  for (let i = 0; i < 14; i++) { const wx = ox + ((i * 97 + Math.floor(time * 2) * 31) % VW), wy = oy + ((i * 53 + Math.floor(time * 2) * 17) % VH); if (solidTile(world.tileAt(wx, wy))) { vx.fillStyle = '#8fb8e6'; vx.fillRect(wx - ox, wy - oy, 3, 1); } }
  // telegraphs on the ground
  for (const t of teles) {
    const u = 1 - t.t / t.max; vx.fillStyle = `rgba(123,224,143,${0.15 + u * 0.25})`;
    for (let a = 0; a < 6.28; a += 0.1) vx.fillRect(Math.round(t.x - ox + Math.cos(a) * t.r), Math.round(t.y - oy + Math.sin(a) * t.r * 0.55), 2, 1);
    vx.beginPath(); vx.ellipse(t.x - ox, t.y - oy, t.r * u, t.r * u * 0.55, 0, 0, 7); vx.fill();
  }
  // everything with a y position, sorted
  const list = [];
  const inView = (x, y, m = 40) => x > ox - m && x < ox + VW + m && y > oy - m && y < oy + VH + m * 2;
  const i0 = Math.max(0, Math.floor(ox / T) - 2), i1 = Math.min(N - 1, Math.floor((ox + VW) / T) + 2);
  const j0 = Math.max(0, Math.floor(oy / T) - 2), j1 = Math.min(N - 1, Math.floor((oy + VH) / T) + 3);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const o of world.grid[j * N + i]) if (!o.gone) list.push({ y: o.y, o });
  for (const e of enemies) if (inView(e.x, e.y)) list.push({ y: e.y, e });
  for (const b of bots) if (inView(b.x, b.y)) list.push({ y: b.y, b });
  for (const [, p] of net.peers) if (inView(p.rx, p.ry)) list.push({ y: p.ry, p });
  if (!P.dead) list.push({ y: P.y, me: true });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) {
    if (it.o) {
      const o = it.o, x = Math.round(o.x - ox), y = Math.round(o.y - oy), w = o.wob > 0 ? Math.round(Math.sin(o.wob * 60)) : 0;
      if (o.type === 'tree') { if (o.down) vx.drawImage(ART.stump, x - 3, y - 3); else vx.drawImage((o.snowy ? ART.pineSnow : ART.pine)[o.v], x - 9 + w, y - 28); }
      else if (o.type === 'rock') { if (!o.down) vx.drawImage(o.snowy ? ART.rockSnow : ART.rock, x - 7 + w, y - 9); }
      else if (o.type === 'bush') vx.drawImage(o.berries ? ART.bush : ART.bushBare, x - 6 + w, y - 9);
      else if (o.type === 'fire') drawFire(o, ox, oy);
      else if (o.type === 'shrine') drawShrine(o, ox, oy);
      else if (o.type === 'bell') drawBell(o, ox, oy);
    } else if (it.e) {
      const e = it.e, x = Math.round(e.x - ox), y = Math.round(e.y - oy);
      if (e.kind === 'slime') {
        const air = e.air > 0 ? Math.sin((0.35 - e.air) / 0.35 * Math.PI) * 5 : 0, sq = e.air > 0 ? 0 : Math.sin(e.t * 6) * 0.5;
        vx.fillStyle = 'rgba(10,20,40,.3)'; vx.fillRect(x - 4, y - 1, 8, 2);
        vx.drawImage(e.hit > 0 ? ART.slimeHit : ART.slime, x - 5, Math.round(y - 8 - air + sq));
      } else {
        vx.globalAlpha = Math.max(0, e.fade) * 0.92;
        const bob = Math.round(Math.sin(e.t * 3) * 2);
        vx.drawImage(e.hit > 0 ? ART.shadeHit : ART.shade, x - 6, y - 18 + bob); vx.globalAlpha = 1;
      }
    } else if (it.b) drawPerson(it.b, it.b.art, ox, oy);
    else if (it.p) {
      const p = it.p; let art = peerArt.get(p.id); if (!art) { art = heroSprites(p.scarf || ['#d8403a', '#8f2430']); peerArt.set(p.id, art); }
      const e = { x: p.rx, y: p.ry, face: p.face || 'down', moving: p.moving, walk: time * 8, trail: [] };
      drawPerson(e, art, ox, oy, { ghost: p.dead });
      if (p.atk) slashes.push({ x: p.rx, y: p.ry - 6, a: DIRS[p.face || 'down'], life: 0.05, max: 0.16, by: p });
    } else if (it.me) {
      if (!(P.iT > 0 && Math.floor(time * 20) % 2)) drawPerson(P, heroArt, ox, oy, { flash: P.hurtFlash > 0 });
    }
  }
  // dash ghosts
  for (const p of parts) if (p.col === 'ghost') { vx.globalAlpha = p.life / p.max * 0.4; vx.drawImage(heroArt.flash[p.face][0], Math.round(p.x - 6 - ox), Math.round(p.y - 10 - oy)); vx.globalAlpha = 1; }
  for (const s of slashes) drawSlash(s, ox, oy);
  for (const o of orbs) { const x = Math.round(o.x - ox), y = Math.round(o.y - oy); vx.fillStyle = '#2c8a4a'; vx.fillRect(x - 2, y - 2, 5, 5); vx.fillStyle = '#7be08f'; vx.fillRect(x - 1, y - 2, 3, 5); vx.fillRect(x - 2, y - 1, 5, 3); vx.fillStyle = '#e9fff0'; vx.fillRect(x, y - 1, 1, 1); }
  for (const p of parts) if (p.col !== 'ghost') { vx.globalAlpha = Math.min(1, p.life / p.max * 1.5); vx.fillStyle = p.col; vx.fillRect(Math.round(p.x - ox), Math.round(p.y - oy), p.sz, p.sz); }
  vx.globalAlpha = 1;

  // night: darkness with stepped pools of light cut out of it
  const dk = darkness(clock.t) + (boss ? 0.1 : 0);
  if (dk > 0.01) {
    lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, VW, VH);
    lx.fillStyle = `rgba(8,12,34,${dk})`; lx.fillRect(0, 0, VW, VH);
    lx.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { for (const [k, a] of [[1, 0.3], [0.78, 0.55], [0.56, 1]]) { lx.fillStyle = `rgba(0,0,0,${a})`; lx.beginPath(); lx.arc(Math.round(x - ox), Math.round(y - oy), r * k, 0, 7); lx.fill(); } };
    hole(P.x, P.y - 6, 30 + (P.blade >= 2 ? 6 : 0));
    for (const f of fires) hole(f.x, f.y - 4, 58 + Math.sin(time * 9 + f.x) * 2);
    hole(world.spawn.x, world.spawn.y - 10, 46);
    for (const b of bots) if (inView(b.x, b.y)) hole(b.x, b.y - 6, 18);
    for (const o of orbs) hole(o.x, o.y, 12);
    for (const b of bolts) hole(b.x1, b.y1, 40);
    if (boss) hole(boss.x, boss.y - 46, 22);
    vx.drawImage(lights, 0, 0);
    // warm firelight
    vx.globalCompositeOperation = 'lighter';
    for (const f of fires) { vx.fillStyle = `rgba(255,120,40,${0.07 * dk})`; vx.beginPath(); vx.arc(f.x - ox, f.y - 4 - oy, 40, 0, 7); vx.fill(); }
    vx.globalCompositeOperation = 'source-over';
  }
  if (clock.t > 0.56 && clock.t < 0.68) { vx.fillStyle = `rgba(255,120,70,${0.08 * Math.sin((clock.t - 0.56) / 0.12 * Math.PI)})`; vx.fillRect(0, 0, VW, VH); }
  if (boss) drawBoss(ox, oy); // the Hollow is a spirit: it glows through the dark
  for (const b of bolts) drawBolt(vx, b, ox, oy, b.life / b.max > 0.5 || Math.random() < 0.7 ? 1 : 0.3);
  vx.fillStyle = '#f2f7ff'; for (const f of flakes) vx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
  if (flash > 0) { vx.fillStyle = `rgba(220,240,255,${flash * 0.6})`; vx.fillRect(0, 0, VW, VH); }
  if (P.hurtFlash > 0) { vx.fillStyle = `rgba(255,40,60,${P.hurtFlash * 0.6})`; vx.fillRect(0, 0, VW, VH); }

  // crisp text layer
  ux.clearRect(0, 0, ui.width, ui.height);
  const sc = S * DPR, toS = (x, y) => [(x - ox) * sc, (y - oy) * sc];
  ux.textAlign = 'center'; ux.textBaseline = 'bottom'; ux.lineJoin = 'round';
  const label = (x, y, txt, col, size = 11, stroke = '#0b1020') => { ux.font = `600 ${size * DPR}px "Pixelify Sans", monospace`; ux.lineWidth = 3 * DPR; ux.strokeStyle = stroke; ux.strokeText(txt, x, y); ux.fillStyle = col; ux.fillText(txt, x, y); };
  for (const b of bots) if (inView(b.x, b.y)) {
    const [x, y] = toS(b.x, b.y - 18); label(x, y, b.name, '#cfe0f2', 10);
    if (b.sayT > 0) bubble(x, y - 13 * DPR, b.say);
  }
  for (const [, p] of net.peers) { const [x, y] = toS(p.rx, p.ry - 18); label(x, y, '● ' + (p.name || 'Wanderer'), '#3ddc84', 10); }
  if (!P.dead) { const [x, y] = toS(P.x, P.y - 18); label(x, y, P.name || 'You', '#ffe08a', 10); }
  const ut = useTarget();
  if (ut && !boss) { const [x, y] = toS(ut.x, ut.y - 26); label(x, y, 'Ring the bell (Use)', '#7be08f', 10); }
  for (const t of texts) { const [x, y] = toS(t.x, t.y); ux.globalAlpha = Math.min(1, t.life * 2); label(x, y, t.text, t.col, t.big ? 15 : 10); ux.globalAlpha = 1; }
}
function bubble(x, y, txt) {
  ux.font = `500 ${10 * DPR}px "Pixelify Sans", monospace`;
  const w = ux.measureText(txt).width + 12 * DPR, h = 16 * DPR;
  ux.fillStyle = 'rgba(244,247,251,.95)'; ux.fillRect(x - w / 2, y - h, w, h); ux.fillRect(x - 2 * DPR, y, 4 * DPR, 3 * DPR);
  ux.fillStyle = '#141a2a'; ux.textBaseline = 'middle'; ux.fillText(txt, x, y - h / 2 + DPR); ux.textBaseline = 'bottom';
}

/* ---------- HUD ---------- */
const mini = $('#mini'), mx = mini.getContext('2d');
let hudT = 0;
function hud() {
  $('#hpBar').style.width = P.hp + '%'; $('#foodBar').style.width = P.food + '%'; $('#warmBar').style.width = P.warm + '%';
  $('#hpBar').parentElement.classList.toggle('low', P.hp < 30);
  $('#foodBar').parentElement.classList.toggle('low', P.food < 20);
  $('#warmBar').parentElement.classList.toggle('low', P.warm < 20);
  const st = $('#bStorm'); st.classList.toggle('ready', P.charge >= 100); st.style.setProperty('--c', P.charge + '%');
  $('#bUse').textContent = useTarget() && !boss ? 'Ring' : 'Eat';
  if (boss) $('#bossHp').style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
  if ((hudT -= 1 / 60) > 0) return; hudT = 0.25;
  const hrs = Math.floor(((clock.t + 0.25) % 1) * 24), night = clock.night;
  $('#clock').innerHTML = `<b>${night ? '☾' : '☀'}</b> Day ${clock.day} · ${String(hrs).padStart(2, '0')}:00`;
  $('#who').textContent = `● ${1 + bots.length + net.peers.size} here`;
  mx.drawImage(miniBase, 0, 0);
  const dot = (x, y, c, s = 3) => { mx.fillStyle = c; mx.fillRect(Math.round(x / T - s / 2), Math.round(y / T - s / 2), s, s); };
  dot(world.spawn.x, world.spawn.y, '#7be08f', 4);
  for (const f of fires) dot(f.x, f.y, '#ffb347', 3);
  for (const b of bots) dot(b.x, b.y, b.art.scarf[0], 3);
  for (const [, p] of net.peers) dot(p.rx, p.ry, '#3ddc84', 3);
  if (boss) dot(boss.x, boss.y, '#7be08f', 6);
  dot(P.x, P.y, '#fff', 4); dot(P.x, P.y, '#d8403a', 2);
}
$('#who').addEventListener('click', () => {
  const peers = [...net.peers.values()].map(p => `${p.name || 'Wanderer'} (another tab)`);
  toast(`You${peers.length ? ', ' + peers.join(', ') : ''} + ${bots.length} simulated players: ${bots.map(b => b.name).join(', ')}. Real online play comes at M3.`, 5000);
});

/* ---------- save ---------- */
function save() {
  if (!started) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, name: P.name, scarf: P.scarf, x: P.x, y: P.y, hp: P.hp, food: P.food, warm: P.warm, inv: P.inv, blade: P.blade, cloak: P.cloak, kills: P.kills, bossKills: P.bossKills, t: clock.t, day: clock.day, fires: fires.map(f => [f.x, f.y]) }));
  } catch {}
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (!s) return false;
    Object.assign(P, { name: s.name, scarf: s.scarf || P.scarf, x: s.x, y: s.y, hp: Math.max(30, s.hp), food: s.food, warm: s.warm, inv: { ...P.inv, ...s.inv }, blade: s.blade, cloak: s.cloak, kills: s.kills || 0, bossKills: s.bossKills || 0 });
    clock.t = s.t; clock.day = s.day;
    for (const [x, y] of s.fires || []) { const f = { x, y, type: 'fire', r: 5, solid: true }; fires.push(f); world.add(f); }
    if (blocked(P.x, P.y, 4)) { P.x = world.spawn.x; P.y = world.spawn.y + 18; }
    return true;
  } catch { return false; }
}
addEventListener('visibilitychange', () => { if (document.hidden) save(); });

/* ---------- start ---------- */
const SCARVES = [['#d8403a', '#8f2430'], ['#47b8ff', '#2a6fb0'], ['#e0b23a', '#9a7420'], ['#b47cff', '#6b44b0'], ['#7be08f', '#3f8f52'], ['#ff7aa8', '#b0456c']];
const had = load();
$('#name').value = P.name || '';
$('#scarves').innerHTML = SCARVES.map((s, i) => `<button data-i="${i}" style="--s:${s[0]}" class="${s[0] === P.scarf[0] ? 'on' : ''}" aria-label="Scarf colour ${i + 1}"></button>`).join('');
$('#scarves').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; P.scarf = SCARVES[b.dataset.i]; heroArt = heroSprites(P.scarf); for (const x of $('#scarves').children) x.classList.toggle('on', x === b); preview(); });
$('#enter').textContent = had ? 'Continue' : 'Enter the realm';
const pv = $('#preview'), pvx = pv.getContext('2d');
function preview() { pvx.clearRect(0, 0, pv.width, pv.height); pvx.imageSmoothingEnabled = false; pvx.drawImage(heroArt.down[0], 0, 0); }
preview();
$('#enter').addEventListener('click', () => {
  P.name = ($('#name').value || '').trim().slice(0, 14) || 'Wanderer-' + net.id.slice(0, 3);
  started = true; $('#start').classList.remove('on'); renderInv(); save();
  chat('', had ? `Welcome back, ${P.name}.` : `${P.name} washed ashore near the shrine.`, 'sys');
  if (!had) setTimeout(() => toast('Hit trees, rocks and bushes to gather. Craft a campfire before night.', 4200), 600);
  setTimeout(() => botSay(bots[0], had ? 'wb ' + P.name : 'hi ' + P.name + '! welcome'), 2500);
});
if (new URLSearchParams(location.search).has('boss')) { setTimeout(() => { $('#enter').click(); summonBoss(); }, 400); }

/* ---------- loop ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (started && !paused) update(dt);
  else { time += dt; net.tick(dt); }
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__game = { P, clock, world, summonBoss, get boss() { return boss; } };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
