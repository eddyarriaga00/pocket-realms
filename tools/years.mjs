import {wardStart,wardHistory} from '../js/eclipse/starts.js';
import {heroAge} from '../js/eclipse/growth.js';
import assert from 'node:assert/strict';
import {passage,memories} from '../js/eclipse/passage.js';
import {settle} from '../js/eclipse/settlement.js';
import {familyLine,replies,familyMemory} from '../js/eclipse/years.js';

for(const shadowMark of ['chalk','leo',undefined]){
  const line=familyLine({step:15,line:0,seen:{place:true,shadowMark}})[2];
  assert.match(line,shadowMark==='chalk'?/chalk/:shadowMark==='leo'?/called out/:/Watch my hands/);
}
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

// New journeys arrive before their first decision. A reload must not replay the
// storm, skip that decision or award an exam result.
for(const [age,id] of [[13,'handle'],[14,'shadowMark'],[15,'place'],[16,'homework'],[17,'fever'],[18,'fee']]){
  const start=wardStart('age'+age);
  const f={campaign:true,edition:1,...wardHistory(start.age)};
  assert.equal(start.stage.age,heroAge(f));
  assert.equal(f.age,age);
  assert.equal(passage(reload(f)).id,id);
  assert.ok(f.dawn.intro && !f.child && !f.done && !f.score && !f.college);
  f.seen[id]=true;
  assert.equal(wardHistory(age).seen[id],undefined);
}
for(const key of ['canon','child','age19',undefined])assert.equal(wardStart(key),null);
console.log('Six later story starts, portraits and independent histories passed');

// Some saves kept completion flags without the original choice identifiers.
{
  const partial=reload({...start,seen:{safeRoad:true,cuffs:true,handle:true,wreck:true}});
  assert.doesNotMatch(passage(partial).lines[0][2],/wrapping|grip/);
  partial.seen.shadowMark=true;
  assert.doesNotMatch(passage(partial).lines[0][2],/green|blue/);
  assert.doesNotMatch(memories(partial),/blue|green|bind split wood|marked the tide/);
  partial.seen.place=true;
  assert.doesNotMatch(familyLine({...partial,step:15,line:0})[2],/called out|chalk/);
  for(const [family] of replies){
    const interrupted=reload({...start,step:14,line:1,family});
    assert.deepEqual(familyLine(interrupted),familyLine({...interrupted,seen:{place:true}}));
    if(family==='time')assert.match(familyLine(interrupted)[2],/form away/);
  }
}

// A saved birthday is enough to rule out earlier tasks, even without answers.
for(const [age,id] of [[13,'handle'],[14,'shadowMark'],[15,'place']]){
  const f=reload({...start,age});
  const s=passage(f);
  assert.equal(s.id,id);
  assert.equal(passage(reload({...f,line:1,interlude:true,dialogueStop:id})).id,id);
  settle(f,id,s.choices?.[1][0]);
  assert.equal(f.age,Math.min(15,age+1));
  assert.equal(f.seen.cuffs,undefined);
}
