// Empire: buy the island's businesses (fuel stations, scrapyards, food trucks, town shops, the helicopter company). Each
// one fills its safe in real time, even while you are away, up to a cap. Drop by to empty the safe, or pay a courier.
export function initEmpire(api) {
  const { P, T, sfx, toast, banner, cash, save, esc, towns, roadside, setMark, shopName } = api, zones = () => (api.zones ? api.zones() : []), boosted = b => b.town && zones().some(z => z.mine && z.name === b.town);
  const KIND = {
    fuel: { ic: '⛽', col: '#4fc3ff', price: 2400, perk: 'Free fill and fix here' },
    scrap: { ic: '🔧', col: '#b58cff', price: 3200, perk: '' },
    truck: { ic: '🍜', col: '#ff9a6b', price: 1600, perk: '' },
    shop: { ic: '🏪', col: '#45cf9c', price: 5200, perk: '' },
    air: { ic: '🛩️', col: '#ff6ad5', price: 9000, perk: 'Free helicopter hire at every pad' },
  };
  const RATE = 0.12, LV = [null, { k: 1, cap: 4 }, { k: 1.55, cap: 7 }, { k: 2.3, cap: 12 }], UPC = [0, 0, 0.6, 1.2], FEE = 0.15, STAFF = ['', 'Family run', 'Staffed', 'Flagship'];
  const S = () => (P.stats.emp ||= { own: {}, earned: 0 });
  let list = null, key = null, acc = 0, first = true, cd = 0;
  function all() { const Hs = towns(); if (list && key === Hs) return list; key = Hs; list = []; if (!Hs.length) return list; const R = roadside();
    const pc = R.find(q => q.id === 'padC'); if (pc) list.push({ id: 'air', kind: 'air', name: 'Skyline Air', where: 'Every helipad', x: pc.x, y: pc.y });
    Hs.forEach((H, n) => {
      list.push({ id: 'shop' + n, kind: 'shop', name: shopName(H), where: H.name, town: H.name, x: H.i + 0.5, y: H.j + 0.5, r: 7 });
      list.push({ id: 'truck' + n, kind: 'truck', name: H.name + ' Food Truck', where: H.name, town: H.name, x: H.i - 6.5, y: H.j + 3.3 });
      list.push({ id: 'scrap' + n, kind: 'scrap', name: H.name + ' Scrapyard', where: H.name, town: H.name, x: H.i + 13.5, y: H.j - 3.4 });
      const g = R.find(q => q.id === 'gas' + n); if (g) list.push({ id: 'gas' + n, kind: 'fuel', name: 'Kaze Fuel', where: H.name + ' road', town: H.name, x: g.px, y: g.py }); });
    return list; }
  const owns = id => !!S().own[id];
  const stocked = b => { const o = S().own[b.id]; return o && o.boost > Date.now() ? Math.ceil((o.boost - Date.now()) / 60000) : 0; };
  const rate = b => { const o = S().own[b.id]; return Math.round(KIND[b.kind].price * RATE * LV[o ? o.lv : 1].k * (boosted(b) ? 1.25 : 1) * (stocked(b) ? 2 : 1)); }; // dollars an hour
  const cap = b => { const o = S().own[b.id]; return rate(b) * LV[o ? o.lv : 1].cap; };
  function accrue() { const now = Date.now(); let got = 0; for (const b of all()) { const o = S().own[b.id]; if (!o) continue; const h = Math.max(0, Math.min(72, (now - (o.t || now)) / 3600000)), c = cap(b), was = o.safe || 0; o.safe = Math.min(c, was + rate(b) * h); o.t = now; got += o.safe - was; } return got; }
  function collect(b, fee) { const o = S().own[b.id]; if (!o) return 0; const v = Math.floor((o.safe || 0) * (1 - (fee || 0))); if (v < 1) return 0; o.safe = 0; P.inv.coin = (P.inv.coin || 0) + v; S().earned += v; return v; }
  // supply runs: fetch a crate from the city depot and bring it to one of your businesses; it earns double for half an hour
  const hud = document.createElement('div'); hud.id = 'supHud'; hud.innerHTML = '<b></b><span></span>'; document.body.appendChild(hud);
  let run = null;
  function supStart(b) { if (run) { toast('You are already on a supply run.'); sfx('deny'); return false; } if (api.busy && api.busy()) { toast('Finish what you are doing first.'); sfx('deny'); return false; } if (stocked(b)) { toast(`${b.name} is stocked for another ${stocked(b)} min.`); sfx('deny'); return false; }
    const a = api.depot(); if (!a) { toast('No depot on this floor.'); sfx('deny'); return false; } run = { b, stage: 'pick', at: a, t: 0, limit: 0 }; setMark({ x: a.x, y: a.y, label: 'Supply depot' }); sfx('quest'); banner('SUPPLY RUN', b.name.toUpperCase(), 'Collect the crate at the city depot, then get it to your business.', 'level', 2600); return true; }
  let hudTxt = null; hud.children[0].textContent = 'SUPPLY RUN';
  function hudSet(txt, late) { if (txt === hudTxt) return; hudTxt = txt; hud.classList.add('on'); hud.children[1].textContent = txt; hud.classList.toggle('late', late); } // touch the page only when the text changes
  function supEnd(msg) { run = null; hudTxt = null; hud.classList.remove('on'); setMark(null); if (msg) { toast(msg, 3200); sfx('deny'); } }
  function supTick(dt) { if (!run) return; if (P.dead) { supEnd('Supply run failed. The crate is gone.'); return; } const px = P.x / T, py = P.y / T, b = run.b; run.t += dt;
    if (run.stage === 'pick') { hudSet('Collect the crate', false);
      if (Math.hypot(px - run.at.x, py - run.at.y) < 3) { run.stage = 'drop'; run.t = 0; run.limit = Math.round(Math.hypot(b.x - run.at.x, b.y - run.at.y) * 0.5 + 45); setMark({ x: b.x, y: b.y, label: 'Deliver · ' + b.name }); sfx('pickup'); toast(`📦 Crate loaded. Get it to ${b.name} in ${run.limit} seconds for a bonus.`, 3600); } return; }
    const left = Math.ceil(run.limit - run.t); hudSet(left > 0 ? left + 's' : 'Late', left <= 0);
    if (run.t > run.limit + 240) { supEnd('The supplies spoiled. Run abandoned.'); return; }
    if (Math.hypot(px - b.x, py - b.y) < (b.r || 5)) { const o = S().own[b.id], quick = left > 0, base = rate(b); o.boost = Date.now() + (quick ? 30 : 15) * 60000; const pay = Math.round(base * (quick ? 0.6 : 0.25)); P.inv.coin = (P.inv.coin || 0) + pay; const s = S(); s.runs = (s.runs || 0) + 1; s.earned += pay; api.gainXP && api.gainXP(quick ? 40 : 20);
      run = null; hudTxt = null; hud.classList.remove('on'); setMark(null); sfx('rank'); banner('STOCKED UP', b.name.toUpperCase(), `Earns double for ${quick ? 30 : 15} minutes · +${cash(pay)}${quick ? ' on-time bonus' : ''}`, 'level', 3400); save(); } }
  function tick(dt) { supTick(dt); acc += dt; cd = Math.max(0, cd - dt); if (acc < 1.5 && !first) return; acc = 0; const B = all(); if (!B.length) return; const got = accrue();
    if (first) { first = false; if (got >= 20) toast(`💼 While you were away your businesses took ${cash(Math.round(got))}. Drop by to empty the safes.`, 5200); }
    if (cd) return; const px = P.x / T, py = P.y / T, pads = roadside();
    for (const b of B) { const o = S().own[b.id]; if (!o || (o.safe || 0) < 5) continue;
      const near = b.kind === 'air' ? pads.some(q => q.kind === 'pad' && Math.hypot(px - q.x, py - q.y) < 4) : Math.hypot(px - b.x, py - b.y) < (b.r || 4.5); if (!near) continue;
      const v = collect(b); if (!v) continue; cd = 3; sfx('coin'); if (v >= 60) banner('EMPIRE', '+' + cash(v), `${b.name} · safe emptied`, 'level', 2400); else toast(`💼 ${b.name}: +${cash(v)} from the safe`, 2600); save(); break; } }
  function view() { accrue(); const B = all(), s = S(), mine = B.filter(b => s.own[b.id]), coin = P.inv.coin || 0;
    if (!B.length) return '<div class="work"><div class="wjob" style="--c:#ff6ad5"><p>Nothing is for sale here. Head back to the island.</p></div></div>';
    const perH = mine.reduce((a, b) => a + rate(b), 0), safe = mine.reduce((a, b) => a + Math.floor(s.own[b.id].safe || 0), 0);
    const card = b => { const K = KIND[b.kind], o = s.own[b.id], c = cap(b), sf = o ? Math.floor(o.safe || 0) : 0, up = o && o.lv < 3 ? Math.round(K.price * UPC[o.lv + 1]) : 0;
      return `<div class="wjob${o ? ' emp-own' : ''}" style="--c:${K.col}"><div class="wj-top"><i>${K.ic}</i><div><b>${esc(b.name)}</b><small>${esc(b.where)}${o ? ' · ' + STAFF[o.lv] : ''}${boosted(b) ? ' · your territory +25%' : ''}</small></div></div>
        ${o ? `<div class="wj-bar"><i style="width:${Math.min(100, sf / c * 100)}%"></i></div><p>Safe ${cash(sf)} of ${cash(c)} · earns ${cash(rate(b))} an hour${stocked(b) ? ' (stocked ×2)' : ''}${sf >= c ? ' · <b>full</b>' : ''}${K.perk ? '<br>Perk: ' + K.perk : ''}</p>
        <div class="wj-foot"><span>${up ? `Next: ${STAFF[o.lv + 1]}` : 'Fully upgraded'}</span><span class="emp-btns"><button data-eroute="${b.id}">Route</button>${b.kind === 'air' ? '' : stocked(b) ? `<button disabled>Stocked ${stocked(b)}m</button>` : `<button data-esup="${b.id}" ${run ? 'disabled' : ''}>Supply run</button>`}${up ? `<button data-eup="${b.id}" ${coin < up ? 'disabled' : ''}>Upgrade ${cash(up)}</button>` : ''}</span></div>`
      : `<p>Earns ${cash(rate(b))} an hour, around the clock, even while you are away.${K.perk ? ' Perk: ' + K.perk + '.' : ''}</p>
        <div class="wj-foot"><span>Safe holds ${cash(c)}</span><button data-ebuy="${b.id}" ${coin < K.price ? 'disabled' : ''}>Buy ${cash(K.price)}</button></div>`}</div>`; };
    return `<div class="work"><div class="wstat"><span><b>${mine.length}/${B.length}</b><small>businesses</small></span><span><b>${cash(perH)}</b><small>an hour</small></span><span><b>${cash(safe)}</b><small>in the safes</small></span><span><b>${cash(s.earned || 0)}</b><small>collected so far</small></span></div>
      ${mine.length ? `<div class="wnow" style="--c:#ff6ad5"><i>💼</i><div><b>Send a courier round</b><small>Empties every safe now · keeps ${Math.round(FEE * 100)}%. Collecting in person is free.</small></div><button data-eall ${safe < 5 ? 'disabled' : ''}>${cash(Math.floor(safe * (1 - FEE)))}</button></div>` : `<div class="wjob" style="--c:#ff6ad5"><p>Buy a business and it pays you every hour, even when you are not playing. Walk or drive past to empty its safe. Your wallet: <b>${cash(coin)}</b>.</p></div>`}
      ${(() => { const Z = zones(); if (!Z.length) return ''; return `<div class="wjob" style="--c:#ff5a8a"><div class="wj-top"><i>🚩</i><div><b>Territories</b><small>${Z.filter(z => z.mine).length}/${Z.length} towns are yours</small></div></div>
        <p>A crew holds a corner of every town. Beat all three waves and the town is yours: no more crew, and your businesses there earn 25% more.</p>
        ${Z.map(z => `<div class="wb-row${z.mine ? ' own' : ''}"><div><b>${esc(z.name)}</b><small>${z.mine ? 'Yours' : 'Held by the ' + esc(z.crew)}</small></div>${z.mine ? '<em>Taken</em>' : `<button data-ezone="${z.i}">Route</button>`}</div>`).join('')}</div>`; })()}
      ${mine.map(card).join('')}${B.filter(b => !s.own[b.id]).sort((a, b) => KIND[a.kind].price - KIND[b.kind].price).map(card).join('')}</div>`; }
  function click(e) { const t = e.target, B = all(), by = id => B.find(b => b.id === id);
    const bu = t.closest('[data-ebuy]'); if (bu) { const b = by(bu.dataset.ebuy), K = b && KIND[b.kind]; if (!b || owns(b.id)) return; if ((P.inv.coin || 0) < K.price) { sfx('deny'); toast(`${b.name} is ${cash(K.price)}.`); return; }
      P.inv.coin -= K.price; S().own[b.id] = { lv: 1, safe: 0, t: Date.now() }; sfx('quest'); banner('EMPIRE', b.name.toUpperCase(), `It is yours. Earns ${cash(rate(b))} an hour`, 'level', 3200); save(); return 'render'; }
    const up = t.closest('[data-eup]'); if (up) { const b = by(up.dataset.eup), o = b && S().own[b.id]; if (!o || o.lv >= 3) return; const c = Math.round(KIND[b.kind].price * UPC[o.lv + 1]); if ((P.inv.coin || 0) < c) { sfx('deny'); return; }
      accrue(); P.inv.coin -= c; o.lv++; sfx('craft'); toast(`💼 ${b.name} is now ${STAFF[o.lv]}: ${cash(rate(b))} an hour.`, 3200); save(); return 'render'; }
    const su = t.closest('[data-esup]'); if (su) { const b = by(su.dataset.esup); if (b && owns(b.id)) { accrue(); return supStart(b) ? 'close' : undefined; } return; }
    const ro = t.closest('[data-eroute]'); if (ro) { const b = by(ro.dataset.eroute); if (b) { setMark({ x: b.x, y: b.y, label: b.name }); sfx('quest'); toast(`Route set: ${b.name}, ${b.where}`); } return 'close'; }
    const ez = t.closest('[data-ezone]'); if (ez) { const z = zones()[+ez.dataset.ezone]; if (z) { setMark({ x: z.x / T, y: z.y / T, label: 'Territory · ' + z.name }); sfx('quest'); toast(`Route set: the ${z.crew} corner in ${z.name}`); } return 'close'; }
    if (t.closest('[data-eall]')) { accrue(); let v = 0; for (const b of B) v += collect(b, FEE); if (v) { sfx('coin'); toast(`💼 The courier brought ${cash(v)}.`, 3000); save(); } return 'render'; } }
  return { tick, view, click, owns, all, rate, cap, supStart, get run() { return run; }, get state() { return S(); } };
}
