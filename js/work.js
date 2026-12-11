// Work and the GPS: shifts you pick up on your phone (courier, taxi, ramen runs, street patrol), every stop marked on the map,
// and turn-by-turn directions along Aozora's streets. Pay grows with your rank in each job.
export function initWork(api) {
  const { P, $, esc, sfx, toast, banner, chat, give, gainXP, addGp, save, cash, T, city, spot, setMark, markOf, routeInfo, inCar, carSpeed, crashes, spawnPest, pestsLeft, npcAt, phoneBadge, SOC } = api;

  const JOBS = {
    courier: { name: 'Courier', ic: '📦', col: '#4f9dff', stops: 3, pay: 12, xp: 18, blurb: 'Collect parcels from shops and drop them across town. On foot, or faster by car.' },
    taxi: { name: 'Taxi', ic: '🚕', col: '#ff7aa4', stops: 3, pay: 20, xp: 24, car: true, blurb: 'Pick up fares waving at the kerb and drive them where they need to be. Smooth and quick tips best.' },
    ramen: { name: 'Ramen run', ic: '🍜', col: '#ff9a6b', stops: 2, pay: 16, xp: 20, timed: true, blurb: 'Nettle’s noodles, hot to the door. Every second counts: late bowls pay half.' },
    haul: { name: 'Long haul', ic: '🚚', col: '#b58cff', stops: 2, pay: 34, xp: 40, blurb: 'A crate from the city out to one of the island towns, and one back. A long road: take a car or the bike.' },
    patrol: { name: 'Street patrol', ic: '🔦', col: '#45cf9c', stops: 3, pay: 24, xp: 30, blurb: 'Walk the beat for the Agency and clear whatever crawls out of the drains at each checkpoint.' },
  };
  const RANKS = ['Trainee', 'Regular', 'Pro', 'Expert', 'Legend'], NEED = [0, 3, 8, 16, 30];
  const W = () => { const s = (P.stats.work ||= { done: {}, earned: 0 }); s.done ||= {}; return s; };
  const rank = id => { const n = W().done[id] || 0; let r = 0; while (r < 4 && n >= NEED[r + 1]) r++; return r; };
  const payK = id => 1 + rank(id) * 0.15;
  let cur = null, extras = [], hud = { key: '' };
  // The hot list (GTA's import/export): every day a scrapyard out in one of the island towns wants three kinds of car, no
  // questions asked. Take one off the street, drive it out along the road in one piece, and it pays by the state it arrives in.
  const HOT = { sedan: ['Sedan', 90], 'sedan-sports': ['Sports sedan', 150], suv: ['SUV', 120], 'suv-luxury': ['Luxury SUV', 210], van: ['Van', 100], 'hatchback-sports': ['Hot hatch', 140], taxi: ['Taxi', 110], truck: ['Truck', 130], police: ['Police cruiser', 260] };
  const hotDay = () => (api.day ? api.day() : 1) | 0;
  function hot() { const d = hotDay(), s = W(); if (!s.hot || s.hot.day !== d) s.hot = { day: d, done: [] }; const ids = Object.keys(HOT), list = []; let h = (d * 2654435761) >>> 0;
    while (list.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const id = ids[(h >>> 8) % ids.length]; if (!list.includes(id)) list.push(id); }
    const Hs = api.towns ? api.towns() : [], H = Hs.length ? Hs[d % Hs.length] : null; return { list, done: s.hot.done, at: H ? { x: H.i + 9.5, y: H.j + 0.5 } : null, where: H ? H.name : '' }; }
  function hotTick() { const c = api.carInfo && api.carInfo(); if (!c || c.mine || c.loan || c.bike || c.boat || cur) return; const h = hot(); if (!h.at || !h.list.includes(c.model) || h.done.includes(c.model)) return;
    if (Math.hypot(P.x / T - h.at.x, P.y / T - h.at.y) > 3.2 || carSpeed() > 60) return;
    const [name, base] = HOT[c.model], k = Math.max(0.3, Math.min(1, (c.hp ?? 100) / 100)), n = Math.round(base * k); h.done.push(c.model); api.takeCar(); give('coin', n, P.x, P.y - 30); gainXP(30); W().earned = (W().earned || 0) + n; sfx('coin');
    banner('CAR DELIVERED', name.toUpperCase(), `${cash(n)} · ${k > 0.95 ? 'mint condition' : k > 0.6 ? 'a few dents' : 'barely rolling'} · ${h.done.length}/3 today`, 'level', 2800); if (h.done.length === 3) { const b = 120; give('coin', b, P.x, P.y - 40); toast(`🔧 Hot list cleared. Bonus ${cash(b)}.`, 3600); addGp(6); } if (markOf() && markOf().hot) setMark(null); save(); }


  // street names for the city grid: four avenues run north to south, four streets east to west
  const AVE = ['Kumo Ave', 'Sakura Ave', 'Hoshi Ave', 'Umi Ave'], ST = ['Kita St', 'Hikari St', 'Minami St', 'Tsuki St'];
  function street(x, y) { // tile coords -> "14 Sakura Ave"
    const C = city(); if (!C) return '';
    let best = null, bd = 1e9;
    C.streets.forEach((v, i) => { const dx = Math.abs(x - (C.si + v)), dy = Math.abs(y - (C.sj + v)); if (dx < bd) { bd = dx; best = [AVE[i], y - C.sj]; } if (dy < bd) { bd = dy; best = [ST[i], x - C.si]; } });
    return best[0] + (best[1] === undefined ? '' : '');
  }
  function address(x, y) { const C = city(); if (!C) return 'the edge of town'; const s = street(x, y); const n = Math.abs(Math.round((x - C.si) * 1.3 + (y - C.sj) * 2.1)) % 88 + 2; return `${n} ${s}`; }

  const FARE_LINES = [['Thanks for stopping! I’m late for a shift.', 'Floor it. Politely.'], ['Ooh, nice car. Is it yours?', 'Do you take the long way round? Please don’t.'],
    ['Sakura Park was so pretty this morning.', 'They say the fountain hums at night.'], ['Can you drop me near the corner?', 'My sister drives like you. That is not a compliment.'],
    ['I just moved to Aozora. Everyone here dives.', 'Is it true the Agency pays in cash?'], ['Don’t mind me, just practising my lines.', 'To be or not… left here!']];
  const LOOK = () => { const p = a => a[(Math.random() * a.length) | 0]; return { style: p(['short', 'long', 'bob', 'pony', 'spiky', 'twin']), hair: p(['ink', 'chestnut', 'silver', 'rose', 'moss', 'azure']), coat: p(['night', 'violet', 'forest', 'crimson', 'snow']), eye: p(['#3b7be0', '#3fae6a', '#c99bff', '#e0602a']) }; };

  function start(id) {
    const J = JOBS[id]; if (!J) return;
    if (cur) { toast(`Finish or quit your ${JOBS[cur.id].name.toLowerCase()} shift first.`); sfx('deny'); return; }
    if (J.car && !inCar()) { toast('Taxi shifts need a car. Walk up to any parked car and press Enter (or tap Drive).', 4200); sfx('deny'); return; }
    if (!city()) { toast('Jobs are in Aozora City, on Floor 1.'); sfx('deny'); return; }
    if (id === 'haul' && !(api.towns && api.towns().length)) { toast('No towns to haul to on this floor.'); sfx('deny'); return; }
    cur = { id, n: 0, pay: 0, t0: performance.now() }; sfx('quest'); banner('SHIFT STARTED', J.name.toUpperCase(), `${J.stops} stops · ${RANKS[rank(id)]} pay ×${payK(id).toFixed(2)}`, 'level', 2200);
    next(); save();
  }
  function quit(silent) {
    if (!cur) return; for (const e of extras) e.gone = true; extras = []; if (markOf() && markOf().job) setMark(null);
    if (!silent) { toast(`Shift ended. You earned ${cash(cur.pay)}.`); sfx('ui'); } cur = null; hud.key = '';
  }
  function mark(x, y, label) { setMark({ x, y, job: 1, label }); }
  // the next stop of the shift
  function next() {
    const J = JOBS[cur.id]; cur.stage = 'pick'; cur.t = 0; cur.hits = crashes();
    if (cur.id === 'courier') { const a = spot(8, 26); cur.at = a; cur.label = 'Collect parcel'; cur.where = address(a.x, a.y); mark(a.x, a.y, 'Parcel pick-up'); }
    else if (cur.id === 'taxi') { const a = spot(14, 34); cur.at = a; cur.label = 'Pick up fare'; cur.where = address(a.x, a.y); const f = { x: a.x * T, y: a.y * T, look: LOOK(), name: 'Fare', wave: true }; extras.push(f); cur.fare = f; mark(a.x, a.y, 'Fare'); }
    else if (cur.id === 'ramen') { const n = npcAt('nettle'); const a = n ? { x: n.x / T, y: n.y / T + 1.2 } : spot(4, 10); cur.at = a; cur.label = 'Collect bowls'; cur.where = 'Nettle’s stand'; mark(a.x, a.y, 'Ramen pick-up'); }
    else if (cur.id === 'haul') { // out to a town, then a crate from that town back to the city
      if (cur.n % 2 === 0) { const Hs = api.towns(); cur.town = Hs[(Math.random() * Hs.length) | 0]; const a = spot(8, 26); cur.at = a; cur.where = address(a.x, a.y); cur.dest = { x: cur.town.i + 3.5, y: cur.town.j + 0.5 }; cur.destName = cur.town.name + ' main street'; }
      else { const H = cur.town; cur.at = { x: H.i - 5.5, y: H.j + 0.5 }; cur.where = H.name + ' main street'; const b = spot(8, 26); cur.dest = b; cur.destName = address(b.x, b.y); }
      cur.label = 'Collect crate'; mark(cur.at.x, cur.at.y, 'Crate pick-up'); }
    else { const a = spot(10, 28); cur.at = a; cur.label = 'Checkpoint'; cur.where = address(a.x, a.y); mark(a.x, a.y, 'Checkpoint'); }
    hud.key = '';
  }
  function arrived(r) { const dx = P.x / T - cur.at.x, dy = P.y / T - cur.at.y; return Math.hypot(dx, dy) < r; }
  function pay(base, note) {
    const J = JOBS[cur.id], n = Math.round(base * payK(cur.id)); give('coin', n, P.x, P.y - 30); gainXP(Math.round(J.xp * (0.7 + rank(cur.id) * 0.1))); cur.pay += n; W().earned = (W().earned || 0) + n;
    sfx('coin'); toast(`${J.ic} ${note} · +${cash(n)}`, 2600);
  }
  function tick(dt) {
    hotTick(); if (!cur) return; const J = JOBS[cur.id]; cur.t += dt;
    if (J.car && !inCar() && cur.stage === 'drop') { cur.out = (cur.out || 0) + dt; if (cur.out > 12) { toast('Your fare got out and walked. Shift over.', 3600); sfx('deny'); quit(true); return; } } else cur.out = 0;
    const slow = !inCar() || carSpeed() < 60;
    if (cur.id === 'courier') {
      if (cur.stage === 'pick' && arrived(1.8)) { sfx('pickup'); toast('📦 Parcel collected. Deliver it.'); const b = spot(22, 46, cur.at); cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Deliver parcel'; cur.where = address(b.x, b.y); cur.par = Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * (inCar() ? 0.35 : 0.9) + 8; cur.t = 0; mark(b.x, b.y, 'Drop-off'); hud.key = ''; }
      else if (cur.stage === 'drop' && arrived(1.8)) { const d = Math.hypot(cur.at.x - cur.from.x, cur.at.y - cur.from.y), quick = cur.t < cur.par; pay(J.pay + d * 0.35 + (quick ? 8 : 0), quick ? 'Delivered, quick bonus' : 'Delivered'); stop(); }
    } else if (cur.id === 'taxi') {
      if (cur.stage === 'pick' && arrived(3) && slow && inCar()) { const f = cur.fare; f.gone = true; extras = extras.filter(e => e !== f); const b = spot(26, 50, cur.at); cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Drive fare'; cur.where = address(b.x, b.y);
        cur.par = Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * 0.32 + 10; cur.t = 0; cur.hits = crashes(); cur.line = FARE_LINES[(Math.random() * FARE_LINES.length) | 0]; chat('Fare', cur.line[0]); sfx('door'); mark(b.x, b.y, 'Drop-off'); hud.key = ''; }
      else if (cur.stage === 'drop') { if (!cur.said && cur.t > 9) { cur.said = 1; chat('Fare', cur.line[1]); }
        if (arrived(3.2) && slow) { const d = Math.hypot(cur.at.x - cur.from.x, cur.at.y - cur.from.y), bumps = crashes() - cur.hits, tip = Math.max(0, (cur.t < cur.par ? 10 : 3) - bumps * 4); cur.said = 0;
          chat('Fare', bumps ? 'I’m walking next time.' : cur.t < cur.par ? 'That was amazing. Keep the change!' : 'Thanks for the ride.'); pay(J.pay + d * 0.4 + tip, tip ? `Fare paid, +${tip} tip` : 'Fare paid'); stop(); } }
    } else if (cur.id === 'ramen') {
      if (cur.stage === 'pick' && arrived(2.2)) { sfx('pickup'); toast('🍜 Two bowls, piping hot. Go!'); const b = spot(16, 36, cur.at); cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Deliver ramen'; cur.where = address(b.x, b.y); cur.limit = Math.round(Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * (inCar() ? 0.5 : 1.05) + 14); cur.t = 0; mark(b.x, b.y, 'Ramen drop'); hud.key = ''; }
      else if (cur.stage === 'drop' && arrived(1.8)) { const late = cur.t > cur.limit; pay(late ? J.pay * 0.5 : J.pay + 10, late ? 'Delivered, but cold' : 'Delivered hot!'); stop(); }
    } else if (cur.id === 'haul') {
      if (cur.stage === 'pick' && arrived(2.4)) { sfx('pickup'); toast(`🚚 Crate loaded. Take it to ${cur.destName}.`, 3200); const b = cur.dest; cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Deliver crate'; cur.where = cur.destName; cur.par = Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * (inCar() ? 0.32 : 0.8) + 25; cur.t = 0; mark(b.x, b.y, 'Drop-off'); hud.key = ''; }
      else if (cur.stage === 'drop' && arrived(2.6)) { const d = Math.hypot(cur.at.x - cur.from.x, cur.at.y - cur.from.y), quick = cur.t < cur.par; pay(J.pay + d * 0.3 + (quick ? 15 : 0), quick ? 'Crate delivered, quick bonus' : 'Crate delivered'); stop(); }
    } else {
      if (cur.stage === 'pick' && arrived(2.4)) { cur.stage = 'clear'; cur.label = 'Clear the checkpoint'; cur.pests = spawnPest(cur.at.x * T, cur.at.y * T, 2 + rank(cur.id)); sfx('roar'); toast('🔦 Something stirs in the drain!'); hud.key = ''; }
      else if (cur.stage === 'clear' && pestsLeft(cur.pests) === 0) { pay(J.pay, 'Checkpoint clear'); stop(); }
    }
  }
  function stop() {
    const J = JOBS[cur.id]; cur.n++;
    if (cur.n >= J.stops) { const id = cur.id, total = cur.pay; W().done[id] = (W().done[id] || 0) + 1; const r0 = rank(id); addGp(4 + J.stops); SOC.event('job');
      const bonus = Math.round(10 * payK(id)); give('coin', bonus, P.x, P.y - 40); cur.pay += bonus;
      banner('SHIFT COMPLETE', J.name.toUpperCase(), `${cash(cur.pay)} earned · ${RANKS[rank(id)]}`, 'level', 2800); sfx('rank'); quit(true);
      if (NEED[r0 + 1] && W().done[id] === NEED[r0 + 1]) setTimeout(() => { banner('PROMOTED', `${J.name.toUpperCase()} · ${RANKS[rank(id)].toUpperCase()}`, `Pay ×${payK(id).toFixed(2)}`, 'level', 3000); sfx('level'); }, 3000);
      save(); return; }
    next();
  }

  // the job line under the directions: what to do now, how many stops, and the clock when it matters
  function status() {
    if (!cur) return null; const J = JOBS[cur.id], tm = cur.stage === 'drop' && (cur.limit || cur.par) ? Math.max(0, Math.ceil((cur.limit || cur.par) - cur.t)) : null;
    return { ic: J.ic, col: J.col, text: cur.label, where: cur.where, step: `${cur.n + 1}/${J.stops}`, time: tm, late: cur.limit && cur.t > cur.limit };
  }

  // the phone apps
  function viewWork() {
    const s = W(); const card = (id, J) => { const r = rank(id), n = s.done[id] || 0, nx = NEED[r + 1];
      return `<div class="wjob" style="--c:${J.col}"><div class="wj-top"><i>${J.ic}</i><div><b>${J.name}</b><small>${RANKS[r]} · ${n} shift${n === 1 ? '' : 's'} · pay ×${payK(id).toFixed(2)}</small></div></div>
        <p>${J.blurb}</p><div class="wj-bar"><i style="width:${nx ? Math.min(100, (n - NEED[r]) / (nx - NEED[r]) * 100) : 100}%"></i></div>
        <div class="wj-foot"><span>~${cash(Math.round((J.pay + 12) * J.stops * payK(id)))} a shift${J.car ? ' · needs a car' : ''}</span>${cur && cur.id === id ? '<button data-wq>Quit shift</button>' : `<button data-wstart="${id}" ${cur ? 'disabled' : ''}>Start</button>`}</div></div>`; };
    const st = status();
    return `<div class="work">${st ? `<div class="wnow" style="--c:${st.col}"><i>${st.ic}</i><div><b>${esc(st.text)}</b><small>${esc(st.where || '')} · stop ${st.step}</small></div><button data-wroute>Route</button></div>` : ''}
      <div class="wstat"><span><b>${cash(s.earned || 0)}</b><small>earned</small></span><span><b>${Object.values(s.done).reduce((a, b) => a + b, 0)}</b><small>shifts</small></span></div>
      ${(() => { const h = hot(); if (!h.at) return ''; return `<div class="wjob" style="--c:#ff6ad5"><div class="wj-top"><i>🔧</i><div><b>Hot list</b><small>${esc(h.where)} scrapyard · ${h.done.length}/3 today</small></div></div>
        <p>Wanted today: ${h.list.map(id => h.done.includes(id) ? `<s>${HOT[id][0]}</s>` : `<b>${HOT[id][0]}</b> ${cash(HOT[id][1])}`).join(' · ')}. Take one off the street and drive it out there. Dents cost you.</p>
        <div class="wj-foot"><span>Not your own cars · +${cash(120)} for all three</span><button data-whot>Route</button></div></div>`; })()}
      ${Object.entries(JOBS).map(([id, J]) => card(id, J)).join('')}</div>`;
  }
  function viewGps(places) {
    const m = markOf(), ri = routeInfo();
    return `<div class="gpsapp">${m ? `<div class="gnow"><i>➤</i><div><b>${esc(m.label || 'Marker')}</b><small>${ri ? `${ri.m} m · about ${Math.max(1, Math.round(ri.m / (inCar() ? 9 : 2.6) / 60))} min ${inCar() ? 'by car' : 'on foot'}` : 'Finding a route…'}</small></div><button data-gclear>Clear</button></div>` : '<p class="gtip">Pick a place and the route lights up on the ground, on the minimap and on the map.</p>'}
      ${places.map((p, i) => `<button class="gplace" data-gto="${i}"><i style="--c:${p.col}">${p.ic}</i><span><b>${esc(p.name)}</b><small>${esc(p.sub)} · ${p.m} m</small></span></button>`).join('')}</div>`;
  }
  function click(e, places) {
    const t = e.target;
    const s = t.closest('[data-wstart]'); if (s) { start(s.dataset.wstart); return 'close'; }
    if (t.closest('[data-wq]')) { quit(); return 'render'; }
    if (t.closest('[data-whot]')) { const h = hot(); if (h.at) { setMark({ x: h.at.x, y: h.at.y, hot: 1, label: h.where + ' scrapyard' }); sfx('quest'); toast(`Route set: ${h.where} scrapyard`); } return 'close'; }
    if (t.closest('[data-wroute]')) { if (cur) mark(cur.at.x, cur.at.y, cur.label); return 'close'; }
    if (t.closest('[data-gclear]')) { setMark(null); sfx('ui'); return 'render'; }
    const g = t.closest('[data-gto]'); if (g) { const p = places[+g.dataset.gto]; if (p) { setMark({ x: p.x, y: p.y, label: p.name }); sfx('quest'); toast(`Route set: ${p.name}`); } return 'close'; }
    return null;
  }
  return { tick, status, start, quit, viewWork, viewGps, click, address, street, hot, get extras() { return extras; }, get cur() { return cur; }, JOBS };
}
