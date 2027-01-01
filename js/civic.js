import {gardenHouses,gardenLeaves,gardenWrits} from './eclipse/spire-garden.js';
import {glassHouses,indexLeaves,glassWrits} from './eclipse/glassreach.js';
import {harbourHouses,charts,harbourWrits} from './eclipse/tidewood.js';
import {houses,kilnBooks,writs} from './eclipse/kiln-rooms.js';
// Aozora's civic block: the Academy (classes that make you better at things for good), the Library (books, lore and
// a quiet hour of study), the Hospital (patched up, and tonics at cost) and the Police (a bounty board of named
// troublemakers, each one marked on your GPS). One panel, opened at the door.
import { COURSES, lessonsLeft, courseMarks, courseDone, grade, standing, attend } from './eclipse/college.js';
import { pressGuard } from './eclipse/reading.js';
import { sceneVoice } from './eclipse/voice.js';
export function initCivic(api) {
  const { P, $, esc, sfx, toast, banner, give, gainXP, addGp, save, cash, T, skill, setMark, spot, spawnBoss, alive, clockDay, heal, feat } = api;
  const C = () => (P.stats.civic ||= { perks: {}, books: [], study: -1, bounty: null, caught: 0 });
  const PLACES = {
    school: { name: 'Aozora Academy', sub: 'Night classes · all ages', ic: '🏫', col: '#7aa8ff', col2: '#3a4fa8' },
    library: { name: 'Hoshi Library', sub: 'Open late · quiet please', ic: '📚', col: '#a77bff', col2: '#4a2f8a' },
    hospital: { name: 'Aozora General', sub: 'Emergency · pharmacy', ic: '🏥', col: '#ff6a8a', col2: '#8a2f4a' },
    police: { name: 'Aozora Police HQ', sub: 'Koban 01 · bounty desk', ic: '🚓', col: '#3de8ff', col2: '#1f4a8a' },
  };
  // classes: each one is for good, and each one shows in play (see perk() in game.js)
  const CLASSES = {
    aim: { name: 'Marksmanship', ic: '🎯', cost: 140, lvl: 2, does: '+15% gun damage, tighter spread' },
    drive: { name: 'Driver’s ed', ic: '🚗', cost: 90, lvl: 1, does: '+12% car top speed, fewer crashes hurt' },
    run: { name: 'Athletics', ic: '👟', cost: 120, lvl: 3, does: '+6% run speed' },
    cook: { name: 'Home economics', ic: '🍳', cost: 70, lvl: 1, does: 'Food heals 30% more' },
    aid: { name: 'First aid', ic: '🩹', cost: 100, lvl: 2, does: 'Tonics heal 30% more' },
    blade: { name: 'Kendo club', ic: '⚔️', cost: 160, lvl: 4, does: '+10% melee damage' },
  };
  const BOOKS = [
    ['The Long Dive', 'A. Kurose', 'Nobody remembers the first hero. The Agency keeps a list, and the list starts on page two. What we know: the fountain in Sakura Park was dry for a hundred years, and then one spring it was not.'],
    ['Slimes of the Storm Drains', 'Dr. M. Ueda', 'Static slimes are not dangerous so much as rude. They feed on stray charge: phone chargers, traffic lights, the hum under the train line. Stamp, do not swat.'],
    ['A Pocket History of Aozora', 'City Archive', 'Aozora was a fishing town, then a rail town, then a city that forgot it was either. The old harbour wall still runs under Umi Ave; you can feel it in the dip by the crossing.'],
    ['Hollow Things', 'anonymous', 'They say the Hollow at the bottom of every floor is the same creature, walking down ahead of us. They say it is waiting. They do not say what for.'],
    ['Cooking for One (Hundred)', 'Nettle', 'Rule one: the broth is never finished. Rule two: if a customer says it is too salty, they are right, and you should give them a free egg.'],
    ['Dragons Over the Bay', 'K. Sato', 'The sky dragons came back the same year the Rift opened. They circle the city at dusk and touch nothing. The fishermen leave them the first catch anyway, out of manners.'],
  ];
  // the bounty board: named troublemakers, each a tough beast somewhere in town
  const WANTED = [
    { id: 'glass', name: 'Nightglass', kind: 'shade', hp: 5, pay: 90, txt: 'A shade that walks through shop windows. Last seen near the arcades.' },
    { id: 'tusk', name: 'Old Soot', kind: 'boar', hp: 6, pay: 120, txt: 'A boar the size of a scooter, eating the parks bare. Charges cars.' },
    { id: 'fang', name: 'Greyjaw', kind: 'wolf', hp: 5, pay: 110, txt: 'Howls under the overpass all night. Neighbours want sleep.' },
    { id: 'wick', name: 'Wickbiter', kind: 'ember', hp: 4, pay: 100, txt: 'A cinder that keeps setting bins alight. Bring water. Or a bat.' },
  ];
  let open = null, target = null, lec = null; /* lec: the lecture in progress {id, i, step, pick} */
  const F = () => P.stats.lostForest, enrolled = () => !!F()?.college;
  function collegeBody() { const f = F(), day = clockDay(), left = lessonsLeft(f, day), s = standing(f);
    if (lec) { const c = COURSES.find(x => x.id === lec.id), L = c.lessons[lec.i];
      if (lec.step < L.say.length) return `<div class="cl-talk"><small>${esc(c.name)} · lecture ${lec.i + 1} of 3</small><b>${esc(c.who)}</b><p>${esc(L.say[lec.step])}</p><button data-lnext>Continue</button></div>`;
      if (lec.pick == null) return `<div class="cl-talk"><small>${esc(c.name)} · question</small><b>${esc(c.who)}</b><p>${esc(L.q)}</p>${L.a.map((a, i) => `<button class="cl-opt" data-lans="${i}">${esc(a)}</button>`).join('')}</div>`;
      const right = lec.pick === L.ok; return `<div class="cl-talk ${right ? 'ok' : 'no'}"><small>${right ? 'Correct · 10 marks' : 'Attended · 6 marks'}</small><b>${esc(c.who)}</b><p>${right ? '' : 'Not quite. ' + esc(L.a[L.ok]) + '. '}${esc(L.why)}</p><button data-ldone>Close your book</button></div>`; }
    return `<p class="cl-term"><b>First term</b> · ${s.n} of ${s.of} lectures · ${s.m} marks<br><small>${s.n >= s.of ? 'Every lecture attended. Your marks stand for the term.' : left ? `${left} lecture${left > 1 ? 's' : ''} left today` : 'No more lectures today. Come back tomorrow.'}</small></p>` +
      COURSES.map(c => { const n = (f.term?.les[c.id] || []).length, done = courseDone(f, c.id), m = courseMarks(f, c.id);
        return `<div class="cv-row ${done ? 'done' : ''}"><i>${c.ic}</i><div><b>${esc(c.name)}</b><small>${esc(c.who)} · ${done ? grade(m) + ' · ' + m + '/30 · ' + c.does : 'Passing grants: ' + c.does}</small><span class="cl-pips">${[0, 1, 2].map(k => `<u class="${k < n ? 'on' : ''}"></u>`).join('')}</span></div>${done ? '<em>Passed</em>' : left ? `<button data-lec="${c.id}">${f.term.pages?.[c.id]?'Resume':'Attend'}</button>` : '<em class="lock">Tomorrow</em>'}</div>`; }).join(''); }

  const perk = k => !!C().perks[k];
  const kiln=()=>!!api.kiln?.();
  const teaches=k=>!F()?.campaign||k!=='drive'&&k!=='aim';
  const shelf=()=>api.garden?.()?gardenLeaves:api.prism?.()?indexLeaves:api.harbour?.()?charts:kiln()?kilnBooks:BOOKS;
  function view(kind) {
    const place=(api.garden?.()?gardenHouses:api.prism?.()?glassHouses:api.harbour?.()?harbourHouses:houses)[kind];
    const local=kiln()&&place?{name:place[0],sub:place[1],ic:'✧',col:'#dfae79',col2:'#6c3935'}:PLACES[kind];
    const notice=w=>esc(api.garden?.()?gardenWrits[w.id]:api.prism?.()?glassWrits[w.id]:api.harbour?.()?harbourWrits[w.id]:kiln()?writs[w.id]:w.txt);
    const col = kind === 'school' && enrolled(), L = col ? { name: 'Aetheris College of Magic', sub: 'Lecture notes · two per day', ic: '✧', col: '#b47cff', col2: '#5a2f8a' } : local, c = C(); let body = '';
    if (col) body = collegeBody();
    else if (kind === 'school') body = Object.entries(CLASSES).filter(([k])=>teaches(k)).map(([k, v]) => { const has = c.perks[k], lock = P.lvl < v.lvl;
      return `<div class="cv-row ${has ? 'done' : ''}"><i>${v.ic}</i><div><b>${v.name}</b><small>${v.does}</small></div>${has ? '<em>Passed</em>' : lock ? `<em class="lock">Lv ${v.lvl}</em>` : `<button data-class="${k}">${cash(v.cost)}</button>`}</div>`; }).join('');
    else if (kind === 'library') { const read = new Set(c.books), sd = c.study === clockDay();
      body = `<div class="cv-row"><i>🕯️</i><div><b>Quiet study</b><small>${sd ? 'Done for today. Come back tomorrow.' : `An hour with the reference shelves · +${20 + P.lvl * 4} XP`}</small></div>${sd ? '<em>Tomorrow</em>' : '<button data-study>Study</button>'}</div>` +
        shelf().map((b, i) => `<div class="cv-row ${read.has(i) ? 'done' : ''}"><i>${read.has(i) ? '📖' : '📕'}</i><div><b>${esc(b[0])}</b><small>${esc(b[1])}${read.has(i) ? ' · read' : ' · +25 XP'}</small></div><button data-book="${i}">${read.has(i) ? 'Again' : 'Read'}</button></div>`).join('') + `<div id="cvPage"></div>`; }
    else if (kind === 'hospital') { const cost = P.lvl < 5 ? 0 : 3 + P.lvl, hurt = P.hp < P.maxHp;
      body = `<div class="cv-row"><i>🩺</i><div><b>Treatment</b><small>${hurt ? `${Math.ceil(P.hp)} / ${P.maxHp} HP · patched up in a minute` : 'You are in one piece. Nice.'}</small></div>${hurt ? `<button data-heal>${cost ? cash(cost) : 'Free'}</button>` : '<em>Healthy</em>'}</div>
        <div class="cv-row"><i>💊</i><div><b>Pharmacy · tonic</b><small>At cost, no questions asked</small></div><button data-buy="tonic">${cash(10)}</button></div>
        <div class="cv-row"><i>🍱</i><div><b>${kiln()?'Hot supper</b><small>A bowl from the inn.':'Cafeteria bento</b><small>Hospital food. Better than its name.'}</small></div><button data-buy="cooked">${cash(6)}</button></div>`; }
    else { const b = c.bounty && WANTED.find(w => w.id === c.bounty);
      body = (b ? `<div class="cv-hot"><b>Active: ${esc(b.name)}</b><small>${notice(b)}</small><button data-track>${kiln()?"Mark the trail":"Track on GPS"}</button><button data-drop class="ghost">Give up</button></div>` : '') +
        WANTED.map(w => `<div class="cv-row wanted ${b && b.id === w.id ? 'done' : ''}"><i>🪧</i><div><b>WANTED · ${esc(w.name)}</b><small>${notice(w)}</small></div>${b ? `<em>${cash(w.pay)}</em>` : `<button data-bounty="${w.id}">${cash(w.pay)}</button>`}</div>`).join('') +
        `<p class="cv-foot">Bounties caught: <b>${c.caught || 0}</b> · Your record: <b>clean</b></p>`; }
    return `<div class="cv-card${col?' lecture-book':''}" style="--c:${L.col};--c2:${L.col2}"><div class="cv-head"><i>${L.ic}</i><div><b>${L.name}</b><small>${L.sub}</small></div><button data-cvx aria-label="Close">✕</button></div><div class="cv-body">${body}</div></div>`;
  }
  let lectureClip;
  // Remember the press even if WebKit delivers its click after the voice ends.
  // Closing the lecture explicitly still leaves the saved page available.
  pressGuard($('#civic'),()=>!lectureClip,e=>e.target===$('#civic')||e.target.closest('[data-cvx]'));
  function render() {
    lectureClip?.stop();
    lectureClip=null;
    const el = $('#civic');
    if (!open) { el.hidden = true; el.innerHTML = ''; document.body.classList.remove('civic-on'); return; }
    el.hidden = false; el.innerHTML = view(open); document.body.classList.add('civic-on');
    if(!lec)return;
    const page=el.querySelector('.cl-talk');
    if(!page)return;
    const clip=lectureClip=sceneVoice()?.play(page.querySelector('b').textContent,page.querySelector('p').textContent,null,page.querySelector('b'));
    clip?.cover?.(page.querySelector('p'));
    if(!clip)return;
    const controls=page.querySelectorAll('button');
    for(const button of controls)button.disabled=true;
    requestAnimationFrame(function listen(){
      if(clip!==lectureClip)return;
      if(!page.isConnected)return clip.stop();
      if(clip.held())return requestAnimationFrame(listen);
      lectureClip=null;
      for(const button of controls)button.disabled=false;
    });
  }
  let onReturn;
  function show(kind,back) { onReturn=back; open = kind; sfx('door'); render(); }
  function close(){
    if(!open)return;
    const back=onReturn;
    onReturn=null;lec=null;open=null;
    sfx('ui');render();
    back?.();
  }
  function click(e) {
    const t = e.target, c = C();
    if (t === $('#civic') || t.closest('[data-cvx]')) { close(); return; }
    if(lectureClip)return;
    const lc=t.closest('[data-lec]');
    if(lc){
      const f=F(),id=lc.dataset.lec;
      if(lec||!lessonsLeft(f,clockDay())||courseDone(f,id))return;
      const i=f.term.les[id]?.length||0,page=f.term.pages?.[id];
      lec={id,i,step:page?.i===i?page.step:0,pick:null};
      sfx('page');render();return;
    }
    if(t.closest('[data-lnext]')&&lec){
      const lesson=COURSES.find(c=>c.id===lec.id).lessons[lec.i];
      if(lec.step>=lesson.say.length)return;
      (F().term.pages??={})[lec.id]={i:lec.i,step:++lec.step};
      save();sfx('ui');render();return;
    }
    const la=t.closest('[data-lans]');
    if(la&&lec&&lec.pick==null){
      const f=F(),lesson=COURSES.find(x=>x.id===lec.id).lessons[lec.i];
      if(!lessonsLeft(f,clockDay())||(f.term.les[lec.id]?.length||0)!==lec.i||
        lec.step!==lesson.say.length||!lesson.a[la.dataset.lans])return;
      lec.pick=Number(la.dataset.lans);
      const right=lec.pick===lesson.ok;
      const fin = attend(f, lec.id, right, clockDay()); gainXP(right ? 30 : 18); skill && skill('mind', right ? 30 : 18); sfx(right ? 'quest' : 'book');
      if (fin) { if (fin.perk === 'ward' && !c.perks.ward) { P.maxHp += 10; P.hp = Math.min(P.maxHp, P.hp + 10); } c.perks[fin.perk] = 1; banner('COURSE PASSED', fin.name.toUpperCase(), grade(courseMarks(f, fin.id)) + ' · ' + fin.does, 'level', 3000); feat(); }
      save(); render(); return; }
    if (t.closest('[data-ldone]')) { lec = null; sfx('ui'); render(); return; }
    const cl = t.closest('[data-class]'); if (cl) { const k = cl.dataset.class, v = CLASSES[k]; if(!v||!teaches(k))return; if ((P.inv.coin || 0) < v.cost) { toast(`Tuition is ${cash(v.cost)}.`); sfx('deny'); return; } P.inv.coin -= v.cost; c.perks[k] = 1; sfx('level'); banner('CLASS PASSED', v.name.toUpperCase(), v.does, 'level', 2600); gainXP(30); skill && skill('mind', 30); feat(); save(); render(); return; }
    if (t.closest('[data-study]')) { if (c.study === clockDay()) return; c.study = clockDay(); const n = 20 + P.lvl * 4; gainXP(n); skill && skill('mind', 25); sfx('book'); toast(`You read until the lamps buzz. +${n} XP`); save(); render(); return; }
    const bk = t.closest('[data-book]'); if (bk) { const i = +bk.dataset.book, b = shelf()[i], first = !c.books.includes(i); if (first) { c.books.push(i); gainXP(25); skill && skill('mind', 15); if (c.books.length === BOOKS.length) { banner('WELL READ', 'THE WHOLE SHELF', kiln()?'Every book in the Ash Archive':'Every book in Hoshi Library', 'level', 2600); addGp(5); } feat(); save(); }
      sfx('page'); render(); const pg = $('#cvPage'); if (pg) { pg.innerHTML = `<div class="cv-page"><b>${esc(b[0])}</b><small>${esc(b[1])}</small><p>${esc(b[2])}</p></div>`; pg.scrollIntoView({ block: 'nearest' }); } return; }
    if (t.closest('[data-heal]')) { const cost = P.lvl < 5 ? 0 : 3 + P.lvl; if ((P.inv.coin || 0) < cost) { toast(`Treatment is ${cash(cost)}.`); sfx('deny'); return; } P.inv.coin -= cost; heal(); sfx('rest'); toast('Good as new. Try not to come back.'); render(); return; }
    const by = t.closest('[data-buy]'); if (by) { const k = by.dataset.buy, cost = k === 'tonic' ? 10 : 6; if ((P.inv.coin || 0) < cost) { toast(`That is ${cash(cost)}.`); sfx('deny'); return; } P.inv.coin -= cost; give(k, 1, P.x, P.y - 20, true); sfx('coin'); toast(k === 'tonic' ? 'One tonic.' : kiln()?'One hot supper.':'One bento.'); return; }
    const bo = t.closest('[data-bounty]'); if (bo) { const w = WANTED.find(x => x.id === bo.dataset.bounty); c.bounty = w.id; spawnTarget(w); sfx('quest'); toast(`Bounty taken: ${w.name}. Marked on your map.`, 3200); save(); close(); return; }
    if (t.closest('[data-track]')) { const w = WANTED.find(x => x.id === c.bounty); if (!target || !alive(target)) spawnTarget(w); else setMark({ x: target.x / T, y: target.y / T, label: w.name }); close(); return; }
    if (t.closest('[data-drop]')) { if(target?.kilnWrit)target.dead=true; c.bounty = null; target = null; setMark(null); toast('Bounty dropped.'); save(); render(); return; }
  }
  function spawnTarget(w) { const s = spot(24, 40); target = spawnBoss(w.kind, s.x * T, s.y * T, w.hp, w.name); if(kiln())target.kilnWrit=true; setMark({ x: s.x, y: s.y, label: w.name }); }
  function tick() {
    const c = C(); if (!c.bounty || !target) return; if (alive(target)) { if (Math.random() < 0.004) { const m = { x: target.x / T, y: target.y / T }; setMark({ ...m, label: (WANTED.find(x => x.id === c.bounty) || {}).name }); } return; }
    // A ward despawn or changing floors is not a kill. Keep the writ so
    // the player can pick up the trail again when they return.
    if(target.kilnWrit&&!(target.hp<=0)){target=null;return}
    const w = WANTED.find(x => x.id === c.bounty); c.bounty = null; target = null; c.caught = (c.caught || 0) + 1; setMark(null);
    give('coin', w.pay, P.x, P.y - 30); addGp(6); gainXP(40); banner('BOUNTY CAUGHT', w.name.toUpperCase(), `${cash(w.pay)} from ${api.garden?.()?"the Garden Watch":api.prism?.()?"the Night Watch":api.harbour?.()?"the Harbour Watch":kiln()?"the Cinder Watch":"Aozora Police"}`, 'level', 2800); sfx('rank'); feat(); save();
  }
  return { show, close, click, tick, perk, get open() { return open; }, PLACES };
}
