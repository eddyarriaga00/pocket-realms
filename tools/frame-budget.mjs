import assert from 'node:assert/strict';
import {FrameBudget,worldRatio} from '../js/r3d/frame-budget.js';
for(const [w,h] of [[382,580],[594,368],[669,867],[951,585],[951,669],[385,571],[669,951]]){
  const scale=worldRatio(w,h,3,true,false,1);
  assert.ok(w*h*scale**2<=1650001);
  assert.equal(scale,worldRatio(h,w,3,true,false,1));
  assert.ok(scale>=1.5&&scale<=2);
  if(w*h<400000)assert.equal(scale,2);
  assert.ok(worldRatio(w,h,3,true,true,.7)<=1.05);
  assert.equal(worldRatio(w,h,2,false,false,1),2);
}
function simulate(rate,level=0){
  const budget=new FrameBudget();
  for(let i=0;i<rate*7;i++)budget.sample(1/rate,level);
  return budget;
}
for(const hz of [30,40])assert.ok(simulate(hz).slow>=1.5);
for(const hz of [30,40])assert.equal(simulate(hz,2).slow,0);
for(const hz of [20,24])assert.ok(simulate(hz,2).slow>=1.5);
for(const hz of [60,90,120])assert.ok(simulate(hz,3).fast>=5);
const b=new FrameBudget();
for(let i=0;i<200;i++)b.sample(i===40?.22:i===88?3:1/60);
assert.equal(b.slow,0);
b.reset();
assert.equal(b.fast,0);
console.log('Seven mobile layouts, sustained slowdowns, recovery and isolated stalls passed');
