// Version 3 uses world coordinates. A room or cliff is temporary, so save
// the entrance or last safe footing, keeping x and y from the same source.
export function checkpoint(player, clock, floor, data, interiors) {
  const p = player;
  const room = interiors.find(area => area.inside);
  const point = room ? room.out : p.pk?.rock ? { x: p.pk.sx, y: p.pk.sy } : p;
  return {
    v: 3, wv: 3, name: p.name, scarf: p.scarf, look: p.look,
    x: point.x, y: point.y, hp: p.hp, maxHp: p.maxHp, food: p.food, warm: p.warm, rested: p.rested,
    inv: p.inv, blade: p.blade, cloak: p.cloak, pick: p.pick, plate: p.plate,
    bossKills: p.bossKills, lvl: p.lvl, xp: p.xp, quest: p.quest, feats: p.feats,
    stats: p.stats, slots: p.slots, floor, maxFloor: p.maxFloor, cleared: p.cleared,
    t: clock.t, day: clock.day, floors: { ...p.floors, [floor]: data }
  };
}

function encodePiece(w) {
  const entry = [w.x, w.y, w.piece || 'wall'];
  if (w.piece === 'plot') entry.push({ g: +(w.g || 0).toFixed(2) });
  else if (w.piece === 'sign' && w.text) entry.push({ s: w.text });
  else if (w.inv && Object.values(w.inv).some(v => v > 0)) entry.push(w.inv);
  return entry;
}

export function encodeFloor(fires, walls, bed, grave) {
  return {
    fires: fires.filter(f => !f.gone).map(f => [f.x, f.y, f.fuel].map(Math.round)),
    walls: walls.filter(w => !w.gone).map(encodePiece),
    bed: bed && !bed.gone ? [bed.x, bed.y] : null,
    grave: grave ? [grave.x, grave.y, grave.items] : null
  };
}

const located = row => Array.isArray(row) && Number.isFinite(row[0]) && Number.isFinite(row[1]);
const rows = list => Array.isArray(list) ? list.filter(located) : [];

// Convert legacy quantities before merging another loss into the same bag.
function recoveredItems(items){
  if(!items||typeof items!=='object'||Array.isArray(items))return {};
  return Object.fromEntries(Object.entries(items).map(([k,v])=>[k,savedCount(v)]).filter(([,n])=>n>0));
}
// Recover usable builds even when an older save has an incomplete row.
export function decodeFloor(data) {
  const items=located(data?.grave)?recoveredItems(data.grave[2]):null;
  return {
    fires: rows(data?.fires).map(([x, y, fuel]) => ({
      x, y, type: 'fire', r: 5, solid: true, fuel: Number.isFinite(fuel) ? fuel : 100
    })),
    walls: rows(data?.walls).map(([x, y, piece, extra]) => {
      const w = { x, y, piece: typeof piece === 'string' && piece || 'wall' };
      if (piece === 'plot') w.g = Number.isFinite(extra?.g) ? extra.g : 0;
      else if (piece === 'sign') w.text = String(extra?.s || '').slice(0, 28);
      else if (extra && typeof extra === 'object') w.inv = extra;
      return w;
    }),
    bed: located(data?.bed) ? { x: data.bed[0], y: data.bed[1], type: 'bed', r: 0, solid: false } : null,
    grave: items&&Object.keys(items).length ? {
      x: data.grave[0], y: data.grave[1], items, type: 'grave', r: 0, solid: false
    } : null
  };
}

// These counters set the next boss's health as well as progression. A torn
// value must neither open a gate nor produce a boss with NaN health.
function savedCount(value){
  const n=typeof value==='string'&&/^\d+$/.test(value)?Number(value):value;
  return Number.isSafeInteger(n)&&n>=0?n:0;
}

// Repair quantity fields once, before pickups, recipe batches and the daily
// gift use +=. Leave unrelated metadata and the original slot untouched.
export function restoreSupplies(player, items, kits) {
  const {inv, stats} = player;
  const counts = (stock, keys) => {
    for (const key of keys) {
      const value = stock[key];
      if (typeof value === 'string' && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)))
        stock[key] = Number(value);
    }
  };
  for(const key of ['stags','tides','mirrors','lattice','kills','wolves','rares','hares','boars','embers','drones','sentinels','rides']){
    if(key in stats)stats[key]=savedCount(stats[key]);
  }
  if(stats.beasts!=null){
    stats.beasts=typeof stats.beasts==='object'?{...stats.beasts}:{};
    for(const kind of Object.keys(stats.beasts))stats.beasts[kind]=savedCount(stats.beasts[kind]);
  }
  counts(inv, items);
  counts(stats.got, items);
  counts(stats, ['cooked', 'fires', 'walls', 'ateCooked', 'fed']);
  // A partially written Glass balance must not turn the next level reward
  // into NaN and block the entire checkpoint. Leave brand new wallets alone.
  if (stats.wish) {
    const wallet = stats.wish = typeof stats.wish === 'object' ? {...stats.wish} : {};
    const fields = ['glass', 'p5', 'p4', 'total'];
    counts(wallet, fields);
    for (const key of fields)
      if (!Number.isSafeInteger(wallet[key]) || wallet[key] < 0) wallet[key] = 0;
    if (!Array.isArray(wallet.log)) wallet.log = [];
  }
  // A record can predate stars, or lack the map of caches opened today.
  // Array-backed maps would lose new named keys at the next checkpoint.
  for (const [key, field] of [['fieldNotes', 'stars'], ['openFinds', 'ids']]) {
    if (stats[key] == null) continue;
    const record = stats[key] = typeof stats[key] === 'object' ? {...stats[key]} : {};
    const map = record[field];
    record[field] = map && typeof map === 'object' ? {...map} : {};
  }
  // Don't let a malformed mark hide the recovery route or break the next pin.
  if(stats.marks!=null){
    const marks=stats.marks=typeof stats.marks==='object'?{...stats.marks}:{};
    for(const [floor,pin] of Object.entries(marks)){
      if(pin==null)continue;
      const coord=n=>typeof n==='string'&&n.trim()?Number(n):n;
      const x=coord(pin.x),y=coord(pin.y);
      if(Number.isFinite(x)&&Number.isFinite(y))marks[floor]={...pin,x,y};
      else delete marks[floor];
    }
  }
  if (stats.campKit != null) {
    // An empty array loses named properties such as "bed" during JSON save.
    stats.campKit = {...stats.campKit};
    counts(stats.campKit, kits);
  }
}

export function restoreProgress(s, floor, defaults, lastBlade = 5) {
  const cleared = { ...s.cleared };
  const kills = [s.bossKills, s.stats?.stags, s.stats?.tides, s.stats?.mirrors,s.stats?.lattice].map(savedCount);
  kills.forEach((count, i) => {
    if (floor > i + 1 || count > 0) cleared[i + 1] = true;
  });
  const maxHp = Number.isFinite(s.maxHp) && s.maxHp > 0 ? s.maxHp : 100;
  const meter = (value, fallback) => Number.isFinite(value) ? value : fallback;
  // An unknown tier indexes outside the damage table. String tiers also
  // concatenate with base damage on plunges and elemental bursts.
  const tier=typeof s.blade==='string'&&/^\d+$/.test(s.blade)?Number(s.blade):s.blade;
  const blade=Number.isInteger(tier)&&tier>0&&tier<=lastBlade?tier:1;
  const validPosition = Number.isFinite(s.x) && Number.isFinite(s.y);
  return {
    cleared, maxHp, blade, bossKills:kills[0],
    hp: Math.min(maxHp, Math.max(30, meter(s.hp, maxHp))),
    food: meter(s.food, defaults.food), warm: meter(s.warm, defaults.warm),
    // Rest counts down in play time. A new rest grants at most 150 seconds.
    rested: Math.max(0, Math.min(150, meter(s.rested, 0))),
    x: validPosition ? s.x : defaults.x, y: validPosition ? s.y : defaults.y,
    maxFloor: Math.max(meter(s.maxFloor, 1), floor)
  };
}

// Recover indexed rows in their original order. A hole before the equipped
// charm changes its index, but its HP is already in the saved maximum.
export function restoreFieldGear(stats, bonuses, rarities){
  const mounts=stats.mounts;
  if(mounts!=null){
    const ids=typeof mounts==='string'?[mounts]:Object.entries(mounts)
      .map(([key,value])=>value===true?key:value);
    stats.mounts=[...new Set(ids.filter(id=>typeof id==='string'&&id))];
  }
  const raw=stats.trinkets;
  if(raw==null&&stats.wornI==null)return;
  const list=[];
  let equipped=-1;
  for(const [index,t] of Object.entries(raw||{})){
    if(!/^\d+$/.test(index)||typeof t?.s!=='string'||!Object.hasOwn(bonuses,t.s))continue;
    const r=typeof t.r==='string'&&/^\d+$/.test(t.r)?Number(t.r):t.r;
    const v=typeof t.v==='string'?Number(t.v):t.v;
    if(!Number.isInteger(r)||!rarities[r]||!Number.isFinite(v)||v<=0)continue;
    const [base,affix]=bonuses[t.s];
    const n=typeof t.n==='string'&&t.n.trim()?t.n:rarities[r][3]+' '+base+' '+affix;
    if(stats.wornI===Number(index)||stats.wornI===index)equipped=list.length;
    list.push({...t,n,r,v});
  }
  stats.trinkets=list;
  stats.wornI=equipped;
}
