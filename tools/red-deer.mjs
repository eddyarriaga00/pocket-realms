// The trail stag: lean geometry, planted hooves, grazing, watching and flight.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {runInNewContext} from 'node:vm';
import {trailLife,patrol,shyAnimal,observeStag,animalFooting} from '../js/eclipse/trail-life.js';
const vendor=new URL('../js/vendor/',import.meta.url);
registerHooks({resolve(spec,context,next){
  if(spec==='three')return {url:new URL('three.module.min.js',vendor).href,shortCircuit:true};
  return next(spec,context);
}});
const T=await import('three');
const {redDeer}=await import('../js/r3d/red-deer.js');

const deer=redDeer(),other=redDeer();
const meshes=[];
deer.root.traverse(m=>{if(m.isMesh)meshes.push(m)});
const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
assert.ok(meshes.length<=24,'meshes '+meshes.length);
assert.ok(triangles<6000,'triangles '+triangles);
assert.equal(deer.mats.length,1);
assert.notEqual(deer.mats[0],other.mats[0],'hit flash and fade stay per animal');
assert.ok(deer.body.geometry===other.body.geometry,'geometry is shared');
for(const m of meshes)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));

const point=new T.Vector3();
function bounds(object){
  deer.root.updateMatrixWorld(true);
  return new T.Box3().setFromObject(object,true);
}
function hooves(){
  deer.root.updateMatrixWorld(true);
  return deer.legs.map(l=>({
    low:bounds(l.foot).min.y,
    z:l.foot.getWorldPosition(point).z
  }));
}
function run(seconds,fps,speed,o){
  for(let i=0;i<seconds*fps;i++)deer.tick(null,1/fps,i/fps,speed,o);
}
const muzzle=()=>deer.head.localToWorld(new T.Vector3(0,-.07,.55));

run(3,60,0,{});
for(const h of hooves())assert.ok(Math.abs(h.low)<.015,'standing hoof '+h.low);
const standing=bounds(deer.root);
assert.ok(standing.max.y>3&&standing.max.y<4,'antler height '+standing.max.y);
const restHead=muzzle().y,restTail=deer.tail.rotation.x;
const restEar=deer.ears[0].rotation.clone();

for(const fps of [20,60,120]){
  run(3,fps,0,{low:2.1});
  const tip=muzzle();
  assert.ok(tip.y>0&&tip.y<.3,'grazing muzzle reaches the grass '+tip.y);
  assert.ok(bounds(deer.root).min.y>-.05,'antlers clear the ground');
  for(const h of hooves())assert.ok(Math.abs(h.low)<.03,'grazing hoof '+h.low);

  // A startle lifts the head at once, even while the graze value is easing.
  run(.3,fps,0,{low:2.1,startled:true});
  assert.ok(muzzle().y>1.9,'head snaps up '+muzzle().y);
  run(1,fps,0,{startled:true});
  assert.ok(deer.tail.rotation.x>restTail+1,'tail flag');

}

// Every planted hoof holds its place in the world, through steady gaits and
// changes of pace. The body speed lags the ground speed as it does in beast().
for(const fps of [20,60,120])for(const speeds of [[.62],[.65],[3.6],[.62,3.6],[3.6,.65],[.62,0],[0,3.6],[3.6,0,.65]]){
  const rig=redDeer(),spans=rig.legs.map(()=>null),stance=[0,0,0,0],swings=[0,0,0,0];
  let travelled=0,smooth=speeds[0];
  for(let i=0;i<fps*2*(speeds.length+1);i++){
    const pace=speeds[Math.min(speeds.length-1,Math.floor(i/(fps*2)))];
    smooth+=(pace-smooth)*Math.min(1,10/fps);
    travelled+=pace/fps;
    rig.tick(null,1/fps,i/fps,smooth,{pace,startled:pace>1});
    rig.root.updateMatrixWorld(true);
    rig.legs.forEach((l,n)=>{
      const at=l.foot.getWorldPosition(point),z=at.z*.74+travelled,y=at.y;
      const low=new T.Box3().setFromObject(l.foot,true).min.y;
      assert.ok(low>-.04,speeds+' hoof under ground '+low);
      if(!l.planted){spans[n]=null;swings[n]++;return}
      stance[n]++;
      spans[n]??=z;
      const note=speeds+' at '+fps+'fps, leg '+n;
      assert.ok(Math.abs(z-spans[n])<.015,note+' slides '+(z-spans[n]));
      assert.ok(Math.abs(y-.17)<.03,note+' floats '+(y-.17));
    });
  }
  for(let n=0;n<4;n++)assert.ok(stance[n]>fps/2&&swings[n],speeds+' leg '+n+' steps');
}

run(3,60,0,{watching:true});
assert.ok(muzzle().y>restHead,'watching deer raises its head');
assert.ok(Math.abs(deer.ears[0].rotation.x-restEar.x)>.2,'ears come forward');
run(.8,60,0,{watching:true,look:1});
assert.ok(deer.head.rotation.y>.65,'looks towards the observer');
run(.8,60,0,{watching:true,look:-1});
assert.ok(deer.head.rotation.y<-.65,'looks back across the trail');
const frozen=deer.legs.map(l=>l.upper.rotation.x);
deer.tick(null,0,3,0,{watching:true});
assert.deepEqual(deer.legs.map(l=>l.upper.rotation.x),frozen,'pause holds the pose');

// Run the shipped call site and beast() against real observation and flight.
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const take=pattern=>{const found=world.match(pattern);assert.ok(found,String(pattern));return found[0]};
const beastSource=take(/  function beast\(e, mk[\s\S]*?\n  }\n/);
const observe=take(/      const shy=kind==='deer'[\s\S]*?const yaw=facing[^\n]*\n/);
const draw=take(/        const grazing=kind==='deer'[\s\S]*?cull:18[\s\S]*?\n        }\);\n/);
assert.match(world,/deer:redDeer,/);
assert.match(world,/b\.kind === 'stag'.*stag\(\{ coat: '#3a2a28'/,'the boss keeps its model');
for(const fps of [20,60]){
  const calls=[];
  const G={started:true,P:{x:0,y:0},trailStepClear:animalFooting,recogniseStag(){G.recognised=true}};
  const trailAnimals={deer(){
    const rig=redDeer(),tick=rig.tick;
    rig.tick=(e,dt,t,sp,o)=>{calls.push({sp,pace:o.pace,watching:o.watching,startled:o.startled,low:o.low});tick(e,dt,t,sp,o)};
    return rig;
  }};
  const frame=runInNewContext(`const TS=16,beasts=new Map();let frame=0,chunks=null;
    ${beastSource}
    (entry,P,px,pz,dt,t,still)=>{
      frame++;
      const {route,actor,pose}=entry,kind=route[1],human=false,porter=false,pet=undefined,order=undefined,petTags={};
      patrol(route,entry.time,pose);
      ${observe}
      ${draw}
      return beasts.get(actor);
    }`,{G,T,api:{},trailAnimals,patrol,shyAnimal,observeStag,scene:new T.Scene(),inShot:()=>true,gy:()=>0,
      clamp:(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerpAng:(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k});
  const route=trailLife.find(r=>r[1]==='deer');
  const entry={route,pose:{},actor:{name:route[0]},time:0,ox:0,oz:0,alarm:0,graze:0};
  const stats={},P={stats,stance:'crouch'};
  patrol(route,0,entry.pose);
  const px=entry.pose.x-4,pz=entry.pose.z;
  let t=0;
  const go=(seconds,x,z)=>{for(let i=0;i<seconds*fps;i++){t+=1/fps;G.P.x=x*16;G.P.y=z*16;frame(entry,P,x,z,1/fps,t,true)}};
  go(3,px,pz);
  assert.ok(calls.at(-1).watching&&!calls.at(-1).startled,'observation reaches the model');
  go(3,px,pz);
  assert.ok(G.recognised&&stats.trailBonds.deer.known&&calls.at(-1).low>1.5,'recognised and grazing');
  assert.equal(calls.at(-1).pace,0);
  P.stance=0;calls.length=0;
  go(.3,entry.pose.x-2,entry.pose.z);
  assert.ok(calls[0].startled&&!calls[0].watching,'flight reaches the model');
  assert.ok(Math.abs(calls[0].pace-3.6)<.01,'ground speed in tiles '+calls[0].pace);
  assert.ok(calls[0].sp<calls[0].pace,'body speed is smoothed');
}
console.log('Red deer '+meshes.length+' meshes / '+triangles+' triangles; hooves, grazing, pace changes and observation to flight passed');
