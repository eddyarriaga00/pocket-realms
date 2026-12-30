// Street Brawl: proper fighting. Four things that work on every foe, and a new one to use them on.
//  · Counters, Arkham style: a foe winding up a melee hit flashes a pink "!" over its head and your attack button pulses.
//    Tap attack in that window and you snap to it, slow time, and hit back hard: it staggers.
//  · Charged attack, Genshin style: hold attack (it fills a ring round the button) and let go, or hold to full, for a
//    spinning heavy slash that hits all round you, breaks guards and costs stamina.
//  · Stagger: every hit chips a foe's poise. Empty it and the foe reels (dizzy stars), takes 30% more damage, and
//    can be finished: tap attack beside it for a slow-motion finisher.
//  · Style: hits, counters and finishers build a combo with a rank from D to SS. End a good one for bonus XP.
// And the Crimson Fang: street gangs who hang on downtown corners. Walk up and they come at you with fists, bats and
// knives, two at a time; the big one guards and gets back up once. Clear the corner for cash and the city's respect.
const TY = {
  punk: { n: 'Fang Punk', hp: 1, sp: 1, dmg: 7, reach: 15, wind: 0.55, wep: 'fist', shirt: '#22242e' },
  knife: { n: 'Fang Blade', hp: 0.8, sp: 1.25, dmg: 9, reach: 14, wind: 0.42, wep: 'fist', shirt: '#2a1f2e' },
  bat: { n: 'Fang Bruiser', hp: 1.5, sp: 0.85, dmg: 12, reach: 18, wind: 0.7, wep: 'bat', shirt: '#3a2030', guard: 0.3 },
  boss: { n: 'Rook, Fang Boss', hp: 3.4, sp: 1, dmg: 15, reach: 19, wind: 0.62, wep: 'bat', shirt: '#16181f', guard: 0.45, big: 1 },
  // named people on the forest road, one against one
  snare: { n: 'Hob Tallis', hp: 1.35, sp: 1.2, dmg: 9, reach: 14, wind: 0.5, wep: 'fist', shirt: '#4b4a2c' },
  lamp: { n: 'Maren Sool', hp: 1.55, sp: 0.95, dmg: 10, reach: 19, wind: 0.68, wep: 'bat', shirt: '#2b2333', guard: 0.3 },
  quack: { n: 'Ansel Reave', hp: 1.15, sp: 1.05, dmg: 8, reach: 17, wind: 0.6, wep: 'bat', shirt: '#6b2440', guard: 0.2 },
};
const TAUNT = ['This is Fang turf!', 'Wrong street, hero.', 'Get them!', 'You lost?', 'Pay the toll!'], OUCH = ['Ugh!', 'Gah!', 'Oof!', 'Hey!'];
const RANKS = [[0, 'D', '#9aa4b8'], [5, 'C', '#8fd3ff'], [10, 'B', '#5fe0c8'], [18, 'A', '#c99aff'], [28, 'S', '#ff6ad5'], [42, 'SS', '#ff3fb4']];
export function initBrawl(api) {
  const { P, T, sfx, toast, float, burst, shake, stop, save, banner, gainXP, give, hurt, damage, move, dist, rings, slashes, enemies, city, floor, busy, power, stam, fx = {}, feed, lvl } = api;
  let gang = null, gangT = 70, tokens = 0, pulse = 0, style = { n: 0, pts: 0, t: 0, best: 0 }, hT = 0, charging = false, chK = 0, ko = [];
  /* ---------- the gang ---------- */
  function spots() { const C = city(); if (!C) return []; const S = C.streets, out = []; // mid-block sidewalks on every avenue and street
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const m = (S[k] + S[k + 1]) / 2; const off = sd > 0 ? 3.9 : -4.6; /* the pavement, not the kerb lane: the road is one tile wider on its near side */ out.push({ x: (C.si + S[i] + off + 0.5) * T, y: (C.sj + m + 0.5) * T }); out.push({ x: (C.si + m + 0.5) * T, y: (C.sj + S[i] + off + 0.5) * T }); }
    return out; }
  function spawn(at, forced) {
    const near = at ? [at] : spots().filter(s => { const d = Math.hypot(s.x - P.x, s.y - P.y) / T; return d > 16 && d < 34; }); if (!near.length) return;
    const s = near[(Math.random() * near.length) | 0], L = lvl(), n = 3 + (L >= 6 ? 1 : 0) + (Math.random() < 0.35 ? 1 : 0), boss = !forced && L >= 4 && Math.random() < 0.5;
    gang = { x: s.x, y: s.y, aggro: false, t: 0, n: 0, boss, cut: 0, street: !!forced }; const kinds = forced ? forced.slice() : boss ? ['boss'] : []; while (!forced && kinds.length < n) kinds.push(['punk', 'punk', 'knife', 'bat'][kinds.length % 4]);
    kinds.forEach((k, i) => { const D = TY[k], a = i / kinds.length * Math.PI * 2, hp = Math.round((34 + L * 7) * D.hp);
      const e = { kind: 'thug', ty: k, gang: 1, gname: D.n, x: s.x + Math.cos(a) * 16, y: s.y + Math.sin(a) * 12, hp, max: hp, t: Math.random() * 5, hit: 0, kx: 0, ky: 0, face: 1, rad: D.big ? 4 : 0, state: 'hang', st: Math.random() * 2, dir: i % 2 ? 1 : -1, i, ang: a + Math.PI, atkT: 0, up: D.big ? 1 : 0,
        look: { hair: ['ink', 'ember', 'silver', 'rose', 'azure'][i % 5], style: ['spiky', 'short', 'spiky', 'pony'][i % 4] }, poiseMax: Math.round(hp * (D.big ? 0.9 : 0.55) + 10) };
      e.poise = e.poiseMax; enemies().push(e); });
    gang.n = kinds.length; feed && feed('gang');
  }
  function aggro() { if (gang.aggro) return; gang.aggro = true; sfx('lock'); for (const e of enemies()) if (e.gang && !e.dead) { e.state = 'circle'; e.st = 0.4 + e.i * 0.35; } const t0 = gangThugs()[0]; if (t0) float(t0.x, t0.y - 46, gang.taunt || TAUNT[(Math.random() * TAUNT.length) | 0], '#ff6ad5', true);
    const rk = gang.boss && gangThugs().find(e => e.ty === 'boss'); if (rk && fx.cut && fx.cut(P.stats.rookSeen ? 'rookAgain' : 'rook', { foe: rk })) P.stats.rookSeen = (P.stats.rookSeen || 0) + 1;
    if (!gang.villain && !P.stats.brawlTip) { P.stats.brawlTip = 1; toast('Crimson Fang! When one flashes a pink “!”, tap attack to COUNTER. Hold attack for a charged slash.', 4200); } }
  const gangThugs = () => enemies().filter(e => e.gang && !e.dead);
  // territories: a crew holds a corner of every town. Beat three waves and the town is yours for good.
  const ZCREW = ['Chrome Hounds', 'Tide Rats', 'Frost Wolves', 'Night Lotus', 'Asphalt Kings'], ZWAVE = [['punk', 'punk', 'knife'], ['bat', 'knife', 'punk', 'punk'], ['boss', 'bat', 'knife']];
  let zoneC = null, zoneK = null;
  function zones() { if (floor() !== 1 || !city()) return []; const s = (P.stats.zones ||= { own: {} }), Hs = api.towns ? api.towns() : []; if (zoneK !== Hs) { zoneK = Hs; zoneC = Hs.map((H, n) => ({ i: n, id: 'z' + n, name: H.name, crew: ZCREW[n % ZCREW.length], x: (H.i + 6.5) * T, y: (H.j + 2.6) * T, mine: false })); }
    for (const q of zoneC) q.mine = !!s.own[q.id]; return zoneC; }
  function zoneWave(q, w) { spawn({ x: q.x, y: q.y }, ZWAVE[w]); if (!gang) return false; gang.zone = q; gang.wave = w; gangThugs().forEach(e => { e.gname = e.ty === 'boss' ? q.crew + ' Boss' : q.crew; }); return true; }
  function zoneTick() { const q = zones().find(q => !q.mine && Math.hypot(q.x - P.x, q.y - P.y) < 22 * T); return !!q && zoneWave(q, 0); }
  function clear(won) { if (!gang) return;
    if (gang.villain) { const id = gang.villain; if (!won) for (const e of gangThugs()) e.dead = true; gang = null; tokens = 0; gangT = Math.max(gangT, 60); if (won) api.onVillain?.(id); return; }
    if (won && gang.zone) { const q = gang.zone, w = gang.wave + 1, L = lvl(); gang = null; tokens = 0;
      if (w < ZWAVE.length && zoneWave(q, w)) { aggro(); banner('TERRITORY', `WAVE ${w + 1} OF ${ZWAVE.length}`, `${q.crew} are not giving up ${q.name}`, 'level', 2200); return; }
      const cash = 320 + L * 15; (P.stats.zones ||= { own: {} }).own[q.id] = 1; give('coin', cash, P.x, P.y - 30); gainXP(160 + L * 10); banner('TERRITORY TAKEN', q.name.toUpperCase(), `+$${cash} · ${q.crew} are finished here · your businesses in town earn 25% more`, 'level', 4400); sfx('quest'); save(); gangT = 90; return; }
    if (won && gang.bounty) { const q = gang.bounty, s = P.stats.bounty, L = lvl(), cash = q.pay + L * 10; if (s && !s.done.includes(q.i)) { s.done.push(q.i); s.n = (s.n || 0) + 1; } give('coin', cash, P.x, P.y - 30); gainXP(50 + q.tier * 30 + L * 6);
      banner('BOUNTY COLLECTED', q.name.toUpperCase(), `+$${cash} · wanted for ${q.crime} · ${s ? s.done.length : 1}/3 today`, 'level', 3200); sfx('quest'); if (api.onBounty) api.onBounty(q); save(); gang = null; tokens = 0; gangT = 60; return; }
    if (won) { const L = lvl(), cash = 25 + L * 6 + (gang.boss ? 60 : 0); give('coin', cash, P.x, P.y - 30); gainXP(30 + L * 6 + (gang.boss ? 40 : 0)); P.stats.turfs = (P.stats.turfs || 0) + 1;
      if (!((gang.boss || P.stats.turfs === 1) && fx.cut && fx.cut('turf', { sub: `+$${cash} · the corner is quiet again` }))) banner('TURF CLEARED', 'CRIMSON FANG', `+$${cash} · the corner is quiet again`, 'level', 2800); sfx('quest'); feed && feed('turf'); save(); }
    else for (const e of gangThugs()) e.dead = true;
    gang = null; tokens = 0; gangT = 110 + Math.random() * 90; }
  /* ---------- a thug's brain ---------- */
  function ai(e, dt) {
    const D = TY[e.ty]; e.atkT = Math.max(0, e.atkT - dt); if (e.say > 0) e.say -= dt;
    if (!gang) { e.dead = true; return; }
    if (gang.villain && (P.dead || !api.villainLive?.())) { clear(false); return; }
    if (e.state === 'down') { e.st -= dt; if (e.st <= 0) { e.state = 'circle'; e.st = 1; e.hp = Math.round(e.max * 0.45); e.poise = e.poiseMax; float(e.x, e.y - 46, 'Get up!', '#ff6ad5', true); sfx('lock'); } return; }
    const d = dist(e, P), a = Math.atan2(P.y - e.y, P.x - e.x), able = !P.dead && !busy() && !(gang.villain && api.villainHold?.());
    if (!gang.aggro) { e.st -= dt; e.ang = Math.atan2(gang.y - e.y, gang.x - e.x) + Math.PI; if (e.st <= 0) { e.st = 2 + Math.random() * 3; e.tx = gang.x + (Math.random() - 0.5) * 30; e.ty2 = gang.y + (Math.random() - 0.5) * 22; }
      if (e.tx !== undefined && Math.hypot(e.tx - e.x, e.ty2 - e.y) > 3) { const b = Math.atan2(e.ty2 - e.y, e.tx - e.x); move(e, Math.cos(b) * 18 * dt, Math.sin(b) * 18 * dt, 4); e.ang = b; }
      if (gang.road && able && !P.car && d < 9 * T && !api.warded()) aggro();
      return; } // only a country road ambush can start by proximity
    if (!able || d > 34 * T) { gang.cut += dt; if (gang.cut > 14) clear(false); if (e.state === 'wind' || e.state === 'strike') { e.state = 'circle'; tokens = Math.max(0, tokens - 1); } return; } gang.cut = 0;
    e.ang = a; e.st -= dt;
    if (e.state === 'circle' || e.state === 'hang') { e.state = 'circle';
      const R = 34 + (e.i % 3) * 9 + (D.big ? 6 : 0), ca = a + Math.PI + Math.sin(e.t * 0.7 + e.i) * 0.9 * e.dir, gx = P.x + Math.cos(ca) * R, gy = P.y + Math.sin(ca) * R * 0.85, g = Math.atan2(gy - e.y, gx - e.x), far = Math.hypot(gx - e.x, gy - e.y);
      if (far > 4) move(e, Math.cos(g) * Math.min(far * 3, 52 * D.sp) * dt, Math.sin(g) * Math.min(far * 3, 52 * D.sp) * dt, 4);
      if (e.st <= 0) { if (tokens < 2 && d < 70) { e.state = 'wind'; e.st = D.wind; tokens++; e.lx = P.x; e.ly = P.y; sfx('swing'); } else e.st = 0.5 + Math.random(); }
      if (!gang.villain && e.say <= 0 && Math.random() < dt * 0.06) { e.say = 3; float(e.x, e.y - 44, TAUNT[(Math.random() * TAUNT.length) | 0], '#ffb3d9'); } }
    else if (e.state === 'wind') { if (e.st <= 0) { e.state = 'strike'; e.st = 0.22; e.la = a; e.didHit = false; e.atkT = 0.3; } }
    else if (e.state === 'strike') { if (d > D.reach * 0.6) move(e, Math.cos(e.la) * 150 * dt, Math.sin(e.la) * 150 * dt, 4);
      if (!e.didHit && d < D.reach + 4) { e.didHit = true; hurt(D.dmg + Math.floor(lvl() * 0.6), e.x, e.y); }
      if (e.st <= 0) { e.state = 'recover'; e.st = 0.6; tokens = Math.max(0, tokens - 1); } }
    else if (e.state === 'recover' && e.st <= 0) { e.state = 'circle'; e.st = 0.8 + Math.random() * 1.6; }
    else if (e.state === 'guard' && e.st <= 0) { e.state = 'circle'; e.st = 0.6; }
  }
  /* ---------- hits: poise, stagger, guard, style ---------- */
  function onHit(e, n, o) {
    if (!e || e.wb || e.wbPart || o.by === 'bot') return 1;
    if (gang && e.gang && !gang.aggro) aggro();
    let k = 1; const D = e.gang && TY[e.ty];
    if (D && D.guard && e.state !== 'wind' && e.state !== 'strike' && !(e.stag > 0) && !o.heavy && !o.counter && !o.finisher && (e.state === 'guard' || Math.random() < D.guard)) {
      if (e.state !== 'guard') { e.state = 'guard'; e.st = 0.9; } float(e.x, e.y - 40, 'BLOCK', '#c9d2e4'); if(o.stroke)o.guarded=true;else sfx('clang'); k = 0.25; }
    if (e.poiseMax === undefined) { e.poiseMax = Math.round(e.max * 0.5 + 8); e.poise = e.poiseMax; }
    if (!(e.stag > 0)) { e.poise -= n * (o.fin ? 1.6 : 1) * (o.heavy ? 2.6 : 1) * (o.counter ? 3 : 1) * k;
      if (e.poise <= 0) { e.stag = e.big || (D && D.big) ? 2 : 2.6; e.poise = e.poiseMax; if (e.state === 'wind' || e.state === 'strike') tokens = Math.max(0, tokens - 1); if (e.gang) e.state = 'circle';
        float(e.x, e.y - 48, 'STAGGERED', '#ff6ad5', true); sfx('crit'); rings().push({ x: e.x, y: e.y - 6, life: 0.4, max: 0.4, r: 22, col: '#ff6ad5' }); addStyle(2); } }
    else k *= 1.3;
    if (e.gang && e.say <= 0 && Math.random() < 0.25) { e.say = 2; float(e.x + 6, e.y - 40, OUCH[(Math.random() * OUCH.length) | 0], '#ffd6ea'); }
    if(!o.guarded)addStyle(1, true); return k;
  }
  function onDown(e) { // a thug's HP hits zero: the boss gets back up once; the rest are out cold
    if (e.state === 'wind' || e.state === 'strike') tokens = Math.max(0, tokens - 1);
    if (e.up > 0) { e.up--; e.dead = false; e.hp = 1; e.state = 'down'; e.st = 3.2; float(e.x, e.y - 40, 'Not done yet…', '#ff6ad5', true); return true; }
    if (gang?.villain) {
      // They flee. Don't leave a body or also grant street loot and kill credit.
      sfx('slam'); shake(.2); clear(true); return true;
    }
    ko.push({ x: e.x, y: e.y, ang: e.ang || 0, look: e.look, ty: e.ty, i: e.i, t: 35, ref: e }); const L = lvl(), c = 6 + ((Math.random() * 10) | 0) + (e.ty === 'boss' ? 40 : 0) + Math.floor(L / 2);
    give('coin', c, e.x, e.y - 24, true); float(e.x + 8, e.y - 26, '+$' + c, '#48f5d6'); gainXP(10 + L * 2 + (e.ty === 'boss' ? 30 : 0)); P.stats.thugs = (P.stats.thugs || 0) + 1; fx.skill && fx.skill('fit', 3); sfx('slam'); shake(0.2);
    if (gang && !gangThugs().length) clear(true); return false;
  }
  function addStyle(p, hit) { style.pts += p; if (hit) style.n++; style.t = 2.8; }
  const rankOf = s => { let r = RANKS[0]; for (const q of RANKS) if (s >= q[0]) r = q; return r; };
  /* ---------- counters and finishers (the attack button checks these first) ---------- */
  function threat() { let best = null, bd = 76;
    for (const e of enemies()) { if (e.dead || !(e.gang && (e.state === 'wind' || (e.state === 'strike' && !e.didHit && e.st > 0.08)) || (e.kind === 'wolf' && e.state === 'crouch' && !fx.fieldTiming?.()))) continue; const d = dist(e, P); if (d < bd) { bd = d; best = e; } }
    return best; }
  function counter() {
    if (P.car || P.swim || P.dead) return false; const e = threat(); if (!e) return false;
    const a = Math.atan2(e.y - P.y, e.x - P.x), d = dist(e, P); P.angle = a; P.face = fx.face(a); if (d > 16) { P.x = e.x - Math.cos(a) * 14; P.y = e.y - Math.sin(a) * 14; }
    P.iT = Math.max(P.iT || 0, 0.6); P.atkT = 0.26; P.atkCd = 0.32; P.combo = 2; P.comboT = 0.7; fx.slow(0.45); stop(0.1); fx.flash(0.18); shake(0.4, a, 3);
    if (e.gang) { e.state = 'recover'; e.st = 1.1; tokens = Math.max(0, tokens - 1); } else { e.state = 'recover'; e.st = 1.0; }
    fx.callout('COUNTER', '#ff6ad5'); sfx('pdodge'); slashes().push({ x: P.x, y: P.y - 12, a, life: 0.22, max: 0.22, by: P, fin: true, col: '#ff6ad5' });
    rings().push({ x: e.x, y: e.y - 6, life: 0.45, max: 0.45, r: 30, col: '#ff6ad5' }); burst(e.x, e.y - 14, '#ff6ad5', 16, 80, 0.5, -10);
    damage(e, Math.round(power() * 2.6), a, { crit: true, fin: true, counter: true, col: '#ff6ad5' }); addStyle(3); P.stats.counters = (P.stats.counters || 0) + 1;
    if (!P.stats.counterTip) { P.stats.counterTip = 1; toast('COUNTER! Every “!” is a chance. Staggered foes can be FINISHED: tap attack next to them.', 3600); }
    return true;
  }
  function openForFinish(q) {
    return !q.dead && q.stag>0 && !q.wb && !q.wbPart && q.state!=='down';
  }
  function closeEnough(q){
    return !q.shield&&!q.hunter&&!q.forestShade&&dist(q,P)<=(P.wep==='fist'?20:26)&&fx.fieldLine(q);
  }
  function finisherTarget() {
    if (P.car || P.swim || P.dead) return null;
    const field=fx.fieldTiming?.();
    let e=null,bd=46;
    for(const q of enemies()){
      if(!openForFinish(q)||field&&!closeEnough(q))continue;
      const d=dist(q,P);
      if(d<bd){bd=d;e=q}
    }
    return e;
  }
  function finishDamage(e){
    const elite=e.elite||e.rare||e.warden||(e.gang&&e.ty==='boss');
    return elite?Math.round(power()*6):Math.max(Math.round(power()*4),e.hp+1);
  }
  function resolveFinish(stroke){
    const e=stroke.finish,a=stroke.angle;
    if(!openForFinish(e)||!closeEnough(e)||!enemies().includes(e))return;
    if((e.x-P.x)*Math.cos(a)+(e.y-P.y)*Math.sin(a)<0)return;
    if(!fx.meleeDamage(e,finishDamage(e),a,{stroke,quiet:true,crit:true,fin:true,finisher:true,col:'#ffdf9f'}))return;
    e.stag=0;
    P.iT=Math.max(P.iT||0,.3);
    P.stats.finishers=(P.stats.finishers||0)+1;
    addStyle(5);sfx('bell');
  }
  function finisher() {
    if(fx.fieldTiming?.())return false;
    const e=finisherTarget();
    if (!e) return false; const a = Math.atan2(e.y - P.y, e.x - P.x); P.angle = a; P.face = fx.face(a); P.x = e.x - Math.cos(a) * 13; P.y = e.y - Math.sin(a) * 13;
    P.iT = Math.max(P.iT || 0, 0.9); P.atkT = 0.3; P.atkCd = 0.5; fx.slow(0.75); stop(0.16); fx.flash(0.3); shake(0.7, a, 4); fx.callout('FINISHER', '#ff3fb4'); sfx('slam'); sfx('crit');
    for (let i = 0; i < 3; i++) slashes().push({ x: P.x, y: P.y - 12, a: a + (i - 1) * 0.5, life: 0.26, max: 0.26, by: P, fin: true, col: i === 1 ? '#ffffff' : '#ff6ad5' });
    rings().push({ x: e.x, y: e.y - 6, life: 0.6, max: 0.6, r: 44, col: '#ff3fb4' }); rings().push({ x: e.x, y: e.y - 6, life: 0.4, max: 0.4, r: 24, col: '#ffffff' }); burst(e.x, e.y - 14, '#ff6ad5', 26, 120, 0.6, -10);
    const n=finishDamage(e);
    e.stag = 0; damage(e, n, a, { crit: true, fin: true, finisher: true, col: '#ff3fb4' }); addStyle(5); P.stats.finishers = (P.stats.finishers || 0) + 1; return true;
  }
  /* ---------- the charged attack ---------- */
  function cancelCharge(){hT=chK=pulse=0;charging=false}
  function hold(dt, held, melee) {
    if (!melee || P.car || P.swim || P.dead || P.art) { cancelCharge(); return false; }
    if (held) { hT += dt; if (!charging && hT > 0.42 && stam() >= 20 && P.atkCd <= 0.05) { charging = true; sfx('charge'); } if (charging) { chK = Math.min(1, (hT - 0.42) / 0.5); if ((pulse -= dt) <= 0) { pulse = 0.16; rings().push({ x: P.x, y: P.y, life: 0.3, max: 0.3, r: 10 + chK * 18, col: chK >= 0.99 ? '#ff6ad5' : '#c99aff' }); } if (chK >= 1) { heavy(1); hT = -0.3; } } return charging; }
    if (charging) heavy(chK); cancelCharge(); return false;
  }
  function heavy(k) {
    charging = false; chK = 0; fx.useStam(20); const R = 30 + k * 12, n = Math.round(power() * (1.8 + k * 1.2)); P.atkT = 0.32; P.atkCd = 0.5; P.combo = 2; P.comboT = 0.6;
    fx.callout(k >= 1 ? 'FULL CHARGE' : 'CHARGED', '#c99aff');
    if(fx.windHeavy?.(k,R,n))return;
    sfx('swing3'); sfx('slam'); shake(0.35 + k * 0.2); stop(0.06);
    resolveHeavy(k,R,n);
  }
  function resolveHeavy(k,R,n,stroke){
    const angle=stroke?.angle??P.angle;
    if(!stroke)for (let i = 0; i < 6; i++) slashes().push({ x: P.x, y: P.y - 12, a: angle + i * Math.PI / 3, life: 0.24, max: 0.24, by: P, fin: true, col: k >= 1 ? '#ff6ad5' : '#c99aff' });
    // One ground ring marks the reach. Leave the hands visible.
    rings().push({ x: P.x, y: P.y, life: 0.5, max: 0.5, r: R, col: '#c99aff' });
    if(!stroke)rings().push({ x: P.x, y: P.y, life: 0.32, max: 0.32, r: R * 0.6, col: '#ffffff' });
    if(!stroke)burst(P.x, P.y - 6, '#c99aff', 18, 110, 0.5, -10);
    let hit=0;
    for(const e of enemies()){
      if(e.dead||e.kind==='hare'||Math.hypot(e.x-P.x,e.y-P.y)>=R+(e.rad||0))continue;
      const a=Math.atan2(e.y-P.y,e.x-P.x);
      const o={fin:true,heavy:true,crit:k>=1&&Math.random()<.5,stroke,quiet:!!stroke};
      if(stroke){
        if(!fx.meleeDamage(e,n,a,o))continue;
      }else damage(e,n,a,o);
      e.kx=Math.cos(a)*260;e.ky=Math.sin(a)*260;
      if(e.state==='guard')e.state='circle';
      hit++;
    }
    fx.bossHit?.(R,n,stroke);
    if (hit) addStyle(2); P.stats.charged = (P.stats.charged || 0) + 1;
  }
  /* ---------- the clock ---------- */
  /* ---------- most wanted (v0.93): three named faces a day, one in the city and two hiding out in the island towns ---------- */
  const WANT = [['Jiro “Wrench” Aida', 'car theft ring'], ['Mako Shirase', 'konbini hold-ups'], ['“Two-Stroke” Benji', 'street racing for pink slips'], ['Rena Kurogane', 'protection racket'], ['Old Man Tetsu', 'fencing stolen relics'], ['Kira “Static” Oda', 'ATM skimming'], ['Daigo the Wall', 'armed robbery'], ['Sayo Nightingale', 'smuggling by jet ski'], ['The Hoshino Twins', 'pickpocket crew']];
  const TIER = [{ crew: ['knife', 'punk'], pay: 140, tag: 'Small-time' }, { crew: ['bat', 'knife', 'punk'], pay: 240, tag: 'Dangerous' }, { crew: ['boss', 'knife', 'bat', 'punk'], pay: 420, tag: 'Most wanted' }];
  let wantC = null;
  function bounties() { if (floor() !== 1 || !city()) return []; const d = (api.day ? api.day() : 1) | 0, s = (P.stats.bounty ||= { day: 0, done: [], n: 0 }); if (s.day !== d) { s.day = d; s.done = []; }
    if (!wantC || wantC.d !== d) { const Hs = api.towns ? api.towns() : [], sp = spots(), list = []; let h = (d * 2246822519) >>> 0; const rnd = n => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) % n; };
      for (let i = 0; i < 3; i++) { let k = rnd(WANT.length); while (list.some(q => q.k === k)) k = (k + 1) % WANT.length; const H = i && Hs.length ? Hs[(d + i) % Hs.length] : null, c = H ? { x: (H.i - 6.5) * T, y: (H.j + 2.5) * T } : sp[rnd(sp.length)];
        list.push({ i, k, name: WANT[k][0], crime: WANT[k][1], tier: i, tag: TIER[i].tag, crew: TIER[i].crew, pay: TIER[i].pay, x: c.x, y: c.y, where: H ? H.name : 'Aozora City' }); }
      wantC = { d, list }; }
    for (const q of wantC.list) q.done = s.done.includes(q.i); return wantC.list; }
  function bountyTick() { const q = bounties().find(q => !q.done && Math.hypot(q.x - P.x, q.y - P.y) < 26 * T); if (!q) return false; spawn({ x: q.x, y: q.y }, q.crew); if (!gang) return false; gang.bounty = q; const th = gangThugs(); if (th[0]) th[0].gname = q.name; return true; }
  function tick(dt) {
    if(floor()!==1)ko.length=0;
    if(ko.length>12)ko.splice(0,ko.length-12);
    for (const k of ko) k.t -= dt; ko = ko.filter(k => k.t > 0);
    if (style.t > 0) { style.t -= dt; if (style.t <= 0) { const s = style.pts, r = rankOf(s); if (s >= 10) { const xp = Math.round(s * 1.5); gainXP(xp); float(P.x, P.y - 52, `${r[1]} rank · style +${xp} XP`, r[2], true); } style.best = Math.max(style.best, s); style.n = 0; style.pts = 0; } }
    // The story world has no city. A chosen fight must still run there.
    if (floor() !== 1 || (!city() && !gang?.villain)) { if (gang) clear(false); return; }
    // Rest and respawn can sweep actors away. Don't leave their fight open.
    if (gang?.villain) {
      // No pursuit across the map, and no victory for an interrupted fight.
      const foe = enemies().find(e => e.gang && !e.dead);
      // A chain of advancing hits can carry both fighters along the road.
      // Only count a retreat once the player has broken contact as well.
      if (!foe || P.dead || !api.villainLive?.() ||
          ((P.x-gang.x)**2 + (P.y-gang.y)**2 > (12*T)**2 && dist(P,foe)>4*T)) clear(false);
      return;
    }
    if (gang) { gang.t += dt; if (!gang.aggro && Math.hypot(gang.x - P.x, gang.y - P.y) > 60 * T) clear(false); return; }
    if (!busy() && (bountyTick() || zoneTick())) return;
    if (busy() || P.car) return; gangT -= dt * (api.night() ? 1.6 : 1); if (gangT <= 0) { gangT = 30; if (api.inCity(P.x, P.y)) spawn(); }
  }
  function view() { const out = []; for (const e of enemies()) if (e.gang && !e.dead) out.push({ ref: e, x: e.x, y: e.y, yaw: Math.PI / 2 - (e.ang || 0), look: e.look, ty: e.ty, i: e.i, wep: TY[e.ty].wep, atkT: e.atkT, wind: e.state === 'wind', guard: e.state === 'guard', down: e.state === 'down', stag: e.stag > 0, big: !!TY[e.ty].big, shirt: TY[e.ty].shirt, garb: e.garb, hit: e.hit });
    for (const k of ko) out.push({ ref: k.ref, x: k.x, y: k.y, yaw: Math.PI / 2 - k.ang, look: k.look, ty: k.ty, i: k.i, wep: 'fist', down: true, fade: Math.min(1, k.t / 2), big: !!TY[k.ty].big, shirt: TY[k.ty].shirt, garb: k.ref.garb }); return out; }
  function marks() { const out = []; for (const e of enemies()) { if (e.dead) continue; if ((e.state === 'wind' && e.gang) || (e.kind === 'wolf' && e.state === 'crouch')) out.push({ x: e.x, y: e.y, k: 'warn', big: !!(e.gang && TY[e.ty].big) }); else if (e.stag > 0) out.push({ x: e.x, y: e.y, k: 'stag', big: !!(e.big || (e.gang && TY[e.ty].big)), gang: !!e.gang }); } return out; }
  function pick(x, y, name, look, friends) { if (gang || floor() !== 1) return false; spawn({ x, y }, friends ? ['punk', 'bat'] : ['punk']); if (!gang) return false;
    const th = gangThugs(); if (th[0]) { th[0].gname = name; if (look) th[0].look = { hair: look.hair, style: look.style }; th[0].x = x; th[0].y = y; } aggro(); return true; }
  // A chosen fight with one named person. Walking well away calls it off.
  function villain(x, y, v) { if (gang?.aggro || floor() !== 1) return false; if (gang) clear(false); spawn({ x, y }, [v.ty]); if (!gang) return false; gang.villain = v.id; gang.taunt = v.taunt; const e = gangThugs()[0]; e.x = x; e.y = y; e.name = e.gname = v.name; e.woodRole = v.role; e.look = v.look; e.garb = v.garb; aggro(); return true; }
  function ambush(x, y, name) { if (gang || floor() !== 1) return false; spawn({ x, y }, ['bat', 'knife', 'punk']); if (!gang) return false; gang.road = true; const th = gangThugs(); th.forEach((e, i) => { e.gname = i ? 'Road Bandit' : name || 'Bandit Chief'; }); return true; } // a crew waiting on a country road: they leave you alone until you get out
  return { pick, villain, bounties, zones, ambush, tick, ai, onHit, onDown, counter, finisher, finisherTarget, resolveFinish, hold, resolveHeavy, cancelCharge, view, marks, threat, get charge() { return charging ? chK : 0; }, style: () => style.n ? { n: style.n, pts: style.pts, r: rankOf(style.pts), t: style.t } : null,
    poi: () => gang && !gang.aggro ? [gang.x / T, gang.y / T] : null, get active() { return !!(gang && gang.aggro); }, spawnNow: () => { gang && clear(false); spawn(); return !!gang; }, get gang() { return gang; } };
}
