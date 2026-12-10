// The law in Aozora: gunfire in the street and reckless driving raise your heat, and heat becomes stars (one to five).
// Officers come on foot, more with every star. From two stars they carry tasers; stand still beside one and you are
// arrested: a fine, a night at the Police HQ and a clean slate. Break their line of sight long enough and the stars
// drain away one by one. You cannot fight the police: run, drive, or hide.
// From three stars a police helicopter joins in: it flies after you and pins you in its searchlight. While you are in
// the beam they can always see you, so you have to outrun it in a car or get under cover before the stars will drain.
export function initWanted(api) {
  const { P, T, sfx, siren, toast, banner, burst, float, inCity, spot, hurt, cash, save, hq, teleport, floor, onBust } = api;
  let heat = 0, stars = 0, cops = [], evadeT = 0, seenT = 0, flash = 0, coolT = 0, lastP = null, heli = null; const rotor = api.rotor || (() => {});
  const NAMES = ['Ofc. Tanaka', 'Ofc. Mori', 'Sgt. Hayashi', 'Ofc. Ishii', 'Ofc. Kondo', 'Ofc. Abe', 'Sgt. Ono', 'Ofc. Fujita'];
  const LOOK = i => ({ style: ['short', 'pony', 'bob', 'short'][i % 4], hair: ['ink', 'chestnut', 'ink', 'silver'][i % 4], coat: 'night', eye: '#3b7be0' });
  function crime(amt, why) {
    if (floor() !== 1 || !inCity(P.x, P.y) || P.dead) return; const was = stars; heat = Math.min(5.99, heat + amt); stars = Math.floor(heat); coolT = 0;
    if (stars > was) { flash = 1.2; sfx('bell'); if (was === 0) toast(`🚨 ${why || 'The police are on their way.'}`, 2600); else toast(`🚨 Wanted level ${stars}`, 1800); evadeT = 0; }
  }
  function clear() { heat = 0; stars = 0; for (const c of cops) c.leave = true; evadeT = 0; siren(0); }
  function bust() {
    const fine = Math.min(P.inv.coin || 0, 30 * stars + 10); P.inv.coin = (P.inv.coin || 0) - fine; const s = stars; clear(); cops = [];
    const d = hq(); if (d) teleport(d.x, d.y + 10); banner('BUSTED', `${s} STAR${s > 1 ? 'S' : ''}`, `Fined ${cash(fine)} · released from Aozora Police HQ`, 'boss', 3000); sfx('deny'); onBust(fine); save();
  }
  function spawnCop() { const s = spot(14, 22); if (!s) return; const i = cops.length + ((Math.random() * 8) | 0); cops.push({ x: s.x * T, y: s.y * T, name: NAMES[i % NAMES.length], look: LOOK(i), cd: 1 + Math.random(), hold: 0, cop: true }); }
  function tick(dt) {
    if (floor() !== 1) { if (stars || cops.length) { clear(); cops = []; } return; }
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
    // the helicopter: arrives at three stars from off to one side, follows you with a lag (a fast car can outrun it), and
    // swings its searchlight after you. Under cover (indoors, or high on the rooftops at night) the beam can't find you
    if (stars >= 3 && !heli) { const a = Math.random() * 6.28; heli = { x: P.x + Math.cos(a) * 520, y: P.y + Math.sin(a) * 520, vx: 0, vy: 0, a: 0, lx: P.x, ly: P.y, lit: false, in: 0, leave: false, t: 0 }; toast('🚁 A police helicopter is overhead. Stay out of its searchlight.', 3000); }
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
    if (stars) { if (seen) { evadeT = 0; seenT += dt; } else { evadeT += dt; if (evadeT > 5 + stars * 2) { stars--; heat = stars + 0.5; evadeT = 0; if (!stars) { toast('You lost them. Wanted level cleared.', 2400); sfx('quest'); for (const c of cops) c.leave = true; } else toast(`Losing them… ${stars} star${stars > 1 ? 's' : ''}`, 1600); } } }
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
  return { get heli() { return heli; }, crime, tick, hud, clear, get stars() { return stars; }, get cops() { return cops; }, get evading() { return stars && evadeT > 0.5; } };
}
