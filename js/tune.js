// The Tune Shop: a neon pop-up garage arched over the east avenue. Drive under the arch and the city goes quiet: the camera
// circles your car while you try paint, underglow, a spoiler and an engine tune, each previewed live and paid for in one go.
// Whatever you tune becomes your car: leave it anywhere and the Garage app on your phone has it delivered back to you.
export const PAINT = [0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6]; // turns of the colour wheel; the city's car shader bakes eight shades
export const GLOW = [null, '#3de8ff', '#ff4fa3', '#a77bff', '#5affc8', '#ff5a6e', '#ffffff']; // off, then the neon colours
const GLOW_N = ['Off', 'Cyan', 'Pink', 'Violet', 'Mint', 'Red', 'White'];
const WING_N = ['None', 'Lip', 'GT wing'], TUNE_N = ['Stock', 'Street', 'Sport', 'Race'];
// no yellows or limes in the paint shop (the house style): drop any shade whose hue lands between amber and lime
const yellowish = hex => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 0.15) return false;
  const h = mx === r ? ((g - b) / (mx - mn) + 6) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; return h * 60 > 42 && h * 60 < 105; };
const PRICE = { paint: 40, glow: 80, wing: [0, 60, 120], tune: [0, 100, 220, 400] };

export function initTune(api) {
  const { P, T, sfx, toast, banner, save, carName, city, near } = api;
  let spot = null, spotW = null, open = null, el = null;
  // the shop stands over the outermost avenue to the east, mid-block, clear of the crossings
  function where() {
    const C = city(); if (!C) return null; const w = api.world(); if (spotW === w) return spot; spotW = w; spot = null;
    for (const d of [1, 2, -2, 3, -3]) { const i = C.si + C.streets[3], j = C.sj + d; if (w.road[j * api.N + i] === 3 && w.road[j * api.N + i - 1] === 3) { spot = { x: i, y: j + 0.5, yaw: 0 }; break; } }
    if (spot) api.clear(spot); // no parked cars under the arch
    return spot;
  }
  const mods = c => (c.mods ||= { glow: 0, wing: 0, tune: 0 });
  const total = () => { if (!open) return 0; const c = P.car, m = mods(c), o = open.was; let n = 0;
    if (c.hue !== o.hue) n += PRICE.paint; if (m.glow !== o.glow) n += m.glow ? PRICE.glow : 0; if (m.wing !== o.wing) n += PRICE.wing[m.wing]; if (m.tune > o.tune) n += PRICE.tune.slice(o.tune + 1, m.tune + 1).reduce((a, b) => a + b, 0); return n; };
  const paintIx = h => { let b = 0; for (let i = 1; i < PAINT.length; i++) if (Math.abs(PAINT[i] - h) < Math.abs(PAINT[b] - h)) b = i; return b; };
  function render() {
    if (!el) return; const c = P.car, m = mods(c), cost = total(), coin = P.inv.coin || 0, pi = paintIx(c.hue), pal = api.paint && api.paint(c.model);
    const sw = (k, i, on, inner) => `<button data-k="${k}" data-i="${i}" class="${on ? 'on' : ''}">${inner}</button>`;
    el.innerHTML = `<div class="tuHead"><div><small>TUNE SHOP</small><b>${carName(c.model)}</b></div><span class="tuCoin">$${coin}</span></div>
      <div class="tuRow"><label>Paint <em>$${PRICE.paint}</em></label><div>${PAINT.map((h, i) => (i && pal && yellowish(pal[i])) ? '' : sw('paint', i, i === pi, `<i style="background:${(pal && pal[i]) || `hsl(${200 + Math.round(h / 6.283 * 360)}deg 60% 52%)`}"></i>${i ? '' : '<span>Stock</span>'}`)).join('')}</div></div>
      <div class="tuRow"><label>Underglow <em>$${PRICE.glow}</em></label><div>${GLOW.map((g, i) => sw('glow', i, i === m.glow, `<i class="gl" style="--g:${g || 'transparent'}"></i><span>${GLOW_N[i]}</span>`)).join('')}</div></div>
      <div class="tuRow"><label>Spoiler</label><div>${WING_N.map((n, i) => sw('wing', i, i === m.wing, `<span>${n}</span><em>${i ? '$' + PRICE.wing[i] : ''}</em>`)).join('')}</div></div>
      <div class="tuRow"><label>Engine <em>top speed</em></label><div>${TUNE_N.map((n, i) => sw('tune', i, i === m.tune, `<span>${n}</span><em>${i ? '+' + i * 8 + '%' : ''}</em>`)).join('')}</div></div>
      <div class="tuFoot"><button class="tuLeave">${cost ? 'Undo' : 'Leave'}</button><button class="tuBuy ${cost > coin ? 'poor' : ''}" ${cost ? '' : 'disabled'}>${cost ? (cost > coin ? 'Need $' + cost : 'Buy · $' + cost) : 'Pick a change'}</button></div>`;
  }
  function enter() {
    const c = P.car; if (!c || open) return; const m = mods(c); c.v = 0; open = { was: { hue: c.hue, glow: m.glow, wing: m.wing, tune: m.tune } };
    if (!el) { el = document.createElement('div'); el.id = 'tune'; document.body.appendChild(el); el.addEventListener('click', click); }
    document.body.classList.add('tuning'); render(); sfx('door'); api.onOpen && api.onOpen(true);
  }
  function leave(keep) {
    if (!open) return; const c = P.car; if (c && !keep) { const m = mods(c), o = open.was; c.hue = o.hue; m.glow = o.glow; m.wing = o.wing; m.tune = o.tune; }
    open = null; document.body.classList.remove('tuning'); api.onOpen && api.onOpen(false);
  }
  function click(e) {
    const b = e.target.closest('button'); if (!b || !P.car) return; const c = P.car, m = mods(c);
    if (b.classList.contains('tuLeave')) { if (total()) { const o = open.was; c.hue = o.hue; m.glow = o.glow; m.wing = o.wing; m.tune = o.tune; sfx('ui'); render(); } else { leave(false); sfx('ui'); } return; }
    if (b.classList.contains('tuBuy')) { const n = total(); if (!n) return; if (n > (P.inv.coin || 0)) { sfx('deny'); toast(`That comes to $${n}. Jobs on your phone pay well.`); return; }
      P.inv.coin -= n; sfx('coin'); sfx('spray'); P.stats.tuned = (P.stats.tuned || 0) + 1; c.max = c.base * (1 + m.tune * 0.08); const was = !!c.mine;
      P.stats.myCar = { model: c.model, hue: c.hue, mods: { ...m } }; c.mine = true; api.owned && api.owned(P.stats.myCar, was); open.was = { hue: c.hue, glow: m.glow, wing: m.wing, tune: m.tune };
      banner('TUNED', carName(c.model).toUpperCase(), 'Your car now. Call it from the Garage app'); api.renderInv && api.renderInv(); save(); render(); return; }
    const k = b.dataset.k, i = +b.dataset.i; if (!k) return;
    if (k === 'paint') { c.hue = PAINT[i]; sfx('spray'); } else if (k === 'glow') { m.glow = i; sfx('tick'); } else if (k === 'wing') { m.wing = i; sfx('craft'); } else if (k === 'tune') { m.tune = i; sfx('rev'); }
    render();
  }
  return {
    where, enter, leave, get open() { return !!open; },
    // offered as the action when you sit still in a car under the arch
    near() { const s = where(); if (!s || !P.car || open) return false; return Math.hypot(P.x / T - s.x, P.y / T - s.y) < 2.6 && Math.abs(P.car.v) < 70; },
    tick() { if (open && (!P.car || P.dead)) leave(false); if (open && P.car) P.car.v = 0; },
    // a car you climb into keeps its mods; your own tuned car comes back with them
    fit(c, o) { c.base = c.max; if (o && o.mods) { c.mods = { ...o.mods }; c.max = c.base * (1 + (c.mods.tune || 0) * 0.08); } if(o?.courtesy)c.courtesy=true; if (o && o.mine) c.mine = true; },
    park(c, o) { if(c.courtesy && !c.mine)o.courtesy=true; if (c.mods) o.mods = { ...c.mods }; if (c.mine) { o.mine = true; P.stats.myCar = { model: c.model, hue: c.hue, hp:c.hp, mods: { ...(c.mods || {}) } }; api.owned && api.owned(P.stats.myCar, true); } },
    // the Garage app: your car is driven round to the nearest kerb near you
    remove(o){o.gone=true;api.nearBlocks(o);},
    deliver(spot, courtesy) {
      const my = courtesy || P.stats.myCar; if (!my) return 'none'; const w = api.world(); if (!city()) return 'far';
      const s = spot || near(4,12); if(!s)return 'far';
      if(!courtesy)for (const o of w.objects) if (o.type === 'car' && o.mine && !o.gone) { o.gone = true; api.nearBlocks(o); }
      const o = { type: 'car', model: my.model, x: s.x * T, y: s.y * T, yaw: s.yaw || 0, hue: my.hue, r: 0, solid: false, mods: { ...my.mods }, hp:my.hp??100, mine: !courtesy, courtesy:!!courtesy };
      w.add(o); api.blockCar(o); api.setMark({ x: s.x, y: s.y, label:carName(o.model) }); return o;
    },
  };
}
