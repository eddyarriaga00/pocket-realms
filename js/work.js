// Work and the GPS: shifts you pick up on your phone (courier, taxi, ramen runs, street patrol), every stop marked on the map,
// and turn-by-turn directions along Aozora's streets. Pay grows with your rank in each job.
export function initWork(api) {
  const { P, $, esc, sfx, toast, banner, give, gainXP, addGp, save, cash, T, city, spot, setMark, markOf, routeInfo, inCar, carSpeed, crashes, npcAt, phoneBadge, SOC } = api;
  // Job chatter gives way to story lines.
  const chat = (name, msg) => api.chat(name, msg, 'bark');

  const JOBS = {
    courier: { name: 'Courier', ic: '📦', col: '#4f9dff', stops: 3, pay: 12, xp: 18, blurb: 'Collect parcels from shops and drop them across town. On foot, or faster by car.' },
    taxi: { name: 'Taxi', ic: '🚕', col: '#ff7aa4', stops: 3, pay: 20, xp: 24, car: true, blurb: 'Pick up fares waving at the kerb and drive them where they need to be. Smooth and quick tips best.' },
    ramen: { name: 'Ramen run', ic: '🍜', col: '#ff9a6b', stops: 2, pay: 16, xp: 20, timed: true, blurb: 'Nettle’s noodles, hot to the door. Every second counts: late bowls pay half.' },
    haul: { name: 'Long haul', ic: '🚚', col: '#b58cff', stops: 2, pay: 34, xp: 40, blurb: 'A crate from the city out to one of the island towns, and one back. A long road: take a car or the bike.' },
    air: { name: 'Air taxi', ic: '🛩️', col: '#ff6ad5', stops: 2, pay: 45, xp: 46, blurb: 'Fly passengers between the island’s helipads. The helicopter is on the house while you are on shift.' },
    medic: { name: 'Paramedic', ic: '🚑', col: '#ff6a8a', stops: 3, pay: 30, xp: 34, car: true, timed: true, blurb: 'Race to casualties across the city and get them to Aozora General before the clock runs out. Every crash costs them time.' },
    patrol: { name: 'Street patrol', ic: '🔦', col: '#45cf9c', stops: 3, pay: 24, xp: 30, blurb: 'Check three city fixtures for the Agency. Stop at each marker for two seconds.' },
  };
  const MEDIC_LINES = ['I only looked at my phone for a second...', 'Is it bad? It feels bad.', 'Tell my cat I love her.', 'I slipped on a slime. A slime!', 'Please do not take the bumpy road.'];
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
    if (hk && !cur) hikeEnd();
    if (cur) { toast(`Finish or quit your ${JOBS[cur.id].name.toLowerCase()} shift first.`); sfx('deny'); return; }
    if (id === 'medic' && !(api.hospital && api.hospital())) { toast('No hospital on this floor.'); sfx('deny'); return; }
    if (J.car && !inCar()) { toast(J.name + ' shifts need a car. Walk up to any parked car and press Enter (or tap Drive).', 4200); sfx('deny'); return; }
    if (!city()) { toast('Jobs are in Aozora City, on Floor 1.'); sfx('deny'); return; }
    if (id === 'air' && roadside().filter(q => q.kind === 'pad').length < 2) { toast('No helipads on this floor.'); sfx('deny'); return; }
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
    else if (cur.id === 'medic') { const a = spot(16, 44); cur.at = a; cur.label = 'Reach the casualty'; cur.where = address(a.x, a.y); cur.limit = 0; const f = { x: a.x * T, y: a.y * T, look: LOOK(), name: 'Casualty', wave: true }; extras.push(f); cur.fare = f; mark(a.x, a.y, 'Casualty'); }
    else if (cur.id === 'ramen') { const n = npcAt('nettle'); const a = n ? { x: n.x / T, y: n.y / T + 1.2 } : spot(4, 10); cur.at = a; cur.label = 'Collect bowls'; cur.where = 'Nettle’s stand'; mark(a.x, a.y, 'Ramen pick-up'); }
    else if (cur.id === 'haul') { // out to a town, then a crate from that town back to the city
      if (cur.n % 2 === 0) { const Hs = api.towns(); cur.town = Hs[(Math.random() * Hs.length) | 0]; const a = spot(8, 26); cur.at = a; cur.where = address(a.x, a.y); cur.dest = { x: cur.town.i + 3.5, y: cur.town.j + 0.5 }; cur.destName = cur.town.name + ' main street'; }
      else { const H = cur.town; cur.at = { x: H.i - 5.5, y: H.j + 0.5 }; cur.where = H.name + ' main street'; const b = spot(8, 26); cur.dest = b; cur.destName = address(b.x, b.y); }
      cur.label = 'Collect crate'; mark(cur.at.x, cur.at.y, 'Crate pick-up'); }
    else if (cur.id === 'air') { const Ps = roadside().filter(q => q.kind === 'pad'), a = cur.lastPad || Ps.slice().sort((p, q) => Math.hypot(p.x - P.x / T, p.y - P.y / T) - Math.hypot(q.x - P.x / T, q.y - P.y / T))[0], rest = Ps.filter(q => q !== a), b = rest[(Math.random() * rest.length) | 0];
      cur.at = { x: a.x, y: a.y }; cur.dest = b; cur.label = 'Meet your passenger'; cur.where = a.name + ' helipad'; const f = { x: (a.x + 1.7) * T, y: (a.y + 0.6) * T, look: LOOK(), name: 'Passenger', wave: true }; extras.push(f); cur.fare = f; mark(a.x, a.y, 'Helipad pick-up'); }
    else {
      const a=spot(10,28);
      cur.at=a;cur.inspected=0;cur.task=['Check streetlight','Inspect drain','Test crossing'][cur.n];
      cur.label=cur.task;cur.where=address(a.x,a.y);mark(a.x,a.y,cur.task);
    }
    hud.key = '';
  }
  function arrived(r) { const dx = P.x / T - cur.at.x, dy = P.y / T - cur.at.y; return Math.hypot(dx, dy) < r; }
  function pay(base, note) {
    const J = JOBS[cur.id], n = Math.round(base * payK(cur.id)); give('coin', n, P.x, P.y - 30); gainXP(Math.round(J.xp * (0.7 + rank(cur.id) * 0.1))); cur.pay += n; W().earned = (W().earned || 0) + n;
    sfx('coin'); toast(`${J.ic} ${note} · +${cash(n)}`, 2600);
  }
  // The open road (v0.92). Three things live along the country roads between the city and the towns:
  // speed traps (a camera halfway down each road that pays for a fast pass, and remembers your best),
  // hitchhikers (someone waving on the verge who wants a lift to the far end), and the scrapyards themselves.
  const NN = api.N; let forceEv = null, side = null, sideKey = null, trapCd = 0, lpx = 0, lpy = 0, hk = null, hkT = 10;
  const rt = k => ({ x: (k % NN) + 1, y: Math.floor(k / NN) + 1 });
  function perp(r, m) { const a = rt(r[Math.max(0, m - 4)]), b = rt(r[Math.min(r.length - 1, m + 4)]), L = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: -(b.y - a.y) / L, y: (b.x - a.x) / L }; }
  function roadside() { const Hs = api.towns ? api.towns() : []; if (side && sideKey === Hs) return side; sideKey = Hs; side = [];
    const padAt = cands => cands.find(c => !api.padFree || api.padFree(c[0], c[1])) || cands[0]; // the first clear patch of ground out of a few tries
    { const C = city(); if (C && Hs.length) { const S = C.streets, E = C.EXT + 6.5, cs = []; for (const o of [(S[1] + S[2]) / 2, (S[0] + S[1]) / 2, (S[2] + S[3]) / 2]) cs.push([C.si + E, C.sj + o + 0.5], [C.si - E, C.sj + o + 0.5], [C.si + o + 0.5, C.sj + E], [C.si + o + 0.5, C.sj - E]); const c = padAt(cs); side.push({ id: 'padC', kind: 'pad', name: 'Aozora City', x: c[0], y: c[1], yaw: 0 }); const z = padAt(cs.slice().reverse().filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) > 12)); if (z) side.push({ id: 'dzC', kind: 'dz', name: 'Aozora City', x: z[0], y: z[1], yaw: 0 }); } }
    Hs.forEach((H, n) => { side.push({ id: 'scrap' + n, kind: 'scrap', n, x: H.i + 13.5, y: H.j - 3.4, yaw: 0, open: false }); { const c = padAt([[-15.5, 6.5], [15.5, 6.5], [-15.5, -6.5], [15.5, -6.5], [-16, 0.5], [16, 0.5], [0.5, 12.5], [0.5, -12.5]].map(c => [H.i + c[0], H.j + c[1]])); side.push({ id: 'pad' + n, kind: 'pad', n, name: H.name, x: c[0], y: c[1], yaw: 0 }); const z = padAt([[-9.5, -13.5], [9.5, 13.5], [9.5, -13.5], [-9.5, 13.5], [-21, 0.5], [21, 0.5], [0.5, 18.5], [0.5, -18.5]].map(q => [H.i + q[0], H.j + q[1]]).filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) > 8)); if (z) side.push({ id: 'dz' + n, kind: 'dz', n, name: H.name, x: z[0], y: z[1], yaw: 0 }); const far = (q, o, d) => !o || Math.hypot(q[0] - o[0], q[1] - o[1]) > d, hp = padAt([[-12.5, -9.5], [12.5, 9.5], [12.5, -9.5], [-12.5, 9.5], [-18.5, 3.5], [18.5, -3.5], [3.5, 15.5], [-3.5, -15.5], [-20.5, -8.5], [20.5, 8.5], [-8.5, 18.5], [8.5, -19.5], [-24.5, 0.5], [24.5, 0.5]].map(q => [H.i + q[0], H.j + q[1]]).filter(q => far(q, c, 7) && far(q, z, 9) && (!api.padFree || api.padFree(q[0], q[1] + 3.6)))); if (hp) side.push({ id: 'hoop' + n, kind: 'hoop', n, name: H.name + ' court', x: hp[0], y: hp[1], yaw: 0, ball: null }); }
      const r = H.road; if (r && r.length > 40) { const m = r.length >> 1, c = rt(r[m]), p = perp(r, m); side.push({ id: 'cam' + n, kind: 'cam', n, name: H.name, rx: c.x, ry: c.y, x: c.x + p.x * 2.6, y: c.y + p.y * 2.6, yaw: Math.atan2(-p.x, -p.y), flash: 0 });
        const km = k => ((r.length - k) * 0.012).toFixed(1); for (const k of [16, r.length - 22]) { const q = rt(r[k]), pp = perp(r, k), sd = k < r.length / 2 ? -1 : 1; side.push({ id: 'sign' + n + '_' + k, kind: 'sign', n, x: q.x + pp.x * 2.3 * sd, y: q.y + pp.y * 2.3 * sd, yaw: Math.atan2(pp.y * sd, -pp.x * sd) + (sd < 0 ? 0 : Math.PI), text: k < r.length / 2 ? H.name : 'Aozora City', sub: k < r.length / 2 ? km(k) + ' km' : (k * 0.012).toFixed(1) + ' km' }); }
        if (r.length > 80) {
          const k=Math.round(r.length*.32), q=rt(r[k]), pp=perp(r,k);
          const px=q.x-pp.x*3.4, py=q.y-pp.y*3.4;
          const site=H.fuel || {x:q.x-pp.x*5.2,y:q.y-pp.y*5.2,px,py,yaw:Math.atan2(pp.x,pp.y)};
          // Update only a saved Kaze destination at the previous pump.
          const pin=P.stats.marks?.[1];
          if(pin?.label==='Kaze Fuel (fill up and fix your car)' && pin.x===px && pin.y===py){
            pin.x=site.px;pin.y=site.py;
          }
          side.push({id:'gas'+n,kind:'gas',n,name:H.name,...site,oldPx:px,oldPy:py,busy:0});
        }
      }
    });
    return side; }
  const TR = () => { const s = W(); s.trap ||= { best: {}, day: 0, hit: [] }; const d = hotDay(); if (s.trap.day !== d) { s.trap.day = d; s.trap.hit = []; } return s.trap; };
  const HIKE = [['Going my way? Brilliant.', 'I have been stood there an hour.'], ['You are a lifesaver.', 'Nice wheels, by the way.'], ['Mind the potholes, yeah?', 'My nan lives just up here.'], ['Missed the last bus. Again.', 'Do you always drive like this?']];
  function hikeEnd(msg) { if (!hk) return; hk.f.gone = true; extras = extras.filter(e => e !== hk.f); if (markOf() && markOf().hike) setMark(null); if (msg) toast(msg, 3200); hk = null; hkT = 45; hud.key = ''; }
  function roadTick(dt) { const S = roadside(); if (!S.length) return; trapCd = Math.max(0, trapCd - dt); const px = P.x / T, py = P.y / T, Hs = api.towns(), d = hotDay(), car = api.carInfo && api.carInfo();
    const jx = px - lpx, jy = py - lpy, jl = jx * jx + jy * jy, segD = (x, y) => { const u = jl > 1e-4 && jl < 100 ? Math.max(0, Math.min(1, ((x - lpx) * jx + (y - lpy) * jy) / jl)) : 1; return Math.hypot(x - (px - jx * (1 - u)), y - (py - jy * (1 - u))); }; // a fast car can step right over the camera between frames
    for (const s of S) { if (s.kind === 'scrap') { s.open = s.n === d % Hs.length; continue; } if (s.kind === 'sign' || s.kind === 'pad' || s.kind === 'dz' || s.kind === 'hoop') continue;
      if (s.kind === 'gas') { s.busy = Math.max(0, s.busy - dt); const near = car && !car.boat && Math.hypot(px - s.px, py - s.py) < 3.2; if (!near) { s.told = 0; continue; } if (s.busy || carSpeed() > 40) continue; const hp = car.hp ?? 100;
        if (hp >= 96) { if (!s.told) { s.told = 1; toast('⛽ Tank is full and nothing needs fixing. Safe travels.', 2600); } continue; } const mine = api.owns && api.owns(s.id), cost = mine ? 0 : 10 + Math.round((100 - hp) * 0.7), have = P.inv.coin || 0;
        if (have < cost) { if (!s.told) { s.told = 1; toast(`⛽ A fill and fix is ${cash(cost)}. You are short.`, 3000); sfx('deny'); } continue; }
        P.inv.coin = have - cost; car.hp = 100; s.busy = 6; s.told = 1; sfx('craft'); banner('PIT STOP', 'GOOD AS NEW', mine ? 'On the house: it is your station' : `Filled up and fixed for ${cash(cost)}`, 'level', 2200); const st = W(); st.pits = (st.pits || 0) + 1; save(); continue; }
      s.flash = Math.max(0, s.flash - dt);
      if (trapCd || !car || car.boat || segD(s.rx, s.ry) > 2.8) continue; const kmh = Math.round(carSpeed() * 0.33); if (kmh < 45) continue;
      const t = TR(), old = t.best[s.n] || 0, first = !t.hit.includes(s.n), rec = kmh > old; let n = 0; trapCd = 8; s.flash = 0.5; sfx('zap'); if (first) { t.hit.push(s.n); n += Math.round(kmh * 0.6); } if (rec) { t.best[s.n] = kmh; if (old) n += 30; }
      if (n) { give('coin', n, P.x, P.y - 30); W().earned = (W().earned || 0) + n; gainXP(12); }
      if (first || rec) banner('SPEED TRAP', `${kmh} KM/H`, `${s.name} road · ${rec ? (old ? 'new record' : 'first pass') : 'best ' + old} · ${cash(n)}`, 'level', 2400); else toast(`📷 ${kmh} km/h. Your best here is ${old}.`, 2200); save(); }
    lpx = px; lpy = py;
    if (cur) { if (hk) hikeEnd(); return; }
    if (!hk) { hkT -= dt; if (hkT > 0) return; hkT = 7; if (!car || car.boat || car.air) return; let bd = 16, bh = null, bk = 0;
      for (const H of Hs) { const r = H.road; if (!r || r.length < 60) continue; for (let k = 14; k < r.length - 10; k += 4) { const q = rt(r[k]), dd = Math.hypot(q.x - px, q.y - py); if (dd < bd) { bd = dd; bh = H; bk = k; } } }
      if (!bh || (!forceEv && Math.random() < 0.35)) return; const r = bh.road, opts = []; for (const sgn of [-1, 1]) { const k = bk + sgn * (18 + ((Math.random() * 14) | 0)); if (k < 14 || k > r.length - 10) continue; const q = rt(r[k]), dd = Math.hypot(q.x - px, q.y - py); if (dd > 12 && dd < 44) opts.push(k); }
      if (!opts.length) return; const k = opts[(Math.random() * opts.length) | 0], q = rt(r[k]), p = perp(r, k), roll = forceEv ? { cargo: 0.1, ambush: 0.3, hike: 0.9 }[forceEv] : Math.random(); forceEv = null;
      if (roll < 0.24 && api.dropCash) { let tot = 0; for (let i = 0; i < 4; i++) { const kk = Math.max(14, Math.min(r.length - 10, k + (i - 1) * 2)), qq = rt(r[kk]), v = i === 3 ? 40 + ((Math.random() * 50) | 0) : 10 + ((Math.random() * 5) | 0) * 5, sd = (i % 2 ? 1 : -1) * (0.4 + Math.random() * 1.3); tot += v; api.dropCash((qq.x + p.x * sd) * T, (qq.y + p.y * sd) * T, v, i === 3); }
        toast('📦 A delivery van shed part of its load on the road ahead.', 3600); W().finds = (W().finds || 0) + 1; hkT = 60; return; }
      if (roll < 0.46 && api.ambush && api.ambush(q.x * T, q.y * T)) { toast('🚨 Bandits are blocking the road ahead. Drive on by, or get out and clear them.', 4200); sfx('lock'); hkT = 80; return; }
      const f = { x: (q.x + p.x * 2.1) * T, y: (q.y + p.y * 2.1) * T, look: LOOK(), name: 'Hitchhiker', wave: true };
      extras.push(f); hk = { stage: 'wait', f, H: bh, k }; toast('🧳 Someone is thumbing a lift up the road. Pull over beside them.', 3800); return; }
    const f = hk.f, fd = Math.hypot(P.x - f.x, P.y - f.y) / T;
    if (hk.stage === 'wait') { if (!extras.includes(f) || fd > 64) { hikeEnd(); hkT = 12; return; }
      if (car && !car.boat && fd < 3.4 && carSpeed() < 60) { const r = hk.H.road, town = hk.k < r.length / 2, at = town ? { x: hk.H.i + 0.5, y: hk.H.j + 0.5 } : rt(r[2]); f.gone = true; extras = extras.filter(e => e !== f);
        hk.stage = 'ride'; hk.at = at; hk.from = { x: px, y: py }; hk.where = town ? hk.H.name : 'Aozora City'; hk.t = 0; hk.out = 0; hk.hits = crashes(); hk.line = HIKE[(Math.random() * HIKE.length) | 0]; chat('Hitchhiker', `${hk.where}, please. ${hk.line[0]}`); sfx('door'); setMark({ x: at.x, y: at.y, hike: 1, label: 'Drop-off · ' + hk.where }); hud.key = ''; } return; }
    hk.t += dt; if (!hk.said && hk.t > 10) { hk.said = 1; chat('Hitchhiker', hk.line[1]); }
    if (!car) { hk.out += dt; if (hk.out > 15) { hikeEnd('Your passenger got tired of waiting and walked.'); sfx('deny'); } return; } hk.out = 0;
    if (Math.hypot(px - hk.at.x, py - hk.at.y) < 4.6 && carSpeed() < 60) { const dist = Math.hypot(hk.at.x - hk.from.x, hk.at.y - hk.from.y), bumps = crashes() - hk.hits, tip = bumps ? 0 : 12, n = Math.round(22 + dist * 0.5 + tip);
      give('coin', n, P.x, P.y - 30); gainXP(22); addGp(2); const s = W(); s.earned = (s.earned || 0) + n; s.hikes = (s.hikes || 0) + 1; sfx('coin'); chat('Hitchhiker', bumps ? 'Thanks. I think.' : 'Smooth ride. Here, for the fuel.');
      banner('LIFT GIVEN', hk.where.toUpperCase(), `${cash(n)}${tip ? ' · smooth ride tip' : ''} · ${s.hikes} lift${s.hikes > 1 ? 's' : ''} given`, 'level', 2400); hikeEnd(); save(); } }

  function tick(dt) {
    hotTick(); roadTick(dt); if (!cur) return; const J = JOBS[cur.id]; cur.t += dt;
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
    } else if (cur.id === 'medic') {
      if (cur.stage === 'pick' && arrived(3.2) && slow && inCar()) { const f = cur.fare; f.gone = true; extras = extras.filter(e => e !== f); const b = api.hospital(); cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Rush to hospital'; cur.where = 'Aozora General';
        cur.limit = Math.round(Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * 0.42 + 16); cur.t = 0; cur.hits = crashes(); sfx('door'); chat('Casualty', MEDIC_LINES[(Math.random() * MEDIC_LINES.length) | 0]); toast('🚑 Casualty on board. Aozora General, fast, and keep it smooth.', 3200); mark(b.x, b.y, 'Aozora General'); hud.key = ''; }
      else if (cur.stage === 'drop') { const h = crashes(); if (h > cur.hits) { cur.limit -= 4 * (h - cur.hits); cur.hits = h; toast('🚑 Careful! That cost them 4 seconds.', 1800); hud.key = ''; }
        if (arrived(6) && slow) { const late = cur.t > cur.limit, left = Math.max(0, cur.limit - cur.t), s = W(); if (!late) s.saved = (s.saved || 0) + 1; chat('Nurse', late ? 'You cut that fine. We will take it from here.' : 'Good time. They will be all right.'); pay(late ? J.pay * 0.5 : J.pay + 12 + left * 0.8, late ? 'Handed over, late' : 'Saved in time!'); stop(); } }
    } else if (cur.id === 'ramen') {
      if (cur.stage === 'pick' && arrived(2.2)) { sfx('pickup'); toast('🍜 Two bowls, piping hot. Go!'); const b = spot(16, 36, cur.at); cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Deliver ramen'; cur.where = address(b.x, b.y); cur.limit = Math.round(Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * (inCar() ? 0.5 : 1.05) + 14); cur.t = 0; mark(b.x, b.y, 'Ramen drop'); hud.key = ''; }
      else if (cur.stage === 'drop' && arrived(1.8)) { const late = cur.t > cur.limit; pay(late ? J.pay * 0.5 : J.pay + 10, late ? 'Delivered, but cold' : 'Delivered hot!'); stop(); }
    } else if (cur.id === 'air') {
      if (cur.stage === 'pick' && arrived(3)) { if (api.flying()) { if (!cur.told) { cur.told = 1; toast('🛩️ Set down on the pad to pick up your passenger.', 3000); } }
        else if (api.heliUp()) { const f = cur.fare; f.gone = true; extras = extras.filter(e => e !== f); const b = cur.dest; cur.from = cur.at; cur.at = { x: b.x, y: b.y }; cur.stage = 'drop'; cur.label = 'Fly your passenger'; cur.where = b.name + ' helipad'; cur.told = 0;
          cur.par = Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * 0.17 + 22; cur.t = 0; cur.line = FARE_LINES[(Math.random() * FARE_LINES.length) | 0]; chat('Passenger', `${b.name}, please. I have never flown before!`); mark(b.x, b.y, 'Helipad drop-off'); hud.key = ''; } }
      else if (cur.stage === 'drop' && arrived(5)) { if (api.flying()) { if (!cur.told) { cur.told = 1; toast('🛩️ Over the pad. Tap Land to set down.', 3000); } }
        else { const d = Math.hypot(cur.at.x - cur.from.x, cur.at.y - cur.from.y), quick = cur.t < cur.par; cur.lastPad = cur.dest; cur.told = 0; chat('Passenger', quick ? 'That was incredible. Keep the change!' : 'Solid ground. Thank you.'); pay(J.pay + d * 0.42 + (quick ? 20 : 0), quick ? 'Passenger delivered, quick bonus' : 'Passenger delivered'); stop(); } }
    } else if (cur.id === 'haul') {
      if (cur.stage === 'pick' && arrived(2.4)) { sfx('pickup'); toast(`🚚 Crate loaded. Take it to ${cur.destName}.`, 3200); const b = cur.dest; cur.from = cur.at; cur.at = b; cur.stage = 'drop'; cur.label = 'Deliver crate'; cur.where = cur.destName; cur.par = Math.hypot(b.x - cur.from.x, b.y - cur.from.y) * (inCar() ? 0.32 : 0.8) + 25; cur.t = 0; mark(b.x, b.y, 'Drop-off'); hud.key = ''; }
      else if (cur.stage === 'drop' && arrived(2.6)) { const d = Math.hypot(cur.at.x - cur.from.x, cur.at.y - cur.from.y), quick = cur.t < cur.par; pay(J.pay + d * 0.3 + (quick ? 15 : 0), quick ? 'Crate delivered, quick bonus' : 'Crate delivered'); stop(); }
    } else {
      const here=arrived(2.4) && (!inCar() || carSpeed()<8);
      cur.inspected=here ? cur.inspected+dt : 0;
      cur.label=here ? cur.task+' · '+Math.ceil(Math.max(0,2-cur.inspected))+'s' : cur.task;
      if(cur.inspected>=2){
        pay(J.pay,['Lamp online','Drain cleared','Crossing synced'][cur.n]);
        stop();
      }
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
    if (!cur && hk && hk.stage === 'ride') return { ic: '🧳', col: '#7fd6ff', text: 'Drive the hitchhiker', where: hk.where, step: '', time: null, late: false };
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
      ${(() => { const B = api.bounties ? api.bounties() : []; if (!B.length) return ''; return `<div class="wjob" style="--c:#ff5a8a"><div class="wj-top"><i>🎯</i><div><b>Most wanted</b><small>${B.filter(q => q.done).length}/3 brought in today · ${(P.stats.bounty && P.stats.bounty.n) || 0} all time</small></div></div>
        ${B.map(q => `<div class="wb-row${q.done ? ' done' : ''}"><div><b>${esc(q.name)}</b><small>${esc(q.tag)} · ${esc(q.crime)} · last seen in ${esc(q.where)}</small></div>${q.done ? '<em>Collected</em>' : `<button data-wb="${q.i}">${cash(q.pay)}+</button>`}</div>`).join('')}
        <div class="wj-foot"><span>Walk up on foot. They do not come quietly.</span></div></div>`; })()}
      ${(() => { const C = roadside().filter(q => q.kind === 'cam'); if (!C.length) return ''; const t = TR(); return `<div class="wjob" style="--c:#7fd6ff"><div class="wj-top"><i>📷</i><div><b>Speed traps</b><small>${t.hit.length}/${C.length} paid today · ${s.hikes || 0} lifts given</small></div></div>
        <p>${C.map(q => `${esc(q.name)} road <b>${t.best[q.n] ? t.best[q.n] + ' km/h' : 'no pass yet'}</b>`).join(' · ')}. A camera stands halfway down each country road: pass it flat out. Hitchhikers wave from the verge out there too.</p>
        <div class="wj-foot"><span>First pass a day pays · records pay extra</span><button data-wtrap>Nearest</button></div></div>`; })()}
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
    const wb = t.closest('[data-wb]'); if (wb) { const q = (api.bounties ? api.bounties() : [])[+wb.dataset.wb]; if (q) { setMark({ x: q.x / T, y: q.y / T, bounty: q.i, label: 'Wanted · ' + q.name }); sfx('quest'); toast(`Route set: ${q.name}, last seen in ${q.where}`); } return 'close'; }
    if (t.closest('[data-wtrap]')) { const C = roadside().filter(q => q.kind === 'cam').sort((a, b) => Math.hypot(a.rx - P.x / T, a.ry - P.y / T) - Math.hypot(b.rx - P.x / T, b.ry - P.y / T))[0]; if (C) { setMark({ x: C.rx, y: C.ry, label: C.name + ' speed trap' }); sfx('quest'); toast(`Route set: ${C.name} speed trap`); } return 'close'; }
    if (t.closest('[data-whot]')) { const h = hot(); if (h.at) { setMark({ x: h.at.x, y: h.at.y, hot: 1, label: h.where + ' scrapyard' }); sfx('quest'); toast(`Route set: ${h.where} scrapyard`); } return 'close'; }
    if (t.closest('[data-wroute]')) { if (cur) mark(cur.at.x, cur.at.y, cur.label); return 'close'; }
    if (t.closest('[data-gclear]')) { setMark(null); sfx('ui'); return 'render'; }
    const g = t.closest('[data-gto]'); if (g) { const p = places[+g.dataset.gto]; if (p) { setMark({ x: p.x, y: p.y, label: p.name }); sfx('quest'); toast(`Route set: ${p.name}`); } return 'close'; }
    return null;
  }
  return { tick, status, start, quit, viewWork, viewGps, click, address, street, hot, roadside, padNear: () => roadside().find(q => q.kind === 'pad' && Math.hypot(P.x / T - q.x, P.y / T - q.y) < 2.6) || null, pads: () => roadside().filter(q => q.kind === 'pad'), get hike() { return hk; }, roadEvent: k => { forceEv = k; hkT = 0; }, traps: () => TR(), get extras() { return extras; }, get cur() { return cur; }, JOBS };
}
