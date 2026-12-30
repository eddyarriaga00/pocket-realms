import assert from 'node:assert/strict';
import { advanceRoute, driveInput, nextTurn } from '../js/navigation.js';
import { initTexts } from '../js/texts.js';
import { initBonds } from '../js/bonds.js';
const road = [[0,0],[1,0],[2,0],[3,0],[4,0],[4.7,.3],[5,1],[5,2],[5,3],[5,4]];
assert.equal(nextTurn(road,0,0).dir,'right');
assert.equal(nextTurn(road.map(([x,y])=>[x,-y]),0,0).dir,'left');
assert.equal(nextTurn(road.slice(0,5),0,0),null);
assert(advanceRoute(road,3.2,0,1));
assert.deepEqual(road[0],[3,0]);
assert(!advanceRoute(road,10,10,1));
const car = {v:80,max:260,steer:0};
const drive = (x,y,pads) => driveInput(car,x,y,pads,1/60,1);
assert.equal(drive(1,1,{gas:true}),1);
assert(car.steer>0);
assert.equal(drive(0,-1,{gas:true,brake:true}),-1);
car.v=0;
assert.equal(drive(0,0,{brake:true}),0);
for(let i=0;i<20;i++) drive(0,0,{brake:true});
assert.equal(drive(0,0,{brake:true}),-1);
assert.equal(drive(0,0,{boost:true}),1);
assert(car.steer<0.002);
const noop=()=>{}, n={id:'ilsa',name:'Ilsa',x:8,y:8}, P={x:0,y:0,stats:{bonds:{ilsa:{name:'Ilsa',p:35,num:1,d:0,n:0}}}};
let mark, day=1, hour=9, xp=0, energy=0, fun=0;
const api={P,T:16,sfx:noop,toast:noop,save:noop,skill:noop,badge:noop,refresh:noop,
  busy:()=>false,chatter:()=>true,abs:()=>hour,hour:()=>hour,day:()=>day,floor:()=>1,npcs:()=>[n],
  places:()=>[{name:'Sakura Park',m:25,x:26,y:48}],mark:m=>mark=m,unmark:()=>mark=null,
  lvl:()=>3,mood:()=>2,life:()=>({nrg:v=>energy+=v,fun:v=>fun+=v}),food:()=>true,float:noop,gainXP:v=>xp+=v};
const tx=initTexts(api);
tx.first(n); tx.act('open:ilsa');
assert.match(tx.view(),/Check in/);
tx.act('topic:day'); assert.match(tx.view(),/gate reports/);
tx.act('topic:secret');assert.equal(P.stats.bonds.ilsa.p,37);
tx.act('topic:plans');assert.match(tx.view(),/Sakura Park/);
tx.act('yes');assert.equal(mark.x,26);assert.equal(tx.meet.id,'ilsa');
hour+=4;tx.tick(1);assert.equal(tx.meet,null);assert.equal(mark,null);
for(let i=0;i<30;i++)tx.act('topic:song');
assert.equal(P.stats.texts.th.ilsa.length,48);
let click;
const actions = {};
const sheet={querySelector:()=>actions,classList:{add:noop,remove:noop,contains:()=>true},addEventListener:(_,fn)=>click=fn};
globalThis.document={createElement:()=>sheet,body:{appendChild:noop}};
const bond=initBonds(api);bond.open(n);
for(const b of ['tip','story','music','train','dream','watch']) {
  click({target:{closest:()=>({dataset:{b}})}});
  assert(!sheet.innerHTML.includes('undefined'));
  const count=P.stats.bonds.ilsa.n;
  click({target:{closest:()=>({dataset:{b}})}});
  assert.equal(P.stats.bonds.ilsa.n,count);
  assert.equal(actions.inert,true);
  document.hidden=true;bond.tick(90);assert.equal(actions.inert,true);
  document.hidden=false;bond.tick(90);assert.equal(actions.inert,false);
}
assert.equal(xp,22);assert.equal(energy,-8);assert.equal(fun,32);
assert.equal(P.stats.bonds.ilsa.n,6);
console.log('Direction, route progress, steering, pedals, reverse delay, messages, invites, expiry, history and six bond actions passed.');
