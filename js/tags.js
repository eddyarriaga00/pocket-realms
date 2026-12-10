// Neon Tags: twelve bare concrete walls stand on the grass just past Aozora's outer kerb, three to a side, each with a
// tag chalked on it that nobody has finished. Walk up and spray it: the piece fills in with colour, glows after dark, and
// pays cash and Star Glass. Finish all twelve and the city's crews call you a Street Artist. Same seed, same walls.
export const TAG_NAMES = ['AOZORA', 'KAZE', 'NEON', 'HOLLOW', 'SAKURA', 'VITA', 'ECHO', 'RIFT', 'GLASS', 'STATIC', 'MOON', '808'];
export const TAG_COLS = [['#ff6ad5', '#7ab8ff'], ['#5fe0c8', '#b57aff'], ['#ff7a5a', '#ff6ad5'], ['#9fefff', '#4a6cff'], ['#ff9ae6', '#ff4f7b'], ['#b57aff', '#5fe0c8'],
  ['#4fb4ff', '#ff6ad5'], ['#ff5a8a', '#a36bff'], ['#8ff6ff', '#ff7ad9'], ['#7affc8', '#3d8bff'], ['#d8b8ff', '#ff6a9a'], ['#ff6ad5', '#5affc8']];
export const WALL = { w: 2.8, h: 1.55, d: 0.3 }; // tiles
export function initTags(api) {
  const { P, T, N, world, floor, solid, sfx, toast, burst, float, give, glass, save, feats } = api;
  let list = null, forW = null, spray = null, hissT = 0;
  const got = () => P.stats.tags || (P.stats.tags = []);
  function gen() {
    const W = world(); forW = W; list = []; const C = W.town && W.town.city; if (!C) return;
    const land = (x, y) => { const i = x | 0, j = y | 0; return i > 3 && j > 3 && i < N - 4 && j < N - 4 && !solid(W.tiles[j * N + i]) && !(W.road && W.road[j * N + i] === 3); };
    const free = (x, y) => { for (let j = (y | 0) - 2; j <= (y | 0) + 2; j++) for (let i = (x | 0) - 3; i <= (x | 0) + 3; i++) { if (i < 0 || j < 0 || i >= N || j >= N) return false; for (const o of W.grid[j * N + i]) if (!o.gone && o.solid && Math.abs(o.x / T - x) < 2.4 && Math.abs(o.y / T - y) < 1.6) return false; } return true; };
    let n = 0;
    // three to a side, facing in toward the city: north, east, south, west, each centred on a block
    for (const side of [0, 1, 2, 3]) for (const b of [-1, 0, 1]) {
      let made = false;
      for (let out = 4.5; out < 12 && !made; out += 1) for (const sh of [0, 3, -3, 6, -6, 9, -9]) { if (made) break;
        const along = b * C.PITCH + sh, x = side === 1 ? C.si + C.EXT + out : side === 3 ? C.si - C.EXT - out : C.si + along + 0.5, y = side === 0 ? C.sj - C.EXT - out : side === 2 ? C.sj + C.EXT + out : C.sj + along + 0.5;
        const horiz = side === 0 || side === 2, nx = side === 1 ? -1 : side === 3 ? 1 : 0, ny = side === 0 ? 1 : side === 2 ? -1 : 0; // the face looks back at the city
        let ok = true; for (let k = -1.6; k <= 1.6 && ok; k += 0.8) for (let f = -0.5; f <= 1.6 && ok; f += 0.7) if (!land(x + (horiz ? k : 0) + nx * f, y + (horiz ? 0 : k) + ny * f)) ok = false;
        if (!ok || !free(x, y)) continue;
        const t = { id: 'g' + n, x, y, nx, ny, horiz, name: TAG_NAMES[n % TAG_NAMES.length], col: TAG_COLS[n % TAG_COLS.length], k: n }; n++; list.push(t); made = true;
        // it is solid: three square blocks along its length
        if (W.add) for (const k of [-1, 0, 1]) W.add({ type: 'block', tagw: true, x: (x + (horiz ? k * 0.95 : 0)) * T, y: (y + (horiz ? 0 : k * 0.95)) * T, r: 8, solid: true });
      }
    }
  }
  function ensure() { if (floor() !== 1) return null; const W = world(); if (forW !== W) gen(); return list; }
  // the wall you are standing at, facing its painted side, if it is still bare
  function near() {
    const L = ensure(); if (!L || spray) return null;
    for (const t of L) { if (got().includes(t.id)) continue; const fx = t.x + t.nx * 1.1, fy = t.y + t.ny * 1.1, dx = P.x / T - fx, dy = P.y / T - fy;
      if (Math.abs(t.horiz ? dx : dy) < 1.7 && Math.abs(t.horiz ? dy : dx) < 1.1) return t; }
    return null;
  }
  function start(t) { if (!t || spray) return; spray = { t, k: 0 }; P.angle = Math.atan2(-t.ny, -t.nx); sfx('spray'); }
  function tick(dt) {
    if (!spray) return; const s = spray, t = s.t, px = t.x + t.nx * 1.1, py = t.y + t.ny * 1.1;
    if (Math.hypot(P.x / T - px, P.y / T - py) > 2.4 || P.car || P.dead) { spray = null; toast('Stopped spraying. Stand at the wall to finish.', 1600); return; }
    s.k += dt / 1.6; if ((hissT -= dt) <= 0) { hissT = 0.5; sfx('spray'); }
    const along = Math.sin(s.k * 19) * 1.1, wx = (t.x + (t.horiz ? along : 0) + t.nx * 0.2) * T, wy = (t.y + (t.horiz ? 0 : along) + t.ny * 0.2) * T;
    burst(wx, wy - 14 - Math.cos(s.k * 7) * 6, t.col[(s.k * 6 | 0) % 2], 3, 26, 0.35, -10);
    if (s.k >= 1) { spray = null; got().push(t.id); const n = got().length, all = (ensure() || []).length;
      give('coin', 30, P.x, P.y - 24); glass(15); float(P.x, P.y - 44, `${t.name} · tag ${n}/${all}`, t.col[0], true); burst(wx, wy - 14, t.col[0], 26, 70, 0.7, -20); burst(wx, wy - 14, t.col[1], 18, 60, 0.6, -20); sfx('quest');
      if (n >= all) { glass(200); toast('🎨 Every wall in Aozora carries your tag. Title unlocked: Street Artist (+200 Star Glass)', 4200); sfx('level'); }
      else toast(`🎨 Neon tag ${n} of ${all}. More bare walls stand past the city's outer kerb.`, 2600);
      feats && feats(); save(); }
  }
  return { all: () => (ensure() || []).map(t => ({ ...t, done: got().includes(t.id), p: spray && spray.t === t ? spray.k : got().includes(t.id) ? 1 : 0 })), near, start, tick, get spraying() { return !!spray; }, count: () => [got().length, (ensure() || []).length] };
}
