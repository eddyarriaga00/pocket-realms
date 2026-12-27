import assert from 'node:assert/strict';
import {PLANK,REST,pickUp,considering,bundleLook} from '../js/r3d/bundle-layout.js';

// All three fit side by side on the plank without overlapping.
const [bell,thread,book]=['bell','thread','book'].map(k=>REST[k]);
assert.ok(bell.x+bell.grip<thread.x-thread.grip);
assert.ok(thread.x+thread.grip<book.x-book.grip);
for(const r of [bell,thread,book]){
  assert.ok(Math.abs(r.x)+r.grip<=PLANK.width/2);
  assert.ok(r.y>PLANK.top);
}

// Starts on the plank, ends exactly on the carried pose, never moves backwards.
assert.deepEqual(pickUp(0),{hands:0,rise:0,draw:0});
assert.deepEqual(pickUp(3.2),{hands:1,rise:1,draw:1});
let last=pickUp(0);
for(let t=0;t<=3.2;t+=1/60){
  const now=pickUp(t);
  for(const k in now){
    assert.ok(now[k]>=last[k]&&now[k]-last[k]<.06,k+' jumps at '+t);
  }
  if(now.rise>0)assert.equal(now.hands,1,'object moved before the hands closed');
  last=now;
}

// Each object is considered once. Nothing before, after, or when motion is off.
for(const t of [undefined,0,.2,3.66,9])assert.equal(considering(t),null);
assert.deepEqual([.9,2,3.1].map(t=>considering(t).kind),['bell','thread','book']);
let weight=0;
for(let t=.35;t<3.65;t+=1/60){
  const now=considering(t)?.weight??0;
  assert.ok(Math.abs(now-weight)<.07,'hand jumps at '+t);
  weight=now;
}

for(const bundle of ['bell','thread','book']){
  assert.equal(bundleLook({bundle,elapsed:0}).x,0);
  assert.equal(bundleLook({bundle,elapsed:.55}).x,REST[bundle].x);
  assert.deepEqual(bundleLook({bundle,elapsed:3.55}),{x:0,y:.48+.73,z:.54});
}
assert.deepEqual(bundleLook({}),{x:0,y:PLANK.top,z:PLANK.z});
// Advancing mid-reach keeps the gaze where it was.
for(const from of [.9,2,3.1])for(const bundle of ['bell','thread','book']){
  assert.deepEqual(bundleLook({bundle,elapsed:0,from}),bundleLook({consider:from}));
  assert.equal(bundleLook({bundle,elapsed:3.55,from}).x,0);
}
console.log('Bundle layout, pick-up timing and gaze passed');
