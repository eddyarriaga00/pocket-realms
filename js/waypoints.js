// Waypoints: anchors of light across Aozora, the way Genshin dots Teyvat with teleport waypoints. Walk up to one to attune it;
// from then on the big map can warp you to it from anywhere in the city. They sit on the plaza, at the big street crossings,
// in Sakura Park and out on the green edges of town, all from the same seed, so everyone finds them in the same places.
export const WP_COL = '#6ff2ff';
export function initWaypoints(api) {
  const { P, T, N, sfx, banner, burst, float, gainXP, save, world, floor, blocked, solid } = api;
  let list = null, forW = null;
  const got = () => P.stats.wps || (P.stats.wps = []);
  // open ground: room for the plinth and room to step off it
  const open = (x, y) => { const W = world(), i = (x / T) | 0, j = (y / T) | 0; if (i < 3 || j < 3 || i > N - 4 || j > N - 4) return false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (solid(W.tiles[(j + b) * N + i + a])) return false;
    return !blocked(x, y, 10) && !blocked(x + 16, y, 5) && !blocked(x - 16, y, 5) && !blocked(x, y + 16, 5) && !blocked(x, y - 16, 5); };
  function gen() {
    const W = world(); forW = W; list = [];
    const C = W.town && W.town.city; if (!C) { list = null; return; }
    const far = (x, y, d) => list.every(q => Math.hypot(q.x - x / T, q.y - y / T) > d);
    const put = (id, name, x0, y0, tries = 40) => { for (let k = 0; k < tries; k++) { const a = k * 2.4, d = k ? (1 + k * 0.35) * T : 0, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
      if (open(x, y) && far(x, y, 8)) { list.push({ id, name, x: x / T, y: y / T }); return true; } } return false; };
    if (W.spawn) put('plaza', 'Central Plaza', W.spawn.x + 4 * T, W.spawn.y + 3 * T);
    const v = C.streets, cx = (a, b) => [(C.si + v[a] + 0.5) * T, (C.sj + v[b] + 0.5) * T];
    for (const [a, b, n] of [[0, 0, 'Northwest Crossing'], [3, 0, 'Northeast Crossing'], [0, 3, 'Southwest Crossing'], [3, 3, 'Southeast Crossing']]) {
      if (a >= v.length || b >= v.length) continue; const [x, y] = cx(a, b), sx = a ? 1 : -1, sy = b ? 1 : -1; put('x' + a + b, n, x + sx * 2.2 * T, y + sy * 2.2 * T); }
    const f = W.objects.find(o => o.fountain); if (f) put('park', 'Sakura Park', f.x + 3 * T, f.y + 3.5 * T);
    // the outskirts: one in each direction where there is ground to stand on
    const DIR = ['East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest', 'North', 'Northeast'];
    for (let s = 0; s < 8; s += 1) { const a = s * Math.PI / 4; let ok = false;
      for (let d = 92; d >= 44 && !ok; d -= 6) ok = put('o' + s, DIR[s] + ' Outskirts', (C.si + 0.5) * T + Math.cos(a) * d * T, (C.sj + 0.5) * T + Math.sin(a) * d * T, 12); }
    // the wider island: one in every town, and a far ring out past the old outskirts
    for (const [n, h] of (W.town.hamlets || []).entries()) put('t' + n, h.name, (h.i + 2.5) * T, (h.j + 3.5) * T, 30);
    const FAR = ['Eastern', 'Southeastern', 'Southern', 'Southwestern', 'Western', 'Northwestern', 'Northern', 'Northeastern'];
    for (let s = 0; s < 8; s += 1) { const a = s * Math.PI / 4 + 0.39; let ok = false;
      for (let d = 150; d >= 104 && !ok; d -= 6) ok = put('f' + s, FAR[s] + ' Wilds', (C.si + 0.5) * T + Math.cos(a) * d * T, (C.sj + 0.5) * T + Math.sin(a) * d * T, 12); }
    for (const q of W.coast) put('coast'+q.id, q.name, q.x*T, q.y*T);
  }
  function ensure() { if (floor() !== 1) return null; const W = world(); if (!list || forW !== W) gen(); return list; }
  // walking up to one attunes it
  function tick() {
    const L = ensure(); if (!L || P.dead) return; const G = got();
    for (const q of L) { if (G.includes(q.id)) continue; if (Math.hypot(q.x * T - P.x, q.y * T - P.y) > 2.2 * T) continue;
      G.push(q.id); sfx('attune'); burst(q.x * T, q.y * T - 20, WP_COL, 30, 120, 0.8, -40); float(q.x * T, q.y * T - 48, 'Waypoint attuned', WP_COL, true);
      banner('WAYPOINT ATTUNED', q.name.toUpperCase(), G.length === 1 ? 'Open the map and tap it to warp here from anywhere' : `${G.length} of ${L.length} · warp here from the map`); gainXP(15); api.glass && api.glass(20); save(); }
  }
  const byId = id => (ensure() || []).find(q => q.id === id);
  return {
    tick, byId, WP_COL,
    all: () => (ensure() || []).map(q => ({ ...q, on: got().includes(q.id) })),
    count: () => [got().length, (ensure() || []).length],
    attuned: id => got().includes(id),
  };
}
