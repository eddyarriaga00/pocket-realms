// node tools/cottage-place.mjs
import {doorRoute,yields} from '../js/eclipse/door-entry.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as doors from '../js/walk-doors.js';
import {initRooms} from '../js/rooms.js';
import {cottageSite,legacySpot,toForest,inCottage,porchRise,indoorScale,doorPull,inDoorFrame} from '../js/eclipse/cottage-place.js';
import {landmarks,forestHit} from '../js/eclipse/forest.js';
import {chapterDoors} from '../js/eclipse/interiors.js';
import {newStride,stepStride,outside} from '../js/walk-doors.js';

// Room corners and the south mat line up with the footprint and door.
assert.deepEqual(toForest(0,0),{x:433.5,z:191.2});
assert.deepEqual(toForest(14,10),{x:447.5,z:cottageSite.front});
assert.equal(toForest(7,10).x,chapterDoors[0][2]);
for(const [x,z] of [[0,0],[14,0],[0,10],[14,10]]){
  const p=toForest(x,z);assert(inCottage(p.x,p.z),`${p.x},${p.z}`);
}
const [,x,z,w,d]=landmarks.find(a=>a[0]==='cottage');
assert.deepEqual([x,z,w,d],[cottageSite.x,cottageSite.z,cottageSite.halfW,cottageSite.halfD]);
assert(forestHit(440.5,196,.3));
assert(!forestHit(440.5,201.87,.3),'the doorstep stays walkable');

// The stride crosses the sill without a gap, and both ends are on the same ground.
const facade={id:'keeperHome',ward:0,x:440.5*16,y:201.9*16},site=cottageSite;
const o={id:'keeperHome',ward:0,x:440.5*16,y:201.9*16};
const walk=newStride(o,16,440.5,201.5,true);
let s,last=201.5;
do{
  s=stepStride(walk,1/60);
  assert(Math.abs(s.z-last)<.06,'continuous stride');last=s.z;
}while(!s.done);
assert(s.z<cottageSite.front-.1&&s.z>cottageSite.front-.4);
assert(outside(o,16).y/16>cottageSite.front+.5);

let scale=indoorScale(202),rise=porchRise(440.5,201.2);
assert.equal(scale,1);assert(Math.abs(indoorScale(198)-1.39)<1e-9);assert.equal(rise,cottageSite.floor);
for(let v=202;v>199;v-=.05){const n=indoorScale(v);assert(n>=scale&&n-scale<.03);scale=n}
for(let v=201.2;v<204;v+=.05){const n=porchRise(440.5,v);assert(n<=rise&&rise-n<.04);rise=n}
assert.equal(rise,0);
// The real game.js movement, with the real room. No frame may jump.
const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j)};
const T=16,none=()=>{};
const chapter=more=>({campaign:true,edition:1,mode:'standard',step:5,age:12,away:false,done:false,child:{done:true},...more});
function world(x,z,f=chapter()){
  const P={x:x*T,y:z*T,angle:0,atkT:0,dashT:0,jz:0,stats:{lostForest:f}};
  const c={...doors,blocked:()=>false,doorRoute,cottageSite:site,walkDoor:doors.walkable,doorHeading:doors.heading,nearDoor:doors.approaching,
    doorTurnFor:doors.doorTurnFor,outsideDoor:doors.outside,T,P,CH:{},G3:{gentle:false},paused:false,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),faceAngle:()=>'up',renderQuest:none,renderUsePrompt:none,
    releaseControls:none,stopAtDoor:none,save:none,sfx:none,resetTiming:none,overlayOpen:()=>false,
    readKeys:()=>[0,0],moveIn:()=>c.input.v||[0,0],yields,input:{x:0,y:0},camRecentre:none,passage:()=>null,childBeat:()=>({}),childActive:()=>false,
    supperDoor:()=>true,performance:{now:()=>1000},document:{body:{classList:{add:none,remove:none}}}};
  c.ROOM=initRooms({P,T,sfx:none,toast:none,float:none,save:none,gainXP:none,recentre:none,
    walkedOut:o=>c.api?.walkedOut?.(o),storyExit:()=>null,stick:()=>[0,0]});
  let far=0,last={x:P.x,y:P.y};
  const step=fn=>{fn();c.ROOM.tick(1/60);far=Math.max(far,Math.hypot(P.x-last.x,P.y-last.y)/T);last={x:P.x,y:P.y}};
  return {c,P,step,far:()=>far};
}
for(const [x,z] of [[440.5,202.6],[441.9,202.4],[439.2,202]]){
  const g=world(x,z),{c}=g;
  Object.assign(c,{walkSite:()=>facade,doorWalk:null});
  vm.createContext(c);
  vm.runInContext(`let doorEntry=null,useMoreT=0,doorTapGuard=0;
    ${slice('function enterChapterRoom(','function stopAtDoor(){')}
    ${slice('function leftThreshold(w){','const strideSafe=')}
    function beginStride(o,x,z,inward){doorWalk={...newStride(o,T,x,z,inward),o,f:P.stats.lostForest,world,safe:{x:x*T,y:z*T}}}
    let doorCross=0,doorTurn=0,world=null,traveling=null;
    ${slice("// Elias's door buttons walk the actor.",'function walkedOut(o){')}
    ${slice('function doorStride(dt,ix,iy){','function supperDoor(){')}
    this.api={tapIn,tapOut,matTick,doorStride,get walking(){return !!matWalk}}`,c);
  assert(c.api.tapIn(facade));
  for(let i=0;i<200&&!c.ROOM.inside;i++){
    g.step(()=>c.api.doorStride(1/60,0,0));
    if(c.P.y/T<201.55)assert(Math.abs(c.P.x/T-440.5)<.3,'clear both door posts');
  }
  assert(c.ROOM.placed,'tapped Inside walks in');
  c.api.tapOut();
  for(let i=0;i<200&&c.api.walking;i++)g.step(()=>c.api.matTick(1/60));
  assert(!c.ROOM.inside,'tapped Leave walks out');
  assert(!forestHit(g.P.x/T,g.P.y/T,.3),'ends clear of the wall');
  assert(g.far()<.07,`tapped door jumped ${g.far()}`);
}
{ // Supper: the latch stride carries on across the sill to the table.
  const g=world(440.5,203.3,chapter({step:1})),{c}=g;
  let done=false;
  vm.createContext(c);
  vm.runInContext(`let doorTurn=0,doorCross=0;
    ${slice('function childIndoors(','// The camera, boot and cradle')}
    ${slice('function crossForSupper(','function countAtSupper(')}
    ${slice('function cottageWalk(','// Where the first lamp')}
    this.api={crossForSupper,cottageWalk,cottageStep,childIndoors}`,c);
  const talk={};
  c.api.crossForSupper(talk,()=>{
    c.CH.in=true;c.api.childIndoors(true,{cutaway:true});
    c.api.cottageWalk({},talk,()=>done=true);
  });
  for(let i=0;i<900&&!done;i++)g.step(()=>{const w=c.CH.cottageWalk;if(w){w.auto=true;c.api.cottageStep(w,1/60)}});
  assert(done&&c.ROOM.placed,'supper reaches the table');
  assert(g.far()<.07,`supper jumped ${g.far()}`);
}
// Walking past the porch never leads the lens; heading through the door does.
for(let x=436;x<=445;x+=.05)for(const z of [201.5,202,202.6,203.4])for(const a of [0,Math.PI,.7,-2.4])
  assert.equal(doorPull(x,z,a),0,'walking past keeps the view');
for(const a of [Math.PI/2,-Math.PI/2]){
  assert(doorPull(440.5,201.4,a)>.99,'in or out through the frame');
  assert.equal(doorPull(442,201.6,a),0);assert.equal(doorPull(440.5,204,a),0);assert.equal(doorPull(440.5,197,a),0);
  let was=doorPull(440.5,204,a);
  for(let z=204;z>197;z-=.053){const n=doorPull(440.5,z,a);assert(Math.abs(n-was)<.1,'no step in the pull');was=n}
}
assert(inDoorFrame(440.5,201.7)&&inDoorFrame(441.2,201.8));
assert(!inDoorFrame(440.5,202.2)&&!inDoorFrame(442,201.4));
// Pushed in from either side of the jamb, the stride stays inside the frame;
// backing out returns to where it began.
for(const side of [-1,1])for(const z of [201.45,201.78])for(const back of [false,true]){
  const g=world(440.5+side*.68,z),{c}=g;
  Object.assign(c,{walkSite:()=>facade,doorWalk:null,lodgingFree:()=>true,buildOn:false});
  vm.createContext(c);
  vm.runInContext(`let useMoreT=0,doorTapGuard=0,doorEntry=null,doorCross=0,doorTurn=0,world=null,traveling=null;
    ${slice('function enterChapterRoom(','function stopAtDoor(){')}
    ${slice('function leftThreshold(w){','const strideSafe=')}
    function beginStride(o,x,z,inward){doorWalk={...newStride(o,T,x,z,inward),o,f:P.stats.lostForest,world,safe:{x:x*T,y:z*T}}}
    ${slice('function doorStride(dt,ix,iy){','function supperDoor(){')}
    this.api={doorStride}`,c);
  g.step(()=>c.api.doorStride(1/60,0,-1));
  assert(c.doorWalk?.via,'lined up first');
  for(let i=0;i<120&&c.doorWalk;i++){
    g.step(()=>c.api.doorStride(1/60,0,back&&i>2?1:0));
    // The jamb's inner face is .66 from the centre and ends at z 201.43.
    if(c.P.y/T<201.43)assert(Math.abs(c.P.x/T-440.5)<.36,`jamb clipped at ${c.P.x/T},${c.P.y/T}`);
  }
  if(back){assert(!c.ROOM.inside);assert(Math.hypot(c.P.x/T-440.5-side*.68,c.P.y/T-z)<.01,'backed out to the start')}
  else assert(c.ROOM.placed,'walked in from the side');
  assert(g.far()<.07,`side door jumped ${g.far()}`);
}
// Reverse or turn sideways anywhere in the crossing, then push in again.
for(const side of [-1,0,1])for(const turn of [[0,1],[1,0],[-1,0]])for(const at of [1,5,9,13,17])for(const resume of [false,true]){
  const x=440.5+side*.68,g=world(x,201.78),{c}=g;
  Object.assign(c,{walkSite:()=>facade,doorWalk:null,lodgingFree:()=>true,buildOn:false});
  vm.createContext(c);
  vm.runInContext(`let useMoreT=0,doorTapGuard=0,doorEntry=null,doorCross=0,doorTurn=0,world=null,traveling=null;
    ${slice('function enterChapterRoom(','function stopAtDoor(){')}
    ${slice('function leftThreshold(w){','const strideSafe=')}
    function beginStride(o,x,z,inward){doorWalk={...newStride(o,T,x,z,inward),o,f:P.stats.lostForest,world,safe:{x:x*T,y:z*T}}}
    ${slice('function doorStride(dt,ix,iy){','function supperDoor(){')}
    this.api={doorStride}`,c);
  const push=(ix,iy)=>g.step(()=>c.api.doorStride(1/60,ix,iy));
  for(let i=0;i<at&&!c.ROOM.inside;i++)push(0,-1);
  if(c.ROOM.inside)continue;
  for(let i=0;i<4&&c.doorWalk;i++)push(...turn);
  for(let i=0;i<120&&!c.ROOM.inside&&(resume||c.doorWalk);i++){
    push(...resume?[0,-1]:turn);
    if(c.P.y/T<201.43)assert(Math.abs(c.P.x/T-440.5)<.36,'jamb clipped on a turn');
  }
  assert(!c.doorWalk,'the stride always ends');
  if(resume)assert(c.ROOM.placed,'pushing in again finishes the crossing');
  else assert(!c.ROOM.inside&&Math.hypot(c.P.x/T-x,c.P.y/T-201.78)<.01,'turning away retraces to the start');
  assert(g.far()<.07,`turn jumped ${g.far()}`);
}
// The renderer's own lens block: led by movement, released by any look input.
{
  const view=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
  const from=view.indexOf('    // Keep the camera on the centre line'),to=view.indexOf('    { const g = G.P.riding',from);
  assert(from>0&&to>from);
  const P={x:0,y:0,angle:0,moving:false},cam={drag:null,pinch:null,manualAt:-1e9,held:null,yaw:1.2};
  const vec={x:0,y:0,z:0},c={Math,doorPull,cottageSite,P,cam,tgt:vec,G:{P,moveRaw:()=>P.moving?[0,-1]:[0,0]},api:{},storyCamera:null,
    cottageFloor:1,performance:{now:()=>1e4},lerpAng:(a,b,k)=>a+(b-a)*k};
  vm.createContext(c);
  vm.runInContext(`let doorLens=0,doorPrevX=0,doorPrevZ=0,lensWay=0;
    this.frame=(x,z)=>{P.x=x*16;P.y=z*16;const followX=x,followZ=z,followHeight=0,dt=1/60;
      let yaw=cam.yaw,pitch=.4,dist=9;
      ${view.slice(from,to)}
      return doorLens}`,c);
  const run=(n,x,z,dx,dz,moving,angle)=>{
    let k=0;Object.assign(P,{moving,angle});
    for(let i=0;i<n;i++)k=c.frame(x+dx*i,z+dz*i);
    return k;
  };
  const north=-Math.PI/2;
  assert.equal(doorPull(440.5,203.3,0,true),1,'keep supper framed even while listening sideways');
  assert.equal(porchRise(441.85,202),0,'no invisible step beside the porch');
  assert(run(120,438,201.8,.04,0,true,north)<.01,'strafing past while facing the door');
  assert.equal(cam.yaw,1.2);
  assert(run(120,440.5,201.8,0,0,false,north)<.01,'standing still never starts the lead');
  const led=run(40,440.5,203,0,-.04,true,north);
  assert(led>.9,'walking in is led');
  assert.equal(cam.yaw,1.2,'approach keeps the player’s held bearing');
  assert(run(30,440.5,201.44,0,0,false,north)>.85,'stopping in the doorway keeps it');
  assert(cam.yaw<.2,'releasing the stick lets the camera settle');
  assert(run(60,440.5,201.44,0,0,false,0)<.05,'turning on the spot lets go');
  for(const look of [{drag:{}},{tid:0},{pinch:{}},{manualAt:9500}]){
    run(40,440.5,203,0,-.04,true,north);
    Object.assign(cam,look);
    assert(run(60,440.5,201.44,0,-.001,true,north)<.05,'looking around releases the view');
    Object.assign(cam,{drag:null,tid:null,pinch:null,manualAt:-1e9});
  }
  assert(run(40,440.5,200.4,0,.04,true,-north)>.9,'walking out is led');
}
// A fresh push takes a tapped Leave back.
{
  const g=world(440.5,203),{c}=g;
  vm.createContext(c);
  vm.runInContext(`let useMoreT=0,doorTurn=0,doorCross=0,matWalk=null;
    ${slice('function tapOut(){','function walkedOut(o){')}
    this.api={tapOut,matTick,get walking(){return !!matWalk}}`,c);
  c.ROOM.enter({kind:'keeperHome',o:{type:'chapter',door:{x:440.5*T,y:203*T}}});
  c.input.v=[0,1];c.api.tapOut();
  assert(c.api.matTick(1/60),'a stick held since the tap is ignored');
  c.input.v=[0,0];c.api.matTick(1/60);c.input.v=[1,0];
  assert(!c.api.matTick(1/60)&&!c.api.walking&&c.ROOM.inside,'fresh push keeps control');
}
// Only old saves are moved, and only while loading.
assert.deepEqual(legacySpot(440.5,197),{x:440.5,z:cottageSite.front+.7});
assert(!forestHit(legacySpot(446,194).x,legacySpot(446,194).z,.3));
assert.equal(legacySpot(440.5,203),null);
assert.equal(source.match(/legacySpot\(/g).length,1);
assert(slice('function load() {','const openingStage=').includes('legacySpot('));
console.log('cottage place: ok');
