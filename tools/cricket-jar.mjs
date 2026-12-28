import assert from 'node:assert/strict';
import {jarStep,jarMark} from '../js/eclipse/cricket-jar.js';

for(const hz of [20,30,60,120])for(const n of [0,1,2]){
  const dt=1/hz;
  const k={t:0,rel:n>0,injured:n===1};
  let asked=0;
  for(let i=0;i<6*hz;i++)if(jarStep(k,dt)==='ask')asked++;
  assert.equal(asked,1);
  assert.equal(k.t,jarMark(k));
  const skip={...k,skip:true},gentle={...k,gentle:true,pressed:true};
  for(const play of [skip,gentle]){
    assert.equal(jarStep(play,dt),'play');
    assert.equal(jarStep(play,dt),undefined);
    assert.ok(play.t>k.t);
  }
  k.pressed=true;
  if(n===1){
    for(let i=0;i<hz*.65;i++)assert.equal(jarStep(k,dt),undefined);
    assert.ok(k.t>3.8&&!k.answered);
    k.pressed=false;
    for(let i=0;i<hz;i++)jarStep(k,dt);
    assert.equal(k.t,jarMark(k));
    k.pressed=true;
  }
  let played=0;
  for(let i=0;i<hz*3;i++)if(jarStep(k,dt)==='play')played++;
  assert.equal(played,1);
  assert.ok(k.t>(n?5.1:4.4));
}
console.log('All three jar actions, interruption, skip and gentle mode pass at 20–120 Hz.');
