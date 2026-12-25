import {hallScene} from '../js/eclipse/first-class.js';
import assert from 'node:assert/strict';
import {passage,sealReady,memories} from '../js/eclipse/passage.js';
import {entranceGrade,examLine,needsReview} from '../js/eclipse/exam.js';
import {settle} from '../js/eclipse/settlement.js';
import {wardBounds} from '../js/eclipse/atlas.js';

const copy=f=>JSON.parse(JSON.stringify(f));
assert.ok(wardBounds[3]>214.4);
const old={step:19,edition:1,seen:{cart:'scout'}};
assert.equal(passage(old).id,'straggler');
old.seen.cart='wait';
assert.ok(sealReady(old));
assert.equal(passage({...old,step:20}),null);
const grades=new Set();
for(const choice of [0,1])for(const answer of ['count','inside','roster'])for(const debate of [0,1,2]){
  const f={publicExam:true,seasons:true,answer,step:18,age:18,edition:1,
    dawn:{lessons:{snag:choice+1}},seen:{homework:choice?'six':'seven'}};
  function play(id,index=choice){
    const stop=passage(f);
    assert.equal(stop?.id,id);
    for(const line of stop.lines.keys()){
      const restored=copy({...f,line,interlude:true});
      assert.deepEqual(passage(restored).lines[line],stop.lines[line]);
    }
    const value=stop.choices?.[index][0];
    settle(f,id,value);
    f.seen[id]=value||true;
    const saved=copy(f);
    settle(f,id,value);
    assert.deepEqual(f,saved);
  }
  play('board');
  if(choice)play('revise');
  assert.equal(passage(f),null);
  f.step=19;
  for(const id of ['cart','watch','snag','escort']){
    assert.ok(!sealReady(f));
    play(id);
  }
  assert.doesNotMatch(memories(copy(f)),/knocking back/);
  assert.ok(sealReady(f));
  f.sealed=true;
  assert.ok(!sealReady(f));
  f.score=entranceGrade(f);
  grades.add(f.score);
  f.step=20;
  assert.match(memories(copy(f)),/knocking back/);
  assert.match(examLine({...f,line:0})[2],/knocking back/);
  for(const knot of [undefined,1,2]){
    const reply=examLine({...f,line:1,dawn:{lessons:{...f.dawn.lessons,knot}}})[2];
    assert.match(reply,choice?/sleeve moved/:/One cut/);
    if(knot)assert.match(reply,knot===1?/blue knot/:/tying the ribbon again/);
    else assert.doesNotMatch(reply,/Amelia/);
  }
  assert.ok(passage(f).lines[0][2].includes(f.seen.watch));
  play('debate',debate);play('promiseHome');
  if(needsReview(f))play('review');
  play('award');play('lastMeal');play('walk');
  assert.equal(passage(f),null);
  assert.ok(memories(f).includes('First overall'));
  assert.match(examLine({...f,step:21,line:1})[2],choice?/snow/:/Market/);
}
assert.deepEqual([...grades].sort((a,b)=>a-b),[96,97,98,99,100]);
console.log('18 public exam routes, escort gating, saved responses, reviews and old carts passed');

for(const lastMeal of ['name','draw']){
  const seen={lastMeal};
  const gate=examLine({step:21,publicExam:true,seen,line:0});
  const register=hallScene({},'starHall:shelf',seen);
  assert.match(gate[2],lastMeal==='draw'?/bowls/:/signatures/);
  assert.match(register.lines[0][2],lastMeal==='draw'?/bowls/:/other five/);
}

// Imported slots may have progress flags without the score or a recorded promise.
{
  const saved={step:20,edition:1,publicExam:true,seen:{debate:true,promiseHome:'letters'}};
  const award=passage(saved);
  assert.equal(award.id,'award');
  assert.doesNotMatch(award.lines[0][2],/undefined|NaN/);
  saved.seen.award=true;
  assert.doesNotMatch(memories(saved),/undefined|NaN/);
  assert.equal(passage(saved).id,'lastMeal');
  saved.seen.lastMeal='draw';
  assert.equal(passage(saved).id,'walk');
  delete saved.seen.promiseHome;
  assert.doesNotMatch(examLine({...saved,step:21,line:1})[2],/snow|Market day/);
}

// Never send a player holding a scholarship back to defend the exam.
for(const score of [96,null,undefined]){
  const saved={step:20,edition:1,publicExam:true,score,seen:{award:true}};
  assert.equal(passage(copy(saved)).id,'lastMeal');
  saved.seen.lastMeal=true;
  assert.equal(passage(copy(saved)).id,'walk');
  saved.seen.walk=true;
  assert.equal(passage(copy(saved)),null);
  saved.seen.promiseHome=true;
  assert.doesNotMatch(memories(saved),/market day|first snow/);
  assert.doesNotMatch(examLine({...saved,step:21,line:0})[2],/signatures|bowls/);
  assert.doesNotMatch(examLine({...saved,step:21,line:1})[2],/Market day|First snow/);
}
assert.equal(needsReview({score:null}),false);
for(const answer of ['count','inside','roster']){
  const line=examLine({step:18,publicExam:true,line:2,answer})[2];
  assert.match(line,/Two are ill. Three must patrol the road/);
  assert.match(line,answer==='count'?/children/:answer==='inside'?/patients/:/roster/);
}
