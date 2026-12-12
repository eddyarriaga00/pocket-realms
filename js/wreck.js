// Sunken treasure: six marker buoys bob off the coast each day, each over something worth bringing up. Reach one by
// jet ski or by swimming and dive for it. Clear all six in a day for a bonus.
export function initWreck(api) {
  const { P, T, N, sfx, toast, banner, cash, save, gainXP, isWater, day, ok } = api, COUNT = 6;
  const FIND = [['An old lockbox', 70], ['A crate of sake, still sealed', 90], ['A diver’s lost watch', 110], ['A pearl oyster', 150], ['A ship’s brass bell', 130], ['A tin of old coins', 100], ['A jade charm', 170], ['A smuggler’s strongbox', 200]];
  const S = () => { const s = (P.stats.wreck ||= { day: -1, done: [], n: 0 }); const d = day() | 0; if (s.day !== d) { s.day = d; s.done = []; } return s; };
  let cache = null, diving = null;
  function spots() { const d = day() | 0; if (cache && cache.d === d && cache.ok === ok()) return cache.list; const list = []; cache = { d, ok: ok(), list }; if (!ok()) return list;
    let h = ((d + 11) * 2654435761) >>> 0; const rnd = () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; };
    for (let tries = 0; tries < 9000 && list.length < COUNT; tries++) { const i = 26 + Math.floor(rnd() * (N - 52)), j = 26 + Math.floor(rnd() * (N - 52)); let open = true;
      for (let a = -3; a <= 3 && open; a += 3) for (let b = -3; b <= 3; b += 3) if (!isWater(i + a, j + b)) { open = false; break; } if (!open) continue;
      let shore = false; for (let k = 0; k < 8 && !shore; k++) { const a = Math.cos(k * 0.785), b = Math.sin(k * 0.785); for (const r of [6, 9, 12]) if (!isWater(Math.round(i + a * r), Math.round(j + b * r))) { shore = true; break; } } if (!shore) continue;
      if (list.some(q => Math.hypot(q.x - i, q.y - j) < 34)) continue; const f = FIND[Math.floor(rnd() * FIND.length)];
      list.push({ id: 'buoy' + d + '_' + list.length, kind: 'buoy', i: list.length, x: i + 0.5, y: j + 0.5, yaw: rnd() * 6.28, find: f[0], pay: f[1] + Math.floor(rnd() * 40), done: false }); }
    return list; }
  function sync() { const s = S(), L = spots(); for (const q of L) q.done = s.done.includes(q.i); return L; }
  const near = () => { if (diving) return null; const px = P.x / T, py = P.y / T; for (const q of sync()) if (!q.done && Math.hypot(q.x - px, q.y - py) < 3) return q; return null; };
  function dive(q) { if (diving || !q || q.done) return; if (P.car && Math.abs(P.car.v || 0) > 60) { toast('Ease off first: you are going too fast to dive.'); sfx('deny'); return; } if (P.car) P.car.v = 0; diving = { q, t: 2.4 }; sfx('splash'); toast('🤿 Diving…', 2200); }
  function tick(dt) { if (!diving) return; if (P.dead) { diving = null; return; } if (P.car) P.car.v = 0; diving.t -= dt; if (diving.t > 0) return; const q = diving.q, s = S(); diving = null; if (s.done.includes(q.i)) return;
    s.done.push(q.i); s.n = (s.n || 0) + 1; q.done = true; const all = s.done.length >= spots().length, pay = q.pay + (all ? 300 : 0); P.inv.coin = (P.inv.coin || 0) + pay; gainXP(22); sfx('quest');
    banner('SUNKEN TREASURE', '+' + cash(pay), all ? `${q.find} · that is every buoy today, +${cash(300)} bonus` : `${q.find} · ${s.done.length} of ${spots().length} today`, 'level', 3400); save(); }
  return { tick, near, dive, spots: sync, get diving() { return !!diving; }, get state() { return S(); } };
}
