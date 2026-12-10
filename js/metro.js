// The Aozora Metro (Sakura Line): five station entrances on the city's sidewalks, each a stairway down with a lit M sign.
// Walk up, tap Metro, pick a stop and pay the fare: the screen goes to a rattling carriage ride through the tunnel, with the
// next-stop board ticking over, and you come up the stairs at the other end. Only on the city floor, never mid-fight or wanted.
const STOPS = [['central', 'Aozora Central', 5, -6], ['north', 'Neon Row', 0, -24], ['east', 'Harbor Street', 24, 2], ['south', 'Sakura Park', 2, 24], ['west', 'West Gate', -24, -2]];
export const LINE_COL = '#ff6ad5', FARE = 4;
export function initMetro(api) {
  const { P, T, N, world, floor, sfx, toast, save, busy, travel, onOpen } = api;
  let list = null, forW = null, el = null, from = null, ride = null;
  function gen() {
    const W = world(); forW = W; list = []; const C = W.town && W.town.city; if (!C || !W.road) return;
    const road = (i, j) => (i < 0 || j < 0 || i >= N || j >= N) ? 0 : W.road[j * N + i];
    for (const [id, name, ox, oy] of STOPS) {
      let best = null;
      for (let r = 0; r <= 7 && !best; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = C.si + ox + di, j = C.sj + oy + dj; if (road(i, j) !== 4) continue;
        // the kerb side: the nearest asphalt in a straight line from this slab
        let kx = 0, ky = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= 2 && !kx && !ky; k++) if (road(i + dx * k, j + dy * k) === 3) { kx = dx; ky = dy; }
        if (!kx && !ky) continue;
        // room along the sidewalk for the stairwell, and nothing solid on it
        const ax = ky ? 1 : 0, ay = kx ? 1 : 0; let ok = true; for (let s = -1; s <= 1 && ok; s++) if (road(i + ax * s, j + ay * s) !== 4) ok = false;
        if (!ok) continue; if (W.grid && (W.grid[j * N + i] || []).some(o => !o.gone && o.solid)) continue;
        best = { id, name, x: i + 0.5, y: j + 0.5, kx, ky };
      }
      if (best) list.push(best);
    }
  }
  function ensure() { if (floor() !== 1) return null; const W = world(); if (forW !== W) gen(); return list; }
  const all = () => ensure() || [];
  function near() { for (const s of all()) if (Math.hypot(s.x * T - P.x, s.y * T - P.y) < 30) return s; return null; }
  function sheet() {
    if (el) return el; el = document.createElement('div'); el.id = 'metro'; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b) { go(b.dataset.stop); return; } if (e.target.closest('[data-x]') || e.target === el) close(); });
    return el;
  }
  function open(s) {
    if (busy()) { toast('Not now. Finish what you are doing first.'); sfx('deny'); return; }
    from = s; onOpen && onOpen(); const L = all(), i0 = L.indexOf(s);
    sheet().innerHTML = `<div class="eatsCard metroCard"><div class="eatsTop"><b><span class="mBadge">M</span> ${s.name}</b><small>Sakura Line · every stop $${FARE} · wallet $${P.inv.coin}</small><button data-x>✕</button></div>
      <div class="mLine">${L.map((q, i) => `<button data-stop="${q.id}" class="mStop${q === s ? ' here' : ''}"${q === s ? ' disabled' : ''}><i></i><b>${q.name}</b><small>${q === s ? 'You are here' : `${Math.abs(i - i0)} stop${Math.abs(i - i0) > 1 ? 's' : ''} · ${Math.round(Math.hypot(q.x - s.x, q.y - s.y) * 1.5)} m`}</small></button>`).join('')}</div></div>`;
    el.classList.add('open'); sfx('ui');
  }
  function close() { if (el) el.classList.remove('open'); }
  function check() { if (busy()) { toast('Not now. Finish what you are doing first.'); sfx('deny'); return false; } return true; }
  function go(id) {
    const to = all().find(q => q.id === id); if (!to || !from || to === from) return;
    if (P.inv.coin < FARE) { toast(`The fare is $${FARE}.`); sfx('deny'); return; }
    P.inv.coin -= FARE; close(); P.stats.metro = (P.stats.metro || 0) + 1; save();
    // the ride: a dark carriage, strip lights flicking past, the board ticking to the stop
    rideTo(from, to, () => travel((to.x + (to.ky ? 1.8 : 0)) * T - to.kx * 6, (to.y + (to.kx ? 1.8 : 0)) * T - to.ky * 6), true); // up the stairs and out beside the railing
  }
  // the carriage ride over the screen; `arrive` runs under cover of it, halfway through
  function rideTo(from, to, arrive, say) {
    let rd = document.getElementById('metroRide'); if (!rd) { rd = document.createElement('div'); rd.id = 'metroRide'; document.body.appendChild(rd); }
    rd.innerHTML = `<div class="mTun"></div><div class="mBoard"><small>SAKURA LINE · NEXT STOP</small><b>${to.name}</b><em>${from.name} → ${to.name}</em></div>`;
    rd.classList.remove('out'); rd.classList.add('on'); sfx('train'); ride = { to, t: 0 };
    setTimeout(arrive, 1500);
    setTimeout(() => { rd.classList.add('out'); if (say) toast(`🚇 ${to.name}`, 1600); }, 2300);
    setTimeout(() => { rd.classList.remove('on', 'out'); ride = null; }, 3000);
  }
  return { all, near, open, close, rideTo, check, get isOpen() { return !!(el && el.classList.contains('open')); }, get riding() { return !!ride; } };
}
