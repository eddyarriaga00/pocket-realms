// Aozora Mart, the konbini downtown: the city's corner store is now a room you walk into. Tap Shop at its door and the
// automatic doors slide open on a bright little store: a wall of drinks fridges, two aisles of snacks and daily goods, a
// hot-food case by the coffee machine, a magazine rack, a table of laptops, and a clerk behind the till.
// Walk up to a shelf to browse it and drop things in your basket, then take the basket to the till: the clerk scans each
// item (beep), you pay, and it is yours. Food goes in a snack pouch you eat from like any other food; a book bag shows on
// your back; a laptop unlocks the Laptop app on your phone. Walk out without paying and the clerk calls the police; draw
// a gun at the till and they empty the register for you, and the alarm brings the police to the door when you leave.
// The room itself sits out of sight in the far sea corner of the island; the renderer builds it there, and the door
// puts you back on the city sidewalk outside.
export const KW = 12, KH = 9; // the room, in tiles
// solid furniture, in tiles from the room's north-west corner: [x0, y0, x1, y1, section]
export const KRECTS = [
  [0, 0, 8.2, 0.95, 'fridge'], [9.2, 0, 12, 0.9, 'hot'], [1.6, 2.6, 6.4, 3.3, 'snack'], [1.6, 4.8, 6.4, 5.5, 'goods'], [0, 1.6, 0.55, 6.2, 'mag'],
  [1.2, 7.0, 3.6, 7.8, 'tech'], [8.4, 2.0, 9.2, 6.4, 'till'], [9.2, 1.7, 11.4, 2.0, ''], [9.2, 6.1, 11.4, 6.4, ''], [11.4, 1.8, 12, 6.8, 'back'], [11.0, 7.75, 12, 9, 'atm'],
];
export const KSPOT = { clerk: [10.3, 4.2], pay: [7.7, 4.2], door: [6, 8.6] };
// what is on each shelf: [id, name, emoji, price, effect, line]
// effects: h heal, f food, s stamina, w warm (snack pouch); own: a thing you keep; read: XP and a tip, there and then
export const SECTIONS = {
  fridge: { name: 'Drinks Fridge', em: '🧊', col: '#8fd3ff', items: [
    ['ramune', 'Ramune', '🫧', 2, { h: 22 }, 'Heal 22'], ['melon', 'Melon Soda', '🍈', 2, { h: 16, f: 6 }, 'Heal 16, a little food'],
    ['peach', 'Peach Tea', '🍑', 2, { h: 18 }, 'Heal 18'], ['volt', 'Volt Energy', '⚡', 5, { h: 30, s: 100 }, 'Heal 30, full stamina'],
    ['milktea', 'Royal Milk Tea', '🥛', 3, { f: 15, h: 10 }, 'Food 15, heal 10'], ['water', 'Ion Water', '💧', 1, { h: 12 }, 'Heal 12'],
    ['g_egg', 'Eggs', '🥚', 2, { ing: 'egg' }, 'Grocery · for cooking'], ['g_milk', 'Fresh Milk', '🥛', 2, { ing: 'milk' }, 'Grocery · for cooking'], ['g_pork', 'Pork Cutlet', '🥩', 4, { ing: 'pork' }, 'Grocery · for cooking'],
    ['g_salmon', 'Salmon Fillet', '🐟', 5, { ing: 'salmon' }, 'Grocery · for cooking'], ['g_cabbage', 'Cabbage', '🥬', 2, { ing: 'cabbage' }, 'Grocery · for cooking'], ['g_berry', 'Strawberries', '🍓', 3, { ing: 'berry' }, 'Grocery · for cooking'] ] },
  snack: { name: 'Snack Aisle', em: '🍙', col: '#ff9ab8', items: [
    ['onigiri', 'Tuna Onigiri', '🍙', 3, { f: 30, h: 12 }, 'Food 30, heal 12'], ['melonpan', 'Melon Pan', '🥐', 4, { f: 35 }, 'Food 35'],
    ['pocky', 'Choco Sticks', '🍫', 3, { f: 12, h: 8 }, 'Food 12, heal 8'], ['cupramen', 'Cup Ramen', '🍜', 4, { f: 45, w: 40 }, 'Food 45, warms you'],
    ['sando', 'Egg Sando', '🥪', 6, { f: 50, h: 20 }, 'Food 50, heal 20'], ['bento', 'Karaage Bento', '🍱', 9, { f: 70, h: 45 }, 'Food 70, heal 45'],
    ['g_rice', 'Rice Bag', '🍚', 2, { ing: 'rice' }, 'Grocery · for cooking'], ['g_noodle', 'Ramen Noodles', '🥢', 2, { ing: 'noodle' }, 'Grocery · for cooking'], ['g_roux', 'Curry Roux', '🍫', 3, { ing: 'roux' }, 'Grocery · for cooking'],
    ['g_matcha', 'Matcha Powder', '🍵', 3, { ing: 'matcha' }, 'Grocery · for cooking'] ] },
  hot: { name: 'Hot Case & Coffee', em: '☕', col: '#ff8a5a', items: [
    ['nikuman', 'Nikuman Bun', '🥟', 3, { f: 30, w: 50 }, 'Food 30, warms you'], ['chicken', 'Mart Chicken', '🍗', 4, { f: 35, h: 15 }, 'Food 35, heal 15'],
    ['oden', 'Oden Cup', '🍢', 5, { f: 40, h: 20, w: 60 }, 'Food 40, heal 20, warm'], ['coffee', 'Hot Coffee', '☕', 2, { s: 100, w: 30, f: 5 }, 'Full stamina, warm'] ] },
  goods: { name: 'Daily Goods', em: '🎒', col: '#c99aff', items: [
    ['bag_pink', 'Book Bag · Sakura', '🎒', 120, { own: 'bag', v: '#ff6ad5' }, 'Wear it. Cash finds +10%'],
    ['bag_night', 'Book Bag · Midnight', '🎒', 120, { own: 'bag', v: '#2a3150' }, 'Wear it. Cash finds +10%'],
    ['bag_mint', 'Book Bag · Mint', '🎒', 120, { own: 'bag', v: '#5fe0c8' }, 'Wear it. Cash finds +10%'],
    ['firstaid', 'First Aid Kit', '🩹', 12, { h: 60 }, 'Heal 60'], ['g_bundle', 'Grocery Bundle', '🛒', 16, { ing: 'bundle' }, '8 basics for the kitchen'],
    ['omamori', 'Omamori Charm', '🧧', 30, { own: 'charm' }, 'Kept forever: crit +3%'],
    ['umbrella', 'Clear Umbrella', '☂️', 15, { own: 'umbrella' }, 'Held over you in the rain; less chill'] ] },
  tech: { name: 'Laptops & Tech', em: '💻', col: '#5fe0c8', items: [
    ['laptop', 'Aozora Air Laptop', '💻', 480, { own: 'laptop', v: 1 }, 'Unlocks the Laptop app: stocks'],
    ['laptop_pro', 'Nova Pro 16', '🖥️', 950, { own: 'laptop', v: 2 }, 'Laptop app, and no trading fees'],
    ['simcard', 'Prepaid SIM', '📶', 10, { read: 'sim' }, '+5 XP, a new number'] ] },
  mag: { name: 'Magazine Rack', em: '📰', col: '#ffb3c8', items: [
    ['weekly', 'Aozora Weekly', '📰', 4, { read: 'weekly' }, '+15 XP and a city tip'], ['manga', 'Shonen Jump-In', '📚', 6, { read: 'manga' }, '+25 XP'],
    ['hunter', "Hunter's Digest", '📕', 8, { read: 'hunter' }, '+40 XP and a Gate tip'] ] },
};
const ITEM = {}; for (const [sec, S] of Object.entries(SECTIONS)) for (const [id, name, em, cost, fx, line] of S.items) ITEM[id] = { id, sec, name, em, cost, fx, line, col: S.col };
export const KITEM = ITEM;
const TIPS = {
  weekly: ['Food trucks downtown: one dish, one buff. Ramen for crits before a Gate.', 'The Sakura Line runs under all four districts: $4 a ride.', 'Spray the blank walls around town; each tag pays out once.',
    'The Tune Shop fixes a burning car for free. Get out first.', 'Benches heal you slowly; sit, breathe, then go.', 'Mart Chicken is half the price of a bento and almost as filling.'],
  hunter: ['Gates open west of the city. Nothing comes through into town.', 'Flash Step right before a hit lands and the world slows for you.', 'Breaks come at night; Rift raids take a party.',
    'Relic sets of four beat four strong odd pieces.', 'The Hollow waits beyond the city. Meet it on open ground.'],
};
export function initKonbini(api) {
  const { P, T, sfx, toast, float, burst, save, banner, gainXP, crime, armed, door, onOpen, recentre, day, busy, onRob, onBuy, onIng, onNrg } = api;
  const OX = 8 * T, OY = 8 * T; // the room's north-west corner, in world px: a deep-water corner nobody reaches
  const K = () => (P.stats.kon ||= { own: {}, snacks: {}, robDay: -1, spent: 0 });
  let inside = false, out = null, inT = 0, basket = [], el = null, sec = null, scan = null, rob = null, alarm = 0, hey = 0, clerkSay = '', sayT = 0, mood = 0;
  const L = (x, y) => [(x - OX) / T, (y - OY) / T];
  const px = (lx, ly) => ({ x: OX + lx * T, y: OY + ly * T });
  function blocked(x, y, r) {
    const [lx, ly] = L(x, y), rr = r / T;
    if (lx < -3 || ly < -3 || lx > KW + 3 || ly > KH + 3) return null; // not here: the rest of the world goes on as usual
    if (lx < rr + 0.12 || ly < rr + 0.12 || lx > KW - rr - 0.12 || ly > KH - rr - 0.12) return true;
    for (const [x0, y0, x1, y1] of KRECTS) if (lx > x0 - rr && lx < x1 + rr && ly > y0 - rr && ly < y1 + rr) return true;
    return lx > 9.2 - rr && lx < 11.4 + rr && ly > 1.7 && ly < 6.4; // behind the counter is staff only
  }
  const rectD = (lx, ly, [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - lx, 0, lx - x1), Math.max(y0 - ly, 0, ly - y1));
  // the shelf (or the till, or the door) you are standing at
  function spot() {
    if (!inside) return null; const [lx, ly] = L(P.x, P.y);
    if (ly > 7.3 && Math.abs(lx - 6) < 1.4) return { k: 'door' };
    let best = null, bd = 0.9; for (const R of KRECTS) { if (!R[4] || R[4] === 'back') continue; const d = rectD(lx, ly, R); if (d < bd) { bd = d; best = R[4]; } }
    if (best === 'till' && lx > 8.4) best = null; return best ? { k: best } : null;
  }
  function action() {
    const s = spot(); if (!s) return null;
    if (s.k === 'atm') return { k: 'ATM', sub: 'Aozora Bank', atm: { name: 'Aozora Mart', x: OX / T + 11.5, y: OY / T + 8.4 } };
    if (s.k === 'door') return { k: 'Leave', sub: basket.length ? '⚠ basket not paid for' : 'Back to the street' };
    if (s.k === 'till') { if (rob) return { k: 'Robbing', sub: 'The clerk is filling the bag' }; if (armed() && K().robDay !== day()) return { k: 'Rob', sub: 'Hold up the register' }; return { k: 'Checkout', sub: basket.length ? `${basket.length} item${basket.length > 1 ? 's' : ''} · $${total()}` : 'Your basket is empty' }; }
    const S = SECTIONS[s.k]; return { k: 'Browse', sub: S.name, sec: s.k };
  }
  const total = () => basket.reduce((a, id) => a + ITEM[id].cost, 0);
  function say(t, s = 2.6) { clerkSay = t; sayT = s; const c = px(KSPOT.clerk[0], KSPOT.clerk[1]); float(c.x, c.y - 30, `💬 ${t}`, '#e8f4ff'); }
  /* ---------- in and out ---------- */
  function enter() {
    const d = door(); if (!d) return; out = { x: d.x, y: d.y + 10 }; inside = true; inT = 0; basket = []; rob = null; alarm = 0; hey = 0; mood = 0;
    const s = px(KSPOT.door[0], KSPOT.door[1] - 0.6); P.x = s.x; P.y = s.y; P.angle = -Math.PI / 2; P.face = 'up'; P.riding = false; P.pk = null; P.jz = 0; P.swim = false; P.sit = null; P.target = null; P.trail = [];
    sfx('door'); recentre && recentre(); const h = new Date().getHours(); say(h < 11 ? 'Irasshaimase! Good morning!' : h < 18 ? 'Irasshaimase!' : 'Irasshaimase! Open all night.'); P.stats.konVisits = (P.stats.konVisits || 0) + 1;
  }
  function leave(force) {
    if (!inside) return; close(); const unpaid = basket.slice(), robbed = mood >= 2;
    if (unpaid.length && !force) { for (const id of unpaid) grant(ITEM[id], true); basket = []; P.stats.shoplift = (P.stats.shoplift || 0) + 1; }
    inside = false; P.x = out.x; P.y = out.y; P.angle = Math.PI / 2; P.face = 'down'; P.swim = false; sfx('door'); recentre && recentre();
    if (robbed) crime(2.2, 'The Aozora Mart clerk hit the alarm. Police are on the way!');
    else if (unpaid.length && !force) { crime(1.2, `Shoplifting! The clerk saw you walk out with ${unpaid.length} thing${unpaid.length > 1 ? 's' : ''}.`); toast(`🛒 You walked out with ${unpaid.map(id => ITEM[id].em).join('')} unpaid.`, 2400); }
    rob = null; alarm = 0; save();
  }
  /* ---------- the sheet: a shelf, the till ---------- */
  function sheetEl() {
    if (el) return el; el = document.createElement('div'); el.id = 'kon'; document.body.appendChild(el);
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-k]'); if (a) { const k = a.dataset.k, v = a.dataset.v;
        if (k === 'add') addItem(v); else if (k === 'rm') { const i = basket.lastIndexOf(v); if (i >= 0) basket.splice(i, 1); sfx('ui'); render(); } else if (k === 'pay') pay(); else if (k === 'x') close(); return; }
      if (e.target === el) close();
    });
    return el;
  }
  function open(s) { onOpen && onOpen(); sec = s; scan = null; sheetEl(); render(); el.classList.add('open'); sfx('ui'); }
  function close() { if (el) el.classList.remove('open'); sec = null; scan = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function owned(I) { const o = K().own; return I.fx.own && (I.fx.own === 'bag' ? o.bag === I.fx.v : I.fx.own === 'laptop' ? (o.laptop || 0) >= I.fx.v : !!o[I.fx.own]); }
  function addItem(id) {
    const I = ITEM[id]; if (!I) return; if (owned(I) || (I.fx.own && basket.includes(id))) { sfx('deny'); toast(owned(I) ? `You already have the ${I.name}.` : `One ${I.name} is enough.`); return; }
    if (basket.length >= 12) { sfx('deny'); toast('Your basket is full. Pay for these first.'); return; }
    basket.push(id); sfx('pick'); render(); if (!P.stats.konTip) { P.stats.konTip = 1; toast('In the basket. Take it to the till to pay.', 2200); }
  }
  const pill = n => `<span class="konN">${n}</span>`;
  function render() {
    if (!el) return; const wallet = P.inv.coin || 0;
    if (sec && SECTIONS[sec]) {
      const S = SECTIONS[sec];
      el.innerHTML = `<div class="eatsCard konCard" style="--c:${S.col}"><div class="eatsTop"><b>${S.em} ${S.name}</b><small>Aozora Mart · tap to put it in your basket</small><button data-k="x">✕</button></div>
        <div class="eatsGrid">${S.items.map(([id]) => { const I = ITEM[id], n = basket.filter(b => b === id).length, own = owned(I);
          return `<button data-k="add" data-v="${id}" class="dish${own ? ' own' : ''}${n ? ' on' : ''}" style="--c:${I.fx.v && I.fx.own === 'bag' ? I.fx.v : S.col}"><i>${I.em}</i><b>${I.name}</b><small>${own ? 'Owned' : I.line}</small><em>$${I.cost}</em>${n ? pill(n) : ''}</button>`; }).join('')}</div>
        <div class="konFoot"><span>🛒 ${basket.length ? basket.map(id => ITEM[id].em).join('') : 'Basket empty'}</span><b>$${total()}</b><small>Wallet $${wallet}</small></div></div>`;
      return;
    }
    // the till
    const S = scan, lines = basket.map((id, i) => { const I = ITEM[id], done = S ? i < S.n : false; return `<div class="konLine${done ? ' done' : ''}"><i>${I.em}</i><span>${I.name}</span><em>$${I.cost}</em>${S ? '' : `<button data-k="rm" data-v="${id}">−</button>`}</div>`; }).join('');
    const all = S && S.n >= basket.length, tot = total(), poor = wallet < tot;
    el.innerHTML = `<div class="eatsCard konCard konTill" style="--c:#5fe0c8"><div class="eatsTop"><b>🏪 Aozora Mart · Till</b><small>${!basket.length ? 'Your basket is empty. Browse the shelves first.' : S ? (all ? 'All scanned. That will be…' : 'Scanning…') : 'Check your basket, then pay.'}</small><button data-k="x">✕</button></div>
      <div class="konRcpt">${lines || '<div class="konEmpty">🛒 Nothing yet</div>'}</div>
      ${basket.length ? `<div class="konTot"><span>Total</span><b>$${tot}</b></div><button class="konPay${poor ? ' poor' : ''}" data-k="pay">${S ? (all ? (poor ? `Not enough cash · wallet $${wallet}` : `Pay $${tot}`) : `Scanning ${S.n} / ${basket.length}`) : poor ? `Not enough cash · wallet $${wallet}` : `Scan & pay $${tot}`}</button>` : ''}
      <div class="eatsWallet">Wallet $${wallet}</div></div>`;
  }
  function pay() {
    if (!basket.length) return; const tot = total();
    if ((P.inv.coin || 0) < tot) { sfx('deny'); say('Sorry, that is not enough.'); toast(`Not enough cash: $${tot} needed.`); return; }
    if (!scan) { scan = { n: 0, t: 0.35 }; render(); return; } // the clerk scans each one first
    if (scan.n < basket.length) return;
    P.inv.coin -= tot; K().spent += tot; for (const id of basket) grant(ITEM[id]); P.stats.konBuys = (P.stats.konBuys || 0) + basket.length;
    sfx('coin'); burst(P.x, P.y - 18, '#5fe0c8', 14, 50, 0.5, -20); float(P.x, P.y - 40, `🛍️ −$${tot}`, '#5fe0c8', true); say(['Arigatou gozaimashita!', 'Thank you! Come again!', 'Have a good one!'][(Math.random() * 3) | 0]);
    basket = []; close(); save();
  }
  /* ---------- what a thing does once it is yours ---------- */
  function grant(I, stolen) {
    const fx = I.fx, k = K();
    if (fx.own && !stolen && onBuy && (fx.own === 'bag' || fx.own === 'laptop')) onBuy(fx.own);
    if (fx.own) {
      if (fx.own === 'bag') { k.own.bag = fx.v; toast(`🎒 ${I.name}: on your back. Cash finds +10%.`, 2400); }
      else if (fx.own === 'laptop') { k.own.laptop = Math.max(k.own.laptop || 0, fx.v); toast(`💻 ${I.name}: open the Laptop app on your phone.`, 2600); }
      else { k.own[fx.own] = 1; toast(`${I.em} ${I.name}: ${I.line}.`, 2200); }
      return;
    }
    if (fx.read) { const t = TIPS[fx.read]; gainXP(fx.read === 'hunter' ? 40 : fx.read === 'manga' ? 25 : fx.read === 'sim' ? 5 : 15); if (t) toast(`${I.em} ${t[(Math.random() * t.length) | 0]}`, 3600); else if (fx.read === 'manga') toast('📚 Chapter 112: the hero rises again. You feel inspired.', 2600); else toast('📶 New number. Same old you.', 1800); return; }
    if (fx.ing) { onIng && onIng(fx.ing, 1); return; } // groceries go in your pantry, for the stove at home
    k.snacks[I.id] = (k.snacks[I.id] || 0) + 1; if (stolen) return;
  }
  // the snack pouch: the Eat button reaches for the best thing in it before anything you foraged
  function eatSnack() {
    const k = K(), ids = Object.keys(k.snacks).filter(id => k.snacks[id] > 0 && ITEM[id]); if (!ids.length) return false;
    const hurt = P.hp < P.maxHp * 0.7, hungry = (P.food || 0) < 70, tired = (P.stam ?? 100) < 40;
    const score = id => { const f = ITEM[id].fx; return (hurt ? (f.h || 0) * 1.2 : 0) + (hungry ? f.f || 0 : 0) + (tired ? (f.s || 0) * 0.5 : 0) + ((P.warm ?? 100) < 50 ? (f.w || 0) * 0.4 : 0) + 1; };
    if (!hurt && !hungry && !tired) return false;
    ids.sort((a, b) => score(b) - score(a)); const id = ids[0], I = ITEM[id], f = I.fx; k.snacks[id]--; if (!k.snacks[id]) delete k.snacks[id];
    if (f.h) P.hp = Math.min(P.maxHp, P.hp + f.h); if (f.f) P.food = Math.min(100, (P.food || 0) + f.f); if (f.s) { P.stam = Math.min(100, (P.stam ?? 100) + f.s); onNrg && onNrg(25); } if (f.w) P.warm = Math.min(100, (P.warm ?? 100) + f.w);
    sfx(I.sec === 'fridge' ? 'can' : 'eat'); float(P.x, P.y - 34, `${I.em} ${I.name}`, I.col); burst(P.x, P.y - 16, I.col, 8, 36, 0.4, -20); save(); return true;
  }
  const snackCount = () => Object.values(K().snacks).reduce((a, n) => a + n, 0);
  /* ---------- a hold-up ---------- */
  function startRob() {
    if (rob || K().robDay === day()) return; close(); rob = { t: 0, take: 60 + ((Math.random() * 90) | 0) }; mood = 2; alarm = 0.01; K().robDay = day(); onRob && onRob();
    sfx('deny'); say('W-wait! Don’t shoot! Take it!', 3); banner('HOLD-UP', 'AOZORA MART', 'Stay at the till while the clerk empties the register', 'boss', 2200);
  }
  function tick(dt) {
    if (!inside) return; inT += dt; if (sayT > 0) sayT -= dt; if (alarm) alarm += dt;
    if (busy && busy()) { leave(true); return; }
    // walking out through the doors
    const [lx, ly] = L(P.x, P.y); if (inT > 1 && ly > 8.35 && Math.abs(lx - 6) < 1.1 && Math.sin(P.angle) > 0.3 && P.moving) leave();
    if (basket.length && ly > 7.6 && !hey && Math.abs(lx - 6) < 2 && inT > 1) { hey = 1; say('Excuse me! Please pay at the till!', 2.4); }
    if (ly < 7.2) hey = 0;
    // the till scans one beep at a time
    if (scan && scan.n < basket.length) { scan.t -= dt; if (scan.t <= 0) { scan.n++; scan.t = 0.32; sfx('beep'); render(); } }
    if (rob) { const at = spot(); if (!at || at.k !== 'till') { if (rob.t > 0.5) { const got = Math.round(rob.take * Math.min(1, rob.t / 3)); if (got > 0) { P.inv.coin = (P.inv.coin || 0) + got; float(P.x, P.y - 40, `+$${got}`, '#5fe0c8', true); } } toast('You ran before the bag was full.', 1600); rob = null; }
      else { rob.t += dt; if (Math.random() < dt * 3) sfx('coin'); if (rob.t >= 3) { const got = rob.take; P.inv.coin = (P.inv.coin || 0) + got; P.stats.robs = (P.stats.robs || 0) + 1; float(P.x, P.y - 40, `💰 +$${got}`, '#5fe0c8', true); burst(P.x, P.y - 20, '#5fe0c8', 24, 70, 0.7, -30); sfx('quest'); say('P-please just go…', 3); toast('💰 Register emptied. The alarm is ringing: get out and lose the police.', 2600); rob = null; save(); } } }
    if (isOpen() && sec === null && Math.random() < 0.04) render();
    if (isOpen()) { const s = spot(); if (!s || (sec ? s.k !== sec : s.k !== 'till')) close(); }
  }
  function use(a) {
    if (a.k === 'Leave') { leave(); return true; }
    if (a.k === 'Browse') { open(a.sec); return true; }
    if (a.k === 'Checkout') { if (!basket.length) { sfx('deny'); say('Take a look around!'); toast('Your basket is empty. Browse a shelf first.'); return true; } open(null); return true; }
    if (a.k === 'Rob') { startRob(); return true; }
    if (a.k === 'Robbing') return true;
    return false;
  }
  // what the renderer needs: where the room is, the clerk's state, the alarm light
  const view = () => inside ? { x: OX / T, y: OY / T, clerk: KSPOT.clerk, hands: !!rob || (alarm > 0 && alarm < 6), alarm: alarm > 0 ? alarm : 0, say: sayT > 0 ? clerkSay : '', basket: basket.length } : null;
  const own = () => K().own;
  return { grant, owned, enter, leave, tick, use, action, blocked, eatSnack, snackCount, view, own, isOpen, close, get inside() { return inside; }, get out() { return out; }, get basket() { return basket; },
    bonus: s => { const o = K().own; return s === 'crit' && o.charm ? 3 : s === 'cash' && o.bag ? 0.1 : 0; } };
}
