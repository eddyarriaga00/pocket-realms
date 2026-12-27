import assert from 'node:assert/strict';
import {winterReply,winterLine,winterMemories,brothTip} from '../js/eclipse/winter-memories.js';
import {passage,memories} from '../js/eclipse/passage.js';
const save=index=>({campaign:true,edition:1,age:12,step:9,seen:{safeRoad:true},dawn:{},winter:{index}});
const scenes=[['boundary','Leo',3],['shelter','Daniel',8],['fever','Lily',2],['safeRoad','The fork',10],['rescueHome','You',10],['remedy','Elena',2]];
for(const [id,speaker,need] of scenes){
  for(const f of [save(need-1),{...save(10),winter:undefined},{...save(10),edition:undefined},{...save(10),mode:'hardcore'},save(11)])
    assert.equal(winterLine(f,id,speaker,'x'),'x',id+' unearned');
  assert.notEqual(winterLine(save(need),id,speaker,'x'),'x',id);
  assert.equal(winterLine(save(10),id,'someone else','x'),'x');
}
for(const [gift,match] of [['share',/Crumbs stay/],['both',/Two honey rolls/],[undefined,/^desk$/]]){
  const meal={...save(8),line:1,winter:{index:8,gift,bread:0}};
  assert.match(winterLine(meal,'supper','Amelia','desk'),match);
  meal.line=2;
  assert.equal(winterLine(meal,'supper','Amelia','basket'),'basket');
}
// Old string cursors count; unfinished, skipped and old slots earn nothing.
assert.equal(winterMemories(save('10')).length,4);
assert.equal(winterMemories(save(0)).length,0);
assert.equal(winterMemories({campaign:true,edition:1}).length,0);
assert.equal(brothTip(save(1)),'');assert(brothTip(save(2)));
// Real scene titles still match, for either earlier choice.
for(const rest of ['song','shoulder'])assert.equal(passage({...save(10),step:8,seen:{rest}}).title,'The safe road');
assert.equal(passage(save(10)).title,'Inside the boundary');
for(const guyRope of [true,false])assert.equal(passage({...save(10),seen:{safeRoad:true,boundary:'teach',guyRope},dawn:{trust:{Daniel:1}}}).title,'A dry roof');
const f=save(3),before=JSON.stringify(f);
assert.match(memories(f),/welcome bell/);assert.doesNotMatch(memories(f),/little coat|lamp oil/);
assert.equal(JSON.stringify(f),before);
for(const [index,lamp,match] of [[3,'far',/Nobody ever/],[10,'why',/monsters/]]){
  assert.match(winterReply({...save(index),child:{said:{lamp}}})[1],match);
  assert.doesNotMatch(winterReply(save(index))[1],match);
}
assert.equal(winterReply(save(8)),undefined);
console.log('winter memories ok');
