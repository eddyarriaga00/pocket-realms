// node tools/cottage-place.mjs
import {doorRoute} from '../js/eclipse/door-entry.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as doors from '../js/walk-doors.js';
import {initRooms} from '../js/rooms.js';
import {cottageSite,legacySpot,toForest,inCottage,porchRise,indoorScale} from '../js/eclipse/cottage-place.js';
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
    readKeys:()=>[0,0],input:{x:0,y:0},camRecentre:none,passage:()=>null,childBeat:()=>({}),childActive:()=>false,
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
// Only old saves are moved, and only while loading.
assert.deepEqual(legacySpot(440.5,197),{x:440.5,z:cottageSite.front+.7});
assert(!forestHit(legacySpot(446,194).x,legacySpot(446,194).z,.3));
assert.equal(legacySpot(440.5,203),null);
assert.equal(source.match(/legacySpot\(/g).length,1);
assert(slice('function load() {','const openingStage=').includes('legacySpot('));
console.log('cottage place: ok');
