import {heroAge,heroIcon} from './eclipse/growth.js';
// The party: up to four heroes you swap between mid-fight, Genshin style. Each hero (one of the full character models)
// carries an element that infuses the last cut of their combo, so a quick swap sets up reactions with the next hero's
// arts. The column of portraits sits on the right edge; tap one (or press ` to cycle) to swap in with a burst.
export const HEROES = {
  1: { name: 'Shibu', el: 'cryo', role: 'Quiet blade' }, 2: { name: 'Shino', el: 'hydro', role: 'Field scholar' }, 3: { name: 'Vivi', el: 'pyro', role: 'Bright spark' },
  4: { name: 'Vita', el: 'electro', role: 'Storm dancer' }, 5: { name: 'Seren', el: 'anemo', role: 'Steady heart' }, 6: { name: 'Fumiriya', el: 'pyro', role: 'Night walker' },
};
// The name changed, but the model, party slot and all earned progress keep ID 5.
export function journeyName(id,saved){
  const current=HEROES[id]?.name||HEROES[1].name;
  if(saved?.memorial)return saved.memorial.name||saved.name||current;
  // Pre-avatar slots use the same default as the title's Continue button.
  const original=HEROES[+saved?.look?.avatar]?+saved.look.avatar:1;
  if(original!==+id)return current;
  const name=saved?.name;
  if(+id===5&&name==='Victoria')return current;
  // Older journeys may have a personal name from the original creator.
  return typeof name==='string'&&/^[^<>\x00-\x1F\x7F]{1,64}$/u.test(name)&&name.trim()?name:current;
}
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
// friendship: the heroes you actually play warm to you. Time out in the world, foes beaten together and bursts let
// loose all count; each level gives Star Glass and opens up more of their story and the things they say to you
export const FR_MAX = 10;
const frNeed = L => 60 + L * 45; // xp from level L to L + 1
const STORY = {
  1: [['A blade that doesn\u2019t speak', 'Shibu came to Aozora with a sword wrapped in newspaper and no forwarding address. The dojo on the hill took her in because she swept the floor without being asked, and kept her because nobody there could touch her in a spar.'],
    ['Cold hands', 'She runs cold, always has. Vending-machine coffee goes lukewarm in her grip within a minute, so she buys two and drinks the second. The frost along her edge is not a trick she learned: it is just what happens when she stops holding back.'],
    ['The letter', 'There is one letter she keeps in her jacket, never opened, from a sister in the north. She says she will read it when she has something worth writing back about. Lately she has started carrying a pen.']],
  2: [['Field notes', 'Shino has filled forty-one notebooks on the rifts, the slimes in the storm drains and the way the bay glows on certain nights. The university says her theories are charming. She has stopped sending them chapters and started sending samples.'],
    ['The tent', 'She lives half the year in a tent by the river, because \u201cyou cannot study water from a library.\u201d The tent has a reading lamp, a kettle and a shelf of waterlogged paperbacks she refuses to throw away.'],
    ['Current', 'Water remembers, she says: every drop that ever touched the city is still in it somewhere. When she lets the Hydro go it feels less like a weapon and more like asking an old friend for a favour.']],
  3: [['Spark', 'Vivi set off the sprinklers at her own graduation and called it a fireworks show. She has worked at four caf\u00e9s since and been asked to leave three, but the fourth put her photo on the wall and calls her the house heater.'],
    ['Too fast', 'She talks quickly, walks quickly and fights like the floor is lava. Under it is someone who hates silence, because silence is when she remembers the fire at the old arcade. Nobody was hurt. She still checks every exit.'],
    ['Warmth', 'The Pyro in her was never anger. It turns up when she is protecting someone, bright and loud and impossible to ignore, which, she will tell you, is also a fair description of her.']],
  4: [['Rhythm', 'Vita taught dance on the rooftop of Neon Row until the storms started following her class around. Now she teaches fewer students and wins more fights, and swears both are just about timing.'],
    ['Static', 'Doors shock her, headphones crackle near her and she has gone through six phones this year. She has made peace with it. Mostly she just likes that thunder always arrives on the beat.'],
    ['Encore', 'She keeps a list of everyone who ever came to a lesson, even once. When the rifts opened she went down the list and checked every single name was safe. It took two days. She did not sleep.']],
  5: [['The steady one', 'Seren keeps a strip of clean linen wound around her bow. Once, on the ferry road, she tore her good sleeve to bind a stranger’s arm. Her other sleeve is still a hand longer.'],
    ['Tailwind', 'She grew up on the ferry between the islands, where the wind decides your day. She learned to read it before she learned to read, and still checks the sky before she makes any promise.'],
    ['Home', 'Seren does not chase glory. She stays because the people she cares about are here and somebody has to keep them breathing. On quiet nights she flies a paper kite off the pier, just to feel the wind say hello.']],
  6: [['Night walker', 'Fumiriya keeps the hours of a city that never quite sleeps: up at dusk, home at dawn, with a pocketful of receipts from every all-night ramen bar in Aozora. He knows which alleys are safe and which only look it.'],
    ['Embers', 'The flame he carries is quieter than Vivi\u2019s, a slow burn that lights the dark rather than filling it. He used it once to keep a whole street warm through a blackout. Nobody saw who did it.'],
    ['Old debts', 'He owes favours all over the city and is owed more. He never collects. \u201cWhen the night needs a hand,\u201d he says, \u201cit remembers who held a lantern.\u201d']],
};
const VOICE = {
  1: ['Hello. \u2026That is all. Hello.', 'If you need me, I\u2019ll be where it\u2019s quiet.', 'You\u2019re not bad. With a blade. Or company.', 'I read the letter. I\u2019ll tell you about it sometime.'],
  2: ['Oh! You\u2019re here. Hold this, and this. Thank you!', 'Did you know the bay is saltier on Tuesdays? I don\u2019t either. Yet.', 'You ask good questions. Most people just nod.', 'Chapter forty-two is about you. Don\u2019t read it.'],
  3: ['Hi hi hi! Are we fighting something? Please say yes.', 'Coffee number four. It\u2019s fine. I\u2019m fine. Everything\u2019s great.', 'You don\u2019t flinch when I get loud. I like that.', 'Thanks for checking the exits with me. You didn\u2019t have to.'],
  4: ['Feel that? The air\u2019s about to drop a beat.', 'Five, six, seven, eight\u2026 and dodge!', 'You\u2019ve got rhythm. Don\u2019t let anyone tell you otherwise.', 'You\u2019re on my list now. The one that matters.'],
  5: ['Water? Snack? Plaster? I have all three.', 'The wind\u2019s turning. We should be home before it does.', 'You can lean on me, you know. That\u2019s what I\u2019m for.', 'Come fly a kite off the pier with me. It\u2019s silly. It\u2019s nice.'],
  6: ['Evening. Or morning. Whichever you prefer.', 'The ramen place on Fifth closes at five. In the morning.', 'You walk the night like you belong in it.', 'Here, a lantern. Hold it for someone, someday.'],
};
const FR_VOICE_AT = [1, 3, 5, 8], FR_STORY_AT = [2, 4, 6];
export const TALENT_MAX = 10;
const TAL_INFO = {
  atk: ['Normal Attack', 'Combo and finisher damage', 0.07, 'A'],
  art: ['Sword Arts', 'Damage of every held-charge art', 0.08, 'S'],
  burst: ['Elemental Burst', 'Burst and Stormcall damage', 0.1, 'Q'],
};
const STYLE = { pyro: 'Ember Cuts', hydro: 'Riverflow', electro: 'Thunder Step', cryo: 'Frostglass Form', anemo: 'Wind Weave' };
export const talentCost = L => ({ coin: 60 * L, essence: Math.ceil(L * 1.5) });

export function initParty(api) {
  const { P, sfx, burst, ring, float, toast, onSwap, blocked } = api;
  let cd = 0, key = '';
  const cur = () => P.look.avatar | 0;
  function list() {
    if (!Array.isArray(P.party) || !P.party.length) { const me = cur() || 4; P.party = [me, ...[3, 2, 1, 5, 6, 4].filter(i => i !== me)].slice(0, 4); }
    if (cur() && !P.party.includes(cur())) P.party[0] = cur();
    return P.party;
  }
  const el = () => (HEROES[cur()] || {}).el || null;
  const fxp = id => (P.stats.friend || (P.stats.friend = {}))[id] || 0;
  const flv = id => { let x = fxp(id), L = 1; while (L < FR_MAX && x >= frNeed(L)) { x -= frNeed(L); L++; } return { L, x, need: L < FR_MAX ? frNeed(L) : 0 }; };
  function bond(n, id = cur()) { if (!HEROES[id] || !n) return; const L0 = flv(id).L; if (L0 >= FR_MAX) return; P.stats.friend[id] = fxp(id) + n; const L = flv(id).L;
    if (L > L0) { const h = HEROES[id]; let g = 0; for (let l = L0 + 1; l <= L; l++) g += l === FR_MAX ? 120 : 20; if (api.glass) api.glass(g); toast(`\u2764 ${h.name} \u00b7 Friendship Lv ${L}${FR_STORY_AT.some(a => a > L0 && a <= L) ? ' \u00b7 new story' : ''}`, 2800); sfx('quest'); api.save && api.save(); } }
  let bondT = 0, resoKey = null;
  // elemental resonance: what the four in your party share. Two Pyro heroes stoke each other's fire; four different
  // elements form a protective canopy. Shown on the roster, announced when it changes
  const RESO = { fervent: ['Fervent Flames', 'Two Pyro heroes: +25% damage', '#ff6a2b'], canopy: ['Protective Canopy', 'Four different elements: take 15% less damage', '#9fe8ff'] };
  function reso() { const els = list().map(i => (HEROES[i] || {}).el).filter(Boolean); if (els.filter(e => e === 'pyro').length >= 2) return 'fervent'; if (els.length >= 4 && new Set(els).size >= 4) return 'canopy'; return ''; }
  const resoAtk = () => reso() === 'fervent' ? 1.25 : 1, resoDef = () => reso() === 'canopy' ? 0.85 : 1;
  function resoCheck() { const r = reso(); if (r === resoKey) return; const was = resoKey; resoKey = r; if (r && was != null) toast(`\u2726 Resonance · ${RESO[r][0]} · ${RESO[r][1].split(': ')[1]}`, 2800); }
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
  function setSlot(slot, id) { const L = list(); if (!HEROES[id]) return; const j = L.indexOf(id); if (j >= 0) L[j] = L[slot]; L[slot] = id; key = ''; resoCheck(); }

  // the column on the HUD: a portrait per hero, the active one lifted and ringed, a sigil in its element's colour
  // Shared with the title. A HUD icon must never fetch a full 3D model.
  function shot(id) { return heroIcon(id,heroAge(P.stats.lostForest)); }
  function hud(elm, hide, dt) {
    if (!hide && cur() && (bondT += dt) >= 12) { bondT = 0; bond(1); }
    if (!elm) return; if (cd > 0) cd -= dt;
    const vis = !hide && (cur() > 0);
    // WebKit reports even an unchanged hidden assignment as a DOM mutation.
    if (elm.hidden !== !vis) elm.hidden = !vis;
    if (!vis) return;
    const L = list(), k = heroAge(P.stats.lostForest) + '|' + L.join(',') + '|' + cur() + '|' + Math.ceil(Math.max(0, cd) * 4);
    if (k === key) return; key = k; resoCheck();
    elm.innerHTML = L.map((id, i) => { const h = HEROES[id], c = EL_COL[h.el], on = id === cur(), src = shot(id);
      return `<button class="pty${on ? ' on' : ''}" data-hero="${id}" style="--c:${c}" aria-label="Swap to ${h.name}, ${EL_NAME[h.el]}"><i>${src ? `<img src="${src}" alt="">` : h.name[0]}</i><em>${i + 1}</em><b></b>${cd > 0 && !on ? '<s></s>' : ''}</button>`; }).join('');
  }
  function click(e) { const b = e.target.closest('[data-hero]'); if (!b) return false; swap(+b.dataset.hero); return true; }

  // the Heroes app on the phone: every hero as a tall card on their element's colour; tap one for the detail page,
  // keep talents and biographies available even when the story locks the roster.
  let sel = 0, missing = false; const full = {};
  function fullShot(id) { if (!full[id]) { try { const c = api.full && api.full(id); if (c) full[id] = c.toDataURL('image/png'); } catch (e) { /* not loaded yet */ } } if (!full[id]) missing = true; return full[id] || ''; }
  function view() {
    missing = false; const L = list();
    if (sel && HEROES[sel]) { const h = HEROES[sel], c = EL_COL[h.el], [bn, bd] = BURST_INFO[h.el], at = L.indexOf(sel), on = sel === cur(), src = fullShot(sel);
      const lock = blocked();
      return `<div class="heroes hd" style="--c:${c}"><button class="hback" data-hback>‹ All heroes</button>
        <div class="hpic">${src ? `<img src="${src}" alt="">` : '<span class="hload"></span>'}<i class="hsig">${sigil(h.el)}</i></div>
        <div class="hname"><small>${EL_NAME[h.el].toUpperCase()} · ${h.role}</small><b>${h.name}</b></div>
        <div class="hrow"><i>${sigil(h.el)}</i><div><b>Burst · ${bn}</b><p>${bd}</p></div></div>
        ${talView(sel, h)}
        ${frView(sel, h)}
        <div class="hrow"><i class="ps">P</i><div><b>Passive · ${PASSIVE[h.el].split(':')[0]}</b><p>${PASSIVE[h.el].split(': ')[1].replace(/^./, m => m.toUpperCase())}.</p></div></div>
        ${lock ? `<div class="hrow"><div><b>${on ? 'Playing now' : 'Story character'}</b><p>${lock}</p></div></div>` : `
        <div class="hslots"><span>Party slot</span>${[0, 1, 2, 3].map(i => `<button data-hslot="${i}" class="${at === i ? 'on' : ''}">${i + 1}</button>`).join('')}</div>
        <button class="hplay" data-hplay ${on ? 'disabled' : ''}>${on ? 'Playing now' : 'Play as ' + h.name}</button>`}</div>`; }
    const rz = reso(), rs = rz ? `<div class="hreso" style="--c:${RESO[rz][2]}"><i>\u2726</i><div><b>${RESO[rz][0]}</b><small>${RESO[rz][1]}</small></div></div>` : `<div class="hreso off"><i>\u2726</i><div><b>No resonance</b><small>Two Pyro heroes, or four different elements, give the party a bonus</small></div></div>`;
    return `<div class="heroes"><div class="hhead"><b>Roster · ${Object.keys(HEROES).length}</b><span>Numbers mark your party of four</span></div>${rs}<div class="hgrid">` +
      Object.entries(HEROES).map(([id, h]) => { id = +id; const c = EL_COL[h.el], at = L.indexOf(id), src = fullShot(id);
        return `<button class="hcard${id === cur() ? ' on' : ''}" data-hsel="${id}" style="--c:${c}">${src ? `<img src="${src}" alt="">` : '<span class="hload"></span>'}<i class="hsig">${sigil(h.el)}</i>${at >= 0 ? `<em>${at + 1}</em>` : ''}<b>${h.name}</b><small>${EL_NAME[h.el]}</small></button>`; }).join('') + '</div></div>';
  }
  function frView(id, h) {
    const f = flv(id), k = f.need ? f.x / f.need : 1, V = VOICE[id] || [], S = STORY[id] || [], L1 = LINES[id] || { swap: [], burst: [] };
    const voice = [...V.map((t, i) => [FR_VOICE_AT[i], ['Hello', 'Chatter', 'About you', 'Trust'][i], t]), [1, 'Swapping in', L1.swap[0]], [1, 'Burst', L1.burst[0]]].sort((a, b) => a[0] - b[0]);
    return `<div class="hfr"><div class="hfrh"><b>\u2764 Friendship <em>Lv ${f.L}</em></b><span>${f.need ? `${f.x}/${f.need}` : 'MAX'}</span></div><div class="hfrbar"><i style="width:${Math.round(k * 100)}%"></i></div>
      <small>Grows while ${h.name} is the one you play: out in the world, beating foes, letting bursts go.</small>
      <details class="hst"><summary>Stories <em>${S.filter((_, i) => f.L >= FR_STORY_AT[i]).length}/${S.length}</em></summary>${S.map(([t, b], i) => f.L >= FR_STORY_AT[i] ? `<div class="hsc"><b>${i + 1}. ${t}</b><p>${b}</p></div>` : `<div class="hsc lock"><b>${i + 1}. ???</b><p>Friendship Lv ${FR_STORY_AT[i]}</p></div>`).join('')}</details>
      <details class="hst"><summary>Voice <em>${voice.filter(v => f.L >= v[0]).length}/${voice.length}</em></summary>${voice.map(([at, t, line]) => f.L >= at ? `<div class="hsc v"><b>${t}</b><p>\u201c${line}\u201d</p></div>` : `<div class="hsc lock v"><b>${t}</b><p>Friendship Lv ${at}</p></div>`).join('')}</details></div>`;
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
    if ((b = t.closest('[data-hslot]'))) {
      const why = blocked();
      if (why) { toast(why); sfx('deny'); return 'render'; }
      setSlot(+b.dataset.hslot, sel);
      sfx('ui');
      return 'render';
    }
    if ((b = t.closest('[data-tal]'))) { const why = talUp(sel, b.dataset.tal); if (why) { toast(why); sfx('deny'); } else { sfx('level'); toast(`${HEROES[sel].name} · ${TAL_INFO[b.dataset.tal][0]} Lv ${tal(sel)[b.dataset.tal]}`); api.save && api.save(); } return 'render'; }
    if (t.closest('[data-hplay]')) { swap(sel); return 'render'; }
    return null;
  }
  return { reso, resoAtk, resoDef, RESO, bond, flv, tal, talK, talCap, list, swap, cycle, setSlot, el, hud, click, view, appClick, open: () => { sel = 0; }, get missing() { return missing; }, HEROES, EL_COL, EL_NAME, get cd() { return cd; } };
}
