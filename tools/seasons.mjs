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
  play('bench');
  assert.match(memories(clone(f)),choice?/brace the wood/:/hand was shaking/);
  play('brace');
  assert.ok(schoolWinter(f));
  play('shaving');play('thaw');
  assert.equal(f.age,16);
  assert.ok(!schoolWinter(f));
  play('homework');
  for(const pear of [undefined,1,2]){
    const line=seasonLine({...f,step:15,line:1,dawn:{lessons:{pear}}})[2];
    assert.match(line,pear===1?/pear skin/:pear===2?/Ease the edge/:/join you repaired/);
    assert.match(line,/Red comes off. Blue stays/);
  }
  assert.equal(passage(f),null);
  f.step=15;f.cuts=1;
  assert.equal(passage(f),null);
  f.cuts=2;
  play('span');
  if(choice){
    assert.doesNotMatch(memories(clone(f)),/twenty-eight paces/);
    play('correction');
    assert.match(memories(clone(f)),/seven lengths/);
  }
  play('marks');
  assert.equal(schoolMark(f),choice?99:98);
  f.step=16;f.age=17;
  assert.ok(schoolWinter(f));
  assert.match(seasonLine({...f,line:1})[2],choice?/100/:/97/);
  const room={chapter:'washHome'};
  populate(room,f);
  assert.ok(room.house.ill);
  play('fever');play('remedy');
  const scene=passage(clone(f)).lines[0][2];
  assert.match(scene,/first spoon.*second bell.*third/);
  assert.match(scene,choice?/changing the sheets.*stops you/:/Leo wakes.*both wait/);
  play('vigil');
  populate(room,f);
  assert.ok(!room.house.ill);
  play('shift');
  assert.match(memories(f),/fever finally broke/);
  assert.doesNotMatch(memories(f),/worked the night shift/);
  f.step=17;
  assert.match(memories(f),/worked the night shift/);
  assert.ok(!schoolWinter(f));
  assert.match(seasonLine({...f,line:1})[2],/washhouse/);
  assert.doesNotMatch(memories(f),/exam money/);
  play('fee');
  assert.match(memories(f),/exam money/);
  assert.equal(passage(f),null);
}
console.log('Both school routes, restores, household recovery, snow and legacy saves passed');

{
  const partial={seasons:true,seen:{},step:14,line:2};
  assert.doesNotMatch(seasonLine(partial)[2],/ink|drawer/);
  assert.match(seasonLine({...partial,family:'time'})[2],/drawer/);
  assert.doesNotMatch(seasonLine({...partial,step:15,line:1})[2],/remembered|repaired/);
}
