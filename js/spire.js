// The Hollow Spire: Aozora's endgame. Eight floors fought one after another at the ring of stones, each against the clock.
// Clear a floor with time to spare for three stars. Each floor has a ley line that boosts one element by half, so the
// heroes you bring matter. Floors 4 and 8 end with a warden. Stars earned the first time in a cycle pay Star Glass, and
// three stars on a warden floor pays a relic. Everything resets every two weeks, like the moon over the Spire.
const DAY = 864e5, CYCLE = 14 * DAY, EPOCH = Date.UTC(2026, 0, 5);
const EL = { pyro: ['Pyro', '#ff7a5a'], hydro: ['Hydro', '#4fb4ff'], electro: ['Electro', '#b57aff'], cryo: ['Cryo', '#9fefff'] };
export const FLOORS = [
  { n: 'Stairwell of Echoes', ley: 'pyro', waves: [[['slime', 5]], [['wolf', 3], ['slime', 2]]] },
  { n: 'Hall of Lost Names', ley: 'electro', waves: [[['shade', 4], ['wolf', 2]], [['boar', 2], ['shade', 2]]] },
  { n: 'The Drowned Atrium', ley: 'hydro', waves: [[['ember', 4], ['shade', 2]], [['ember', 3], ['wolf', 3]]], shields: 1 },
  { n: 'First Gate', ley: 'cryo', waves: [[['wolf', 4], ['shade', 3]]], boss: ['boar', 'Warden Okuro', 420], shields: 1 },
  { n: 'Gallery of Glass', ley: 'electro', waves: [[['wolf', 5], ['shade', 3]], [['boar', 2], ['drone', 3]]], shields: 2 },
  { n: 'The Ember Choir', ley: 'hydro', waves: [[['ember', 6]], [['ember', 4], ['boar', 2]]], shields: 2 },
  { n: 'Moonless Terrace', ley: 'pyro', waves: [[['shade', 5], ['drone', 2]], [['boar', 3], ['shade', 3], ['drone', 2]]], shields: 3 },
  { n: 'Throne of the Hollow', ley: 'cryo', waves: [[['shade', 4], ['boar', 2]]], boss: ['shade', 'The Hollow Sovereign', 720], shields: 2 },
];
const LIMIT = 120, STAR_AT = [80, 40]; // seconds on the clock: 3★ with 80 left, 2★ with 40 left, 1★ for any clear
const fmt = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;

export function initSpire(api) {
  const { P, T, sfx, toast, banner, burst, float, shake, ring, music, save } = api;
  let run = null, hudEl = null;
  const cycNo = () => Math.floor((Date.now() - EPOCH) / CYCLE), daysLeft = () => Math.max(1, Math.ceil((EPOCH + (cycNo() + 1) * CYCLE - Date.now()) / DAY));
  function S() { let s = P.stats.spire; const c = cycNo(); if (!s || s.cyc !== c) { s = P.stats.spire = { cyc: c, stars: {}, best: {}, relic: {}, all: (s && s.all) || 0 }; } return s; }
  const total = () => Object.values(S().stars).reduce((a, b) => a + b, 0), open = f => f === 0 || (S().stars[f - 1] || 0) > 0;
  const stars = left => left >= STAR_AT[0] ? 3 : left >= STAR_AT[1] ? 2 : 1;
  const ley = () => run && run.on ? FLOORS[run.f].ley : null;
  function start(f) {
    if (run) { toast('You are already in the Spire.'); return false; } if (!open(f)) { toast('Clear the floor below first.'); sfx('deny'); return false; }
    const why = api.busy(); if (why) { toast(why); sfx('deny'); return false; } const c = api.at(); if (!c) { toast('The Spire is not open on this floor of the world.'); return false; }
    api.purge(e => Math.hypot(e.x - c.x, e.y - c.y) > 280); api.teleport(c.x, c.y + 34);
    run = { f, wave: 0, wait: 3, t: 0, on: true, boss: null, mt: 4 }; document.body.classList.add('spire'); music('boss'); sfx('bell'); shake(0.4);
    const F = FLOORS[f], L = EL[F.ley]; ring(c.x, c.y, 90, '#7ab8ff'); burst(c.x, c.y - 10, '#7ab8ff', 30, 90, 1, -20);
    banner(`HOLLOW SPIRE · FLOOR ${f + 1}`, F.n.toUpperCase(), `Ley line: ${L[0]} damage +50% · ${fmt(LIMIT)} on the clock`, 'warn', 3200); return true;
  }
  function spawn(list, bossDef) {
    const c = api.at(), F = FLOORS[run.f], k = 1.2 + run.f * 0.38, pw = api.power(); let i = 0; const n = list.reduce((t, [, m]) => t + m, 0) + (bossDef ? 1 : 0); const made = [];
    const at = () => { const a = (i++ / Math.max(1, n)) * Math.PI * 2 + Math.random() * 0.5, r = 40 + Math.random() * 16; return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.85]; };
    for (const [kind, m] of list) for (let j = 0; j < m; j++) { const [x, y] = at(), e = api.mkEnemy(kind, x, y); e.spire = true; e.fromBoss = true; e.fade = kind === 'shade' ? 0 : 1; e.hp = e.max = Math.round(e.max * k + pw * 0.4); api.add(e); made.push(e); burst(x, y - 6, '#7ab8ff', 8, 30, 0.5, -20); }
    for (let s = 0; s < (F.shields || 0) && s < made.length; s++) api.shield(made[(s * 3) % made.length]);
    if (bossDef) { const [x, y] = at(), e = api.mkEnemy(bossDef[0], x, y); e.spire = true; e.fromBoss = true; e.fade = 1; e.rare = bossDef[1]; e.warden = true; e.hp = e.max = Math.round(bossDef[2] * (1 + run.f * 0.12) + pw * 6); api.add(e); api.shield(e); run.boss = e; run.mt = 3; burst(x, y - 8, '#ff6ad5', 24, 70, 0.9, -20); shake(0.5); sfx('slamWarn'); }
  }
  function end(won) {
    const r = run; if (!r) return; run = null; document.body.classList.remove('spire'); api.purge(e => !e.spire); api.clearTeles(); music(null); if (hudEl) hudEl.hidden = true;
    if (!won) { banner('HOLLOW SPIRE', 'THE FLOOR RESETS', `Floor ${r.f + 1} · ${r.t >= LIMIT ? 'out of time' : 'you fell'}. Bring heroes for its ley line and try again.`, 'warn', 3400); sfx('deny'); return; }
    const s = S(), left = LIMIT - r.t, got = stars(left), was = s.stars[r.f] || 0, F = FLOORS[r.f];
    if (got > was) { s.stars[r.f] = got; const g = (got - was) * 20; api.glass(g); s.all = (s.all || 0) + (got - was); }
    if (!s.best[r.f] || r.t < s.best[r.f]) s.best[r.f] = Math.round(r.t);
    if (got === 3 && F.boss && !s.relic[r.f]) { s.relic[r.f] = 1; api.relic(r.f >= 7 ? 5 : 4); }
    P.stats.spireClears = (P.stats.spireClears || 0) + 1; api.coin(30 + r.f * 15);
    banner(`FLOOR ${r.f + 1} CLEARED`, '★'.repeat(got) + '☆'.repeat(3 - got), `${fmt(r.t)} · ${got > was ? `+${(got - was) * 20} Star Glass` : 'no new stars'}${got === 3 && F.boss && s.relic[r.f] === 1 ? ' · relic' : ''}`, 'clear', 4200);
    if (got === 3 && F.boss) s.relic[r.f] = 2; sfx('level'); shake(0.5); const c = api.at(); burst(c.x, c.y - 10, '#7ab8ff', 40, 100, 1.1, -20); ring(c.x, c.y, 90, '#ff6ad5');
    api.feats && api.feats(); save();
    if (r.f + 1 < FLOORS.length) { run = { f: r.f + 1, next: 6, on: false }; document.body.classList.add('spire'); toast(`Floor ${r.f + 2} in 6s · open the Spire app to leave`, 3000); }
  }
  function leave() { if (!run) return; if (run.on) end(false); else { run = null; document.body.classList.remove('spire'); if (hudEl) hudEl.hidden = true; } }
  function mech(dt) { // wardens drop rings of purple ground where you and your party stand
    const e = run.boss; if (!e || e.dead || (run.mt -= dt) > 0) return; run.mt = Math.max(3.2, 6 - run.f * 0.3);
    api.tele(P.x, P.y, 26, 1.1); if (run.f >= 7) { const c = api.at(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + run.t; api.tele(c.x + Math.cos(a) * 44, c.y + Math.sin(a) * 38, 20, 1.4); } }
    float(e.x, e.y - 40, run.f >= 7 ? 'The Sovereign remembers you' : 'Okuro stamps', '#ff6ad5', true); sfx('slamWarn');
  }
  function tick(dt) {
    if (!run) { if (hudEl) hudEl.hidden = true; return; }
    if (!run.on) { if ((run.next -= dt) <= 0) { const f = run.f; run = null; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.4); start(f); } hud(); return; }
    if (P.dead) { end(false); return; } const c = api.at(); if (!c) { end(false); return; }
    const d = Math.hypot(P.x - c.x, (P.y - c.y) * 1.13); if (d > 70) { const k = 70 / d; P.x = c.x + (P.x - c.x) * k; P.y = c.y + (P.y - c.y) * k; }
    for (const e of api.enemies()) if (e.spire) { const de = Math.hypot(e.x - c.x, (e.y - c.y) * 1.13); if (de > 72) { const k = 72 / de; e.x = c.x + (e.x - c.x) * k; e.y = c.y + (e.y - c.y) * k; } }
    if ((run.edge = (run.edge || 0) - dt) <= 0) { run.edge = 0.5; ring(c.x, c.y, 72, run.t > LIMIT - STAR_AT[1] ? '#ff6a8a' : '#7ab8ff'); }
    const F = FLOORS[run.f]; hud();
    if (run.wait > 0) { if ((run.wait -= dt) <= 0) { run.wave++; const last = run.wave > F.waves.length; spawn(last ? [] : F.waves[run.wave - 1], last ? F.boss : null); if (last) banner('WARDEN', F.boss[1].toUpperCase(), 'Break its shield with the right element', 'warn', 2000); } return; }
    run.t += dt; if (run.t >= LIMIT) { end(false); return; }
    mech(dt);
    if (!api.enemies().some(e => e.spire && !e.dead)) { if (run.wave < F.waves.length + (F.boss ? 1 : 0)) { run.wait = 1.2; return; } end(true); }
  }
  let hk = '';
  function hud() {
    if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'spireHud'; document.body.appendChild(hudEl); }
    const r = run; hudEl.hidden = false;
    if (!r.on) { const k = 'n' + Math.ceil(r.next); if (k !== hk) { hk = k; hudEl.innerHTML = `<small>HOLLOW SPIRE</small><b>Floor ${r.f + 1} in ${Math.ceil(r.next)}</b>`; } return; }
    const left = LIMIT - r.t, st = stars(left), L = EL[FLOORS[r.f].ley], k = Math.ceil(left) + '|' + r.wave;
    if (k === hk) return; hk = k;
    hudEl.innerHTML = `<small>FLOOR ${r.f + 1} · <i style="color:${L[1]}">${L[0]} +50%</i></small><b class="${left < 20 ? 'low' : ''}">${fmt(left)}</b><span>${'★'.repeat(st)}<em>${'★'.repeat(3 - st)}</em></span>`;
  }
  // the phone app
  function view() {
    const s = S(), tot = total(), max = FLOORS.length * 3;
    const rows = FLOORS.map((F, i) => { const st = s.stars[i] || 0, ok = open(i), L = EL[F.ley];
      return `<div class="spf${ok ? '' : ' lock'}${st === 3 ? ' full' : ''}" style="--c:${L[1]}"><div class="spn">${i + 1}</div><div class="spi"><b>${F.n}${F.boss ? ' <u>WARDEN</u>' : ''}</b><span><i>${L[0]} +50%</i> · ${F.waves.length} wave${F.waves.length > 1 ? 's' : ''}${F.boss ? ' + warden' : ''}${F.shields ? ` · ${F.shields} shield${F.shields > 1 ? 's' : ''}` : ''}</span><small>${s.best[i] ? 'Best ' + fmt(s.best[i]) : ok ? 'Not cleared this cycle' : 'Clear floor ' + i + ' first'}</small></div>
        <div class="sps"><em>${'★'.repeat(st)}<s>${'★'.repeat(3 - st)}</s></em>${ok ? `<button data-sp="${i}">${st ? 'Retry' : 'Enter'}</button>` : ''}</div></div>`; }).join('');
    return `<div class="spire"><div class="sphero"><div><small>HOLLOW SPIRE · RESETS IN ${daysLeft()} DAY${daysLeft() > 1 ? 'S' : ''}</small><b>${tot} / ${max} ★</b><span>${fmt(LIMIT)} per floor · 3★ with ${fmt(STAR_AT[0])} left, 2★ with ${fmt(STAR_AT[1])}</span></div><div class="spbar"><s style="width:${(tot / max * 100).toFixed(1)}%"></s></div></div>
      ${run ? `<button class="spleave" data-sp="leave">Leave the Spire</button>` : ''}
      <div class="spnote">Every new star this cycle: <b>+20 Star Glass</b>. Three stars on a warden floor: <b>a relic</b>. Fought at the ring of stones beyond the city.</div>${rows}</div>`;
  }
  function appClick(e) { const b = e.target.closest('[data-sp]'); if (!b) return false; const v = b.dataset.sp; if (v === 'leave') { leave(); return true; } if (start(+v)) { api.close(); return false; } return true; }
  return { tick, view, appClick, leave, start, get on() { return !!(run && run.on); }, get active() { return !!run; }, ley, total, S };
}
