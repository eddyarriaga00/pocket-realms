// The Sky Wheel: a Ferris wheel on open ground outside Aozora City. It turns all day and lights up at night.
// Pay the fare at the foot of it for one full turn in a gondola, with the whole city under you.
export function initWheel(api) {
  const { P, T, sfx, toast, banner, cash, save, gainXP, site, night } = api, FARE = 6, R = 7, HUB = 8.4, TURN = 48, W = Math.PI * 2 / TURN;
  const S = () => (P.stats.wheel ||= { n: 0, night: 0 });
  let at = null, tryAt = 0, ang = 0, ride = null; const V = { x: 0, y: 0, ang: 0, R, HUB, riding: false, th: 0 };
  function spot() { if (at) return at; const now = Date.now(); if (now < tryAt) return null; tryAt = now + 2500; at = site() || null; return at; }
  const near = () => { const a = spot(); return a && !ride && Math.hypot(P.x / T - a.x, P.y / T - (a.y + 1.6)) < 2.6 ? a : null; };
  function board() { const a = spot(); if (!a || ride) return; if ((P.inv.coin || 0) < FARE) { toast(`The Sky Wheel is ${cash(FARE)} a turn.`); sfx('deny'); return; }
    P.inv.coin -= FARE; ride = { t: 0, a0: ang, bx: P.x, by: P.y }; sfx('door'); toast('🎡 One full turn. Enjoy the view.', 2600); }
  function off(done) { const r = ride; ride = null; P.x = r.bx; P.y = r.by; if (!done) return; const s = S(); s.n++; if (night()) s.night++; gainXP(12); sfx('quest'); banner('SKY WHEEL', night() ? 'THE CITY AT NIGHT' : 'ONE FULL TURN', `${s.n} ride${s.n > 1 ? 's' : ''} so far`, 'level', 2400); save(); }
  function tick(dt) { ang = (ang + W * dt) % (Math.PI * 2); if (!ride) return; if (P.dead) { off(false); return; } ride.t += dt; const a = spot(), th = ang - ride.a0; P.x = (a.x + Math.sin(th) * R) * T; P.y = a.y * T; if (ride.t >= TURN) off(true); }
  return { tick, near, board, get riding() { return !!ride; }, get left() { return ride ? Math.ceil(TURN - ride.t) : 0; },
    view: () => { const a = spot(); if (!a) return null; V.x = a.x; V.y = a.y; V.ang = ang; V.riding = !!ride; V.th = ride ? ang - ride.a0 : 0; return V; }, get state() { return S(); } };
}
