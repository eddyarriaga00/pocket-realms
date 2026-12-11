// Café shifts: a part-time job at Café Hoshi, Sims style. Step behind the counter and work a 75-second rush.
// Customers line up with orders; build each drink from the ingredients (tap espresso, milk, ice…) and serve it
// before their patience runs out. Fast service earns tips; a streak of perfect orders earns more. Every shift pays a
// wage that grows with your rank, from Trainee to Café Manager, and new drinks join the menu as you climb.
const ING = { esp: ['☕', 'Espresso', '#7a4a32'], milk: ['🥛', 'Milk', '#eef3ff'], matcha: ['🍵', 'Matcha', '#5fc98a'], ice: ['🧊', 'Ice', '#9fe6ff'], cocoa: ['🍫', 'Cocoa', '#8a5a44'], berry: ['🍓', 'Strawberry', '#ff5a7a'], cream: ['🍦', 'Cream', '#fff4fa'], cake: ['🍰', 'Cake', '#ffc2d8'] };
const MENU = [ // name, icon, ingredients, price, rank needed
  ['Espresso', '☕', ['esp'], 3, 0], ['Latte', '☕', ['esp', 'milk'], 4, 0], ['Matcha Latte', '🍵', ['matcha', 'milk'], 4, 0], ['Iced Latte', '🧋', ['esp', 'milk', 'ice'], 5, 0],
  ['Hot Cocoa', '🍫', ['cocoa', 'milk', 'cream'], 5, 1], ['Mocha', '☕', ['esp', 'cocoa', 'milk'], 5, 1], ['Iced Matcha', '🍵', ['matcha', 'milk', 'ice'], 5, 2],
  ['Shortcake', '🍰', ['cake', 'berry', 'cream'], 6, 2], ['Berry Frappé', '🍓', ['berry', 'milk', 'ice', 'cream'], 7, 3], ['Matcha Float', '🍵', ['matcha', 'ice', 'cream'], 6, 3],
];
const RANK = [[0, 'Trainee', 10], [15, 'Barista', 16], [40, 'Senior Barista', 24], [80, 'Head Barista', 32], [140, 'Café Manager', 44]];
const WHO = [['Aoi', '#8fd3ff'], ['Ren', '#c99aff'], ['Yuki', '#9fefff'], ['Haru', '#5fe0c8'], ['Mio', '#ff9ab8'], ['Sora', '#7aa8ff'], ['Kai', '#ff8a8a'], ['Nana', '#ff6ad5'], ['Taro', '#b4c0d8'], ['Emi', '#e0a0ff']];
const LINES = { ok: ['Perfect, thanks!', 'Smells amazing.', 'You\'re a lifesaver.', 'Ooh, latte art!'], slow: ['Finally…', 'Took a while, huh.'], gone: ['Forget it.', 'I\'m late, bye.'] };
const pick = a => a[(Math.random() * a.length) | 0];
export function initShift(api) {
  const { P, sfx, toast, save, gainXP, life, skill } = api;
  const J = () => (P.stats.cafeJob ||= { served: 0, shifts: 0, best: 0, day: -1, n: 0 });
  const rankOf = s => { let r = 0; RANK.forEach((q, i) => { if (s >= q[0]) r = i; }); return r; };
  let el = null, g = null, raf = 0, key = '';
  function sheet() { if (el) return el; el = document.createElement('div'); el.id = 'shiftSheet'; document.body.appendChild(el);
    el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-s]'); if (!b) return; e.preventDefault(); const k = b.dataset.s;
      if (k === 'x') close(); else if (k === 'go') start(); else if (k === 'menu') intro(); else if (!g || g.done) return; else if (k === 'toss') { g.cup = []; sfx('splash'); draw(true); } else if (k === 'serve') serve(); else if (ING[k]) add(k); });
    return el; }
  function show(html) { api.onOpen && api.onOpen(); sheet().innerHTML = html; el.classList.add('open'); }
  function close() { if (el) el.classList.remove('open'); cancelAnimationFrame(raf); if (g && !g.done) { sfx('deny'); toast('You walked out mid-shift. No pay today.', 2400); } g = null; P.workout = null; }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function intro() {
    const j = J(), r = rankOf(j.served), R = RANK[r], nx = RANK[r + 1], N = life().needs(), today = j.day === api.day() ? j.n : 0;
    show(`<div class="eatsCard shCard"><div class="eatsTop"><b>☕ Café Hoshi · Staff</b><small>${R[1]} · wage $${R[2]} a shift${today ? ` · ${today} today` : ''}</small><button data-s="x">✕</button></div>
      <div class="shRank"><b>${R[1]}</b><span><s style="width:${nx ? Math.min(100, (j.served - R[0]) / (nx[0] - R[0]) * 100).toFixed(0) : 100}%"></s></span><em>${nx ? `${nx[0] - j.served} orders to ${nx[1]}` : 'Top of the ladder ♥'}</em></div>
      <div class="shMenu">${MENU.map(m => `<div class="${m[4] > r ? 'lock' : ''}"><i>${m[1]}</i><b>${m[0]}</b><span>${m[4] > r ? `🔒 ${RANK[m[4]][1]}` : m[2].map(k => ING[k][0]).join('')}</span></div>`).join('')}</div>
      <div class="lfNote">A 75-second rush. Build each order from the ingredients, then Serve. Faster = bigger tips. Costs 15 energy. Energy ${Math.round(N.nrg)}.</div>
      <div class="lfBtns"><button data-s="go" class="lfGo">Start shift</button><button data-s="x">Not now</button></div></div>`); sfx('ui');
  }
  function start() {
    const N = life().needs(); if (N.nrg < 15) { toast('💤 Too tired for a shift. Sleep, or grab a drink first.', 2600); sfx('deny'); return; }
    const r = rankOf(J().served); g = { t: 0, dur: 75, r, q: [], cup: [], spawn: 1, served: 0, missed: 0, tips: 0, streak: 0, best: 0, msg: '', mt: 0, flash: 0 };
    P.workout = { k: 'cafe' }; sfx('door'); draw(true); loop();
  }
  function newTicket() { const q = g, menu = MENU.filter(m => m[4] <= q.r), m = pick(menu), w = pick(WHO), pat = Math.max(13, 22 - q.r * 1.5 - q.t / 25);
    q.q.push({ id: Math.random(), m, w, pat, left: pat }); sfx('bell'); }
  function add(k) { if (g.cup.length >= 5) { sfx('deny'); return; } g.cup.push(k); sfx('pickup'); draw(true); }
  const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
  function serve() {
    const q = g; if (!q.cup.length) { sfx('deny'); return; } const i = q.q.findIndex(t => same(t.m[2], q.cup));
    if (i < 0) { q.cup = []; q.streak = 0; say('Wrong order! Tossed it.', 'bad'); sfx('deny'); draw(true); return; }
    const t = q.q.splice(i, 1)[0], f = t.left / t.pat; q.streak++; q.best = Math.max(q.best, q.streak); q.served++;
    const tip = Math.round(t.m[3] * (0.15 + f * 0.85) + (q.streak >= 3 ? Math.min(5, q.streak - 2) : 0)); q.tips += t.m[3] + tip; q.cup = []; q.flash = 0.25;
    say(`${t.w[0]}: “${f > 0.35 ? pick(LINES.ok) : pick(LINES.slow)}” +$${t.m[3] + tip}${q.streak >= 3 ? ` · streak ×${q.streak}` : ''}`, 'ok'); sfx(f > 0.6 ? 'coin' : 'ui'); draw(true);
  }
  function say(s, c) { g.msg = s; g.mc = c; g.mt = 2.2; }
  function loop() { cancelAnimationFrame(raf); let last = performance.now();
    const f = now => { const q = g; if (!q || q.done) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; q.t += dt; let ch = false;
      if ((q.spawn -= dt) <= 0 && q.q.length < 3 && q.t < q.dur - 4) { newTicket(); q.spawn = Math.max(3.2, 7.5 - q.r * 0.6 - q.t / 30) + Math.random() * 2; ch = true; }
      for (const t of q.q) t.left -= dt;
      const gone = q.q.filter(t => t.left <= 0); if (gone.length) { q.q = q.q.filter(t => t.left > 0); q.missed += gone.length; q.streak = 0; say(`${gone[0].w[0]}: “${pick(LINES.gone)}”`, 'bad'); sfx('deny'); ch = true; }
      if (q.mt > 0 && (q.mt -= dt) <= 0) { q.msg = ''; ch = true; } if (q.flash > 0) q.flash -= dt;
      if (q.t >= q.dur) return done();
      draw(ch); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); }
  function draw(full) { const q = g; if (!q || q.done || !el) return;
    if (full || !el.querySelector('.shPlay')) {
      el.innerHTML = `<div class="eatsCard shCard shPlay"><div class="eatsTop"><b>☕ Rush hour</b><small>${RANK[q.r][1]} · served ${q.served} · $${q.tips} in tips</small><button data-s="x">✕</button></div>
        <div class="shClock"><s data-clock></s></div>
        <div class="shQ">${q.q.length ? q.q.map(t => { const ok = t.m[2].filter(k => q.cup.includes(k)).length; return `<div class="shT" style="--c:${t.w[1]}"><i>${t.w[0][0]}</i><b>${t.m[1]} ${t.m[0]}</b><span>${t.m[2].map(k => `<u class="${q.cup.includes(k) ? 'on' : ''}">${ING[k][0]}</u>`).join('')}</span><em><s data-pt="${t.id}"></s></em>${ok === t.m[2].length && same(t.m[2], q.cup) ? '<small>Ready to serve</small>' : ''}</div>`; }).join('') : '<div class="shWait">Waiting for customers…</div>'}</div>
        <div class="shCup${q.flash > 0 ? ' fl' : ''}"><b>Your cup</b><span>${q.cup.length ? q.cup.map(k => ING[k][0]).join(' ') : '<small>tap ingredients below</small>'}</span><button data-s="toss">🗑</button></div>
        ${q.msg ? `<div class="shMsg ${q.mc}">${q.msg}</div>` : ''}
        <div class="shIng">${Object.entries(ING).filter(([k]) => MENU.some(m => m[4] <= q.r && m[2].includes(k))).map(([k, [ic, nm, c]]) => `<button data-s="${k}" style="--c:${c}"><i>${ic}</i><small>${nm}</small></button>`).join('')}</div>
        <button data-s="serve" class="lfAct shServe">Serve ➜</button></div>`; }
    const c = el.querySelector('[data-clock]'); if (c) c.style.width = (Math.max(0, 1 - q.t / q.dur) * 100).toFixed(1) + '%';
    for (const t of q.q) { const s = el.querySelector(`[data-pt="${t.id}"]`); if (s) { const f2 = Math.max(0, t.left / t.pat); s.style.width = (f2 * 100).toFixed(1) + '%'; s.className = f2 < 0.3 ? 'low' : ''; } }
  }
  function done() {
    const q = g; if (!q || q.done) return; q.done = true; P.workout = null; cancelAnimationFrame(raf);
    const j = J(), was = rankOf(j.served), d = api.day(); if (j.day !== d) { j.day = d; j.n = 0; } j.n++;
    const wage = j.n <= 2 ? RANK[was][2] : Math.round(RANK[was][2] / 2), pay = wage + q.tips; j.served += q.served; j.shifts++; j.best = Math.max(j.best, q.best);
    const now = rankOf(j.served), tot = q.served + q.missed, sc = tot ? q.served / tot : 0, gr = sc > 0.92 && q.served >= 8 ? 'S' : sc > 0.75 ? 'A' : sc > 0.5 ? 'B' : 'C';
    api.pay(pay); const N = life(); N.nrg(-15); N.fun(-4); skill('cook', 6 + q.served); skill('charm', 4 + q.served); gainXP(10 + q.served * 2);
    sfx(now > was ? 'level' : 'quest'); save();
    if (now > was) { toast(`🎉 Promoted to ${RANK[now][1]}! Wage now $${RANK[now][2]} a shift.`, 3600); api.onPromote && api.onPromote(RANK[now][1]); }
    show(`<div class="eatsCard gyCard gyDone shDone"><div class="gyGrade g${gr}">${gr}</div><b>Shift over</b><small>Served ${q.served} · missed ${q.missed} · best streak ${q.best}</small>
      <div class="shPay"><div><span>Wage${j.n > 2 ? ' (overtime)' : ''}</span><b>$${wage}</b></div><div><span>Orders & tips</span><b>$${q.tips}</b></div><div class="tot"><span>Paid</span><b>$${pay}</b></div></div>
      ${now > was ? `<div class="shPromo">🎉 Promoted: <b>${RANK[now][1]}</b>${MENU.some(m => m[4] === now) ? ` · new on the menu: ${MENU.filter(m => m[4] === now).map(m => m[0]).join(', ')}` : ''}</div>` : ''}
      <small>☕ energy −15 · 🍳 Cooking and 💬 Charisma up</small>
      <div class="lfBtns"><button data-s="menu" class="lfGo">Back to the counter</button><button data-s="x">Clock out</button></div></div>`);
  }
  return { open: intro, close, isOpen, get working() { return !!(g && !g.done); }, rank: () => RANK[rankOf(J().served)][1] };
}
