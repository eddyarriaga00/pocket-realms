// The camera bridges a change of owner from what was last drawn, and leaves cuts alone.
import assert from 'node:assert/strict';
import {CameraHandoff} from '../js/r3d/camera-clearance.js';

const pose=(x,z,fov=48,aspect=1.7)=>({x,y:2,z,lx:0,ly:1,lz:0,fov,aspect});
const play=pose(0,8),shot=pose(3,4,40);
const rig=()=>{
  const h=new CameraHandoff();
  return (p,kind,key='',options,dt=1/60)=>{
    const out=h.apply(p,kind,key,dt,options);h.rendered(out);return out;
  };
};
const near=(a,b,d=1e-6)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<d&&Math.abs(a.fov-b.fov)<d;
const settle=(draw,p,kind,key)=>{for(let i=0;i<60;i++)draw(p,kind,key)};

{ // In and out of a directed shot, including FOV, without a first-frame pop.
  const draw=rig();draw(play,'play');
  let last=draw(shot,'cut','a');assert.ok(near(last,play,.05));
  for(let i=0;i<60;i++){
    const out=draw(shot,'cut','a');
    assert.ok(Math.hypot(out.x-last.x,out.z-last.z)<.35&&Math.abs(out.fov-last.fov)<.6,'no step');
    last=out;
  }
  assert.ok(near(last,shot));
  assert.ok(near(draw(play,'play'),shot,.05));
  settle(draw,play,'play');assert.ok(near(draw(play,'play'),play));
}
{ // An edit within one sequence stays a cut, even while the entry is moving.
  const draw=rig();draw(play,'play');draw(shot,'cut','a');draw(shot,'cut','a');
  const next=pose(-3,4);assert.equal(draw(next,'cut','b'),next);
}
{ // Interrupted: the way back starts where the camera really was.
  const draw=rig();draw(play,'play');
  let mid;for(let i=0;i<12;i++)mid=draw(shot,'cut','a');
  assert.ok(!near(mid,play,.2)&&!near(mid,shot,.2));
  assert.ok(near(draw(play,'play'),mid,.05));
}
{ // Chained owners continue from the blend.
  const draw=rig();draw(play,'play');
  let mid;for(let i=0;i<12;i++)mid=draw(shot,'talk');
  assert.ok(near(draw(pose(-1,5),'page','pg0'),mid,.05));
}
for(const [name,to,options] of [
  ['reversal',pose(0,-8)],['far teleport',pose(30,8)],['resize',pose(3,4,40,.5)],
  ['deliberate, reduced motion',shot,{cut:true}],['blocked path',shot,{safe:()=>false}],
]){
  const draw=rig();draw(play,'play');assert.equal(draw(to,'cut','a',options),to,name);
}
{ // A destination that teleports mid-move is a cut.
  const draw=rig();draw(play,'play');draw(shot,'cut','a');
  const far=pose(20,4);assert.equal(draw(far,'cut','a'),far);
}
{ // A returning lens that walks behind something is checked again and cuts.
  const draw=rig(),safe=(from,to)=>to.x<3.5;draw(play,'play');draw(shot,'cut','a',{safe});
  let to,out;for(let i=1;i<=8;i++){to=pose(3+i*.1,4,40);out=draw(to,'cut','a',{safe});if(to.x>=3.5)break}
  assert.equal(out,to);
}
{ // A menu holds the move and resuming finishes it without a jump.
  const draw=rig();draw(play,'play');
  let mid;for(let i=0;i<12;i++)mid=draw(shot,'cut','a');
  for(let i=0;i<120;i++)assert.ok(near(draw(shot,'cut','a',{hold:true}),mid,.3));
  const held=draw(shot,'cut','a',{hold:true});
  assert.ok(near(draw(shot,'cut','a'),held,.6));
  settle(draw,shot,'cut','a');assert.ok(near(draw(shot,'cut','a'),shot));
}
console.log('camera handoff: ok');
