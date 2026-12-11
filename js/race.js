// Street races: three courses on Aozora's grid, raced against three rival drivers. Pick one from the Race app on your
// phone; you're put on the grid in your car (or a loaned coupe), a countdown holds you, then you chase the glowing
// rings in order. Rivals drive the same line with their own pace: slower into corners, a little rubber band so the
// pack stays close, and they brake for traffic and for you. Prize money by place, a best time for every course.
export function initRace(api) {
  const { P, T, city, sfx, toast, banner, chat, gainXP, cash, save, renderInv, checkFeats, inCar, lendCar, trafficNear, busy, aim } = api;

  // routes are corners on the street grid: [avenue index, street index], 0..3 each way from the west / north edge
  const COURSES = {
    plaza: { name: 'Plaza Loop', blurb: 'Three tight laps round the park block. Brake late, turn early.', pts: [[1, 1], [2, 1], [2, 2], [1, 2]], laps: 3, prize: [140, 80, 45, 15], col: '#48f5d6', xp: 40 },
    neon: { name: 'Neon Ring', blurb: 'Two flat-out laps of the outer avenues. Top speed wins it.', pts: [[0, 0], [3, 0], [3, 3], [0, 3]], laps: 2, prize: [220, 120, 60, 20], col: '#ff7ad9', xp: 60 },
    zig: { name: 'Zigzag Sprint', blurb: 'Corner to corner across downtown, one way. Every turn counts.', pts: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3]], laps: 1, prize: [180, 100, 50, 18], col: '#7ab8ff', xp: 50 },
  };
  const RIVALS = [
    { name: 'Rei', model: 'sedan-sports', hue: 5.6, skill: 1.0 },
    { name: 'Kenta', model: 'hatchback-sports', hue: 3.4, skill: 0.95 },
    { name: 'Mika', model: 'suv-luxury', hue: 0.9, skill: 0.9 },
  ];
  const ORD = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
  let R = null, hudKey = '';
  // island rallies: one for every town, flat out along its road from the city's edge to the main street
  const RCOL = ['#b58cff', '#5fe0c8', '#ff8fb8', '#8ab8ff']; let rallyDone = false;
  function ensure() { if (rallyDone || !api.rally) return; const L = api.rally(); if (!L.length) return; rallyDone = true;
    L.forEach((q, i) => { const km = q.len / 60, p1 = Math.round((160 + q.len * 1.1) / 10) * 10; COURSES['rally' + i] = { name: q.name + ' Rally', blurb: `Out of the city and along the ${q.name} road, ${km.toFixed(1)} km of bends with no traffic. First to the main street.`, raw: q.pts, laps: 1, prize: [p1, Math.round(p1 * 0.55), Math.round(p1 * 0.3), 20], col: RCOL[i % RCOL.length], xp: 60 + Math.round(q.len / 4) }; }); }


  // the course as a polyline in pixels: every corner, plus a ring halfway down any long side
  function layout(c) {
    const C = city(); const at = ([a, b]) => ({ x: (C.si + C.streets[a]) * T, y: (C.sj + C.streets[b]) * T });
    const loop = c.laps > 1, pts = c.raw ? c.raw.map(p => ({ x: p.x, y: p.y })) : c.pts.map(at), cps = [];
    const segs = loop ? pts.length : pts.length - 1;
    for (let i = 0; i < segs; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(d / (T * 20)));
      for (let k = 1; k <= n; k++) cps.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n, corner: k === n }); }
    // the ring list for one lap ends on the start corner (a loop) or on the last corner (a sprint)
    const path = [pts[0], ...cps]; let len = 0; for (let i = 1; i < path.length; i++) { len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y); path[i].s = len; } path[0].s = 0;
    return { start: pts[0], cps, path, lapLen: len };
  }
  // a point a distance s along the lap (wrapping for loops), with its heading
  function along(L, s, loop) {
    if (loop) s = ((s % L.lapLen) + L.lapLen) % L.lapLen; else s = Math.min(s, L.lapLen);
    const p = L.path; let i = 1; while (i < p.length - 1 && p[i].s < s) i++;
    const a = p[i - 1], b = p[i], k = (s - a.s) / Math.max(1e-3, b.s - a.s);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.x - a.x, b.y - a.y), toCorner: b.corner ? b.s - s : 1e9, next: p[Math.min(p.length - 1, i + 1)], b };
  }

  function start(id) {
    ensure(); const c = COURSES[id]; if (!c) return;
    if (!city()) { toast('Street races run in Aozora City, on Floor 1.'); sfx('deny'); return; }
    if (R) { toast('You are already racing.'); sfx('deny'); return; }
    const why = busy(); if (why) { toast(why); sfx('deny'); return; }
    if (!inCar()) lendCar('sedan-sports');
    const L = layout(c), s0 = L.path[0], s1 = L.path[1], a = Math.atan2(s1.x - s0.x, s1.y - s0.y), fx = Math.sin(a), fy = Math.cos(a);
    // the grid, just past the start corner: you on the left of the front row, rivals beside and behind
    const D = row => T * 6 - row * T * 3.2, slot = (row, side) => ({ x: s0.x + fx * D(row) + fy * side * T * 0.9, y: s0.y + fy * D(row) - fx * side * T * 0.9 });
    const me = slot(0, -1); P.x = me.x; P.y = me.y; P.car.a = a; P.car.v = 0; P.vx = P.vy = 0; aim(a);
    const rivals = RIVALS.map((r, i) => { const g = slot(i === 0 ? 0 : 1, i === 0 ? 1 : i === 1 ? -1 : 1); return { ...r, x: g.x, y: g.y, a, v: 0, s: D(i ? 1 : 0), lane: (i === 0 || i === 2 ? 1 : -1) * T * 0.9, done: 0, top: 255 * r.skill }; });
    R = { id, c, L, rivals, i: 0, lap: 1, n: L.cps.length, t0: 0, count: 3.2, finish: [], over: false, endT: 0, best: (P.stats.raceBest || {})[id] };
    hudKey = ''; sfx('quest'); document.body.classList.add('racing');
    chat('', `Race on: ${c.name}, ${c.laps > 1 ? c.laps + ' laps' : 'one run'} against ${RIVALS.map(r => r.name).join(', ')}.`, 'sys');
  }
  function quit(msg) { if (!R) return; R = null; document.body.classList.remove('racing'); const el = document.getElementById('race'); if (el) el.hidden = true; if (msg) { toast(msg); sfx('deny'); } }

  // your progress as one number, comparable with the rivals' distance along the course
  const total = () => R.L.lapLen * R.c.laps;
  function myDist() {
    const lapStart = (R.lap - 1) * R.L.lapLen, prev = R.i === 0 ? R.L.path[0] : R.L.cps[R.i - 1], nxt = R.L.cps[R.i];
    const segLen = Math.hypot(nxt.x - prev.x, nxt.y - prev.y), done = Math.max(0, segLen - Math.hypot(nxt.x - P.x, nxt.y - P.y));
    return lapStart + (R.i === 0 ? 0 : R.L.path[R.i].s) + Math.min(segLen, done);
  }
  function place() { const me = R.over ? -1 : myDist(); let p = 1 + R.finish.filter(f => f !== 'you').length; if (R.over) return R.finish.indexOf('you') + 1; for (const r of R.rivals) if (!r.done && r.s > me) p++; return p; }

  function tick(dt, time) {
    if (!R) return;
    if (!city()) return quit('');
    if (!inCar()) return quit('You left the car. The race is off.');
    if (P.dead) return quit('');
    if (R.count > 0) { const before = Math.ceil(R.count); R.count -= dt; const after = Math.ceil(R.count); if (after !== before) sfx(after > 0 ? 'ui' : 'level'); if (R.count <= 0) R.t0 = time; hud(time); return; }
    const t = time - R.t0, loop = R.c.laps > 1;
    // you: drive through the rings in order
    if (!R.over) { const g = R.L.cps[R.i];
      if (Math.hypot(P.x - g.x, P.y - g.y) < T * 3) { R.i++; sfx('pickup');
        if (R.i >= R.n) { if (R.lap < R.c.laps) { R.lap++; R.i = 0; sfx('quest'); banner('LAP ' + R.lap, 'OF ' + R.c.laps, '', '', 1100); } else finishMe(t); } } }
    // rivals: follow the line, ease off into corners, hold back for traffic and for you
    const me = R.over ? 1e9 : myDist();
    for (const r of R.rivals) {
      if (r.done) { r.v *= Math.max(0, 1 - dt * 1.5); r.s += r.v * dt; place2(r, dt, loop); continue; }
      const p0 = along(R.L, r.s, loop); let want = r.top * (1 + Math.sin(time * 0.37 + r.skill * 9) * 0.04);
      if (p0.toCorner < T * 7) want = Math.min(want, 125 + p0.toCorner * 0.9);
      const gap = r.s - me; if (gap > T * 18) want *= 0.86; else if (gap < -T * 14) want *= 1.14; // the rubber band
      const fx = Math.sin(r.a), fy = Math.cos(r.a);
      if (trafficNear(r.x + fx * T * 1.6, r.y + fy * T * 1.6, T * 1.2)) want = 0;
      { const ax = P.x - r.x, ay = P.y - r.y, ahead = ax * fx + ay * fy, side = Math.abs(ax * fy - ay * fx); if (ahead > 0 && ahead < T * 2.6 && side < T * 1.1) want = Math.min(want, Math.abs(P.car.v) * 0.85); }
      r.v += Math.max(-420 * dt, Math.min(190 * dt, want - r.v)); r.s += r.v * dt;
      place2(r, dt, loop);
      if (r.s >= total()) { r.done = t; R.finish.push(r.name); }
    }
    if (R.over && (R.endT -= dt) <= 0) quit('');
    else if (t > 240 && !R.over) quit('Too slow. The racers have gone home.');
    hud(time);
  }
  // put a rival on the line at its distance, in its lane, easing round corners instead of snapping
  function place2(r, dt, loop) {
    const p = along(R.L, r.s, loop), tx = p.x + Math.cos(p.a) * r.lane, ty = p.y - Math.sin(p.a) * r.lane, k = Math.min(1, dt * 6);
    r.x += (tx - r.x) * k; r.y += (ty - r.y) * k;
    const da = Math.atan2(Math.sin(p.a - r.a), Math.cos(p.a - r.a)); r.a += da * Math.min(1, dt * 6); r.steer = Math.max(-1, Math.min(1, da * 3));
  }
  function finishMe(t) {
    const secs = Math.round(t * 10) / 10; R.finish.push('you'); R.over = true; R.endT = 4; const pl = R.finish.indexOf('you') + 1, c = R.c;
    const st = P.stats, best = (st.raceBest ||= {})[R.id], pr = c.prize[pl - 1] || 0; if (!best || secs < best) st.raceBest[R.id] = secs;
    if (pl === 1) st.raceWins = (st.raceWins || 0) + 1; st.races = (st.races || 0) + 1;
    P.inv.coin = (P.inv.coin || 0) + pr; gainXP(c.xp + (4 - pl) * 10); renderInv();
    banner(pl === 1 ? 'YOU WIN' : ORD(pl).toUpperCase() + ' PLACE', secs.toFixed(1) + ' S', `${c.name} · +${cash(pr)}${!best ? ' · first finish' : secs < best ? ` · new best, ${(best - secs).toFixed(1)}s faster` : ` · best ${best.toFixed(1)}s`}`, 'level', 3400);
    sfx(pl === 1 ? 'level' : 'quest'); chat('', `${P.name} finished ${ORD(pl)} in the ${c.name} (${secs.toFixed(1)}s).`, 'sys'); checkFeats(); save();
  }

  // the race card, drawn where the objective sits, and the big countdown in the middle of the screen
  function hud(time) {
    const el = document.getElementById('race'), go = document.getElementById('raceGo'); if (!el) return;
    if (go) { const n = Math.ceil(R.count), txt = R.count > 0 ? (n > 3 ? '' : String(n)) : time - R.t0 < 0.8 ? 'GO!' : ''; if (go.dataset.t !== txt) { go.dataset.t = txt; go.textContent = txt; go.classList.remove('pop'); void go.offsetWidth; if (txt) go.classList.add('pop'); } }
    const t = R.count > 0 ? 0 : time - R.t0, pl = place(), key = [pl, R.lap, R.i, Math.floor(t * 10), R.over].join('|'); if (key === hudKey) return; hudKey = key; el.hidden = false;
    const c = R.c, cp = R.i + (R.lap - 1) * R.n, all = R.n * c.laps;
    el.innerHTML = `<div class="rtop"><b class="rpl">${pl}<sup>${ORD(pl).slice(-2)}</sup><small>/ 4</small></b><div><span>${c.name}</span><u>${t.toFixed(1)}s</u></div></div>
      <div class="rbar"><i style="width:${(Math.min(cp, all) / all * 100).toFixed(1)}%;--c:${c.col}"></i></div>
      <div class="rsub"><span>${c.laps > 1 ? `Lap ${Math.min(R.lap, c.laps)}/${c.laps}` : 'Sprint'}</span><span>Ring ${Math.min(cp + 1, all)}/${all}</span>${R.best ? `<span>Best ${R.best.toFixed(1)}</span>` : ''}</div>`;
  }

  // the phone app
  function view() {
    ensure(); const st = P.stats, best = st.raceBest || {};
    return `<div class="race-app"><div class="rhead"><b>Street Races</b><span>${st.raceWins || 0} wins · ${st.races || 0} races</span></div>` + Object.entries(COURSES).map(([k, c]) => `
      <div class="rcard" style="--c:${c.col}"><div class="rinfo"><b>${c.name}</b><span>${c.blurb}</span><small>${c.laps > 1 ? c.laps + ' laps' : 'Point to point'} · win ${cash(c.prize[0])}${best[k] ? ` · best ${best[k].toFixed(1)}s` : ''}</small></div>
      <button class="rgo" data-race="${k}">Race</button></div>`).join('') + `<p class="rnote">No car? The organisers lend you a coupe. Leave the car and the race is off.</p></div>`;
  }
  function click(e) { const b = e.target.closest('[data-race]'); if (!b) return null; start(b.dataset.race); return R ? 'close' : null; }

  // for the renderer: the next two rings and the rival cars
  const state = () => R && { col: R.c.col, next: R.over ? null : R.L.cps[R.i], after: R.L.cps[R.i + 1] || (R.lap < R.c.laps ? R.L.cps[0] : null), last: R.i === R.n - 1 && R.lap === R.c.laps, rivals: R.rivals, count: R.count, over: R.over };
  const hitAt = (x, y, r) => !!R && R.rivals.some(q => Math.hypot(q.x - x, q.y - y) < r);
  const line = () => R ? R.L.path : [];
  return { start, quit, tick, view, click, state, hitAt, line, get on() { return !!R; }, get held() { return !!R && R.count > 0; }, COURSES };
}
