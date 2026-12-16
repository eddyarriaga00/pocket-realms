// City buses: the Sakura Loop. Two white-and-teal buses run clockwise round the city's outer ring road, keeping to the
// right-hand lane, easing in at eight stops (a pole, a sign, a little glass shelter on the sidewalk), opening the door,
// waiting, and pulling away. Stand at a stop while a bus waits there and tap Board: $2, and you ride in it, the camera
// pulled back to watch the city go by. Tap Stop to get off at the next stop, or Skip to jump to it, like a taxi in GTA.
// The bus stops for anyone in the road, and the city's traffic queues behind it.
export const BUS_COL = '#5fe0c8', BUS_FARE = 2;
const NAMES = ['Neon Row', 'Tower Avenue', 'Harbor Street', 'Pier Gate', 'Sakura Park', 'Old Market', 'West Gate', 'Lantern Hill'];
export function initBus(api) {
  const { P, T, N, world, floor, sfx, toast, save, busy, onBoard, onLeave } = api;
  let forW = null, loop = null, stops = [], buses = [], riding = null, want = false, card = null;
  // the loop: four corners on the inner lanes of the outer ring, clockwise (east along the north street, and so on)
  function gen() {
    const W = world(); forW = W; loop = null; stops = []; buses = []; const C = W.town && W.town.city; if (!C) return;
    const V = C.streets.map(v => C.si + v), Hs = C.streets.map(v => C.sj + v), w0 = V[0] + 1, e0 = V[3] - 1, n0 = Hs[0] + 1, s0 = Hs[3] - 1;
    const pts = [[w0, n0], [e0, n0], [e0, s0], [w0, s0]], segs = []; let L = 0;
    for (let k = 0; k < 4; k++) { const a = pts[k], b = pts[(k + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, s0: L, len, fx: (b[0] - a[0]) / len, fz: (b[1] - a[1]) / len }); L += len; }
    loop = { segs, L };
    // stops: two along each side, clear of the crossings, the shelter on the sidewalk to the bus's right
    const road = (i, j) => (i < 0 || j < 0 || i >= N || j >= N) ? 0 : W.road[j * N + i];
    const mids = [C.si + 0.5 - 18.5 + 0.5, C.si + 0.5 + 19.5 - 0.5]; let n = 0;
    for (const sg of segs) {
      const vert = !sg.fx, along = (vert ? [C.sj - 18, C.sj + 19.5] : mids).slice(); if (sg.fx < 0 || sg.fz < 0) along.reverse();
      for (const c of along) { const s = sg.s0 + Math.abs(c - (vert ? sg.a[1] : sg.a[0])); const p = at(s), rx = -p.fz, rz = p.fx; // to the right of travel
        let side = 2.2; for (let d = 1.5; d < 4.5; d += 0.25) { const i = Math.floor(p.x + rx * d), j = Math.floor(p.z + rz * d); if (road(i, j) === 4) { side = d + 0.55; break; } }
        stops.push({ id: n, name: NAMES[n % NAMES.length], s, x: p.x + rx * side, z: p.z + rz * side, yaw: Math.atan2(-rx, -rz), bx: p.x, bz: p.z }); n++; }
    }
    stops.sort((a, b) => a.s - b.s);
    for (let k = 0; k < 2; k++) buses.push({ id: k, s: (k * 0.5 * L + 7) % L, v: 0, dwell: 0, next: 0, door: 0, x: 0, z: 0, yaw: 0, blocked: 0 });
    for (const b of buses) b.next = nextStop(b.s);
  }
  function at(s) { const L = loop.L; s = ((s % L) + L) % L; for (const sg of loop.segs) if (s <= sg.s0 + sg.len + 1e-6) { const u = s - sg.s0; return { x: sg.a[0] + sg.fx * u, z: sg.a[1] + sg.fz * u, fx: sg.fx, fz: sg.fz }; } const sg = loop.segs[0]; return { x: sg.a[0], z: sg.a[1], fx: sg.fx, fz: sg.fz }; }
  const ahead = (from, to) => { const L = loop.L; return ((to - from) % L + L) % L; };
  function nextStop(s) { let best = 0, bd = 1e9; stops.forEach((q, i) => { const d = ahead(s + 0.5, q.s); if (d < bd) { bd = d; best = i; } }); return best; }
  function ensure() { if (floor() !== 1) return false; if (forW !== world()) gen(); return !!loop; }
  /* ---------- the ride card ---------- */
  function cardEl() {
    if (card) return card; card = document.createElement('div'); card.id = 'busCard'; document.body.appendChild(card);
    card.addEventListener('click', e => { const b = e.target.closest('[data-bus]'); if (!b) return; if (b.dataset.bus === 'skip') skip(); else if (b.dataset.bus === 'stop') request(); });
    return card;
  }
  function renderCard() {
    const c = cardEl(); if (!riding) { c.classList.remove('on'); return; } const b = riding, q = stops[b.next];
    c.innerHTML = `<i>🚌</i><div><small>Sakura Loop · ${b.dwell > 0 ? 'at the stop' : 'next stop'}</small><b>${b.dwell > 0 ? stops[b.at]?.name || q.name : q.name}</b></div><button data-bus="stop" class="${want ? 'on' : ''}">${b.dwell > 0 ? 'Get off' : want ? 'Stopping' : 'Stop'}</button><button data-bus="skip">⏩</button>`;
    c.classList.add('on');
  }
  /* ---------- on and off ---------- */
  function nearBus() {
    if (!ensure() || riding) return null; const px = P.x / T, pz = P.y / T;
    for (const b of buses) { if (b.dwell <= 0.4) continue; const p = at(b.s), rx = -p.fz, rz = p.fx, dx = p.x + p.fx * 1.8 + rx * 0.9, dz = p.z + p.fz * 1.8 + rz * 0.9; if (Math.hypot(px - dx, pz - dz) < 3.2) return b; }
    return null;
  }
  function board(b) {
    if ((P.inv.coin || 0) < BUS_FARE) { sfx('deny'); toast(`The fare is $${BUS_FARE}.`); return; }
    P.inv.coin -= BUS_FARE; riding = b; want = false; P.stats.busRides = (P.stats.busRides || 0) + 1; sfx('beep'); onBoard && onBoard(); toast(`🚌 Sakura Loop: tap Stop to get off at the next stop, or ⏩ to skip ahead.`, 2600); seat(); renderCard(); save();
  }
  function seat() { const b = riding, p = at(b.s); P.x = (p.x - p.fx * 0.6) * T; P.y = (p.z - p.fz * 0.6) * T; P.angle = Math.atan2(p.fz, p.fx); }
  function leave() {
    const b = riding; if (!b) return; const q = stops[b.at ?? b.next]; riding = null; want = false;
    const p = at(b.s), rx = -p.fz, rz = p.fx; P.x = (p.x + p.fx * 1.8 + rx * 2.3) * T; P.y = (p.z + p.fz * 1.8 + rz * 2.3) * T; if (q) { P.x = (q.x + Math.sin(q.yaw)*.48) * T; P.y = (q.z + Math.cos(q.yaw)*.48) * T; }
    P.angle = Math.atan2(rz, rx); sfx('door'); renderCard(); onLeave && onLeave(q); save();
  }
  function request() { if (!riding) return; if (riding.dwell > 0) { leave(); return; } want = !want; sfx(want ? 'bell' : 'tick'); renderCard(); }
  function skip() { const b = riding; if (!b) return; const q = stops[b.next]; b.s = q.s - 0.05; b.v = 0; b.dwell = 3.5; b.at = b.next; b.next = (b.next + 1) % stops.length; want = false; seat(); leave(); }
  /* ---------- the buses drive ---------- */
  function tick(dt) {
    if (!ensure()) { if (riding) { riding = null; renderCard(); } return; }
    const px = P.x / T, pz = P.y / T;
    for (const b of buses) {
      const p = at(b.s), q = stops[b.next], toStop = ahead(b.s, q.s);
      if (b.dwell > 0) { b.dwell -= dt; b.door = Math.min(1, b.door + dt * 3); if (riding === b && want) { leave(); } if (b.dwell <= 0) { b.next = (b.next + 1) % stops.length; b.at = undefined; } }
      else {
        b.door = Math.max(0, b.door - dt * 3); let top = 4.4; if (toStop < 6) top = Math.max(0.6, toStop * 0.8); // ease in to the stop
        // anyone in the road ahead: stop for them (the player, a bus in front)
        const ax = px - p.x, az = pz - p.z, fw = ax * p.fx + az * p.fz, sd = Math.abs(ax * p.fz - az * p.fx); if (riding !== b && !P.car && fw > 0 && fw < 4.6 && sd < 1.5) { top = 0; b.blocked += dt; if (b.blocked > 1.2) { b.blocked = 0; sfx('honk'); } }
        else if (P.car && fw > 0 && fw < 6 && sd < 1.3) top = 0;
        for (const o of buses) if (o !== b) { const d = ahead(b.s, o.s); if (d > 0 && d < 8) top = Math.min(top, Math.max(0, (d - 6.5) * 1.5)); }
        b.v += (top - b.v) * Math.min(1, dt * (top < b.v ? 3 : 0.9)); const step = b.v * dt;
        if (toStop <= step + 0.02) { b.s = q.s; b.v = 0; b.dwell = riding === b && !want ? 2.5 : 4.5; b.at = b.next; } else b.s = (b.s + step) % loop.L;
      }
      const p2 = at(b.s); b.x = p2.x; b.z = p2.z; b.yaw = Math.atan2(p2.fx, p2.fz); b.vert = !p2.fx; b.dir = p2.fx || p2.fz; b.line = b.vert ? p2.x : p2.z; b.pos = b.vert ? p2.z : p2.x;
    }
    if (riding) { if (busy()) { leave(); return; } seat(); renderCard(); }
  }
  const view = () => ensure() ? buses.map(b => ({ id: b.id, x: b.x, z: b.z, yaw: b.yaw, door: b.door, vert: b.vert, dir: b.dir, line: b.line, pos: b.pos, v: b.v, rider: riding === b })) : [];
  return { tick, nearBus, board, leave, request, view, get stops() { return ensure() ? stops : []; }, get riding() { return !!riding; }, nextName: () => riding ? stops[riding.next].name : '' };
}
