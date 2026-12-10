// Wishes: Genshin's banner, played for Star Glass you earn in the city (Sky Shards, waypoints, daily commissions, levels).
// No real money anywhere. A wish is a meteor: its colour tells you the best thing it carries before the card turns over.
//   5★  a constellation for a hero (half the time the featured hero of the day). Each one makes that hero hit 8% harder.
//   4★  a weapon or a companion you do not have yet (or cash once you have them all). One at least every ten wishes.
//   3★  cash, XP, materials or a tonic.
// Soft pity from wish 50 and a sure 5★ by wish 70; a 5★ that is not the featured hero makes the next one the featured hero.
export const STAR_COL = { 3: '#5fb8ff', 4: '#b77bff', 5: '#ff6ad5' };
export const WISH_COST = 160;
const ORDER = [3, 4, 1, 2, 5, 6];
export function initWish(api) {
  const { P, sfx, save, toast, gainXP, give, HEROES, EL_COL } = api;
  const S = () => { let s = P.stats.wish; if (!s) { s = P.stats.wish = { glass: 1600, p5: 0, p4: 0, total: 0, sure: false, log: [] }; } return s; };
  const cons = () => P.stats.cons || (P.stats.cons = {});
  const featured = () => ORDER[Math.floor(Date.now() / 86400000) % ORDER.length];
  const glass = () => S().glass;
  function earn(n) { S().glass += n; save(); }
  // a 4★ reward: something you lack, or cash when you have it all
  function four() {
    const opts = [...api.wepsMissing().map(k => ({ k: 'wep:' + k, name: api.wepName(k), kind: 'Weapon' })), ...api.petsMissing().map(k => ({ k: 'pet:' + k, name: api.petName(k), kind: 'Companion' }))];
    if (!opts.length) return { star: 4, k: 'cash', n: 300, name: '$300', kind: 'Starglitter' };
    return { star: 4, ...opts[(Math.random() * opts.length) | 0] };
  }
  function three() {
    const T3 = [{ k: 'cash', n: 40, name: '$40', kind: 'Cash' }, { k: 'cash', n: 60, name: '$60', kind: 'Cash' }, { k: 'xp', n: 60, name: '60 XP', kind: 'Hero’s wit' },
      { k: 'iron', n: 3, name: 'Iron ×3', kind: 'Material' }, { k: 'essence', n: 2, name: 'Essence ×2', kind: 'Material' }, { k: 'tonic', n: 1, name: 'Red tonic', kind: 'Potion' }, { k: 'cooked', n: 2, name: 'Cooked meal ×2', kind: 'Food' }];
    return { star: 3, ...T3[(Math.random() * T3.length) | 0] };
  }
  function five() {
    const s = S(), f = featured(), win = s.sure || Math.random() < 0.5, id = win ? f : (() => { const o = ORDER.filter(i => i !== f && HEROES[i]); return o[(Math.random() * o.length) | 0]; })();
    s.sure = !win; return { star: 5, k: 'hero:' + id, id, name: HEROES[id].name, kind: id === f ? 'Featured hero' : 'Hero', col: EL_COL[HEROES[id].el] };
  }
  function roll() {
    const s = S(); s.p5++; s.p4++; s.total++;
    const r5 = s.p5 >= 70 ? 1 : 0.016 + Math.max(0, s.p5 - 49) * 0.06;
    if (Math.random() < r5) { s.p5 = 0; return five(); }
    if (s.p4 >= 10 || Math.random() < 0.13) { s.p4 = 0; return four(); }
    return three();
  }
  function grant(r) {
    if (r.k === 'cash') P.inv.coin = (P.inv.coin || 0) + r.n;
    else if (r.k === 'xp') gainXP(r.n);
    else if (r.k.startsWith('wep:')) api.ownWep(r.k.slice(4));
    else if (r.k.startsWith('pet:')) api.ownPet(r.k.slice(4));
    else if (r.k.startsWith('hero:')) { const c = cons(), n = c[r.id] || 0; if (n >= 6) { P.inv.coin = (P.inv.coin || 0) + 1000; r.extra = 'C6 already · +$1,000'; } else { c[r.id] = n + 1; r.extra = `Constellation ${n + 1} · +8% damage`; } }
    else give(r.k, r.n, null, null, true);
  }
  function wish(n) {
    const s = S(); if (s.glass < WISH_COST * n) { toast(`Not enough Star Glass: ${n} wish${n > 1 ? 'es' : ''} needs ${WISH_COST * n}.`); sfx('deny'); return null; }
    s.glass -= WISH_COST * n; const out = []; for (let i = 0; i < n; i++) { const r = roll(); grant(r); out.push(r); }
    if (n === 10 && !out.some(r => r.star >= 4)) { const r = four(); grant(r); out[9] = r; } // a ten always carries a 4★
    s.log = [...out.map(r => [r.star, r.name, Date.now()]), ...s.log].slice(0, 40); P.stats.wishes = s.total; save(); show(out); return out;
  }
  // damage multiplier for the hero you are playing
  const dmgK = () => 1 + 0.08 * (cons()[P.look.avatar | 0] || 0);

  // ---------- the phone page ----------
  function view() {
    const s = S(), f = featured(), h = HEROES[f], c = EL_COL[h.el], art = api.heroArt(f), until = 70 - s.p5;
    return `<div class="wish" style="--c:${c}">
      <div class="wban"><div class="wsky"></div>${art ? `<img src="${art}" alt="">` : '<span class="hload"></span>'}<div class="wbt"><small>EVENT WISH · TODAY</small><b>Starfall over Aozora</b><span>Featured: <em>${h.name}</em> · ${h.role}</span><p>A 5★ wish carries a constellation. Half go to ${h.name}; miss once and the next is sure.</p></div></div>
      <div class="wglass"><i></i><b>${s.glass.toLocaleString()}</b><span>Star Glass</span></div>
      <div class="wbtns"><button data-wish="1"${s.glass < WISH_COST ? ' disabled' : ''}><b>Wish ×1</b><small><i></i>${WISH_COST}</small></button><button data-wish="10"${s.glass < WISH_COST * 10 ? ' disabled' : ''}><b>Wish ×10</b><small><i></i>${WISH_COST * 10}</small></button></div>
      <div class="wpity"><span>5★ sure in <b>${until}</b></span><span>4★ sure in <b>${10 - s.p4}</b></span><span>Wishes <b>${s.total}</b></span></div>
      <div class="wcons">${ORDER.filter(i => HEROES[i]).map(i => `<span style="--c:${EL_COL[HEROES[i].el]}"><b>${HEROES[i].name}</b><em>C${cons()[i] || 0}</em></span>`).join('')}</div>
      <div class="wsec">Earn Star Glass: Sky Shards +40 · waypoints +20 · commissions +20 each, +60 for all four · level up +80</div>
      ${s.log.length ? `<div class="wsec">History</div><div class="wlog">${s.log.slice(0, 12).map(([st, nm]) => `<span class="s${st}"><b>${'★'.repeat(st)}</b>${nm}</span>`).join('')}</div>` : ''}
    </div>`;
  }
  function appClick(e) { const b = e.target.closest('[data-wish]'); if (!b) return null; wish(+b.dataset.wish); return 'render'; }

  // ---------- the meteor and the cards ----------
  let fx = null;
  function el() { let d = document.getElementById('wishFx'); if (!d) { d = document.createElement('div'); d.id = 'wishFx'; document.body.appendChild(d); d.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-wskip]')) return summary(); next(); }); } return d; }
  function art(r) {
    if (r.star === 5) { const a = api.heroArt(r.id); return a ? `<img class="hero" src="${a}" alt="">` : `<span class="glyph" style="color:${r.col}">${r.name[0]}</span>`; }
    if (r.k.startsWith('wep:')) return api.wepHtml(r.k.slice(4));
    if (r.k.startsWith('pet:')) return `<img src="${api.iconUrl(r.k)}" alt="">`;
    if (r.k === 'cash') return '<span class="glyph">$</span>'; if (r.k === 'xp') return '<span class="glyph">✦</span>';
    const u = api.iconUrl(r.k); return u ? `<img src="${u}" alt="">` : '<span class="glyph">★</span>';
  }
  function show(out) {
    const d = el(), best = Math.max(...out.map(r => r.star)); out = out.slice().sort((a, b) => b.star - a.star); fx = { out, i: -1, best }; api.pause(true);
    d.className = 'on fall s' + best; d.style.setProperty('--mc', STAR_COL[best]);
    d.innerHTML = `<div class="wstars"></div><div class="meteor"><i></i></div><div class="wflash"></div><button class="wskip" data-wskip>Skip ›</button><div class="wstage"></div>`;
    sfx('wishFall'); clearTimeout(fx.t); fx.t = setTimeout(() => { if (!fx) return; d.classList.add('flash'); sfx(best === 5 ? 'wish5' : best === 4 ? 'wish4' : 'wish3'); fx.t = setTimeout(next, 650); }, 1900);
  }
  function next() {
    if (!fx) return; const d = el(); if (d.classList.contains('fall') && !d.classList.contains('flash')) return; // let the meteor land
    if (d.classList.contains('sum')) return close();
    clearTimeout(fx.t); d.classList.remove('fall', 'flash'); fx.i++; if (fx.i >= fx.out.length) return fx.out.length > 1 ? summary() : close();
    const r = fx.out[fx.i]; d.className = 'on card s' + r.star; d.style.setProperty('--mc', STAR_COL[r.star]);
    d.querySelector('.wstage').innerHTML = `<div class="wcard s${r.star}" style="--rc:${r.col || STAR_COL[r.star]}"><div class="wrays"></div><div class="wart">${art(r)}</div><div class="wname"><small>${r.kind}</small><b>${r.name}</b><em>${'★'.repeat(r.star)}</em>${r.extra ? `<p>${r.extra}</p>` : ''}</div></div><div class="wtap">${fx.i + 1} / ${fx.out.length} · tap</div>`;
    if (r.star >= 4) sfx(r.star === 5 ? 'wish5' : 'wish4'); else sfx('ui');
  }
  function summary() {
    if (!fx) return; clearTimeout(fx.t); const d = el(); if (fx.out.length === 1) return close(); d.className = 'on sum'; d.style.setProperty('--mc', STAR_COL[fx.best]);
    d.querySelector('.wstage').innerHTML = `<div class="wsum">${fx.out.slice().sort((a, b) => b.star - a.star).map(r => `<div class="wmini s${r.star}"><div class="wart">${art(r)}</div><b>${r.name}</b><em>${'★'.repeat(r.star)}</em></div>`).join('')}</div><div class="wtap">Tap to close</div>`;
    const sk = d.querySelector('.wskip'); if (sk) sk.remove();
  }
  function close() { const d = el(); if (fx) clearTimeout(fx.t); fx = null; d.className = ''; d.innerHTML = ''; api.pause(false); api.done && api.done(); }
  return { view, appClick, wish, earn, glass, dmgK, featured, get showing() { return !!fx; }, cons };
}
