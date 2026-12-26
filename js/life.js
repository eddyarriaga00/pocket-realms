// Home Life: the Sims side of Aozora. Beside hunger (food) and warmth you now look after three more needs, energy,
// hygiene and fun, and together they set your mood. A good mood is a buff (more XP, sharper crits); a bad one costs you.
// Sleep refills energy, a shower makes you fresh, the TV, the couch, driving and a proper sit-down meal are fun.
// The kitchen is real now: buy groceries at the Aozora Mart (or bring fish and meat back from the wilds), then cook at
// your stove. Each recipe is a little minigame, Genshin style: chop to a rhythm, stop the heat in the pink, stir on the
// beat. Do it well and the dish comes out Delicious, with a stronger, longer buff; burn it and it is Suspicious.
// Eat it at your dining table (sit down, a plate in front of you, a proper meal) or pack it in your bento box for later.
export const INGR = {
  rice: ['Rice', '🍚'], egg: ['Eggs', '🥚'], noodle: ['Noodles', '🥢'], pork: ['Pork', '🥩'], salmon: ['Salmon', '🐟'],
  cabbage: ['Cabbage', '🥬'], milk: ['Milk', '🥛'], roux: ['Curry Roux', '🍫'], matcha: ['Matcha', '🍵'], berry: ['Strawberries', '🍓'],
};
const WILD = { salmon: 'fish', pork: 'meat' }; // fish from the river counts as salmon, meat from the wilds as pork
// steps: chop (tap fast), heat (stop the needle in the pink), stir (tap as the spoon passes the mark)
// f food, h heal, e energy, fun, w warm; stat/v/t: the meal buff and how long it lasts
export const RECIPES = {
  tkg: { name: 'Tamago Gohan', em: '🍚', need: { rice: 1, egg: 1 }, steps: ['heat'], f: 40, h: 15, e: 10, fun: 4, stat: 'xp', v: 10, t: 240, col: '#8fd3ff', line: 'XP +10%' },
  salad: { name: 'Garden Bowl', em: '🥗', need: { cabbage: 1, egg: 1 }, steps: ['chop'], f: 30, h: 20, e: 25, fun: 4, stat: 'speed', v: 8, t: 240, col: '#5fe0c8', line: 'Speed +8%, energy' },
  matcha: { name: 'Matcha Latte', em: '🍵', need: { matcha: 1, milk: 1 }, steps: ['stir'], f: 10, h: 10, e: 45, fun: 8, stat: 'speed', v: 10, t: 240, col: '#7ad08a', line: 'Speed +10%, big energy' },
  parfait: { name: 'Berry Parfait', em: '🍨', need: { berry: 1, milk: 1 }, steps: ['chop', 'stir'], f: 20, h: 15, e: 5, fun: 45, stat: 'crit', v: 6, t: 240, col: '#ff9ab8', line: 'Crit +6%, lots of fun' },
  don: { name: 'Salmon Don', em: '🍣', need: { rice: 1, salmon: 1 }, steps: ['chop', 'heat'], f: 55, h: 35, e: 10, fun: 8, stat: 'xp', v: 20, t: 300, col: '#ff8a9a', line: 'XP +20%' },
  ramen: { name: 'Miso Ramen', em: '🍜', need: { noodle: 1, egg: 1, pork: 1 }, steps: ['chop', 'heat', 'stir'], f: 65, h: 45, e: 15, fun: 10, w: 100, stat: 'crit', v: 12, t: 300, col: '#ff5a7a', line: 'Crit +12%, warm' },
  okono: { name: 'Okonomiyaki', em: '🥘', need: { cabbage: 1, egg: 1, pork: 1, milk: 1 }, steps: ['chop', 'stir', 'heat'], f: 60, h: 40, e: 10, fun: 25, stat: 'speed', v: 14, t: 300, col: '#c99aff', line: 'Speed +14%, fun' },
  curry: { name: 'Katsu Curry', em: '🍲', need: { rice: 1, pork: 1, roux: 1 }, steps: ['chop', 'heat', 'stir'], f: 75, h: 60, e: 15, fun: 10, w: 60, stat: 'dmg', v: 3, t: 300, col: '#ff6ad5', line: 'ATK +24%' },
};
const QN = ['Suspicious', 'Tasty', 'Delicious'], QC = ['#9aa4b8', '#8fd3ff', '#ff6ad5'];
// the needs: [key, label, icon, colour, tip when low]
const NEEDS = [['food', 'Hunger', '🍙', '#ff8a9a', 'Eat something: a meal you cook at home is best.'], ['nrg', 'Energy', '⚡', '#8fd3ff', 'Sleep in a bed, or have a coffee or a matcha latte.'],
  ['hyg', 'Hygiene', '🫧', '#5fe0c8', 'Take a shower at home. A swim rinses you off a bit.'], ['fun', 'Fun', '🎮', '#c99aff', 'Watch TV, relax on the couch, go for a drive, play Neon Beat.']];
export function initLife(api) {
  const { P, sfx, toast, float, burst, save, DISHES, onOpen, chairs, shower, renderInv } = api;
  const L = () => { const s = (P.stats.life ||= {}); s.nrg ??= 90; s.hyg ??= 90; s.fun ??= 75; s.pantry ||= {}; s.meals ||= {}; s.fresh ||= 0; s.cooked ||= 0; s.warned ||= {}; return s; };
  // every recipe, at each quality, is a dish the meal-buff system knows: one meal buff at a time, like the food trucks
  for (const [id, R] of Object.entries(RECIPES)) for (let q = 0; q < 3; q++) {
    const k = [0.5, 1, 1.5][q]; DISHES[`ck_${id}_${q}`] = { name: (q === 1 ? '' : QN[q] + ' ') + R.name, em: R.em, cost: 0, t: Math.round(R.t * k), stat: R.stat, v: R.stat === 'dmg' ? Math.max(1, Math.round(R.v * k)) : Math.round(R.v * k), line: R.line, col: R.col, home: 1 };
  }
  /* ---------- the needs ---------- */
  const val = k => k === 'food' ? (P.food ?? 100) : L()[k];
  const mood = () => { const v = NEEDS.reduce((s, [k]) => s + Math.min(100, val(k)), 0) / 4, lo = Math.min(...NEEDS.map(([k]) => val(k))); return lo < 12 ? 0 : v >= 72 ? 3 : v >= 50 ? 2 : v >= 30 ? 1 : 0; };
  const MOOD = [['🌧️', 'Miserable', '#ff5a7a', 'XP −10%'], ['☁️', 'Meh', '#9aa4b8', ''], ['🫧', 'Fine', '#8fd3ff', ''], ['💖', 'Inspired', '#ff6ad5', 'XP +10%, crit +5%']];
  function moodlets() { const s = L(), m = []; const md = mood();
    if (md === 3) m.push(['✨', 'Inspired', 'XP +10% · crit +5%', '#ff6ad5']); if (md === 0) m.push(['🌧', 'Miserable', 'XP −10%', '#ff5a7a']);
    if (s.fresh > 0) m.push(['🫧', 'Fresh', `XP +10% · ${Math.ceil(s.fresh / 60)} min`, '#5fe0c8']); if (s.nrg < 15) m.push(['💤', 'Exhausted', 'Move −10%', '#8fa8ff']);
    if (s.hyg < 15) m.push(['💦', 'Grubby', 'People keep their distance', '#9aa4b8']); if (s.fun < 15) m.push(['🥱', 'Bored', 'XP −5%', '#c99aff']);
    if ((P.food ?? 100) < 15) m.push(['🍽', 'Hungry', 'Eat before exploring', '#ff8a9a']); return m; }
  function bonus(stat) { const s = L(), md = mood(); let b = 0;
    if (stat === 'xp') b += (md === 3 ? 10 : md === 0 ? -10 : 0) + (s.fresh > 0 ? 10 : 0) + (s.fun < 15 ? -5 : 0);
    if (stat === 'crit') b += md === 3 ? 5 : 0; if (stat === 'speed') b += s.nrg < 15 ? -10 : 0; return b; }
  const add = (k, n) => { const s = L(); s[k] = Math.max(0, Math.min(100, s[k] + n)); };
  function warn(k, msg) { const s = L(); if (s.warned[k]) return; s.warned[k] = 1; toast(msg, 3200); sfx('ui'); }
  /* ---------- the pantry and the bento box ---------- */
  const have = ing => (L().pantry[ing] || 0) + (WILD[ing] ? (P.inv[WILD[ing]] || 0) : 0);
  const canCook = id => Object.entries(RECIPES[id].need).every(([k, n]) => have(k) >= n);
  function take(ing, n) { const p = L().pantry; const a = Math.min(p[ing] || 0, n); p[ing] = (p[ing] || 0) - a; if (!p[ing]) delete p[ing]; n -= a; if (n > 0 && WILD[ing]) P.inv[WILD[ing]] -= n; }
  function pantry(ing, n = 1) { if (ing === 'bundle') { for (const k of ['rice', 'rice', 'egg', 'egg', 'noodle', 'pork', 'cabbage', 'milk']) pantry(k, 1); toast('🛒 Groceries: rice, eggs, noodles, pork, cabbage and milk. Cook at your stove at home.', 3000); return; }
    const p = L().pantry; p[ing] = (p[ing] || 0) + n; }
  /* ---------- the sheets ---------- */
  let el = null, view = null, game = null, raf = 0;
  function sheet() {
    if (el) return el; el = document.createElement('div'); el.id = 'lifeSheet'; document.body.appendChild(el);
    el.addEventListener('pointerdown', e => { if (view === 'cook' && game && !game.done) { if (e.target.closest('[data-l="act"]')) { e.preventDefault(); act(); } else if (e.target.closest('[data-l="x"]')) { e.preventDefault(); close(); } } });
    el.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) { if (e.target === el && !game) close(); return; } const k = b.dataset.l, v = b.dataset.v;
      if (k === 'x') close(); else if (k === 'cook') begin(v); else if (k === 'meal') eatPacked(v); else if (k === 'eat') { const r = game && game.done; close(); if (r) eatAtTable(r.id, r.q); }
      else if (k === 'pack') { const r = game && game.done; if (r) { const s = L(); s.meals[r.id + '_' + r.q] = (s.meals[r.id + '_' + r.q] || 0) + 1; toast(`🍱 Packed: ${DISHES['ck_' + r.id + '_' + r.q].name}. Eat it from your Needs card any time.`, 2600); sfx('equip'); } close(); save(); }
      else if (k === 'needs') openNeeds(); });
    return el;
  }
  function open(v) { onOpen && onOpen(); view = v; sheet(); render(); el.classList.add('open'); sfx('ui'); }
  function close() { if (el) el.classList.remove('open'); view = null; if (game && !game.done) sfx('deny'); game = null; cancelAnimationFrame(raf); }
  const isOpen = () => !!(el && el.classList.contains('open'));
  const bar = (k, lab, ic, col) => { const v = Math.round(val(k)); return `<div class="lfNeed${v < 20 ? ' low' : ''}"><i>${ic}</i><b>${lab}</b><div><s style="width:${v}%;background:${col}"></s></div><em>${v}</em></div>`; };
  function render() {
    if (!el) return; const s = L();
    if (view === 'needs') { const md = MOOD[mood()], low = NEEDS.filter(([k]) => val(k) < 35);
      const meals = Object.entries(s.meals).filter(([, n]) => n > 0), pan = Object.entries(s.pantry).filter(([, n]) => n > 0);
      el.innerHTML = `<div class="eatsCard lfCard"><div class="eatsTop"><b>${md[0]} Feeling ${md[1].toLowerCase()}</b><small>${md[3] || 'Look after your needs to stay inspired.'}</small><button data-l="x">✕</button></div>
        <div class="lfNeeds">${NEEDS.map(([k, l, ic, c]) => bar(k, l, ic, c)).join('')}</div>
        ${moodlets().length ? `<div class="lfMoods">${moodlets().map(([ic, n, d, c]) => `<span style="--c:${c}"><i>${ic}</i><b>${n}</b><small>${d}</small></span>`).join('')}</div>` : ''}
        ${low.length ? `<div class="lfTip">💡 ${low.map(n => n[4]).join(' ')}</div>` : ''}${api.skillsHTML ? api.skillsHTML() : ''}
        <div class="lfSec">🍱 Bento box</div>${meals.length ? `<div class="lfMeals">${meals.map(([k, n]) => { const D = DISHES['ck_' + k]; return D ? `<button data-l="meal" data-v="${k}" style="--c:${QC[+k.slice(-1)]}"><i>${D.em}</i><b>${D.name}</b><small>Tap to eat</small>${n > 1 ? `<em>×${n}</em>` : ''}</button>` : ''; }).join('')}</div>` : '<div class="lfNote">Empty. Cook at home and pack the leftovers.</div>'}
        <div class="lfSec">🧺 Pantry</div>${pan.length ? `<div class="lfPantry">${pan.map(([k, n]) => `<span>${INGR[k] ? INGR[k][1] : '?'} ${INGR[k] ? INGR[k][0] : k} <b>×${n}</b></span>`).join('')}</div>` : '<div class="lfNote">Buy groceries at the Aozora Mart: the fridges and the snack aisle.</div>'}</div>`;
      return; }
    if (view === 'book') {
      el.innerHTML = `<div class="eatsCard lfCard"><div class="eatsTop"><b>🍳 Your kitchen</b><small>Pick a recipe. Cook it well for a Delicious dish.</small><button data-l="x">✕</button></div>
        <div class="lfBook">${Object.entries(RECIPES).map(([id, R]) => { const ok = canCook(id); return `<button data-l="cook" data-v="${id}" class="lfRec${ok ? '' : ' poor'}" style="--c:${R.col}"><i>${R.em}</i><div><b>${R.name}</b><small>${R.line} · ${R.steps.length} step${R.steps.length > 1 ? 's' : ''}</small>
          <p>${Object.entries(R.need).map(([k, n]) => `<span class="${have(k) >= n ? 'ok' : 'no'}">${INGR[k][1]} ${INGR[k][0]}${have(k) ? ` ${have(k)}` : ''}</span>`).join('')}</p></div></button>`; }).join('')}</div>
        <div class="lfNote">Groceries at the Aozora Mart. River fish count as salmon, wild meat as pork.</div></div>`;
      return; }
    if (view === 'cook' && game) drawGame();
  }
  /* ---------- the cooking minigame ---------- */
  const STEP = { chop: ['🔪', 'Chop!', 'Tap fast to chop it all'], heat: ['🔥', 'Heat', 'Tap when the needle is in the pink'], stir: ['🥄', 'Stir', 'Tap as the spoon passes the pink mark'] };
  function begin(id) {
    const R = RECIPES[id]; if (!R) return; if (!canCook(id)) { sfx('deny'); toast(`Missing: ${Object.entries(R.need).filter(([k, n]) => have(k) < n).map(([k]) => INGR[k][0]).join(', ')}. Shop at the Aozora Mart.`, 2600); return; }
    for (const [k, n] of Object.entries(R.need)) take(k, n); renderInv && renderInv();
    game = { id, R, i: 0, scores: [], st: null, t0: performance.now() }; view = 'cook'; stepStart(); sfx('craft'); loop();
  }
  function stepStart() { const g = game, k = g.R.steps[g.i], hard = g.R.steps.length;
    g.st = { k, t: 0, n: 0, need: 9, dur: 3.2, pos: 0, sp: 0.62 + hard * 0.1, z: 0.66 + Math.random() * 0.16, hits: [], msg: '' }; g.flash = 0; render(); }
  function act() { const g = game; if (!g || g.done || !g.st) return; const s = g.st;
    if (s.k === 'chop') { s.n++; sfx('hit'); g.flash = 0.12; if (s.n >= s.need) stepEnd(Math.min(1, 1.15 - s.t / s.dur * 0.5)); }
    else if (s.k === 'heat') { const d = Math.abs(s.pos - s.z); stepEnd(d < 0.05 ? 1 : d < 0.12 ? 0.6 : d < 0.2 ? 0.3 : 0); }
    else if (s.k === 'stir') { const a = (s.pos % 1), d = Math.min(Math.abs(a - s.z), 1 - Math.abs(a - s.z)); const sc = d < 0.05 ? 1 : d < 0.11 ? 0.6 : 0.15; s.hits.push(sc); sfx(sc >= 1 ? 'coin' : 'ui'); g.flash = 0.15; s.msg = sc >= 1 ? 'Perfect!' : sc > 0.5 ? 'Good' : 'Off beat'; if (s.hits.length >= 3) stepEnd(s.hits.reduce((a, b) => a + b, 0) / 3); }
    drawGame(); }
  function stepEnd(sc) { const g = game; g.scores.push(sc); g.st.msg = sc >= 0.9 ? 'Perfect!' : sc >= 0.5 ? 'Good' : 'Oops'; sfx(sc >= 0.9 ? 'quest' : sc >= 0.5 ? 'coin' : 'deny'); g.st.end = 0.55; }
  function finish() { const g = game, avg = g.scores.reduce((a, b) => a + b, 0) / g.scores.length, ck = (api.cookLvl ? api.cookLvl() : 0) * 0.02, q = avg >= 0.85 - ck ? 2 : avg >= 0.4 - ck ? 1 : 0;
    g.done = { id: g.id, q }; g.st = null; const s = L(); s.cooked++; P.stats.cooked = (P.stats.cooked || 0) + 1; sfx(q === 2 ? 'level' : q ? 'quest' : 'deny'); api.onCooked && api.onCooked(g.id, q); render(); save(); }
  function loop() { cancelAnimationFrame(raf); let last = performance.now();
    const f = now => { if (!game) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; const g = game, s = g.st;
      if (s) { if (s.end !== undefined) { s.end -= dt; if (s.end <= 0) { g.i++; if (g.i >= g.R.steps.length) finish(); else stepStart(); } }
        else { s.t += dt; if (s.k === 'chop' && s.t > s.dur) stepEnd(s.n / s.need * 0.7); if (s.k === 'heat') { s.pos = (s.t * s.sp) % 2; s.pos = s.pos > 1 ? 2 - s.pos : s.pos; if (s.t > 7) stepEnd(0); } if (s.k === 'stir') { s.pos = s.t * (s.sp * 0.8); if (s.t > 9) stepEnd(s.hits.length ? s.hits.reduce((a, b) => a + b, 0) / 3 : 0); } } }
      if (g.flash > 0) g.flash -= dt; if (view === 'cook') drawGame(); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); }
  function drawGame() {
    const g = game; if (!g || !el) return; const R = g.R;
    if (g.done) { const D = DISHES[`ck_${g.done.id}_${g.done.q}`], q = g.done.q;
      if (el.dataset.done === g.id + q) return; el.dataset.done = g.id + q;
      el.innerHTML = `<div class="eatsCard lfCard lfDone q${q}"><div class="lfPlate"><i>${R.em}</i>${q === 2 ? '<s></s><s></s><s></s>' : ''}</div>
        <div class="lfQ" style="--c:${QC[q]}">${QN[q]}!</div><b class="lfDish">${R.name}</b><small class="lfLine">${q === 0 ? 'A bit burnt. Still food.' : D.line + ` · ${Math.round(D.t / 60)} min`}${q === 2 ? ' · stronger and longer' : ''}</small>
        <div class="lfBtns"><button data-l="eat" class="lfGo">🍽 Eat at the table</button><button data-l="pack">🍱 Pack it</button></div></div>`; return; }
    el.dataset.done = ''; const s = g.st; if (!s) return; const [ic, nm, how] = STEP[s.k];
    const dots = R.steps.map((k, i) => `<span class="${i < g.i ? 'd' : i === g.i ? 'c' : ''}">${STEP[k][0]}</span>`).join('<em></em>');
    let play = '';
    if (s.k === 'chop') { const k = Math.min(1, s.n / s.need); play = `<div class="lfChop${g.flash > 0 ? ' hit' : ''}"><div class="lfBoard">${Object.keys(R.need).map(x => `<i>${INGR[x][1]}</i>`).join('')}</div><div class="lfKnife">🔪</div><div class="lfFill"><s style="width:${k * 100}%"></s></div><small>${Math.max(0, s.dur - s.t).toFixed(1)}s</small></div>`; }
    if (s.k === 'heat') play = `<div class="lfHeat"><div class="lfPan">${R.em}${s.pos > s.z + 0.12 ? '<b class="smk">💨</b>' : ''}</div><div class="lfGauge"><s class="zone" style="left:${(s.z - 0.12) * 100}%;width:24%"></s><s class="pz" style="left:${(s.z - 0.05) * 100}%;width:10%"></s><i style="left:${s.pos * 100}%"></i></div><div class="lfLbl"><span>Raw</span><span>Burnt</span></div></div>`;
    if (s.k === 'stir') { const a = (s.pos % 1) * 360, z = s.z * 360; play = `<div class="lfStir"><div class="lfPot${g.flash > 0 ? ' hit' : ''}"><s class="mk" style="transform:rotate(${z}deg)"></s><i style="transform:rotate(${a}deg)"><b>🥄</b></i><em>${R.em}</em></div><div class="lfHits">${[0, 1, 2].map(i => `<span class="${s.hits[i] === undefined ? '' : s.hits[i] >= 1 ? 'p' : s.hits[i] > 0.5 ? 'g' : 'm'}"></span>`).join('')}</div></div>`; }
    el.innerHTML = `<div class="eatsCard lfCard lfGame"><div class="eatsTop"><b>${R.em} ${R.name}</b><small>${how}</small><button data-l="x">✕</button></div>
      <div class="lfSteps">${dots}</div>${play}${s.msg ? `<div class="lfMsg">${s.msg}</div>` : ''}<button data-l="act" class="lfAct" style="--c:${R.col}">${ic} ${nm}</button></div>`;
  }
  /* ---------- eating ---------- */
  let eating = null;
  function apply(id, q, sit) { const R = RECIPES[id], k = [0.6, 1, 1.25][q];
    P.food = Math.min(100, (P.food || 0) + R.f * k); P.hp = Math.min(P.maxHp, P.hp + Math.round(R.h * k)); add('nrg', R.e * k); add('fun', R.fun * k + (sit ? 10 : 0)); if (R.w) P.warm = Math.min(100, (P.warm || 0) + R.w);
    P.dish = { id: `ck_${id}_${q}`, t: DISHES[`ck_${id}_${q}`].t }; P.stats.dishes = (P.stats.dishes || 0) + 1; const D = DISHES[`ck_${id}_${q}`];
    sfx('eat'); burst(P.x, P.y - 18, R.col, 16, 50, 0.6, -20); float(P.x, P.y - 40, `${R.em} ${D.name}${sit ? ' · a proper meal' : ''}: ${R.line}`, R.col, true); save(); }
  function eatAtTable(id, q) { const c = chairs && chairs(); if (!c) { apply(id, q, false); return; }
    P.x = c.x; P.y = c.y; P.angle = c.a; P.face = c.face; P.sit = { x: c.x, y: c.y, t: 0, meal: 1 }; eating = { id, q, t: 0, dur: 4.2, x: c.px, y: c.py };
    sfx('rustle'); toast('😋 Itadakimasu!', 1400); }
  function eatPacked(k) { const s = L(); if (!(s.meals[k] > 0)) return; s.meals[k]--; if (!s.meals[k]) delete s.meals[k]; const id = k.slice(0, -2), q = +k.slice(-1);
    if (chairs && chairs()) { close(); eatAtTable(id, q); return; } apply(id, q, false); render(); }
  const packed = () => Object.keys(L().meals).filter(k => L().meals[k] > 0 && RECIPES[k.slice(0, -2)]);
  function dine() { const ks = packed(); if (ks.length) { ks.sort((a, b) => RECIPES[b.slice(0, -2)].f - RECIPES[a.slice(0, -2)].f); eatPacked(ks[0]); return; }
    const c = chairs && chairs(); if (!c) return; P.x = c.x; P.y = c.y; P.angle = c.a; P.face = c.face; P.sit = { x: c.x, y: c.y, t: 0 }; sfx('rustle'); toast('Nothing on the table yet. Cook something at the stove.', 2200); }
  // the Eat button reaches for a packed meal when you are properly hungry or hurt
  function eatBento() { const s = L(), ks = Object.keys(s.meals).filter(k => s.meals[k] > 0 && RECIPES[k.slice(0, -2)]); if (!ks.length) return false;
    if ((P.food ?? 100) > 55 && P.hp > P.maxHp * 0.6) return false; ks.sort((a, b) => RECIPES[b.slice(0, -2)].f - RECIPES[a.slice(0, -2)].f); const k = ks[0]; s.meals[k]--; if (!s.meals[k]) delete s.meals[k]; apply(k.slice(0, -2), +k.slice(-1), false); return true; }
  /* ---------- the shower ---------- */
  let showerT = 0;
  function takeShower() { const sp = shower && shower(); if (!sp) return; P.x = sp.x; P.y = sp.y; P.angle = Math.PI / 2; P.face = 'down'; showerT = 3.2; sfx('splash'); toast('🚿 A hot shower…', 1600); }
  /* ---------- the clock ---------- */
  function tick(dt, st) { const s = L();
    const busy = st.fight ? 1.8 : st.run ? 1.3 : 1; if (!st.paused) { add('nrg', -dt * 0.045 * busy); add('hyg', -dt * 0.03 * (st.fight ? 2 : 1)); add('fun', -dt * 0.032 * (st.home ? 0.5 : 1)); }
    if(st.rain && !st.paused && !st.swim && s.hyg<60)add('hyg',Math.min(60-s.hyg,dt*.32));
    if (st.swim) add('hyg', dt * 0.6 * (s.hyg < 60 ? 1 : 0)); if (st.drive) add('fun', dt * 0.12); if (st.dance) add('fun', dt * 0.5);
    if (s.fresh > 0) s.fresh = Math.max(0, s.fresh - dt);
    // Eclipse only displays energy and hunger. Keep the saved needs intact.
    const tale=P.stats.lostForest?.campaign;
    for (const [k, , icon, , tip] of NEEDS) {
      if (k === 'food' || (tale && k !== 'nrg')) continue;
      if (s[k] < 18) warn(k, tale ? 'Low energy. Rest in a bed.' : `${icon} ${tip}`);
      else if (s[k] > 40) s.warned[k] = 0;
    }
    if (showerT > 0) { showerT -= dt; add('hyg', dt * 40); if (P.moving) showerT = 0; if (showerT <= 0) { s.hyg = 100; s.fresh = 300; sfx('quest'); float(P.x, P.y - 40, '🫧 Fresh! XP +10% for 5 min', '#5fe0c8', true); save(); } }
    if (eating) { eating.t += dt; if (!P.sit || eating.t >= eating.dur) { const e = eating; eating = null; apply(e.id, e.q, true); if (P.sit && P.sit.meal) P.sit = null; } }
    if (isOpen() && view === 'needs' && Math.random() < dt * 2) render();
  }
  function slept() { add('nrg', 100); L().warned.nrg = 0; }
  function view3() { const sp = shower && shower(); return { eat: eating ? { x: eating.x, y: eating.y, em: RECIPES[eating.id].em, col: RECIPES[eating.id].col, k: eating.t / eating.dur } : null, cook: !!(game && !game.done), shower: showerT > 0 ? 1 : 0 }; }
  function chip() { const md = MOOD[mood()], lo = NEEDS.filter(([k]) => k !== 'food' && val(k) < 25).map(n => n[2]).join(''); return `${md[0]}${lo ? `<i>${lo}</i>` : ''}`; }
  function openNeeds() { open('needs'); }
  return { tick, bonus, slept, pantry, have, eatBento, takeShower, view: view3, chip, openNeeds, openBook: () => open('book'), dine, mealsN: () => packed().length, close, isOpen, fun: n => add('fun', n), nrg: n => add('nrg', n), hyg: n => add('hyg', n), moodlets, mood,
    get eating() { return !!eating; }, get cooking() { return !!(game && !game.done); }, get showering() { return showerT > 0; }, needs: () => ({ food: val('food'), nrg: val('nrg'), hyg: val('hyg'), fun: val('fun') }) };
}
