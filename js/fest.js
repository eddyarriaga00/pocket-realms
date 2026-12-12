// Lantern festivals and fortunes. Every town has a fortune box: one draw a day for a blessing. Each night one town hosts
// the lantern festival, with paper lanterns over the square and fireworks until dawn; fortunes drawn there are free and luckier.
export function initFest(api) {
  const { P, T, sfx, toast, banner, cash, save, gainXP, towns, day, night, free } = api, FEE = 5;
  const TIERS = [['A QUIET DAY', 'Nothing today. Tomorrow will be kinder.', 0], ['SMALL BLESSING', 'A little luck in your pocket.', 25], ['BLESSING', 'Things go your way today.', 70], ['GREAT BLESSING', 'The best fortune in the box!', 220]];
  const S = () => (P.stats.lanf ||= { told: -1, draw: -1, n: 0, fn: 0 });
  let boxes = null, key = null; const V = { x: 0, y: 0, on: false, name: '' };
  function list() { const Hs = towns(); if (key === Hs) return boxes; key = Hs; boxes = [];
    Hs.forEach((H, n) => { const cs = []; for (let r = 5; r <= 17; r += 2) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + r * 0.7; cs.push([Math.round(H.i + Math.cos(a) * r) + 0.5, Math.round(H.j + Math.sin(a) * r) + 0.5]); } const c = cs.find(q => free(q[0], q[1])); if (c) boxes.push({ id: 'omi' + n, kind: 'omikuji', n, town: H.name, x: c[0], y: c[1], yaw: 0 }); });
    return boxes; }
  const host = () => { const Hs = towns(); return Hs.length ? Hs[(day() | 0) % Hs.length] : null; };
  const on = () => !!(night() && host());
  const near = () => { const px = P.x / T, py = P.y / T; for (const q of list()) if (Math.hypot(q.x - px, q.y - py) < 2.6) return q; return null; };
  const drawn = () => S().draw === (day() | 0);
  function draw(q) { const s = S(), d = day() | 0, H = host(), fest = on() && H && H.name === q.town; if (s.draw === d) { toast('One fortune a day. Come back tomorrow.'); sfx('deny'); return; }
    if (!fest && (P.inv.coin || 0) < FEE) { toast(`A fortune is ${cash(FEE)}.`); sfx('deny'); return; } if (!fest) P.inv.coin -= FEE;
    const r = Math.random(); let t = r < 0.18 ? 0 : r < 0.62 ? 1 : r < 0.9 ? 2 : 3; if (fest) t = Math.min(3, t + 1); const [name, line, pay] = TIERS[t]; s.draw = d; s.n++; if (fest) s.fn++; if (pay) { P.inv.coin = (P.inv.coin || 0) + pay; gainXP(10 + t * 6); }
    sfx(t >= 2 ? 'quest' : 'page'); banner(fest ? 'FESTIVAL FORTUNE' : 'FORTUNE', name, pay ? `${line} +${cash(pay)}` : line, 'level', 3600); save(); }
  function tick() { const s = S(), d = day() | 0, H = host(); if (H && night() && s.told !== d) { s.told = d; toast(`🎆 Tonight: the lantern festival in ${H.name}. Fireworks until dawn, and the fortunes there are free.`, 6000); } }
  return { tick, list, near, draw, drawn, host, get on() { return on(); }, view: () => { const H = host(); if (!H) return null; V.x = H.i + 0.5; V.y = H.j + 0.5; V.on = !!night(); V.name = H.name; return V; }, get state() { return S(); } };
}
