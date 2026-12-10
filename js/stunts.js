// Stunt jumps: kicker ramps at the ends of Aozora's streets, just past the last kerb, pointing out over open ground. Take one
// fast and the car leaves the ground; the world drops into slow motion and a side camera watches you fly. Clear the mark on
// each ramp to complete it (the first time pays). The same seed puts them in the same places for everyone.
export const RAMP = { len: 2.6, half: 0.78, h: 0.95 }; // tiles: length of the slope, half its width, height of the lip
export function initStunts(api) {
  const { P, T, N, world, floor, blocked, solid, groundAt } = api;
  let list = null, forW = null;
  const got = () => P.stats.stunts || (P.stats.stunts = []);
  function gen() {
    const W = world(); forW = W; list = []; const C = W.town && W.town.city; if (!C) { list = null; return; }
    const land = (x, y) => { const i = x | 0, j = y | 0; return i > 3 && j > 3 && i < N - 4 && j < N - 4 && !solid(W.tiles[j * N + i]); };
    // one ramp a street, near one end of it and to one side of the lanes, aimed down its length to fly over the next crossing
    let s0 = (W.seed | 0) ^ 0x5eed, n = 0; const r = () => ((s0 = (Math.imul(s0, 1103515245) + 12345) | 0) >>> 0) / 4294967296;
    const cands = [];
    for (const [k, v] of C.streets.entries()) for (const vert of [true, false]) { const dir = (k + (vert ? 1 : 0)) % 2 ? 1 : -1, side = r() < 0.5 ? 1 : -1, along = -dir * (C.EXT - 7 - r() * 3);
      cands.push(vert ? { x: C.si + v + side * 2.2, y: C.sj + along, a: dir > 0 ? 0 : Math.PI, cx: -side, cy: 0 } : { x: C.si + along, y: C.sj + v + side * 2.2, a: dir > 0 ? Math.PI / 2 : -Math.PI / 2, cx: 0, cy: -side }); }
    for (const q of cands) { const fx = Math.sin(q.a), fy = Math.cos(q.a); let ok = true, reach = 0;
      for (let d = -RAMP.len - 2; d <= 0 && ok; d += 0.5) if (!land(q.x + fx * d, q.y + fy * d)) ok = false;
      for (let d = 1; d <= 26 && ok; d += 0.5) { const x = q.x + fx * d, y = q.y + fy * d; if (!land(x, y)) break; reach = d; }
      if (!ok || reach < 16) continue;
      const rp = { id: 'j' + n++, x: q.x, y: q.y, a: q.a, cx: q.cx, cy: q.cy, need: 14 }; list.push(rp);
      api.clear && api.clear(rp, fx, fy); }
  }
  function ensure() { if (floor() !== 1) return null; const W = world(); if (!list || forW !== W) gen(); return list; }
  // the car on a ramp, moving fast up it: the ramp it is on, else null
  function onRamp(px, py, a, v) {
    const L = ensure(); if (!L || v < 95) return null; const x = px / T, y = py / T;
    for (const r of L) { const dx = x - r.x, dy = y - r.y; if (dx * dx + dy * dy > 16) continue; const fx = Math.sin(r.a), fy = Math.cos(r.a), along = dx * fx + dy * fy, side = dx * fy - dy * fx;
      if (along > -RAMP.len * 0.55 && along < 0.25 && Math.abs(side) < RAMP.half + 0.2 && Math.sin(a) * fx + Math.cos(a) * fy > 0.8) return r; }
    return null;
  }
  // the height of the ramp's surface under a point (for the car rolling up it), in tiles above the ground
  function rise(px, py) {
    const L = ensure(); if (!L) return 0; const x = px / T, y = py / T;
    for (const r of L) { const dx = x - r.x, dy = y - r.y; if (dx * dx + dy * dy > 16) continue; const fx = Math.sin(r.a), fy = Math.cos(r.a), along = dx * fx + dy * fy, side = dx * fy - dy * fx;
      if (along > -RAMP.len && along < 0 && Math.abs(side) < RAMP.half) return RAMP.h * (1 + along / RAMP.len); }
    return 0;
  }
  return { all: () => (ensure() || []).map(r => ({ ...r, done: got().includes(r.id) })), onRamp, rise, done: id => got().includes(id), mark: id => { if (!got().includes(id)) got().push(id); }, count: () => [got().length, (ensure() || []).length] };
}
