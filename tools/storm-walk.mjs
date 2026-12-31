// Latch-to-sill and seal staging on synthetic memory only: node tools/storm-walk.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {populate,tickHouse,interact} from '../js/eclipse/household.js';
import {chapterLayout} from '../js/eclipse/interiors.js';
import {sillMark,sealMark,sealYaw,firewood,newSillWalk,stepSillWalk} from '../js/eclipse/breach-walk.js';

assert.match(readFileSync(new URL('../js/r3d/sill-farewell.js',import.meta.url),'utf8'),
  new RegExp(`sill=\\{x:${sillMark.x},z:${String(sillMark.z).slice(1)},`),'walk ends where the knock is posed');

const create=(thread=0)=>({campaign:true,dawn:{},step:1,edition:1,age:12,seen:{measure:true},household:{response:'search',thread}});
const solid=(L,x,z)=>L.pieces.some(([,u,v,w,d,o])=>!o.walk&&!o.wall&&
  Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))<.2);
const turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const L=chapterLayout('keeperHome',create(3));

// Every clear spot that offers Climb out walks continuously to the sill.
for(const dt of [1/60,1/20]){
  let starts=0,longest=0;
  for(let x=8.5;x<=11.5;x+=.1)for(let z=.6;z<=2;z+=.1){
    if(Math.hypot(x-10,z-.52)>=1.48||solid(L,x,z))continue;
    starts++;
    const stacked=(u,v,r)=>u>firewood.x0-r&&u<firewood.x1+r&&v>firewood.z0-r&&v<firewood.z1+r;
    const w=newSillWalk(x,z);let at={x,z},angle=Math.PI/2,t=0,s;
    do{
      s=stepSillWalk(w,at.x,at.z,dt,angle);
      assert.ok(Math.hypot(s.x-at.x,s.z-at.z)<=1.85*dt+1e-6,'no jump');
      assert.ok(!solid(L,s.x,s.z),`furniture from ${x.toFixed(1)},${z.toFixed(1)}`);
      at=s;
      if(!stacked(x,z,.1))assert.ok(!stacked(s.x,s.z,.03),`firewood from ${x.toFixed(1)},${z.toFixed(1)}`);
      angle+=Math.max(-9*dt,Math.min(9*dt,turn(s.yaw,angle)));
      assert.ok((t+=dt)<=1.5+dt,'walk stays within a second and a half');
    }while(!s.done);
    longest=Math.max(longest,t);
    assert.ok(Math.hypot(at.x-sillMark.x,at.z-sillMark.z)<1e-6);
    assert.ok(Math.cos(turn(angle,-Math.PI/2))>.64,'faces the window');
  }
  assert.ok(starts>100);
  console.log(`sill: ${starts} starts at ${Math.round(1/dt)} fps, longest ${longest.toFixed(2)} s`);
}

// Elias walks to the split from anywhere on his breach patrol, then braces.
const dt=1/30,far=[2,8];
for(let wait=0;wait<16;wait+=.5){
  const f=create(2),room=chapterLayout('keeperHome',f);
  populate(room,f);
  const h=room.house,a=h.people[0];
  for(let i=0;i<wait/dt;i++)tickHouse(room,dt,...far);
  interact(room,f,{job:'thread'});
  assert.equal(f.household.thread,3);
  for(let i=0;i<4/dt;i++){
    const {x,z}=a;
    tickHouse(room,dt,...far);
    assert.ok(Math.hypot(a.x-x,a.z-z)<=1.08*dt+1e-6,'no jump');
    assert.ok(!solid(room,a.x,a.z));
    if(Math.hypot(a.x-sealMark.x,a.z-sealMark.z)>1e-6)assert.equal(a.work,null,'no brace mid-stride');
  }
  assert.deepEqual([a.x,a.z,a.work,a.yaw],[sealMark.x,sealMark.z,'brace',sealYaw]);
}

// A child on the mark is never walked through, and clearing it finishes the move.
{
  const f=create(2),room=chapterLayout('keeperHome',f);
  populate(room,f);
  const a=room.house.people[0];
  interact(room,f,{job:'thread'});
  for(let i=0;i<4/dt;i++)tickHouse(room,dt,sealMark.x,sealMark.z);
  assert.ok(Math.hypot(a.x-sealMark.x,a.z-sealMark.z)>=.64);
  assert.equal(a.work,'brace');
  for(let i=0;i<4/dt;i++)tickHouse(room,dt,...far);
  assert.deepEqual([a.x,a.z],[sealMark.x,sealMark.z]);
}

// The reload spot for his question is clear of the mark, and still in reach.
{
  const spot=readFileSync(new URL('../js/rooms.js',import.meta.url),'utf8').match(/const spot=px\(([\d.]+),([\d.]+)\);\n\s*P\.x=spot\.x;P\.y=spot\.y;\n\s*interact\(cur,P\.stats\.lostForest,\{job:'answer'\}\)/);
  const x=+spot[1],z=+spot[2],gap=Math.hypot(x-sealMark.x,z-sealMark.z);
  assert.ok(gap>=.65&&gap<1.85,'resumed child stands clear of Elias: '+gap);
  const f=create(3),room=chapterLayout('keeperHome',f);
  populate(room,f);
  assert.ok(!solid(room,x,z));
  interact(room,f,{job:'answer'});
  for(let i=0;i<4/dt;i++)tickHouse(room,dt,x,z);
  const a=room.house.people[0];
  assert.deepEqual([a.x,a.z],[sealMark.x,sealMark.z]);
  assert.equal(room.house.choosing,true,'the question stays open');
}

// Resuming a bound vigil opens already in place, without writing to the save.
{
  const f=create(3),before=JSON.stringify(f),room=chapterLayout('keeperHome',f);
  populate(room,f);
  const a=room.house.people[0];
  assert.deepEqual([a.x,a.z,a.work,a.yaw],[sealMark.x,sealMark.z,'brace',sealYaw]);
  assert.equal(JSON.stringify(f),before);
}
console.log('storm walk passed');
