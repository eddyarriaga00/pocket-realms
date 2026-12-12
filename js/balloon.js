// The balloon tour: a hot-air balloon lifts off from the meadow by the Sky Wheel, drifts one slow lap out over the city
// and back, then sits on its pad for a few seconds. Board while it is down for a ride over the whole island.
export function initBalloon(api) {
  const { P, T, sfx, toast, banner, cash, save, gainXP, site, city, night } = api, FARE = 15, LAP = 96, DWELL = 16, ALT = 22, RA = 52, RB = 34;
  const S = () => (P.stats.balloon ||= { n: 0 });
  let pad = null, tryAt = 0, ph = 'dock', t = DWELL * 0.5, u = 0, ride = false, dir = null, V = { x: 0, y: 0, alt: 0, riding: false, pad: null, docked: true };
  function base() { if (pad) return pad; const now = Date.now(); if (now < tryAt) return null; tryAt = now + 2500; pad = site() || null; if (pad) { const c = city() || { x: pad.x + 60, y: pad.y }, dx = c.x - pad.x, dy = c.y - pad.y, l = Math.hypot(dx, dy) || 1; dir = [dx / l, dy / l]; V.pad = pad; V.x = pad.x; V.y = pad.y; } return pad; }
  const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  function place() { const th = u * Math.PI * 2, ax = RA * (1 - Math.cos(th)), ay = RB * Math.sin(th); V.x = pad.x + dir[0] * ax - dir[1] * ay; V.y = pad.y + dir[1] * ax + dir[0] * ay; V.alt = ALT * sm(0, 0.09, u) * sm(1, 0.91, u); V.docked = ph === 'dock'; V.riding = ride; }
  const near = () => { const p = base(); return p && !ride && Math.hypot(P.x / T - p.x, P.y / T - p.y) < 3.2 ? p : null; };
  const label = () => (ph === 'dock' ? `Board · $${FARE}` : `Back in ${Math.ceil((1 - u) * LAP)}s`);
  function board() { if (!base() || ride) return; if (ph !== 'dock') { toast(`The balloon is out on its lap. It lands again in ${Math.ceil((1 - u) * LAP)} seconds.`); sfx('deny'); return; }
    if ((P.inv.coin || 0) < FARE) { toast(`The balloon tour is ${cash(FARE)}.`); sfx('deny'); return; } P.inv.coin -= FARE; ride = true; t = Math.min(t, 2.5); sfx('door'); toast('🎈 Hold on to the basket. One lap over the island.', 3000); }
  function off(done) { ride = false; P.x = (pad.x + 1.6) * T; P.y = (pad.y + 2.2) * T; if (!done) return; const s = S(); s.n++; gainXP(25); sfx('quest'); banner('BALLOON TOUR', night() ? 'THE ISLAND BY NIGHT' : 'THE WHOLE ISLAND', `${s.n} flight${s.n > 1 ? 's' : ''} so far`, 'level', 2600); save(); }
  function tick(dt) { if (!base()) return; if (ride && P.dead) off(false);
    if (ph === 'dock') { t -= dt; if (t <= 0) { ph = 'fly'; u = 0; } } else { u += dt / LAP; if (u >= 1) { u = 0; ph = 'dock'; t = DWELL; if (ride) { place(); off(true); } } }
    place(); if (ride) { P.x = V.x * T; P.y = V.y * T; P.vx = P.vy = 0; } }
  return { tick, near, board, label, view: () => (base() ? V : null), get riding() { return ride; }, get left() { return ph === 'dock' ? 0 : Math.ceil((1 - u) * LAP); }, get state() { return S(); }, skip: n => { if (ph === 'fly') u = Math.min(0.999, u + n); else t = 0; } };
}
