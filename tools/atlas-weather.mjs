import assert from 'node:assert/strict';
import {Footprints,fitPath} from '../js/atlas.js';
import {front,frontAt,outlook} from '../js/forecast.js';
const kinds=new Set();
for (let floor=1;floor<=5;floor++) for(let day=1;day<=30;day++) for(let slot=0;slot<5;slot++){
  const t=slot/6;
  const f=front(day,floor,slot);
  assert.equal(frontAt(t),slot);
  const [current,next]=outlook(day,floor,t);
  assert.deepEqual(current,f);
  assert.deepEqual(next,front(day+(slot===4?1:0),floor,(slot+1)%5));
  if (floor!==1 && floor!==3) assert.equal(f.rain,0);
  if (f.kind==='Thunderstorm') assert.equal(floor,1);
  kinds.add(f.kind);
}
assert.equal(kinds.size,8);
const track=new Footprints();
for(let i=0;i<300;i++)track.record(1,i*2,5);
assert.equal(track.points.length,180);
track.record(1,3,4);assert.equal(track.points.length,1);
track.record(1,3.1,4);assert.equal(track.points.length,1);
track.record(2,5,8);assert.equal(track.points.length,1);
const pts=[[30,10],[123,70],[20,25]];
for(const [w,h] of [[390,844],[844,390],[320,568]]){
  const v=fitPath(pts,w,h);
  for(const [x,y] of pts){
    assert.ok(Math.abs(x-v.x)*v.z<w/2);
    assert.ok(Math.abs(y-v.y)*v.z<h/2);
  }
}
console.log('750 forecast windows, all eight conditions, trail limits, warp resets and route bounds passed.');
