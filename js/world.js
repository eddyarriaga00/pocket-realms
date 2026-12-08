/* PocketRealms: the world. Each floor is one seeded island, the same for every player (that is what makes it shared).
   128 x 128 tiles of 16 px. Floor 1, Frostmere: the north is frozen; the Hollow comes from there.
   Floor 2, Ashgrove: the same tile kinds wear a burnt skin. Water is lava, snow is ash, crags are basalt. */
import { canvas } from './art.js';

export const T = 16, N = 128;
export const DEEP = 0, WATER = 1, SHORE = 2, GRASS = 3, FOREST = 4, SNOW = 5, STONE = 6;
export const TILE_NAMES = ['Deep water', 'Water', 'Shore', 'Meadow', 'Pinewood', 'Frostfield', 'Crag'];
export const TILE_COLORS = [
  ['#27497d', '#2c5188'], ['#33619b', '#3a6ba6'], ['#c9cfb4', '#bcc4a6'], ['#4e9a6c', '#56a473'],
  ['#3d805c', '#367653'], ['#dce8f4', '#d0deee'], ['#848fa3', '#7a8599'],
];
export const solidTile = t => t <= WATER;
export const FLOORS = {
  1: { name: 'Frostmere', sub: 'The isle of the Hollow', boss: 'The Hollow', tiles: TILE_NAMES, seed: 20261207 },
  5: { name: 'The Spire', sub: 'The top of the tower, at the end of Ada’s stair', boss: 'The Lattice', tiles: ['Void', 'Starwater', 'Gilt stone', 'Dusk lawn', 'Old orchard', 'Cloudfloor', 'Spire rock'], seed: 20261207 + 4099 },
  4: { name: 'Glassreach', sub: 'The white waste where the Lattice watches', boss: 'The Mirror', tiles: ['Deep glass', 'Glassmelt', 'Salt', 'Pale meadow', 'Crystal wood', 'Saltflat', 'Glass crag'], seed: 20261207 + 3041 },
  3: { name: 'Tidewood', sub: 'The drowned forest of the Tide Warden', boss: 'The Tide Warden', tiles: ['Deep tide', 'Tidewater', 'Silt', 'Moss meadow', 'Drowned wood', 'Mistflat', 'Wet slate'], seed: 20261207 + 2027 },
  2: { name: 'Ashgrove', sub: 'The burnt wood of the Cinder Stag', boss: 'The Cinder Stag', tiles: ['Deep lava', 'Lava', 'Black sand', 'Ash meadow', 'Charred wood', 'Cinderfield', 'Basalt'], seed: 20261207 + 1009 },
};
const TILE_COLORS2 = [
  ['#ffb43a', '#ffc85a'], ['#e8541c', '#f06a22'], ['#3e3846', '#443e4a'], ['#7a6c62', '#86786c'],
  ['#4e4240', '#544644'], ['#b6aeaa', '#c4bcb8'], ['#38333e', '#433d4a'],
];
const TILE_COLORS3 = [
  ['#123f46', '#164a50'], ['#1d6a66', '#227670'], ['#8f978a', '#858d80'], ['#4a8a58', '#52945e'],
  ['#2a5e52', '#25564a'], ['#b9b4cc', '#aeaac2'], ['#565a78', '#4e526e'],
];
const TILE_COLORS4 = [
  ['#2a3e66', '#30477a'], ['#5d8ccc', '#6a98d6'], ['#e4e0d6', '#dad6cc'], ['#a9c6b6', '#b2cebe'],
  ['#7ea6a8', '#759ca0'], ['#f2f4f8', '#e8ecf2'], ['#9aa6c4', '#8e9aba'],
];
const TILE_COLORS5 = [
  ['#120c2a', '#170f34'], ['#3a2a6e', '#43327c'], ['#d8b878', '#ccac6c'], ['#6a5a8e', '#72629a'],
  ['#4c3e6e', '#463864'], ['#efe6f4', '#e4daec'], ['#8a7aa6', '#7e6e9a'],
];
export const tileColors = f => f === 2 ? TILE_COLORS2 : f === 3 ? TILE_COLORS3 : f === 4 ? TILE_COLORS4 : f === 5 ? TILE_COLORS5 : TILE_COLORS;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(x, y, s) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s) { let v = 0, a = 0.5, f = 1; for (let o = 0; o < 4; o++) { v += vnoise(x * f, y * f, s + o) * a; a *= 0.5; f *= 2; } return v / 0.9375; }

// Biomes: what grows and what lives on a tile, on top of what the ground is. Chosen from temperature (colder to the
// north and uphill), moisture, and two slow noises that lay out the groves and the flower fields.
export const BIOME = { SEA: 0, SHORE: 1, MEADOW: 2, FLOWER: 3, PINE: 4, AUTUMN: 5, BLOSSOM: 6, MARSH: 7, FROST: 8, FROZEN: 9, CRAG: 10, STEPPE: 11 };
export const BIOME_NAMES = ['Open water', 'Shore', 'Meadow', 'Flower fields', 'Pinewood', 'Autumn grove', 'Blossom grove', 'Marsh', 'Frostfield', 'Frozen wood', 'Crags', 'Gold steppe'];
export function genWorld(seed, floor = 1) {
  const tiles = new Uint8Array(N * N), biome = new Uint8Array(N * N), r = rng(seed), hf = new Float32Array(N * N), tf = new Float32Array(N * N), mf = new Float32Array(N * N);
  const sm = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    // a warped island: bays and headlands instead of a round blob, with mountain ranges along the ridges of a second noise
    const wx = i + (fbm(i / 20 + 7, j / 20, seed + 21) - 0.5) * 24, wy = j + (fbm(i / 20, j / 20 + 3, seed + 22) - 0.5) * 24;
    const dx = i / N - 0.5, dy = j / N - 0.51, d = Math.sqrt(dx * dx + dy * dy) * 2;
    let h = fbm(wx / 26, wy / 26, seed) * 1.15 - Math.pow(d, 2.4) * 1.08 + 0.2;
    const ridge = 1 - Math.abs(fbm(wx / 30 + 50, wy / 30, seed + 31) * 2 - 1), mtn = Math.max(0, ridge - 0.8) * 5 * sm(h, 0.36, 0.5);
    h += mtn * 0.4; if (i < 3 || j < 3 || i > N - 4 || j > N - 4) h = 0;
    const k = j * N + i, moist = fbm(i / 22 + 40, j / 22, seed + 9), temp = (j / N) * 0.95 + (fbm(i / 30 + 90, j / 30, seed + 41) - 0.5) * 0.7 - Math.max(0, h - 0.55) * 0.6;
    hf[k] = h; tf[k] = temp; mf[k] = moist;
    let t;
    if (h < 0.17) t = DEEP; else if (h < 0.235) t = WATER; else if (h < 0.27) t = SHORE;
    else if (h > 0.9 || mtn > 0.62) t = STONE;
    else if (temp < 0.25) t = SNOW;
    else if (moist > 0.5) t = FOREST; else t = GRASS;
    if (t >= GRASS && t !== STONE && h > 0.33 && h < 0.62 && fbm(i / 12 + 70, j / 12, seed + 51) < 0.27) t = WATER; // lakes in the hollows
    tiles[k] = t;
  }
  // rivers: from the foot of the mountains, always downhill to the sea or a lake, with a gravel ford every few tiles
  { const src = []; for (let j = 6; j < N - 6; j++) for (let i = 6; i < N - 6; i++) if (tiles[j * N + i] === STONE && (tiles[j * N + i + 1] > SHORE && tiles[j * N + i + 1] !== STONE || tiles[(j + 1) * N + i] > SHORE && tiles[(j + 1) * N + i] !== STONE)) src.push([i, j]);
    const used = [];
    for (let n = 0; n < 4 && src.length; n++) { let pick = null; for (let q = 0; q < 30 && !pick; q++) { const c = src[(r() * src.length) | 0]; if (used.every(u => Math.hypot(u[0] - c[0], u[1] - c[1]) > 22)) pick = c; } if (!pick) break; used.push(pick);
      let [x, y] = pick; const seen = new Set();
      for (let step = 0; step < 160; step++) { seen.add(y * N + x); let best = null, bh = 9;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, m = Y * N + X; if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3 || seen.has(m)) continue; const v = hf[m] + hash(X, Y, seed + 77) * 0.035; if (v < bh) { bh = v; best = [X, Y]; } }
        if (!best) break; [x, y] = best; const m = y * N + x; if (tiles[m] <= WATER) break; if (tiles[m] !== STONE) tiles[m] = step % 9 === 6 ? SHORE : WATER; } } }
  { // how far each land tile is from water, for the marshes
    const dW = new Int16Array(N * N).fill(-1); let q = []; for (let k = 0; k < N * N; k++) if (tiles[k] <= WATER) { dW[k] = 0; q.push(k); }
    while (q.length) { const nq = []; for (const k of q) { const x = k % N, y = (k / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const m = Y * N + X; if (dW[m] < 0) { dW[m] = dW[k] + 1; nq.push(m); } } } q = nq; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, t = tiles[k], grove = fbm(i / 19 + 120, j / 19, seed + 61), fl = fbm(i / 14 + 160, j / 14, seed + 71);
      biome[k] = t <= WATER ? BIOME.SEA : t === SHORE ? BIOME.SHORE : t === STONE ? BIOME.CRAG : t === SNOW ? (mf[k] > 0.53 ? BIOME.FROZEN : BIOME.FROST)
        : t === FOREST ? (grove < 0.42 ? BIOME.AUTUMN : grove > 0.56 ? BIOME.BLOSSOM : BIOME.PINE)
        : dW[k] <= 2 && mf[k] > 0.4 ? BIOME.MARSH : tf[k] > 0.6 && mf[k] < 0.4 ? BIOME.STEPPE : fl > 0.58 ? BIOME.FLOWER : BIOME.MEADOW; } }
  // spawn: the meadow tile nearest the middle that has open ground round it, well clear of the mountains and the water
  let spawn = null, best = 1e9;
  for (const clear of [9, 5, 0]) { if (spawn) break;
    for (let j = 30; j < N - 20; j++) for (let i = 20; i < N - 20; i++) {
      const t = tiles[j * N + i]; if (t !== GRASS) continue;
      let ok = true; for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2; a++) if (tiles[(j + b) * N + i + a] !== GRASS && tiles[(j + b) * N + i + a] !== FOREST) { ok = false; break; }
      for (let b = -clear; b <= clear && ok; b += 3) for (let a = -clear; a <= clear; a += 3) { const q = tiles[(j + b) * N + i + a]; if (q === STONE || (q <= WATER && Math.abs(a) < 6 && Math.abs(b) < 6)) { ok = false; break; } }
      const d = (i - N / 2) ** 2 + (j - N * 0.56) ** 2; if (ok && d < best) { best = d; spawn = { x: i * T + 8, y: j * T + 8 }; }
    } }
  const objects = [], grid = Array.from({ length: N * N }, () => []);
  const add = o => { objects.push(o); grid[((o.y / T) | 0) * N + ((o.x / T) | 0)].push(o); return o; };
  add({ type: 'shrine', x: spawn.x, y: spawn.y - 4, r: 7, solid: true });
  add({ type: 'bell', x: spawn.x + 30, y: spawn.y - 10, r: 4, solid: true });
  add({ type: 'gate', x: spawn.x - 36, y: spawn.y - 12, r: 6, solid: true });
  add({ type: 'qboard', x: spawn.x + 36, y: spawn.y + 26, r: 6, solid: true });
  // the town: a paved square round the shrine, four roads out, and buildings set back from the square, each facing it
  const road = new Uint8Array(N * N), lot = new Uint8Array(N * N), si = (spawn.x / T) | 0, sj = (spawn.y / T) | 0, town = { x: spawn.x, y: spawn.y, r: 15 * T, houses: [] };
  const landT = (i, j) => i > 2 && j > 2 && i < N - 3 && j < N - 3 && tiles[j * N + i] >= GRASS && tiles[j * N + i] !== STONE;
  for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (Math.hypot(a, b) < 4.7 && landT(si + a, sj + b)) road[(sj + b) * N + si + a] = 2;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let d = 4; d <= (dy < 0 ? 7 : 19); d++) { const wob = Math.round(Math.sin(d * 0.45 + dx * 2 + dy) * (d > 9 ? 1 : 0)), i = si + dx * d + (dy ? wob : 0), j = sj + dy * d + (dx ? wob : 0); if (!landT(i, j)) break; for (const [a, b] of [[0, 0], dx ? [0, 1] : [1, 0]]) if (landT(i + a, j + b) && !road[(j + b) * N + i + a]) road[(j + b) * N + i + a] = 1; }
  const HOUSES = [['guild', 0, -10, 6, 4], ['inn', -10, -4, 4, 4], ['smith', 10, -4, 4, 3], ['store', 9, 5, 4, 3], ['home', -9, 5, 3, 3], ['home', -5, 10, 3, 3], ['home', 5, 11, 3, 3], ['home', -14, -9, 3, 3], ['home', 14, -9, 3, 3], ['tower', -15, 3, 2, 2]];
  HOUSES.forEach(([kind, di0, dj0, w, h], n) => { let di, dj, i0, j0, ok = false; // if the first spot is rock or water, try it mirrored, then further round the square
    for (const [a1, b1] of [[di0, dj0], [-di0, dj0], [di0, -dj0], [-di0, -dj0], [dj0, di0], [-dj0, -di0], [di0 + 4, dj0], [di0 - 4, dj0], [di0, dj0 + 4], [di0 * 1.4 | 0, dj0 * 1.4 | 0]]) { di = a1; dj = b1; i0 = si + di - (w >> 1); j0 = sj + dj - (h >> 1); ok = Math.hypot(di, dj) > 6;
      for (let b = -1; b <= h && ok; b++) for (let a = -1; a <= w; a++) if (!landT(i0 + a, j0 + b) || lot[(j0 + b) * N + i0 + a] || road[(j0 + b) * N + i0 + a] === 2) { ok = false; break; }
      if (ok) break; }
    if (!ok) return; const face = Math.abs(dj) >= Math.abs(di) ? (dj < 0 ? 0 : 2) : (di < 0 ? 3 : 1); // 0: door looks south, 1 west, 2 north, 3 east
    for (let b = -1; b <= h; b++) for (let a = -1; a <= w; a++) { const k = (j0 + b) * N + i0 + a; lot[k] = 1; if (a >= 0 && b >= 0 && a < w && b < h) { road[k] = 0; lot[k] = 2; } }
    const cx = (i0 + w / 2) * T, cy = (j0 + h / 2) * T, fx = [0, -1, 0, 1][face], fy = [1, 0, -1, 0][face], hs = { type: 'house', kind, x: cx, y: cy, w, h, face, r: 0, solid: false, n, door: { x: cx + fx * (((face & 1) ? w : h) / 2 + 0.7) * T, y: cy + fy * (((face & 1) ? w : h) / 2 + 0.7) * T } };
    town.houses.push(hs); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) add({ type: 'block', x: (i0 + a) * T + 8, y: (j0 + b) * T + 8, r: 8.6, solid: true });
    add(hs); for (let d = 1; d < 9; d++) { const i = ((hs.door.x + fx * d * T) / T) | 0, j = ((hs.door.y + fy * d * T) / T) | 0; if (!landT(i, j) || road[j * N + i]) break; if (!lot[j * N + i] || lot[j * N + i] === 1) road[j * N + i] = 1; } { const i = (hs.door.x / T) | 0, j = (hs.door.y / T) | 0; if (!road[j * N + i]) road[j * N + i] = 1; } });
  let lampN = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let d = 6; d <= 18; d += 6) { const i = si + dx * d + (dx ? 0 : -1), j = sj + dy * d + (dy ? 0 : -1); if (landT(i, j) && !lot[j * N + i] && road[(sj + dy * d) * N + si + dx * d]) { add({ type: 'lamppost', x: i * T + 8, y: j * T + 8, r: 3, solid: true, n: lampN++ }); lot[j * N + i] = 1; } }
  for (const [a, b, v] of [[-4, 2, 0], [4, -3, 1]]) if (landT(si + a, sj + b)) add({ type: 'stall', x: (si + a) * T + 8, y: (sj + b) * T + 8, r: 7, solid: true, v });
  if (landT(si - 2, sj + 4)) add({ type: 'well', x: (si - 2) * T + 8, y: (sj + 4) * T + 8, r: 7, solid: true });
  const ash = floor === 2;
  const TREE = [0, 0, 0.04, 0.006, 0.22, 0.17, 0.13, 0.05, 0.07, 0.24, 0.012, 0.012], BUSH = [0, 0, 0.04, 0.05, 0.05, 0.05, 0.04, 0.07, 0, 0.01, 0, 0.02], ROCK = [0, 0.04, 0.02, 0.01, 0.01, 0.012, 0.01, 0.015, 0.05, 0.02, 0.2, 0.06];
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const t = tiles[j * N + i], bm = biome[j * N + i], x = i * T + 3 + r() * 10, y = j * T + 4 + r() * 10, p = r(), p2 = r();
    if (Math.hypot(x - spawn.x, y - spawn.y) < 96 || road[j * N + i] || lot[j * N + i]) continue;
    const snowy = t === SNOW && floor === 1;
    if (p < TREE[bm]) { const v = (r() * 4) | 0, kind = bm === BIOME.MEADOW ? (p2 < 0.45 ? 'birch' : 'oak') : bm === BIOME.FLOWER ? 'oak' : bm === BIOME.AUTUMN ? 'maple' : bm === BIOME.BLOSSOM ? 'blossom' : bm === BIOME.MARSH ? 'willow' : bm === BIOME.STEPPE ? 'birch' : 'pine';
      add({ type: 'tree', x, y, r: 4, solid: true, hp: 4, max: 4, snowy: snowy || (bm === BIOME.CRAG && floor === 1), v, kind, oak: kind !== 'pine', ember: ash, charred: ash && kind === 'pine' }); }
    else if (p < TREE[bm] + BUSH[bm]) add({ type: 'bush', x, y, r: 4, solid: true, berries: 3, regrow: 0, ember: ash });
    else if (p < TREE[bm] + BUSH[bm] + ROCK[bm]) { const ore = t === STONE ? p2 < 0.45 : t === SNOW && p2 < 0.12; add({ type: 'rock', x, y, r: 5, solid: true, hp: ore ? 6 : 5, max: ore ? 6 : 5, snowy: snowy || (t === STONE && floor === 1), ore, basalt: ash }); }
    else if (ash && (t === SNOW || t === GRASS) && p2 < 0.015) add({ type: 'vent', x, y, r: 0, solid: false });
  }
  // the trial ground: a ring of standing stones on open land a walk from the shrine. Found by a fixed scan (no random numbers, so the rest of the world stays where it was)
  let trial = null;
  const open = (x, y) => { for (let b = -72; b <= 72; b += 16) for (let a = -72; a <= 72; a += 16) { const i = ((x + a) / T) | 0, j = ((y + b) / T) | 0; if (i < 2 || j < 2 || i >= N - 2 || j >= N - 2) return false; const t = tiles[j * N + i]; if (t !== GRASS && t !== FOREST && t !== SNOW && t !== STONE) return false; if (lot[j * N + i] || road[j * N + i]) return false; } return true; };
  for (let d = 230; d < 520 && !trial; d += 24) for (let k = 0; k < 24 && !trial; k++) { const an = k / 24 * Math.PI * 2 + d * 0.01, x = Math.round(spawn.x + Math.cos(an) * d), y = Math.round(spawn.y + Math.sin(an) * d * 0.8); if (open(x, y)) trial = { x, y }; }
  if (trial) {
    for (const o of objects) if (Math.hypot(o.x - trial.x, o.y - trial.y) < 86) { o.gone = true; o.solid = false; o.cleared = true; }
    add({ type: 'trial', x: trial.x, y: trial.y, r: 6, solid: true });
    for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2 + 0.3; add({ type: 'pillar', x: Math.round(trial.x + Math.cos(an) * 70), y: Math.round(trial.y + Math.sin(an) * 62), r: 4, solid: true, k }); }
  }
  // hidden caches: six small chests off the beaten track, on fixed spots so they never move
  const land = (x, y) => { for (const [a, b] of [[0, 0], [-12, 0], [12, 0], [0, -12], [0, 12]]) { const i = ((x + a) / T) | 0, j = ((y + b) / T) | 0; if (i < 2 || j < 2 || i >= N - 2 || j >= N - 2) return false; const t = tiles[j * N + i]; if (t <= SHORE) return false; } return true; };
  for (let k = 0, n = 0; k < 14 && n < 6; k++) { let done = false; for (let d = (k < 6 ? 360 : 300) + (k % 3) * 150; d < 950 && !done; d += 22) { const an = k / 6 * Math.PI * 2 + 0.55 + (k < 6 ? 0 : 0.52) + d * 0.004, x = Math.round(spawn.x + Math.cos(an) * d), y = Math.round(spawn.y + Math.sin(an) * d * 0.85); if (land(x, y) && (!trial || Math.hypot(x - trial.x, y - trial.y) > 110)) { for (const o of objects) if (Math.hypot(o.x - x, o.y - y) < 14) { o.gone = true; o.solid = false; o.cleared = true; } add({ type: 'cache', x, y, r: 4, solid: true, id: n++ }); done = true; } } }
  return { seed, floor, trial, tiles, biome, objects, grid, spawn, add, town, road, lot, biomeAt: (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T); return i < 0 || j < 0 || i >= N || j >= N ? 0 : biome[j * N + i]; }, tileAt: (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T); return i < 0 || j < 0 || i >= N || j >= N ? DEEP : tiles[j * N + i]; } };
}

const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
// three tones per ground type (dark, mid, light), blended with an ordered dither
const TONES = [
  ['#203b68', '#25467a', '#2a4e86'], ['#2f5b94', '#33619b', '#3a6ba6'], ['#bdc4a5', '#c9cfb4', '#d7dcc3'], ['#438a60', '#4e9a6c', '#5ca978'],
  ['#2e684a', '#367653', '#3e825d'], ['#c8d8eb', '#d6e3f1', '#e6eff9'], ['#6c778c', '#7a8599', '#8a93a7'],
].map(p => p.map(hex));
const SHALLOW = ['#4c86c4', '#3f76b4', '#3769a6'].map(hex); // water near land, by distance band
const HEIGHT = [0, 1, 2, 3, 3, 4, 5];                   // terraces: higher ground casts a face onto lower ground
const FACE = {                                           // the visible face where a terrace drops to the south
  [SHORE]: { h: 2, c: ['#a9b091', '#959c80'] }, [GRASS]: { h: 3, c: ['#3c7a52', '#6b4a33', '#563a27'] },
  [FOREST]: { h: 3, c: ['#2f6a4b', '#5a3d2a', '#46301f'] }, [SNOW]: { h: 3, c: ['#f2f7fc', '#b9cbe2', '#9fb4d0'] },
  [STONE]: { h: 6, c: ['#97a0b2', '#626d82', '#545e73', '#454e62'] },
};
const FACE_RGB = {}; for (const k in FACE) FACE_RGB[k] = FACE[k].c.map(hex);
// Ashgrove: lava glows brightest in the middle and crusts over at the edges; ash and basalt in place of snow and granite
const TONES2 = [
  ['#ffa82e', '#ffc04a', '#ffd878'], ['#e0501a', '#ec6420', '#f6802a'], ['#38323e', '#423c48', '#4c4654'], ['#6e6158', '#7a6c62', '#86786c'],
  ['#463a38', '#504240', '#5a4c48'], ['#a8a09c', '#b6aeaa', '#c4bcb8'], ['#2e2a33', '#38333e', '#433d4a'],
].map(p => p.map(hex));
const SHALLOW2 = ['#2e1612', '#6e2414', '#b23a16'].map(hex);
const FACE2 = {
  [SHORE]: { h: 2, c: ['#2c2832', '#221e28'] }, [GRASS]: { h: 3, c: ['#62564e', '#4a3228', '#3a261e'] },
  [FOREST]: { h: 3, c: ['#3c3234', '#3a2a22', '#2c1e18'] }, [SNOW]: { h: 3, c: ['#d0c8c4', '#968e8a', '#807874'] },
  [STONE]: { h: 6, c: ['#55505e', '#2a2530', '#221e28', '#1a161e'] },
};
const FACE2_RGB = {}; for (const k in FACE2) FACE2_RGB[k] = FACE2[k].c.map(hex);
// Tidewood: teal tidewater, grey silt, deep moss, and pale lilac mistflats where the snow would be
const TONES3 = [
  ['#0e343c', '#123f46', '#174b52'], ['#1a5f5c', '#1f6c68', '#257a74'], ['#828a7e', '#8f978a', '#9da596'], ['#3f7a4e', '#4a8a58', '#569a64'],
  ['#214e44', '#285a4e', '#30685a'], ['#a8a3be', '#b9b4cc', '#cac6da'], ['#454964', '#525672', '#606482'],
].map(p => p.map(hex));
const SHALLOW3 = ['#3fa094', '#318a80', '#277a72'].map(hex);
const FACE3 = {
  [SHORE]: { h: 2, c: ['#737b6e', '#636a5e'] }, [GRASS]: { h: 3, c: ['#386e46', '#4a4234', '#3a3328'] },
  [FOREST]: { h: 3, c: ['#22483e', '#3c372c', '#2e2a22'] }, [SNOW]: { h: 3, c: ['#d6d2e4', '#8f8aa8', '#7a7594'] },
  [STONE]: { h: 6, c: ['#6c7090', '#3e4260', '#343852', '#2a2e46'] },
};
const FACE3_RGB = {}; for (const k in FACE3) FACE3_RGB[k] = FACE3[k].c.map(hex);
// Glassreach: salt and pale glass, blue glassmelt in place of water, crystal crags
const TONES4 = [
  ['#263a60', '#2c446e', '#33507c'], ['#5484c4', '#6292d0', '#72a2dc'], ['#d6d2c6', '#e4e0d6', '#f0ece4'], ['#9cbaa8', '#a9c6b6', '#b8d4c4'],
  ['#6c9496', '#7ea6a8', '#8eb6b8'], ['#e2e6ee', '#f0f2f6', '#fbfcfe'], ['#8a96b4', '#9aa6c4', '#acb6d2'],
].map(p => p.map(hex));
const SHALLOW4 = ['#a8d4f4', '#8cc0ec', '#78aee2'].map(hex);
const FACE4 = {
  [SHORE]: { h: 2, c: ['#bcb8ac', '#a8a498'] }, [GRASS]: { h: 3, c: ['#88a898', '#6e7a86', '#5c6674'] },
  [FOREST]: { h: 3, c: ['#5e8486', '#5a6476', '#4a5262'] }, [SNOW]: { h: 3, c: ['#ffffff', '#c4ccdc', '#aab4c8'] },
  [STONE]: { h: 6, c: ['#c4ccec', '#7a86a8', '#6a7698', '#5a6688'] },
};
const FACE4_RGB = {}; for (const k in FACE4) FACE4_RGB[k] = FACE4[k].c.map(hex);
// The Spire: a dusk-lit garden at the top of everything, with starwater and gilt stone and clouds for snow
const TONES5 = [
  ['#0e0a22', '#140e2e', '#1a133a'], ['#33256a', '#3d2e78', '#493888'], ['#c8a868', '#d8b878', '#e6c88c'], ['#5e4f84', '#6a5a8e', '#78689c'],
  ['#3e3260', '#4c3e6e', '#584a7c'], ['#e2d8ea', '#efe6f4', '#faf4fc'], ['#7a6a96', '#8a7aa6', '#9a8ab6'],
].map(p => p.map(hex));
const SHALLOW5 = ['#7a62c4', '#634eaa', '#523e94'].map(hex);
const FACE5 = {
  [SHORE]: { h: 2, c: ['#a88850', '#8c6e3c'] }, [GRASS]: { h: 3, c: ['#5a4c7c', '#4a3a5a', '#3a2c48'] },
  [FOREST]: { h: 3, c: ['#3a2e58', '#3a2c40', '#2c2034'] }, [SNOW]: { h: 3, c: ['#ffffff', '#c8bcd8', '#ac9ec0'] },
  [STONE]: { h: 6, c: ['#b8a8d0', '#6a5a86', '#5a4a76', '#4a3c64'] },
};
const FACE5_RGB = {}; for (const k in FACE5) FACE5_RGB[k] = FACE5[k].c.map(hex);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

/* The ground is painted once into one big canvas. Biome edges are jittered, higher ground (crag > snow > meadow >
   shore > water) gets a lit rim and a face on its south side with a shadow below, water shades by depth, and the
   shoreline pixels are kept in per-tile lists so the foam can be animated cheaply every frame. */
export function renderGround(w) {
  const S = N * T, c = canvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, s = w.seed, ash = w.floor === 2;
  const tide = w.floor === 3, gl = w.floor === 4, sp = w.floor === 5, TONES_ = ash ? TONES2 : tide ? TONES3 : gl ? TONES4 : sp ? TONES5 : TONES, SHALLOW_ = ash ? SHALLOW2 : tide ? SHALLOW3 : gl ? SHALLOW4 : sp ? SHALLOW5 : SHALLOW, FACE_ = ash ? FACE2 : tide ? FACE3 : gl ? FACE4 : sp ? FACE5 : FACE, FACE_RGB_ = ash ? FACE2_RGB : tide ? FACE3_RGB : gl ? FACE4_RGB : sp ? FACE5_RGB : FACE_RGB;
  const pt = new Uint8Array(S * S), shade = new Float32Array((S / 2) * (S / 2));
  // 1. jittered tile id per pixel (2x2 blocks) and a shading value per block
  for (let by = 0; by < S / 2; by++) for (let bx = 0; bx < S / 2; bx++) {
    const px = bx * 2, py = by * 2;
    const jx = Math.floor((hash(bx, by, s + 3) - 0.5) * 6 + (vnoise(px / 9, py / 9, s + 5) - 0.5) * 10);
    const jy = Math.floor((hash(bx, by, s + 4) - 0.5) * 6 + (vnoise(px / 9 + 50, py / 9, s + 5) - 0.5) * 10);
    const tx = Math.min(N - 1, Math.max(0, (px + jx) >> 4)), ty = Math.min(N - 1, Math.max(0, (py + jy) >> 4));
    const t = w.tiles[ty * N + tx], i = py * S + px;
    pt[i] = pt[i + 1] = pt[i + S] = pt[i + S + 1] = t;
    shade[by * (S / 2) + bx] = vnoise(px / 46, py / 46, s + 11) * 0.62 + vnoise(px / 11, py / 11, s + 12) * 0.38;
  }
  // 2. faces: a pixel just south of higher ground shows that ground's face; below the face, a shadow
  const face = new Uint8Array(S * S); // 0 none, 1.. row of face (1 = top), 200+ shadow rows
  const faceOf = new Uint8Array(S * S);
  for (let X = 0; X < S; X++) {
    let run = 0, upT = 0, fh = 0;
    for (let Y = 1; Y < S; Y++) {
      const i = Y * S + X, t = pt[i], u = pt[i - S];
      if (HEIGHT[u] > HEIGHT[t] && FACE_[u] && (u !== FOREST || t !== GRASS)) { upT = u; fh = FACE_[u].h; run = 1; }
      else if (run) run++;
      if (!run) continue;
      if (HEIGHT[t] >= HEIGHT[upT] && run > 1) { run = 0; continue; }
      if (run <= fh) { face[i] = run; faceOf[i] = upT; }
      else if (run <= fh + 2) { face[i] = 200 + run - fh; faceOf[i] = upT; }
      else run = 0;
    }
  }
  // 3. distance from water to the nearest land or face pixel (chamfer, capped)
  const dist = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) dist[i] = pt[i] <= WATER && !(face[i] && face[i] < 200) ? 30 : 0;
  for (let Y = 1; Y < S; Y++) for (let X = 1; X < S - 1; X++) { const i = Y * S + X; if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1, dist[i - S + 1] + 1); }
  for (let Y = S - 2; Y >= 0; Y--) for (let X = S - 2; X > 0; X--) { const i = Y * S + X; if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1, dist[i + S - 1] + 1); }
  // 4. colour
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) {
    const i = Y * S + X, o = i * 4, t = pt[i], f = face[i], B = BAYER[(Y & 3) * 4 + (X & 3)];
    let R, G, Bl;
    if (f && f < 200) {
      const pal = FACE_RGB_[faceOf[i]], fh = FACE_[faceOf[i]].h;
      let k;
      if (faceOf[i] === STONE) k = f === 1 ? 0 : f === fh ? 3 : (hash(X, 0, s + 21) < 0.28 ? 3 : (X + (f >> 1)) % 5 === 0 ? 2 : 1);
      else k = f === 1 ? 0 : f === fh ? pal.length - 1 : 1;
      [R, G, Bl] = pal[k];
      if (ash && faceOf[i] === STONE && f > 1 && hash(X, f, s + 31) < 0.03) [R, G, Bl] = [255, 106, 43]; // ember seams in the basalt
    } else {
      const v = shade[(Y >> 1) * (S / 2) + (X >> 1)] + (B - 0.5) * 0.2;
      let tone = v < 0.4 ? 0 : v < 0.63 ? 1 : 2;
      if (t <= WATER && dist[i] < 30) {
        const dd = dist[i] + (B - 0.5) * 3;
        [R, G, Bl] = dd < 4 ? SHALLOW_[0] : dd < 9 ? SHALLOW_[1] : dd < 16 ? SHALLOW_[2] : TONES_[t][tone];
      } else [R, G, Bl] = TONES_[t][tone];
      // lit rim where this ground meets lower ground to the north, darker sides to the east and west
      if (Y > 0 && t > WATER && HEIGHT[pt[i - S]] < HEIGHT[t] && !face[i - S]) { R += 22; G += 22; Bl += 22; }
      else if (X > 0 && X < S - 1 && t > WATER && (HEIGHT[pt[i - 1]] < HEIGHT[t] || HEIGHT[pt[i + 1]] < HEIGHT[t])) { R -= 14; G -= 14; Bl -= 10; }
      if (f >= 200) { const m = f === 201 ? 0.7 : 0.84; R *= m; G *= m; Bl *= m * 1.05; }
      const h = hash(X, Y, s); if (h > 0.985) { R += 12; G += 12; Bl += 12; } else if (h < 0.012) { R -= 10; G -= 10; Bl -= 10; }
    }
    d[o] = R; d[o + 1] = G; d[o + 2] = Bl; d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // 5. details, only where the pixel really is that ground and not a face
  const r = rng(s + 77), open = (a, b, t) => a > 0 && b > 0 && a < S && b < S && pt[b * S + a] === t && !face[b * S + a];
  const px = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const t = w.tiles[j * N + i], X = i * T, Y = j * T;
    for (let k = 0; k < 4; k++) {
      const a = X + 1 + r() * 14 | 0, b = Y + 1 + r() * 14 | 0, p = r();
      if (!open(a, b, t) || !open(a + 3, b + 3, t)) continue;
      if (ash) {
        if (t === GRASS) { if (p < 0.4) { px(a, b + 1, '#5e5048'); px(a + 1, b, '#c4a46a'); px(a + 2, b + 1, '#a08a5a'); px(a + 3, b, '#c4a46a'); } else if (p < 0.46) { px(a, b, '#ff6a2b'); px(a + 1, b + 1, '#ffb347'); px(a, b + 1, '#4a3a30'); } else if (p < 0.55) { px(a, b, '#3a302c'); px(a + 1, b, '#3a302c'); } }
        else if (t === FOREST) { if (p < 0.35) { px(a, b, '#2a2224'); px(a + 1, b + 1, '#2a2224'); px(a + 2, b, '#3a302c'); } else if (p < 0.42) { px(a, b, '#ff6a2b'); px(a + 1, b, '#b8321c'); } else if (p < 0.55) { x.fillStyle = '#2c1e18'; x.fillRect(a, b, 4, 1); px(a + 4, b - 1, '#3a2a22'); } }
        else if (t === SNOW) { if (p < 0.4) { px(a, b, '#d6d0cc'); px(a + 1, b, '#ccc4c0'); } else if (p < 0.58) { x.fillStyle = '#968e8a'; x.fillRect(a, b + 1, 4, 1); x.fillStyle = '#d6d0cc'; x.fillRect(a + 1, b, 3, 1); } else if (p < 0.62) { px(a, b, '#2a2224'); px(a + 1, b, '#ff6a2b'); } }
        else if (t === STONE) { if (p < 0.35) { px(a, b, '#1a161e'); px(a + 1, b + 1, '#1a161e'); px(a + 1, b, '#55505e'); } else if (p < 0.45) { px(a, b, '#ff6a2b'); px(a + 1, b, '#b8321c'); } }
        else if (t === SHORE) { if (p < 0.3) px(a, b, '#2a2630'); else if (p < 0.38) { px(a, b, '#8a7aa8'); px(a + 1, b, '#5a4a78'); } }
        else if (t <= WATER && p < 0.3 && dist[b * S + a] > 10) { x.fillStyle = p < 0.12 ? '#ffe08a' : '#a8301a'; x.fillRect(a, b, p < 0.12 ? 2 : 3, 1); }
      } else if (t === GRASS || t === FOREST) {
        const dark = t === GRASS ? '#3f8058' : '#285c41', lite = t === GRASS ? '#74c08c' : '#4f9469';
        if (p < 0.45) { px(a, b + 1, dark); px(a + 1, b, lite); px(a + 1, b + 1, dark); px(a + 2, b + 1, lite); px(a + 3, b, dark); }
        else if (t === GRASS && p < 0.53) { const fl = ['#f2e6a0', '#f4b6c8', '#b9d4ff', '#ffffff'][(p * 1000 | 0) % 4]; px(a, b, fl); px(a + 2, b + 1, fl); px(a + 1, b + 3, fl); px(a + 1, b + 1, '#2f6b48'); }
        else if (t === FOREST && p < 0.5) { px(a, b, '#6b5a34'); px(a + 1, b + 1, '#6b5a34'); px(a + 3, b, '#7a6a3c'); }
        else if (t === FOREST && p < 0.51) { px(a, b, '#d8403a'); px(a + 1, b, '#d8403a'); px(a, b - 1, '#ff7a6b'); px(a + 1, b, '#ffffff'); px(a, b + 1, '#e9e2d0'); }
        else if (p < 0.6) { px(a, b, '#8e9ab0'); px(a + 1, b, '#6c778c'); }
      } else if (t === SNOW) {
        if (p < 0.4) { px(a, b, '#ffffff'); px(a + 1, b, '#f6fbff'); }
        else if (p < 0.58) { x.fillStyle = '#b9cbe2'; x.fillRect(a, b + 1, 4, 1); x.fillStyle = '#f6fbff'; x.fillRect(a + 1, b, 3, 1); }
        else if (p < 0.62) { px(a, b, '#3e825d'); px(a + 1, b - 1, '#4e9a6c'); }
      } else if (t === STONE) {
        if (p < 0.35) { px(a, b, '#545e73'); px(a + 1, b + 1, '#545e73'); px(a + 2, b + 1, '#545e73'); px(a + 1, b, '#97a0b2'); }
        else if (p < 0.55) { px(a, b, '#97a0b2'); px(a, b + 1, '#545e73'); }
      } else if (t === SHORE) {
        if (p < 0.3) { px(a, b, '#a7ae94'); } else if (p < 0.36) { px(a, b, '#f2c6b4'); px(a + 1, b, '#d9a593'); }
        else if (p < 0.4) { x.fillStyle = '#8a6a4a'; x.fillRect(a, b, 4, 1); px(a + 4, b - 1, '#6b4a33'); }
      } else if (t <= WATER && p < 0.25 && dist[b * S + a] > 14) { x.fillStyle = t === WATER ? '#4a7bb6' : '#30579a'; x.fillRect(a, b, 3, 1); }
    }
  }
  // 6. foam lists: water pixels 1..6 px from the shore, bucketed by tile
  const foam = new Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const out = [];
    for (let Y = j * T; Y < j * T + T; Y++) for (let X = i * T; X < i * T + T; X++) { const dd = dist[Y * S + X]; if (dd >= 1 && dd <= 6) out.push(X | (Y << 11) | (dd << 22)); }
    foam[j * N + i] = out.length ? Int32Array.from(out) : null;
  }
  c.foam = foam;
  if (ash) { // a tile-sized emission mask: drawn blurred and scaled up into the light map, so lava glows at night
    const m = canvas(N, N), mx = m.getContext('2d');
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const t = w.tiles[j * N + i]; if (t <= WATER) { mx.fillStyle = t === DEEP ? 'rgb(255,150,60)' : 'rgb(240,96,30)'; mx.fillRect(i, j, 1, 1); } }
    c.lava = m;
  }
  return c;
}

export function renderMinimap(w) {
  const c = canvas(N, N), x = c.getContext('2d');
  const TC = tileColors(w.floor);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { x.fillStyle = TC[w.tiles[j * N + i]][0]; x.fillRect(i, j, 1, 1); }
  x.fillStyle = w.floor === 2 ? 'rgba(20,14,16,.6)' : 'rgba(20,60,50,.55)';
  for (const o of w.objects) if (o.type === 'tree') x.fillRect((o.x / T) | 0, (o.y / T) | 0, 1, 1);
  return c;
}
