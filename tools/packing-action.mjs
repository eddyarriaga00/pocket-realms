// Pure checks for the bench timeline: node tools/packing-action.mjs
import assert from 'node:assert/strict';
import {packingAction,PACK_END,SPOT} from '../js/r3d/packing-action.js';

const start=packingAction(0),end=packingAction(PACK_END);
assert.equal(start.book,0);assert.equal(start.part,0);assert.equal(start.cleave,false);
assert.deepEqual([end.book,end.part,end.settle,end.grip,end.lean],[1,1,1,0,0]);
const near=(a,b)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-9,a+' is not '+b));
near(end.last,[0,.16,0]);       // where the lesson cuts
near(end.first,SPOT);
near(end.left,[.74,.205,-.43]); // the lesson's board grip
assert.deepEqual(packingAction(PACK_END+9),end);

// No jumps in the palm or either pear, and pears only move while gripped.
let before=start;
for(let i=1;i<=PACK_END*240;i++){
  const now=packingAction(i/240);
  for(const key of ['left','first','last']){
    const moved=Math.hypot(...now[key].map((v,j)=>v-before[key][j]));
    assert.ok(moved<.03,key+' jumps at '+i/240);
    if(key!=='left'&&moved>1e-9)assert.equal(now.grip,1,key+' moves alone at '+i/240);
  }
  before=now;
}
assert.ok(packingAction(1.3).part===0,'first pear is down before it splits');

assert.equal(packingAction(1.81).cleave,false);
assert.equal(packingAction(1.83).cleave,true);
assert.deepEqual(packingAction(1.85).left,packingAction(2.35).left);
assert.equal(packingAction(0).lean,0);
console.log('Packing action passed');
