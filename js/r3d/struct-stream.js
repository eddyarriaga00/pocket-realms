// Built things, bucketed into the same squares the terrain uses. Only the squares round the player and camera target
// keep their meshes in the scene and on the per-frame list. Distant meshes stay cached, detached: nothing is disposed,
// since builders share geometry and materials, and a teleport back costs no rebuild.
export function structStream(N, parent, size = 16, slack = 16) {
  const n = Math.ceil(N / size), cells = new Array(n * n), entries = new Map(), pieces = [], live = new Set(), mounted = new Set();
  const stats = { visited: 0, tested: 0, attached: 0, detached: 0 };
  let seq = 0, list = [], dirty = false, view = null;
  const index = v => Math.min(n - 1, Math.max(0, Math.floor(v / size)));
  const cellAt = (x, z) => {
    const i = index(x), j = index(z);
    return cells[j * n + i] ??= { i, j, objects: [], mounted: new Set(), live: false };
  };
  // The same point-to-square distance as Chunks, so both agree exactly at the fog edge.
  const distance = (c, x, z) => {
    const i = c.i * size, j = c.j * size;
    return Math.sqrt(Math.max(i - x, 0, x - Math.min(N, i + size)) ** 2 + Math.max(j - z, 0, z - Math.min(N, j + size)) ** 2);
  };
  function around(x, z, radius, fn) {
    for (let j = index(z - radius - size), J = index(z + radius + size); j <= J; j++)
      for (let i = index(x - radius - size), I = index(x + radius + size); i <= I; i++) {
        const c = cells[j * n + i];
        if (c) fn(c);
      }
  }
  const wanted = (c, pad) => distance(c, view.fx, view.fz) < view.visible + pad ||
    distance(c, view.tx, view.tz) <= view.reach + pad;
  function attach(e) { parent.add(e.m); stats.attached++; dirty = true; }
  function detach(e) { e.m.visible = false; parent.remove(e.m); stats.detached++; dirty = true; }
  function show(c, on) {
    if (c.live === on) return;
    c.live = on;
    on ? live.add(c) : live.delete(c);
    for (const e of c.mounted) on ? attach(e) : detach(e);
  }
  return {
    stats,
    add(o, x, z) {
      const e = { o, m: null, seq: seq++, cell: cellAt(x, z) };
      entries.set(o, e);
      // Built pieces drive their neighbours' facing, so they are never skipped.
      if (o.piece) pieces.push(o);
      else e.cell.objects.push(o);
    },
    // Every built piece, then the scenery within reach of building or still on the frame list.
    each(x, z, radius, fn) {
      const near = new Set(live);
      around(x, z, radius, c => { if (distance(c, x, z) <= radius) near.add(c); });
      for (const o of pieces) { stats.visited++; fn(o); }
      for (const c of near) for (const o of c.objects) { stats.visited++; fn(o); }
      // Something harvested far away still gives up its cached mesh at the next scan.
      for (const e of mounted) if (e.o.gone && !e.o.piece && !near.has(e.cell)) { stats.visited++; fn(e.o); }
    },
    mount(o, m) {
      const e = entries.get(o);
      e.m = m;
      e.cell.mounted.add(e);
      mounted.add(e);
      m.visible = false;
      if (e.cell.live) attach(e);
      else if (view && wanted(e.cell, 0)) show(e.cell, true);
    },
    drop(o) {
      const e = entries.get(o);
      if (!e?.m) return;
      if (e.cell.live) detach(e);
      e.cell.mounted.delete(e);
      mounted.delete(e);
      e.m = null;
    },
    // visible: how far a mesh can be seen from the player; reach: how far it can tick or light from the camera target.
    focus(fx, fz, visible, tx, tz, reach) {
      if (view && view.fx === fx && view.fz === fz && view.visible === visible &&
          view.tx === tx && view.tz === tz && view.reach === reach) return;
      view = { fx, fz, visible, tx, tz, reach };
      for (const c of live) { stats.tested++; if (!wanted(c, slack)) show(c, false); }
      const enter = c => { if (!c.live) { stats.tested++; if (wanted(c, 0)) show(c, true); } };
      around(fx, fz, visible, enter);
      around(tx, tz, reach, enter);
    },
    // Attached meshes in the order the world listed them.
    shown() {
      if (dirty) {
        list = [];
        for (const c of live) for (const e of c.mounted) list.push(e);
        list.sort((a, b) => a.seq - b.seq);
        dirty = false;
      }
      return list;
    },
    // Cached meshes round a point, attached or not.
    near(x, z, radius) {
      const found = [];
      around(x, z, radius, c => { for (const e of c.mounted) found.push(e); });
      return found;
    },
    clear() {
      for (const c of live) for (const e of c.mounted) detach(e);
      cells.fill(undefined); entries.clear(); live.clear(); mounted.clear(); pieces.length = 0;
      seq = 0; list = []; dirty = false; view = null;
    }
  };
}
