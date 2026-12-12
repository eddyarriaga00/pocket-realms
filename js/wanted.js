// The law in Aozora: gunfire in the street and reckless driving raise your heat, and heat becomes stars (one to five).
// Officers come on foot, more with every star. From two stars they carry tasers; stand still beside one and you are
// arrested: a fine, a night at the Police HQ and a clean slate. Break their line of sight long enough and the stars
// drain away one by one. You cannot fight the police: run, drive, or hide.
// From three stars a police helicopter joins in: it flies after you and pins you in its searchlight. While you are in
// the beam they can always see you, so you have to outrun it in a car or get under cover before the stars will drain.
// From two stars squad cars join the chase (two from four stars). They drive the street grid with their lights going,
// taking the turns that bring them closest to you, and leave the lanes to close the last stretch. If you are on foot
// they pull up and two officers jump out; if you are driving they ram you.
export function initWanted(api) {
  const { P, T, sfx, siren, toast, banner, burst, float, inCity, spot, hurt, cash, save, hq, teleport, floor, onBust } = api;
  let heat = 0, stars = 0, cops = [], cars = [], carCd = 0, evadeT = 0, seenT = 0, flash = 0, coolT = 0, lastP = null, heli = null; const rotor = api.rotor || (() => {});
  const NAMES = ['Ofc. Tanaka', 'Ofc. Mori', 'Sgt. Hayashi', 'Ofc. Ishii', 'Ofc. Kondo', 'Ofc. Abe', 'Sgt. Ono', 'Ofc. Fujita'];
  const LOOK = i => ({ style: ['short', 'pony', 'bob', 'short'][i % 4], hair: ['ink', 'chestnut', 'ink', 'silver'][i % 4], coat: 'night', eye: '#3b7be0' });
  function crime(amt, why) {
    if (floor() !== 1 || !inCity(P.x, P.y) || P.dead) return; const was = stars; heat = Math.min(5.99, heat + amt); stars = Math.floor(heat); coolT = 0;
    if (stars > was) { flash = 1.2; sfx('bell'); if (was === 0) toast(`🚨 ${why || 'The police are on their way.'}`, 2600); else toast(`🚨 Wanted level ${stars}`, 1800); evadeT = 0; }
  }
  function clear() { heat = 0; stars = 0; for (const c of cops) c.leave = true; for (const c of cars) c.mode = 'leave'; evadeT = 0; siren(0); }
  function bust() {
    const fine = Math.min(P.inv.coin || 0, 30 * stars + 10); P.inv.coin = (P.inv.coin || 0) - fine; const s = stars; clear(); cops = []; cars = [];
    const d = hq(); if (d) teleport(d.x, d.y + 10); banner('BUSTED', `${s} STAR${s > 1 ? 'S' : ''}`, `Fined ${cash(fine)} · released from Aozora Police HQ`, 'boss', 3000); sfx('deny'); onBust(fine); save();
  }
  function spawnCop() { const s = spot(14, 22); if (!s) return; const i = cops.length + ((Math.random() * 8) | 0); cops.push({ x: s.x * T, y: s.y * T, name: NAMES[i % NAMES.length], look: LOOK(i), cd: 1 + Math.random(), hold: 0, cop: true }); }
  // ---- squad cars ----
  // the city's streets as lines in pixels: V[i] run north to south at x = V[i], H[j] run east to west at y = H[j]. A car
  // keeps right: heading +y on a V street it drives at x = V - T, heading -y at V + T; on an H street at y = H + dir * T
  const grid = () => { const C = api.city && api.city(); return C ? { V: C.streets.map(v => (C.si + v) * T), H: C.streets.map(v => (C.sj + v) * T) } : null; };
  const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
  function snap(c, g, tx, ty) { // onto the nearest street, facing the way that heads toward (tx, ty)
    let bv = 0, bh = 0; g.V.forEach((v, i) => { if (Math.abs(c.x - v) < Math.abs(c.x - g.V[bv])) bv = i; }); g.H.forEach((h, j) => { if (Math.abs(c.y - h) < Math.abs(c.y - g.H[bh])) bh = j; });
    c.vert = Math.abs(c.x - g.V[bv]) <= Math.abs(c.y - g.H[bh]); c.li = c.vert ? bv : bh; c.dir = (c.vert ? ty - c.y : tx - c.x) >= 0 ? 1 : -1; c.plan = null; c.mode = c.mode === 'leave' ? 'leave' : 'lane';
  }
  function spawnCar(g) { 
    const s = api.roadSpot ? api.roadSpot(16, 24) : spot(16, 24); if (!s) return; const c = { x: s.x * T, y: s.y * T, v: 0, a: 0, mode: 'lane', ramCd: 0, hitCd: 0, deployed: false, t: 0, id: Math.random() };
    snap(c, g, P.x, P.y); c.a = c.vert ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2); cars.push(c);
  }
  // at junction k on the street it is driving, pick straight on, left or right: whichever next block passes closest to you
  function decide(c, g, k, tx, ty) {
    const A = c.vert ? g.H : g.V, B = c.vert ? g.V : g.H, at = (i, j) => c.vert ? [B[i], A[j]] : [A[j], B[i]], [jx, jy] = at(c.li, k), opts = [];
    if (A[k + c.dir] !== undefined) opts.push({ e: 0, n: at(c.li, k + c.dir) });
    for (const e of [-1, 1]) if (B[c.li + e] !== undefined) opts.push({ e, n: at(c.li + e, k) });
    let best = null, bs = 1e9; for (const o of opts) { const sc = segD(tx, ty, jx, jy, o.n[0], o.n[1]) + 0.1 * Math.hypot(o.n[0] - tx, o.n[1] - ty) + (o.e ? 6 : 0); if (sc < bs) { bs = sc; best = o; } }
    return { k, e: best ? best.e : 0 };
  }
  function carTick(dt) {
    const out = { seen: false, near: 1e9, bust: false }, g = grid(); if (!g) { cars = []; return out; }
    const want = stars >= 4 ? 2 : stars >= 2 ? 1 : 0; if (cars.filter(c => c.mode !== 'leave').length < want && (carCd -= dt) <= 0) { spawnCar(g); carCd = 4; }
    { let n = cars.filter(c => c.mode !== 'leave').length; for (const c of cars) if (n > want && c.mode !== 'leave') { c.mode = 'leave'; n--; } }
    const onRoad = P.car || (api.road && api.road(P.x, P.y));
    for (const c of cars) {
      c.t += dt; c.ramCd -= dt; c.hitCd -= dt; const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy); out.near = Math.min(out.near, d);
      if (c.mode !== 'leave' && d < (c.mode === 'park' ? 150 : 230)) out.seen = true;
      if (c.mode === 'leave' && d > 560) { c.gone = true; continue; } if (d > 1100) { c.gone = true; continue; }
      const top = 205 + stars * 14; let tx = P.x, ty = P.y;
      if (c.mode === 'leave') { tx = c.x - dx / (d || 1) * 2000; ty = c.y - dy / (d || 1) * 2000; }
      // close in: off the lanes and straight at you
      if (c.mode === 'lane' && d < 120 && onRoad && !(c.chCd > 0)) c.mode = 'chase';
      if (c.mode === 'park') { c.v += (0 - c.v) * Math.min(1, dt * 5); if (P.car || d > 300) snap(c, g, tx, ty); }
      else if (c.mode === 'chase') {
        if (d > 210 || (!P.car && !onRoad)) { snap(c, g, tx, ty); }
        else { const ta = Math.atan2(dx, dy), da = Math.atan2(Math.sin(ta - c.a), Math.cos(ta - c.a)); c.a += Math.max(-dt * 2.6, Math.min(dt * 2.6, da));
          const sp = P.car ? top * (Math.abs(da) > 1.2 ? 0.45 : 0.95) : Math.min(top * 0.6, Math.max(0, d - 58) * 2.2); c.v += (sp - c.v) * Math.min(1, dt * (sp < c.v ? 5 : 1.6));
          const nx = c.x + Math.sin(c.a) * c.v * dt, ny = c.y + Math.cos(c.a) * c.v * dt; if (api.blocked && api.blocked(nx, ny, 8)) { c.v = 0; c.chCd = 2.5; snap(c, g, tx, ty); } else { c.x = nx; c.y = ny; }
          // on foot: pull up beside you and two officers get out
          if (!P.car && d < 66 && c.v < 30) { c.mode = 'park'; if (!c.deployed) { c.deployed = true; for (const s of [-1, 1]) { const i = (Math.random() * 8) | 0; cops.push({ x: c.x + Math.cos(c.a) * 12 * s, y: c.y - Math.sin(c.a) * 12 * s, name: NAMES[i], look: LOOK(i), cd: 0.8 + Math.random(), hold: 0, cop: true }); } sfx('door'); float(c.x, c.y - 30, 'Freeze! Police!', '#7ad8ff'); } }
        }
      }
      if (c.chCd > 0) c.chCd -= dt;
      if (c.mode === 'lane' || c.mode === 'leave') {
        const A = c.vert ? g.H : g.V, lane = (c.vert ? g.V : g.H)[c.li] + (c.vert ? -c.dir : c.dir) * T, al = c.vert ? c.y : c.x;
        // keep to the lane: the cross coordinate eases over
        if (c.vert) c.x += Math.max(-dt * 70, Math.min(dt * 70, lane - c.x)); else c.y += Math.max(-dt * 70, Math.min(dt * 70, lane - c.y));
        const tAl = c.vert ? ty : tx, tCross = Math.abs((c.vert ? tx : ty) - lane);
        if (!c.plan) for (let k = 0; k < A.length; k++) { const ah = (A[k] - al) * c.dir; if (ah > 4 && ah < 90) { c.plan = decide(c, g, k, tx, ty); break; } }
        let sp = top; const behind = (tAl - al) * c.dir < -50 && tCross < 70 && c.mode === 'lane';
        if (c.plan) { const turnAt = A[c.plan.k] + c.plan.e * T, ah = (turnAt - al) * c.dir; if (c.plan.e && ah < 70) sp = Math.min(sp, 95); if (!c.plan.e && (A[c.plan.k] - al) * c.dir < -2 * T) c.plan = null; }
        // at the end of a street with nowhere straight on: forced to turn
        if (!c.plan && A.every(q => (q - al) * c.dir < -2 * T)) { c.dir = -c.dir; c.v = 0; }
        if (behind) sp = 0;
        c.v += (sp - c.v) * Math.min(1, dt * (sp < c.v ? 4 : 1.2)); if (behind && c.v < 25) { c.dir = -c.dir; c.plan = null; c.v = 10; }
        const step = c.dir * c.v * dt;
        if (c.plan && c.plan.e) { const turnAt = A[c.plan.k] + c.plan.e * T; if ((turnAt - al) * c.dir >= 0 && (turnAt - al - step) * c.dir < 0) { // round the corner onto the cross street
            if (c.vert) c.y = turnAt; else c.x = turnAt; c.li = c.plan.k; c.dir = c.plan.e; c.vert = !c.vert; c.plan = null; }
          else if (c.vert) c.y += step; else c.x += step; }
        else if (c.vert) c.y += step; else c.x += step;
        const ha = c.vert ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2); c.a += Math.atan2(Math.sin(ha - c.a), Math.cos(ha - c.a)) * Math.min(1, dt * 6);
      }
      { const ex = c.x - P.x, ey = c.y - P.y, ed = Math.hypot(ex, ey), R = P.car ? 20 : 11; if (ed < R && ed > 0.01 && c.mode !== 'leave') { c.x = P.x + ex / ed * R; c.y = P.y + ey / ed * R; } } // solid: no driving through you
      for (const o of cars) if (o !== c) { const ex = c.x - o.x, ey = c.y - o.y, ed = Math.hypot(ex, ey); if (ed < 18 && ed > 0.01) { c.x += ex / ed * (18 - ed) / 2; c.y += ey / ed * (18 - ed) / 2; } }
      // contact: a squad car rams your car, or knocks you down if you step in front of it
      if (c.mode !== 'leave' && d < 25) {
        if (P.car && c.ramCd <= 0 && Math.abs(c.v) > 40) { c.ramCd = 1.4; api.carHurt && api.carHurt(P.car, 4 + stars); P.car.v *= 0.55; c.v = -30; api.shake && api.shake(0.6); sfx('slam'); burst((P.x + c.x) / 2, (P.y + c.y) / 2, '#e8e2d0', 14, 70); burst((P.x + c.x) / 2, (P.y + c.y) / 2, '#7ad8ff', 6, 60, 0.3); }
        else if (!P.car && !P.pk && d < 15 && c.v > 70 && c.hitCd <= 0) { c.hitCd = 1.2; hurt(4 + stars, c.x, c.y); }
      }
    }
    cars = cars.filter(c => !c.gone); return out;
  }
  // something your own car can hit
  const hitAt = (x, y, r) => cars.some(c => Math.hypot(c.x - x, c.y - y) < r);
  function tick(dt) {
    if (floor() !== 1) { if (stars || cops.length || cars.length) { clear(); cops = []; cars = []; } return; }
    if (flash > 0) flash -= dt;
    if (P.dead) { if (stars) clear(); }
    // officers on foot: as many as two per star, up to eight
    const want = stars * 2; if (stars && cops.filter(c => !c.leave).length < Math.min(8, want) && (coolT -= dt) <= 0) { spawnCop(); coolT = 1.6; }
    let seen = false, nearD = 1e9; const still = lastP ? Math.hypot(P.x - lastP[0], P.y - lastP[1]) < 0.4 : false; lastP = [P.x, P.y];
    for (const c of cops) {
      const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy); nearD = Math.min(nearD, d);
      if (c.leave) { c.x -= dx / (d || 1) * 60 * dt; c.y -= dy / (d || 1) * 60 * dt; c.gone = d > 420; continue; }
      if (d < 170 && !(P.pk && P.pk.alt > 2)) seen = true;
      const sp = (P.car ? 82 : 74) + stars * 7; if (d > 14) { c.x += dx / d * sp * dt; c.y += dy / d * sp * dt; c.run = 1; } else c.run = 0;
      if (stars >= 2 && d < 70 && (c.cd -= dt) <= 0 && !P.car && !P.pk) { c.cd = 2.6 - stars * 0.2; c.zap = 0.25; hurt(2 + stars, c.x, c.y); burst(P.x, P.y - 10, '#7ad8ff', 10, 50); sfx('zap'); }
      if (c.zap > 0) c.zap -= dt;
      // stand still beside an officer and the cuffs come out
      if (d < 18 && !P.car && !P.pk) { c.hold = still ? c.hold + dt : Math.max(0, c.hold - dt * 2); if (c.hold > 0.5 && !c.warned) { c.warned = 1; float(c.x, c.y - 40, 'Hands where I can see them!', '#7ad8ff'); sfx('deny'); } if (c.hold <= 0) c.warned = 0; if (c.hold > 2) { bust(); return; } }
    }
    cops = cops.filter(c => !c.gone);
    { const r = carTick(dt); if (r.seen) seen = true; nearD = Math.min(nearD, r.near); if (r.bust) return; }
    // the helicopter: arrives at three stars from off to one side, follows you with a lag (a fast car can outrun it), and
    // swings its searchlight after you. Under cover (indoors, or high on the rooftops at night) the beam can't find you
    if (stars >= 3 && !heli) { const a = Math.random() * 6.28; heli = { x: P.x + Math.cos(a) * 520, y: P.y + Math.sin(a) * 520, vx: 0, vy: 0, a: 0, lx: P.x, ly: P.y, lit: false, in: 0, leave: false, t: 0 }; toast('🛩️ A police helicopter is overhead. Stay out of its searchlight.', 3000); }
    if (heli) { const h = heli; h.t += dt; if (stars < 3 || P.dead) h.leave = true;
      const [fx, fy] = api.ahead ? api.ahead() : [0, -1], sw = Math.sin(h.t * 0.35) * 45; // it holds station out ahead of the camera, where you can see it, drifting side to side
      const tx = h.leave ? h.x + Math.cos(h.a) * 400 : P.x + fx * 120 - fy * sw, ty = h.leave ? h.y + Math.sin(h.a) * 400 : P.y + fy * 120 + fx * sw;
      const dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy), top = (h.leave ? 200 : 150 + stars * 12) * (d < 120 ? d / 120 : 1), k = Math.min(1, dt * 1.4);
      h.vx += ((d ? dx / d * top : 0) - h.vx) * k; h.vy += ((d ? dy / d * top : 0) - h.vy) * k; h.x += h.vx * dt; h.y += h.vy * dt;
      h.a = Math.hypot(h.vx, h.vy) > 60 ? Math.atan2(h.vy, h.vx) : Math.atan2(P.y - h.y, P.x - h.x); // nose into its flight, or toward you while it hovers
      h.in = h.leave ? Math.max(0, h.in - dt / 3) : Math.min(1, h.in + dt / 2.5);
      // the beam slides after you but can only reach so far from under the helicopter
      const lk = Math.min(1, dt * (1.3 + stars * 0.15)); h.lx += (P.x - h.lx) * lk; h.ly += (P.y - h.ly) * lk; const ld = Math.hypot(h.lx - h.x, h.ly - h.y); if (ld > 110) { h.lx = h.x + (h.lx - h.x) / ld * 110; h.ly = h.y + (h.ly - h.y) / ld * 110; }
      const cover = (api.indoor && api.indoor()) || (P.pk && P.pk.mode === 'climb');
      h.lit = !h.leave && h.in > 0.6 && !cover && Math.hypot(P.x - h.lx, P.y - h.ly) < 30; if (h.lit) seen = true;
      rotor(h.in * Math.max(0.2, 1 - Math.hypot(P.x - h.x, P.y - h.y) / 900));
      if (h.leave && h.in <= 0) { heli = null; rotor(0); } }
    // out of sight long enough and the stars drain, one at a time
    if (stars) { if (seen) { evadeT = 0; seenT += dt; } else { evadeT += dt; if (evadeT > 5 + stars * 2) { stars--; heat = stars + 0.5; evadeT = 0; if (!stars) { toast('You lost them. Wanted level cleared.', 2400); sfx('quest'); for (const c of cops) c.leave = true; for (const c of cars) c.mode = 'leave'; } else toast(`Losing them… ${stars} star${stars > 1 ? 's' : ''}`, 1600); } } }
    else if (heat > 0) heat = Math.max(0, heat - dt * 0.05);
    siren(stars ? Math.max(0.15, 1 - nearD / 500) : 0);
  }
  // the star row under the minimap
  let key = '';
  function hud(el) {
    const ev = stars && evadeT > 0.5, k = stars + '|' + (ev ? 1 : 0) + '|' + (flash > 0 ? 1 : 0); if (k === key) return; key = k; el.hidden = !stars;
    el.className = (ev ? 'evade' : '') + (flash > 0 ? ' up' : '');
    el.innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${i < stars ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="m12 2.5 2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z"/></svg></i>`).join('');
  }
  return { get heli() { return heli; }, get cars() { return cars; }, hitAt, crime, tick, hud, clear, get stars() { return stars; }, get cops() { return cops; }, get evading() { return stars && evadeT > 0.5; } };
}
