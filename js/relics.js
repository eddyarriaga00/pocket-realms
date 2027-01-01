// Relics. Five stable slot IDs and four set IDs shared by both campaigns.
//   Pin (flat HP) · Ear cuff (flat ATK) · Watch (ATK% / HP% / Speed) · Flask (ATK% / HP% / Element DMG) · Headphones (CRIT Rate / CRIT DMG / ATK%)
// Each relic has a main stat that grows with its level and up to four substats; every fourth level adds a substat or
// raises one. Two pieces of a set give a small bonus, four give its real effect. Salvaged relics become Shine, which
// levels the others. They drop from chests, bosses, time trials, daily commissions and, now and then, from foes.
export const SLOTS = ['pin', 'cuff', 'watch', 'flask', 'phones'];
export const SLOT = { pin: 'Pin', cuff: 'Ear cuff', watch: 'Watch', flask: 'Flask', phones: 'Headphones' };
export const SLOT_ICO = {
  pin: '<circle cx="12" cy="11" r="7"/><path d="M12 6.6l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4z"/><path d="M12 18v3.5"/>',
  cuff: '<path d="M8.5 5.5a5.5 5.5 0 0 1 9 4.2c0 3.3-3 4.3-3 7.3"/><path d="M8.5 9.5a2 2 0 0 1 3.5-1.3"/><path d="M14.5 17l-2 2.5 2 2.5 2-2.5z"/>',
  watch: '<rect x="6.5" y="6.5" width="11" height="11" rx="3.5"/><path d="M9 6.5V2.5h6v4M9 17.5v4h6v-4M12 9.5V12l1.8 1.2"/>',
  flask: '<path d="M9.5 2.5h5M10.5 2.5v5.5L5.8 18.2A2 2 0 0 0 7.6 21h8.8a2 2 0 0 0 1.8-2.8L13.5 8V2.5"/><path d="M7.8 14.5h8.4"/>',
  phones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.8" y="13.5" width="4.4" height="7" rx="1.8"/><rect x="16.8" y="13.5" width="4.4" height="7" rx="1.8"/>',
};
export const SETS = {
  neon: { name: 'Neon Requiem', col: '#ff6ad5', two: 'ATK +15%', four: 'Finishers deal 30% more damage', pieces: ['Encore Pin', 'Strobe Ear Cuff', 'Last Set Watch', 'Afterglow Flask', 'Bassline Headphones'] },
  tide: { name: 'Tidecaller', col: '#5affc8', two: 'HP +18%', four: 'Each defeated foe heals 4% max HP', pieces: ['Harbor Pin', 'Pearl Ear Cuff', 'Tidewatch', 'Sea-glass Flask', 'Shell Headphones'] },
  courier: { name: 'Midnight Courier', col: '#5fb8ff', two: 'Speed +8%', four: 'CRIT Rate +18% for 4 s after a dash', pieces: ['Route Pin', 'Signal Ear Cuff', 'Midnight Watch', 'Thermos Flask', 'Night-shift Headphones'] },
  star: { name: 'Starfall Choir', col: '#b77bff', two: 'Element DMG +15%', four: 'Element DMG +25% more, and CRIT DMG +20%', pieces: ['Choir Pin', 'Comet Ear Cuff', 'Orbit Watch', 'Stardust Flask', 'Halo Headphones'] },
};
// Keep the item rolls, references and set bonuses in old saves. Resolve
// the names and heraldry at display time, including after switching slots.
const fieldSlots={...SLOT,watch:'Bangle',phones:'Circlet'};
const fieldIcons={...SLOT_ICO,
  watch:'<ellipse cx="12" cy="10" rx="9" ry="5"/><path d="M3 10v4a9 5 0 0 0 18 0v-4M8 14v4m8-4v4m-4-3v4"/>',
  phones:'<path d="m3 7 5 4 4-7 4 7 5-4-2 10-7 3-7-3zM5 14l7 3 7-3M12 10l1.5 2-1.5 2-1.5-2z"/>'
};
const fieldSets={
  neon:{...SETS.neon,name:'Embers of the Ward',pieces:['Cinder Pin','Hearth Cuff','Coal Bangle','Afterglow Flask','Ember Circlet']},
  tide:{...SETS.tide,pieces:['Harbor Pin','Pearl Ear Cuff','Foam Bangle','Sea-glass Flask','Shell Circlet']},
  courier:{...SETS.courier,pieces:['Waypost Pin','Swallow Cuff','Midnight Bangle','Road Flask','Wind Circlet']},
  star:{...SETS.star,pieces:['Choir Pin','Comet Ear Cuff','Orbit Bangle','Stardust Flask','Halo Circlet']}
};
export const REL_COL = { 3: '#5fb8ff', 4: '#b77bff', 5: '#ff6ad5' };
const LABEL = { hp: 'HP', hpp: 'HP', atk: 'ATK', atkp: 'ATK', cr: 'CRIT Rate', cd: 'CRIT DMG', el: 'Element DMG', spd: 'Speed' };
const PCT = { hpp: 1, atkp: 1, cr: 1, cd: 1, el: 1, spd: 1 };
// main stat at level 0 and per level for a 5★; 4★ is 80% of it and 3★ 60%
const MAIN = { hp: [10, 2], atk: [0.5, 0.1], atkp: [4, 1.2], hpp: [4, 1.2], cr: [3, 0.8], cd: [6, 1.6], el: [4.5, 1.2], spd: [3, 0.4] };
const MAINS = { pin: ['hp'], cuff: ['atk'], watch: ['atkp', 'hpp', 'spd'], flask: ['atkp', 'hpp', 'el'], phones: ['cr', 'cd', 'atkp'] };
const SUB = { hp: [2, 4], atk: [0.15, 0.3], atkp: [2, 4], hpp: [2, 4], cr: [1.5, 2.8], cd: [3, 5.5], spd: [1, 2] };
const STAR_K = { 3: 0.6, 4: 0.8, 5: 1 }, MAX_LV = { 3: 12, 4: 16, 5: 20 }, SALVAGE = { 3: 40, 4: 120, 5: 300 };
export const fmt = (k, v) => PCT[k] ? `${(Math.round(v * 10) / 10).toFixed(1)}%` : k === 'atk' ? (Math.round(v * 10) / 10).toFixed(1) : String(Math.round(v));
export const statName = k => LABEL[k];

// This bag feeds both movement speed and damage before the player ever
// opens it. Recover partial rows on load, never during a combat frame.
export function restoreRelics(player){
  const old=player.stats.relics;
  if(old==null)return;
  const count=value=>{
    const n=typeof value==='string'&&/^\d+$/.test(value)?Number(value):value;
    return Number.isSafeInteger(n)&&n>=0?n:0;
  };
  const bag=[],eq={},ids=new Set();
  let nid=Math.max(1,count(old.nid));
  for(const row of Object.values(old.bag||{})){
    if(!row||!SLOTS.includes(row.slot)||typeof row.set!=='string'||!Object.hasOwn(SETS,row.set)||
       !MAINS[row.slot].includes(row.main))continue;
    const star=count(row.star);
    if(!STAR_K[star])continue;
    const id=count(row.id),subs=[];
    for(const pair of Object.values(row.subs||{})){
      if(!Array.isArray(pair))continue;
      const [k,value]=pair,v=typeof value==='string'?Number(value):value;
      if(typeof k==='string'&&Object.hasOwn(SUB,k)&&Number.isFinite(v)&&v>0)subs.push([k,v]);
    }
    const item={...row,id,star,subs,lv:Math.min(count(row.lv),MAX_LV[star])};
    if(id&&!ids.has(id)){
      ids.add(id);
      if(count(old.eq?.[row.slot])===id)eq[row.slot]=id;
      nid=Math.max(nid,id+1);
    }else item.id=0;
    bag.push(item);
  }
  // Assign fresh IDs only after reserving every surviving original.
  for(const item of bag)if(!item.id)item.id=nid++;
  const applied=count(old.applied);
  player.stats.relics={...(typeof old==='object'?old:{}),bag,eq,nid,
    applied:applied<player.maxHp?applied:0,shine:count(old.shine)};
}

export function initRelics(api) {
  const { P, sfx, save, toast } = api;
  const S = () => { let s = P.stats.relics; if (!s) { s = P.stats.relics = { bag: [], eq: {}, shine: 600, nid: 1, applied: 0 }; } return s; };
  const pick = a => a[(Math.random() * a.length) | 0];
  const roll = (k, star) => { const [a, b] = SUB[k]; return (a + Math.random() * (b - a)) * STAR_K[star]; };
  const mainV = r => { const [a, b] = MAIN[r.main]; return (a + b * r.lv) * STAR_K[r.star]; };
  const need = r => Math.round((12 + r.lv * 6) * (r.star === 5 ? 2 : r.star === 4 ? 1.5 : 1));
  const field=()=>!!P.stats.lostForest?.campaign;
  const setInfo=id=>(field()?fieldSets:SETS)[id];
  const icon=id=>(field()?fieldIcons:SLOT_ICO)[id];
  const label=id=>(field()?fieldSlots:SLOT)[id];
  const name=r=>setInfo(r.set).pieces[SLOTS.indexOf(r.slot)];
  function addSub(r) {
    const have = r.subs.map(s => s[0]), opts = Object.keys(SUB).filter(k => k !== r.main && !have.includes(k));
    if (r.subs.length < 4 && opts.length) { const k = pick(opts); r.subs.push([k, roll(k, r.star)]); return k; }
    const s = pick(r.subs); s[1] += roll(s[0], r.star); return s[0];
  }
  function make(star, set, slot) {
    const s = S(); set = set || pick(Object.keys(SETS)); slot = slot || pick(SLOTS);
    const r = { id: s.nid++, set, slot, star, lv: 0, main: pick(MAINS[slot]), subs: [], lock: false, at: Date.now() };
    const n = star === 5 ? 3 + (Math.random() < 0.3) : star === 4 ? 2 + (Math.random() < 0.3) : 1 + (Math.random() < 0.4); for (let i = 0; i < n; i++) addSub(r);
    return r;
  }
  // ---------- what the worn set adds up to ----------
  let cache = null; const dirty = () => { cache = null; syncHp(); };
  function totals() {
    if (cache) return cache; const s = S(), t = { hp: 0, hpp: 0, atk: 0, atkp: 0, cr: 0, cd: 0, el: 0, spd: 0, fin: 0, heal: 0, dashCr: 0, sets: {} };
    for (const sl of SLOTS) { const r = s.bag.find(x => x.id === s.eq[sl]); if (!r) continue; t[r.main] += mainV(r); for (const [k, v] of r.subs) t[k] += v; t.sets[r.set] = (t.sets[r.set] || 0) + 1; }
    const n = k => t.sets[k] || 0;
    if (n('neon') >= 2) t.atkp += 15; if (n('neon') >= 4) t.fin += 30;
    if (n('tide') >= 2) t.hpp += 18; if (n('tide') >= 4) t.heal = 0.04;
    if (n('courier') >= 2) t.spd += 8; if (n('courier') >= 4) t.dashCr = 18;
    if (n('star') >= 2) t.el += 15; if (n('star') >= 4) { t.el += 25; t.cd += 20; }
    return (cache = t);
  }
  // max HP: the relic share is added on top of the hero's own and taken back off when it changes
  function syncHp() { const s = S(), base = P.maxHp - (s.applied || 0), t = totals(), add = Math.round(t.hp + base * t.hpp / 100); if (add === (s.applied || 0)) return; P.maxHp = base + add; P.hp = Math.min(P.maxHp, P.hp + Math.max(0, add - (s.applied || 0))); s.applied = add; }
  let dashT = -99;
  const now = () => performance.now() / 1000;
  const atk = () => totals().atk, atkK = () => 1 + totals().atkp / 100, cr = () => totals().cr + (totals().dashCr && now() - dashT < 4 ? totals().dashCr : 0);
  const cdK = () => totals().cd / 100, elK = () => 1 + totals().el / 100, finK = () => 1 + totals().fin / 100, spd = () => totals().spd;
  function onKill() { const h = totals().heal; if (h && P.hp < P.maxHp && !P.dead) { const n = Math.max(1, Math.round(P.maxHp * h)); P.hp = Math.min(P.maxHp, P.hp + n); api.float && api.float(P.x, P.y - 40, `+${n}`, '#5affc8'); } }
  function onDash() { dashT = now(); }

  // ---------- getting them ----------
  function grant(star, why, delay = 0) {
    const s = S(); if (s.bag.length >= 300) { s.shine += SALVAGE[star]; toast(`Relic bag full: turned into ${SALVAGE[star]} Shine.`); save(); return null; }
    // The reward belongs to the winning save even if the player leaves
    // during the victory banner. Delay only its presentation.
    const r = make(star); s.bag.push(r); save();
    const announce=()=>{
      if(P.stats.relics!==s||!s.bag.includes(r))return;
      pop(r, why); sfx(star === 5 ? 'wish5' : star === 4 ? 'relic4' : 'relic');
    };
    if(delay>0)setTimeout(announce,delay);
    else if(!api.deferNotice?.(announce))announce();
    return r;
  }
  function drop(tier, why, delay = 0) { // tier: 0 a foe, 1 a common thing, 2 good, 3 great
    const p = Math.random(), star = tier >= 3 ? (p < 0.35 ? 5 : 4) : tier === 2 ? (p < 0.08 ? 5 : p < 0.7 ? 4 : 3) : tier === 1 ? (p < 0.25 ? 4 : 3) : (p < 0.15 ? 4 : 3);
    return grant(star, why, delay);
  }
  function starter() { const s = S(); if (s.seeded) return; s.seeded = true; for (const [st, set, sl] of [[4, 'courier', 'watch'], [4, 'neon', 'phones'], [3, 'tide', 'pin'], [3, 'neon', 'cuff'], [3, 'tide', 'flask']]) s.bag.push(make(st, set, sl)); save(); }
  // the little card that slides in when one drops
  let popT = 0;
  function pop(r, why) {
    let d;
    const show = () => {
      d = document.getElementById('relicPop'); if (!d) { d = document.createElement('div'); d.id = 'relicPop'; }
      // In free roam the right edge belongs to the combat controls.
      const host=document.querySelector('body:is(.eclipseRoam,.termHud) #noticeStack')||document.body;
      if(d.parentNode!==host)host.appendChild(d);
      d.style.setProperty('--rc', REL_COL[r.star]); d.style.setProperty('--sc', setInfo(r.set).col);
      d.innerHTML = `${tile(r, 'sm')}<div><small></small><b>${name(r)}</b><em>${'★'.repeat(r.star)} · ${setInfo(r.set).name}</em></div>`;
      d.querySelector('div > small').textContent=why||'Relic found';
      d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
    };
    const hide = () => d?.classList.remove('on');
    if (api.queueCard?.({ show, hide })) return;
    show(); clearTimeout(popT); popT = setTimeout(hide, 3200);
  }

  // ---------- levelling, salvage, equip ----------
  function levelUp(r, times = 1) {
    const s = S(); let did = 0, grew = [];
    for (let i = 0; i < times && r.lv < MAX_LV[r.star]; i++) { const c = need(r); if (s.shine < c) break; s.shine -= c; r.lv++; did++; if (r.lv % 4 === 0) grew.push(addSub(r)); }
    if (!did) { toast(r.lv >= MAX_LV[r.star] ? 'This relic is at its highest level.' : `Not enough Shine: the next level needs ${need(r)}.`); sfx('deny'); return; }
    sfx(grew.length ? 'relic4' : 'craft'); if (grew.length) toast(`Level ${r.lv}: ${grew.map(statName).join(', ')} grew.`, 1800); dirty(); save();
  }
  function invested(r) { let n = 0; const c = { ...r }; for (c.lv = 0; c.lv < r.lv; c.lv++) n += need(c); return n; }
  function salvage(r) { const s = S(); if (r.lock || Object.values(s.eq).includes(r.id)) return; s.shine += SALVAGE[r.star] + Math.round(invested(r) * 0.7); s.bag = s.bag.filter(x => x !== r); sfx('craft'); save(); }
  function salvageLow() { const s = S(), eq = Object.values(s.eq); let n = 0, got = 0; for (const r of s.bag.slice()) if (r.star === 3 && !r.lock && !eq.includes(r.id)) { got += SALVAGE[3] + Math.round(invested(r) * 0.7); s.bag = s.bag.filter(x => x !== r); n++; } s.shine += got; if (n) { toast(`Salvaged ${n} 3★ relic${n > 1 ? 's' : ''}: +${got} Shine.`); sfx('craft'); save(); } else { toast('No unlocked 3★ relics to salvage.'); sfx('deny'); } }
  function equip(r) { const s = S(); if (s.eq[r.slot] === r.id) delete s.eq[r.slot]; else s.eq[r.slot] = r.id; sfx('equip'); dirty(); save(); }

  // ---------- the phone page ----------
  let sel = 'pin', open = null;
  function tile(r, cls = '') { const st = setInfo(r.set); return `<span class="rtile s${r.star} ${cls}" style="--rc:${REL_COL[r.star]};--sc:${st.col}"><svg viewBox="0 0 24 24">${icon(r.slot)}</svg>${r.lv ? `<i>+${r.lv}</i>` : ''}</span>`; }
  const statRow = (k, v, main) => `<span class="${main ? 'rmain' : ''}"><em>${LABEL[k]}</em><b>${main || PCT[k] ? '' : '+'}${fmt(k, v)}</b></span>`;
  function card(r) {
    const s = S(), st = setInfo(r.set), on = s.eq[r.slot] === r.id, n = totals().sets[r.set] || 0, mx = r.lv >= MAX_LV[r.star];
    return `<div class="rcard" style="--rc:${REL_COL[r.star]};--sc:${st.col}">
      <div class="rhead">${tile(r, 'lg')}<div><small>${label(r.slot)} · ${'★'.repeat(r.star)}</small><b>${name(r)}</b><span class="rlv">Level ${r.lv} / ${MAX_LV[r.star]}</span></div><button class="rlock${r.lock ? ' on' : ''}" data-rl="${r.id}" aria-label="Lock">${r.lock ? '🔒' : '🔓'}</button></div>
      <div class="rstats">${statRow(r.main, mainV(r), true)}${r.subs.map(([k, v]) => statRow(k, v)).join('')}${r.subs.length < 4 ? `<span class="rnext"><em>New substat at level ${Math.min(MAX_LV[r.star], (Math.floor(r.lv / 4) + 1) * 4)}</em></span>` : ''}</div>
      <div class="rset"><b style="color:${st.col}">${st.name}</b><span class="${n >= 2 ? 'on' : ''}">2 pieces: ${st.two}</span><span class="${n >= 4 ? 'on' : ''}">4 pieces: ${st.four}</span></div>
      <div class="rbtns"><button class="pri" data-req="${r.id}">${on ? 'Take off' : 'Wear'}</button><button data-rup="${r.id}" ${mx ? 'disabled' : ''}>${mx ? 'Max level' : `Level up <small>${need(r)} Shine</small>`}</button><button data-rup4="${r.id}" ${mx ? 'disabled' : ''}>+4</button>${on || r.lock ? '' : `<button class="bad" data-rsv="${r.id}">Salvage <small>+${SALVAGE[r.star] + Math.round(invested(r) * 0.7)}</small></button>`}</div></div>`;
  }
  function view() {
    starter(); const s = S(), t = totals(), avatar = P.look.avatar | 0, art = api.heroArt && api.heroArt(avatar);
    const slots = SLOTS.map(sl => { const r = s.bag.find(x => x.id === s.eq[sl]); return `<button class="rslot${sel === sl ? ' sel' : ''}" data-rslot="${sl}">${r ? tile(r) : `<span class="rtile empty"><svg viewBox="0 0 24 24">${icon(sl)}</svg></span>`}<small>${label(sl)}</small></button>`; }).join('');
    const sets = Object.entries(t.sets).filter(([, n]) => n >= 2).map(([k, n]) => `<span style="--sc:${setInfo(k).col}"><b>${setInfo(k).name} ×${n}</b>${setInfo(k).two}${n >= 4 ? ` · ${setInfo(k).four}` : ''}</span>`).join('') || '<span class="none">Wear two of one set for a bonus, four for its effect.</span>';
    const tot = [['hp', `+${Math.round(t.hp + (P.maxHp - s.applied) * t.hpp / 100)}`], ['atk', `+${fmt('atk', t.atk)} · +${fmt('atkp', t.atkp)}`], ['cr', `+${fmt('cr', t.cr)}`], ['cd', `+${fmt('cd', t.cd)}`], ['el', `+${fmt('el', t.el)}`], ['spd', `+${fmt('spd', t.spd)}`]];
    const list = s.bag.filter(r => r.slot === sel).sort((a, b) => (s.eq[sel] === b.id) - (s.eq[sel] === a.id) || b.star - a.star || b.lv - a.lv || b.id - a.id);
    const cur = list.find(r => r.id === open) || list.find(r => r.id === s.eq[sel]) || list[0];
    return `<div class="relics">
      <div class="rhero">${art ? `<img src="${art}" alt="">` : '<span class="hload"></span>'}<div class="rslots">${slots}</div></div>
      <div class="rsets">${sets}</div>
      <div class="rtot">${tot.map(([k, v]) => `<span><em>${LABEL[k]}</em><b>${v}</b></span>`).join('')}</div>
      <div class="rshine"><i></i><b>${s.shine.toLocaleString()}</b><span>Shine</span><button data-rsalv>Salvage all 3★</button></div>
      ${cur ? card(cur) : `<div class="rempty">No ${label(sel).toLowerCase()} yet. Relics drop from chests, bosses, time trials and daily commissions.</div>`}
      ${list.length ? `<div class="wsec">${label(sel)} · ${list.length}</div><div class="rlist">${list.map(r => `<button class="rrow${cur && cur.id === r.id ? ' sel' : ''}${s.eq[sel] === r.id ? ' worn' : ''}" data-ropen="${r.id}">${tile(r, 'sm')}<span><b>${name(r)}</b><em>${LABEL[r.main]} ${fmt(r.main, mainV(r))}</em></span></button>`).join('')}</div>` : ''}
    </div>`;
  }
  function appClick(e) {
    const s = S(), b = e.target.closest('[data-rslot],[data-ropen],[data-req],[data-rup],[data-rup4],[data-rsv],[data-rl],[data-rsalv]'); if (!b) return null;
    const by = k => s.bag.find(r => r.id === +b.dataset[k]);
    if (b.dataset.rslot) { sel = b.dataset.rslot; open = null; sfx('ui'); }
    else if (b.dataset.ropen) { open = +b.dataset.ropen; sfx('ui'); }
    else if (b.dataset.req) { const r = by('req'); if (r) { equip(r); open = r.id; } }
    else if (b.dataset.rup) { const r = by('rup'); if (r) levelUp(r, 1); }
    else if (b.dataset.rup4) { const r = by('rup4'); if (r) levelUp(r, 4 - (r.lv % 4)); }
    else if (b.dataset.rsv) { const r = by('rsv'); if (r) { salvage(r); open = null; } }
    else if (b.dataset.rl) { const r = by('rl'); if (r) { r.lock = !r.lock; sfx('ui'); save(); } }
    else if ('rsalv' in b.dataset) salvageLow();
    return 'render';
  }
  return { view, appClick, grant, drop, atk, atkK, cr, cdK, elK, finK, spd, onKill, onDash, totals, sync: dirty, get bag() { return S().bag; }, get shine() { return S().shine; } };
}
