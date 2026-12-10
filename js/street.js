// Street events: now and then, somewhere on the pavement near you, someone screams "Thief!" and a snatcher in a dark hoodie
// bolts with their bag. Run him down (or clip him with a car) and the bag is yours to decide about: carry it back to the
// victim for a reward and a good word, or walk off with it for more cash and a wanted star. If he gets far enough ahead
// he is gone. Only in the city, only on foot or in a car, and never while something else is going on.
const THIEF_LOOK = { style: 'short', hair: 'ink', coat: 'night', eye: '#7a7f8c' };
const VICTIMS = [{ name: 'Mrs. Aoki', look: { style: 'bob', hair: 'silver', coat: 'rose', eye: '#6a5a8a' } }, { name: 'Kenji', look: { style: 'short', hair: 'chestnut', coat: 'sky', eye: '#3b7be0' } },
  { name: 'Yui', look: { style: 'pony', hair: 'ink', coat: 'mint', eye: '#4a9a7a' } }, { name: 'Mr. Sato', look: { style: 'short', hair: 'silver', coat: 'amber', eye: '#7a5a3a' } }];
export function initStreet(api) {
  const { P, T, sfx, toast, burst, float, give, glass, save, move, spot, busy, crime, mark, inCity } = api;
  let ev = null, cool = 70 + Math.random() * 60;
  function start() {
    const v = spot(7, 12); if (!v) return false; const V = VICTIMS[(Math.random() * VICTIMS.length) | 0];
    const vx = v.x * T, vy = v.y * T, away = Math.atan2(vy - P.y, vx - P.x);
    ev = { st: 'run', t: 0, far: 0, victim: { x: vx, y: vy, name: V.name, look: V.look, talk: true, ev: 1 }, thief: { x: vx + Math.cos(away) * 14, y: vy + Math.sin(away) * 14, a: away, look: THIEF_LOOK, name: 'Snatcher', run: 1, ev: 1 }, hold: 0 };
    sfx('deny'); float(vx, vy - 40, 'Thief! He took my bag!', '#ff7aa8', true); toast(`🚨 ${V.name} was robbed. Catch the snatcher!`, 2600); return true;
  }
  function tick(dt) {
    if (!ev) { if (busy() || !inCity(P.x, P.y)) return; if ((cool -= dt) <= 0) { cool = 150 + Math.random() * 130; start(); } return; }
    const e = ev, th = e.thief, vi = e.victim; e.t += dt;
    if (e.st === 'run') {
      const dx = th.x - P.x, dy = th.y - P.y, d = Math.hypot(dx, dy);
      // he runs from you, weaving, and turns when a wall or a car is in the way
      const want = Math.atan2(dy, dx) + Math.sin(e.t * 1.7) * 0.5, da = Math.atan2(Math.sin(want - th.a), Math.cos(want - th.a)); th.a += Math.max(-dt * 3, Math.min(dt * 3, da));
      const sp = (d < 40 ? 84 : 74) * (1 - Math.min(0.22, e.t / 40)); /* you sprint at ~82, he tires as he runs */ if (!move(th, Math.cos(th.a) * sp * dt, Math.sin(th.a) * sp * dt, 4)) { th.a += (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2; }
      if (Math.random() < 0.25) burst(th.x, th.y + 2, '#c8ccd6', 1, 14, 0.3, 0);
      const caughtCar = P.car && Math.abs(P.car.v || 0) > 40 && d < 20, caughtFoot = !P.car && d < 16;
      if (caughtFoot) e.hold += dt; else e.hold = Math.max(0, e.hold - dt);
      if (caughtCar || e.hold > 0.25) { e.st = 'bag'; e.bt = 0; e.keepAt = Math.hypot(vi.x - P.x, vi.y - P.y) + 420; th.down = 1.5; sfx('slam'); burst(th.x, th.y - 10, '#ffffff', 14, 60, 0.5); float(th.x, th.y - 40, caughtCar ? 'Ow! Okay, okay!' : 'Let go! Take it!', '#ffb0b8', true);
        toast(`👜 You got the bag back. Return it to ${vi.name} (marked), or keep it…`, 3200); mark && mark(vi.x / T, vi.y / T, `${vi.name}'s bag`); sfx('quest'); return; }
      if (d > 360) e.far += dt; else e.far = 0;
      if (e.far > 3 || e.t > 45) { toast('He got away. The bag is gone.', 2200); sfx('deny'); end(); }
    } else if (e.st === 'bag') { e.bt += dt;
      // the snatcher limps off; the victim waits where it happened
      th.down -= dt; if (th.down <= 0) { const a = Math.atan2(th.y - P.y, th.x - P.x); move(th, Math.cos(a) * 60 * dt, Math.sin(a) * 60 * dt, 4); }
      const dv = Math.hypot(vi.x - P.x, vi.y - P.y);
      if (dv < 26 && !P.car) { // returned
        give('coin', 60, P.x, P.y - 24); glass(10); P.stats.goodDeeds = (P.stats.goodDeeds || 0) + 1; float(vi.x, vi.y - 40, 'My bag! Thank you so much!', '#5fe0c8', true); burst(vi.x, vi.y - 20, '#5fe0c8', 20, 60, 0.6, -20); sfx('level');
        toast(`🙏 ${vi.name} thanks you: $60 and 10 Star Glass. Good deeds: ${P.stats.goodDeeds}`, 3000); mark && mark(null); end(); save(); return; }
      if (dv > e.keepAt || e.bt > 150) { // kept: you walked off the other way
        give('coin', 110, P.x, P.y - 24); P.stats.keptBags = (P.stats.keptBags || 0) + 1; mark && mark(null); toast('You kept the bag: $110. Someone saw you, though.', 2800); crime(1.2, 'You kept a stolen bag. The police want a word.'); end(); save(); }
    }
  }
  function end() { ev = null; }
  // the people to draw, and their labels
  const people = () => ev ? [ev.victim, ev.thief].filter(p => !(p === ev.thief && ev.st === 'bag' && Math.hypot(p.x - P.x, p.y - P.y) > 420)) : [];
  function labels() {
    if (!ev) return []; const L = [];
    if (ev.st === 'run') L.push({ x: ev.thief.x, y: ev.thief.y, h: 30, text: '▼ Snatcher', col: '#ff5a7a' }); else L.push({ x: ev.victim.x, y: ev.victim.y, h: 30, text: `▼ Return the bag to ${ev.victim.name}`, col: '#5fe0c8' });
    if (ev.st === 'bag') { const dv = Math.hypot(ev.victim.x - P.x, ev.victim.y - P.y); if (dv > ev.keepAt - 120) L.push({ x: P.x, y: P.y, h: 44, text: 'Keep walking to keep the bag…', col: '#ff9ab8' }); }
    return L;
  }
  return { tick, people, labels, start, get on() { return !!ev; }, get state() { return ev && ev.st; } };
}
