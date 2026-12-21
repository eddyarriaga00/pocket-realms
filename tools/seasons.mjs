import assert from 'node:assert/strict';
import {passage,memories,schoolMark} from '../js/eclipse/passage.js';
import {settle} from '../js/eclipse/settlement.js';
import {schoolWinter,seasonLine} from '../js/eclipse/seasons.js';
import {populate} from '../js/eclipse/household.js';

const clone=f=>JSON.parse(JSON.stringify(f));
const start={campaign:true,edition:1,step:14,age:15,dawn:{},seen:{safeRoad:true,place:true}};
assert.equal(passage(start).id,'homework');
assert.equal(passage({...start,step:16}).id,'shift');
for(const choice of [0,1]){
  const f={...clone(start),seasons:true};
  const play=id=>{
    const s=passage(f);
    assert.equal(s?.id,id);
    for(const line of s.lines.keys()){
      const restored=clone({...f,line,interlude:true});
      assert.deepEqual(passage(restored).lines[line],s.lines[line]);
    }
    const value=s.choices?.[choice][0];
    settle(f,id,value);
    f.seen[id]=value||true;
    const saved=clone(f);
    settle(f,id,value);
    assert.deepEqual(f,saved);
  };
  play('bench');play('brace');
  assert.ok(schoolWinter(f));
  play('shaving');play('thaw');
  assert.equal(f.age,16);
  assert.ok(!schoolWinter(f));
  play('homework');
  assert.equal(passage(f),null);
  f.step=15;f.cuts=1;
  assert.equal(passage(f),null);
  f.cuts=2;
  play('span');
  if(choice)play('correction');
  play('marks');
  assert.equal(schoolMark(f),choice?99:98);
  f.step=16;f.age=17;
  assert.ok(schoolWinter(f));
  assert.match(seasonLine({...f,line:1})[2],choice?/100/:/97/);
  const room={chapter:'washHome'};
  populate(room,f);
  assert.ok(room.house.ill);
  play('fever');play('remedy');play('vigil');
  populate(room,f);
  assert.ok(!room.house.ill);
  play('shift');
  assert.match(memories(f),/fever finally broke/);
  f.step=17;
  assert.ok(!schoolWinter(f));
  play('fee');
  assert.equal(passage(f),null);
}
console.log('Both school routes, restores, household recovery, snow and legacy saves passed');
