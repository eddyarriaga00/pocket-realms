// Aozora Cabs: call a taxi from your phone and ride as a passenger. Pick where to go (your map marker, or a place in
// town), a cab comes down the street to the kerb near you, and you tap Get in. It drives the GPS road route while the
// meter ticks: $4 to get in and about 50 cents a block. Tap ⏩ to skip to the end (the full fare, like the taxi skip in
// GTA), or Get out on the way and pay what the meter says. Short of cash at the end? You can run off without paying, and
// the driver calls the police.
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V11.5l2-5h10l2 5V16"/><path d="M3.5 16h17v2.5h-17z"/><circle cx="7.5" cy="18.5" r="1.6"/><circle cx="16.5" cy="18.5" r="1.6"/><path d="M10 6.5V4.5h4v2"/></svg>';
export const CAB_COL = '#ff6ad5', CAB_BASE = 4, CAB_RATE = 0.5;
export function initTaxi(api) {
  const { P, T, N, world, floor, sfx, toast, float, save, busy, cost, route, crime, onRide, places } = api;
  let cab = null, card = null; // cab: { x, z, yaw, path, s, L, phase: 'come'|'wait'|'ride'|'done', dest, fare, v, t }
  const road = (i, j) => { const W = world(); return (i < 0 || j < 0 || i >= N || j >= N || !W.road) ? 0 : W.road[j * N + i]; };
  function asphaltNear(x, z, r0 = 0, r1 = 6) { let best = null, bd = 1e9; for (let j = Math.floor(z - r1); j <= z + r1; j++) for (let i = Math.floor(x - r1); i <= x + r1; i++) { if (road(i, j) !== 3) continue; const d = Math.hypot(i + 0.5 - x, j + 0.5 - z); if (d < r0 || d > r1) continue; if (d < bd) { bd = d; best = [i + 0.5, j + 0.5]; } } return best; }
  const plen = pts => { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return d; };
  function at(path, s) { let acc = 0; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l >= s || i === path.length - 1) { const u = l ? Math.min(1, (s - acc) / l) : 0; return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } acc += l; } const p = path[path.length - 1]; return { x: p[0], z: p[1], yaw: 0 }; }
  /* ---------- calling one ---------- */
  function call(dest) {
    if (floor() !== 1) { toast('No signal for Aozora Cabs out here.'); sfx('deny'); return false; }
    if (cab && cab.phase !== 'done') { toast('Your cab is already on its way.'); return false; } if (busy()) { sfx('deny'); toast('Not now.'); return false; }
    const px = P.x / T, pz = P.y / T, kerb = asphaltNear(px, pz, 0, 5); if (!kerb) { sfx('deny'); toast('No road near you: walk to a street and call again.'); return false; }
    let start = null; for (let k = 0; k < 24 && !start; k++) { const a = Math.random() * Math.PI * 2, d = 12 + Math.random() * 8; start = asphaltNear(kerb[0] + Math.cos(a) * d, kerb[1] + Math.sin(a) * d, 0, 2.5); }
    if (!start) start = [kerb[0] + 10, kerb[1]];
    const path = route(start, kerb) || [start, kerb]; cab = { phase: 'come', path, s: 0, L: plen(path), x: start[0], z: start[1], yaw: 0, dest, fare: 0, v: 0, t: 0, kerb, ridden: 0 };
    sfx('ui'); toast(`🌸 A cab is on its way to you (${Math.max(1, Math.round(cab.L / 5))}s). ${dest ? 'To: ' + dest.name : ''}`, 2600); render(); return true;
  }
  function nearCab() { if (!cab || cab.phase !== 'wait') return null; return Math.hypot(P.x / T - cab.x, P.y / T - cab.z) < 3.2 ? cab : null; }
  function getIn() {
    if (!cab || cab.phase !== 'wait') return; const d = cab.dest || places()[0]; if (!d) { toast('Set a marker on the map first.'); return; }
    const end = asphaltNear(d.x, d.y, 0, 8) || [d.x, d.y], path = route([cab.x, cab.z], end) || [[cab.x, cab.z], end];
    Object.assign(cab, { phase: 'ride', path, s: 0, L: plen(path), v: 0, dest: d, fare: CAB_BASE, ridden: 0 }); sfx('door'); onRide && onRide(true); P.stats.cabRides = (P.stats.cabRides || 0) + 1; render();
  }
  function pay(n) {
    if ((P.inv.coin || 0) >= n) { P.inv.coin -= n; float(P.x, P.y - 34, `🌸 −$${n}`, CAB_COL); sfx('coin'); return true; }
    const had = P.inv.coin || 0; P.inv.coin = 0; crime(1.2, 'You ran off without paying the cab. The driver called the police!'); toast(`🌸 You had $${had} of the $${n} fare. You ran for it.`, 2400); return false;
  }
  function out(skip) {
    if (!cab || cab.phase !== 'ride') return; if (skip) { cab.s = cab.L; cab.fare = fareFor(cab.L); }
    const p = at(cab.path, cab.s); cab.x = p.x; cab.z = p.z; const n = Math.round(cab.fare); place(p); pay(n); if (skip) float(P.x, P.y - 50, `⏩ ${cab.dest.name}`, CAB_COL, true);
    cab.phase = 'done'; cab.t = 0; onRide && onRide(false); sfx('door'); render(); save();
  }
  // out of the kerb side: the nearest walkable tile that is not asphalt
  function place(p) { let best = [p.x, p.z], bd = 1e9; for (let j = Math.floor(p.z - 3); j <= p.z + 3; j++) for (let i = Math.floor(p.x - 3); i <= p.x + 3; i++) { const r = road(i, j); if (r !== 4 && r !== 2) continue; const d = Math.hypot(i + 0.5 - p.x, j + 0.5 - p.z); if (d < bd) { bd = d; best = [i + 0.5, j + 0.5]; } } P.x = best[0] * T; P.y = best[1] * T; P.angle = Math.atan2(p.z - best[1], p.x - best[0]); }
  const fareFor = d => CAB_BASE + d * CAB_RATE;
  function cancel() { if (cab && cab.phase !== 'ride') { cab.phase = 'done'; cab.t = 0; render(); } }
  /* ---------- the card: meter and buttons ---------- */
  function cardEl() { if (card) return card; card = document.createElement('div'); card.id = 'cabCard'; document.body.appendChild(card); card.addEventListener('click', e => { const b = e.target.closest('[data-cab]'); if (!b) return; const k = b.dataset.cab; if (k === 'skip') out(true); else if (k === 'out') out(false); else if (k === 'x') cancel(); }); return card; }
  function render() {
    const c = cardEl(); if (!cab || cab.phase === 'done') { c.classList.remove('on'); return; }
    if (cab.phase === 'ride') { const left = Math.max(0, cab.L - cab.s); c.innerHTML = `<i class="cabIc">${ICON}</i><div><small>Aozora Cabs · to ${cab.dest.name} · ${Math.round(left * 1.6)} m</small><b class="meter">$${cab.fare.toFixed(2)}</b></div><button data-cab="out">Get out</button><button data-cab="skip">⏩ $${Math.round(fareFor(cab.L))}</button>`; }
    else c.innerHTML = `<i class="cabIc">${ICON}</i><div><small>Aozora Cabs${cab.dest ? ' · to ' + cab.dest.name : ''}</small><b>${cab.phase === 'come' ? 'On its way…' : 'Your cab is here'}</b></div><button data-cab="x">Cancel</button>`;
    c.classList.add('on');
  }
  /* ---------- driving ---------- */
  function tick(dt) {
    if (!cab) return; if (floor() !== 1) { if (cab.phase === 'ride') onRide && onRide(false); cab = null; render(); return; }
    if (cab.phase === 'ride' && busy()) { out(false); return; }
    if (cab.phase === 'come' || cab.phase === 'ride') {
      const left = cab.L - cab.s, top = cab.phase === 'ride' ? 6.2 : 5.4, want = left < 5 ? Math.max(0.8, left * 1.1) : top; cab.v += (want - cab.v) * Math.min(1, dt * 1.4);
      const step = Math.min(left, cab.v * dt); cab.s += step; if (cab.phase === 'ride') { cab.ridden += step; cab.fare = fareFor(cab.ridden); }
      const p = at(cab.path, cab.s); cab.x = p.x; cab.z = p.z; cab.yaw = p.yaw;
      if (cab.phase === 'ride') { P.x = cab.x * T; P.y = cab.z * T; P.angle = Math.atan2(Math.cos(p.yaw), Math.sin(p.yaw)); if (Math.random() < dt * 3) render(); }
      if (left <= 0.05) { if (cab.phase === 'come') { cab.phase = 'wait'; cab.t = 0; sfx('honk'); toast('🌸 Your cab is here. Tap Get in.', 2200); render(); } else out(false); }
    } else if (cab.phase === 'wait') { cab.t += dt; if (cab.t > 60) { toast('🌸 The cab gave up waiting and drove off.'); cab.phase = 'done'; cab.t = 0; render(); } }
    else if (cab.phase === 'done') { cab.t += dt; cab.x += Math.sin(cab.yaw) * dt * 4.5 * Math.min(1, cab.t); cab.z += Math.cos(cab.yaw) * dt * 4.5 * Math.min(1, cab.t); if (cab.t > 6) cab = null; }
  }
  const view = () => cab ? { x: cab.x, z: cab.z, yaw: cab.yaw, phase: cab.phase, v: cab.v } : null;
  return { call, tick, nearCab, getIn, out, view, cancel, get riding() { return !!(cab && cab.phase === 'ride'); }, get busy() { return !!(cab && cab.phase !== 'done'); } };
}
