// Your Place: the four little houses tucked into the downtown blocks are for sale. Buy one and its door is yours: inside,
// a warm studio with a big window over the city, a bed (sleep through to morning, fully healed and rested), a wardrobe
// (change your coat, hair and scarf), a TV tuned to Aozora News, a fridge that restocks every day, a desk for your
// laptop, a couch to sink into, and a shelf that fills with trophies as you play. Like the Aozora Mart and the subway,
// the room is moored out in a far sea corner; the front door puts you back on the street.
export const HW = 14, HH = 9;
// solid furniture, in tiles from the room's north-west corner: [x0, y0, x1, y1, tag]
export const HRECTS = [
  [10.0, 0.25, 13.75, 2.7, 'bed'], [0.25, 0.4, 1.05, 2.8, 'wardrobe'], [0.25, 4.1, 1.15, 6.3, 'desk'], [8.7, 4.3, 9.5, 6.3, 'couch'], [10.3, 4.85, 11.6, 5.75, ''],
  [13.1, 4.1, 13.75, 6.5, 'tv'], [0.25, 8.15, 3.9, 8.75, 'kitchen'], [4.0, 8.0, 4.95, 8.75, 'fridge'], [10.6, 8.3, 13.75, 8.75, 'shelf'], [12.9, 3.0, 13.6, 3.6, ''],
  [1.6, 0.2, 2.8, 1.45, 'shower'], [3.0, 5.3, 4.4, 6.2, 'table'],
];
// the two dining chairs (not solid): where you sit, which way you face, and where your plate goes
export const CHAIRS = [{ x: 3.7, y: 4.7, a: Math.PI / 2, face: 'down', px: 3.7, py: 5.48 }, { x: 3.7, y: 6.8, a: -Math.PI / 2, face: 'up', px: 3.7, py: 6.02 }];
export const SHOWER = { x: 2.2, y: 0.85 };
export const HDOOR = 7;
export const PRICES = [900, 1100, 1300, 1600];
export const MODELS = ['Classic', 'Shibu', 'Shino', 'Vivi', 'Vita', 'Victoria', 'Fumiriya'], MODEL_COL = ['#3a4152', '#5fe0c8', '#b57aff', '#ff6ad5', '#8fd3ff', '#ff9ab8', '#7ad08a'];
export const OUTFIT = { coat: ['night', 'snow', 'crimson', 'forest', 'violet'], hair: ['silver', 'ink', 'chestnut', 'ember', 'rose', 'moss', 'azure'], style: ['spiky', 'long', 'pony', 'short'], scarf: [0, 1, 3, 4, 5] };
export function initHome(api) {
  const { P, T, sfx, toast, float, save, banner, homes, recentre, onOpen, day, news, laptop, openLaptop, rerender, COLS, life } = api;
  const OX = 8 * T, OY = 160 * T;
  const H = () => (P.stats.home ||= { n: -1, fridge: -1, bought: 0 });
  let inside = false, out = null, el = null, tab = 'avatar', armed = -1, armT = 0, tvOn = false;
  const L = (x, y) => [(x - OX) / T, (y - OY) / T], px = (lx, ly) => ({ x: OX + lx * T, y: OY + ly * T });
  function blocked(x, y, r) {
    const [lx, ly] = L(x, y), rr = r / T;
    if (lx < -3 || ly < -3 || lx > HW + 3 || ly > HH + 3) return null;
    if (lx < rr + 0.22 || ly < rr + 0.22 || lx > HW - rr - 0.22 || ly > HH - rr - 0.2) return true;
    const [cx, cy] = L(P.x, P.y); // the shower booth lets you out once you are in it
    for (const [x0, y0, x1, y1, tag] of HRECTS) { if (tag === 'shower' && cx > x0 - 0.1 && cx < x1 + 0.1 && cy > y0 - 0.1 && cy < y1 + 0.1) continue; if (lx > x0 - rr && lx < x1 + rr && ly > y0 - rr && ly < y1 + rr) return true; }
    return false;
  }
  /* ---------- the houses outside ---------- */
  const mine = () => H().n;
  function doorAction(h, i) { // standing at one of the four doors in town
    if (mine() === i) return { k: 'Home', sub: 'Your place', hs: h, i };
    return { k: 'Tour', sub: `Open house · $${PRICES[i % PRICES.length].toLocaleString()}`, hs: h, i };
  }
  let tourI = -1; const touring = () => inside && tourI !== mine(); // walking round a house that is not yours yet
  function buy(i) {
    const price = PRICES[i % PRICES.length]; if (armed !== i || armT <= 0) { armed = i; armT = 4; sfx('ui'); toast(`🏠 This house is $${price.toLocaleString()}. Tap again to buy it${mine() >= 0 ? ' and move in (your old place goes back on the market)' : ''}.`, 3000); return; }
    armed = -1; if ((P.inv.coin || 0) < price) { sfx('deny'); toast(`You need $${price.toLocaleString()} in cash. Withdraw from an ATM or save up.`, 2600); return; }
    P.inv.coin -= price; const h = H(); h.n = i; h.bought = day(); sfx('quest'); const hs = !inside && api.houses && api.houses()[i];
    if (!(hs && api.cut && api.cut('home', { at: { x: hs.x, y: hs.y } }))) banner('YOUR PLACE', 'HOME SWEET HOME', 'Bed, wardrobe, TV, a fridge that restocks daily. Tap Home at the door.', 'level', 3200); save();
  }
  /* ---------- in and out ---------- */
  function enter(h, i = mine()) {
    if (!h) return; tourI = i; out = { x: h.door.x, y: h.door.y + 6 }; inside = true; tvOn = false;
    const s = px(HDOOR, HH - 0.9); P.x = s.x; P.y = s.y; P.angle = -Math.PI / 2; P.face = 'up'; P.riding = false; P.pk = null; P.jz = 0; P.swim = false; P.sit = null; P.target = null; P.trail = [];
    sfx('door'); recentre && recentre(); if (touring()) toast(`🏠 Open house · $${PRICES[tourI % PRICES.length].toLocaleString()} · have a look round. Buy it from any room.`, 2800); else P.stats.homeVisits = (P.stats.homeVisits || 0) + 1;
  }
  function leave() { if (!inside) return; close(); inside = false; P.x = out.x; P.y = out.y; P.angle = Math.PI / 2; P.face = 'down'; P.swim = false; sfx('door'); recentre && recentre(); save(); }
  /* ---------- inside ---------- */
  const rectD = (lx, ly, [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - lx, 0, lx - x1), Math.max(y0 - ly, 0, ly - y1));
  function action() {
    if (!inside) return null; const [lx, ly] = L(P.x, P.y);
    if (ly > HH - 1.2 && Math.abs(lx - HDOOR) < 1.1) return { k: 'Leave', sub: 'Out to the street', home: 1 };
    let best = null, bd = 0.85; for (const R of HRECTS) { if (!R[4]) continue; const d = rectD(lx, ly, R); if (d < bd) { bd = d; best = R[4]; } }
    if (best && touring()) return { k: 'Buy home', sub: `${mine() >= 0 ? 'Move here' : 'Buy this house'} · $${PRICES[tourI % PRICES.length].toLocaleString()}`, i: tourI };
    if (best === 'bed') return { k: 'Sleep', sub: 'Your bed · to morning', hb: { x: P.x, y: P.y } };
    if (best === 'wardrobe') return { k: 'Wardrobe', sub: 'Model, coat, hair, scarf' };
    if (best === 'desk') return { k: 'Laptop', sub: laptop() ? 'Stocks and news' : 'No laptop yet' };
    if (best === 'couch') return { k: 'Relax', sub: 'Sink into the couch' };
    if (best === 'tv') return { k: 'Watch TV', sub: 'Aozora News Network' };
    if (best === 'kitchen') return { k: 'Cook', sub: 'Your stove · recipes' };
    if (best === 'fridge') return { k: 'Fridge', sub: H().fridge === day() ? 'Leftovers gone till tomorrow' : 'Free leftovers' };
    if (best === 'shower') return { k: 'Shower', sub: 'Hygiene to full · fresh' };
    if (best === 'table') return { k: 'Dine', sub: life().mealsN() ? 'Eat a packed meal' : 'Sit at the table' };
    if (best === 'shelf') return { k: 'Trophies', sub: 'Your shelf' };
    return null;
  }
  function use(a) {
    if (!inside || !a) return false; const k = a.k;
    if (k === 'Leave' && a.home) { leave(); return true; } if (touring()) return false;
    if (k === 'Wardrobe') { open('ward'); return true; }
    if (k === 'Watch TV') { tvOn = true; open('tv'); const h = H(); if ((h.tvAt || 0) < performance.now() - 60000) { h.tvAt = performance.now(); life().fun(35); float(P.x, P.y - 26, '📺 Fun +35', '#c99aff'); } return true; }
    if (k === 'Laptop') { if (!laptop()) { sfx('deny'); toast('No laptop yet. The Aozora Mart downtown sells them.', 2200); return true; } openLaptop(); return true; }
    if (k === 'Relax') { P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.3)); P.warm = 100; life().fun(15); life().nrg(10); sfx('rest'); float(P.x, P.y - 26, '♨ +30% HP · warm · fun +15', '#8fd3ff'); return true; }
    if (k === 'Cook') { life().openBook(); return true; }
    if (k === 'Shower') { life().takeShower(); return true; }
    if (k === 'Dine') { life().dine(); return true; }
    if (k === 'Fridge') { const h = H(); if (h.fridge === day()) { sfx('deny'); toast('The fridge is empty. You restock it every morning.', 2000); return true; }
      h.fridge = day(); P.food = Math.min(100, (P.food || 0) + 40); P.hp = Math.min(P.maxHp, P.hp + 30); sfx('eat'); float(P.x, P.y - 26, '🍲 Cold leftovers: food +40, HP +30. Cook for more.', '#ff9ab8'); save(); return true; }
    if (k === 'Trophies') { const s = P.stats; toast(`🏆 Feats ${Object.keys(P.feats || {}).length} · Metro rides ${s.metro || 0} · Mart visits ${s.konVisits || 0} · Busts ${s.busts || 0} · Followers ${(s.chirp && s.chirp.fol) || 0}`, 3600); sfx('ui'); return true; }
    return false;
  }
  /* ---------- the sheets: wardrobe, TV ---------- */
  function sheetEl() {
    if (el) return el; el = document.createElement('div'); el.id = 'homeSheet'; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) { const k = b.dataset.h, v = b.dataset.v;
      if (k === 'x') close(); else if (k === 'tab') { tab = v; render(); sfx('ui'); }
      else if (k === 'set') { const look = P.look; if (tab === 'scarf') { look.scarf = COLS.scarf[+v]; P.scarf = look.scarf; } else if (tab === 'avatar') look.avatar = +v; else look[tab] = v; P.look = { ...look }; sfx('equip'); render(); save(); rerender && rerender(); }
      return; } if (e.target === el) close(); });
    return el;
  }
  let view = null;
  function open(v) { onOpen && onOpen(); view = v; sheetEl(); render(); el.classList.add('open'); sfx('ui'); }
  function close() { if (el) el.classList.remove('open'); view = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function render() {
    if (!el) return;
    if (view === 'ward') {
      const tabs = [['avatar', 'Model'], ['coat', 'Coat'], ['hair', 'Hair colour'], ['style', 'Hairstyle'], ['scarf', 'Scarf']], cur = tab === 'avatar' ? (P.look.avatar || 0) : tab === 'scarf' ? COLS.scarf.findIndex(s => P.look.scarf && s[0] === P.look.scarf[0]) : P.look[tab];
      const opts = tab === 'avatar' ? MODELS.map((n, i) => [i, MODEL_COL[i], n]) : tab === 'coat' ? OUTFIT.coat.map(k => [k, COLS.coat[k][0], k]) : tab === 'hair' ? OUTFIT.hair.map(k => [k, COLS.hair[k][0], k]) : tab === 'style' ? OUTFIT.style.map(k => [k, '#3a4152', k]) : OUTFIT.scarf.map(i => [i, COLS.scarf[i][0], ['red', 'sky', '', 'violet', 'mint', 'pink'][i]]);
      el.innerHTML = `<div class="eatsCard homeCard"><div class="eatsTop"><b>👕 Wardrobe</b><small>Change your look. It saves as you go.</small><button data-h="x">✕</button></div>
        <div class="homeTabs">${tabs.map(([k, n]) => `<button data-h="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
        ${tab !== 'avatar' && P.look.avatar ? '<div class="homeNote">Coat, hair and scarf show on the Classic model. Pick it under Model.</div>' : ''}<div class="homeSw">${opts.map(([v, c, n]) => `<button data-h="set" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}" style="--c:${c}"><i></i><span>${n}</span></button>`).join('')}</div></div>`;
      return;
    }
    if (view === 'tv') {
      const N = news();
      el.innerHTML = `<div class="eatsCard homeCard homeTv"><div class="eatsTop"><b>📺 Aozora News Network</b><small>Live · Day ${day()}</small><button data-h="x">✕</button></div>
        <div class="tvScreen"><div class="tvLive">● LIVE</div>${N.length ? N.map((p, i) => `<div class="tvItem${i ? '' : ' lead'}"><small>${p.name}</small><p>${p.text}</p></div>`).join('') : '<div class="tvItem lead"><p>A quiet day in Aozora.</p></div>'}</div>
        <div class="tvTicker">${(api.ticker ? api.ticker() : '')}</div></div>`;
    }
  }
  function tick(dt) {
    if (armT > 0) armT -= dt;
    if (!inside) return; const [lx, ly] = L(P.x, P.y);
    if (lx < -12 || ly < -12 || lx > HW + 12 || ly > HH + 12) { inside = false; close(); return; } // warped out some other way
  }
  function view3() { return inside ? { x: OX / T, y: OY / T, tv: tvOn || (isOpen() && view === 'tv'), feats: touring() ? 0 : Object.keys(P.feats || {}).length, laptop: touring() ? 0 : laptop(), ...life().view() } : null; }
  const chair = () => { if (!inside || touring()) return null; const [lx, ly] = L(P.x, P.y); const c = CHAIRS.slice().sort((a, b) => Math.hypot(a.x - lx, a.y - ly) - Math.hypot(b.x - lx, b.y - ly))[0], q = px(c.x, c.y), pl = px(c.px, c.py); return { x: q.x, y: q.y, a: c.a, face: c.face, px: pl.x / T, py: pl.y / T }; };
  const showerAt = () => inside && !touring() ? px(SHOWER.x, SHOWER.y) : null;
  return { enter, leave, tick, use, action, blocked, doorAction, buy, close, isOpen, view: view3, chair, showerAt, get touring() { return touring(); }, wardrobe: () => open('ward'), get inside() { return inside; }, get out() { return out; }, get owned() { return mine(); } };
}
