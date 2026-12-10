// The party: up to four heroes you swap between mid-fight, Genshin style. Each hero (one of the full character models)
// carries an element that infuses the last cut of their combo, so a quick swap sets up reactions with the next hero's
// arts. The column of portraits sits on the right edge; tap one (or press ` to cycle) to swap in with a burst.
export const HEROES = {
  1: { name: 'Shibu', el: 'cryo', role: 'Quiet blade' }, 2: { name: 'Shino', el: 'hydro', role: 'Camp scholar' }, 3: { name: 'Vivi', el: 'pyro', role: 'Bright spark' },
  4: { name: 'Vita', el: 'electro', role: 'Storm dancer' }, 5: { name: 'Victoria', el: 'anemo', role: 'Steady heart' }, 6: { name: 'Fumiriya', el: 'pyro', role: 'Night walker' },
};
const EL_COL = { pyro: '#ff6a2b', hydro: '#4fb4ff', electro: '#b57aff', cryo: '#9fefff', anemo: '#5fe0c8' };
const EL_NAME = { pyro: 'Pyro', hydro: 'Hydro', electro: 'Electro', cryo: 'Cryo', anemo: 'Anemo' };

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

  function swap(id) {
    if (!HEROES[id] || id === cur()) return false;
    const why = blocked(); if (why) { toast(why); sfx('deny'); return false; }
    if (cd > 0) { sfx('deny'); return false; }
    cd = 1; P.look = { ...P.look, avatar: id }; const h = HEROES[id], c = EL_COL[h.el];
    ring(P.x, P.y + 2, 34, c); burst(P.x, P.y - 12, c, 22, 90, 0.55, -20); float(P.x, P.y - 44, h.name, c, true); sfx('artRelease');
    P.stats.swaps = (P.stats.swaps || 0) + 1; onSwap(id); key = ''; return true;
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
  return { list, swap, cycle, setSlot, el, hud, click, HEROES, EL_COL, EL_NAME, get cd() { return cd; } };
}
