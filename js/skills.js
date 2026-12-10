// Skills, the Sims way: six things you get better at by doing them, each with ten levels and a perk that grows.
//   Cooking (the stove), Fitness (the gym, and street fights), Knowledge (the library and the academy),
//   Charisma (talking to people), Groove (the club and Neon Beat), Handiness (the forge and building).
// And the Iron Lotus Gym gets real workouts: a treadmill you keep at pace, a heavy bag you hit on the beat, and squats.
// A workout costs energy and hygiene (go and shower), gives fun and a lot of Fitness.
export const SKILLS = {
  cook: ['Cooking', '🍳', '#ff8a9a', L => `Dishes come out Delicious more easily (+${L * 2}% leeway)`],
  fit: ['Fitness', '💪', '#5fe0c8', L => `Move ${L}% faster · +${(L * 0.4).toFixed(1)} attack`],
  mind: ['Knowledge', '📚', '#a77bff', L => `XP +${(L * 1.5).toFixed(1)}%`],
  charm: ['Charisma', '💬', '#ff6ad5', L => `${L * 4}% chance people you talk to slip you a gift`],
  groove: ['Groove', '🕺', '#8fd3ff', L => `Crit +${(L * 0.5).toFixed(1)}% (timing is everything)`],
  craft: ['Handiness', '🔧', '#c99aff', L => `+${(L * 0.3).toFixed(1)} attack from a well-kept blade`],
};
const need = L => 40 + L * 35; // XP from level L to L+1
export function initSkills(api) {
  const { P, sfx, toast, float, save, life, gainXP } = api;
  const S = () => (P.stats.skills ||= {});
  const lvl = k => (S()[k] || [0, 0])[0];
  function gain(k, n) {
    if (!SKILLS[k] || !(n > 0)) return; const s = S(), v = s[k] || (s[k] = [0, 0]); if (v[0] >= 10) return; v[1] += n;
    float(P.x + 10, P.y - 38, `${SKILLS[k][1]} +${Math.round(n)}`, SKILLS[k][2]);
    while (v[0] < 10 && v[1] >= need(v[0])) { v[1] -= need(v[0]); v[0]++; const [nm, ic, col, perk] = SKILLS[k];
      sfx('rank'); float(P.x, P.y - 56, `${ic} ${nm} ${v[0]}!`, col, true); toast(`${ic} ${nm} reached level ${v[0]}. ${perk(v[0])}.`, 3400); api.onLevel && api.onLevel(k, v[0]); }
    save();
  }
  function bonus(stat) { if (stat === 'speed') return lvl('fit'); if (stat === 'dmg') return lvl('fit') * 0.4 + lvl('craft') * 0.3; if (stat === 'xp') return lvl('mind') * 1.5; if (stat === 'crit') return lvl('groove') * 0.5; return 0; }
  function html() {
    return `<div class="lfSec">🎯 Skills</div><div class="skGrid">${Object.entries(SKILLS).map(([k, [nm, ic, col, perk]]) => { const v = S()[k] || [0, 0], L = v[0], f = L >= 10 ? 100 : v[1] / need(L) * 100;
      return `<div class="skItem" style="--c:${col}"><i>${ic}</i><div><b>${nm} <em>${L}</em></b><span><s style="width:${f.toFixed(0)}%"></s></span><small>${L ? perk(L) : HOW[k]}</small></div></div>`; }).join('')}</div>`;
  }
  const HOW = { cook: 'Cook at your stove', fit: 'Work out at the Iron Lotus Gym, or win fights', mind: 'Read and study at the library or academy', charm: 'Talk to people round the city', groove: 'Dance at the club or play Neon Beat', craft: 'Craft at the forge, or build' };
  // charisma: people you chat with sometimes give you something
  const talked = {}; function talk(n) { const d = api.day(), key = (n && (n.id || n.name)) + '|' + d; if (talked[key]) return; talked[key] = 1; gain('charm', 4);
    const L = lvl('charm'); if (L && Math.random() < L * 0.04) { const c = 3 + ((Math.random() * 8) | 0) + L; P.inv.coin = (P.inv.coin || 0) + c; sfx('coin'); toast(`💬 ${n && n.name ? n.name : 'They'} liked chatting with you and slipped you $${c}.`, 2600); } }

  /* ---------- the gym ---------- */
  const W = { run: ['🏃', 'Treadmill', 'Tap left, right, left… keep the pace in the green'], bag: ['🥊', 'Heavy bag', 'Hit when the ring closes on the bag'], lift: ['🏋️', 'Squats', 'Hold to go down, let go in the pink'] };
  let el = null, g = null, raf = 0;
  function sheet() { if (el) return el; el = document.createElement('div'); el.id = 'gymSheet'; document.body.appendChild(el);
    el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-g]'); if (!b) return; const k = b.dataset.g; e.preventDefault();
      if (k === 'x') close(); else if (k === 'pick') start(b.dataset.v); else if (g && !g.done) press(k, true); else if (k === 'again') pick(); });
    el.addEventListener('pointerup', e => { if (g && !g.done && g.k === 'lift') press('lift', false); });
    el.addEventListener('pointercancel', () => { if (g && !g.done && g.k === 'lift') press('lift', false); });
    return el; }
  function open(html) { api.onOpen && api.onOpen(); sheet().innerHTML = html; el.classList.add('open'); }
  function close() { if (el) el.classList.remove('open'); cancelAnimationFrame(raf); if (g && !g.done) sfx('deny'); g = null; P.workout = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function pick(first) {
    const st = (P.stats.gym ||= {}), N = life().needs(); if (first && st.train !== api.day()) { if ((P.inv.coin || 0) < 5) { toast('A day pass is $5.'); sfx('deny'); return; } P.inv.coin -= 5; st.train = api.day(); sfx('coin'); toast('🎟 Day pass: $5. Train as much as your legs allow today.', 2200); save(); }
    open(`<div class="eatsCard gyCard"><div class="eatsTop"><b>🏋️ Iron Lotus Gym</b><small>Energy ${Math.round(N.nrg)} · each workout costs 12 energy and 15 hygiene</small><button data-g="x">✕</button></div>
      <div class="gyPick">${Object.entries(W).map(([k, [ic, nm, how]]) => `<button data-g="pick" data-v="${k}"><i>${ic}</i><b>${nm}</b><small>${how}</small></button>`).join('')}</div>
      <div class="gyLvl">💪 Fitness <b>${lvl('fit')}</b><span><s style="width:${((S().fit || [0, 0])[1] / need(lvl('fit')) * 100).toFixed(0)}%"></s></span></div></div>`); sfx('ui');
  }
  function start(k) {
    const N = life().needs(); if (N.nrg < 12) { toast('💤 Too tired to train. Sleep, or a drink from the Mart.', 2600); sfx('deny'); return; }
    g = { k, t: 0, dur: k === 'run' ? 10 : 99, sc: [], pace: 0.3, inT: 0, foot: '', n: 0, ring: 1, down: false, depth: 0, z: 0.72 + Math.random() * 0.12, msg: '', flash: 0, reps: 0 };
    P.workout = { k, hit: 0, down: false }; sfx('equip'); loop(); }
  function press(k, on) { const q = g; if (!q) return;
    if (q.k === 'run' && on && (k === 'L' || k === 'R')) { if (q.foot === k) { q.pace = Math.max(0, q.pace - 0.18); q.msg = 'Stumble!'; sfx('deny'); } else { q.pace = Math.min(1.2, q.pace + 0.11); sfx('step'); q.msg = ''; } q.foot = k; q.flash = 0.08; }
    if (q.k === 'bag' && on && k === 'hit') { const d = Math.abs(q.ring - 0.25), s = d < 0.06 ? 1 : d < 0.14 ? 0.6 : 0.15; q.sc.push(s); q.n++; q.msg = s >= 1 ? 'POW!' : s > 0.5 ? 'Good' : 'Miss'; sfx(s >= 1 ? 'crit' : s > 0.5 ? 'punch' : 'swing'); P.workout.hit++; q.flash = 0.12; q.ring = 1.05; if (q.n >= 8) done(); }
    if (q.k === 'lift' && k === 'lift') { if (on) q.down = true; else if (q.down) { q.down = false; const d = Math.abs(q.depth - q.z), s = d < 0.06 ? 1 : d < 0.13 ? 0.6 : 0.2; q.sc.push(s); q.reps++; q.msg = s >= 1 ? 'Perfect rep!' : s > 0.5 ? 'Good rep' : q.depth < q.z ? 'Go lower' : 'Too deep'; sfx(s >= 1 ? 'quest' : 'ui'); q.z = 0.68 + Math.random() * 0.2; if (q.reps >= 6) done(); } }
    draw(); }
  function done() {
    const q = g; if (!q || q.done) return; const sc = q.k === 'run' ? Math.min(1, q.inT / (q.dur * 0.75)) : q.sc.reduce((a, b) => a + b, 0) / Math.max(1, q.sc.length);
    q.done = true; q.score = sc; P.workout = null; const xp = Math.round(12 + sc * 30), N = life(); N.nrg(-12); N.hyg(-15); N.fun(6); P.stam = 100;
    gain('fit', xp); gainXP(Math.round(8 + sc * 12)); P.stats.workouts = (P.stats.workouts || 0) + 1; sfx(sc > 0.8 ? 'level' : 'quest');
    const g2 = sc > 0.85 ? 'S' : sc > 0.65 ? 'A' : sc > 0.4 ? 'B' : 'C';
    open(`<div class="eatsCard gyCard gyDone"><div class="gyGrade g${g2}">${g2}</div><b>${W[q.k][1]} done</b><small>💪 Fitness +${xp} · energy −12 · hygiene −15 · fun +6</small>
      <div class="lfBtns"><button data-g="again" class="lfGo">Another set</button><button data-g="x">Done</button></div><div class="lfNote">Sweaty? The shower at your place makes you Fresh.</div></div>`);
  }
  function loop() { cancelAnimationFrame(raf); let last = performance.now();
    const f = now => { const q = g; if (!q || q.done) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; q.t += dt; if (q.flash > 0) q.flash -= dt;
      if (q.k === 'run') { q.pace = Math.max(0, q.pace - dt * 0.3); if (q.pace > 0.55 && q.pace < 0.9) q.inT += dt; if (q.t >= q.dur) return done(); }
      if (q.k === 'bag') { q.ring -= dt * (0.55 + q.n * 0.05); if (q.ring < 0) { q.sc.push(0); q.n++; q.msg = 'Too slow'; q.ring = 1.05; if (q.n >= 8) return done(); } }
      if (q.k === 'lift') { q.depth = Math.max(0, Math.min(1, q.depth + (q.down ? dt * 0.75 : -dt * 1.6))); P.workout.down = q.depth > 0.35; if (q.t > 40) return done(); }
      P.workout.pace = q.pace; draw(); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); }
  function draw() { const q = g; if (!q || q.done || !el) return; const [ic, nm, how] = W[q.k]; let play = '';
    if (q.k === 'run') play = `<div class="gyRun"><div class="gyPace"><s class="ok"></s><i style="left:${Math.min(100, q.pace / 1.2 * 100)}%"></i></div><small>${Math.max(0, q.dur - q.t).toFixed(1)}s · in the green ${q.inT.toFixed(1)}s</small>
      <div class="gyFeet"><button data-g="L" class="${q.foot === 'L' && q.flash > 0 ? 'on' : ''}">👟 L</button><button data-g="R" class="${q.foot === 'R' && q.flash > 0 ? 'on' : ''}">R 👟</button></div></div>`;
    if (q.k === 'bag') play = `<div class="gyBag"><div class="gyTarget${q.flash > 0 ? ' hit' : ''}"><b>🥊</b><s style="transform:scale(${Math.max(0.05, Math.min(1, q.ring)).toFixed(3)})"></s></div><small>${q.n}/8</small><button data-g="hit" class="lfAct">🥊 Hit</button></div>`;
    if (q.k === 'lift') play = `<div class="gyLift"><div class="gyBar"><s class="zone" style="top:${((q.z - 0.06) * 100).toFixed(1)}%"></s><i style="top:${(q.depth * 100).toFixed(1)}%"></i></div><small>Reps ${q.reps}/6</small><button data-g="lift" class="lfAct">⬇ Hold to squat</button></div>`;
    el.innerHTML = `<div class="eatsCard gyCard"><div class="eatsTop"><b>${ic} ${nm}</b><small>${how}</small><button data-g="x">✕</button></div>${play}${q.msg ? `<div class="lfMsg">${q.msg}</div>` : ''}</div>`; }
  return { gain, lvl, bonus, html, talk, gym: () => pick(true), close, isOpen, get working() { return !!(g && !g.done); } };
}
