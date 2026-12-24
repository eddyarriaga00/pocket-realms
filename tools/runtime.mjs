import assert from 'node:assert/strict';
import {mock} from 'node:test';
import {fixedSteps, STEP, arriveAtGate} from '../js/simulation.js';
import {mirrors, recovery} from '../js/vault.js';

let count = 0;
const sim = fixedSteps(dt => { assert.equal(dt, STEP); count++; });
for (const hz of [12, 20, 30, 45, 60, 90, 120]) {
  sim.reset();
  count = 0;
  for (let i = 0; i < hz; i++) sim.advance(1 / hz);
  assert.equal(count, 60);
}
count = 0;
sim.advance(5.75 * STEP);
sim.advance(.25 * STEP);
assert.equal(count, 6);
sim.advance(.25);
sim.advance(0);
assert.equal(count, 11);
sim.advance(.8 * STEP);
sim.reset();
sim.advance(.5 * STEP);
assert.equal(count, 11);
const player = {pk:{rock:true}, jT:.35, dashT:.4, hp:72, atkCd:.2};
arriveAtGate(player, {objects:[],spawn:{x:40,y:80}});
assert.deepEqual([player.x, player.y, player.pk, player.jT, player.dashT, player.hp, player.atkCd],
  [40,96,null,0,0,72,.2]);

const save = JSON.stringify({v:3,x:0,y:8,inv:{}});
const memorial = JSON.stringify({v:3, memorial:{id:'run',name:'A'}});
assert.equal(recovery('{',save),'restore');
assert.equal(recovery(null,memorial),'restore');
assert.equal(recovery(null,'{'),undefined);
assert.equal(recovery(null,save,true),undefined);
assert.equal(recovery(null,'[]',true),'restore');
assert.equal(recovery(memorial,save),'mirror');
assert.equal(recovery('{"v":4}',save),undefined);
assert.equal(recovery(save,save),undefined);

mock.timers.enable({apis:['setTimeout','Date']});
try {
  const writes = [];
  const {mirror,cancel} = mirrors((k,v)=>writes.push([k,v]),()=>Date.now()+1);
  mirror('a');
  mirror('b');
  mock.timers.tick(5000);
  mirror('a');
  mirror('b');
  cancel('b');
  mock.timers.tick(10000);
  assert.deepEqual(writes,[['a',1],['b',1],['a',15001]]);
  mirror('a');
  mirror('a',true);
  mock.timers.tick(30000);
  assert.equal(writes.length,4);
} finally { mock.timers.reset(); }
console.log('Frame pacing, gate entry, independent save mirrors, deletion and recovery passed');

const {initRescue} = await import('../js/rescue.js');
const roof = {rect:[10,0,2,2]};
const noop = () => {};
let pin;
const rescue = initRescue({
  P:player, T:1, buildings:()=>[roof], heightOf:()=>6, mark:m=>pin=m, currentMark:()=>pin,
  float:noop, toast:noop, sfx:noop, burst:noop
});
Object.assign(player,{x:0,y:0});
assert.ok(rescue.start());
assert.equal(rescue.use({rescue:1,k:'Return cat'}),false);
Object.assign(player,{x:11,y:1,pk:{mode:'roof',b:roof}});
const pickup = rescue.action();
assert.ok(rescue.use(pickup));
assert.equal(rescue.use(pickup),false);
pin = {label:'My next stop'};
rescue.end();
assert.equal(pin.label,'My next stop');
assert.equal(rescue.on,false);
console.log('Rescue proximity, duplicate actions and replacement waypoint passed');

const {slotWriter,protectedSlot,parseSlot}=await import('../js/save-guard.js');
const snapshot={v:3,wv:3,inv:{wood:2},x:120,y:200,stats:{lostForest:{campaign:true,step:6}}};
const ok=JSON.stringify(snapshot);
let value=ok,full=false;
const storage={getItem:()=>value,setItem:(key,s)=>{if(full)throw Error('Quota');value=s}};
const writer=slotWriter(storage,'slot',ok);
for(const invalid of [{x:NaN},{x:-5},{inv:[]},{stats:{lostForest:{campaign:true,step:99}}},{stats:{time:Infinity}}]){
  assert.throws(()=>writer({...snapshot,...invalid}));
  assert.equal(value,ok);
}
full=true;
assert.throws(()=>writer({...snapshot,x:130}),/Quota/);
assert.equal(value,ok);
full=false;
writer({...snapshot,x:130});
assert.equal(JSON.parse(value).x,130);
value=null;
assert.throws(()=>writer(snapshot),/another tab/);
assert.equal(value,null);
assert.ok(protectedSlot('{"v":4}'));
assert.equal(recovery('{"v":3,"x":null}',ok),'restore');
assert.throws(()=>parseSlot('{"stats":{"__proto__":{}}}'));
assert.throws(()=>parseSlot('{"name":"\\u003cscript>"}',true));
console.log('Invalid frames, storage quota, stale tabs, backup imports and future slots passed');

const {keepLive,recordPosition}=await import('../js/simulation.js');
for(const dt of [0,1/60,.25]){
  const effects=[0,-1,1,1/60,NaN,.25,2,3,0].map(life=>({life}));
  const expected=effects.filter(o=>o.life-dt>0);
  const times=expected.map(o=>o.life-dt);
  keepLive(effects,dt);
  assert.deepEqual(effects.map(o=>o.life),times);
  effects.forEach((o,i)=>assert.equal(o,expected[i]));
}
const actor={trail:[]};
for(let i=0;i<120;i++){
  actor.x=i;actor.y=-i;
  recordPosition(actor);
  assert.deepEqual(actor.trail,Array.from({length:Math.min(i+1,10)},(_,j)=>({x:i-j,y:-(i-j)})));
}
assert.equal(new Set(actor.trail).size,10);
