// Money around the city. Aozora Bank: an account that keeps your cash safe (the hospital takes a cut of the cash in your
// wallet when you go down downtown, the police take theirs when you are busted; the bank keeps what is in it) and pays a
// little interest each dawn. ATMs stand on the sidewalks by every Metro station and in the Aozora Mart: tap one to put
// money in or take it out. And cash turns up on the street the way it does in a real city: a dropped note on the
// pavement, now and then a whole wallet, glinting so you can spot it. Walk (or drive) over it to pick it up.
export const BANK_COL = '#5fe0c8';
export function initMoney(api) {
  const { P, T, N, world, floor, sfx, toast, float, burst, save, inCity, busy, bagBonus, onOpen, day } = api;
  let atms = null, forW = null, drops = [], spawnT = 8, el = null, at = null, nid = 1;
  const B = () => { const s = (P.stats.bankAcct ||= { bal: 0, day: -1, earned: 0 }); return s; };
  /* ---------- ATMs: on the sidewalk by each Metro entrance, back to the building, screen to the street ---------- */
  function gen(stops) {
    const W = world(); forW = W; atms = []; if (!W.town || !W.town.city || !W.road) return;
    const road = (i, j) => (i < 0 || j < 0 || i >= N || j >= N) ? 0 : W.road[j * N + i];
    const solidAt = (i, j) => (W.grid && (W.grid[j * N + i] || []).some(o => !o.gone && (o.solid || o.type === 'furn')));
    for (const s of stops) {
      const ax = s.ky ? 1 : 0, ay = s.kx ? 1 : 0; let best = null;
      for (const d of [3, -3, 4, -4, 5, -5]) { const i = Math.floor(s.x + ax * d), j = Math.floor(s.y + ay * d); if (road(i, j) !== 4 || solidAt(i, j)) continue;
        // set back from the kerb, against the building side of the slab
        best = { id: 'atm-' + s.id, name: s.name, x: i + 0.5 - s.kx * 0.32, y: j + 0.5 - s.ky * 0.32, fx: s.kx, fy: s.ky }; break; }
      if (best) atms.push(best);
    }
    // Additional neighbourhood cashpoints on clear sidewalk tiles.
    const {si,sj,PITCH}=W.town.city;
    for(const [dx,dz,name] of [[-1,-1,'Northwest'],[1,-1,'Northeast'],[-1,1,'Southwest'],[1,1,'Southeast']]){
      for(const shift of [0,2,-2,4,-4,1,-1,3,-3]){
        const i=si+dx*PITCH+shift,j=sj+dz*(PITCH+6);
        if(road(i,j)!==4 || solidAt(i,j) || solidAt(i,j+dz))continue;
        const x=i+.5,y=j+.5-dz*.28;
        if(atms.some(a=>Math.hypot(a.x-x,a.y-y)<5))continue;
        atms.push({id:'bank-'+name,name:name+' Arcade',x,y,fx:0,fy:dz});break;
      }
    }
  }
  function list(stops) { if (floor() !== 1) return []; if (forW !== world() || !atms) gen(stops()); return atms; }
  function near(stops) { for (const a of list(stops)) if (Math.hypot(a.x * T - P.x, a.y * T - P.y) < 26) return a; return null; }
  /* ---------- the bank sheet ---------- */
  function sheet() {
    if (el) return el; el = document.createElement('div'); el.id = 'atm'; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-atm]'); if (b) { act(b.dataset.atm, +b.dataset.v || 0); return; } if (e.target === el) close(); });
    return el;
  }
  function render(msg) {
    if (!el) return; const b = B(), w = P.inv.coin || 0;
    el.innerHTML = `<div class="eatsCard atmCard"><div class="eatsTop"><b>🏦 Aozora Bank</b><small>${at ? at.name : 'ATM'} · interest 1% a day, paid at dawn</small><button data-atm="x">✕</button></div>
      <div class="atmScreen"><small>Account balance</small><b>$${b.bal.toLocaleString()}</b><span>Wallet $${w.toLocaleString()}${b.earned ? ` · interest earned $${b.earned}` : ''}</span>${msg ? `<em>${msg}</em>` : ''}</div>
      <div class="atmRow"><span>Deposit</span><button data-atm="in" data-v="50" ${w < 1 ? 'disabled' : ''}>$50</button><button data-atm="in" data-v="200" ${w < 1 ? 'disabled' : ''}>$200</button><button data-atm="in" data-v="1e9" ${w < 1 ? 'disabled' : ''}>All</button></div>
      <div class="atmRow"><span>Withdraw</span><button data-atm="out" data-v="50" ${b.bal < 1 ? 'disabled' : ''}>$50</button><button data-atm="out" data-v="200" ${b.bal < 1 ? 'disabled' : ''}>$200</button><button data-atm="out" data-v="1e9" ${b.bal < 1 ? 'disabled' : ''}>All</button></div>
      <div class="atmNote">Cash in the bank is safe. Cash in your wallet is not: the hospital bills you and the police fine you.</div></div>`;
  }
  function open(a) { onOpen && onOpen(); at = a; sheet(); render(); el.classList.add('open'); sfx('beep'); }
  function close() { if (el) el.classList.remove('open'); at = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function act(k, v) {
    if (k === 'x') { close(); return; } const b = B();
    if (k === 'in') { const n = Math.min(v, P.inv.coin || 0); if (n <= 0) return; P.inv.coin -= n; b.bal += n; sfx('coin'); render(`Deposited $${n}`); }
    if (k === 'out') { const n = Math.min(v, b.bal); if (n <= 0) return; b.bal -= n; P.inv.coin = (P.inv.coin || 0) + n; sfx('coin'); render(`Withdrew $${n}`); }
    save();
  }
  /* ---------- cash on the street ---------- */
  function spot() {
    const W = world(), C = W.town && W.town.city; if (!C) return null;
    for (let k = 0; k < 20; k++) { const a = Math.random() * Math.PI * 2, d = (6 + Math.random() * 14) * T, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d, i = (x / T) | 0, j = (y / T) | 0;
      if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1 || W.road[j * N + i] !== 4 || !inCity(x, y)) continue; if ((W.grid[j * N + i] || []).some(o => !o.gone && o.solid)) continue; return { x: i * T + 4 + Math.random() * 8, y: j * T + 4 + Math.random() * 8 }; }
    return null;
  }
  function tick(dt) {
    // interest at dawn
    const b = B(), d = day(); if (b.day !== d) { if (b.day >= 0 && b.bal > 0) { const n = Math.min(250, Math.floor(b.bal * 0.01)); if (n > 0) { b.bal += n; b.earned += n; toast(`🏦 Aozora Bank: +$${n} interest. Balance $${b.bal.toLocaleString()}.`, 2600); } } b.day = d; }
    if (isOpen() && at && Math.hypot(at.x * T - P.x, at.y * T - P.y) > 44) close();
    if (floor() !== 1) { drops = []; return; }
    for (const q of drops) q.t -= dt; drops = drops.filter(q => q.t > 0);
    if (!busy() && inCity(P.x, P.y) && (spawnT -= dt) <= 0) { spawnT = 22 + Math.random() * 26; if (drops.length < 3) { const s = spot(); if (s) { const wal = Math.random() < 0.08; drops.push({ id: nid++, x: s.x, y: s.y, v: wal ? 60 + ((Math.random() * 90) | 0) : 5 + ((Math.random() * 7) | 0) * 5, wal, t: 150 }); } } }
    const reach = P.car ? 20 : 13;
    for (const q of drops) if (Math.hypot(q.x - P.x, q.y - P.y) < reach) { q.t = 0; const n = Math.round(q.v * (1 + bagBonus())); P.inv.coin = (P.inv.coin || 0) + n; P.stats.found = (P.stats.found || 0) + n;
      sfx('coin'); burst(q.x, q.y - 6, BANK_COL, 12, 40, 0.5, -30); float(q.x, q.y - 26, `${q.wal ? '👛 A dropped wallet' : '💵 Cash'} +$${n}`, BANK_COL, q.wal); if (q.wal) toast(`👛 Someone dropped their wallet: $${n} inside.`, 2000); save(); }
  }
  const drop = (x, y, v, wal) => { if (floor() !== 1) return; drops.push({ id: nid++, x, y, v, wal: !!wal, t: 240 }); }; // something left lying outside the city (spilled cargo on a country road)
  return { tick, near, open, close, isOpen, list, drop, get drops() { return drops; }, get bank() { return B().bal; },
    // the hospital bill: a slice of the wallet, never the bank
    bill(frac, cap) { const n = Math.min(cap, Math.floor((P.inv.coin || 0) * frac)); if (n > 0) P.inv.coin -= n; return n; } };
}
