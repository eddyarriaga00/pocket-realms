/* PocketRealms: the world. One seeded island, the same for every player (that is what makes it shared).
   128 x 128 tiles of 16 px. The north is frozen; the Hollow comes from there. */
import { canvas } from './art.js';

export const T = 16, N = 128;
export const DEEP = 0, WATER = 1, SHORE = 2, GRASS = 3, FOREST = 4, SNOW = 5, STONE = 6;
export const TILE_NAMES = ['Deep water', 'Water', 'Shore', 'Meadow', 'Pinewood', 'Frostfield', 'Crag'];
export const TILE_COLORS = [
  ['#27497d', '#2c5188'], ['#33619b', '#3a6ba6'], ['#c9cfb4', '#bcc4a6'], ['#4e9a6c', '#56a473'],
  ['#3d805c', '#367653'], ['#dce8f4', '#d0deee'], ['#848fa3', '#7a8599'],
];
export const solidTile = t => t <= WATER;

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

export function genWorld(seed) {
  const tiles = new Uint8Array(N * N), r = rng(seed);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = i / N - 0.5, dy = j / N - 0.52, d = Math.sqrt(dx * dx + dy * dy) * 2;
    const h = fbm(i / 24, j / 24, seed) * 1.05 - d * d * 0.95 + 0.22;
    const m = fbm(i / 16 + 40, j / 16, seed + 9);
    const north = 1 - j / N;
    let t;
    if (h < 0.17) t = DEEP; else if (h < 0.235) t = WATER; else if (h < 0.27) t = SHORE;
    else if (h > 0.74) t = STONE;
    else if (h + north * 0.55 > 0.86) t = SNOW;
    else if (m > 0.55) t = FOREST; else t = GRASS;
    tiles[j * N + i] = t;
  }
  // spawn: the grass tile nearest the middle
  let spawn = null, best = 1e9;
  for (let j = 30; j < N - 20; j++) for (let i = 20; i < N - 20; i++) {
    const t = tiles[j * N + i]; if (t !== GRASS) continue;
    let ok = true; for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2; a++) if (tiles[(j + b) * N + i + a] !== GRASS && tiles[(j + b) * N + i + a] !== FOREST) { ok = false; break; }
    const d = (i - N / 2) ** 2 + (j - N * 0.56) ** 2; if (ok && d < best) { best = d; spawn = { x: i * T + 8, y: j * T + 8 }; }
  }
  const objects = [], grid = Array.from({ length: N * N }, () => []);
  const add = o => { objects.push(o); grid[((o.y / T) | 0) * N + ((o.x / T) | 0)].push(o); return o; };
  add({ type: 'shrine', x: spawn.x, y: spawn.y - 4, r: 7, solid: true });
  add({ type: 'bell', x: spawn.x + 30, y: spawn.y - 10, r: 4, solid: true });
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const t = tiles[j * N + i], x = i * T + 3 + r() * 10, y = j * T + 4 + r() * 10, p = r();
    if (Math.hypot(x - spawn.x, y - spawn.y) < 96) continue;
    const snowy = t === SNOW;
    if ((t === FOREST && p < 0.22) || (t === GRASS && p < 0.045) || (snowy && p < 0.12)) add({ type: 'tree', x, y, r: 4, solid: true, hp: 4, max: 4, snowy, v: (r() * 4) | 0 });
    else if ((t === GRASS && p < 0.085) || (t === FOREST && p < 0.27)) add({ type: 'bush', x, y, r: 4, solid: true, berries: 3, regrow: 0 });
    else if ((t === GRASS && p < 0.11) || (snowy && p < 0.17) || (t === STONE && p < 0.2) || (t === SHORE && p < 0.04)) { const ore = t === STONE ? r() < 0.45 : snowy && r() < 0.12; add({ type: 'rock', x, y, r: 5, solid: true, hp: ore ? 6 : 5, max: ore ? 6 : 5, snowy: snowy || t === STONE, ore }); }
  }
  return { seed, tiles, objects, grid, spawn, add, tileAt: (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T); return i < 0 || j < 0 || i >= N || j >= N ? DEEP : tiles[j * N + i]; } };
}

const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const RGB = TILE_COLORS.map(p => p.map(hex));

/* The ground is painted once into one big canvas: tile edges are jittered so biomes meet in organic, pixel-y lines. */
export function renderGround(w) {
  const S = N * T, c = canvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, s = w.seed;
  // work in 2x2 blocks: chunkier edges, a quarter of the noise
  for (let by = 0; by < S / 2; by++) for (let bx = 0; bx < S / 2; bx++) {
    const px = bx * 2, py = by * 2;
    const jx = Math.floor((hash(bx, by, s + 3) - 0.5) * 6 + (vnoise(px / 9, py / 9, s + 5) - 0.5) * 10);
    const jy = Math.floor((hash(bx, by, s + 4) - 0.5) * 6 + (vnoise(px / 9 + 50, py / 9, s + 5) - 0.5) * 10);
    const tx = Math.min(N - 1, Math.max(0, (px + jx) >> 4)), ty = Math.min(N - 1, Math.max(0, (py + jy) >> 4));
    const t = w.tiles[ty * N + tx];
    const tone = vnoise(px / 5, py / 5, s + t) > 0.5 ? 1 : 0;
    const [R, G, B] = RGB[t][tone];
    for (let q = 0; q < 4; q++) {
      const X = px + (q & 1), Y = py + (q >> 1), h = hash(X, Y, s), v = h > 0.985 ? 14 : h < 0.012 ? -12 : 0;
      const i = (Y * S + X) * 4; d[i] = R + v; d[i + 1] = G + v; d[i + 2] = B + v; d[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  // details
  const r = rng(s + 77);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const t = w.tiles[j * N + i], X = i * T, Y = j * T;
    for (let k = 0; k < 3; k++) {
      const a = X + 2 + r() * 12 | 0, b = Y + 2 + r() * 12 | 0, p = r();
      if (t === GRASS || t === FOREST) {
        x.fillStyle = t === GRASS ? '#6dba86' : '#4c9468';
        if (p < 0.6) { x.fillRect(a, b, 1, 2); x.fillRect(a + 2, b, 1, 2); x.fillRect(a + 1, b + 1, 1, 1); }
        else if (t === GRASS && p < 0.68) { x.fillStyle = ['#f2e6a0', '#f4b6c8', '#b9d4ff'][(p * 100) % 3 | 0]; x.fillRect(a, b, 1, 1); }
      } else if (t === SNOW) { if (p < 0.5) { x.fillStyle = '#f6fbff'; x.fillRect(a, b, 2, 1); } else if (p < 0.6) { x.fillStyle = '#b7cbe2'; x.fillRect(a, b, 3, 1); } }
      else if (t === STONE) { if (p < 0.5) { x.fillStyle = '#69748a'; x.fillRect(a, b, 3, 1); x.fillRect(a + 2, b + 1, 1, 1); } }
      else if (t === WATER || t === DEEP) { if (p < 0.35) { x.fillStyle = t === WATER ? '#5a8bc6' : '#3a62a0'; x.fillRect(a, b, 4, 1); } }
      else if (t === SHORE) { if (p < 0.4) { x.fillStyle = '#a7ae94'; x.fillRect(a, b, 1, 1); } }
    }
    // a lip where land drops into water below it
    if (t <= WATER && j > 0 && w.tiles[(j - 1) * N + i] > WATER) {
      x.fillStyle = '#1f3c66'; x.fillRect(X, Y, T, 3); x.fillStyle = '#8fb8e6';
      for (let q = 0; q < T; q += 3) if (r() < 0.6) x.fillRect(X + q, Y + 3, 2, 1);
    }
  }
  return c;
}

export function renderMinimap(w) {
  const c = canvas(N, N), x = c.getContext('2d');
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { x.fillStyle = TILE_COLORS[w.tiles[j * N + i]][0]; x.fillRect(i, j, 1, 1); }
  x.fillStyle = 'rgba(20,60,50,.55)';
  for (const o of w.objects) if (o.type === 'tree') x.fillRect((o.x / T) | 0, (o.y / T) | 0, 1, 1);
  return c;
}
