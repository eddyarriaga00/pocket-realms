import assert from 'node:assert/strict';
import {CHILD} from '../js/eclipse/childhood.js';
import {trackIndex,walkBack,listenAgain,railHare} from '../js/eclipse/echoes.js';
import {available,recordVisit,nearbyVisits} from '../js/eclipse/evenings.js';
import {examStop,schoolGrade,entranceGrade} from '../js/eclipse/exam.js';
import {rockHit} from '../js/eclipse/ridge.js';

const b=CHILD.find(b=>b.tracking);
for(let i=0;i<b.pts.length;i++){
  const [x,z]=b.pts[i];
  assert.equal(trackIndex(b,{},x,z),i);
  assert.equal(trackIndex(b,{i:i+1},x,z),-1);
}
assert.equal(trackIndex(b,{},420,201),-1);
assert.ok(!rockHit(railHare.x,railHare.z,.3));
assert.doesNotMatch(walkBack(),/ears|waited/);
assert.notEqual(walkBack({hare:'wide'}),walkBack({hare:'wait'}));
for(const fps of [20,30,60,120]){
  for(const kind of ['quiet','heard','decoy','off']){
    const ch={counterRest:3,testing:kind!=='off'},h={},answers=[];
    for(let i=0;i<fps*3;i++){
      ch.counterRest-=1/fps;
      if(kind==='decoy'&&i>=fps)ch.decoy={};
      const result=listenAgain(ch,h,kind==='heard');
      if(result)answers.push(result);
    }
    assert.deepEqual(answers,kind==='decoy'||kind==='off'?[]:[kind]);
    assert.ok(!h.testing);
  }
}
for(const repair of [false,true])for(const tracks of [false,true]){
  const f={dawn:{lessons:{snag:1}},seen:{place:1,shelter:1,cart:'wait',board:'two'},step:15,
    child:{said:tracks?{firstTracks:'door'}:{hare:'wide'}},boardBound:repair,publicExam:true,score:100};
  const grade=()=>[schoolGrade(f),entranceGrade(f)];
  const before=grade();
  const list=nearbyVisits(f,414.5,196.5).map(v=>v.id);
  assert.equal(list.includes('stair'),repair);
  assert.equal(list.includes('boots'),tracks);
  for(const id of ['stair','boots']){
    recordVisit(f,id,{errors:0});recordVisit(f,id,{errors:0});
    assert.equal(available(f,id),false);
  }
  assert.deepEqual(before,grade());
  assert.equal(f.dawn.trust?.Daniel||0,+repair);
  assert.equal(f.dawn.trust?.Lily||0,+tracks);
  f.step=19;
  assert.deepEqual(examStop(f).choices.map(v=>v[0]),['rope','lamp']);
  for(const option of ['rope','lamp']){
    f.seen.watch=option;
    const stop=examStop(JSON.parse(JSON.stringify(f)));
    assert.equal(stop.tool,option);
    assert.equal(stop.lines[1][2].includes('Two turns'),option==='rope'&&repair);
    assert.equal(stop.lines[1][2].includes('heel'),option==='lamp'&&tracks);
  }
  Object.assign(f.seen,{debate:'stay',promiseHome:true,review:'pairs',award:true});
  f.step=20;
  assert.equal(JSON.stringify(examStop(f)).includes('copper falls'),tracks);
  f.seen.lastMeal='name';
  assert.equal(JSON.stringify(examStop(f)).includes('six steps'),repair);
}
console.log('Hare approaches, Hunter tells, optional visits, exam methods and marks passed');
