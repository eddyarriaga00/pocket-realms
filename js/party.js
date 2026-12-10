// The party: up to four heroes you swap between mid-fight, Genshin style. Each hero (one of the full character models)
// carries an element that infuses the last cut of their combo, so a quick swap sets up reactions with the next hero's
// arts. The column of portraits sits on the right edge; tap one (or press ` to cycle) to swap in with a burst.
export const HEROES = {
  1: { name: 'Shibu', el: 'cryo', role: 'Quiet blade' }, 2: { name: 'Shino', el: 'hydro', role: 'Camp scholar' }, 3: { name: 'Vivi', el: 'pyro', role: 'Bright spark' },
  4: { name: 'Vita', el: 'electro', role: 'Storm dancer' }, 5: { name: 'Victoria', el: 'anemo', role: 'Steady heart' }, 6: { name: 'Fumiriya', el: 'pyro', role: 'Night walker' },
};
// what each hero says as they swap in, and as they let their burst go
export const LINES = {
  1: { swap: ['Stay still. This won\u2019t take long.', 'Cold and clean.', 'I\u2019ll handle it.'], burst: ['Bloom, and be still.', 'Winter answers.'] },
  2: { swap: ['I\u2019ve read about this. Mostly.', 'Let the current decide.', 'Notes later. Fight now!'], burst: ['Tide, take them!', 'Breathe in\u2026 and wash away.'] },
  3: { swap: ['My turn! Finally!', 'Let\u2019s light this up!', 'Too slow, too slow!'], burst: ['Sunflare, go!', 'Feel the heat!'] },
  4: { swap: ['Keep up with the rhythm.', 'Dance with me.', 'Thunder\u2019s on my side.'], burst: ['Stormcall!', 'Strike the beat!'] },
  5: { swap: ['Breathe. I\u2019ve got you.', 'The wind is with us.', 'Steady now.'], burst: ['Skyward!', 'Let the wind carry them!'] },
  6: { swap: ['Night\u2019s still young.', 'Don\u2019t blink.', 'Embers remember.'], burst: ['Burn bright, burn out.', 'Into the flare!'] },
};
export function heroLine(P, kind) { const L = LINES[P.look.avatar | 0]; if (!L) return; const a = L[kind]; P.say = a[(Math.random() * a.length) | 0]; P.sayT = 2.4; }
const EL_COL = { pyro: '#ff6a2b', hydro: '#4fb4ff', electro: '#b57aff', cryo: '#9fefff', anemo: '#5fe0c8' };
const EL_NAME = { pyro: 'Pyro', hydro: 'Hydro', electro: 'Electro', cryo: 'Cryo', anemo: 'Anemo' };
// each element also changes how the hero gets around: the world reacts to who you are playing
export const PASSIVE = { cryo: 'Frost path: water freezes under your feet', pyro: 'Hearth: you lose warmth far slower', hydro: 'Wellspring: you heal while out of a fight',
  electro: 'Static step: your dash recovers faster', anemo: 'Tailwind: you glide further and faster' };

export const BURST_INFO = {
  electro: ['Stormcall', 'Lightning falls on every foe near you and leaves them Electro-charged.'],
  pyro: ['Sunflare Nova', 'A ring of fire erupts from the ground and burns everything around you.'],
  cryo: ['Glacier Bloom', 'Ice blossoms outward, freezing foes where they stand.'],
  hydro: ['Tidal Embrace', 'A wave crashes through the area and heals you for a quarter of your health.'],
  anemo: ['Skyward Vortex', 'A cyclone pulls foes into its eye and spreads any element it carries.'],
};
const SIGIL = { // small line glyphs for each element
  pyro: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.6 3-5.6 4-9.3 2.4 1.6 3.4 4 3.2 6 1-.5 1.8-1.7 2-3 1.8 1.6 3.8 4 3.8 6.6C18.5 18.4 16 21 12 21z"/>',
  hydro: '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/><path d="M9 15.5a3 3 0 0 0 3 2.7"/>',
  electro: '<path d="M13.5 2.5 5 13.5h6l-1.5 8 9-11.5h-6z"/>',
  cryo: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  anemo: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
};
export const sigil = el => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIGIL[el] || ''}</svg>`;

// talents, Genshin style: every hero levels their Normal Attack, Sword Arts and Elemental Burst on their own,
// paid in cash and Essence; your adventure level caps how far they can go
export const TALENT_MAX = 10;
const TAL_INFO = {
  atk: ['Normal Attack', 'Combo and finisher damage', 0.07, 'A'],
  art: ['Sword Arts', 'Damage of every held-charge art', 0.08, 'S'],
  burst: ['Elemental Burst', 'Burst and Stormcall damage', 0.1, 'Q'],
};
const STYLE = { pyro: 'Ember Cuts', hydro: 'Riverflow', electro: 'Thunder Step', cryo: 'Frostglass Form', anemo: 'Wind Weave' };
export const talentCost = L => ({ coin: 60 * L, essence: Math.ceil(L * 1.5) });

export function initParty(api) {
  const { P, sfx, burst, ring, float, toast, portrait, onSwap, blocked } = api;
  let cd = 0, key = '', shots = {};
  const cur = () => P.look.avatar | 0;
  function list() {
    if (!Array.isArray(P.party) || !P.party.length) { const me = cur() || 4; P.party = [me, ...[3, 2, 1, 5, 6, 4].filter(i => i !== me)].slice(0, 4); }
    if (cur() && !P.party.includes(cur())) P.party[0] = cur();
    return P.party;
  }
  const el = () => (HEROES[cur()] || {}).el || null;
  const tal = id => { const T = P.stats.talents || (P.stats.talents = {}); return T[id] || (T[id] = { atk: 1, art: 1, burst: 1 }); };
  const talCap = () => Math.min(TALENT_MAX, 2 + Math.floor((P.lvl || 1) / 2));
  const talK = k => { const id = cur(); if (!HEROES[id]) return 1; return 1 + TAL_INFO[k][2] * (tal(id)[k] - 1); };
  function talUp(id, k) { // -> a reason it can't, or '' once levelled
    const t = tal(id), L = t[k], c = talentCost(L);
    if (L >= TALENT_MAX) return 'Already at the top';
    if (L >= talCap()) return `Reach adventure level ${2 * (L - 1)} to go higher`;
    if ((P.inv.coin || 0) < c.coin) return `Needs $${c.coin}`;
    if ((P.inv.essence || 0) < c.essence) return `Needs ${c.essence} Essence (shades drop it)`;
    P.inv.coin -= c.coin; P.inv.essence -= c.essence; t[k] = L + 1; P.stats.talentUps = (P.stats.talentUps || 0) + 1; return '';
  }

  function swap(id) {
    if (!HEROES[id] || id === cur()) return false;
    const why = blocked(); if (why) { toast(why); sfx('deny'); return false; }
    if (cd > 0) { sfx('deny'); return false; }
    cd = 1; P.look = { ...P.look, avatar: id }; const h = HEROES[id], c = EL_COL[h.el];
    ring(P.x, P.y + 2, 34, c); burst(P.x, P.y - 12, c, 22, 90, 0.55, -20); float(P.x, P.y - 44, h.name, c, true); sfx('artRelease'); if (!((P.stats.passSeen || (P.stats.passSeen = {}))[h.el])) { P.stats.passSeen[h.el] = 1; toast(`${h.name} · ${PASSIVE[h.el]}`, 3200); }
    P.stats.swaps = (P.stats.swaps || 0) + 1; onSwap(id); heroLine(P, 'swap'); key = ''; return true;
  }
  function cycle() { const L = list(), i = L.indexOf(cur()); swap(L[(i + 1) % L.length]); }
  function setSlot(slot, id) { const L = list(); if (!HEROES[id]) return; const j = L.indexOf(id); if (j >= 0) L[j] = L[slot]; L[slot] = id; key = ''; }

  // the column on the HUD: a portrait per hero, the active one lifted and ringed, a sigil in its element's colour
  let retry = 0;
  function shot(id) { if (!shots[id]) { try { const c = portrait(id); if (c) shots[id] = c.toDataURL('image/png'); } catch (e) { /* the model isn't loaded yet */ } } return shots[id] || ''; }
  function hud(elm, hide, dt) {
    if (!elm) return; if (cd > 0) cd -= dt; if ((retry -= dt) <= 0) { retry = 1.5; if (list().some(i => !shots[i])) key = ''; }
    const vis = !hide && (cur() > 0); elm.hidden = !vis; if (!vis) return;
    const L = list(), k = L.join(',') + '|' + cur() + '|' + Math.ceil(Math.max(0, cd) * 4) + '|' + L.map(i => shots[i] ? 1 : 0).join('');
    if (k === key) return; key = k;
    elm.innerHTML = L.map((id, i) => { const h = HEROES[id], c = EL_COL[h.el], on = id === cur(), src = shot(id);
      return `<button class="pty${on ? ' on' : ''}" data-hero="${id}" style="--c:${c}" aria-label="Swap to ${h.name}, ${EL_NAME[h.el]}"><i>${src ? `<img src="${src}" alt="">` : h.name[0]}</i><em>${i + 1}</em><b></b>${cd > 0 && !on ? '<s></s>' : ''}</button>`; }).join('');
  }
  function click(e) { const b = e.target.closest('[data-hero]'); if (!b) return false; swap(+b.dataset.hero); return true; }

  // the Heroes app on the phone: every hero as a tall card on their element's colour; tap one for the detail page,
  // where you can put them in a party slot or play as them straight away
  let sel = 0, missing = false; const full = {};
  function fullShot(id) { if (!full[id]) { try { const c = api.full && api.full(id); if (c) full[id] = c.toDataURL('image/png'); } catch (e) { /* not loaded yet */ } } if (!full[id]) missing = true; return full[id] || ''; }
  function view() {
    missing = false; const L = list();
    if (sel && HEROES[sel]) { const h = HEROES[sel], c = EL_COL[h.el], [bn, bd] = BURST_INFO[h.el], at = L.indexOf(sel), on = sel === cur(), src = fullShot(sel);
      return `<div class="heroes hd" style="--c:${c}"><button class="hback" data-hback>‹ All heroes</button>
        <div class="hpic">${src ? `<img src="${src}" alt="">` : '<span class="hload"></span>'}<i class="hsig">${sigil(h.el)}</i></div>
        <div class="hname"><small>${EL_NAME[h.el].toUpperCase()} · ${h.role}</small><b>${h.name}</b></div>
        <div class="hrow"><i>${sigil(h.el)}</i><div><b>Burst · ${bn}</b><p>${bd}</p></div></div>
        ${talView(sel, h)}
        <div class="hrow"><i class="ps">P</i><div><b>Passive · ${PASSIVE[h.el].split(':')[0]}</b><p>${PASSIVE[h.el].split(': ')[1].replace(/^./, m => m.toUpperCase())}.</p></div></div>
        <div class="hslots"><span>Party slot</span>${[0, 1, 2, 3].map(i => `<button data-hslot="${i}" class="${at === i ? 'on' : ''}">${i + 1}</button>`).join('')}</div>
        <button class="hplay" data-hplay ${on ? 'disabled' : ''}>${on ? 'Playing now' : 'Play as ' + h.name}</button></div>`; }
    return `<div class="heroes"><div class="hhead"><b>Roster · ${Object.keys(HEROES).length}</b><span>Numbers mark your party of four</span></div><div class="hgrid">` +
      Object.entries(HEROES).map(([id, h]) => { id = +id; const c = EL_COL[h.el], at = L.indexOf(id), src = fullShot(id);
        return `<button class="hcard${id === cur() ? ' on' : ''}" data-hsel="${id}" style="--c:${c}">${src ? `<img src="${src}" alt="">` : '<span class="hload"></span>'}<i class="hsig">${sigil(h.el)}</i>${at >= 0 ? `<em>${at + 1}</em>` : ''}<b>${h.name}</b><small>${EL_NAME[h.el]}</small></button>`; }).join('') + '</div></div>';
  }
  function talView(id, h) {
    const t = tal(id), cap = talCap();
    return `<div class="htal"><div class="htalh"><b>Talents</b><span>Cap Lv ${cap} · $${P.inv.coin || 0} · ${P.inv.essence || 0} Essence</span></div>` +
      Object.entries(TAL_INFO).map(([k, [nm, what, per, key]]) => { const L = t[k], c = talentCost(L), top = L >= TALENT_MAX, capped = L >= cap,
        ok = !top && !capped && (P.inv.coin || 0) >= c.coin && (P.inv.essence || 0) >= c.essence;
        const title = k === 'atk' ? `${nm} · ${STYLE[h.el]}` : k === 'burst' ? `${nm} · ${BURST_INFO[h.el][0]}` : nm;
        return `<div class="htr"><i>${key}</i><div class="htm"><b>${title}</b><p>${what} <em>+${Math.round(per * (L - 1) * 100)}%</em></p>
          <div class="htp">${Array.from({ length: TALENT_MAX }, (_, j) => `<s class="${j < L ? 'f' : j < cap ? '' : 'x'}"></s>`).join('')}</div></div>
          <button class="htu${ok ? ' ok' : ''}" data-tal="${k}" ${top ? 'disabled' : ''}><small>Lv ${L}</small>${top ? 'MAX' : capped ? '🔒' : `$${c.coin}<br>${c.essence}✦`}</button></div>`; }).join('') + '</div>';
  }
  function appClick(e) { // -> 'render' when the page should redraw
    const t = e.target; let b;
    if ((b = t.closest('[data-hsel]'))) { sel = +b.dataset.hsel; sfx('ui'); return 'render'; }
    if (t.closest('[data-hback]')) { sel = 0; sfx('ui'); return 'render'; }
    if ((b = t.closest('[data-hslot]'))) { setSlot(+b.dataset.hslot, sel); if (!list().includes(cur())) { P.look = { ...P.look, avatar: list()[0] }; onSwap(list()[0]); } sfx('ui'); return 'render'; }
    if ((b = t.closest('[data-tal]'))) { const why = talUp(sel, b.dataset.tal); if (why) { toast(why); sfx('deny'); } else { sfx('level'); toast(`${HEROES[sel].name} · ${TAL_INFO[b.dataset.tal][0]} Lv ${tal(sel)[b.dataset.tal]}`); api.save && api.save(); } return 'render'; }
    if (t.closest('[data-hplay]')) { if (!list().includes(sel)) setSlot(list().indexOf(cur()), sel); swap(sel); return 'render'; }
    return null;
  }
  return { tal, talK, talCap, list, swap, cycle, setSlot, el, hud, click, view, appClick, open: () => { sel = 0; }, get missing() { return missing; }, HEROES, EL_COL, EL_NAME, get cd() { return cd; } };
}
