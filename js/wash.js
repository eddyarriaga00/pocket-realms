// Sakura Wash: a pink-lit tunnel over the west avenue. Roll in, stop, and tap Wash: the brushes spin, foam and spray fly, the
// dents come out and the car leaves sparkling. With the police after you, tap Respray instead (GTA's old trick): a new colour
// and the cops lose you, as long as none of them is close enough to watch you drive in.
const PAINTS = [0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6];
export function initWash(api) {
  const { P, T, sfx, toast, banner, float, burst, save, city, world, wanted, carName } = api;
  let spot = null, spotW = null, job = null;
  function where() {
    const C = city(); if (!C) return null; const w = world(); if (spotW === w) return spot; spotW = w; spot = null;
    for (const d of [-2, 2, -3, 3, 1]) { const i = C.si + C.streets[0], j = C.sj + d; if (w.road[j * api.N + i] === 3 && w.road[j * api.N + i - 1] === 3) { spot = { x: i, y: j + 0.5 }; break; } }
    if (spot && api.clear) api.clear(spot); return spot;
  }
  const near = () => { const s = where(); return !!(s && P.car && !P.car.boat && !P.car.loan && !job && Math.hypot(P.x / T - s.x, P.y / T - s.y) < 2.6 && Math.abs(P.car.v) < 70); };
  function start(kind) {
    const price = kind === 'spray' ? 60 + wanted.stars * 20 : 12; if ((P.inv.coin || 0) < price) { sfx('deny'); toast(`That is $${price}.`); return; }
    if (kind === 'spray' && [...wanted.cops, ...wanted.cars].some(c => Math.hypot(c.x - P.x, c.y - P.y) < 10 * T)) { sfx('deny'); toast('Not with a cop watching. Lose them first, then roll in.'); return; }
    P.inv.coin -= price; api.renderInv && api.renderInv(); job = { kind, t: 0, dur: kind === 'spray' ? 4.2 : 3.6, price }; P.car.v = 0; sfx('splash'); sfx('rev');
    toast(kind === 'spray' ? 'Respray: hold still...' : 'Brushes on. Sit back.', 1500);
  }
  function tick(dt) {
    if (P.car && P.car.shine > 0) P.car.shine -= dt;
    if (!job) return; if (!P.car || P.dead) { job = null; return; } const s = where(); job.t += dt; P.car.v = 0;
    const x = s.x * T, y = s.y * T, k = job.t / job.dur;
    if (Math.random() < dt * 14) burst(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 30, Math.random() < 0.5 ? '#ffffff' : job.kind === 'spray' ? '#c9a4ff' : '#ffc4ea', 3, 40, 0.6, -50); // foam
    if (Math.random() < dt * 8) burst(x + (Math.random() < 0.5 ? -36 : 36), y, '#bfe8ff', 4, 90, 0.4, -20); // spray jets from the walls
    if (job.kind === 'spray' && k > 0.45 && !job.painted) { job.painted = 1; const cur = P.car.hue || 0; let h = cur; while (Math.abs(h - cur) < 0.5) h = PAINTS[(Math.random() * PAINTS.length) | 0]; P.car.hue = h; sfx('spray'); }
    if (k >= 1) { const kind = job.kind; job = null; P.car.hp = 100; P.car.burn = 0; P.car.warned = 0; P.car.shine = 40; sfx('coin'); P.stats.washes = (P.stats.washes || 0) + 1;
      burst(x, y - 10, '#ffffff', 18, 70); burst(x, y - 10, '#ff9be4', 10, 60);
      if (kind === 'spray') { const s0 = wanted.stars; wanted.clear(); banner('RESPRAYED', 'COPS LOST', `${carName(P.car.model)} in a new colour. ${s0} star${s0 === 1 ? '' : 's'} gone`, 'level', 2400); api.feed && api.feed('spray'); }
      else { float(P.x, P.y - 34, 'Sparkling!', '#ff9be4'); toast('Clean, shining and every dent out. Drive safe!', 2000); }
      if (P.car.mine && api.keep) api.keep(P.car); save(); }
  }
  return { where, near, start, tick, get busy() { return !!job; }, get job() { return job && { kind: job.kind, k: job.t / job.dur }; } };
}
