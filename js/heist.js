// Heists: Vex texts you a tip, an armoured cash van doing its round of the outer avenues. Catch it, ram it (or shoot
// it) until its engine dies, step out and grab the three cash bags from the back, then get the money to the drop-off
// with the police on you. Reach it with no stars and the job pays; get busted, fall, or let the van finish its round
// and it is gone. One job every ten minutes of play.
export const HEIST_COL = '#ff4f7b';
export function initHeist(api) {
  const { P, T, sfx, toast, banner, burst, float, gainXP, save, city, crime, stars, busy, setMark, clearMark, roadSpot, trafficNear, shake } = api;
  let H = null, cool = 0, hudKey = '', last = '';
  const PAY = [260, 300, 340];
  // the round: the four outer avenues, driven clockwise, on the right-hand lane
  function layout() {
    const C = city(); if (!C) return null; const at = ([a, b]) => ({ x: (C.si + C.streets[a] + 0.5) * T, y: (C.sj + C.streets[b] + 0.5) * T });
    const pts = [[0, 0], [3, 0], [3, 3], [0, 3]].map(at), path = [];
    for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / (T * 6))); for (let k = 0; k < n; k++) path.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n, corner: k === 0 }); }
    let len = 0; path[0].s = 0; for (let i = 1; i < path.length; i++) { len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y); path[i].s = len; }
    len += Math.hypot(path[0].x - path[path.length - 1].x, path[0].y - path[path.length - 1].y); return { path, len };
  }
  function along(L, s) {
    s = ((s % L.len) + L.len) % L.len; const p = L.path; let i = 1; while (i < p.length && p[i].s < s) i++;
    const a = p[i - 1], b = i < p.length ? p[i] : { ...p[0], s: L.len }, k = (s - a.s) / Math.max(1e-3, b.s - a.s);
    const nxt = i < p.length ? p[i] : p[0]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.x - a.x, b.y - a.y), toCorner: nxt.corner ? b.s - s : 1e9 };
  }
  function start() {
    if (H) { toast('You are already on a job.'); sfx('deny'); return false; }
    if (cool > 0) { toast(`Vex: “Lie low. Next van in ${Math.ceil(cool / 60)} min.”`); sfx('deny'); return false; }
    const why = busy(); if (why) { toast(why); sfx('deny'); return false; }
    const L = layout(); if (!L) { toast('Heists run in Aozora City, on Floor 1.'); sfx('deny'); return false; }
    // the van starts on the far side of the round from you
    let s0 = 0, best = -1; for (let s = 0; s < L.len; s += T * 4) { const p = along(L, s), d = Math.hypot(p.x - P.x, p.y - P.y); if (d > best) { best = d; s0 = s; } }
    const p = along(L, s0), lane = T * 0.85;
    H = { phase: 'chase', L, van: { x: p.x + Math.cos(p.a) * lane, y: p.y - Math.sin(p.a) * lane, a: p.a, v: 0, s: s0, s0, lane, hp: 100, hitT: 0, steer: 0, flee: 0, smoke: 0 }, bags: [], got: 0, t: 0, drop: null };
    hudKey = ''; sfx('heistTip'); banner('HEIST', 'THE CASH VAN', 'Ram it or shoot it until it stops, then grab the bags', 'warn', 3000);
    setMark({ x: p.x / T, y: p.y / T, label: 'Armoured van' }); save(); return true;
  }
  function fail(why) { if (!H) return; last = 'fail: ' + why; H = null; cool = 120; clearMark(); hud(); banner('HEIST', 'FAILED', why, 'warn', 2600); sfx('deny'); }
  function payout() {
    const cash = H.bags.reduce((t, b) => t + b.n, 0); P.inv.coin = (P.inv.coin || 0) + cash; gainXP(150); api.glass && api.glass(40); api.relic && setTimeout(() => api.relic(2, 'Heist cut'), 1500);
    P.stats.heists = (P.stats.heists || 0) + 1; last = 'paid ' + cash; H = null; cool = 600; clearMark(); hud(); sfx('quest');
    banner('HEIST', 'CLEAN GETAWAY', `+$${cash} · +40 Star Glass · ${P.stats.heists} job${P.stats.heists > 1 ? 's' : ''} done`, 'level', 3400); save();
  }
  // a hit from your car: speed is damage. Returns true when you touched it, so the car bounces
  function ram(x, y, v) {
    if (!H || H.phase !== 'chase') return false; const V = H.van, d = Math.hypot(V.x - x, V.y - y); if (d > T * 1.5) return false;
    if (V.hitT > 0) return true; V.hitT = 0.5; const n = Math.round(Math.abs(v) / 11); if (n < 4) return true;
    hit(n, x, y); return true;
  }
  function shot(x, y, n) { if (!H || H.phase !== 'chase') return false; const V = H.van; if (Math.hypot(V.x - x, V.y - y) > T * 1.1) return false; hit(Math.max(1, Math.round(n * 0.6)), x, y); return true; }
  function hit(n, x, y) {
    const V = H.van; V.hp = Math.max(0, V.hp - n); V.flee = 6; burst(x, y - 10, '#ffd0a0', 12, 70, 0.4); float(V.x, V.y - 40, `-${n}`, '#ff9a6b');
    crime(V.hp > 60 ? 0.35 : 0.25, 'You hit the cash van! The police are on their way.'); shake(0.25); sfx('slam');
    if (V.hp <= 0) disable();
  }
  function disable() {
    const V = H.van; H.phase = 'grab'; V.v = 0; sfx('crash'); shake(0.6); burst(V.x, V.y - 14, '#c8c8d8', 30, 80, 1, -30);
    const bx = -Math.sin(V.a), by = -Math.cos(V.a); // out of the back doors
    H.bags = [-1, 0, 1].map((k, i) => ({ x: V.x + bx * T * 1.9 + Math.cos(V.a) * k * T * 0.55, y: V.y + by * T * 1.9 - Math.sin(V.a) * k * T * 0.55, n: PAY[i], got: false }));
    banner('HEIST', 'VAN DOWN', 'Get out and grab the three bags', 'level', 2400); setMark({ x: V.x / T, y: V.y / T, label: 'Cash bags' });
  }
  function near() { if (!H || H.phase !== 'grab' || P.car) return null; return H.bags.find(b => !b.got && Math.hypot(b.x - P.x, b.y - P.y) < T * 1.3) || null; }
  function grab(b) {
    if (!b || b.got) return; b.got = true; H.got++; sfx('coin'); burst(b.x, b.y - 8, '#5affc8', 14, 60, 0.6, -40); float(P.x, P.y - 44, `+$${b.n} bag ${H.got}/3`, '#5affc8', true); crime(0.45, 'Grabbing cash from a van!');
    if (H.got >= 3) { H.phase = 'escape'; const s = roadSpot(38, 60) || roadSpot(25, 80); H.drop = s ? { x: s.x * T, y: s.y * T } : { x: P.x + T * 40, y: P.y }; setMark({ x: H.drop.x / T, y: H.drop.y / T, label: 'Drop-off' });
      banner('HEIST', 'GO GO GO', 'Get the money to the drop-off. Lose the police before you get there', 'warn', 2800); sfx('heistGo'); }
  }
  function tick(dt) {
    if (cool > 0) cool -= dt; if (!H) return; H.t += dt; const V = H.van;
    if (P.dead) return fail('You went down. The money went with you.');
    if (H.phase === 'chase') {
      V.hitT = Math.max(0, V.hitT - dt); V.flee = Math.max(0, V.flee - dt);
      let want = (V.flee > 0 ? 205 : 140) * (V.hp < 40 ? 0.8 : 1); const p0 = along(H.L, V.s);
      if (p0.toCorner < T * 6) want = Math.min(want, 90 + p0.toCorner * 0.7);
      const fx = Math.sin(V.a), fy = Math.cos(V.a); if (trafficNear(V.x + fx * T * 1.8, V.y + fy * T * 1.8, T * 1.2)) want = Math.min(want, 30);
      V.v += Math.max(-360 * dt, Math.min(150 * dt, want - V.v)); V.s += V.v * dt;
      const p = along(H.L, V.s), tx = p.x + Math.cos(p.a) * V.lane, ty = p.y - Math.sin(p.a) * V.lane, k = Math.min(1, dt * 5);
      V.x += (tx - V.x) * k; V.y += (ty - V.y) * k; const da = Math.atan2(Math.sin(p.a - V.a), Math.cos(p.a - V.a)); V.a += da * Math.min(1, dt * 5); V.steer = Math.max(-1, Math.min(1, da * 3));
      if ((H.markT = (H.markT || 0) - dt) <= 0) { H.markT = 1.5; setMark({ x: V.x / T, y: V.y / T, label: 'Armoured van' }); }
      if (V.s - V.s0 > H.L.len * 2) return fail('The van finished its round and reached the vault.');
    } else if (H.phase === 'grab') { if (Math.hypot(V.x - P.x, V.y - P.y) > T * 60) return fail('You left the bags behind.'); }
    else if (H.phase === 'escape') {
      const d = Math.hypot(H.drop.x - P.x, H.drop.y - P.y);
      if (d < T * 2.2) { if (stars() > 0) { if ((H.warnT = (H.warnT || 0) - dt) <= 0) { H.warnT = 3; toast('Vex: “Not with the cops on you! Lose them first.”', 2200); sfx('deny'); } } else return payout(); }
    }
    hud();
  }
  // the job card under the minimap
  function hud() {
    let el = document.getElementById('heistHud'); if (!H) { if (el) el.hidden = true; hudKey = ''; return; }
    if (!el) { el = document.createElement('div'); el.id = 'heistHud'; document.body.appendChild(el); }
    const V = H.van, d = H.phase === 'escape' ? Math.hypot(H.drop.x - P.x, H.drop.y - P.y) : Math.hypot(V.x - P.x, V.y - P.y), m = Math.round(d / T * 2.5);
    const step = H.phase === 'chase' ? 'Stop the van' : H.phase === 'grab' ? `Grab the bags ${H.got}/3` : stars() > 0 ? 'Lose the police' : 'Reach the drop-off';
    const key = [H.phase, Math.round(V.hp), H.got, m, stars()].join('|'); if (key === hudKey) return; hudKey = key; el.hidden = false;
    el.innerHTML = `<small>HEIST · ARMOURED VAN</small><b>${step}</b>${H.phase === 'chase' ? `<div class="hbar"><i style="width:${V.hp}%"></i></div>` : ''}<span>${m} m${H.phase === 'escape' ? ` · $${H.bags.reduce((t, b) => t + b.n, 0)} in the bag` : ''}</span>`;
  }
  // ---------- the phone page: a chat with Vex and the job card ----------
  function view() {
    const n = P.stats.heists || 0, wait = cool > 0 ? Math.ceil(cool / 60) : 0, on = !!H;
    return `<div class="heist">
      <div class="hvex"><span class="hav">V</span><div><b>Vex</b><small>${on ? 'on the job' : wait ? 'lying low' : 'online'}</small></div></div>
      <div class="hmsg in">Armoured van does a round of the outer avenues. Two guards, three bags, nobody brave. You stop it, I clean the money.</div>
      <div class="hmsg in">Hit it with a car or put rounds in it till the engine quits. Grab the bags out the back, then come to the drop. <b>Lose the cops first.</b></div>
      <div class="hjob"><div class="hvan"><i></i><em></em></div><div class="hjt"><small>JOB · CASH VAN</small><b>$900 + 40 Star Glass</b><span>+150 XP · a relic for your cut</span></div></div>
      <ol class="hsteps"><li>Find the van (pink pin)</li><li>Ram or shoot it till it stops</li><li>Grab 3 cash bags on foot</li><li>Lose the police, reach the drop-off</li></ol>
      <button class="hgo" data-heist ${on || wait ? 'disabled' : ''}>${on ? 'Job in progress' : wait ? `Next van in ${wait} min` : 'Take the job'}</button>
      ${on ? '<button class="hquit" data-heistq>Call it off</button>' : ''}
      <div class="wsec">Jobs done: ${n}</div></div>`;
  }
  function appClick(e) { if (e.target.closest('[data-heist]')) { if (start()) return 'close'; return 'render'; } if (e.target.closest('[data-heistq]')) { fail('You called it off.'); return 'render'; } return null; }
  return { view, appClick, start, tick, ram, shot, near, grab, fail, get run() { return H; }, get cool() { return cool; }, get last() { return last; },
    get van() { return H && { x: H.van.x / T, y: H.van.y / T, a: H.van.a, v: H.van.v, steer: H.van.steer, hp: H.van.hp, down: H.phase !== 'chase' }; },
    get bags() { return H && H.phase === 'grab' ? H.bags.filter(b => !b.got).map(b => ({ x: b.x / T, y: b.y / T })) : null; },
    get drop() { return H && H.drop && { x: H.drop.x / T, y: H.drop.y / T } } };
}
