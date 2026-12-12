// The Island Guide: a checklist of things to do around Aozora and the towns. Every entry shows where you are with it and
// sets a route to the nearest place to do it. Ticking one off pays out; half way and all of them pay a lot more.
export function initGuide(api) {
  const { P, T, sfx, toast, banner, cash, save, esc, setMark, towns, roadside, zones, stations, bizCount, wrecks, fest, ramps, wheel, tee, balloon, stars } = api, PAY = 60;
  const S = () => (P.stats.guide ||= { done: {}, towns: {}, half: 0, full: 0 });
  const st = k => P.stats[k] || {}, work = () => P.stats.work || {}, cnt = o => Object.keys(o || {}).length;
  const nearest = L => { const px = P.x / T, py = P.y / T; let b = null, bd = 1e9; for (const q of L) { const d = Math.hypot(q.x - px, q.y - py); if (d < bd) { bd = d; b = q; } } return b; };
  const side = k => roadside().filter(q => q.kind === k);
  const LIST = [
    ['towns', '📍', 'See the island', 'Visit all four towns', () => [cnt(S().towns), Math.max(1, towns().length)], () => nearest(towns().filter(H => !S().towns[H.name]).map(H => ({ x: H.i, y: H.j, label: H.name })))],
    ['mono', '🚝', 'All aboard', 'Ride the monorail', () => [P.stats.mono || 0, 1], () => nearest(stations().map(q => ({ x: q.x, y: q.y, label: 'Monorail · ' + q.name })))],
    ['heli', '🛩️', 'Up and away', 'Take a helicopter up from a helipad', () => [P.stats.heli || 0, 1], () => nearest(side('pad').map(q => ({ x: q.x, y: q.y, label: 'Helipad · ' + q.name })))],
    ['dive', '🎯', 'Leap of faith', 'Skydive and land inside a drop zone', () => [st('dive').best != null && st('dive').best < 5.2 ? 1 : 0, 1], () => nearest(side('dz').map(q => ({ x: q.x, y: q.y, label: 'Drop zone · ' + q.name })))],
    ['bull', '🎯', 'Dead centre', 'Land a skydive on the bullseye', () => [st('dive').bull || 0, 1], () => nearest(side('dz').map(q => ({ x: q.x, y: q.y, label: 'Drop zone · ' + q.name })))],
    ['air', '🛩️', 'Captain', 'Finish an air taxi shift (Work app)', () => [(work().done || {}).air || 0, 1], null],
    ['hoops', '🏀', 'Shooting practice', 'Score 5 or more in a round of hoops', () => [Math.min(5, st('hoops').best || 0), 5], () => nearest(side('hoop').map(q => ({ x: q.x, y: q.y + 3, label: q.name })))],
    ['pit', '⛽', 'Pit stop', 'Fill up and fix your car at a Kaze Fuel station', () => [work().pits || 0, 1], () => nearest(side('gas').map(q => ({ x: q.px, y: q.py, label: 'Kaze Fuel' })))],
    ['trap', '📷', 'Smile for the camera', 'Set a speed at every speed trap', () => [cnt((work().trap || {}).best), Math.max(1, side('cam').length)], () => nearest(side('cam').filter(q => !((work().trap || {}).best || {})[q.n]).map(q => ({ x: q.rx, y: q.ry, label: 'Speed trap' })))],
    ['style', '🏁', 'Show-off', 'Bank a 1,000 point style run in a car', () => [Math.min(1000, st('style').best || 0), 1000], null],
    ['bounty', '🎯', 'Bounty hunter', 'Bring in 5 wanted crews (Work app)', () => [Math.min(5, st('bounty').n || 0), 5], null],
    ['food', '🍜', 'Local flavour', 'Try the special at every town food truck', () => [cnt(P.stats.specials), 4], () => nearest(towns().map(H => ({ x: H.i - 6.5, y: H.j + 4.4, label: H.name + ' food truck' })))],
    ['wreck', '🤿', 'Treasure diver', 'Bring up 6 sunken treasures from the buoys off the coast', () => [Math.min(6, st('wreck').n || 0), 6], () => nearest(wrecks().filter(w => !w.done).map(w => ({ x: w.x, y: w.y, label: 'Sunken treasure' })))],
    ['fest', '🎆', 'Festival night', 'Draw a fortune at a town\u2019s lantern festival (nights only)', () => [st('lanf').fn || 0, 1], () => { const f = fest(); return f ? { x: f.x, y: f.y, label: 'Lantern festival · ' + f.name } : null; }],
    ['wheel', '🎡', 'Top of the world', 'Ride the Sky Wheel in the meadow outside the city', () => [Math.min(1, st('wheel').n || 0), 1], () => { const w = wheel(); return w ? { x: w.x, y: w.y + 1.6, label: 'Sky Wheel' } : null; }],
    ['stars', '☄️', 'Wish upon a star', 'Collect 3 fallen stars (they come down at night, outside the city)', () => [Math.min(3, st('star').n || 0), 3], () => nearest(stars().map(f => ({ x: f.x, y: f.y, label: 'Fallen star' })))],
    ['balloon', '🎈', 'Up, up and away', 'Take the balloon tour from the meadow by the Sky Wheel', () => [Math.min(1, st('balloon').n || 0), 1], () => { const b = balloon(); return b ? { x: b.pad.x, y: b.pad.y, label: 'Balloon tour' } : null; }],
    ['golf', '⛳', 'Long drive', 'Hit a ball 200 m at the driving range by the Sky Wheel', () => [Math.min(200, st('golf').long || 0), 200], () => { const t = tee(); return t ? { x: t.x, y: t.y + 0.8, label: 'Driving range' } : null; }],
    ['ramp', '💀', 'Rampage', 'Earn a medal at each of the three rampage totems in the city', () => [ramps().filter(r => r.medal).length, 3], () => nearest(ramps().filter(r => !r.medal).map(r => ({ x: r.x, y: r.y, label: 'Rampage · ' + r.name })))],
    ['medic', '🚑', 'First responder', 'Get 5 casualties to hospital in time (Jobs app, Paramedic)', () => [Math.min(5, work().saved || 0), 5], null],
    ['biz', '💼', 'Open for business', 'Buy a business (Empire app)', () => [Math.min(1, bizCount()), 1], null],
    ['biz5', '💼', 'Tycoon', 'Own five businesses', () => [Math.min(5, bizCount()), 5], null],
    ['supply', '📦', 'Stock boy', 'Finish a supply run for one of your businesses (Empire app)', () => [Math.min(1, st('emp').runs || 0), 1], null],
    ['zone', '🚩', 'New management', 'Take a town from the crew that holds it', () => [Math.min(1, zones().filter(z => z.mine).length), 1], () => nearest(zones().filter(z => !z.mine).map(z => ({ x: z.x / T, y: z.y / T, label: 'Territory · ' + z.name })))],
    ['zoneAll', '🚩', 'Ruler of the island', 'Hold all four towns', () => [zones().filter(z => z.mine).length, Math.max(1, zones().length)], () => nearest(zones().filter(z => !z.mine).map(z => ({ x: z.x / T, y: z.y / T, label: 'Territory · ' + z.name })))],
  ];
  let acc = 0;
  function tick(dt) { acc += dt; if (acc < 1.5) return; acc = 0; const Hs = towns(); if (!Hs.length) return; const s = S(), px = P.x / T, py = P.y / T;
    for (const H of Hs) if (!s.towns[H.name] && Math.hypot(px - H.i, py - H.j) < 14) { s.towns[H.name] = 1; save(); }
    let n = 0; for (const [id, ic, name, , prog] of LIST) { const [a, b] = prog(); if (s.done[id]) { n++; continue; } if (a >= b) { s.done[id] = 1; n++; P.inv.coin = (P.inv.coin || 0) + PAY; sfx('quest'); toast(`${ic} Island Guide: ${name} ticked off, +${cash(PAY)}`, 3600); save(); break; } }
    if (!s.half && n >= LIST.length / 2) { s.half = 1; P.inv.coin += 600; banner('ISLAND GUIDE', 'HALF WAY', `+${cash(600)} · ${n} of ${LIST.length} ticked off`, 'level', 3600); save(); }
    else if (!s.full && n >= LIST.length) { s.full = 1; P.inv.coin += 2500; banner('ISLAND GUIDE', 'ALL DONE', `+${cash(2500)} · you have seen everything the island has`, 'level', 5000); save(); } }
  function view() { const s = S(); if (!towns().length) return '<div class="work"><div class="wjob" style="--c:#5fe0c8"><p>The guide covers the island. Head back there to use it.</p></div></div>';
    const rows = LIST.map(([id, ic, name, desc, prog, route], i) => { const [a, b] = prog(), done = !!s.done[id] || a >= b; return { i, ic, name, desc, a: Math.min(a, b), b, done, route: !!route }; }), n = rows.filter(r => r.done).length, pc = Math.round(n / rows.length * 100);
    const row = r => `<div class="gd-row${r.done ? ' done' : ''}"><i>${r.ic}</i><div><b>${esc(r.name)}</b><small>${esc(r.desc)}${r.b > 1 ? ` · ${r.a.toLocaleString()}/${r.b.toLocaleString()}` : ''}</small><u><s style="width:${r.done ? 100 : r.a / r.b * 100}%"></s></u></div>${r.done ? '<em>Done</em>' : r.route ? `<button data-groute="${r.i}">Route</button>` : '<em class="todo">To do</em>'}</div>`;
    return `<div class="work"><div class="gd-head" style="--p:${pc}"><div class="gd-ring"><b>${pc}%</b></div><div><b>${n} of ${rows.length} ticked off</b><small>Each one pays ${cash(PAY)}. Half way pays ${cash(600)}, the full list ${cash(2500)}.</small></div></div>
      <div class="gd-list">${rows.filter(r => !r.done).map(row).join('')}${rows.filter(r => r.done).map(row).join('')}</div>${records()}</div>`; }
  // personal bests across the island's activities
  function records() { const rp = st('ramp'), md = ['–', 'Bronze', 'Silver', 'Platinum'], best = Object.values(rp.best || {}), top = Math.max(0, ...Object.values(rp.medal || {}));
    const R = [['🏀', 'Hoops', st('hoops').best ? `${st('hoops').best} of 10` : '', `${st('hoops').n || 0} games`], ['⛳', 'Driving range', st('golf').best ? `${st('golf').best.toLocaleString()} m` : '', st('golf').long ? `longest ${st('golf').long} m` : 'no buckets yet'],
      ['💀', 'Rampage', best.length ? `${Math.max(...best)} broken` : '', top ? md[top] + ' medal' : 'no medal yet'], ['🏎️', 'Style combo', st('style').best ? Math.round(st('style').best).toLocaleString() : '', `${cash(Math.round(st('style').total || 0))} banked`],
      ['🪂', 'Skydive', st('dive').best ? cash(Math.round(st('dive').best)) : '', `${st('dive').bull || 0} bullseyes`], ['🤿', 'Treasure dives', st('wreck').n ? String(st('wreck').n) : '', 'brought up'],
      ['🚑', 'Casualties saved', work().saved ? String(work().saved) : '', 'in time'], ['📦', 'Supply runs', st('emp').runs ? String(st('emp').runs) : '', 'delivered'],
      ['🎡', 'Sky Wheel', st('wheel').n ? String(st('wheel').n) : '', 'rides'], ['🎈', 'Balloon tours', st('balloon').n ? String(st('balloon').n) : '', 'flights'], ['☄️', 'Fallen stars', st('star').n ? String(st('star').n) : '', `${st('star').bright || 0} bright`], ['🎋', 'Fortunes', st('lanf').n ? String(st('lanf').n) : '', `${st('lanf').fn || 0} at festivals`]];
    return `<div class="gd-rec"><b>Records</b>${R.map(([ic, name, v, sub]) => `<div class="gd-recrow${v ? '' : ' none'}"><i>${ic}</i><span>${name}<small>${esc(sub)}</small></span><em>${v || '–'}</em></div>`).join('')}</div>`; }
  function click(e) { const b = e.target.closest('[data-groute]'); if (!b) return; const it = LIST[+b.dataset.groute], q = it && it[5] && it[5](); if (!q) { toast('Nothing left to route to for that one.'); return; } setMark({ x: q.x, y: q.y, label: q.label }); sfx('quest'); toast(`Route set: ${q.label}`); return 'close'; }
  return { tick, view, click, get n() { return LIST.length; }, get state() { return S(); } };
}
