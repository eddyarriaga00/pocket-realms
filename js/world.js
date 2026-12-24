import {buildingDoor, objectHit} from './footprints.js';
import {settlements} from './settlements.js';
import {buildSites} from './relay-sites.js';
/* PocketRealms: the world. Each floor is one seeded island, the same for every player (that is what makes it shared).
   498 x 498 tiles of 16 px. Floor 1, Frostmere: the north is frozen; the Hollow comes from there.
   Floor 2, Ashgrove: the same tile kinds wear a burnt skin. Water is lava, snow is ash, crags are basalt. */
import { canvas } from './art.js';
// a boulder is as solid as it looks: the same hash the renderer sizes it with gives its footing here
const rockR = (x, y) => { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return Math.round(16 * 0.56 * (0.55 + (h - Math.floor(h)) * 0.45)); };

export const T = 16, N = 498;

// Raw world coordinates in pixels. Unlike player interaction queries this
// includes scenery masked by a chapter. The visitor can stop at the first hit.
export function someInBox(world,x,y,rx,ry,visit){
  const left=Math.max(0,Math.floor((x-rx)/T)), right=Math.min(N-1,Math.floor((x+rx)/T));
  const top=Math.max(0,Math.floor((y-ry)/T)), bottom=Math.min(N-1,Math.floor((y+ry)/T));
  for(let row=top;row<=bottom;row++){
    const start=row*N;
    for(let i=start+left;i<=start+right;i++){
      const cell=world.grid[i];
      for(let j=0;j<cell.length;j++){
        const o=cell[j];
        if(!o.gone && Math.abs(o.x-x)<=rx && Math.abs(o.y-y)<=ry && visit(o))return true;
      }
    }
  }
  return false;
}
const leafy=/tree|pine|oak|birch|willow|rock/;
export function clearOfProps(world,x,y,rx,ry){
  return !someInBox(world,x,y,rx,ry,o=>
    Math.abs(o.x-x)<rx && Math.abs(o.y-y)<ry && (o.solid||leafy.test(o.type||'')));
}
export const DEEP = 0, WATER = 1, SHORE = 2, GRASS = 3, FOREST = 4, SNOW = 5, STONE = 6;
export { TILE_NAMES, FLOORS } from './floors.js';
export const TILE_COLORS = [
  ['#27497d', '#2c5188'], ['#33619b', '#3a6ba6'], ['#c8b4a6', '#bba697'], ['#4e9a6c', '#56a473'],
  ['#3d805c', '#367653'], ['#d2deec', '#c6d4e6'], ['#848fa3', '#7a8599'],
];
export const solidTile = t => t <= WATER;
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
function* coreWorld(seed, floor) {
  const N = 352;
  const tiles = new Uint8Array(N * N), biome = new Uint8Array(N * N), r = rng(seed), hf = new Float32Array(N * N), tf = new Float32Array(N * N), mf = new Float32Array(N * N);
  const sm = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (!i && !(j%8)) yield 1+Math.floor(4*j/N);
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
  // Marshes only use the first two rings. Check the twelve neighbours
  // directly instead of flooding every tile and queuing each water cell.
  yield 5;
  // A three-cell ocean border guarantees every land lookup is in bounds.
  const wet=k=>tiles[k]<=WATER;
  const byWater=k=>wet(k-1)||wet(k+1)||wet(k-N)||wet(k+N)||
    wet(k-2)||wet(k+2)||wet(k-2*N)||wet(k+2*N)||
    wet(k-N-1)||wet(k-N+1)||wet(k+N-1)||wet(k+N+1);
  for(let j=0;j<N;j++){
    if(!(j%16))yield 5+Math.floor(2*j/N);
    for(let i=0;i<N;i++){
      const k=j*N+i,t=tiles[k];
      if(t<=WATER)biome[k]=BIOME.SEA;
      else if(t===SHORE)biome[k]=BIOME.SHORE;
      else if(t===STONE)biome[k]=BIOME.CRAG;
      else if(t===SNOW)biome[k]=mf[k]>.53?BIOME.FROZEN:BIOME.FROST;
      else if(t===FOREST){
        const grove=fbm(i/19+120,j/19,seed+61);
        biome[k]=grove<.42?BIOME.AUTUMN:grove>.56?BIOME.BLOSSOM:BIOME.PINE;
      }else if(mf[k]>.4&&byWater(k))biome[k]=BIOME.MARSH;
      else if(tf[k]>.6&&mf[k]<.4)biome[k]=BIOME.STEPPE;
      else biome[k]=fbm(i/14+160,j/14,seed+71)>.58?BIOME.FLOWER:BIOME.MEADOW;
    }
  }
  yield 7;
  // spawn: the meadow tile nearest the middle that has open ground round it, well clear of the mountains and the water
  // and, for the city round it, land (or rock or a pond, which get built over) for 33 tiles every way
  const landish = k => tiles[k] > SHORE || (tiles[k] === WATER && hf[k] >= 0.235), cityLand = (i, j) => { let n = 0, m = 0; for (let b = -33; b <= 33; b += 3) for (let a = -33; a <= 33; a += 3) { const x = i + a, y = j + b; m++; if (x > 2 && y > 2 && x < N - 3 && y < N - 3 && landish(y * N + x)) n++; } return n / m; };
  let spawn = null, best = 1e9;
  for (const [clear, need] of [[9, 0.97], [5, 0.93], [5, 0.85], [0, 0]]) { if (spawn) break;
    for (let j = 30; j < N - 20; j++) for (let i = 20; i < N - 20; i++) {
      const t = tiles[j * N + i]; if (t !== GRASS) continue;
      let ok = true; for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2; a++) if (tiles[(j + b) * N + i + a] !== GRASS && tiles[(j + b) * N + i + a] !== FOREST) { ok = false; break; }
      for (let b = -clear; b <= clear && ok; b += 3) for (let a = -clear; a <= clear; a += 3) { const q = tiles[(j + b) * N + i + a]; if (q === STONE || (q <= WATER && Math.abs(a) < 6 && Math.abs(b) < 6)) { ok = false; break; } }
      const d = (i - N / 2) ** 2 + (j - N * 0.56) ** 2; if (ok && d < best && (!need || cityLand(i, j) >= need)) { best = d; spawn = { x: i * T + 8, y: j * T + 8 }; }
    } }
  yield 8;
  const objects = [], empty=Object.freeze([]), grid = new Array(N*N).fill(empty);
  function bucket(k){
    if(grid[k]===empty)grid[k]=[];
    return grid[k];
  }
  const add = o => { objects.push(o); bucket(((o.y / T) | 0) * N + ((o.x / T) | 0)).push(o); return o; };
  add({ type: 'shrine', x: spawn.x, y: spawn.y - 4, r: 7, solid: true });
  add({ type: 'bell', x: spawn.x + 30, y: spawn.y - 10, r: 4, solid: true });
  add({ type: 'gate', x: spawn.x - 36, y: spawn.y - 12, r: 6, solid: true });
  add({ type: 'qboard', x: spawn.x + 36, y: spawn.y + 26, r: 6, solid: true });
  // the city: a 3 x 3 grid of blocks round the plaza, two-lane streets with parking either side, sidewalks round every block.
  // The town's buildings stand on the blocks round the plaza (agency tower north, hotel west, workshop east, store south,
  // a row of houses south-west), the rest are offices, shops and towers, and a park. Rock and lakes inside it are built over.
  const road = new Uint8Array(N * N), lot = new Uint8Array(N * N), si = (spawn.x / T) | 0, sj = (spawn.y / T) | 0;
  const PITCH = 19, HB = 6, SW = 2, EXT = 31; // block half-size, sidewalk width, reach of the outer streets from the plaza
  const city = { si, sj, PITCH, HB, SW, EXT, streets: [-28, -9, 10, 29], blocks: [] }; // street centre lines (tile edges) from si / sj
  const town = { x: spawn.x, y: spawn.y, r: EXT * T, houses: [], city };
  for (let j = sj - EXT - 2; j <= sj + EXT + 2; j++) for (let i = si - EXT - 2; i <= si + EXT + 2; i++) { if (i < 3 || j < 3 || i > N - 4 || j > N - 4) continue; const k = j * N + i;
    if (tiles[k] === STONE || (tiles[k] === WATER && hf[k] >= 0.235)) { tiles[k] = GRASS; biome[k] = BIOME.MEADOW; } } // build over rock, rivers and ponds; the sea stays
  for (let j = sj - EXT - 9; j <= sj + EXT + 9; j++) for (let i = si - EXT - 9; i <= si + EXT + 9; i++) { if (i < 3 || j < 3 || i > N - 4 || j > N - 4) continue; const k = j * N + i; // no snowdrifts against the city's kerbs
    if (tiles[k] === SNOW && floor === 1) { tiles[k] = GRASS; biome[k] = BIOME.MEADOW; } }
  const landT = (i, j) => i > 2 && j > 2 && i < N - 3 && j < N - 3 && tiles[j * N + i] >= GRASS && tiles[j * N + i] !== STONE;
  const cell = d => { const b = Math.round(d / PITCH), o = d - b * PITCH; return Math.abs(b) <= 1 && Math.abs(o) <= HB ? [b, o] : null; }; // which block (and where in it) a row or column is
  for (let dj = -EXT; dj <= EXT; dj++) for (let di = -EXT; di <= EXT; di++) { const i = si + di, j = sj + dj; if (!landT(i, j)) continue; const k = j * N + i, cx = cell(di), cy = cell(dj);
    if (!cx || !cy) { road[k] = 3; lot[k] = 1; continue; } // asphalt
    if (Math.abs(cx[1]) > HB - SW || Math.abs(cy[1]) > HB - SW) { road[k] = 4; lot[k] = 1; continue; } // sidewalk
    lot[k] = 1; if (!cx[0] && !cy[0]) road[k] = 2; } // the plaza is paved; other blocks are built on (the park opens its own ground below)
  for (let dj = -EXT - 2; dj <= EXT + 2; dj++) for (let di = -EXT - 2; di <= EXT + 2; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) <= EXT) continue; const i = si + di, j = sj + dj; if (!landT(i, j)) continue; road[j * N + i] = 4; lot[j * N + i] = 1; } // a sidewalk all round the outside
  const ROT = [0, -Math.PI / 2, Math.PI, Math.PI / 2], fill = (i0, j0, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = i0 + a, j = j0 + b; if (!landT(i, j)) continue; lot[j * N + i] = 2; add({ type: 'block', x: i * T + 8, y: j * T + 8, r: 8.6, solid: true }); } };
  // a building of the city kit, sized to the tiles it stands on; face: 0 door to the south, 1 west, 2 north, 3 east
  const SIZE = { 'commercial/building-skyscraper-d': [1.28, 1.39, 5], 'commercial/building-skyscraper-b': [1.36, 1.36, 5], 'commercial/building-skyscraper-c': [1.28, 1.39, 5], 'commercial/building-skyscraper-e': [1.29, 1.24, 5], 'commercial/building-skyscraper-a': [1.36, 1.36, 5],
    'commercial/building-n': [2.32, 1.82, 3.8], 'commercial/building-j': [2.08, 1.34, 3.9], 'commercial/building-k': [2.08, 0.94, 3.9], 'commercial/building-l': [1.37, 1.4, 4.6], 'commercial/building-m': [1.24, 1.24, 4.6], 'commercial/building-i': [1.24, 1.3, 4.6], 'commercial/building-e': [1.64, 1.01, 4.6],
    'commercial/building-a': [0.88, 0.94, 4.6], 'commercial/building-b': [0.97, 0.94, 4.6], 'commercial/building-c': [0.88, 1.09, 4.6], 'commercial/building-d': [0.84, 0.9, 4.6], 'commercial/building-f': [0.84, 1.03, 4.6], 'commercial/building-g': [0.97, 0.92, 4.6], 'commercial/building-h': [0.88, 1.01, 4.6],
    'industrial/building-c': [1.88, 2.11, 4], 'industrial/building-a': [2.08, 1.24, 3.8], 'industrial/building-g': [1.68, 1.28, 4], 'industrial/water-tower': [0.85, 0.83, 3.4] };
  const SUB = ['building-type-a', 'building-type-b', 'building-type-c', 'building-type-d', 'building-type-e', 'building-type-f', 'building-type-g', 'building-type-h', 'building-type-k', 'building-type-m', 'building-type-o', 'building-type-q'];
  const place = (model, cx, cy, face, sc) => { const z = SIZE[model] || [1.3, 1.1, sc], k = sc || z[2], fw = Math.ceil(z[0] * k - 0.3), fd = Math.ceil(z[1] * k - 0.3), w = face & 1 ? fd : fw, h = face & 1 ? fw : fd, i0 = Math.round(cx - w / 2), j0 = Math.round(cy - h / 2);
    return { model, k, w, h, i0, j0, x: (i0 + w / 2) * T, y: (j0 + h / 2) * T, face, rot: ROT[face] }; };
  const HOUSES = [['guild', 0, -1, 0, 'commercial/building-skyscraper-d'], ['inn', -1, 0, 3, 'commercial/building-n'], ['smith', 1, 0, 1, 'industrial/building-c'], ['store', 0, 1, 2, 'commercial/building-e'], ['tower', 1, -1, 0, 'industrial/water-tower']];
  const homeAt = [[-1, 1, -2.4, -2.4, 2], [-1, 1, 2.4, -2.4, 2], [-1, 1, -2.4, 2.4, 0], [-1, 1, 2.4, 2.4, 0]];
  const mkHouse = (kind, P, n) => { const hs = { type: 'house', kind, rect: [P.i0, P.j0, P.w, P.h], x: P.x, y: P.y, w: P.face & 1 ? P.h : P.w, h: P.face & 1 ? P.w : P.h, face: P.face, r: 0, solid: false, n, model: P.model, k: P.k };
    hs.door = buildingDoor(hs,T);
    if (!landT(P.i0 + (P.w >> 1), P.j0 + (P.h >> 1))) return; town.houses.push(hs); fill(P.i0, P.j0, P.w, P.h); add(hs); };
  let hn = 0; for (const [kind, bx, by, face, model] of HOUSES) { const cx = si + bx * PITCH + 0.5, cy = sj + by * PITCH + 0.5; mkHouse(kind, place(model, cx + (kind === 'tower' ? 2.25 : 0), cy + (kind === 'tower' ? 2.25 : kind === 'store' ? -1.8 : 0), face), hn++); }
  for (const [bx, by, ox, oy, face] of homeAt) { const m = 'suburban/' + SUB[(r() * SUB.length) | 0]; mkHouse('home', place(m, si + bx * PITCH + 0.5 + ox, sj + by * PITCH + 0.5 + oy, face, 3.1), hn++); }
  // the other blocks: offices and shops, a tower now and then, and one park
  const FILL = ['commercial/building-a', 'commercial/building-b', 'commercial/building-c', 'commercial/building-d', 'commercial/building-f', 'commercial/building-g', 'commercial/building-h'];
  const BIG = ['commercial/building-skyscraper-a', 'commercial/building-skyscraper-b', 'commercial/building-skyscraper-c', 'commercial/building-skyscraper-e', 'commercial/building-j', 'commercial/building-l', 'commercial/building-m', 'commercial/building-i'];
  const bldg = P => { if (!landT(P.i0 + (P.w >> 1), P.j0 + (P.h >> 1))) return; fill(P.i0, P.j0, P.w, P.h); add({ type: 'bldg', model: P.model, k: P.k, rect: [P.i0, P.j0, P.w, P.h], x: P.x, y: P.y, face: P.face, r: 0, solid: false }); };
  const Q = [[-2.25, -2.25, 2], [2.25, -2.25, 2], [-2.25, 2.25, 0], [2.25, 2.25, 0]], small = (cx, cy, [a, b, f]) => bldg(place(FILL[(r() * FILL.length) | 0], cx + a, cy + b, f, 3.92));
  for (const [bx, by] of [[-1, -1], [1, 1], [1, -1]]) { const cx = si + bx * PITCH + 0.5, cy = sj + by * PITCH + 0.5, role = bx === 1 && by === 1 ? 'park' : bx === 1 ? 'tower' : 'civic';
    city.blocks.push({ bx, by, role });
    if (role === 'park') { for (let b = -HB + SW; b <= HB - SW; b++) for (let a = -HB + SW; a <= HB - SW; a++) { const k = (sj + by * PITCH + b) * N + si + bx * PITCH + a; if (!landT(si + bx * PITCH + a, sj + by * PITCH + b)) continue; lot[k] = 0; road[k] = !a || !b ? 4 : 0; } // grass, crossed by two paths
      if (landT(cx | 0, cy | 0)) add({ type: 'well', x: cx * T, y: cy * T, r: 18, solid: true, fountain: true });
      for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) if (landT((cx + a) | 0, (cy + b) | 0)) add({ type: 'tree', x: (cx + a) * T, y: (cy + b) * T, r: 4, solid: true, hp: 4, max: 4, v: (r() * 4) | 0, kind: r() < 0.5 ? 'oak' : 'blossom', oak: true });
      continue; }
    if (role === 'tower') { for (const q of Q.slice(0, 3)) small(cx, cy, q); continue; }
    if (role === 'civic') { [['school', 'commercial/building-c'], ['library', 'commercial/building-f'], ['police', 'commercial/building-d'], ['hospital', 'commercial/building-h']].forEach(([kind, m], i) => { const [a, b, f] = Q[i]; mkHouse(kind, place(m, cx + a, cy + b, f, 3.92), hn++); }); continue; } // the Academy, the Library, the Police and the Hospital // the water tower has the fourth corner
    if (r() < 0.55) bldg(place(BIG[(r() * BIG.length) | 0], cx, cy, r() < 0.5 ? 0 : 3)); else for (const q of Q) small(cx, cy, q); }
  { const cx = si + 0.5, cy = sj + PITCH + 0.5; for (const a of [-2.25, 2.25]) bldg(place(FILL[(r() * FILL.length) | 0], cx + a, cy + 2.6, 0, 3.4)); } // behind the store
  const cityLots = objects.filter(o => o.rect);
  // street furniture: a light in the middle of each side of every block, traffic lights on the corners by the crossings
  let lampN = 0; for (let by = -1; by <= 1; by++) for (let bx = -1; bx <= 1; bx++) { const cx = si + bx * PITCH, cy = sj + by * PITCH;
    for (const [a, b, f] of [[0, -HB, 2], [0, HB, 0], [-HB, 0, 1], [HB, 0, 3]]) { const i = cx + a, j = cy + b; if (landT(i, j) && lot[j * N + i] !== 2) add({ type: 'lamppost', x: i * T + 8, y: j * T + 8, r: 3, solid: true, n: lampN++, city: true, face: f }); }
    // benches, drinks machines, bins, hydrants and the odd bus shelter along the kerb, either side of the light
    if (bx || by) for (const [a, b, f] of [[0, -HB, 2], [0, HB, 0], [-HB, 0, 1], [HB, 0, 3]]) for (const off of [-3, 3]) { const u = a ? 0 : off, v = a ? off : 0, i = cx + a + u, j = cy + b + v; if (!landT(i, j) || lot[j * N + i] === 2) continue;
      const q = r(), kind = q < 0.1 && off < 0 ? 'bus' : q < 0.28 ? 'bench' : q < 0.44 ? 'vend' : q < 0.54 ? 'bin' : q < 0.62 ? 'hydrant' : q < 0.68 ? 'bollards' : null;
      if (!kind) { add({ type: 'tree', x: i * T + 8, y: j * T + 8, r: 4, solid: true, hp: 4, max: 4, v: (r() * 4) | 0, kind: r() < 0.6 ? 'blossom' : 'oak', oak: true, street: true }); continue; } // a street tree, sakura more often than not
      add({ type: 'furn', kind, x: i * T + 8, y: j * T + 8, r: kind === 'bus' ? 0 : 3, solid: kind !== 'bus', face: f, n: (r() * 8) | 0 }); }
    for (const [a, b] of [[-HB, -HB], [HB, HB]]) { const i = cx + a, j = cy + b; if (landT(i, j) && lot[j * N + i] !== 2) add({ type: 'tlight', x: i * T + 8, y: j * T + 8, r: 3, solid: true, face: a < 0 ? 1 : 3 }); } }
  // parked cars along the kerbs, nose to tail, gaps between
  const CARS = ['sedan', 'sedan-sports', 'suv', 'suv-luxury', 'van', 'hatchback-sports', 'taxi', 'truck', 'police'];
  for (const sc of city.streets) for (const vert of [0, 1]) for (const side of [-1, 1]) for (let d = -EXT + 2; d <= EXT - 2; d += 3.4) {
    if (city.streets.some(q => Math.abs(d - q) < 4.2) || r() > 0.42) continue; // keep the crossings clear
    const lat = sc + side * 2.45, x = (vert ? si + lat : si + d) * T, y = (vert ? sj + d : sj + lat) * T, i = (x / T) | 0, j = (y / T) | 0; if (!landT(i, j) || road[j * N + i] !== 3) continue;
    const yaw = vert ? (side < 0 ? 0 : Math.PI) : (side < 0 ? -Math.PI / 2 : Math.PI / 2), model = CARS[(r() * CARS.length) | 0], hue = model === 'taxi' ? 4.712 : r() < 0.5 ? 0 : (r() * 6.283); // taxis: sakura pink, never the kit's yellow
    add({ type: 'car', lootId:'park/'+x+'/'+y, model, x, y, yaw, hue, r: 0, solid: false });
    for (const s2 of [-0.75, 0.75]) add({ type: 'block', x: x + (vert ? 0 : s2 * T), y: y + (vert ? s2 * T : 0), r: 9.5, solid: true, car: true }); }
  for (const [a, b, v] of [[-4, 2, 0], [4, -3, 1]]) if (landT(si + a, sj + b)) add({ type: 'stall', x: (si + a) * T + 8, y: (sj + b) * T + 8, r: 7, solid: true, v, truck: true });
  // Greater Aozora: the island is three times the size it was, and the city is no longer the only place on it. Up to four
  // small towns stand out on open ground (a main street, two rows of houses, a corner shop, lights, parked cars), each
  // joined to the nearest end of a city street by a two-lane road that winds round the lakes and cuts through the crags.
  const hamlets = []; town.hamlets = hamlets;
  { const HW = 12, HH = 9, free = (ci, cj) => { let bad = 0; for (let b = -HH - 2; b <= HH + 2; b++) for (let a = -HW - 2; a <= HW + 2; a++) { const i = ci + a, j = cj + b, k = j * N + i; if (lot[k] || road[k] || !landish(k)) return false; if (!landT(i, j)) bad++; } return bad < 150; }; // rock and ponds get built over, as in the city; the sea does not
    const cand = []; for (let k = 0; k < 20; k++) for (let d = 150; d >= 72; d -= 6) { const an = k / 20 * Math.PI * 2 + 0.2, ci = Math.round(si + Math.cos(an) * d), cj = Math.round(sj + Math.sin(an) * d); if (ci < HW + 6 || cj < HH + 6 || ci > N - HW - 7 || cj > N - HH - 7) continue; if (free(ci, cj)) { cand.push([ci, cj, d]); break; } }
    const pick = []; while (pick.length < 4 && cand.length) { let bi = -1, bv = -1; cand.forEach((c, n) => { const v = pick.length ? Math.min(...pick.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))) : c[2]; if (v > bv) { bv = v; bi = n; } }); if (pick.length && bv < 58) break; pick.push(cand.splice(bi, 1)[0]); }
    const NAMES = { sea: ['Port Minato', 'Shiosai'], snow: ['Yukimura', 'Shirogane'], wood: ['Komorebi', 'Midoriya'], field: ['Hoshigaoka', 'Kazemachi', 'Hinata', 'Asagiri'] }, usedN = new Set();
    for (const [ci, cj] of pick) { let sea = 0, snow = 0, wood = 0; for (let b = -22; b <= 22; b += 2) for (let a = -22; a <= 22; a += 2) { const i = ci + a, j = cj + b; if (i < 0 || j < 0 || i >= N || j >= N) { sea++; continue; } const t = tiles[j * N + i]; if (t <= WATER && hf[j * N + i] < 0.235) sea++; else if (t === SNOW) snow++; else if (t === FOREST) wood++; }
      const kind = sea > 22 ? 'sea' : snow > 120 ? 'snow' : wood > 200 ? 'wood' : 'field', name = [...NAMES[kind], ...NAMES.field, 'Tsubame'].find(q => !usedN.has(q)); usedN.add(name);
      const H = { name, kind, i: ci, j: cj, x: (ci + 0.5) * T, y: (cj + 0.5) * T, r: HW + 2 }; hamlets.push(H);
      for (let b = -HH; b <= HH; b++) for (let a = -HW; a <= HW; a++) { const k = (cj + b) * N + ci + a; tiles[k] = kind === 'snow' ? SNOW : GRASS; biome[k] = kind === 'snow' ? BIOME.FROST : kind === 'wood' ? BIOME.BLOSSOM : BIOME.MEADOW; lot[k] = 1; } // the snow town keeps its snow, the wood town its blossom
      for (let a = -HW; a <= HW; a++) for (let b = -2; b <= 2; b++) road[(cj + b) * N + ci + a] = Math.abs(b) === 2 ? 4 : 3; // main street, three tiles of asphalt between two sidewalks
      for (let b = -HH + 1; b <= HH - 1; b++) for (const a of [-1, 0]) if (Math.abs(b) > 2) road[(cj + b) * N + ci + a] = 4; // a paved lane across the middle
      const shopAt = (r() * 4) | 0; let n = 0;
      for (const side of [-1, 1]) for (const a of [-9, -4, 4.5, 9.5]) { const cx = ci + a + 0.5, cy = cj + side * 5.6 + 0.5, face = side < 0 ? 0 : 2, shop = n++ === shopAt;
        const P = place(shop ? FILL[(r() * FILL.length) | 0] : 'suburban/' + SUB[(r() * SUB.length) | 0], cx, cy, face, shop ? 3.6 : 3.1), n0 = objects.length; bldg(P); const B = objects[objects.length - 1]; if (objects.length > n0 && B.type === 'bldg') { B.ham = hamlets.length - 1; if (shop) { B.shop = ['cafe', 'ramen', 'boutique', 'gym'][(hamlets.length - 1) % 4]; H.shop = B.shop; B.town = name; } } } // the houses are homes; the corner shop is a place you can walk into
      for (const [a, b, f] of [[-8, -2, 2], [0, -2, 2], [8, -2, 2], [-5, 2, 0], [5, 2, 0], [-HW, 2, 0], [HW, -2, 2]]) add({ type: 'lamppost', x: (ci + a) * T + 8, y: (cj + b) * T + 8, r: 3, solid: true, n: lampN++, city: true, face: f });
      for (const [a, b, f, kind] of [[-3, -2, 2, 'bench'], [3, 2, 0, 'vend'], [-10, 2, 0, 'bin'], [10, -2, 2, 'bench'], [6, -2, 2, 'hydrant']]) add({ type: 'furn', kind, x: (ci + a) * T + 8, y: (cj + b) * T + 8, r: 3, solid: true, face: f, n: (r() * 8) | 0 });
      for (const [a, b] of [[-6, -2], [2, 2], [-2, 2], [11, 2], [-11, -2]]) add({ type: 'tree', x: (ci + a) * T + 8, y: (cj + b) * T + 8, r: 4, solid: true, hp: 4, max: 4, v: (r() * 4) | 0, kind: r() < 0.6 ? 'blossom' : 'oak', oak: true, street: true });
      for (const [a, side] of [[-7, -1], [3, 1], [7.5, -1]]) { if (r() < 0.25) continue; const x = (ci + a) * T, y = (cj + 0.5 + side * 1.05) * T, model = CARS[(r() * (CARS.length - 1)) | 0], hue = model === 'taxi' ? 4.712 : r() < 0.5 ? 0 : r() * 6.283;
        add({ type: 'car', lootId:'park/'+x+'/'+y, model, x, y, yaw: side < 0 ? -Math.PI / 2 : Math.PI / 2, hue, r: 0, solid: false }); for (const s2 of [-0.75, 0.75]) add({ type: 'block', x: x + s2 * T, y, r: 9.5, solid: true, car: true }); }
      for (const side of [-1, 1]) for (const a of [-11.5, 11.5]) add({ type: 'bush', x: (ci + a) * T + 8, y: (cj + side * 7) * T + 8, r: 4, solid: true, berries: 3, regrow: 0 });
      add({ type: 'stall', x: (ci - 6.5) * T + 8, y: (cj + 3.3) * T + 8, r: 7, solid: true, v: hamlets.length % 2, truck: true, town: name, dish: kind === 'snow' ? 'hotpot' : kind === 'sea' ? 'squid' : hamlets.length % 2 ? 'dango' : 'soba' }); // the town's food truck, with a dish you only get here
    }
    // the roads: least-cost paths (turns cost, rock and water cost more, the deep sea is closed) from each town to the end of a city street
    const goal = new Map(); for (const sc of city.streets) for (const sd of [-1, 1]) { const o = sd * (EXT + 3) - (sd < 0 ? 1 : 0); if (landT(si + sc - 1, sj + o)) goal.set((sj + o) * N + si + sc - 1, [0, sd, sc]); if (landT(si + o, sj + sc - 1)) goal.set((sj + sc - 1) * N + si + o, [1, sd, sc]); }
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], pave = (i, j) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = i + a, y = j + b, k = y * N + x; if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || lot[k] === 2 || (road[k] && road[k] !== 4 && road[k] !== 1)) continue; if (tiles[k] === STONE || tiles[k] <= SHORE || tiles[k] === SNOW && false) { if (tiles[k] !== SHORE) { tiles[k] = GRASS; biome[k] = BIOME.MEADOW; } } road[k] = 3; lot[k] = lot[k] || 1; } };
    const step = k => { const t = tiles[k]; if (t === DEEP || (t === WATER && hf[k] < 0.2)) return 0; if (lot[k] === 2) return 0; return t === WATER ? 7 : t === STONE ? 5 : t === SHORE ? 2.2 : road[k] === 3 ? 0.5 : 1; };
    // Rasterize the road exclusions once per search. Leave one lane
    // open along the origin town and the city connection points.
    const blocked=new Uint8Array(N*N);
    function exclude(x,y,w,h){
      for(let j=Math.max(0,y-h);j<=Math.min(N-1,y+h);j++)
        blocked.fill(1,j*N+Math.max(0,x-w),j*N+Math.min(N,x+w+1));
    }
    // Reuse the route scratch space. Heap ties must retain the same
    // ordering: a changed road moves resources referenced by old saves.
    const dist=new Float32Array(N*N*4),from=new Int32Array(N*N*4);
    const costs=[],states=[];
    let length=0;
    function push(cost,state){
      let i=length++;
      while(i){
        const p=(i-1)>>1;
        if(costs[p]<=cost)break;
        costs[i]=costs[p];states[i]=states[p];i=p;
      }
      costs[i]=cost;states[i]=state;
    }
    function pop(){
      const cost=costs[--length],state=states[length];
      let i=0;
      for(;;){
        let c=2*i+1;
        if(c>=length)break;
        if(c+1<length&&costs[c+1]<costs[c])c++;
        if(costs[c]>=cost)break;
        costs[i]=costs[c];states[i]=states[c];i=c;
      }
      costs[i]=cost;states[i]=state;
    }
    let stage=8;
    for (const H of hamlets) { const toCity = Math.atan2(sj - H.j, si - H.i), west = Math.cos(toCity) < 0, s0 = H.j * N + H.i + (west ? -HW - 1 : HW + 1);
      yield ++stage;
      blocked.fill(0);
      exclude(si,sj,EXT+2,EXT+2);
      for(const k of goal.keys())blocked[k]=0;
      for(const town of hamlets){
        const pad=town===H?0:1;
        exclude(town.i,town.j,HW+pad,HH+pad);
      }
      dist.fill(1e9);from.fill(-1);
      length=0;
      const first=s0*4+(west?2:0);
      push(0,first);dist[first]=0;
      let end=-1,pops=0;
      while (length) {
        if(++pops%768===0)yield stage;
        const d=costs[0],st=states[0];pop();
        if(d>dist[st])continue;
        const k=st>>2,dir=st&3;
        if(goal.has(k)){end=st;break}
        const x=k%N,y=(k/N)|0;
        for(let nd=0;nd<4;nd++){
          if(((nd+2)&3)===dir)continue;
          const X=x+DX[nd],Y=y+DY[nd];
          if(X<4||Y<4||X>N-6||Y>N-6)continue;
          const nk=Y*N+X;
          if(blocked[nk])continue;
          const c0=step(nk),c1=step(nk+1),c2=step(nk+N);
          if(!c0||!c1||!c2)continue;
          const nd2=d+Math.max(c0,c1,c2)+(nd!==dir?4:0),ns=nk*4+nd;
          if(nd2<dist[ns]){
            dist[ns]=nd2;from[ns]=st;push(nd2,ns);
          }
        }
      }
      if (end < 0) continue; H.road = []; const g = goal.get(end >> 2);
      for (let st = end; st >= 0; st = from[st]) { const k = st >> 2; H.road.push(k); pave(k % N, (k / N) | 0); }
      { const [vert, sd, sc] = g; for (let o = EXT + 1; o <= EXT + 3; o++) for (const a of [-1, 0]) { const i = vert ? si + sd * o - (sd < 0 ? 1 : 0) * 0 : si + sc + a, j = vert ? sj + sc + a : sj + sd * o; if (landT(i, j) || tiles[j * N + i] === SHORE) { road[j * N + i] = 3; lot[j * N + i] = lot[j * N + i] || 1; } } } // through the city's outer sidewalk to the street
      pave(s0 % N, (s0 / N) | 0); pave(s0 % N, ((s0 / N) | 0) - 1); H.len = H.road.length;
      for (const k0 of H.road) { const x0 = k0 % N, y0 = (k0 / N) | 0; for (let b = -3; b <= 4; b++) for (let a = -3; a <= 4; a++) { const x = x0 + a, y = y0 + b, k = y * N + x; if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || tiles[k] !== STONE || lot[k] === 2 || (a - 0.5) ** 2 + (b - 0.5) ** 2 > 13) continue; tiles[k] = GRASS; biome[k] = BIOME.MEADOW; } } // open the cutting out, so the road runs through a valley and not a trench
    }
  }
  const ash = floor === 2;
  const TREE = [0, 0, 0.04, 0.006, 0.22, 0.17, 0.13, 0.05, 0.07, 0.24, 0.012, 0.012], BUSH = [0, 0, 0.04, 0.05, 0.05, 0.05, 0.04, 0.07, 0, 0.01, 0, 0.02], ROCK = [0, 0.04, 0.02, 0.01, 0.01, 0.012, 0.01, 0.015, 0.05, 0.02, 0.2, 0.06];
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    if(i===1&&!(j%16))yield 13;
    const t = tiles[j * N + i], bm = biome[j * N + i], x = i * T + 3 + r() * 10, y = j * T + 4 + r() * 10, p2 = r();
    // things stand in groves and outcrops with open ground between, not sprinkled evenly
    const grove = (Math.sin(i * 0.23 + 1.7) * Math.cos(j * 0.19 - 0.6) + Math.sin(i * 0.09 - j * 0.13 + 2.2)) * 0.5, p = r() / (grove > 0.25 ? 1.15 : grove > -0.2 ? 0.5 : 0.14);
    if (Math.hypot(x - spawn.x, y - spawn.y) < 96 || road[j * N + i] || lot[j * N + i]) continue;
    const snowy = t === SNOW && floor === 1;
    if (p < TREE[bm]) { const v = (r() * 4) | 0, kind = bm === BIOME.MEADOW ? (p2 < 0.45 ? 'birch' : 'oak') : bm === BIOME.FLOWER ? 'oak' : bm === BIOME.AUTUMN ? 'maple' : bm === BIOME.BLOSSOM ? 'blossom' : bm === BIOME.MARSH ? 'willow' : bm === BIOME.STEPPE ? 'birch' : 'pine';
      add({ type: 'tree', x, y, r: 4, solid: true, hp: 4, max: 4, snowy: snowy || (bm === BIOME.CRAG && floor === 1), v, kind, oak: kind !== 'pine', ember: ash, charred: ash && kind === 'pine' }); }
    else if (p < TREE[bm] + BUSH[bm]) add({ type: 'bush', x, y, r: 4, solid: true, berries: 3, regrow: 0, ember: ash });
    else if (p < TREE[bm] + BUSH[bm] + ROCK[bm]) { const ore = t === STONE ? p2 < 0.45 : t === SNOW && p2 < 0.12; add({ type: 'rock', x, y, r: rockR(x, y), solid: true, hp: ore ? 6 : 5, max: ore ? 6 : 5, snowy: snowy || (t === STONE && floor === 1), ore, basalt: ash }); }
    else if (ash && (t === SNOW || t === GRASS) && p2 < 0.015) add({ type: 'vent', x, y, r: 0, solid: false });
  }
  // the trial ground: a ring of standing stones on open land a walk from the shrine. Found by a fixed scan (no random numbers, so the rest of the world stays where it was)
  let trial = null;
  const open = (x, y) => { for (let b = -72; b <= 72; b += 16) for (let a = -72; a <= 72; a += 16) { const i = ((x + a) / T) | 0, j = ((y + b) / T) | 0; if (i < 2 || j < 2 || i >= N - 2 || j >= N - 2) return false; const t = tiles[j * N + i]; if (t !== GRASS && t !== FOREST && t !== SNOW && t !== STONE) return false; if (lot[j * N + i] || road[j * N + i]) return false; } return true; };
  for (let d = 230; d < 1400 && !trial; d += 24) for (let k = 0; k < 24 && !trial; k++) { /* past the city edge, where the city fills the near ring */ const an = k / 24 * Math.PI * 2 + d * 0.01, x = Math.round(spawn.x + Math.cos(an) * d), y = Math.round(spawn.y + Math.sin(an) * d * 0.8); if (open(x, y)) trial = { x, y }; }
  if (trial) {
    for (const o of objects) if (Math.hypot(o.x - trial.x, o.y - trial.y) < 86) { o.gone = true; o.solid = false; o.cleared = true; }
    add({ type: 'trial', x: trial.x, y: trial.y, r: 6, solid: true });
    for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2 + 0.3; add({ type: 'pillar', x: Math.round(trial.x + Math.cos(an) * 70), y: Math.round(trial.y + Math.sin(an) * 62), r: 4, solid: true, k }); }
  }
  // hidden caches: six small chests off the beaten track, on fixed spots so they never move
  const land = (x, y) => { for (const [a, b] of [[0, 0], [-12, 0], [12, 0], [0, -12], [0, 12]]) { const i = ((x + a) / T) | 0, j = ((y + b) / T) | 0; if (i < 2 || j < 2 || i >= N - 2 || j >= N - 2) return false; const t = tiles[j * N + i]; if (t <= SHORE) return false; } return true; };
  for (let k = 0, n = 0; k < 14 && n < 6; k++) { let done = false; for (let d = (k < 6 ? 360 : 300) + (k % 3) * 150; d < 950 && !done; d += 22) { const an = k / 6 * Math.PI * 2 + 0.55 + (k < 6 ? 0 : 0.52) + d * 0.004, x = Math.round(spawn.x + Math.cos(an) * d), y = Math.round(spawn.y + Math.sin(an) * d * 0.85); if (land(x, y) && (!trial || Math.hypot(x - trial.x, y - trial.y) > 110)) { for (const o of objects) if (Math.hypot(o.x - x, o.y - y) < 14) { o.gone = true; o.solid = false; o.cleared = true; } add({ type: 'cache', x, y, r: 4, solid: true, id: n++ }); done = true; } } }
  yield 14;
  // the tidy-up, after everything is placed (it draws no random numbers, so the island stays the same for everyone):
  // nothing wild grows through a parked car, a lamp post, a stall, a bench or a wall, no two trunks share a spot, and
  // kerbside furniture keeps a hand's width clear of the cars parked beside it
  const tidy = { wild: 0, twin: 0, wall: 0, paved: 0, kerb: 0, nudged: 0 };
  { const WILD = { tree: 1, rock: 1, bush: 1 }, HARD = { lamppost: 13, tlight: 13, furn: 15, stall: 30, shrine: 22, bell: 16, gate: 26, qboard: 16, well: 18, cache: 13, pillar: 10 }, KERB = { lamppost: 1, tlight: 1, furn: 1 };
    const drop = (o, why) => { o.gone = true; o.solid = false; o.cleared = true; tidy[why]++; };
    const around = (o, rad, fn) => { const i0 = (o.x / T) | 0, j0 = (o.y / T) | 0, c = Math.ceil(rad / T) + 1; for (let j = Math.max(0, j0 - c); j <= Math.min(N - 1, j0 + c); j++) for (let i = Math.max(0, i0 - c); i <= Math.min(N - 1, i0 + c); i++) for (const q of grid[j * N + i].slice()) if (q !== o && !q.gone) fn(q); };
    const move = (o, x, y) => { const a = grid[((o.y / T) | 0) * N + ((o.x / T) | 0)], k = a.indexOf(o); if (k >= 0) a.splice(k, 1); o.x = x; o.y = y; bucket(((y / T) | 0) * N + ((x / T) | 0)).push(o); };
    for (const o of objects.slice()) { if (o.gone) continue;
      if (o.type === 'car') { const c = Math.cos(o.yaw || 0), s2 = Math.sin(o.yaw || 0); // a car is a box: long along its heading (yaw 0 faces +y)
        around(o, 34, q => { const dx = q.x - o.x, dy = q.y - o.y, al = dx * s2 + dy * c, ac = dx * c - dy * s2; if (Math.abs(al) > 27 || Math.abs(ac) > 25) return;
          if (WILD[q.type] && (!q.street || Math.abs(ac) < 16)) return drop(q, q.street ? 'kerb' : 'wild'); /* a street tree planted on the parking bay goes too */
          if ((KERB[q.type] || q.street) && Math.abs(ac) > 6) { const gap = q.type === 'furn' ? 25 : 20; if (Math.abs(ac) >= gap) return; const push = (ac < 0 ? -gap : gap) - ac; move(q, q.x + c * push, q.y - s2 * push); tidy.nudged++; } }); continue; }
      const R = HARD[o.type]; if (R) around(o, R, q => { if (WILD[q.type] && Math.hypot(q.x - o.x, q.y - o.y) < R + (q.type === 'tree' ? 2 : 0) && !(q.street && o.type !== 'stall')) drop(q, 'wild'); });
      if (o.rect) { const [x0, y0, w, h] = o.rect, m = 0.7; for (let j = Math.max(0, Math.floor(y0 - 1)); j <= Math.min(N - 1, Math.ceil(y0 + h)); j++) for (let i = Math.max(0, Math.floor(x0 - 1)); i <= Math.min(N - 1, Math.ceil(x0 + w)); i++) for (const q of grid[j * N + i].slice()) if (WILD[q.type] && !q.gone && !q.street && q.x / T > x0 - m && q.x / T < x0 + w + m && q.y / T > y0 - m && q.y / T < y0 + h + m) drop(q, 'wall'); } }
    // Parking clearance can push a shelter or bench back into a doorway.
    // Slide small fixtures along their own curb. A whole shelter needs the
    // centre bay, so trade places with the narrow lamp on that block face.
    for (const lot of cityLots) {
      const door = buildingDoor(lot,T), f = lot.face || 0;
      let obstruction;
      around(door, T, q => {
        if (q.type !== 'furn' || q.face !== f || !objectHit(q,door.x,door.y,5,T)) return;
        obstruction = q;
      });
      if (!obstruction) continue;
      const {x,y} = obstruction;
      if (obstruction.kind === 'bus') {
        let lamp;
        around(obstruction, 3*T, q => {
          if (q.city && q.type === 'lamppost' && q.face === f && Math.hypot(q.x-x,q.y-y)<3.5*T) lamp=q;
        });
        if (!lamp) continue;
        move(obstruction,lamp.x,lamp.y);
        move(lamp,x,y);
      } else {
        const shift = .75*T;
        if (f & 1) move(obstruction,x,y+Math.sign(y-door.y)*shift);
        else move(obstruction,x+Math.sign(x-door.x)*shift,y);
      }
    }
    for (const o of objects) { if (!WILD[o.type] || o.gone) continue; const k = ((o.y / T) | 0) * N + ((o.x / T) | 0);
      if (!o.street && (road[k] === 2 || road[k] === 3 || road[k] === 4)) { drop(o, 'paved'); continue; } // nothing wild on tarmac or paving
      const near = o.type === 'tree' ? 9 : o.type === 'rock' ? 7 : 6; around(o, near, q => { if (o.gone || q.type !== o.type) return; if (Math.hypot(q.x - o.x, q.y - o.y) < near) drop(q.street && !o.street ? o : q, 'twin'); }); } }
  return { seed, floor, trial, tiles, biome, objects, grid, spawn, add, tidy, town, road, lot, biomeAt: (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T); return i < 0 || j < 0 || i >= N || j >= N ? 0 : biome[j * N + i]; }, tileAt: (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T); return i < 0 || j < 0 || i >= N || j >= N ? DEEP : tiles[j * N + i]; } };
}

// A floor owns only its active resource timers. Repeated hits refresh
// the wobble without speeding up regrowth or keeping old floors alive.
function resourceTimers() {
  const active = new Set();
  return {
    hit(o) {
      o.wob = .25;
      active.add(o);
    },
    tick(dt, player) {
      if (!active.size) return;
      for (const o of active) {
        if (o.wob > 0) o.wob -= dt;
        if (o.regrow > 0) {
          o.regrow -= dt;
          if (o.regrow <= 0) {
            if (o.type === 'bush') o.berries = 3;
            else if (Math.hypot(o.x-player.x, o.y-player.y) > 60) {
              o.down = false;
              o.hp = o.max;
            } else o.regrow = 5;
          }
        }
        if (!(o.wob > 0 || o.regrow > 0)) active.delete(o);
      }
    }
  };
}

// Find a straight approach with room for the entire Kaze forecourt.
// Prefer the old waypoint and keep generation independent of random rolls.
function fuelSite(path,tiles,road,lot){
  const start=Math.round(path.length*.32);
  let fallback, narrow;
  for(let delta=0;delta<path.length;delta++)for(const k of delta?[start-delta,start+delta]:[start]){
    if(k<12 || k>=path.length-12 || Math.abs(k-16)<6 ||
       Math.abs(k-(path.length-22))<6 || Math.abs(k-(path.length>>1))<6)continue;
    const step=path[k+1]-path[k];
    if(Math.abs(step)!==1 && Math.abs(step)!==N)continue;
    if(path[k+4]-path[k-4]!==8*step)continue;
    const rx=path[k]%N+1, ry=Math.floor(path[k]/N)+1;
    for(const side of [1,-1]){
      const dx=Math.abs(step)===N?-side*step/N:0, dy=Math.abs(step)===1?side*step:0;
      const x=rx-dx*5.2,y=ry-dy*5.2;
      let clear=true;
      for(let j=Math.floor(y)-4;j<=Math.floor(y)+4 && clear;j++)for(let i=Math.floor(x)-4;i<=Math.floor(x)+4;i++){
        const t=j*N+i;
        if(road[t] || lot[t] || !(tiles[t]>=GRASS && tiles[t]<STONE)){clear=false;break;}
      }
      if(!clear)continue;
      const site={x,y,px:rx-dx*3.4,py:ry-dy*3.4,yaw:Math.atan2(dx,dy)};
      // Prefer an unobstructed chase camera on the opposite shoulder.
      fallback ||= site;
      let cliff=false;
      for(let d=3;d<=6;d++)if(tiles[path[k]+d*(dx+dy*N)]===STONE)cliff=true;
      if(cliff)continue;
      narrow ||= site;
      for(let d=2;d<=9 && !cliff;d++)for(let u=-2;u<=2;u++){
        if(tiles[path[k]+d*(dx+dy*N)+u*step]===STONE)cliff=true;
      }
      if(!cliff)return site;
    }
  }
  return narrow || fallback;
}

// Keep the original random stream, object IDs and save coordinates intact.
// 498 is the closest whole-tile side length to 352 × sqrt(2).
// Travel still needs a complete world in the current turn. Startup consumes
// exactly the same generator but can return control to the browser between
// batches, without copying a second world across a worker boundary.
export function genWorld(seed,floor=1){
  const build=worldSteps(seed,floor);
  let next;
  do next=build.next();while(!next.done);
  return next.value;
}

export async function openingWorld(seed,floor,pause){
  const build=worldSteps(seed,floor);
  let start=performance.now();
  for(;;){
    const next=build.next();
    if(next.done)return next.value;
    if(performance.now()-start>=10){
      await pause(next.value);
      start=performance.now();
    }
  }
}

function* worldSteps(seed,floor){
  const old = yield* coreWorld(seed,floor);
  yield 15;
  const width = 352;
  const widen = src => {
    const dst = new Uint8Array(N*N);
    for(let y=0;y<width;y++) dst.set(src.subarray(y*width,(y+1)*width),y*N);
    return dst;
  };
  const tiles=widen(old.tiles), biome=widen(old.biome), road=widen(old.road), lot=widen(old.lot);
  const {objects,spawn,trial,tidy,town}=old;
  const empty=Object.freeze([]), grid=new Array(N*N).fill(empty);
  function index(o) {
    const k=Math.floor(o.y/T)*N+Math.floor(o.x/T);
    if(grid[k]===empty) grid[k]=[];
    grid[k].push(o);
  }
  for(const o of objects) index(o);
  const add=o=>{objects.push(o);index(o);return o};
  const hamlets=town.hamlets || [];
  for(const h of hamlets) if(h.road) h.road=h.road.map(k=>Math.floor(k/width)*N+k%width);
  const B=BIOME, random=rng(seed+739);
  const coast=[
    [416,68,'Glassbell Summit',B.FROST,'#9beeff','The bronze bell still rings when the snow gets heavy.'],
    [430,167,'Crane Orchard',B.BLOSSOM,'#ff8bd6','A paper crane in every branch, folded by the night shift.'],
    [403,264,'Amber Narrows',B.AUTUMN,'#ffab59','The leaves here turn before the rest of the island.'],
    [427,390,'Moonpool Head',B.PINE,'#8cfad5','Look east. The sea has swallowed the last mile of rail.'],
    [330,424,'Sunwheel Downs',B.STEPPE,'#ffe680','The wind always finds the gaps in the old stone walls.'],
    [225,409,'Iris Sound',B.FLOWER,'#c297ff','There is a second sunset in the salt pools.'],
    [111,424,'Heron Fen',B.MARSH,'#71e3ff','Herons nest in the drowned willow trees.'],
    [49,391,'Last Light Cape',B.MEADOW,'#ff896b','The last lantern on the mail route was never put out.']
  ].map(([i,j,name,b,color,note],id)=>({i,j,name,b,color,note,id}));
  const high = floor===2;
  for(let j=4;j<N-4;j++) for(let i=j<width?width:4;i<N-4;i++){
    if(i===(j<width?width:4)&&!(j%8))yield 15+Math.floor(j*3/N);
    let best=Infinity, zone;
    for(const q of coast){
      const d=((i-q.i)/67)**2+((j-q.j)/70)**2;
      if(d<best){best=d;zone=q;}
    }
    if(best>1.5) continue;
    const k=j*N+i, ripple=fbm(i/17,j/17,seed+42);
    const margin=Math.min(i,j,N-1-i,N-1-j,Math.max(i,j)-width);
    const edge=Math.max(best+(ripple-.5)*.86,1.38-margin*.042+(ripple-.5)*.95);
    if(edge>1.09)continue;
    if(edge>.92){tiles[k]=WATER;continue;}
    if(edge>.82){tiles[k]=SHORE;biome[k]=B.SHORE;continue;}
    const b=zone.b, grove=fbm(i/11,j/10,seed+59);
    const pools=b===B.MARSH || b===B.FLOWER;
    const t=pools && grove<.31 ? WATER : grove>.72 ? STONE :
      b===B.FROST ? SNOW : grove>.53 ? FOREST : GRASS;
    tiles[k]=t;biome[k]=t===STONE?B.CRAG:t===WATER?B.SEA:b;
  }
  yield 18;
  // Wind the highway along the headlands. Its raised shoulders bridge channels.
  const coastRoads=[];
  function link(a,b,approach=0) {
    const dx=b.i-a.i,dy=b.j-a.j, dist=Math.hypot(dx,dy), steps=Math.ceil(dist*1.6), path=[];
    for(let n=-Math.abs(approach);n<=steps;n++){
      const f=Math.max(0,n/steps), bend=Math.sin(f*Math.PI*2)*Math.min(8,dist*.08);
      const x=Math.round(a.i+dx*f-bend*dy/dist)+Math.min(n,0)*Math.sign(approach),y=Math.round(a.j+dy*f+bend*dx/dist);
      const key=y*N+x;
      if(path.at(-1)===key) continue;
      path.push(key);
      for(let v=-2;v<=3;v++)for(let u=-2;u<=3;u++){
        const k=key+u+v*N;
        if(lot[k])continue;
        if(tiles[k]<=SHORE || tiles[k]===STONE){tiles[k]=GRASS;biome[k]=B.MEADOW;}
        if(u>=-1 && u<=2 && v>=-1 && v<=2){
          if(!road[k])road[k]=1;
          for(const o of grid[k]) if(['tree','rock','bush'].includes(o.type)){o.gone=o.cleared=true;o.solid=false;}
        }
      }
    }
    coastRoads.push({road:path});
  }
  for(let k=1;k<coast.length;k++)link(coast[k-1],coast[k]);
  const east=hamlets.slice().sort((a,b)=>b.i-a.i)[0], south=hamlets.slice().sort((a,b)=>b.j-a.j)[0];
  // Meet the main street at its ends. Bending from the town centre cuts
  // straight through the two rows of homes, even if their lot tiles are skipped.
  if(east)link({i:east.i+18,j:east.j},coast[1],7);
  if(south){
    const dir=south.i<coast[5].i?1:-1;
    link({i:south.i+dir*20,j:south.j},coast[5],dir*9);
  }
  for(const q of coast){
    // Clear a level trailhead next to the highway, with a supply cache.
    for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
      const k=(q.j+j)*N+q.i+i;tiles[k]=q.b===B.FROST?SNOW:GRASS;biome[k]=q.b;
    }
    // Put the deck and cache on clear shoulders even at a fork in the road.
    const pads=[];
    for(const a of [-5,0,5])for(const b of [-5,0,5]){
      if(!a && !b)continue;
      let clearance=10;
      for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++)
        if(road[(q.j+b+v)*N+q.i+a+u]) clearance=Math.min(clearance,Math.hypot(u,v));
      pads.push({x:q.i+a+.5,y:q.j+b+.5,clearance});
    }
    const [tower,post]=pads.sort((a,b)=>b.clearance-a.clearance);
    q.tx=tower.x; q.ty=tower.y;
    q.x=post.x; q.y=post.y;
    add({type:'coastTower',x:q.tx*T,y:q.ty*T,r:16,solid:true});
    add({type:'cache',id:100+q.id,x:(q.x+(q.x>q.i?1.8:-1.8))*T,y:q.y*T,r:4,solid:true});
  }
  for(let j=4;j<N-4;j++) for(let i=j<width?width:4;i<N-4;i++){
    const k=j*N+i,t=tiles[k],b=biome[k];
    if(t<GRASS || road[k] || random()>.075 || coast.some(q=>Math.abs(q.i-i)<8 && Math.abs(q.j-j)<8))continue;
    const x=(i+.5)*T,y=(j+.5)*T,v=random()*4|0,snowy=t===SNOW;
    if(t===STONE || random()<.13){
      const ore=random()<.32,hp=ore?6:5;
      add({type:'rock',x,y,r:rockR(x,y),solid:true,ore,hp,max:hp,snowy,basalt:high});
    }else if(random()<(t===FOREST ? .8 : .26)){
      const kind=({[B.BLOSSOM]:'blossom',[B.AUTUMN]:'maple',[B.MARSH]:'willow',[B.FLOWER]:'oak',[B.MEADOW]:'birch'})[b]||'pine';
      add({type:'tree',x,y,r:4,solid:true,hp:4,max:4,v,kind,oak:kind!=='pine',snowy,ember:high,charred:high&&kind==='pine'});
    }else if(random()<.38)add({type:'bush',x,y,r:4,solid:true,berries:3,regrow:0,ember:high});
  }
  /* The story of the Lost Forest is walked along one line: cottage, lamp, banners, bridge, meadow, and the long run home from the
     forest edge. Crags that crowd that line wall off the camera on a phone, so the rock is levelled within a few tiles of it.
     Done after the seeded scatter, so not one tree elsewhere moves. */
  if(floor===1 && N>=480){
    const line=[[440,199],[440.3,210.2],[440.5,217.6],[440.2,229.5],[441,236],[440.9,240.6],[437,250],[437.5,258.5],[443,266],[446.5,285.6],[447.9,292.3],[445,297]];
    const spurs=[[[437,250],[431.4,246.2]],[[447.9,292.3],[450.9,292.7]],[[440,203.4],[447,200.5]]];
    const segs=[...line.slice(1).map((q,n)=>[line[n],q]),...spurs], R=7.5;
    const near=(x,y)=>{for(const [[ax,ay],[bx,by]] of segs){const dx=bx-ax,dy=by-ay,f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x-ax-dx*f,y-ay-dy*f)<R)return true}return false};
    for(let j=190;j<306;j++)for(let i=422;i<462;i++){
      const k=j*N+i;if(tiles[k]!==STONE||!near(i+.5,j+.5))continue;
      let bm=B.BLOSSOM;
      find:for(let d=1;d<10;d++)for(const [u,v] of [[d,0],[-d,0],[0,d],[0,-d]]){const q=biome[(j+v)*N+i+u];if(q!==B.CRAG&&q!==B.SEA&&q!==B.SHORE&&q!=null){bm=q;break find}}
      tiles[k]=FOREST;biome[k]=bm;
    }
  }
  yield 19;
  const sites=floor===1?buildSites({town,coast,grid,tiles,road,lot},N,T,add):[];
  // Extend the paved walk behind the curb fixtures up to the shop fronts.
  // Do this after placement so terrain, lots and loot stay deterministic.
  for(const h of hamlets)for(const side of [-3,3])for(let a=-10;a<=10;a++){
    const k=(h.j+side)*N+h.i+a;
    if(!road[k] && lot[k]===1)road[k]=4;
  }
  // The road ribbon is wider than two tiles and rounds the inside of
  // bends. Set wild resources back within their original cells, after
  // seeded placement and clearing, so no ore or vegetation is removed.
  const buildings=[];
  const wild = o => !o.gone && !o.street && (o.type==='tree' || o.type==='rock' || o.type==='bush');
  for (const o of objects) {
    if (o.rect) buildings.push(o);
    if (!wild(o)) continue;
    const k = Math.floor(o.y/T)*N + Math.floor(o.x/T);
    if (road[k]) continue;
    const dx = road[k-1]===3 ? 1 : road[k+1]===3 ? -1 : 0;
    const dy = road[k-N]===3 ? 1 : road[k+N]===3 ? -1 : 0;
    if (!dx && !dy) continue;
    const x = (k % N + .5) * T, y = (Math.floor(k / N) + .5) * T;
    // Boulder footprints widened in 2.90.1. Keep both lanes clear without
    // crossing the tile boundary or changing resource IDs.
    const corner = dx && dy ? (o.type === 'rock' ? 7.5 : 6) : 0;
    const setback = o.type === 'rock' ? Math.max(corner, o.r - 5) : corner;
    if (dx) o.x = x + dx*Math.max(setback,dx*(o.x-x));
    if (dy) o.y = y + dy*Math.max(setback,dy*(o.y-y));
    if (!corner) continue;
    // A tight bend can push two trunks together. Give the second one
    // space on the same shoulder without changing its spatial index.
    for(const d of [dx,dy*N,dx+dy*N])for(const q of grid[k+d]){
      if(!wild(q)) continue;
      if(Math.hypot(o.x-q.x,o.y-q.y)>=o.r+q.r)continue;
      if(d===dx || d===dx+dy*N)q.x=x+dx*T;
      if(d===dy*N || d===dx+dy*N)q.y=y+dy*T;
    }
  }
  if(floor===1)for(const h of hamlets)if(h.road?.length>80)h.fuel=fuelSite(h.road,tiles,road,lot);
  /* The story is set long before any of this. Everything the old game built that belongs to a later age is taken out
     of the finished world here, after generation, so the land itself comes out exactly as it always has: the city and
     its streets, cars, signals, street furniture, fuel stops. What is left is country. */
  if(floor===1 && town.city){
    const c=town.city, reach=c.EXT+10, LATER=new Set(['car','bldg','block','tlight','vent']), WILD=new Set(['tree','rock','bush']);
    const inCity=(x,y)=>Math.abs(x/T-c.si)<=reach && Math.abs(y/T-c.sj)<=reach;
    // The two city counters also occupy the object grid and building index.
    const drop = o => o.type === 'relay'
      ? o.id >= coast.length
      : LATER.has(o.type) || !!o.model || (inCity(o.x,o.y) && !WILD.has(o.type));
    // Compact in place so add() keeps the same array and save indices stay
    // stable. Only buckets that actually lost an object need revisiting.
    let kept=0;
    const changed=new Set();
    for(const o of objects){
      if(!drop(o)){objects[kept++]=o;continue}
      o.gone=true;o.solid=false;o.later=true;
      changed.add(Math.floor(o.y/T)*N+Math.floor(o.x/T));
    }
    objects.length=kept;
    for(const k of changed){
      const cell=grid[k];
      let count=0;
      for(const o of cell)if(!o.later)cell[count++]=o;
      cell.length=count;
    }
    for(let j=Math.max(3,c.sj-reach);j<=Math.min(N-4,c.sj+reach);j++)for(let i=Math.max(3,c.si-reach);i<=Math.min(N-4,c.si+reach);i++){const k=j*N+i;road[k]=0;lot[k]=0;}
    for(let n=sites.length-1;n>=0;n--)if(sites[n].id>=coast.length)sites.splice(n,1);
    for(let n=buildings.length-1;n>=0;n--)if(buildings[n].later||buildings[n].gone)buildings.splice(n,1);
    for(const h of hamlets)h.fuel=null;
    town.houses=town.houses.filter(h=>!h.later); town.was=c;
    /* Old systems still ask where the city is. They are answered with a place that has no streets, no blocks and no extent, so they find nothing to do. */
    town.city=null;
  }
  const wards=settlements(town,coast,sites,N);
  const read=(arr,x,y)=>x<0||y<0||x>=N*T||y>=N*T?0:arr[Math.floor(y/T)*N+Math.floor(x/T)];
  return {seed,floor,trial,tiles,biome,objects,grid,spawn,add,tidy,town,road,lot,coast,coastRoads,sites,wards,buildings,
    resources: resourceTimers(),
    biomeAt:(x,y)=>read(biome,x,y),tileAt:(x,y)=>read(tiles,x,y)};
}

const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
// three tones per ground type (dark, mid, light), blended with an ordered dither
const TONES = [
  ['#203b68', '#25467a', '#2a4e86'], ['#2f5b94', '#33619b', '#3a6ba6'], ['#b5a194', '#c8b4a6', '#d6c4b7'], ['#438a60', '#4e9a6c', '#5ca978'],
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

export function renderMinimap(w) {
  const c = canvas(N, N), x = c.getContext('2d');
  const TC = tileColors(w.floor);
  // One upload instead of ~248k fillStyle switches and draw calls.
  const colors=TC.map(([hex])=>parseInt(hex.slice(1),16));
  const image=x.createImageData(N,N),rgba=image.data;
  for(let k=0;k<w.tiles.length;k++){
    const rgb=colors[w.tiles[k]],i=k*4;
    rgba[i]=rgb>>>16;rgba[i+1]=(rgb>>>8)&255;rgba[i+2]=rgb&255;rgba[i+3]=255;
  }
  x.putImageData(image,0,0);
  x.fillStyle = w.floor === 2 ? 'rgba(20,14,16,.6)' : 'rgba(20,60,50,.55)';
  for (const o of w.objects) if (o.type === 'tree') x.fillRect((o.x / T) | 0, (o.y / T) | 0, 1, 1);
  return c;
}
