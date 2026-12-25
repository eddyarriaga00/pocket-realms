import assert from 'node:assert/strict';
import {petOrder,petCare,observeStag,shyAnimal,companion,greetAnimal,supperMemory,familiarGreeting} from '../js/eclipse/trail-life.js';
import {checkpoint} from '../js/checkpoint.js';
import {populate,tickHouse} from '../js/eclipse/household.js';
for(const fps of [20,60,120]){
 for(const [kind,low,signal] of [['dog',false,'tap'],['dog',true,'hand'],['cat',false,'blink'],['cat',true,'palm']]){
  let bonds={};
  const e={pose:{},route:['',kind],clear:()=>true};
  function wait(x,day,seconds){
    for(let i=0;i<seconds*fps;i++){
      Object.assign(e.pose,{x:0,z:0});
      companion(e,kind,x,0,true,1/fps,bonds,day);
    }
  }
  wait(1,1,2);
  assert.equal(greetAnimal(e,bonds[kind],low,7),undefined);
  wait(1,1,2);
  assert.equal(bonds[kind].level,1);
  assert.ok(greetAnimal(e,bonds[kind],low,7));
  assert.equal(greetAnimal(e,bonds[kind],low,7),undefined);
  wait(1,1,4);
  assert.equal(bonds[kind].level,1);
  wait(12,1,1);wait(1,2,4);
  assert.equal(bonds[kind].level,2);
  assert.ok(greetAnimal(e,bonds[kind],!low,8));
  const slot=JSON.parse(JSON.stringify(checkpoint({stats:{trailBonds:bonds}},{day:2},1,{},[])));
  assert.deepEqual(slot.stats.trailBonds[kind],{signal,metAt:7,returns:1,level:2,day:2});
  assert.ok(supperMemory({},bonds));
  assert.ok(familiarGreeting(kind==='dog'?'Reed cutter':'Net mender',slot.stats,0));
  bonds={};wait(1,3,1);
  assert.equal(e.greeted,false);
  assert.equal(bonds[kind],undefined);
  wait(0,3,2);
  assert.ok(Math.hypot(e.ox,e.oz)>.7);
 }
}
assert.equal(supperMemory({},undefined),'');
assert.equal(familiarGreeting('Net mender',{},0),undefined);
const f={step:0,child:{done:true,waved:true}};
function kitchen(){
 const L={chapter:'keeperHome'};
 populate(L,f);
 for(let i=0;i<195;i++)tickHouse(L,1/60,2,8);
 return L.house.text||'';
}
assert.match(kitchen(),/grass/);
assert.doesNotMatch(kitchen(),/grass/);
f.step=1;f.edition=1;f.seen={measure:true};f.household={};
assert.doesNotMatch(kitchen(),/grass/);
console.log('Four signals, visits, trust, slots, spacing, Elias and alarm priority passed');
const stag={route:['','deer'],pose:{x:0,z:0},ox:0,oz:0,alarm:0},stats={};
for(let i=0;i<3;i++)assert.equal(observeStag(stag,stats,4,true,1),false);
observeStag(stag,stats,4,false,.1);
for(let i=0;i<4;i++)assert.equal(observeStag(stag,stats,4,true,1),i===3);
assert.equal(observeStag(stag,stats,4,true,1),false);
assert.ok(stats.trailBonds.deer.known);
assert.equal(shyAnimal(stag,2.6,0,.016,()=>true,true),false);
assert.equal(shyAnimal(stag,2.6,0,.016,()=>true,false),true);
assert.equal(observeStag(stag,{},4,true,.016),false);
console.log('Stag familiarity, interruption, slot isolation and flight passed');

for(const fps of [20,60,120]){
  const bonds={dog:{level:1,signal:'tap'},cat:{level:1,signal:'blink'}};
  const inv={cfish:1,cooked:2};
  assert.equal(petOrder(bonds,'dog','follow'),false);
  assert.ok(petOrder(bonds,'dog','adopt'));
  const pet=bonds.dog;
  assert.equal(petCare(pet,'trick',inv,1),false);
  for(let day=1;day<=3;day++){
    for(const action of ['pet','play','brush','feed'])assert.ok(petCare(pet,action,inv,day));
    assert.equal(petCare(pet,'feed',inv,day),false);
    assert.ok(petCare(pet,'brush',inv,day));
    assert.equal(pet.affection,day*4);
    assert.ok(petCare(pet,'trick',inv,day));
    assert.equal(petCare(pet,'find',inv,day),day>=2);
    assert.equal(petCare(pet,'find',inv,day),false);
  }
  assert.deepEqual(inv,{cfish:0,cooked:0});
  assert.equal(petCare(pet,'feed',inv,4),false);
  const e={pose:{},route:['','dog'],clear:(x,z)=>z>=0};
  function step(x){
    Object.assign(e.pose,{x:0,z:0});
    companion(e,'dog',x,1,false,1/fps,bonds,4);
  }
  for(let i=0;i<fps*10;i++)step(4*i/fps);
  assert.ok(e.pose.x>37&&e.pose.x<40);
  assert.ok(petOrder(bonds,'dog','stay',e.pose));
  const pos=e.pose.x;
  step(89);assert.equal(e.pose.x,pos);
  assert.ok(petOrder(bonds,'dog','follow'));
  step(89);assert.ok(e.pose.x>87);
  assert.ok(petOrder(bonds,'cat','adopt'));
  assert.equal(pet.order,'home');
  assert.ok(petOrder(bonds,'dog','follow'));
  assert.equal(bonds.cat.order,'home');
  companion(e,'dog',20,0,true,.02,{},5);
  assert.equal(e.atX,null);
}
console.log('Companion care, orders, slot isolation, daily limits and travel passed');
