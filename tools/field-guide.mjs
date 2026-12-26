import {fieldSignal,timeLeft} from '../js/eclipse/signals.js';
import assert from 'node:assert/strict';
import {fieldTip,saveAdvice} from '../js/eclipse/field-guide.js';
const child={age:12,child:{beat:1,i:2}};
const tip=(args,f=child)=>fieldTip(f,args)[1];
assert.match(tip({bugs:true}),/Listen/);
const away={...child,away:true,storyPlace:{label:'the meadow'}};
assert.match(tip({bugs:true,floor:2},away),/first floor.*meadow/);
assert.match(tip({near:true,riding:true},away),/dismount.*Resume story/);
assert.match(tip({hunter:true}),/Soothe.*Hush/);
for(const repel of [1,2]){
  const run={hunter:true,repel};
  assert.match(tip(run),/Strike echo/);
  assert.doesNotMatch(tip(run),/baby/);
  if(repel===2)assert.match(tip({...run,testing:true,counters:1}),/Hold still/);
  assert.match(tip({...run,counters:repel}),repel===1?/lamp/:/red post/);
}
assert.match(tip({},{age:17}),/Story/);
assert.match(tip({},{age:18,college:{}}),/assignment/);
assert.match(saveAdvice(true),/permanent/);
assert.doesNotMatch(saveAdvice(true),/restore/i);
assert.match(saveAdvice(false),/Backup & restore/);
console.log('Field guide chapter, return, Hunter and save advice passed');

{
  const bug={bugs:true},carry={hunter:true},hands={...carry,repel:2};
  const ch={hunter:{},alert:.7,decoy:{},cryT:1,warned:true};
  assert.equal(fieldSignal(bug,ch,'Listen').icon,'stillHand');
  assert.equal(fieldSignal(bug,ch,'Catch').icon,'fieldJar');
  assert.equal(fieldSignal(bug,{...ch,catch:1},'Catch'),null);
  assert.equal(timeLeft(fieldSignal(carry,ch),ch),12);
  ch.cry=1;ch.bellT=1.65;
  assert.equal(timeLeft(fieldSignal(carry,ch),ch),24);
  ch.heardCry=true;
  assert.equal(timeLeft(fieldSignal(carry,ch),ch),0);
  for(const state of ['glance','hush','caught'])assert.equal(fieldSignal(carry,{...ch,[state]:1}),null);
  const gate={hunter:{},counters:1,wind:0,testing:true};
  assert.equal(fieldSignal(hands,gate).icon,'stillHand');
  gate.testing=false;gate.wind=.625;
  assert.equal(timeLeft(fieldSignal(hands,gate),gate),12);
  gate.wind=0;
  assert.equal(fieldSignal(hands,gate),null);
  gate.counters++;
  assert.match(fieldSignal(hands,gate).text,/red post/);
  assert.equal(fieldSignal(hands,{...gate,hunter:null}),null);
}
