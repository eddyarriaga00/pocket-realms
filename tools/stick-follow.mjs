import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStickFollow} from '../js/r3d/touch-look.js';

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const world=(a,x,y)=>[x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a)];
function run(f,yaw,seconds,fps,x,y,more={}){
  for(let i=0;i<Math.round(seconds*fps);i++){
    const next=f.step({dt:1/fps,touch:1,x,y,yaw,manual:0,turn:true,...more});
    assert(Math.abs(next-yaw)<=2/fps+1e-9,'no camera jump');
    yaw=next;
  }
  return yaw;
}

// Every direction, straight back included: the path holds and the view ends behind it.
for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1],[.2,.2]]){
  const ends=[];
  for(const fps of [20,30,60,120]){
    const f=makeStickFollow(),early=run(f,.4,1,fps,x,y),yaw=run(f,early,9,fps,x,y);
    assert.equal(f.heading,.4);
    const [vx,vy]=world(f.heading,x,y);
    assert(Math.abs(wrap(Math.atan2(-vx,-vy)-yaw))<.01,`behind ${x},${y} at ${fps}`);
    ends.push(early);
  }
  assert(Math.max(...ends)-Math.min(...ends)<.08,'frame rate independent');
}

const f=makeStickFollow();
let yaw=run(f,0,3,60,1,0);
// A thumb wobbling about straight back must not dither.
const back=makeStickFollow();
let b=0;
for(let i=0;i<600;i++)b=run(back,b,1/60,60,i%2?.02:-.02,1);
assert(Math.abs(b)>3,'turns through');
// A held view (lock, pause, cutscene) stays put; the bearing is kept.
assert.equal(run(f,yaw,1,60,1,0,{turn:false}),yaw);
assert.equal(f.heading,0);
// Manual looking steers by what was turned, not by what the follow-cam had added.
f.step({dt:1/60,touch:1,x:1,y:0,yaw:yaw+.3,manual:.3,turn:false});
assert.equal(f.heading,.3);
// A quick reversal keeps the bearing; a pause or a new thumb starts from the view.
run(f,yaw,.1,60,0,0);assert.equal(f.heading,.3);
run(f,yaw,.3,60,0,0);assert.equal(f.heading,null);
run(f,yaw,1/60,60,0,-1,{turn:false});assert.equal(f.heading,yaw);
f.step({dt:1/60,touch:2,x:0,y:-1,yaw:1,manual:0,turn:false});
assert.equal(f.heading,1);

// The game's own camInput, movement turn and gate, run against stand-ins.
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const world3d=read('../js/r3d/world3d.js'),game=read('../js/game.js');
const cut=(s,from,to)=>{const a=s.indexOf(from),b=s.indexOf(to,a);assert(a>=0&&b>a,from);return s.slice(a,b+to.length)};
function rig(){
  const state={stick:[0,0],keys:[0,0],turn:true,id:1,now:0};
  const cam={yaw:0,pitch:.46,dist:9,distT:9,pY:0,pP:0,spin:0,manualAt:-1e9,follow:0,yawTo:null,pitchTo:null,drag:null,pinch:null,tid:null};
  const G={get input(){return {x:state.stick[0],y:state.stick[1]}},started:true,P:{angle:0},autoCam:()=>true,moveRaw:()=>state.stick.map((v,i)=>v+state.keys[i]),
    touchFollow:()=>state.id===null||state.keys.some(v=>v)?null:{turn:state.turn,touch:state.id}};
  const make=new Function('G','cam','makeStickFollow','performance',`
    const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerpAng=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
    const sens=()=>1,invY=()=>1,CAM_PMIN=.1,CAM_PMAX=1.32,api={};let roomHeading=null,storyShot={id:"walk",pitch:.25},storyK=1;
    const stickFollow=makeStickFollow();
    ${cut(world3d,'api.recentre = ','cam.follow = 0; };')}
    ${cut(world3d,'function camInput(dt) {','cam.dist) * Math.min(1, dt * 10);\n  }')}
    ${cut(world3d,'const rot = (ix, iy) => {','-ix * s + iy * c]; };')}
    return {camInput,rot,recentre:api.recentre,shot:v=>storyShot=v};`);
  const api=make(G,cam,makeStickFollow,{now:()=>state.now});
  const go=seconds=>{for(let i=0;i<Math.round(seconds*60);i++){state.now+=1000/60;api.camInput(1/60)}};
  const move=()=>api.rot(...G.moveRaw());
  const same=(a,b,e=1e-6)=>assert(Math.hypot(a[0]-b[0],a[1]-b[1])<e,`${a} != ${b}`);
  return {state,cam,G,go,move,same,...api};
}

let r=rig();
r.state.stick=[.3,0];r.go(8);
r.same(r.move(),[.3,0]); // analog speed and bearing, with the view now behind
assert(Math.abs(wrap(r.cam.yaw+Math.PI/2))<.01);
// A changed thumb turns the path by the same angle, at its new speed.
r.state.stick=[0,.8];r.go(1/60);r.same(r.move(),[0,.8]);r.go(6);r.same(r.move(),[0,.8]);
// Recentre never bends the path.
r.G.P.angle=Math.PI/2;r.recentre();r.go(2);r.same(r.move(),[0,.8]);
// A swipe steers by its own angle, at once and after it ends.
const before=r.cam.yaw;
r.cam.tid=7;r.cam.pY=.5;r.cam.manualAt=r.state.now;r.go(.5);
const turned=r.cam.yaw-before,swiped=[.8*Math.sin(turned),.8*Math.cos(turned)];
assert(Math.abs(turned-.5)<.01);r.same(r.move(),swiped,1e-4);
r.cam.tid=null;r.go(3);r.same(r.move(),swiped,1e-4);
// Keys with the thumb still down are camera-relative again, as before.
r.state.keys=[0,-1];r.go(1/60);
const k=[r.state.stick[0],r.state.stick[1]-1],c=Math.cos(r.cam.yaw),s=Math.sin(r.cam.yaw);
r.same(r.move(),[k[0]*c+k[1]*s,-k[0]*s+k[1]*c]);
// Lifting the thumb returns to the view's own bearing.
r.state.keys=[0,0];r.go(1);r.state.id=null;r.state.stick=[0,0];r.go(1/60);
r.same(r.rot(0,-1),[-Math.sin(r.cam.yaw),-Math.cos(r.cam.yaw)]);
// A scripted hold leaves the view and the path alone.
r=rig();r.state.stick=[1,0];r.state.turn=false;r.go(3);assert.equal(r.cam.yaw,0);r.same(r.move(),[1,0]);

r=rig();r.state.stick=[1,0];r.shot({yaw:0});r.go(2);assert.equal(r.cam.yaw,0);
r.shot(null);r.go(2);assert(Math.abs(wrap(r.cam.yaw+Math.PI/2))<.02);
const gate=cut(game,'touchFollow: () => {','touch: stick.id };\n  }').replace('touchFollow: ','');
const ask=(on={})=>{
  const off={riding:false},v={stick:{id:3},keys:[0,0],SET:{autocam:true,reduceMotion:false},G3:{},P:{atkT:0},CH:{},rivals:{},
    SKATE:{},BUS:off,CAB:off,MONO:off,WHEEL:off,BALLOON:off,paused:false,photoOn:false,STUDIO:null,boss:null,duel:null,buildOn:false,traveling:false,scene:false,...on};
  v.readKeys=()=>v.keys;v.ptrLocked=()=>false;v.busyUi=()=>false;v.sceneHandsBusy=()=>v.scene;
  return new Function(...Object.keys(v),`return (${gate})()`)(...Object.values(v));
};
assert.deepEqual(ask(),{turn:true,touch:3});
for(const on of [{keys:[1,0]},{SET:{autocam:false}},{G3:{indoor:true}},{P:{riding:true}},{stick:{id:null}}])
  assert.equal(ask(on),null);
for(const on of [{scene:true},{SET:{autocam:true,reduceMotion:true}},{G3:{cut:{}}},{CH:{stepWalk:true}},{CH:{cottageWalk:true}},{boss:{}},{paused:true},{photoOn:true}])
  assert.equal(ask(on).turn,false);
assert(cut(game,'function sceneHandsBusy(){','\n}').includes('burstCine'));
// An open cutscene dialogue or saved story page answers before any ID lookup.
const lookups=[],doc={getElementById:id=>(lookups.push(id),null),querySelector:()=>null};
const idle={CHAPTER:{active:false},sleeping:false,talkNpc:null,cine:null,CUTS:null,BOND:null,CV:null,keeperOpen:false,roadRing:null,burstCine:null,currentInsert:()=>null,
  doorEntry:null,teaWalk:null,springWalk:null,windowLanding:null,birchSignal:null,sillCue:null,HUNT:null,CH:{},document:doc};
const lookupEval=(body,v)=>new Function(...Object.keys(v),body)(...Object.values(v));
assert.equal(lookupEval(cut(game,'function sceneHandsBusy(){','\n}')+'\nreturn sceneHandsBusy()',{...idle,sceneDialog:()=>({open:true})}),true);
assert.equal(lookupEval(cut(game,'const overlayOpen = ','\n')+'return overlayOpen()',{...idle,storyPageActive:()=>true}),true);
assert.deepEqual(lookups,[]);
console.log('stick-follow ok');
