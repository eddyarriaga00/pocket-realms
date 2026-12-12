// Street food: walk up to a food truck downtown and order a dish. Each one fills you up and gives one timed buff, like a
// Genshin meal: Takoyaki for attack, Spicy Ramen for crit and warmth, Bubble Tea for speed, Onigiri for a heal and XP.
// One dish works at a time; a new one replaces the last. The buff counts down in play, and is kept in the save.
export const DISHES = {
  tako: { name: 'Takoyaki', em: '🐙', cost: 25, t: 240, stat: 'dmg', v: 2, line: 'ATK +16% for 4 min', col: '#ff8a5a' },
  ramen: { name: 'Spicy Ramen', em: '🍜', cost: 30, t: 240, stat: 'crit', v: 12, line: 'Crit +12%, warm, 4 min', col: '#ff5a7a' },
  boba: { name: 'Bubble Tea', em: '🧋', cost: 20, t: 300, stat: 'speed', v: 14, line: 'Move speed +14% for 5 min', col: '#c99aff' },
  onigiri: { name: 'Onigiri', em: '🍙', cost: 15, t: 300, stat: 'xp', v: 20, line: 'Heal 40, XP +20% for 5 min', col: '#5fe0c8' },
  // regional specials: one per island town, sold only from that town's truck. Stronger and longer than the city menu.
  dango: { name: 'Star Dango', em: '🍡', cost: 35, t: 480, stat: 'xp', v: 30, line: 'XP +30% for 8 min', col: '#ff9ab8', town: 1 },
  soba: { name: 'Wind Soba', em: '🍥', cost: 35, t: 480, stat: 'speed', v: 20, line: 'Move speed +20% for 8 min', col: '#9fe8ff', town: 1 },
  hotpot: { name: 'Snow Hot Pot', em: '🍲', cost: 40, t: 480, stat: 'crit', v: 16, line: 'Crit +16%, warm, 8 min', col: '#ff7a5a', town: 1, warm: 1 },
  squid: { name: 'Harbour Squid', em: '🦑', cost: 40, t: 360, stat: 'dmg', v: 3, line: 'ATK +24% for 6 min', col: '#c99aff', town: 1 },
};
export function initEats(api) {
  const { P, sfx, toast, float, burst, save, near, onOpen } = api;
  let el = null, truck = null;
  function sheet() {
    if (el) return el; el = document.createElement('div'); el.id = 'eats'; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-dish]'); if (b) { buy(b.dataset.dish); return; } if (e.target.closest('[data-eats="x"]') || e.target === el) close(); });
    return el;
  }
  function render() {
    const d = P.dish, cur = d && DISHES[d.id];
    sheet().innerHTML = `<div class="eatsCard"><div class="eatsTop"><b>🚚 ${truck && truck.town ? truck.town + ' Eats' : 'Aozora Eats'}</b><small>${cur ? `Now: ${cur.em} ${cur.name} · ${fmt(d.t)}` : 'Pick a dish. One buff at a time.'}</small><button data-eats="x">✕</button></div>
      <div class="eatsGrid">${Object.entries(DISHES).filter(([k, D]) => !k.startsWith('ck_') && (!D.town || (truck && truck.dish === k))).sort((p, q) => (q[1].town || 0) - (p[1].town || 0)).map(([k, D]) => `<button data-dish="${k}" class="dish${D.town ? ' special' : ''}${P.inv.coin < D.cost ? ' poor' : ''}${d && d.id === k ? ' on' : ''}" style="--c:${D.col}"><i>${D.em}</i><b>${D.name}</b><small>${D.town ? 'Only here · ' : ''}${D.line}</small><em>$${D.cost}</em></button>`).join('')}</div>
      <div class="eatsWallet">Wallet $${P.inv.coin}</div></div>`;
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function open(t) { truck = t; onOpen && onOpen(); render(); el.classList.add('open'); sfx('ui'); }
  function close() { if (el) el.classList.remove('open'); truck = null; }
  function buy(k) {
    const D = DISHES[k]; if (!D || k.startsWith('ck_') || (D.town && !(truck && truck.dish === k))) return; if (P.inv.coin < D.cost) { sfx('deny'); toast(`Not enough cash for ${D.name} ($${D.cost}).`); return; }
    P.inv.coin -= D.cost; P.dish = { id: k, t: D.t }; P.food = Math.min(100, (P.food || 0) + 45);
    if (k === 'onigiri') P.hp = Math.min(P.maxHp, P.hp + 40); if (k === 'ramen' || D.warm) P.warm = 100; if (D.town) { const s = (P.stats.specials ||= {}); if (!s[k]) { s[k] = 1; toast(`${D.em} First taste of ${D.name}: ${Object.keys(s).length}/4 regional specials tried.`, 3400); } }
    P.stats.dishes = (P.stats.dishes || 0) + 1; sfx('eat'); burst(P.x, P.y - 18, D.col, 16, 50, 0.6, -20); float(P.x, P.y - 40, `${D.em} ${D.name}! ${D.line}`, D.col, true);
    close(); save();
  }
  function tick(dt) {
    const d = P.dish; if (d) { d.t -= dt; if (d.t <= 0) { const D = DISHES[d.id]; P.dish = null; toast(`${D ? D.em + ' ' + D.name : 'Your meal'} wore off.`, 1800); } }
    if (truck && el && el.classList.contains('open')) { if (Math.hypot(truck.x - P.x, truck.y - P.y) > 48) close(); else if (Math.random() < 0.05) render(); }
  }
  const bonus = s => { const d = P.dish, D = d && DISHES[d.id]; return D && D.stat === s ? D.v : 0; };
  const badge = () => { const d = P.dish, D = d && DISHES[d.id]; return D ? `<span class="buff dish" style="--c:${D.col}">${D.em} ${D.name} ${fmt(d.t)}</span>` : ''; };
  return { open, close, tick, bonus, badge, near, get isOpen() { return !!(el && el.classList.contains('open')); } };
}
