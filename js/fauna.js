import { N } from './world.js';
// The city's animals: dogs that trot the park paths and come to say hello, cats that loaf on the pavement and bolt
// if you run at them, pigeons that peck the plaza and burst into the air when anything comes close, and sky dragons
// that circle high over Aozora. Dogs and cats can be petted. Everything lives in pixels like the rest of the world.
export function initFauna(api) {
  const { P, T, sfx, toast, burst, float, world, city, floor, rand, onPet } = api;
  let list = [], key = '', lastP = null;
  const DOG = [['#d98a4a', '#fff4e6'], ['#f0eee8', '#ffffff'], ['#3a3438', '#e8d8c8'], ['#c9a074', '#fff8ee']], CAT = [['#3b3f52', '#f2f0f6', '#5fd6c4'], ['#e8925a', '#fff0e0', '#7ab8ff'], ['#d9d6de', '#ffffff', '#4f9dff'], ['#6a5a50', '#e8d8c8', '#5fd6a0']];
  const DRAGON = [['#3fbfb0', '#2a5f8a', '#bffff0'], ['#b46aff', '#4a2f8a', '#ffd0ff'], ['#ff7a9a', '#8a2f5a', '#fff0f4']];
  const DOGN = ['Mochi', 'Kuro', 'Hachi', 'Sora', 'Pochi', 'Taro'], CATN = ['Tama', 'Yuki', 'Momo', 'Nori', 'Kiki', 'Sumi'];
  const pave = (i, j) => { const w = world(); const k = j * N + i; return w.road && (w.road[k] === 4 || w.road[k] === 2) ? 1 : 0; };
  // a random spot of pavement (or park path) near a point, in pixels
  function spotNear(x, y, r) { for (let n = 0; n < 40; n++) { const a = Math.random() * 6.283, d = Math.random() * r, i = ((x + Math.cos(a) * d) / T) | 0, j = ((y + Math.sin(a) * d) / T) | 0; if (pave(i, j)) return { x: (i + 0.5) * T, y: (j + 0.5) * T }; } return { x, y }; }
  function build() {
    list = []; const C = city(); if (!C) return; const cx = (C.si + 0.5) * T, cy = (C.sj + 0.5) * T, park = { x: cx + C.PITCH * T, y: cy + C.PITCH * T };
    const P2 = C.PITCH * T;
    for (let n = 0; n < 4; n++) { const h = n < 2 ? park : { x: cx + (n === 2 ? -P2 : 0), y: cy + (n === 2 ? 0 : -P2) }, s = spotNear(h.x, h.y, 90), c = DOG[n % DOG.length];
      list.push({ kind: 'dog', name: DOGN[n], col: c, x: s.x, y: s.y, home: h, t: rand(0, 5), seed: n * 1.7, goal: null, wait: rand(1, 4), sit: 0, wag: 0, joy: 0 }); }
    for (let n = 0; n < 5; n++) { const h = [{ x: cx - P2, y: cy - P2 }, { x: cx + P2, y: cy - P2 }, { x: cx - P2, y: cy + P2 }, park, { x: cx, y: cy + P2 }][n], s = spotNear(h.x, h.y, 100), c = CAT[n % CAT.length];
      list.push({ kind: 'cat', name: CATN[n], col: c, x: s.x, y: s.y, home: h, t: rand(0, 5), seed: n * 2.3 + 1, goal: null, wait: rand(2, 8), sit: 1, wag: 0, joy: 0 }); }
    for (const h of [{ x: cx, y: cy }, park, { x: cx + P2 * 0.5, y: cy - P2 * 0.5 }]) for (let n = 0; n < 7; n++) { const s = spotNear(h.x, h.y, 40);
      list.push({ kind: 'pigeon', x: s.x, y: s.y, gx: s.x, gy: s.y, z: 0, vz: 0, t: rand(0, 5), seed: Math.random() * 9, fly: 0, ang: 0, rest: 0 }); }
    DRAGON.forEach((c, n) => list.push({ kind: 'dragon', col: c, cx, cy, r: (26 + n * 9) * T, a: n * 2.1, sp: 0.08 + n * 0.025, z: 22 + n * 5, x: cx, y: cy, t: 0, seed: n * 3, bank: 0, flap: 1 }));
  }
  const near = (e, r) => Math.hypot(e.x - P.x, e.y - P.y) < r;
  function walkTo(e, sp, dt) { const dx = e.goal.x - e.x, dy = e.goal.y - e.y, d = Math.hypot(dx, dy); if (d < 2) { e.goal = null; return true; } const s = Math.min(d, sp * dt); e.x += dx / d * s; e.y += dy / d * s; return false; }
  function tick(dt) {
    const w = world(), k = floor() + ':' + (w && w.seed); if (floor() !== 1) { if (list.length) list = []; key = ''; return; }
    if (k !== key) { key = k; build(); }
    const loud = (P.shotT || 0) > 0, fast = P.car ? Math.abs(P.car.v) > 40 : false, run = lastP && dt > 0 ? Math.hypot(P.x - lastP[0], P.y - lastP[1]) / dt > 95 : false; lastP = [P.x, P.y];
    for (const e of list) {
      e.t += dt; if (e.joy > 0) e.joy -= dt; if (e.wag > 0) e.wag -= dt; if (e.cd > 0) e.cd -= dt;
      if (e.kind === 'dog') {
        if (loud && near(e, 220)) { e.scared = 3; e.goal = spotNear(e.home.x, e.home.y, 120); }
        if (e.scared > 0) { e.scared -= dt; e.sit = 0; if (!e.goal || walkTo(e, 120, dt)) e.goal = spotNear(e.home.x, e.home.y, 120); continue; }
        const dP = Math.hypot(e.x - P.x, e.y - P.y);
        if (dP < 80 && !P.car && !(e.bored > 0)) { e.sit = dP < 36 ? 1 : 0; e.wag = 0.5; e.with = (e.with || 0) + dt; if (e.with > 14) { e.bored = 20; e.with = 0; } if (dP > 34) { e.goal = { x: P.x + (e.x - P.x) / dP * 30, y: P.y + (e.y - P.y) / dP * 26 }; walkTo(e, 70, dt); } continue; }
        if (e.bored > 0) e.bored -= dt;
        if (e.goal) { e.sit = 0; if (walkTo(e, 46, dt)) e.wait = rand(2, 6); }
        else if ((e.wait -= dt) <= 0) e.goal = spotNear(e.home.x, e.home.y, 110); else e.sit = e.wait > 2 ? 1 : 0;
      } else if (e.kind === 'cat') {
        if ((loud && near(e, 200)) || ((run || fast) && near(e, 34))) { if (!e.scared || e.scared < 0) { sfx('deny'); } e.scared = 2.5; e.sit = 0; const a = Math.atan2(e.y - P.y, e.x - P.x); e.goal = spotNear(e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90, 30); }
        if (e.scared > 0) { e.scared -= dt; if (e.goal) walkTo(e, 150, dt); continue; }
        if (e.goal) { e.sit = 0; if (walkTo(e, 28, dt)) e.wait = rand(6, 16); }
        else if ((e.wait -= dt) <= 0) e.goal = spotNear(e.home.x, e.home.y, 90); else e.sit = 1;
      } else if (e.kind === 'pigeon') {
        const scare = near(e, P.car ? 70 : 40) || (loud && near(e, 260));
        if (e.fly <= 0 && scare) { e.fly = rand(5, 9); e.ang = Math.atan2(e.y - P.y, e.x - P.x) + rand(-0.6, 0.6); e.vz = rand(5, 7); if (Math.random() < 0.3) sfx('dash'); }
        if (e.fly > 0) { e.fly -= dt; const s = 70; e.x += Math.cos(e.ang) * s * dt; e.y += Math.sin(e.ang) * s * dt; e.z = Math.min(9, e.z + e.vz * dt); e.ang += Math.sin(e.t * 0.7 + e.seed) * dt * 0.8;
          if (e.fly <= 0) { e.ret = 1; } }
        else if (e.ret) { const dx = e.gx - e.x, dy = e.gy - e.y, d = Math.hypot(dx, dy); if (d < 3) { e.ret = 0; e.z = 0; } else { const s = Math.min(d, 60 * dt); e.x += dx / d * s; e.y += dy / d * s; e.z = Math.max(0, Math.min(e.z, d / 18)); } }
        else { e.z = 0; if (Math.random() < dt * 0.4) { e.x += rand(-4, 4); e.y += rand(-3, 3); } }
      } else if (e.kind === 'dragon') {
        e.a += e.sp * dt; const r = e.r * (1 + Math.sin(e.t * 0.13 + e.seed) * 0.15); e.x = e.cx + Math.cos(e.a) * r; e.y = e.cy + Math.sin(e.a) * r * 0.8; e.bank = -0.6;
        e.flap = 0.55 + Math.max(0, Math.sin(e.t * 0.4 + e.seed)) * 0.6; e.lift = e.z + Math.sin(e.t * 0.5 + e.seed) * 2;
        e.yaw = Math.atan2(-Math.sin(e.a) * r, Math.cos(e.a) * r * 0.8);
      }
    }
  }
  // the nearest dog or cat you can pet
  function pettable() { let best = null, bd = 40; for (const e of list) if ((e.kind === 'dog' || e.kind === 'cat') && !(e.scared > 0)) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; best = e; } } return best; }
  function pet(e) {
    if (!e || e.cd > 0) return; e.cd = 1.2; e.joy = 1.1; e.wag = 3; e.sit = 1; burst(e.x, e.y - 14, '#ff8ad8', 8, 30);
    float(e.x, e.y - 30, '♥', '#ff8ad8'); sfx(e.kind === 'dog' ? 'pickup' : 'ui');
    const lines = e.kind === 'dog' ? [`${e.name} leans into your hand.`, `${e.name} rolls over for belly rubs.`, `${e.name}'s whole back end is wagging.`] : [`${e.name} purrs like a little engine.`, `${e.name} headbutts your knuckles.`, `${e.name} tolerates you. Barely. Lovingly.`];
    toast(lines[(Math.random() * lines.length) | 0], 2200); onPet(e);
  }
  return { tick, pettable, pet, get list() { return list; } };
}
