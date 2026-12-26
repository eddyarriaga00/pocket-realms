import assert from 'node:assert/strict';
import {initRelics,restoreRelics} from '../js/relics.js';
import {
  fieldChain,
  wildFoe,
  witnessLoss,
  retreat,
} from '../js/eclipse/field-combat.js';
const links = fieldChain();
function strike(t, hit = true, id = 'blade') {
  const link = links.start(t, id);
  links.finish(t, 0.3, link, hit);
  return link?.name || '-';
}
assert.deepEqual(
  [0, 0.3, 0.6, 1, 1.3, 1.6].map((t) => strike(t)),
  ['-', '-', '-', 'Reaping Arc', 'Bell Breaker', '-'],
);
links.dash(2);
assert.equal(strike(2.3), 'Briar Cross');
strike(3);
strike(3.4);
strike(3.8, false);
assert.equal(strike(4.2), '-');
strike(4.5);
strike(4.8);
assert.equal(strike(5.1, true, 'fist'), '-');
links.dash(5.2);
assert.equal(strike(6.2, true, 'fist'), '-');
const foe = () => ({ kind: 'wolf', state: 'lunge', x: 20, y: 0 });
const fallen = foe(),
  wolf = foe();
for (const key of [
  'elite',
  'rare',
  'wb',
  'hunter',
  'forestShade',
  'trial',
  'great',
  'raid',
  'fromBoss',
  'warden',
])
  assert.ok(!wildFoe({ ...foe(), [key]: true }));
for (const kind of ['hare', 'thug', 'drone']) assert.ok(!wildFoe({ kind }));
assert.deepEqual(
  [1, 5, 10, 12].map((t) => witnessLoss(wolf, fallen, t, 140)),
  [false, false, false, true],
);
assert.equal(wolf.state, 'stalk');
assert.ok(!witnessLoss(wolf, fallen, 13, 140));
const far = { ...foe(), x: 200 };
for (let t = 1; t <= 3; t++) assert.ok(!witnessLoss(far, fallen, t, 140));
for (const hz of [20, 30, 60, 120]) {
  const e = { ...wolf };
  const move = (a, x, y) => {
    a.x += x;
    a.y += y;
    return true;
  };
  for (let i = 0; i < hz * 3; i++) {
    if (e.fear > 0) retreat(e, { x: 0, y: 0 }, 1 / hz, move);
    if (i < hz * 0.25) assert.equal(e.x, 20);
  }
  assert.equal(e.fear, 0);
  assert.ok(e.x > 150 && e.x < 164);
}
console.log(
  'Field links, dash, broken chains, local fear, resistance and recovery passed',
);

const gloves = fieldChain();
const hand=t=>{
  const m=gloves.start(t,'fist');
  gloves.finish(t,.25,m,true);
  return m?.name;
};
assert.deepEqual([0,.25,.5,.8,1.1,1.4,1.8].map(hand),[undefined,undefined,undefined,'Liver Hook','Rising Fist','Falling Hammer',undefined]);
gloves.reset();
[0,.25,.5,.8,1.1].forEach(hand);
assert.equal(hand(1.99),undefined,'expired hammer');
gloves.reset();
hand(2);gloves.dash(2.1);assert.equal(hand(2.3),'Slip Cross');
import {intercept} from '../js/eclipse/field-combat.js';
const rush={kind:'wolf',state:'lunge',st:.18,x:17,y:0,la:Math.PI};
const guard={x:0,y:0,angle:0};
assert.equal(intercept(rush,guard,'blade').name,'Turn the Edge');
assert.equal(intercept({...rush,kind:'boar',state:'charge'},guard,'fist').name,'Shoulder Check');
for(const change of [{hunter:true},{la:0},{x:25},{state:'recover'},{shield:true},{st:0},{x:-10,la:0}])
  assert.equal(intercept({...rush,...change},guard,'blade'),null);
gloves.reset();hand(3);
assert.equal(gloves.dash(3.1,'fist'),false);
gloves.reset();hand(4);hand(4.3);
assert.equal(gloves.dash(4.4,'blade'),false);
assert.equal(gloves.dash(4.4,'fist'),true);
assert.equal(gloves.dash(4.65,'fist'),false);
assert.equal(gloves.dash(6,'fist'),false);
gloves.reset();
assert.equal(gloves.start(7,'fist',true).name,'Rolling Counter');
assert.equal(gloves.start(8,'blade',true),null);
assert.equal(gloves.start(9,'fist'),null);

// A reload or slot change during the boss banner must not move or lose loot.
{
  const P={stats:{}},writes=[],alerts=[];
  const relics=initRelics({P,save:()=>writes.push(structuredClone(P.stats)),toast:s=>alerts.push(s),
    sfx:()=>assert.fail('Sound played in another save')});
  const r=relics.drop(3,'Boss reward',5);
  assert.ok(r.star>=4);
  assert.deepEqual(writes[0].relics.bag,[r]);
  const original=P.stats;
  P.stats={};
  await new Promise(resolve=>setTimeout(resolve,15));
  assert.deepEqual(P.stats,{});
  assert.equal(writes.length,1);
  P.stats=original;
  const bag=relics.bag;
  while(bag.length<300)bag.push({id:bag.length+1});
  const shine=relics.shine;
  assert.equal(relics.drop(3,'Boss reward',5),null);
  assert.equal(writes.length,2);
  assert.equal(writes[1].relics.bag.length,300);
  assert.ok(writes[1].relics.shine>shine);
  assert.equal(alerts.length,1);
}

// Partial relics used to stop the movement tick or throw on the first attack.
{
  const cuff={id:'12',slot:'cuff',set:'tide',main:'atk',star:'4',lv:'2',lock:true};
  const P={maxHp:108,hp:55,stats:{relics:{seeded:true,nid:'5',shine:'13',eq:{cuff:'12',pin:99},
    bag:{0:null,1:cuff,2:{...cuff,id:12},3:{...cuff,id:14,main:'unknown'}}}}};
  restoreRelics(P);
  const before=structuredClone(P.stats);
  restoreRelics(P);
  assert.deepEqual(P.stats,before);
  const {bag,eq,nid,shine}=P.stats.relics;
  assert.deepEqual([bag.map(r=>r.id),eq,nid,shine],[[12,13],{cuff:12},14,13]);
  assert.ok(bag[0].lock);
  const r=initRelics({P});
  r.sync();
  assert.equal(P.maxHp,108);
  assert.ok(Math.abs(r.atk()-.56)<.00001);
  assert.equal(r.spd(),0);
  const next={slot:'pin',set:'star',star:5,lv:0,id:5,main:'hp',subs:[null,['spd','2.25'],['bad',{}]]};
  P.stats.relics={bag:[next],eq:{pin:5},applied:'10'};
  restoreRelics(P);
  r.sync();
  assert.equal(P.maxHp,108);
  assert.equal(r.spd(),2.25);
}

import {forms,punchForm} from '../js/eclipse/boxing.js';
for(const walking of [false,true]){
  const beats=Array.from({length:6},(_,i)=>punchForm(i,walking));
  assert.equal(new Set(beats).size,6);
  assert.equal(punchForm(6,walking),beats[0]);
  assert.deepEqual(beats.map(name=>forms[name][0]),['L','R','L','R','L','R']);
}

// A relic's edition is presentation only, including equipped city relics.
{
  const P={look:{avatar:1},stats:{lostForest:{campaign:true},relics:{
    seeded:true,bag:[{slot:'phones',set:'neon',id:2,star:4,main:'cr',lv:4,subs:[]}],
    eq:{phones:2},shine:14,applied:0,nid:3
  }}};
  let deferred;
  const items=initRelics({P,sfx:()=>{},save:()=>{},deferNotice:f=>{deferred=f;return true}});
  const original=structuredClone(P.stats.relics);
  const inspect=()=>{
    items.appClick({target:{closest:()=>({dataset:{rslot:'phones'}})}});
    return items.view();
  };
  assert.match(inspect(),/Ember Circlet/);
  assert.doesNotMatch(inspect(),/Headphones|Neon Requiem/);
  delete P.stats.lostForest;
  assert.match(inspect(),/Bassline Headphones/);
  assert.deepEqual(P.stats.relics,original);
  items.drop(1,'West gate');
  assert.equal(items.bag.length,2);
  P.stats={};
  deferred();
  assert.deepEqual(P.stats,{});
}
