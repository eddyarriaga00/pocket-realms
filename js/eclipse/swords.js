// Named swords are a separate layer over the forged blade. They never change
// its tier, honing or name, and their boons apply only to blade attacks.
// Length, root / belly / point widths, tip sweep, half guard and guard rise.
// All variations share a grip and use one baked mesh each, including the gem.
export const SWORDS = [
  {id:'reedwhistle',cut:[.95,.027,.018,.012,.081,.100,.051],name:'Reedwhistle',color:'#9fe3a4',from:['stop','cache'],
    lore:'A fen cutter’s sword that sings through the reeds.',boon:'Swings recover 12% faster.',perk:{haste:.88}},
  {id:'lampwake',cut:[1,.039,.032,.024,0,.135,-.035],name:'Lampwake',color:'#ffd98a',from:['stop','storage'],
    lore:'Carried by the riders who kept the wayside lamps lit.',boon:'25% more damage at night.',perk:{night:1.25}},
  {id:'bellows',cut:[.96,.036,.054,.049,.028,.152,.004],name:'Bellows Edge',color:'#ff9b62',from:['storage','remains'],
    lore:'Weighted at the forge for one patient, heavy blow.',boon:'Third strikes deal 30% more damage.',perk:{finisher:1.3}},
  {id:'bannerwarden',cut:[1,.032,.023,.016,0,.168,-.057],name:'Bannerwarden',color:'#ef8a8a',from:['cache','remains'],
    lore:'A light watch sword from beneath the red banners.',boon:'Swings cost 3 less stamina.',perk:{stamina:3}},
  {id:'glassfang',cut:[.98,.041,.037,.012,-.063,.117,.064],name:'Glassfang',color:'#8ff3ff',from:['remains','boss'],
    lore:'A shard of glassback spine set in a plain hilt.',boon:'+12% critical hit chance.',perk:{crit:.12}},
  {id:'stillwater',cut:[1,.034,.024,.019,.125,.120,-.026],name:'Stillwater',color:'#8fb8ff',from:['cache','storage'],
    lore:'Recovered from deep water without a spot of rust.',boon:'Blade hits charge 50% faster.',perk:{charge:1.5}},
  {id:'heron',cut:[1.16,.026,.016,.009,0,.142,.043],name:'Heron’s Reach',color:'#dfe7ff',from:['stop','cache'],
    lore:'Long and slender, made for keeping teeth at a distance.',boon:'Longer reach on every swing.',perk:{reach:4}},
  {id:'hearthkeeper',cut:[.96,.039,.029,.026,0,.127,.077],name:'Hearthkeeper',color:'#f3b5d0',from:['storage','boss','cache'],
    lore:'A healer’s heirloom, meant to bring its bearer home.',boon:'Fell a foe to restore 3 health.',perk:{mend:3}},
];
export const LEAD = 12;
const byId = new Map(SWORDS.map(s => [s.id, s]));
const chances = {remains:.03, stop:.14, storage:.05, cache:.25, boss:1};
const places = {remains:'fallen foes', stop:'new roadside stops', storage:'cupboards and stores',
  cache:'hidden caches', boss:'floor bosses'};
const none = {};

export function restoreSwords(stats){
  const s = stats.swords;
  if(s == null)return;
  const own = [...new Set(Array.isArray(s.own) ? s.own.filter(id => byId.has(id)) : [])];
  const lead = Number.isInteger(s.lead) && s.lead > 0 ? Math.min(s.lead, LEAD - 1) : 0;
  stats.swords = {own, cur: own.includes(s.cur) ? s.cur : null, lead};
}
export function equippedSword(stats){
  const s = stats.swords;
  return s?.cur && s.own.includes(s.cur) ? byId.get(s.cur) : undefined;
}
export const swordPerk = sword => sword?.perk || none;
// An empty id returns to the plain forged blade.
export function wieldSword(stats, id){
  const s = stats.swords;
  if(!s || id && !s.own.includes(id))return false;
  s.cur = id || null;
  return true;
}
// One call per loot event. Every LEAD empty searches guarantees a sword, and
// duplicates never drop.
export function seekSword(stats, source, random = Math.random){
  if(!Object.hasOwn(chances, source))return null;
  const s = stats.swords ||= {own:[], cur:null, lead:0};
  const missing = SWORDS.filter(w => !s.own.includes(w.id));
  if(!missing.length)return null;
  const local = missing.filter(w => w.from.includes(source));
  let pool = local;
  if(s.lead + 1 >= LEAD || source==='cache'&&!s.own.length){
    if(!pool.length)pool = missing;
  }else if(!pool.length || random() >= chances[source]){
    s.lead++;
    return null;
  }
  const sword = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  s.own.push(sword.id);
  s.lead = 0;
  return sword;
}
// Trace the same profile as the held mesh. Opening Profile should never
// require rendering a set of individual 3D thumbnails on the phone.
function engraving(sword){
  const [length,root,belly,point,sweep,guard,rise]=sword.cut;
  const path=side=>[[.097,root],[.179,root-.003],[.784,belly],[.918,point],[1,0]]
    .map(([h,w])=>[100*(side*w+sweep*Math.max(0,h-.179)**2),-100*(.097+(h-.097)*(length-.097)/.903)].join(','));
  return `<svg aria-hidden="true" viewBox="-24 -119 48 136" width="25" height="64">
    <path fill="var(--sword)" d="M${path(-1).join(' ')} ${path(1).reverse().join(' ')}Z"/>
    <path fill="#fff" opacity=".65" d="M${path(1).join(' ')} 0,-10Z"/>
    <path stroke="#966148" stroke-width="5" d="M0,-9V12"/>
    <path fill="none" stroke="#dabb80" stroke-width="4" d="M${-100*guard},${-9-100*rise} Q0,${-9+100*rise} ${100*guard},${-9-100*rise}"/>
    <path fill="var(--sword)" d="M-5,-9 0,-15 5,-9 0,-3Z M-3,11 0,7 3,11 0,15Z"/>
  </svg>`;
}
export function swordRack(stats, blade, open){
  const s = stats.swords || {own:[], cur:null, lead:0};
  const all = s.own.length === SWORDS.length;
  const row = (id, name, detail, color, locked) => {
    const on = (s.cur || '') === id;
    const art=id&&!locked?engraving(byId.get(id)):'';
    return `<button data-sword="${id}" aria-pressed="${on}" ${locked ? 'disabled' : ''} style="--sword:${color}">${art}<span><b>${name}${on ? ' · equipped' : ''}</b><small>${detail}</small></span></button>`;
  };
  return `<details class="swordRack" ${open ? 'open' : ''}><summary>Named swords · ${s.own.length} / ${SWORDS.length}</summary>
    <p>Pick a sword for a bonus on regular strikes. Keep the damage and honing of ${blade}.</p>
    <p class="swordLead">${all ? 'Every named sword is yours.' : !s.own.length ? 'Open a hidden cache for your first blade.' : `A new blade within ${LEAD-s.lead} more ${s.lead===LEAD-1?'find':'finds'}. Search hidden caches and fallen foes.`}</p>
    ${s.own.map(id=>byId.get(id)).map(w=>row(w.id,w.name,`${w.boon} ${w.lore}`,w.color)).join('')}
    ${row('',blade,'Use the base blade alone.','#c9d2de')}
    ${SWORDS.filter(w=>!s.own.includes(w.id)).map(w=>row(w.id, 'Undiscovered sword', 'Search ' + w.from.map(k => places[k]).join(' or ') + '.', '#777', true)).join('')}
  </details>`;
}
