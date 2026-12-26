// Elements and reactions. Sword arts and the storm carry an element; a foe hit by one keeps it as an aura for a few
// seconds (some foes are born with one: embers burn, static slimes crackle, frost wolves are cold, and rain soaks
// everything). Hit an aura with a different element and the two react:
//   Melt (Pyro + Cryo) and Vaporize (Pyro + Hydro) multiply the hit; Overloaded (Pyro + Electro) explodes;
//   Frozen (Cryo + Hydro) locks the foe in ice, and the next hit shatters it; Superconduct (Cryo + Electro) bursts
//   and leaves foes taking more damage; Electro-Charged (Hydro + Electro) shocks over time and arcs to wet foes
//   nearby; Swirl (Anemo + any) spreads the aura it hits to everything around.
export const EL = {
  pyro: { name: 'Pyro', col: '#ff6a2b' }, hydro: { name: 'Hydro', col: '#4fb4ff' }, electro: { name: 'Electro', col: '#b57aff' },
  cryo: { name: 'Cryo', col: '#9fefff' }, anemo: { name: 'Anemo', col: '#5fe0c8' },
};
const RX = {
  melt: { name: 'Melt', col: '#ffb38a' }, vaporize: { name: 'Vaporize', col: '#ff9a6b' }, overload: { name: 'Overloaded', col: '#ff6a8a' },
  frozen: { name: 'Frozen', col: '#bff4ff' }, shatter: { name: 'Shatter', col: '#e8f6ff' }, superconduct: { name: 'Superconduct', col: '#c9b8ff' },
  charged: { name: 'Electro-Charged', col: '#d49aff' }, swirl: { name: 'Swirl', col: '#7ff5dc' },
};

export function initElements(api) {
  const { enemies, damage, float, burst, ring, bolt, sfx, shake, floor, rain, onReact } = api;
  const AURA_T = 7;
  const native = e => e.kind === 'ember' ? 'pyro' : e.kind === 'slime' ? (floor() === 1 ? 'electro' : floor() === 3 ? 'hydro' : null) : e.kind === 'wolf' && floor() === 1 ? 'cryo' : null;
  const aura = e => e.aura && e.aura.t > 0 ? e.aura.el : native(e);
  const near = (e, r) => enemies().filter(o => !o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < r);
  function show(e, k) { const R = RX[k]; float(e.x, e.y - 34, R.name, R.col, true, e); onReact && onReact(k); }

  // a hit of element `el` for `n` on foe `e`: returns the damage to deal after any reaction
  function apply(e, n, el, a) {
    if (e.dead) return n;
    if (e.frozen > 0 && el !== 'cryo' && el !== 'hydro') { e.frozen = 0; show(e, 'shatter'); burst(e.x, e.y - 6, '#e8f6ff', 14, 70, 0.4); sfx('crit'); n = Math.round(n * 1.4) + 3; }
    if (!el) return e.shred > 0 ? Math.round(n * 1.4) : n;
    const have = aura(e); let used = false;
    if (have && have !== el) {
      const pair = [have, el].sort().join('+');
      if (el === 'anemo') { // swirl: carry the aura to everyone close, and hit them with it
        show(e, 'swirl'); ring(e.x, e.y + 4, 40, EL[have].col); burst(e.x, e.y - 4, EL[have].col, 14, 70, 0.45);
        for (const o of near(e, 44)) { o.aura = { el: have, t: AURA_T }; damage(o, Math.max(2, Math.round(n * 0.5)), Math.atan2(o.y - e.y, o.x - e.x), { col: EL[have].col, noEl: true }); }
        n = Math.round(n * 1.2); used = true;
      } else if (have === 'anemo') { /* anemo never sticks */ }
      else if (pair === 'cryo+pyro') { show(e, 'melt'); n = Math.round(n * (el === 'pyro' ? 2 : 1.5)); used = true; burst(e.x, e.y - 6, '#ffb38a', 10, 50, 0.4); }
      else if (pair === 'hydro+pyro') { show(e, 'vaporize'); n = Math.round(n * (el === 'hydro' ? 2 : 1.5)); used = true; burst(e.x, e.y - 8, '#f4f8ff', 16, 40, 0.6, -40); }
      else if (pair === 'electro+pyro') { // overloaded: a blast that throws everything back
        show(e, 'overload'); used = true; ring(e.x, e.y + 4, 36, '#ff6a8a'); burst(e.x, e.y - 6, '#ff6a2b', 18, 110, 0.5); burst(e.x, e.y - 6, '#b57aff', 8, 80, 0.4); shake(0.3); sfx('slam');
        for (const o of [e, ...near(e, 36)]) { const aa = Math.atan2(o.y - e.y, o.x - e.x) || a; if (o !== e) damage(o, Math.round(n * 0.8) + 4, aa, { col: '#ff6a8a', fin: true, noEl: true }); o.kx = Math.cos(aa) * 240; o.ky = Math.sin(aa) * 240; }
        n = Math.round(n * 0.8) + 4;
      } else if (pair === 'cryo+hydro') { show(e, 'frozen'); used = true; e.frozen = 2.6; e.kx = e.ky = 0; burst(e.x, e.y - 6, '#bff4ff', 14, 40, 0.5); sfx('crit'); }
      else if (pair === 'cryo+electro') { show(e, 'superconduct'); used = true; ring(e.x, e.y + 4, 32, '#c9b8ff'); for (const o of [e, ...near(e, 32)]) { o.shred = 8; if (o !== e) damage(o, Math.round(n * 0.4) + 2, a, { col: '#c9b8ff', noEl: true }); } }
      else if (pair === 'electro+hydro') { show(e, 'charged'); used = true; e.ec = { t: 2.2, tick: 0.45, n: Math.max(2, Math.round(n * 0.35)) }; }
      if (used && e.aura) e.aura.t = 0; // the reaction uses the applied aura up (an innate one stays)
    }
    if (!used && el !== 'anemo') { if (have === el && e.aura) e.aura.t = AURA_T; else if (!have || have === el || !native(e)) e.aura = { el, t: AURA_T }; }
    return e.shred > 0 ? Math.round(n * 1.4) : n;
  }

  let rainT = 0;
  function tick(dt) {
    const raining = rain(); rainT -= dt;
    for (const e of enemies()) {
      if (e.dead) continue;
      if (e.aura && e.aura.t > 0) e.aura.t -= dt;
      if (e.shred > 0) e.shred -= dt;
      if (e.ec) { e.ec.t -= dt; e.ec.tick -= dt;
        if (e.ec.tick <= 0) { e.ec.tick = 0.5; damage(e, e.ec.n, 0, { col: '#d49aff', noEl: true, quiet: true }); for (const o of near(e, 42)) if (aura(o) === 'hydro') { bolt(e.x, e.y - 6, o.x, o.y - 6, 5, 0.2); damage(o, e.ec.n, 0, { col: '#d49aff', noEl: true, quiet: true }); } sfx('zap'); }
        if (e.ec.t <= 0) e.ec = null; }
      if (raining && rainT <= 0 && native(e) !== 'pyro' && !(e.aura && e.aura.t > 0 && e.aura.el !== 'hydro')) e.aura = { el: 'hydro', t: 3 }; // rain soaks them
    }
    if (rainT <= 0) rainT = 1;
  }
  return { apply, tick, aura, EL };
}
