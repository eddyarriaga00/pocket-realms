// Time trials: Genshin's challenge monoliths in Aozora. Touch one and a ring of light counts you in, then a trail of orbs
// appears: collect them all before the clock runs out. Street sprints run the avenues, rooftop runs hop a chain of roofs
// (climb, leap, glide), and sky rings spiral up a wind current and fan out over the streets. First clear pays well.
export const TT_COL = '#ff7ad9';
export function initTrials(api) {
  const { P, T, N, sfx, toast, banner, burst, float, gainXP, save, world, floor, blocked, solid, buildings, heightOf, drafts } = api;
  let list = null, forW = null, run = null;
  const got = () => P.stats.trials || (P.stats.trials = []);
  const open = (x, y) => { const W = world(), i = x | 0, j = y | 0; if (i < 4 || j < 4 || i > N - 5 || j > N - 5 || solid(W.tiles[j * N + i])) return false; return !blocked(x * T, y * T, 9) && drafts().every(d => Math.hypot(d.x - x, d.y - y) > 2.4); };
  function gen() {
    const W = world(); forW = W; list = []; const C = W.town && W.town.city; if (!C) { list = null; return; }
    let s = (W.seed | 0) ^ 0x71a1; const r = () => ((s = (Math.imul(s, 1103515245) + 12345) | 0) >>> 0) / 4294967296;
    const v = C.streets, X = v.map(a => C.si + a), Y = v.map(a => C.sj + a);
    // street sprints: down one avenue and round the corner into the next, orbs every few tiles a little off the centre line
    for (const [k, [a, b, dx]] of [[1, 0, 1], [2, 3, -1]].entries()) {
      const sx = X[a] + 0.5 - dx * 17, sy = Y[b] + 0.5, ny = b === 0 ? 1 : -1, pts = [];
      for (let i = 1; i <= 6; i++) pts.push([sx + dx * i * 2.8, sy + (i % 2 ? 1 : -1) * 0.9, 0.5]);
      for (let i = 1; i <= 4; i++) pts.push([X[a] + 0.5 + (i % 2 ? 0.9 : -0.9), sy + ny * i * 4.2, 0.5]);
      if (open(sx - dx * 1.5, sy + ny * 2.4)) list.push({ id: 'st' + k, kind: 'Street sprint', x: sx - dx * 1.5, y: sy + ny * 2.4, time: 0, pts }); }
    // rooftop runs: a chain of near neighbours, an orb on every roof
    const B = buildings().filter(b => heightOf(b) < 9);
    for (let k = 0, n = 0; k < 60 && n < 2 && B.length > 5; k++) { const b0 = B[(r() * B.length) | 0], chain = [b0], c = b => [b.rect[0] + b.rect[2] / 2, b.rect[1] + b.rect[3] / 2];
      while (chain.length < 6) { const [lx, ly] = c(chain[chain.length - 1]); let best = null, bd = 11; for (const b of B) { if (chain.includes(b)) continue; const [x, y] = c(b), d = Math.hypot(x - lx, y - ly); if (d > 1.5 && d < bd && Math.abs(heightOf(b) - heightOf(chain[chain.length - 1])) < 3.2) { bd = d; best = b; } } if (!best) break; chain.push(best); }
      if (chain.length < 4 || list.some(q => q.roofs && q.roofs.some(b => chain.includes(b)))) continue; const [fx, fy] = c(b0), base = [[fx, fy + b0.rect[3] / 2 + 1.6], [fx, fy - b0.rect[3] / 2 - 1.6], [fx + b0.rect[2] / 2 + 1.6, fy], [fx - b0.rect[2] / 2 - 1.6, fy]].find(p => open(p[0], p[1]) && !list.some(q => Math.hypot(q.x - p[0], q.y - p[1]) < 10)); if (!base) continue;
      list.push({ id: 'rf' + n, kind: 'Rooftop run', x: base[0], y: base[1], time: 75, pts: chain.map(b => [...c(b), heightOf(b) + 0.6]), roofs: chain }); n++; }
    // sky rings: up a wind current and out over the street in a falling arc
    const D = drafts().filter(d => d.top > 10).slice(0, 2);
    D.forEach((d, k) => { const pts = []; for (let i = 0; i < 4; i++) { const a = i * 1.6; pts.push([d.x + Math.cos(a) * 0.6, d.y + Math.sin(a) * 0.6, 2.5 + i * (d.top - 3) / 3]); }
      const a0 = r() * 6.283; for (let i = 1; i <= 4; i++) pts.push([d.x + Math.cos(a0) * i * 4, d.y + Math.sin(a0) * i * 4, Math.max(1.5, d.top - i * 2.4)]);
      for (let t = 0; t < 12; t++) { const a = t * 0.52, x = d.x + Math.cos(a) * 3.2, y = d.y + Math.sin(a) * 3.2; if (open(x, y)) { list.push({ id: 'sk' + k, kind: 'Sky ring', x, y, time: 45, pts }); break; } } });
  }
  const pathLen = q => q.pts.reduce((d, p, i) => d + Math.hypot(p[0] - (i ? q.pts[i - 1][0] : q.x), p[1] - (i ? q.pts[i - 1][1] : q.y)), 0);
  function ensure() { if (floor() !== 1 || (api.ready && !api.ready())) return null; const W = world(); if (!list || forW !== W) { gen(); for (const q of list || []) q.time = Math.round(pathLen(q) / (q.kind === 'Street sprint' ? 5.5 : 3.2) + (q.kind === 'Rooftop run' ? 30 : q.kind === 'Sky ring' ? 18 : 6)); } return list; }
  const me = () => P.pk ? P.pk.alt : (P.jz || 0) / T;
  function near() { const L = ensure(); if (!L || run) return null; for (const q of L) if (Math.hypot(q.x * T - P.x, q.y * T - P.y) < 1.8 * T) return q; return null; }
  function start(q) {
    if (run || !q) return; const why = api.busy && api.busy(); if (why) { toast(why); sfx('deny'); return; }
    run = { q, i: 0, t0: api.now() + 3, left: q.time, got: [], count: 3 }; sfx('ttStart'); banner('TIME TRIAL', q.kind.toUpperCase(), `${q.pts.length} orbs in ${q.time} seconds`, '', 2400);
  }
  function tick() {
    if (!run) return; const t = api.now();
    if (t < run.t0) { const c = Math.ceil(run.t0 - t); if (c !== run.count) { run.count = c; sfx('ttTick'); float(P.x, P.y - 46, String(c), TT_COL, true); } return; }
    if (run.count) { run.count = 0; sfx('ttGo'); float(P.x, P.y - 46, 'GO!', TT_COL, true); }
    run.left = run.q.time - (t - run.t0);
    if (P.dead || P.car) return end(false, P.car ? 'No cars in a time trial.' : '');
    if (run.left <= 0) return end(false, 'Out of time.');
    const pts = run.q.pts, m = me();
    for (let i = 0; i < pts.length; i++) { if (run.got.includes(i)) continue; const [x, y, a] = pts[i]; if (Math.hypot(x * T - P.x, y * T - P.y) < 1.5 * T && Math.abs(a - 0.5 - m) < 1.8) {
      run.got.push(i); sfx('ttOrb'); burst(x * T, y * T - 12, TT_COL, 12, 70, 0.5, -30); if (run.got.length === pts.length) return end(true); } }
  }
  function end(win, why) {
    const q = run.q, sec = (api.now() - run.t0); run = null;
    if (!win) { banner('TIME TRIAL', 'FAILED', why || 'Try again from the monolith', 'warn', 2400); sfx('deny'); return; }
    const first = !got().includes(q.id); if (first) got().push(q.id); const best = (P.stats.ttBest ||= {}); if (!best[q.id] || sec < best[q.id]) best[q.id] = +sec.toFixed(1);
    const cash = first ? 120 : 30; P.inv.coin = (P.inv.coin || 0) + cash; if (first) { api.glass && api.glass(20); api.relic && setTimeout(() => api.relic(2, 'Time trial reward'), 1800); } gainXP(first ? 60 : 15);
    banner('TIME TRIAL', 'CLEAR', `${sec.toFixed(1)} s${best[q.id] === +sec.toFixed(1) ? ' · new best' : ''} · +$${cash}${first ? ' · +20 Star Glass' : ''}`, 'level', 3000); sfx('quest'); save();
  }
  return {
    near, start, tick, get run() { return run; },
    all: () => (ensure() || []).map(q => ({ id: q.id, x: q.x, y: q.y, kind: q.kind, done: got().includes(q.id) })), sites: () => ensure() || [],
    // the live trail for the renderer: every orb (and which are taken), the next one marked
    orbs: () => run && api.now() >= run.t0 ? run.q.pts.map((p, i) => ({ x: p[0], y: p[1], alt: p[2], got: run.got.includes(i) })) : [],
    hud: () => run ? (api.now() < run.t0 ? { count: Math.ceil(run.t0 - api.now()) } : { left: Math.max(0, run.left), n: run.got.length, of: run.q.pts.length, kind: run.q.kind }) : null,
  };
}
