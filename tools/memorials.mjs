// East road remembrance: who has a marker, the interruptible gesture and its save.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STEP} from '../js/simulation.js';
import {checkpoint} from '../js/checkpoint.js';
import {createTouches,tributes,tributeTimes,tributeReady,tributeAt,hasTribute} from '../js/eclipse/touches.js';

const noop=()=>{},T=16;
const done={beat:40,v:6,done:true};
const forest=extra=>({campaign:true,edition:1,mode:'standard',step:3,age:12,...extra});

// Gates.
for(const key of ['parents','elias']){
  assert.ok(!tributeReady(null,key),'no story');
  assert.ok(!tributeReady(forest({campaign:false}),key),'not the campaign');
  assert.ok(!tributeReady(forest({child:{beat:14,v:6}}),key),'childhood still being played');
  assert.ok(tributeReady(forest(),key),'began at twelve, after the breach');
  assert.ok(tributeReady(forest({mode:'hardcore'}),key));
  assert.ok(tributeReady(forest({step:22,done:true,away:true,child:done}),key));
}
for(const step of [0,1,2]){
  assert.ok(!tributeReady(forest({step,child:done}),'elias'),'Elias is alive at step '+step);
  assert.ok(tributeReady(forest({step,child:done}),'parents'));
  assert.ok(!tributeReady(forest({step}),'parents'),'no cairns drawn yet');
}
assert.ok(!tributeReady(forest(),'lily'),'only the confirmed dead');
for(const [key,site] of Object.entries(tributes))
  assert.equal(tributeAt(forest(),site.stand.x,site.stand.z),key,'the right marker answers');
assert.equal(tributeAt(forest(),445,293),null);

// Gesture.
const P={};
let saves,time=0,shut=false;
const load=lostForest=>{Object.assign(P,{stats:{lostForest},inv:{wood:3},x:0,y:0});saves=0};
const touches=createTouches({P,T,sfx:noop,save:()=>saves++,dust:noop,now:()=>time,blocked:()=>shut,occupied:()=>false});
const run=(seconds,ix=0)=>{for(let t=0;t<seconds;t+=STEP){time+=1000*STEP;touches.tick(STEP,ix,0,false)}};
const begin=key=>{time+=1000;const {stand}=tributes[key];P.x=(stand.x+.3)*T;P.y=stand.z*T;return touches.tribute(key)};

load(forest({step:0,child:done}));
assert.equal(begin('elias'),false,'no tribute for the living');
load(forest());
shut=true;assert.equal(begin('parents'),false,'blocked mark');shut=false;

for(const stop of [()=>touches.interrupt(),()=>touches.busyHands(),()=>run(1,1),()=>touches.stand()]){
  assert.ok(begin('parents'));run(.3);stop();run(1);
  assert.equal(touches.act,null);
  assert.ok(!P.stats.lostForest.tributes&&!saves,'left early: nothing kept, free to try again');
}
assert.ok(begin('parents'));
P.stats.lostForest=forest();run(.1);
assert.equal(touches.act,null,'another save took over');

assert.ok(begin('parents'));
assert.equal(begin('parents'),false,'rapid second tap');
run(tributeTimes.place);
assert.equal(touches.prompt().k,'Stand');
assert.ok(!saves,'hand has not reached the ground');
run(.5);
assert.equal(P.stats.lostForest.tributes.parents,1);assert.equal(saves,1);
assert.ok(Math.hypot(P.x/T-tributes.parents.stand.x,P.y/T-tributes.parents.stand.z)<.01);
touches.interrupt();
assert.ok(hasTribute(P.stats.lostForest,'parents'),'struck after placing: kept');

assert.ok(begin('elias'));run(8);
assert.equal(touches.act,null,'rises on its own');
assert.deepEqual(P.stats.lostForest.tributes,{parents:1,elias:1});assert.equal(saves,2);
const inv={...P.inv},stats=Object.keys(P.stats);
for(let i=0;i<3;i++){assert.ok(begin('elias'));run(8)}
assert.equal(saves,2,'kneeling again writes nothing');
assert.deepEqual([P.inv,Object.keys(P.stats)],[inv,stats],'no reward to farm');
assert.equal(P.stats.lostForest.step,3,'no quest moved');

// Save return, and saves from before the feature.
const back=JSON.parse(JSON.stringify(checkpoint(P,{t:0,day:1},1,{},[touches.safe])));
assert.deepEqual(back.stats.lostForest.tributes,{parents:1,elias:1});
load(JSON.parse(JSON.stringify(forest({child:done}))));
assert.ok(!hasTribute(P.stats.lostForest,'parents'));
for(const bad of [null,'x',7]){
  load(forest({tributes:bad}));
  assert.ok(begin('elias'));run(8);
  assert.deepEqual(P.stats.lostForest.tributes,{elias:1});
}
// The action zeroes the eased velocity each step, so the game must pass the stick.
assert.match(readFileSync(new URL('../js/game.js',import.meta.url),'utf8'),/touches\?\.tick\(dt,pushX,pushY,/);
console.log('East road remembrance passed');

{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const burial=CHILD.findIndex(b=>b.graves);
  assert.ok(burial>0);
  const returning=forest({age:7,step:0,child:{v:6,beat:burial}});
  assert.equal(tributeReady(returning,'parents',burial),false);
  ++returning.child.beat;
  assert.equal(tributeReady(returning,'parents',burial),true);
  assert.equal(tributeReady(returning,'elias',burial),false);
  const {x,z}=tributes.parents.stand;
  returning.away=true;
  assert.equal(tributeAt(returning,x,z,burial),'parents');
}
