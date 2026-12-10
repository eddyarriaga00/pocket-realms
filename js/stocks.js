// The Laptop app: the Aozora Exchange. Five city companies whose prices wander as the game runs, and lurch on what you do,
// GTA style: rob the Aozora Mart and Mart Holdings slides; a Gate break sends Hollow Labs up; wreck cars and Kaze Motors
// sells more of them. Buy low, sell high. Only with a laptop from the Aozora Mart (the Nova Pro trades without fees).
export const TICK = [
  ['AOZ', 'Aozora Rail', '🚇', '#5fe0c8', 42, 0.012], ['NEON', 'Neon Beat Records', '🎧', '#ff6ad5', 18, 0.03], ['KAZE', 'Kaze Motors', '🏍️', '#8fd3ff', 64, 0.02],
  ['HOLO', 'Hollow Labs', '🌀', '#b57aff', 120, 0.04], ['MART', 'Mart Holdings', '🏪', '#ff9a6b', 25, 0.015],
];
export function initStocks(api) {
  const { P, sfx, toast, save, laptop, rerender } = api;
  const S = () => { const s = (P.stats.stk ||= { own: {}, cost: {}, p: {}, h: {}, pl: 0 }); for (const [id, , , , p0] of TICK) { if (!s.p[id]) s.p[id] = p0; if (!s.h[id]) s.h[id] = [s.p[id]]; } return s; };
  let t = 0, sel = 'AOZ', news = '';
  const r2 = v => Math.round(v * 100) / 100;
  function step(id, k) { const s = S(), T0 = TICK.find(q => q[0] === id), p0 = T0[4]; let p = s.p[id]; p *= Math.exp(k); p += (p0 - p) * 0.01; p = Math.max(p0 * 0.25, Math.min(p0 * 4, p)); s.p[id] = r2(p); const h = s.h[id]; h.push(s.p[id]); if (h.length > 48) h.shift(); }
  function tick(dt) { t += dt; if (t < 15) return; t = 0; for (const [id, , , , , vol] of TICK) step(id, (Math.random() * 2 - 1) * vol + (Math.random() < 0.02 ? (Math.random() < 0.5 ? -1 : 1) * vol * 4 : 0)); if (open()) rerender(); }
  // the city moves the market
  function shock(id, k, why) { step(id, k); news = why; if (open()) rerender(); }
  const open = () => { const b = document.querySelector('#phBody .stk'); return !!b; };
  const fee = () => (laptop() >= 2 ? 0 : 0.01);
  function trade(id, n) {
    const s = S(), p = s.p[id], have = s.own[id] || 0;
    if (n > 0) { const cost = Math.ceil(p * n * (1 + fee())); if ((P.inv.coin || 0) < cost) { sfx('deny'); toast(`Not enough cash: $${cost} for ${n} ${id}.`); return; }
      P.inv.coin -= cost; s.cost[id] = r2(((s.cost[id] || 0) * have + cost) / (have + n)); s.own[id] = have + n; sfx('coin'); }
    else { const m = Math.min(have, -n); if (!m) { sfx('deny'); return; } const got = Math.floor(p * m * (1 - fee())); P.inv.coin = (P.inv.coin || 0) + got; s.pl = r2((s.pl || 0) + got - (s.cost[id] || p) * m); s.own[id] = have - m; if (!s.own[id]) { delete s.own[id]; delete s.cost[id]; } sfx('coin'); }
    save(); rerender();
  }
  function spark(h, col) { const lo = Math.min(...h), hi = Math.max(...h), w = 280, H = 70, d = h.map((v, i) => `${(i / Math.max(1, h.length - 1) * w).toFixed(1)},${(H - 4 - (v - lo) / Math.max(0.01, hi - lo) * (H - 8)).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${w} ${H}" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".45"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><polygon points="0,${H} ${d} ${w},${H}" fill="url(#sg)"/><polyline points="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/></svg>`; }
  function view() {
    if (!laptop()) return `<div class="stk stkLock"><i>💻</i><b>No laptop yet</b><small>Buy one at the Aozora Mart downtown (Laptops & Tech table) to trade on the Aozora Exchange.</small></div>`;
    const s = S(), T = TICK.find(q => q[0] === sel), h = s.h[sel], p = s.p[sel], ch = h.length > 1 ? (p / h[0] - 1) * 100 : 0, have = s.own[sel] || 0, worth = TICK.reduce((a, [id]) => a + (s.own[id] || 0) * s.p[id], 0);
    const rows = TICK.map(([id, name, em, col]) => { const hh = s.h[id], c = hh.length > 1 ? (s.p[id] / hh[0] - 1) * 100 : 0; return `<button class="stkRow${id === sel ? ' on' : ''}" data-stk="sel" data-v="${id}" style="--c:${col}"><i>${em}</i><b>${id}<small>${name}</small></b><span>$${s.p[id].toFixed(2)}</span><em class="${c >= 0 ? 'up' : 'dn'}">${c >= 0 ? '▲' : '▼'} ${Math.abs(c).toFixed(1)}%</em></button>`; }).join('');
    return `<div class="stk"><div class="stkHead"><small>Aozora Exchange · ${laptop() >= 2 ? 'Nova Pro · no fees' : 'Aozora Air · 1% fee'}</small><b>Portfolio $${Math.round(worth)}</b><span class="${(s.pl || 0) >= 0 ? 'up' : 'dn'}">Realised ${(s.pl || 0) >= 0 ? '+' : '−'}$${Math.abs(Math.round(s.pl || 0))}</span></div>
      <div class="stkChart" style="--c:${T[3]}"><div class="stkCT"><b>${T[2]} ${T[1]}</b><span>$${p.toFixed(2)} <em class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%</em></span></div>${spark(h, T[3])}
        <div class="stkTrade"><span>You own <b>${have}</b>${have ? ` · paid $${(s.cost[sel] || 0).toFixed(2)}` : ''}</span><button data-stk="b" data-v="1">Buy 1</button><button data-stk="b" data-v="10">Buy 10</button><button data-stk="s" data-v="1" ${have ? '' : 'disabled'}>Sell 1</button><button data-stk="s" data-v="999" ${have ? '' : 'disabled'}>Sell all</button></div></div>
      ${news ? `<div class="stkNews">📰 ${news}</div>` : ''}<div class="stkList">${rows}</div><div class="stkFoot">Wallet $${P.inv.coin || 0} · prices move every few seconds</div></div>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-stk]'); if (!b || !b.closest('#phBody')) return; const k = b.dataset.stk, v = b.dataset.v;
    if (k === 'sel') { sel = v; sfx('tick'); rerender(); } else if (k === 'b') trade(sel, +v); else if (k === 's') trade(sel, -(+v)); });
  return { tick, view, shock, get own() { return S().own; } };
}
