// Treasure chests, the way Teyvat hides them: Common ones in the alleys and on the green edges, Exquisite ones in the parks
// and quiet corners, Precious ones up on the rooftops and in Seelie courts, and one Luxurious chest on the city's tallest
// tower. A Seelie is a little wisp of light: walk up to it and it drifts off toward its court, waiting when you fall behind;
// when it gets home the court lights and a Precious chest rises. Elemental Sight shows every chest you have not opened.
export const TIER = {
  common: { name: 'Common Chest', col: '#9fc8ff', cash: 20, glass: 5, xp: 15 },
  exquisite: { name: 'Exquisite Chest', col: '#7ae0ff', cash: 45, glass: 10, xp: 30 },
  precious: { name: 'Precious Chest', col: '#c98bff', cash: 90, glass: 20, xp: 60 },
  luxurious: { name: 'Luxurious Chest', col: '#ff8ad8', cash: 220, glass: 40, xp: 120 },
};
export function initChests(api) {
  const { P, T, N, sfx, banner, burst, float, gainXP, save, give, world, floor, blocked, solid, buildings, heightOf } = api;
  let list = null, seelies = [], puzzles = [], forW = null;
  const got = () => P.stats.chests || (P.stats.chests = []);
  const home = () => P.stats.seelies || (P.stats.seelies = []);
  const solved = () => P.stats.puzzles || (P.stats.puzzles = []);
  const open = (x, y) => { const W = world(), i = (x / T) | 0, j = (y / T) | 0; if (i < 4 || j < 4 || i > N - 5 || j > N - 5 || solid(W.tiles[j * N + i])) return false; return !blocked(x, y, 8) && !blocked(x + 10, y, 4) && !blocked(x - 10, y, 4) && !blocked(x, y + 10, 4) && !blocked(x, y - 10, 4); };
  function gen() {
    const W = world(); forW = W; list = []; seelies = []; puzzles = []; const C = W.town && W.town.city; if (!C) { list = null; return; }
    let s = (W.seed | 0) ^ 0xc4e57; const r = () => ((s = (Math.imul(s, 1103515245) + 12345) | 0) >>> 0) / 4294967296;
    const far = (x, y, d) => list.every(q => Math.hypot(q.x - x, q.y - y) > d) && seelies.every(q => Math.hypot(q.cx - x, q.cy - y) > d);
    const put = (tier, x, y, extra = {}) => { list.push({ id: 'c' + list.length, tier, x, y, alt: 0, yaw: r() * 6.283, ...extra }); };
    const road = W.road || [];
    // the alleys: sidewalk tiles in the city, tucked against the blocks, away from the crossings
    for (let k = 0, n = 0; k < 3000 && n < 7; k++) { const i = (C.si + (r() - 0.5) * 60) | 0, j = (C.sj + (r() - 0.5) * 60) | 0; if (road[j * N + i] !== 4) continue; const x = i + 0.5, y = j + 0.5;
      if (!open(x * T, y * T) || !far(x, y, 9)) continue; put('common', x, y); n++; }
    // the green edges and the outskirts
    for (let k = 0, n = 0; k < 3000 && n < 8; k++) { const a = r() * 6.283, d = 36 + r() * 52, x = C.si + Math.cos(a) * d, y = C.sj + Math.sin(a) * d; if (!open(x * T, y * T) || !far(x, y, 12)) continue; put(n < 5 ? 'common' : 'exquisite', x, y); n++; }
    // parks and quiet corners
    const f = W.objects.find(o => o.fountain);
    for (let k = 0, n = 0; k < 2000 && n < 4; k++) { const cx = f && n < 2 ? f.x / T : C.si + (r() - 0.5) * 70, cy = f && n < 2 ? f.y / T : C.sj + (r() - 0.5) * 70, x = cx + (r() - 0.5) * 12, y = cy + (r() - 0.5) * 12;
      if (road[(y | 0) * N + (x | 0)] === 3 || !open(x * T, y * T) || !far(x, y, 8)) continue; put('exquisite', x, y); n++; }
    // rooftops: a climb for a Precious chest; the tallest tower keeps the Luxurious one
    const B = buildings().slice().sort((a, b) => heightOf(b) - heightOf(a));
    if (B[0]) { const b = B[0]; put('luxurious', b.rect[0] + b.rect[2] / 2, b.rect[1] + b.rect[3] / 2, { b }); }
    for (let k = 0, n = 0; k < 60 && n < 4 && B.length > 2; k++) { const b = B[2 + ((r() * Math.min(B.length - 2, 24)) | 0)], x = b.rect[0] + b.rect[2] / 2, y = b.rect[1] + b.rect[3] / 2; if (!far(x, y, 8)) continue; put('precious', x, y, { b }); n++; }
    // Seelies: a wisp out on open ground, its court 14 to 22 tiles away, and the chest that waits there
    for (let k = 0, n = 0; k < 4000 && n < 3; k++) { const a = r() * 6.283, d = 30 + r() * 50, x = C.si + Math.cos(a) * d, y = C.sj + Math.sin(a) * d; if (!open(x * T, y * T) || !far(x, y, 14)) continue;
      let court = null; for (let t = 0; t < 16 && !court; t++) { const b2 = a + (r() - 0.5) * 2.4, dd = 14 + r() * 8, cx = x + Math.cos(b2) * dd, cy = y + Math.sin(b2) * dd; if (open(cx * T, cy * T) && far(cx, cy, 12)) court = [cx, cy]; }
      if (!court) continue; const id = 's' + n++; seelies.push({ id, sx: x, sy: y, cx: court[0], cy: court[1], x, y, t: 0, state: 'wait' }); put('precious', court[0], court[1], { seelie: id }); }
    // elemental puzzles: a ring of torches to light all at once, or of seals that each answer to one element; the chest in
    // the middle stays sealed until it is solved
    for (let k = 0, n = 0; k < 4000 && n < 4; k++) { const a = r() * 6.283, d = 22 + r() * 58, x = C.si + Math.cos(a) * d, y = C.sj + Math.sin(a) * d; if (!open(x * T, y * T) || !far(x, y, 14) || puzzles.some(q => Math.hypot(q.x - x, q.y - y) < 20)) continue;
      const kind = n % 2 ? 'seal' : 'torch', m = kind === 'torch' ? 4 : 3, tot = [], a0 = r() * 6.283; for (let i = 0; i < m; i++) { const b = a0 + i / m * 6.283, tx = x + Math.cos(b) * 3.1, ty = y + Math.sin(b) * 3.1; if (!open(tx * T, ty * T)) break; tot.push({ x: tx, y: ty }); }
      if (tot.length < m) continue; const id = 'p' + n++; puzzles.push({ id, kind, x, y, tot }); put(kind === 'torch' ? 'exquisite' : 'precious', x, y, { puzzle: id }); }
  }
  function ensure() { if (floor() !== 1) return null; const W = world(); if (!list || forW !== W) gen(); for (const q of seelies) if (home().includes(q.id) && q.state !== 'home') { q.state = 'home'; q.x = q.cx; q.y = q.cy; } return list; }
  const altOf = q => q.b ? (api.roofCenter || heightOf)(q.b) : 0;
  const sealed = q => (q.seelie && !home().includes(q.seelie)) || (q.puzzle && !solved().includes(q.puzzle));
  // the Seelies: drift along toward the court, waiting for you when you fall behind
  function tick(dt) {
    if (!ensure() || P.dead) return; const px = P.x / T, py = P.y / T;
    for (const q of seelies) { if (q.state === 'home') continue; const dP = Math.hypot(px - q.x, py - q.y);
      if (q.state === 'wait') { if (dP < 3.2) { q.state = 'go'; sfx('seelie'); float(q.x * T, q.y * T - 30, 'A Seelie! Follow it', '#bff9ff'); } continue; }
      const dx = q.cx - q.x, dy = q.cy - q.y, d = Math.hypot(dx, dy); if (d < 0.2) { q.state = 'home'; home().push(q.id); sfx('seelieHome'); banner('SEELIE COURT', 'THE SEELIE IS HOME', 'A Precious Chest has appeared', 'level', 2600); burst(q.cx * T, q.cy * T - 16, '#bff9ff', 30, 110, 0.8, -40); save(); continue; }
      const sp = dP < 4 ? 3.2 : dP < 7 ? 1.2 : 0; q.t += dt; q.x += dx / d * Math.min(d, sp * dt); q.y += dy / d * Math.min(d, sp * dt); }
  }
  // the chest within reach (and at your height: a roof chest from the roof), if any
  function near() {
    const L = ensure(); if (!L) return null; const G = got(), me = P.pk ? P.pk.alt : 0;
    for (const q of L) { if (G.includes(q.id) || sealed(q)) continue; if (Math.hypot(q.x * T - P.x, q.y * T - P.y) > 1.6 * T) continue; if (Math.abs(altOf(q) - me) > 1.3) continue; return q; }
    return null;
  }
  function loot(q) {
    if (!q || got().includes(q.id)) return; got().push(q.id); const t = TIER[q.tier]; P.stats.chestT = Date.now(); P.stats.chestOpen = { id: q.id, at: performance.now() };
    P.inv.coin = (P.inv.coin || 0) + t.cash; api.glass && api.glass(t.glass); gainXP(t.xp);
    const extra = q.tier === 'luxurious' ? [['essence', 5], ['tonic', 2]] : q.tier === 'precious' ? [['essence', 2], ['iron', 3]] : q.tier === 'exquisite' ? [['iron', 2], ['cooked', 1]] : [['berry', 2]];
    for (const [k, n] of extra) give(k, n, null, null, true);
    if (api.relic) { const rt = q.tier === 'luxurious' ? 3 : q.tier === 'precious' ? 2 : q.tier === 'exquisite' ? (Math.random() < 0.45 ? 1 : -1) : (Math.random() < 0.12 ? 1 : -1); if (rt >= 0) setTimeout(() => api.relic(rt, `${t.name}`), 900); }
    sfx(q.tier === 'luxurious' || q.tier === 'precious' ? 'chestBig' : 'chest'); burst(q.x * T, q.y * T - 14, t.col, q.tier === 'common' ? 14 : 30, 100, 0.8, -40);
    float(q.x * T, q.y * T - 40, `${t.name} · +$${t.cash}`, t.col, true);
    const [n, tot] = count(); if (q.tier === 'luxurious' || q.tier === 'precious') banner(t.name.toUpperCase(), `+$${t.cash} · +${t.glass} STAR GLASS`, `${n} of ${tot} chests opened in Aozora`, 'level', 2800);
    save();
  }
  const count = () => [got().length, (ensure() || []).length];
  return {
    tick, near, loot, count, TIER,
    // for the renderer: every chest near a point (opened ones stay, lid up), and the Seelies
    all: (cx, cy, rad) => (ensure() || []).filter(q => Math.abs(q.x - cx) < rad && Math.abs(q.y - cy) < rad && !sealed(q)).map(q => ({ id: q.id, tier: q.tier, x: q.x, y: q.y, alt: altOf(q), yaw: q.yaw, open: got().includes(q.id) })),
    seelies: () => { ensure(); return seelies.map(q => ({ id: q.id, x: q.x, y: q.y, cx: q.cx, cy: q.cy, state: q.state })); },
    puzzles: () => (ensure() ? puzzles : []), solved,
    hidden: () => (ensure() || []).filter(q => !got().includes(q.id) && !sealed(q)).map(q => ({ x: q.x, y: q.y, alt: altOf(q), tier: q.tier })),
  };
}
