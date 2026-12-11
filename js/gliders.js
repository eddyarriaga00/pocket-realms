// Gliders: pick the sail that opens over your head when you leap off a roof or ride a wind current. Six designs, each
// a different shape and colour; some are free, the rest are bought in the Gliders app on your phone.
export const GLIDERS = {
  sakura: { name: 'Sakura Wing', sub: 'The classic teal sail, petal trim', price: 0, c: ['#5fd6c4', '#ff9ab8'], path: 'M50 8 Q78 22 96 44 L66 36 L50 46 L34 36 L4 44 Q22 22 50 8Z' },
  crane: { name: 'Paper Crane', sub: 'Folded white paper with a pink crease', price: 0, c: ['#fbf7ff', '#ff6ad5'], path: 'M50 10 L96 40 L58 34 L50 50 L42 34 L4 40Z' },
  neon: { name: 'Neon Ray', sub: 'A glowing manta for night flights', price: 350, c: ['#ff4fbf', '#5fe0ff'], path: 'M50 6 Q70 18 98 30 Q74 40 60 40 L52 56 L48 56 L40 40 Q26 40 2 30 Q30 18 50 6Z' },
  bfly: { name: 'Twilight Butterfly', sub: 'Four soft violet wings', price: 550, c: ['#b57aff', '#ff9be3'], path: 'M50 24 Q30 0 8 12 Q4 30 44 32 Q14 40 20 54 Q36 56 50 36 Q64 56 80 54 Q86 40 56 32 Q96 30 92 12 Q70 0 50 24Z' },
  star: { name: 'Starlit Parafoil', sub: 'A night sky you can steer', price: 800, c: ['#25306a', '#bfe4ff'], path: 'M8 30 Q50 6 92 30 L88 40 Q50 22 12 40Z' },
  kite: { name: 'Storm Kite', sub: 'Diamond kite with two long tails', price: 1200, c: ['#2f8cff', '#5fe0c8'], path: 'M50 4 L84 30 L50 50 L16 30Z M48 50 Q40 66 50 78 Q58 88 48 98 M52 50 Q62 64 54 76' },
};
export function initGliders(api) {
  const { P, sfx, toast, save } = api;
  const S = () => (P.stats.glide ||= { own: ['sakura', 'crane'], on: 'sakura' });
  const svg = (g, big, id = g.name.replace(/\W/g, "")) => `<svg viewBox="0 0 100 100" width="${big ? 96 : 64}" height="${big ? 96 : 64}"><defs><linearGradient id="gg${id}${big ? "b" : ""}" x1="0" x2="1"><stop offset="0" stop-color="${g.c[0]}"/><stop offset="1" stop-color="${g.c[1]}"/></linearGradient></defs><path d="${g.path}" fill="url(#gg${id}${big ? "b" : ""})" stroke="${g.c[1]}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  function view() {
    const s = S();
    return `<div class="glApp"><div class="glHero">${svg(GLIDERS[s.on], true)}<div><b>${GLIDERS[s.on].name}</b><small>Leap off a roof, or step into a wind current, and it opens over you.</small></div></div>
      <div class="glGrid">${Object.entries(GLIDERS).map(([k, g]) => { const own = s.own.includes(k), on = s.on === k; return `<button class="glCard${on ? ' on' : ''}${own ? '' : ' buy'}" data-gl="${k}" style="--a:${g.c[0]};--b:${g.c[1]}">${svg(g)}<b>${g.name}</b><small>${g.sub}</small><em>${on ? '✓ Equipped' : own ? 'Equip' : '$' + g.price}</em></button>`; }).join('')}</div></div>`;
  }
  function act(k) {
    const s = S(), g = GLIDERS[k]; if (!g) return;
    if (!s.own.includes(k)) { if ((P.inv.coin || 0) < g.price) { toast(`The ${g.name} is $${g.price}. Cash only.`, 2200); sfx('deny'); return; } P.inv.coin -= g.price; s.own.push(k); sfx('quest'); toast(`🪂 ${g.name} is yours! Equipped.`, 2400); api.onBuy && api.onBuy(); }
    else sfx('equip');
    s.on = k; save();
  }
  return { view, act, get on() { return S().on; } };
}
