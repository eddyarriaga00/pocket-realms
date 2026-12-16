// Sky Shards: glowing crystals scattered around Aozora City, the way Genshin hides its oculi. Some sit on rooftops
// (climb or glide), some hang high over the streets (the dragon, or a long glide off a tower), some float over open
// water far from shore (a Cryo hero's frost path, or the dragon) and a few hide on the green edges of town.
// The same seeded island gives everyone the same shards; which ones you have found is saved. Every eight found
// bless you with more health.
export const SHARD_COL = '#8fdcff';
export function initShards(api) {
  const { P, T, N, sfx, toast, banner, burst, float, gainXP, save, buildings, heightOf, world, floor, blocked, solid, give } = api;
  let list = null, forW = null, drafts = [];
  const got = () => P.stats.shards || (P.stats.shards = []);
  const BLESS = 8;
  function gen() {
    const W = world(); forW = W; list = [];
    const C = W.town && W.town.city; if (!C) { list = null; return; }
    let s = 917 ^ (W.seed | 0) ^ 20261210; const r = () => ((s = (Math.imul(s, 1103515245) + 12345) | 0) >>> 0) / 4294967296;
    const far = (x, y, d) => list.every(q => Math.hypot(q.x - x, q.y - y) > d * T);
    // rooftops: the tallest towers first, so every shard is a small climb
    const B = buildings().slice().sort((a, b) => b.rect[2] * b.rect[3] - a.rect[2] * a.rect[3]);
    for (let i = 0, k = 0; i < 12 && k < 400 && B.length; k++) { const b = B.splice((r() * Math.min(B.length, 30)) | 0, 1)[0], x = (b.rect[0] + b.rect[2] / 2) * T, y = (b.rect[1] + b.rect[3] / 2) * T; if (!far(x, y, 4)) continue; list.push({ id: 'r' + i++, b, x, y, kind: 'roof' }); }
    // high over the street crossings
    for (let i = 0, k = 0; i < 8 && k < 200; k++) { const v = C.streets, x = (C.si + v[(r() * 4) | 0] + 0.5 + (r() - 0.5) * 10) * T, y = (C.sj + v[(r() * 4) | 0] + 0.5 + (r() - 0.5) * 10) * T; if (!far(x, y, 9)) continue; list.push({ id: 's' + i++, x, y, alt: 8 + r() * 5, kind: 'sky' }); }
    // over open water, at least three tiles out from the shore
    const wet = (i, j) => i > 2 && j > 2 && i < N - 3 && j < N - 3 && solid(W.tiles[j * N + i]);
    for (let i = 0, k = 0; i < 8 && k < 6000; k++) { const ti = (C.si + (r() - 0.5) * 260) | 0, tj = (C.sj + (r() - 0.5) * 260) | 0; let ok = wet(ti, tj); for (let a = -3; a <= 3 && ok; a++) for (let b = -3; b <= 3 && ok; b++) if (!wet(ti + a, tj + b)) ok = false;
      if (!ok) continue; const x = (ti + 0.5) * T, y = (tj + 0.5) * T; if (!far(x, y, 14)) continue; list.push({ id: 'w' + i++, x, y, alt: 0.9, kind: 'lake' }); }
    // tucked away on the green edges of town
    for (let i = 0, k = 0; i < 6 && k < 3000; k++) { const a = r() * 6.283, d = (36 + r() * 60) * T, x = (C.si + 0.5) * T + Math.cos(a) * d, y = (C.sj + 0.5) * T + Math.sin(a) * d;
      if (x < 3 * T || y < 3 * T || x > (N - 3) * T || y > (N - 3) * T || blocked(x, y, 6) || !far(x, y, 16)) continue; list.push({ id: 'g' + i++, x, y, alt: 0.9, kind: 'ground' }); }
  }
  // wind currents: a rising column of air on open ground near every sky shard (its top a little above the shard), and one on the
  // plaza. Walk in and it lifts you into a glide; glide through one and it carries you up
  function genDrafts() {
    drafts = []; const W = world(), C = W.town && W.town.city; if (!list || !C) return;
    const open = (x, y) => !blocked(x, y, 8) && !blocked(x + 12, y, 4) && !blocked(x - 12, y, 4) && !blocked(x, y + 12, 4) && !blocked(x, y - 12, 4);
    for (const q of list) { if (q.kind !== 'sky') continue; for (let k = 0; k < 24; k++) { const a = k * 2.4, d = (5 + (k % 3)) * T, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d;
      if (open(x, y) && drafts.every(o => Math.hypot(o.x - x / T, o.y - y / T) > 6)) { drafts.push({ x: x / T, y: y / T, top: q.alt + 3 }); break; } } }
    for (const [a, b] of [[-3.5, -4.5], [3.5, 4.5], [-4.5, 3.5]]) { const x = (C.si + a) * T, y = (C.sj + b) * T; if (open(x, y)) { drafts.push({ x: x / T, y: y / T, top: 16 }); break; } }
  }
  const altOf = q => q.b ? (api.roofCenter || heightOf)(q.b) + 1.1 : q.alt;
  function ensure() { if (floor() !== 1) return null; const W = world(); if (!list || forW !== W) { gen(); genDrafts(); } return list; }
  function tick(dt, time) {
    const L = ensure(); if (!L || P.dead) return; const G = got(), me = P.pk ? P.pk.alt : (P.jz || 0) / T + (P.riding ? 1 : 0);
    for (const q of L) { if (G.includes(q.id)) continue; const d = Math.hypot(q.x - P.x, q.y - P.y); if (d > 22) continue; if (Math.abs(altOf(q) - me - 0.6) > 1.9) continue; take(q); }
  }
  function take(q) {
    const G = got(); G.push(q.id); const n = G.length, tot = list.length;
    sfx('shard'); burst(q.x, q.y - 14, SHARD_COL, 26, 110, 0.7, -30); float(q.x, q.y - 40, `Sky Shard ${n}/${tot}`, SHARD_COL, true);
    P.inv.coin = (P.inv.coin || 0) + 25; gainXP(20); api.glass && api.glass(40); P.stats.shardT = Date.now();
    if (n % BLESS === 0) { P.maxHp += 10; P.hp = P.maxHp; banner('SKY BLESSING', `${n} SHARDS FOUND`, '+10 max health · fully healed'); sfx('rank'); }
    else if (n === 1) toast('A Sky Shard. More glow across the city: rooftops, the sky, open water. The minimap shows the ones nearby.', 4200);
    if (n === tot) { banner('EVERY SHARD', 'AOZORA SKY', 'You found them all. The city remembers.'); give && give('essence', 10); }
    save();
  }
  // for the renderer and the minimap: shards not yet found (with their height above the ground in tiles)
  function visible(cx, cy, rad) { const L = ensure(); if (!L) return []; const G = got(); return L.filter(q => !G.includes(q.id) && Math.abs(q.x - cx) < rad && Math.abs(q.y - cy) < rad).map(q => ({ id: q.id, x: q.x, y: q.y, alt: altOf(q), kind: q.kind })); }
  // the column you are standing or gliding in, as its top in tiles (0 for none)
  function draftAt(x, y) { if (!ensure()) return 0; for (const d of drafts) if (Math.hypot(d.x - x / T, d.y - y / T) < 1.6) return d.top; return 0; }
  return { tick, visible, count: () => [got().length, (ensure() || []).length], drafts: () => (ensure() ? drafts : []), draftAt };
}
