import { N } from './world.js';
// The Sakura Line underground: every Metro entrance now leads down the stairs into a real station. A concourse with ticket
// gates (tap in for the fare, or vault them if you are broke and do not mind the police), vending machines and a busker
// playing for tips; past the gates, a long platform with a pink tactile strip at the edge, pillars, benches and a hanging
// departures board. Trains run all day: a three-car Sakura Line set rolls in from the tunnel, slows to a stop, opens its
// doors, and the commuters waiting on the platform get on while others step off and head for the stairs. Step aboard and
// pick a stop: the carriage ride plays, and you step off on that station's platform, then walk up the stairs to the street.
// Like the Aozora Mart, the station is one room moored in a far sea corner of the island; its signs change to whichever
// station you are in.
export const SW = 24, SH = 11, STOP_X = 12, CAR = 6.6, FARE_SUB = 4;
// solid things, in tiles from the room's north-west corner: [x0, y0, x1, y1, tag]
export const SRECTS = [
  [3.7, 4.1, 4.3, 4.7, 'pillar'], [8.7, 4.1, 9.3, 4.7, 'pillar'], [14.7, 4.1, 15.3, 4.7, 'pillar'], [19.7, 4.1, 20.3, 4.7, 'pillar'],
  [5.6, 5.55, 7.4, 5.95, 'bench'], [16.6, 5.55, 18.4, 5.95, 'bench'],
  [1.0, 10.15, 2.0, 11, 'vend'], [2.2, 10.15, 3.2, 11, 'vend'], [6.4, 10.25, 7.4, 11, 'ticket'], [20.6, 9.4, 21.6, 10.1, 'busker'], [22.4, 10.2, 23.6, 11, 'map'],
];
export const GATES = [9.6, 11.2, 12.8, 14.4], GATE_Y = 6.9; // the four gate lanes (x centres) and the gate line
export const DOORS = [-CAR - 1.6, -CAR + 1.6, -1.6, 1.6, CAR - 1.6, CAR + 1.6]; // door offsets from the train's centre
const NAMES = ['Aiko', 'Ren', 'Sora', 'Mei', 'Haru', 'Yuki', 'Kaito', 'Nao', 'Rin', 'Taro', 'Emi', 'Jun', 'Koji', 'Saki', 'Daichi', 'Hina'];
const LOOK = () => { const p = a => a[(Math.random() * a.length) | 0]; return { style: p(['short', 'long', 'bob', 'pony', 'spiky', 'twin']), hair: p(['ink', 'chestnut', 'silver', 'rose', 'moss', 'azure']), coat: p(['night', 'violet', 'forest', 'crimson', 'snow']), eye: p(['#3b7be0', '#3fae6a', '#c99bff', '#e0602a']) }; };
const DRINKS = [['Ramune', '🫧', 22], ['Peach Tea', '🍑', 18], ['Ion Water', '💧', 14], ['Royal Milk Tea', '🥛', 16], ['Melon Soda', '🍈', 18]];
const TUNES = ['a lo-fi cover of the Neon Beat theme', 'a slow ballad about the Gates', 'an upbeat city-pop song', 'a guitar version of the Sakura Line chime'];
export function initSubway(api) {
  const { P, T, sfx, toast, float, burst, save, stations, ride, recentre, onOpen, crime, heal, gainXP, stars, onBoard, onFare, onTip } = api;
  const OX = (N - 32) * T, OY = (N - 32) * T; // the room's north-west corner, in world px
  let inside = false, st = null, out = null, paid = false, el = null, tipT = 0, buskSay = '', buskT = 0, flapT = 0, noteT = 0, jumped = false;
  const tr = { ph: 'away', t: 0, w: 6, x: 60, dk: 0, dest: '' };
  let folk = [], spawnT = 0;
  const L = (x, y) => [(x - OX) / T, (y - OY) / T], px = (lx, ly) => ({ x: OX + lx * T, y: OY + ly * T });
  const side = () => (P.y - OY) / T < GATE_Y; // on the paid side of the gates
  function blocked(x, y, r) {
    const [lx, ly] = L(x, y), rr = r / T;
    if (lx < -3 || ly < -3 || lx > SW + 3 || ly > SH + 3) return null;
    if (lx < rr + 0.15 || lx > SW - rr - 0.15 || ly > SH - rr - 0.05 && Math.abs(lx - 12) > 1.4) return true;
    if (ly < 2.3 + rr) return true; // the edge of the platform: the track bed is a metre down
    if (ly > SH + 0.6) return true;
    for (const [x0, y0, x1, y1] of SRECTS) if (lx > x0 - rr && lx < x1 + rr && ly > y0 - rr && ly < y1 + rr) return true;
    if (ly > GATE_Y - 0.18 - rr && ly < GATE_Y + 0.18 + rr) { // the gate line: open lanes only for a paid fare, or on the way out
      const lane = GATES.find(g => Math.abs(lx - g) < 0.36 - rr * 0.4); if (!lane) return true; return !(paid || side() || flapT > 0); }
    return false;
  }
  // the timetable: away in the tunnel, rolling in, stopped with the doors open, rolling out
  const nextIn = () => tr.ph === 'away' ? Math.ceil(tr.w - tr.t + 4.5) : tr.ph === 'in' ? Math.ceil(4.5 - tr.t) : 0;
  function trainTick(dt) {
    tr.t += dt;
    if (tr.ph === 'away') { tr.x = 60; if (tr.t >= tr.w) { tr.ph = 'in'; tr.t = 0; tr.dest = pickDest(); if (inside) sfx('train'); } }
    else if (tr.ph === 'in') { const k = Math.min(1, tr.t / 4.5); tr.x = STOP_X + 44 * (1 - k) * (1 - k); if (k >= 1) { tr.ph = 'stop'; tr.t = 0; } }
    else if (tr.ph === 'stop') { const open = tr.t > 0.8 && tr.t < 9.2; tr.dk += ((open ? 1 : 0) - tr.dk) * Math.min(1, dt * 5); if (tr.t > 0.8 && tr.t - dt <= 0.8 && inside) sfx('hiss'); if (tr.t > 9.2 && tr.t - dt <= 9.2 && inside) sfx('beep'); if (tr.t >= 10.4) { tr.ph = 'out'; tr.t = 0; tr.dk = 0; } }
    else if (tr.ph === 'out') { const k = Math.min(1, tr.t / 4.5); tr.x = STOP_X - 46 * k * k; if (k >= 1) { tr.ph = 'away'; tr.t = 0; tr.w = 9 + Math.random() * 8; } }
  }
  function pickDest() { const L = stations().filter(s => !st || s.id !== st.id); return L.length ? L[(Math.random() * L.length) | 0].name : 'Aozora Central'; }
  /* ---------- commuters ---------- */
  function mk(lx, ly, mode) { const c = { name: NAMES[(Math.random() * NAMES.length) | 0], look: LOOK(), mode, sp: 1.3 + Math.random() * 0.5, ...px(lx, ly), wait: 0, phone: Math.random() < 0.5 }; folk.push(c); return c; }
  function fill() {
    folk = []; const n = 5 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++) { const c = mk(1.5 + Math.random() * 21, 2.9 + Math.random() * 2.4, 'wait'); const [lx, ly] = L(c.x, c.y); if (SRECTS.some(([x0, y0, x1, y1]) => lx > x0 - 0.4 && lx < x1 + 0.4 && ly > y0 - 0.4 && ly < y1 + 0.4)) c.x += T; }
  }
  const go = (c, lx, ly) => { c.tx = OX + lx * T; c.ty = OY + ly * T; };
  function folkTick(dt) {
    const open = tr.ph === 'stop' && tr.dk > 0.6;
    if (open && !tr.swap) { tr.swap = 1; // the doors open: some step off, everyone waiting gets on
      for (const c of folk) if (c.mode === 'wait') { const [lx] = L(c.x, c.y); const d = DOORS.map(o => tr.x + o).sort((a, b) => Math.abs(a - lx) - Math.abs(b - lx))[0]; c.mode = 'board'; c.delay = Math.random() * 1.6; go(c, d, 2.35); }
      const k = 2 + ((Math.random() * 3) | 0); for (let i = 0; i < k; i++) { const d = tr.x + DOORS[(Math.random() * DOORS.length) | 0]; const c = mk(d, 2.4, 'exit'); c.delay = 0.3 + i * 0.5; c.leg = 0; go(c, GATES[(Math.random() * 4) | 0], 5.6); } }
    if (tr.ph !== 'stop') tr.swap = 0;
    // new people come down the stairs while the platform is empty-ish
    if ((spawnT -= dt) <= 0) { spawnT = 3 + Math.random() * 4; if (folk.filter(c => c.mode === 'wait' || c.mode === 'arrive').length < 6 && tr.ph !== 'stop') { const c = mk(11 + Math.random() * 2, 10.6, 'arrive'); c.leg = 0; go(c, GATES[(Math.random() * 4) | 0], 7.6); } }
    for (const c of folk) {
      if (c.delay > 0) { c.delay -= dt; continue; }
      if (c.mode === 'wait') { c.wait += dt; continue; }
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), s = c.sp * T * dt;
      if (d > s) { c.x += dx / d * s; c.y += dy / d * s; continue; } c.x = c.tx; c.y = c.ty;
      if (c.mode === 'board') c.mode = 'gone';
      else if (c.mode === 'exit') { if (c.leg === 0) { c.leg = 1; const [lx] = L(c.x, c.y); go(c, lx, 8.6); } else if (c.leg === 1) { c.leg = 2; go(c, 11 + Math.random() * 2, 11.2); } else c.mode = 'gone'; }
      else if (c.mode === 'arrive') { if (c.leg === 0) { c.leg = 1; const [lx] = L(c.x, c.y); go(c, lx, 5.8); } else if (c.leg === 1) { c.leg = 2; let x = 1.5 + Math.random() * 21; if (SRECTS.some(([x0, , x1]) => x > x0 - 0.5 && x < x1 + 0.5)) x += 1; go(c, x, 2.8 + Math.random() * 2.4); } else { c.mode = 'wait'; c.wait = 0; } }
    }
    folk = folk.filter(c => c.mode !== 'gone');
  }
  /* ---------- in and out ---------- */
  function enter(s) {
    if (!s) return; st = s; out = { x: (s.x + (s.ky ? 1.8 : 0)) * T - s.kx * 6, y: (s.y + (s.kx ? 1.8 : 0)) * T - s.ky * 6 };
    inside = true; paid = false; jumped = false; flapT = 0; const p = px(12, 9.9); P.x = p.x; P.y = p.y; P.angle = -Math.PI / 2; P.face = 'up'; P.riding = false; P.pk = null; P.jz = 0; P.swim = false; P.sit = null; P.target = null; P.trail = [];
    fill(); if (!tr.dest || tr.ph === 'away') tr.dest = pickDest(); if (tr.ph === 'away') tr.w = Math.min(tr.w, tr.t + 8); sfx('door'); recentre && recentre(); P.stats.subVisits = (P.stats.subVisits || 0) + 1;
    toast(`🚇 ${s.name} station. Tap in at the gates, then wait on the platform.`, 2400);
  }
  function leave() {
    if (!inside) return; close(); inside = false; P.x = out.x; P.y = out.y; P.angle = Math.PI / 2; P.face = 'down'; P.swim = false; folk = []; sfx('door'); recentre && recentre();
    if (jumped) { jumped = false; crime(0.6, 'Fare evasion! The station guard reported you.'); onFare && onFare(); } save();
  }
  /* ---------- what you can do where you stand ---------- */
  const rectD = (lx, ly, [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - lx, 0, lx - x1), Math.max(y0 - ly, 0, ly - y1));
  function action() {
    if (!inside) return null; const [lx, ly] = L(P.x, P.y), wallet = P.inv.coin || 0;
    if (ly > 9.9 && Math.abs(lx - 12) < 1.6) return { k: 'Upstairs', sub: `Up to ${st ? st.name : 'the street'}` };
    if (ly < 3.7) { if (tr.ph === 'stop' && tr.dk > 0.5) return { k: 'Board train', sub: `To ${tr.dest} · pick your stop` }; return { k: 'Wait', sub: tr.ph === 'out' ? 'The train is leaving' : `Next train in ${Math.max(1, nextIn())}s` }; }
    if (!side() && ly < 8.4 && lx > 8.6 && lx < 15.4) { if (paid) return { k: 'Gates', sub: 'Open: walk through' }; return wallet >= FARE_SUB ? { k: 'Tap in', sub: `Sakura Line fare · $${FARE_SUB}` } : { k: 'Vault gate', sub: `Fare is $${FARE_SUB} · fare evasion` }; }
    for (const R of SRECTS) { if (rectD(lx, ly, R) > 0.85) continue;
      if (R[4] === 'vend') return { k: 'Vending', sub: 'A cold drink · $2' };
      if (R[4] === 'busker') return { k: 'Tip $1', sub: 'Busker · ♪ ' + TUNES[(P.stats.subVisits || 0) % TUNES.length] };
      if (R[4] === 'ticket') return { k: 'Line map', sub: 'Sakura Line · 5 stations' };
      if (R[4] === 'map') return { k: 'Line map', sub: 'Sakura Line · 5 stations' };
      if (R[4] === 'bench') return { k: 'Wait', sub: `Next train in ${Math.max(1, nextIn())}s` }; }
    return null;
  }
  function use(a) {
    if (!inside || !a) return false; const k = a.k;
    if (k === 'Upstairs') { leave(); return true; }
    if (k === 'Tap in') { if ((P.inv.coin || 0) < FARE_SUB) { sfx('deny'); return true; } P.inv.coin -= FARE_SUB; paid = true; flapT = 4; sfx('beep'); float(P.x, P.y - 26, `−$${FARE_SUB}`, '#ff9ab8'); P.stats.metro = (P.stats.metro || 0) + 1; save(); return true; }
    if (k === 'Gates') return true;
    if (k === 'Vault gate') { const [lx] = L(P.x, P.y), g = GATES.reduce((a, b) => Math.abs(b - lx) < Math.abs(a - lx) ? b : a); const p = px(g, GATE_Y - 0.7); P.x = p.x; P.y = p.y; P.jz = 10; P.trail = []; jumped = true; sfx('jump'); toast('You vaulted the gate. A station guard is on the radio…', 2000); P.stats.fareDodge = (P.stats.fareDodge || 0) + 1; return true; }
    if (k === 'Wait') { if (tr.ph === 'away') { tr.t = Math.max(tr.t, tr.w - 1); toast('You check the board. The train is coming.', 1400); } sfx('ui'); return true; }
    if (k === 'Board train') { openSheet(); return true; }
    if (k === 'Vending') { if ((P.inv.coin || 0) < 2) { sfx('deny'); toast('A drink is $2.'); return true; } const d = DRINKS[(Math.random() * DRINKS.length) | 0]; P.inv.coin -= 2; heal(d[2]); sfx('pick'); float(P.x, P.y - 26, `${d[1]} ${d[0]} +${d[2]}`, '#8fd3ff'); return true; }
    if (k === 'Tip $1') { if ((P.inv.coin || 0) < 1) { sfx('deny'); return true; } if (tipT > 0) { toast('The busker nods. They are mid-song.'); return true; } P.inv.coin -= 1; tipT = 8; buskSay = ['Thank you! This one is for you.', 'Arigatou! Safe travels.', 'You have good taste.', 'A request? I only know three songs.'][(Math.random() * 4) | 0]; buskT = 3; const b = px(21.1, 9.75); float(b.x, b.y - 30, `💬 ${buskSay}`, '#ffd6f2'); gainXP(3); sfx('bell'); P.stats.busk = (P.stats.busk || 0) + 1; if (onTip && Math.random() < 0.5) setTimeout(() => onTip(TUNES[(P.stats.subVisits || 0) % TUNES.length]), 4000); return true; }
    if (k === 'Line map') { const L = stations(); toast(`🚇 Sakura Line: ${L.map(s => (st && s.id === st.id ? '● ' : '') + s.name).join(' · ')}. $${FARE_SUB} a ride.`, 3200); sfx('ui'); return true; }
    return false;
  }
  /* ---------- the stop picker, on board ---------- */
  function sheetEl() {
    if (el) return el; el = document.createElement('div'); el.id = 'subSheet'; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (b) { goTo(b.dataset.sub); return; } if (e.target.closest('[data-x]') || e.target === el) close(); });
    return el;
  }
  function openSheet() {
    onOpen && onOpen(); const L = stations(), i0 = L.findIndex(s => st && s.id === st.id);
    sheetEl().innerHTML = `<div class="eatsCard metroCard"><div class="eatsTop"><b><span class="mBadge">M</span> On board · ${st ? st.name : ''}</b><small>Sakura Line · fare paid at the gate · ride to any stop</small><button data-x>✕</button></div>
      <div class="mLine">${L.map((q, i) => { const here = st && q.id === st.id; return `<button data-sub="${q.id}" class="mStop${here ? ' here' : ''}"${here ? ' disabled' : ''}><i></i><b>${q.name}</b><small>${here ? 'You are here' : `${Math.abs(i - i0)} stop${Math.abs(i - i0) > 1 ? 's' : ''} · ${Math.round(Math.hypot(q.x - st.x, q.y - st.y) * 1.5)} m`}</small></button>`; }).join('')}</div></div>`;
    el.classList.add('open'); sfx('ui');
  }
  function close() { if (el) el.classList.remove('open'); }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function goTo(id) {
    const to = stations().find(q => q.id === id); if (!to || !st || to.id === st.id) return; close(); paid = false; onBoard && onBoard(to);
    // the ride plays over the screen; underneath, the station becomes the next one and you step off on its platform
    ride(st, to, () => { st = to; out = { x: (to.x + (to.ky ? 1.8 : 0)) * T - to.kx * 6, y: (to.y + (to.kx ? 1.8 : 0)) * T - to.ky * 6 };
      const d = STOP_X + DOORS[2 + ((Math.random() * 2) | 0)], p = px(d, 2.75); P.x = p.x; P.y = p.y; P.angle = Math.PI / 2; P.face = 'down'; P.trail = [];
      tr.ph = 'stop'; tr.t = 1.2; tr.x = STOP_X; tr.dk = 1; tr.swap = 1; tr.dest = pickDest(); fill(); for (let i = 0; i < 3; i++) { const c = mk(STOP_X + DOORS[(Math.random() * 6) | 0], 2.5, 'exit'); c.leg = 0; c.delay = 0.4 + i * 0.4; go(c, GATES[(Math.random() * 4) | 0], 5.6); }
      recentre && recentre(); toast(`🚇 ${to.name}. Exit by the stairs past the gates.`, 2400); save(); });
  }
  function tick(dt) {
    trainTick(dt); if (!inside) return;
    { const [lx, ly] = L(P.x, P.y); if (lx < -12 || ly < -12 || lx > SW + 12 || ly > SH + 12) { inside = false; folk = []; close(); return; } } // warped out some other way
    folkTick(dt);
    if (flapT > 0) flapT -= dt; if (paid && side()) paid = false; // through the gate: the fare is used
    if (tipT > 0) tipT -= dt; if (buskT > 0) buskT -= dt;
    if ((noteT -= dt) <= 0) { noteT = tipT > 0 ? 0.5 : 1.4; const b = px(21.1, 9.75); if (Math.hypot(P.x - b.x, P.y - b.y) < 9 * T) float(b.x + (Math.random() - 0.5) * 14, b.y - 34, ['♪', '♫', '♩'][(Math.random() * 3) | 0], tipT > 0 ? '#ff6ad5' : '#cfe8ff'); }
    const [lx, ly] = L(P.x, P.y); if (ly > SH + 0.2 && Math.abs(lx - 12) < 1.5) leave(); // walked up the stairs
    if (stars() >= 3 && Math.random() < dt * 0.1) toast('The police are waiting up on the street.', 1600);
  }
  function view() {
    if (!inside) return null;
    return { x: OX / T, y: OY / T, name: st ? st.name : '', dest: tr.dest, next: nextIn(), ph: tr.ph, tx: tr.x, dk: tr.dk, paid: paid || flapT > 0, folk, busk: { x: OX / T + 21.1, y: OY / T + 9.75, tip: tipT > 0, say: buskT > 0 ? buskSay : '' } };
  }
  return { enter, leave, tick, use, action, blocked, view, close, isOpen, get inside() { return inside; }, get out() { return out; }, get station() { return st; }, get train() { return tr; } };
}
