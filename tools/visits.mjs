import {chapterShot} from "../js/eclipse/director.js";
import assert from 'node:assert/strict';
import {nearbyVisits,recordVisit,visitNotes,letters} from '../js/eclipse/evenings.js';
import {schoolGrade,examLine,needsReview,examStop} from '../js/eclipse/exam.js';
import {populate,tickHouse} from '../js/eclipse/household.js';

const f={campaign:true,edition:1,dawn:{},seen:{},step:5};
const at=(x,z)=>nearbyVisits(f,x,z).map(v=>v.id);
assert.deepEqual(at(444.7,205.1),[]);
f.seen.railHome=true;
assert.deepEqual(at(444.7,205.1),['mare']);
assert.deepEqual(at(440.5,201.9),['tin']);
assert.equal(visitNotes({...f,dawn:undefined}),'');
assert.equal(visitNotes({...f,away:true}),'');
f.dawn.trust={Lily:'2'};
recordVisit(f,'tin',{errors:1});
recordVisit(f,'tin',{errors:0});
assert.equal(f.dawn.trust.Lily,3);
f.step=13;
assert.deepEqual(at(415,205.5),[]);
f.seen.shelter=true;
for(const id of ['mend','broth','watch']){
  recordVisit(f,id,{errors:2});
  recordVisit(f,id,{errors:1});
  recordVisit(f,id,{errors:3});
  assert.equal(f.dawn.visits[id].errors,1);
}
assert.equal(f.dawn.trust.Daniel,1);
assert.deepEqual(at(418.2,196.5),['mend']);
Object.assign(f,{step:15,seasons:true,score:97});
f.seen.shaving=true;
assert.deepEqual(at(418.2,196.5),['mend','class','cut']);
recordVisit(f,'class',{errors:1});
assert.equal(needsReview(f),true);
recordVisit(f,'class',{errors:0});
assert.equal(schoolGrade(f),100);
assert.equal(needsReview(f),false);
for(const step of [13,16,17,20]){
  const L={chapter:'washHome'};
  populate(L,{...f,step});
  for(let i=0;i<900;i++)tickHouse(L,.05,7,8);
  assert.ok(L.house.people.every(a=>Number.isFinite(a.x+a.z)));
  assert.equal(L.house.people.find(a=>a.name==='Daniel').route.length,step===16?2:3);
}
Object.assign(f,{step:20,publicExam:true});
Object.assign(f.seen,{debate:true,promiseHome:'letters',award:true});
assert.match(examStop(f).lines.flat().join(' '),/whetstone/);
for(let choice=0;choice<3;choice++){
  const saved=JSON.parse(JSON.stringify(f));
  recordVisit(saved,'tea',{errors:0,choice});
  assert.ok(examLine({...saved,step:21,line:0})[2].includes(letters[choice]));
}
f.seen.walk=true;
assert.equal(visitNotes(f),'');
console.log('Optional stops, trust, saved letters, school credit, review and Arlen routines passed');
delete f.seen.walk;
const cast=[[{name:'Leo'},416.46,196.5],[{name:'Daniel'},414.6,195.58]];
for(const [i,[image,title]] of examStop(f).lines.entries()){
  const shot=chapterShot(f,image,title,i,414.5,196.5,cast);
  assert.equal(shot.speaker,title);
  assert.ok(Number.isFinite(shot.at.x+shot.at.y+shot.dist));
}
