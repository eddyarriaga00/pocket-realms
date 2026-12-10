// Elemental puzzles, Teyvat's way. Torches: strike each one to light it; a lit torch burns for nine seconds, so light them
// all before the first goes out. Seals: each answers to one element, the element of the hero you are playing when you
// strike it, so swap heroes to wake them all. Solve it and the chest in the middle unseals.
export const TORCH_T = 9;
export function initPuzzles(api) {
  const { P, T, sfx, banner, burst, float, toast, save, sites, solved, els, elName, elCol, onSolve } = api;
  const st = new Map(); let warnT = 0;
  const S = q => { let s = st.get(q.id); if (!s) { s = { lit: q.tot.map(() => 0) }; st.set(q.id, s); } return s; };
  // the element each seal wants: drawn from your party, so every seal can be woken with the heroes you have
  const need = (q, i) => { const E = els(); return E.length ? E[(i + q.id.charCodeAt(1)) % E.length] : 'pyro'; };
  function strike(x, y, r, el) {
    for (const q of sites()) {
      if (solved().includes(q.id) || Math.hypot(q.x * T - x, q.y * T - y) > 7 * T) continue; const s = S(q);
      q.tot.forEach((o, i) => { const ox = o.x * T, oy = o.y * T; if (Math.hypot(ox - x, oy - y) > r + 8) return;
        if (q.kind === 'torch') { if (s.lit[i] <= 0) { sfx('torch'); burst(ox, oy - 26, '#ff8a3a', 14, 50, 0.5, -40); } s.lit[i] = TORCH_T; }
        else if (!s.lit[i]) { const w = need(q, i); if (el === w) { s.lit[i] = 1; sfx('seal'); burst(ox, oy - 26, elCol(w), 18, 60, 0.6, -40); float(ox, oy - 44, elName(w), elCol(w), true); }
          else if (warnT <= 0) { warnT = 2.5; toast(`This seal answers to ${elName(w)}. Swap to a ${elName(w)} hero and strike it.`, 2400); sfx('deny'); } } });
      if (s.lit.every(v => v > 0)) solve(q);
    }
  }
  function solve(q) { if (solved().includes(q.id)) return; solved().push(q.id); st.delete(q.id); sfx('puzzle'); burst(q.x * T, q.y * T - 10, '#9ff6ff', 40, 120, 0.9, -40);
    banner('PUZZLE SOLVED', q.kind === 'torch' ? 'THE TORCHES BURN AS ONE' : 'THE SEALS ANSWER', 'A chest unseals', 'level', 2600); P.stats.puzzleN = solved().length; save(); onSolve && onSolve(q); }
  function tick(dt) {
    warnT -= dt;
    for (const [id, s] of st) { const q = sites().find(p => p.id === id); if (!q || q.kind !== 'torch') continue;
      for (let i = 0; i < s.lit.length; i++) if (s.lit[i] > 0) { s.lit[i] -= dt; if (s.lit[i] <= 0) { s.lit[i] = 0; sfx('torchOut'); } } }
  }
  // for the renderer: every site, its totems, what each wants and how lit it is
  function view() { return sites().map(q => { const s = st.get(q.id), done = solved().includes(q.id); return { id: q.id, kind: q.kind, x: q.x, y: q.y, done,
    tot: q.tot.map((o, i) => ({ x: o.x, y: o.y, el: q.kind === 'seal' ? need(q, i) : null, lit: done ? 1 : s ? (q.kind === 'torch' ? s.lit[i] / TORCH_T : s.lit[i]) : 0 })) }; }); }
  return { strike, tick, view };
}
