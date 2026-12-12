// Driving style: near misses with traffic, hard cornering at speed, flat-out runs and air time build a combo. Keep it
// going and the multiplier climbs; go quiet for a few seconds and it banks as cash. Crash and the pot is gone.
export function initStyle(api) {
  const { P, sfx, toast, cash, save, gainXP, near, crashes } = api;
  const el = document.createElement('div'); el.id = 'styleHud'; el.innerHTML = '<b></b><span></span><i><u></u></i>'; document.body.appendChild(el);
  const eB = el.querySelector('b'), eS = el.querySelector('span'), eU = el.querySelector('u');
  const HOLD = 3.2; let pot = 0, mult = 1, quiet = 0, label = '', nearCd = 0, wasNear = false, lastCr = -1, seen = new Set(), shown = '', flashT = 0;
  const S = () => (P.stats.style ||= { best: 0, total: 0, n: 0, miss: 0 });
  function add(kind, name, pts) { if (!seen.has(kind)) { seen.add(kind); if (pot > 0) mult = Math.min(5, mult + 1); } pot += pts * mult; quiet = 0; label = name; }
  function bank() { const p = Math.round(pot), pay = Math.round(p / 60); const s = S(); pot = 0; mult = 1; seen.clear(); label = '';
    if (pay < 1) return; s.n++; s.total += pay; const best = p > s.best; if (best) s.best = p; P.inv.coin = (P.inv.coin || 0) + pay; gainXP(Math.min(30, Math.round(pay / 3))); sfx('coin');
    toast(best && p >= 600 ? `🏁 New best style run: ${p.toLocaleString()} points, +${cash(pay)}` : `🏁 Style run banked: ${p.toLocaleString()} points, +${cash(pay)}`, 2800); save(); }
  function lose() { if (pot >= 120) { toast(`💥 Crashed: ${Math.round(pot).toLocaleString()} style points lost.`, 2200); flashT = 0.6; } pot = 0; mult = 1; seen.clear(); label = ''; }
  function draw() { const on = pot >= 40 || flashT > 0; const key = on ? `${label}|${mult}|${Math.round(pot / 10)}|${flashT > 0}` : ''; if (key !== shown) { shown = key; el.classList.toggle('on', on); el.classList.toggle('lost', flashT > 0 && pot < 40);
      if (on) { eB.textContent = pot < 40 ? 'CRASHED' : label + (mult > 1 ? ' ×' + mult : ''); eS.textContent = pot < 40 ? '' : Math.round(pot).toLocaleString(); } }
    if (on) eU.style.width = Math.max(0, 100 - quiet / HOLD * 100) + '%'; }
  function tick(dt, T) { const c = P.car; nearCd = Math.max(0, nearCd - dt); flashT = Math.max(0, flashT - dt); const cr = crashes(); if (lastCr < 0) lastCr = cr;
    if (!c || P.dead) { if (pot > 0) bank(); wasNear = false; lastCr = cr; draw(); return; }
    if (cr !== lastCr) { lastCr = cr; lose(); draw(); return; }
    const sp = Math.abs(c.v || 0), mx = c.max || 200, fast = sp > mx * 0.5;
    if (c.air) add('air', 'AIR TIME', 320 * dt);
    else { if (sp > mx * 0.92) add('speed', 'FLAT OUT', 45 * dt);
      if (!c.boat && Math.abs(c.steer || 0) > 0.7 && sp > mx * 0.55) add('drift', 'HARD CORNER', 95 * dt);
      const n = fast && !c.boat && near(P.x / T, P.y / T, 2.7); if (n && !wasNear && !nearCd) { nearCd = 1.1; S().miss++; mult = Math.min(5, mult + (pot > 0 ? 1 : 0)); add('miss', 'NEAR MISS', 260); sfx('dash'); } wasNear = !!n; }
    if (pot > 0) { quiet += dt; if (quiet > HOLD) bank(); } draw(); }
  return { tick, get dbg() { return [pot, quiet, mult, label, lastCr, [...seen].join('+')]; }, get pot() { return pot; }, get mult() { return mult; }, get state() { return S(); } };
}
