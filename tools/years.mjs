import assert from 'node:assert/strict';
import {passage,memories} from '../js/eclipse/passage.js';
import {settle} from '../js/eclipse/settlement.js';
import {familyLine,replies,familyMemory} from '../js/eclipse/years.js';

const reload=f=>JSON.parse(JSON.stringify(f));
const start={edition:1,step:13,age:12,seen:{safeRoad:true},dawn:{}};
assert.equal(passage({...start,seen:{}}),null);
assert.equal(passage({...start,line:0}),null);
for(const choice of [0,1]){
  let f=reload(start);
  for(const [id,age] of [['cuffs',12],['handle',13],['shadowMark',14],['place',15]]){
    const stop=passage(f);
    assert.equal(stop.id,id);
    assert.equal(f.age,age);
    for(const line of stop.lines.keys()){
      assert.deepEqual(passage(reload({...f,line,interlude:true})).lines[line],stop.lines[line]);
    }
    const answer=stop.choices?.[choice][0];
    settle(f,id,answer);
    f.seen[id]=answer||true;
    f=reload(f);
    const before=reload(f);
    settle(f,id,answer);
    assert.deepEqual(f,before);
  }
  assert.equal(f.age,15);
  assert.equal(passage(f),null);
  assert.equal(Object.values(f.dawn.trust).reduce((a,b)=>a+b,0),3);
  for(const [family] of replies){
    const saved=reload({...f,step:14,line:1,family});
    assert.ok(familyLine(saved)[2]);
    assert.ok(memories(saved).includes(familyMemory[family]));
    saved.line=2;
    assert.equal(familyLine(saved)[2].includes('drawer'),family==='time');
    assert.equal(passage({...saved,line:null,age:16}).id,'homework');
  }
}
console.log('Ages, restored fragments, trust, three foster responses and school handoff passed');
