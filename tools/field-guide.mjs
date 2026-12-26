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
