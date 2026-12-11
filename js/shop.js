// Aozora Online: the shopping app on your phone. Everything the city sells, in one place, delivered by drone in a few
// seconds: clothes to wear (caps, beanies, shades, headphones, book bags), gliders, food and drinks, groceries, goods
// and tech, weapons and ammo, pets, and a link through to the car dealer. Prices match the shops in town.
import { GLIDERS } from './gliders.js';
export const WEAR = { // head gear drawn on your hero: kind, colour, accent
  cap_pink: ['hat', 'Sakura Cap', '🧢', 40, 'cap', '#ff6ad5', '#ffffff'], cap_night: ['hat', 'Midnight Cap', '🧢', 40, 'cap', '#2a3150', '#ff6ad5'], cap_mint: ['hat', 'Mint Cap', '🧢', 40, 'cap', '#5fe0c8', '#2a3150'],
  beanie_lilac: ['hat', 'Lilac Beanie', '🧶', 35, 'beanie', '#b57aff', '#ffffff'], beanie_snow: ['hat', 'Snow Beanie', '🧶', 35, 'beanie', '#eef2ff', '#8fd3ff'],
  bucket_sky: ['hat', 'Sky Bucket Hat', '🎩', 45, 'bucket', '#8fd3ff', '#2f8cff'],
  shades_ink: ['shades', 'Ink Shades', '🕶️', 60, 'shades', '#14161f', '#c9d2e4'], shades_pink: ['shades', 'Rose Shades', '🕶️', 70, 'shades', '#ff4fbf', '#ffd0ec'],
  phones_neon: ['phones', 'Neon Headphones', '🎧', 90, 'phones', '#ff6ad5', '#5fe0ff'], phones_silver: ['phones', 'Silver Headphones', '🎧', 90, 'phones', '#c9d2e4', '#2a3150'],
};
const TABS = [['wear', '👕', 'Clothes'], ['glide', '🪂', 'Gliders'], ['food', '🍙', 'Food'], ['goods', '🎒', 'Goods & Tech'], ['arms', '🎯', 'Weapons'], ['pets', '🐾', 'Pets'], ['cars', '🚗', 'Cars']];
export function initShop(api) {
  const { P, sfx, toast, save } = api;
  const W = () => (P.stats.wear ||= { own: [], hat: '', shades: '', phones: '' });
  let tab = 'wear', cart = null;
  const cash = () => P.inv.coin || 0;
  const card = (k, ic, nm, sub, price, state, col) => `<button class="spItem${state === 'on' ? ' on' : state === 'own' ? ' own' : ''}" data-sp="${k}" style="--c:${col || '#5fe0c8'}"><i>${ic}</i><b>${nm}</b><small>${sub}</small><em>${state === 'on' ? '✓ Wearing' : state === 'own' ? (k.startsWith('w:') ? 'Wear' : k.startsWith('g:') ? 'Equip' : 'Owned') : '$' + price}</em></button>`;
  function items() {
    const w = W();
    if (tab === 'wear') return Object.entries(WEAR).map(([k, [slot, nm, ic, pr, kind, c]]) => card('w:' + k, ic, nm, { hat: 'Headwear', shades: 'Eyewear', phones: 'Audio' }[slot], pr, w[slot] === k ? 'on' : w.own.includes(k) ? 'own' : '', c))
      .concat(api.kitems().filter(I => I.fx.own === 'bag' || I.fx.own === 'umbrella').map(I => card('k:' + I.id, I.em, I.name, I.line, I.cost, api.kowned(I) ? 'own' : '', I.fx.v || I.col)));
    if (tab === 'glide') { const g = P.stats.glide || { own: ['sakura', 'crane'], on: 'sakura' }; return Object.entries(GLIDERS).map(([k, G]) => card('g:' + k, '🪂', G.name, G.sub, G.price, g.on === k ? 'on' : g.own.includes(k) ? 'own' : '', G.c[0])); }
    if (tab === 'food') return api.kitems().filter(I => ['snack', 'fridge', 'hot'].includes(I.sec)).map(I => card('k:' + I.id, I.em, I.name, I.line, I.cost, '', I.col));
    if (tab === 'goods') return api.kitems().filter(I => ['goods', 'tech', 'mag'].includes(I.sec) && I.fx.own !== 'bag' && I.fx.own !== 'umbrella').map(I => card('k:' + I.id, I.em, I.name, I.line, I.cost, I.fx.own && api.kowned(I) ? 'own' : '', I.col));
    if (tab === 'arms') return api.weps().flatMap(q => [card('a:' + q.k, '🎯', q.name, q.note, q.cost, q.own ? 'own' : '', '#ff7aa4')].concat(q.gun && q.own ? [card('m:' + q.k, '📦', q.name + ' ammo', `+${q.box[0]} rounds`, q.box[1], '', '#8fd3ff')] : []));
    if (tab === 'pets') return api.pets().map(q => card('p:' + q.k, q.ic, q.name, q.note, q.cost, q.own ? 'own' : '', '#ff9ab8'));
    return [`<button class="spItem spWide" data-sp="motors" style="--c:#ff6ad5"><i>🚗</i><b>Aozora Motors</b><small>Cars and bikes, delivered to the kerb. Opens the dealer app.</small><em>Browse</em></button>`];
  }
  function view() {
    return `<div class="spApp"><div class="spTop"><b>Aozora Online</b><small>Drone delivery in seconds · wallet $${cash().toLocaleString()}</small></div>
      <div class="spTabs">${TABS.map(([k, ic, nm]) => `<button data-sp="tab:${k}" class="${tab === k ? 'on' : ''}"><i>${ic}</i>${nm}</button>`).join('')}</div>
      ${cart ? `<div class="spDrone">🛸 Your ${cart} is on its way…</div>` : ''}
      <div class="spGrid">${items().join('')}</div></div>`;
  }
  function pay(n, what) { if (cash() < n) { toast(`Not enough cash: $${n} needed. The bank app can't pay online, so withdraw at an ATM.`, 2800); sfx('deny'); return false; } P.inv.coin -= n; sfx('coin'); deliver(what); return true; }
  function deliver(what) { cart = what; clearTimeout(deliver.t); deliver.t = setTimeout(() => { cart = null; sfx('pickup'); toast(`📦 Delivered: ${what}. 🛸`, 2200); api.refresh(); }, 1800); }
  function act(k) {
    if (k.startsWith('tab:')) { tab = k.slice(4); sfx('ui'); return; }
    if (k === 'motors') { api.motors(); return; }
    const [t, id] = [k.slice(0, 1), k.slice(2)], w = W();
    if (t === 'w') { const it = WEAR[id]; if (!it) return; const slot = it[0];
      if (!w.own.includes(id)) { if (!pay(it[3], it[1])) return; w.own.push(id); w[slot] = id; }
      else { w[slot] = w[slot] === id ? '' : id; sfx('equip'); }
      save(); return; }
    if (t === 'g') { const G = GLIDERS[id], g = P.stats.glide || { own: ['sakura', 'crane'] }; if (G && !g.own.includes(id) && cash() < G.price) { toast(`The ${G.name} is $${G.price}.`, 2200); sfx('deny'); return; } api.glide(id); return; }
    if (t === 'k') { const I = api.kitems().find(q => q.id === id); if (!I) return; if (I.fx.own && api.kowned(I)) { toast(`You already have the ${I.name}.`); sfx('deny'); return; } if (!pay(I.cost, I.name)) return; api.grant(I); save(); return; }
    if (t === 'a') { const q = api.weps().find(x => x.k === id); if (!q || q.own) { sfx('deny'); return; } if (!pay(q.cost, q.name)) return; api.giveWep(id); save(); return; }
    if (t === 'm') { const q = api.weps().find(x => x.k === id); if (!q) return; if (!pay(q.box[1], q.name + ' ammo')) return; api.ammo(id); save(); return; }
    if (t === 'p') { const q = api.pets().find(x => x.k === id); if (!q || q.own) { sfx('deny'); return; } if (!pay(q.cost, q.name)) return; api.pet(id); save(); return; }
  }
  return { view, act, gear: () => { const w = W(); return { hat: w.hat && WEAR[w.hat] ? WEAR[w.hat].slice(4) : null, shades: w.shades && WEAR[w.shades] ? WEAR[w.shades].slice(4) : null, phones: w.phones && WEAR[w.phones] ? WEAR[w.phones].slice(4) : null }; } };
}
