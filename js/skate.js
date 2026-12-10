// The skateboard: tap 🛹 in the hotbar (or K) to drop it and hop on, anywhere on dry land.
// Push with the stick and it builds speed and carries momentum; let go and you coast. Jump to ollie; in the air,
// the dash button flips the board (kickflip, heelflip, shove-it, 360 flip, then a 540 if you chain enough).
// Land a trick to bank its points; land again inside three seconds to keep the combo going. Hit a wall flat out and
// you bail. A good line gives XP and Groove.
const TRICKS = [['Kickflip', 'flip', 100], ['Heelflip', 'heel', 110], ['Shove-it', 'shove', 90], ['360 Flip', 'tre', 180], ['540 Spin', 'spin', 260]];
export function initSkate(api) {
  const { P, T, sfx, toast, float, burst, blocked, moveIn, save, gainXP, skill, can } = api;
  let on = false, v = 0, head = 0, air = false, tricks = [], combo = { pts: 0, n: 0, t: 0, mult: 1 }, trick = null, bailT = 0, pushT = 0, rollT = 0;
  function toggle(force) { const want = force === undefined ? !on : force; if (want === on) return;
    if (want) { if (bailT > 0) return; const why = can(); if (why) { toast(why, 1800); sfx('deny'); return; } on = true; v = Math.max(v, 30); head = P.angle || 0; sfx('equip'); float(P.x, P.y - 30, '🛹', '#ff6ad5');
      if (!P.stats.skateTip) { P.stats.skateTip = 1; toast('🛹 Push with the stick, let go to coast. Jump to ollie, and tap Dash in the air for a flip trick.', 4200); } }
    else { on = false; v = 0; air = false; trick = null; tricks = []; sfx('step'); bank(); }
    P.board = on ? P.board || {} : null; }
  // the board's own movement, called in place of walking; returns [dirX, dirY, speed]
  function move(dt, ix, iy, mag) {
    const B = P.board; if (!B) return null;
    if (P.jT > 0) { B.air = true; return [Math.cos(head), Math.sin(head), v]; } // the ollie's arc carries you
    if (mag > 0.05) { const want = Math.atan2(iy, ix), turn = Math.atan2(Math.sin(want - head), Math.cos(want - head)), rate = 3.4 - Math.min(1.6, v / 120);
      head += Math.max(-rate * dt, Math.min(rate * dt, turn)); const push = Math.cos(turn) > 0 ? mag : 0.2; v = Math.min(170 * (1 + api.speedK() / 100), v + (90 * push - (Math.abs(turn) > 2 ? 160 : 0)) * dt);
      if ((pushT -= dt) <= 0 && v < 150) { pushT = 0.7; sfx('step'); } }
    else v = Math.max(0, v - 26 * dt); // coasting
    if (v < 1) return [0, 0, 0]; P.angle = head; B.v = v; B.head = head;
    if ((rollT -= dt) <= 0) { rollT = 0.22; if (v > 60 && Math.random() < 0.5) burst(P.x - Math.cos(head) * 6, P.y - Math.sin(head) * 6, '#e8e2d0', 1, 10, 0.25, 0); }
    return [Math.cos(head), Math.sin(head), v];
  }
  function after(x0, y0, dt) { // how far the board really went: a wall at speed means a bail
    if (!on || P.jT > 0 || v < 20) return; const went = Math.hypot(P.x - x0, P.y - y0), meant = v * dt;
    if (went < meant * 0.35) { if (v > 105) bail('Bail!'); else v *= 0.4; } }
  function bail(msg) { sfx('hurt'); float(P.x, P.y - 34, msg, '#ff8a9a', true); burst(P.x, P.y, '#e8e2d0', 8, 40); combo = { pts: 0, n: 0, t: 0, mult: 1 }; tricks = []; toggle(false); bailT = 1.2; api.stumble && api.stumble(); }
  function ollie() {
    if (!on || P.jT > 0) return false; const a = head, d0 = Math.max(10, v * 0.52); let d = 0;
    for (let k = d0; k >= 4; k -= 2) { const lx = P.x + Math.cos(a) * k, ly = P.y + Math.sin(a) * k; if (blocked(lx, ly, 4)) continue; let ok = true; for (let q = 2; q < k && ok; q += 2) if (blocked(P.x + Math.cos(a) * q, P.y + Math.sin(a) * q, 3, true)) ok = false; if (ok) { d = k; break; } }
    P.jx0 = P.x; P.jy0 = P.y; P.jx1 = P.x + Math.cos(a) * d; P.jy1 = P.y + Math.sin(a) * d; P.jD = P.jT = 0.5 + Math.min(0.2, v / 900); P.jH = 0.75 + v / 260; P.stuck = 0;
    air = true; tricks = []; trick = null; sfx('jump'); P.board.air = true; return true; }
  function doTrick() {
    if (!on) return false; if (!(P.jT > 0)) { if (v > 40) { float(P.x, P.y - 30, 'Manual', '#8fd3ff'); addPts('Manual', 40); } return true; }
    if (trick && trick.t < trick.dur * 0.7) return true; // one at a time
    const [nm, k, pts] = TRICKS[tricks.length === 0 ? (Math.random() * 3) | 0 : tricks.length === 1 ? 3 : 4]; // a flip, then a 360 flip, then spins
    trick = { k, t: 0, dur: k === 'spin' ? 0.42 : 0.32 }; tricks.push([nm, pts]); sfx('swing'); P.board.trick = trick; return true; }
  function addPts(nm, pts) { combo.pts += pts; combo.n++; combo.t = 3; combo.mult = 1 + Math.floor(combo.n / 3) * 0.5; combo.last = nm; }
  function land() { // touchdown: did the board come round in time?
    air = false; if (P.board) P.board.air = false; const bad = trick && trick.t < trick.dur * 0.85;
    if (bad) { trick = null; return bail('Bail!'); }
    sfx('step'); burst(P.x, P.y, '#e8e2d0', 4, 26);
    if (tricks.length) { for (const [nm, p] of tricks) addPts(nm, p); const names = tricks.map(t => t[0]).join(' + '); float(P.x, P.y - 40, `${names} · ${Math.round(combo.pts * combo.mult)}`, '#ff6ad5', true); sfx(tricks.length > 1 ? 'crit' : 'coin'); P.stats.tricks = (P.stats.tricks || 0) + tricks.length; }
    else { addPts('Ollie', 25); }
    tricks = []; trick = null; }
  function bank() { if (combo.pts >= 150) { const s = Math.round(combo.pts * combo.mult), xp = Math.round(s / 40); gainXP(xp); skill('groove', Math.round(s / 60)); float(P.x, P.y - 52, `🛹 Line banked · ${s} · +${xp} XP`, '#c99aff', true); P.stats.skateBest = Math.max(P.stats.skateBest || 0, s); save(); }
    combo = { pts: 0, n: 0, t: 0, mult: 1 }; }
  function tick(dt) {
    if (bailT > 0) bailT -= dt;
    if (on) { const why = can(true); if (why) { toggle(false); return; } }
    if (trick) { trick.t += dt; if (trick.t >= trick.dur) { trick = null; if (P.board) P.board.trick = null; } }
    if (on && air && !(P.jT > 0)) land();
    if (combo.t > 0 && !air) { combo.t -= dt; if (combo.t <= 0) bank(); }
  }
  return { toggle, move, after, ollie, trick: doTrick, tick, get on() { return on; }, get v() { return v; }, combo: () => combo.n ? { n: combo.n, pts: Math.round(combo.pts * combo.mult), mult: combo.mult, last: combo.last, t: combo.t } : null, view: () => on ? { v, head, air: P.jT > 0, trick: trick && { k: trick.k, u: Math.min(1, trick.t / trick.dur) } } : null };
}
