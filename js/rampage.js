// Rampage: three totems stand around Aozora City. Touch one and the drains boil over for 60 seconds: break as many slimes
// as you can before the clock runs out. Medals pay once per totem; beating your best pays a little every time.
export function initRampage(api) {
  const { P, T, sfx, toast, banner, cash, save, gainXP, spot, center, spawn, alive, busy } = api, clear = api.clear || (() => true), TIME = 60, TIERS = [[12, 'BRONZE', 60], [24, 'SILVER', 150], [38, 'PLATINUM', 320]], NAMES = ['Drain Riot', 'Gutter Flood', 'Slime Storm'];
  const S = () => (P.stats.ramp ||= { spots: null, best: {}, medal: {}, n: 0 });
  const el = document.createElement('div'); el.id = 'rampHud'; el.innerHTML = '<b></b><span></span><i><u></u></i>'; document.body.appendChild(el);
  let run = null, cache = null, cacheOf = null, shown = '', checked = false; const NONE = [];
  function spots() { const c = center(); if (!c) return NONE; const s = S();
    if (!s.spots) { s.spots = []; for (let k = 0; k < 3; k++) { let q = null; for (let a = 0; a < 30 && !q; a++) { const p = spot(8 + k * 6, 30 + k * 12, c); if (p && clear(p.x, p.y) && !s.spots.some(o => Math.hypot(o[0] - p.x, o[1] - p.y) < 16)) q = p; } if (q) s.spots.push([Math.round(q.x) + 0.5, Math.round(q.y) + 0.5]); } save(); }
    if (!checked) { checked = true; let moved = false; s.spots.forEach((o, k) => { if (clear(o[0], o[1])) return; for (let a = 0; a < 40; a++) { const p = spot(8 + k * 6, 30 + k * 12, c); if (p && clear(p.x, p.y) && !s.spots.some((u, n) => n !== k && Math.hypot(u[0] - p.x, u[1] - p.y) < 16)) { s.spots[k] = [Math.round(p.x) + 0.5, Math.round(p.y) + 0.5]; moved = true; break; } } }); if (moved) { s.spots = s.spots.slice(); save(); } } // an older save may have a totem on a doorstep: move it once
    if (cacheOf !== s.spots) { cacheOf = s.spots; cache = s.spots.map((p, n) => ({ id: 'ramp' + n, kind: 'ramp', n, name: NAMES[n], x: p[0], y: p[1], yaw: 0, get live() { return !!run && run.q === this; }, get medal() { return S().medal['ramp' + n] || 0; } })); }
    return cache; }
  const near = () => { if (run) return null; const px = P.x / T, py = P.y / T; for (const q of spots()) if (Math.hypot(q.x - px, q.y - py) < 2.4) return q; return null; };
  function start(q) { if (run) return; if (busy()) { toast('Not now. Finish what you are doing first.'); sfx('deny'); return; }
    run = { q, t: TIME, kills: 0, pests: [], wave: 0, cd: 0 }; sfx('roar'); banner('RAMPAGE', q.name.toUpperCase(), `Break slimes for ${TIME} seconds. ${TIERS.map(t => t[0]).join(' / ')} for medals.`, 'level', 2400); feed(); }
  function feed(dt = 0) { run.cd -= dt; const live = run.pests.filter(alive); run.kills += run.pests.length - live.length; run.pests = live; if (live.length < 6 && run.cd <= 0) { run.cd = 0.8; run.wave++; run.pests.push(...spawn(run.q.x * T, run.q.y * T, run.wave === 1 ? 4 : 1)); } }
  function end(fled) { const r = run, s = S(), id = r.q.id; run = null; shown = ''; el.classList.remove('on'); for (const e of r.pests) if (alive(e)) e.dead = true;
    if (fled) { toast('Rampage abandoned.'); sfx('deny'); return; }
    let tier = 0; for (let k = 0; k < TIERS.length; k++) if (r.kills >= TIERS[k][0]) tier = k + 1; const had = s.medal[id] || 0, best = s.best[id] || 0; let pay = 0;
    for (let k = had; k < tier; k++) pay += TIERS[k][2]; if (tier > had) s.medal[id] = tier; if (r.kills > best) { s.best[id] = r.kills; if (best) pay += 20; } s.n++;
    if (pay) { P.inv.coin = (P.inv.coin || 0) + pay; gainXP(20 + tier * 15); } sfx(tier ? 'rank' : 'ui');
    banner('RAMPAGE OVER', `${r.kills} BROKEN`, tier ? `${TIERS[tier - 1][1]} medal${pay ? ' · +' + cash(pay) : ''}` : `${TIERS[0][0]} for bronze. Try again any time.`, 'level', 3400); save(); }
  function tick(dt) { if (!run) return; if (P.dead) { end(true); return; } run.t -= dt; feed(dt);
    if (Math.hypot(P.x / T - run.q.x, P.y / T - run.q.y) > 16) { end(true); return; } if (run.t <= 0) { end(false); return; }
    const k = Math.ceil(run.t) + '|' + run.kills; if (k === shown) return; shown = k; // touch the page only when a number changes
    el.classList.add('on'); el.children[0].textContent = 'RAMPAGE · ' + Math.ceil(run.t) + 's'; el.children[1].textContent = run.kills; el.children[2].firstChild.style.width = Math.min(100, run.kills / TIERS[2][0] * 100) + '%'; }
  return { tick, spots, near, start, get on() { return !!run; }, get run() { return run; }, get state() { return S(); }, medals: () => Object.values(S().medal).reduce((a, b) => a + (b > 0 ? 1 : 0), 0), top: () => Object.values(S().medal).filter(m => m >= 3).length };
}
