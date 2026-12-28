// The hand actions of childhood: timing rules, one-owner controls, contact on
// the live rigs and the shipped game hooks. node tools/handwork.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
const {WORK,SETTLE,startWork,workStep,workPress,workRelease,workTick,workControls,swing,inReach}=await import('../js/eclipse/handwork.js');
const {CHILD,MARE,ROADSIDE}=await import('../js/eclipse/childhood.js');

// Timing. A hold is the player's: letting go never fails it.
const run=(w,s)=>{const seen=[];for(let t=0;t<s;t+=1/30){const e=workTick(w,1/30);if(e)seen.push(e)}return seen};
let w=startWork('kasumi');
assert.equal(workStep(w).id,'offer');
assert.deepEqual(run(w,10),[],'nothing happens by itself');
assert.equal(workPress(w),'hold');run(w,1.2);
assert.ok(w.k>.4&&w.k<.6);
assert.equal(workRelease(w),'early');assert.equal(workRelease(w),null);
run(w,.6);assert.ok(w.k>.2&&w.k<.45,'she lifts her head again, slowly '+w.k);
workPress(w);assert.ok(run(w,2.4).includes('step'));
assert.equal(workStep(w).id,'stroke');assert.equal(w.held,false,'a held finger cannot start the next step');
// Fast input is one stroke at a time.
for(let i=0;i<3;i++){
  assert.equal(workPress(w),'stroke');
  for(let n=0;n<20;n++)assert.equal(workPress(w),null);
  workRelease(w);run(w,.75);assert.equal(w.count,i===2?0:i+1);
}
assert.equal(w.done,true);assert.equal(workPress(w),null);
w.after=0;assert.ok(!run(w,SETTLE-.1).includes('done'));assert.ok(run(w,.2).includes('done'));

w=startWork('kasumi');workPress(w);run(w,2.5);workRelease(w);
for(let i=0;i<5;i++){workPress(w);workRelease(w);workTick(w,1/30)}
assert.equal(w.queued,2);
assert.deepEqual(run(w,2.2),['stroked','stroked','step']);
assert.equal(w.done,true);

// The banner tail is caught when it swings in, not before.
w=startWork('banner');
while(swing(w)>.45)workTick(w,1/30);
assert.equal(workPress(w),'miss');assert.equal(workPress(w),null,'no hammering');
assert.equal(w.step,0);
while(!inReach(w)||w.rest)workTick(w,1/30);
assert.equal(workPress(w),'caught');assert.equal(workStep(w).id,'tuck');
workPress(w);run(w,.9);workRelease(w);const kept=w.k;run(w,3);
assert.equal(w.k,kept,'the tail stays where it was threaded');
// The wind is never a wall: three misses, or reduced motion, hang it in reach.
w=startWork('banner');
for(let i=0;i<3;i++){while(swing(w)>.45||w.rest)workTick(w,1/30);assert.equal(workPress(w),'miss')}
run(w,.5);while(swing(w)>.45)workTick(w,1/30);
assert.equal(workPress(w),'caught');
w=startWork('banner');assert.equal(workPress(w,true),'caught');

/* One owner for the button, the keys and Skip. */
const listeners={},nodes=[];
const node=()=>{const on={},n={on,hidden:false,textContent:'',removed:false,append(){},remove(){this.removed=true},
  addEventListener:(t,f)=>(on[t]||=[]).push(f),setPointerCapture(){},fire(t,e={}){for(const f of on[t]||[])f({preventDefault(){},stopPropagation(){},button:0,...e})}};nodes.push(n);return n};
globalThis.document={createElement:node,body:{append(){}},addEventListener(){},removeEventListener(){}};
globalThis.addEventListener=(t,f)=>(listeners[t]||=new Set()).add(f);
globalThis.removeEventListener=(t,f)=>listeners[t]?.delete(f);
const log=[];let open=true;
const ui=workControls({press:()=>log.push('down'),release:()=>log.push('up'),skip:()=>log.push('skip'),live:()=>open});
const [stage,main,skip]=nodes;
main.fire('pointerdown',{pointerId:1});main.fire('pointerdown',{pointerId:2});main.fire('pointerup',{pointerId:2});
assert.deepEqual(log.splice(0),['down']);
main.fire('pointerup',{pointerId:1});assert.deepEqual(log.splice(0),['up']);
const key=(type,code,extra={})=>{for(const f of listeners[type])f({type,code,preventDefault(){},stopPropagation(){},...extra})};
key('keydown','Space');key('keydown','Space',{repeat:true});key('keydown','Enter');key('keyup','Enter');
assert.deepEqual(log.splice(0),['down']);
key('keyup','Space');assert.deepEqual(log.splice(0),['up']);
key('keydown','Enter',{target:skip});assert.deepEqual(log,[],'Enter on Skip is not the verb');
open=false;key('keydown','Space');skip.onclick();assert.deepEqual(log,[],'a pause menu owns the input');
open=true;skip.onclick();assert.deepEqual(log.splice(0),['skip']);
ui.off();assert.equal(listeners.keydown.size+listeners.keyup.size+listeners.blur.size,0);assert.ok(stage.removed);

/* The shipped hooks. */
(await import('node:child_process')).execFileSync(process.execPath,['--check',new URL('../js/game.js',import.meta.url).pathname]);
const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const between=(from,to)=>{const i=game.indexOf(from),j=game.indexOf(to,i);assert.ok(i>=0&&j>i,from);return game.slice(i,j)};
const hooks=between('const HANDS={','/* The seventh mark, played in the world:');
function world(){
  const got={chat:[],sfx:[],ui:null},CH={},P={};
  const api=new Function('world',`
    const {CH,P,MARE,ROADSIDE,startWork,handStep,workPress,workRelease,workTick}=world,T=16,SET={};let paused=false;
    const releaseControls=()=>{},resetTiming=()=>{},overlayOpen=()=>false,renderQuest=()=>{},renderUsePrompt=()=>{},faceAngle=()=>'',buzz=()=>{};
    const sfx=id=>world.got.sfx.push(id),chat=(...a)=>world.got.chat.push(a),document={body:{classList:{add(){},remove(){}}}};
    const workControls=h=>world.got.ui={...h,off(){this.closed=true},label(t,done){this.text=t;this.done=done}};
    ${hooks}
    return {workStart,workRun,workDrop,HANDS};
  `)({CH,P,MARE,ROADSIDE,startWork,handStep:workStep,workPress,workRelease,workTick,got});
  return {...api,CH,P,got};
}
const {forestHit}=await import('../js/eclipse/forest.js');
for(const id of Object.keys(WORK)){
  // Play it, then skip it: the outcome is reported exactly once either way.
  let g=world(),ends=0;
  g.workStart(id,()=>ends++);g.workStart(id,()=>ends+=10);
  const [x,y]=g.HANDS[id].stand;
  assert.ok(!forestHit(x,y,.25,false),id+' stand is blocked');
  for(let n=0;g.CH.work&&n<2000;n++){
    const s=workStep(g.CH.work);
    if(s.mode==='hold'){if(!g.CH.work.held)g.got.ui.press()}
    else if(s.mode==='strokes'||inReach(g.CH.work)){g.got.ui.press();g.got.ui.release()}
    if(g.CH.work)g.workRun(1/30);
  }
  assert.equal(ends,1,id);assert.ok(g.got.ui.closed);
  g=world();ends=0;g.workStart(id,()=>ends++);
  const skip=g.got.ui.skip;skip();skip();assert.equal(ends,1);assert.equal(g.CH.work,null);
  // Leaving the area or reloading drops it with no outcome at all.
  g=world();ends=0;g.workStart(id,()=>ends++);assert.ok(g.workDrop());g.got.ui.skip();assert.equal(ends,0);
}
// Where the player can reach each one.
const at=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1]),stands=world().HANDS;
const mare=CHILD.find(b=>b.mare),trail=CHILD.find(b=>b.homeTrail),home=CHILD.find(b=>b.look?.some(l=>l[5]==='banner'));
const day2=CHILD.find(b=>b.chapterDay===2&&b.asElias&&b.kind==='seq'&&!b.graves);
assert.ok(at(stands.kasumi.stand,mare.to)<mare.r);
assert.ok(at(stands.banner.stand,trail.pts[2])<trail.r);
assert.ok(at(stands.banner.stand,home.look.find(l=>l[5]==='banner'))<1.7);
assert.ok(at(stands.striker.stand,day2.pts[1])<day2.r);

/* Hands land on what they touch, on the shipped rigs. */
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
const warn=console.warn;console.warn=()=>{};
await loadCharacters('models/');console.warn=warn;
const {makeDeeds}=await import('../js/r3d/deeds.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {horse}=await import('../js/r3d/horse.js');
const hero=makeCharacter({age:18},true),scene=new T.Scene(),deeds=makeDeeds(scene),mount=horse();
mount.root.scale.setScalar(.52);
function pose(id,extra,gentle=false){
  const h=stands[id],[x,y]=h.stand,[fx,fy]=h.face,[u,v,up]=h.at;
  hero.root.scale.setScalar(.64*(id==='striker'?1.04:.8));
  hero.root.position.set(x,0,y);hero.root.rotation.set(0,Math.atan2(fx-x,fy-y),0);
  animate(hero,1/30,{speed:0,directed:true,kneel:id==='striker'?1:0});hero.root.updateMatrixWorld(true);
  if(id==='striker'){
    hero.root.position.y+=.056-Math.min(...['L','R'].map(s=>hero.bones['DEF-shin'+s].matrixWorld.elements[13]));
    hero.root.updateMatrixWorld(true);
  }
  const target=new T.Vector3(u,up,v);
  if(id==='kasumi'){
    mount.root.position.set(MARE[0],0,MARE[1]);mount.root.rotation.y=h.mareYaw;
    mount.tick(null,0,0,0,{low:.47});mount.root.updateMatrixWorld(true);
    target.copy(mount.head.localToWorld(new T.Vector3(0,-.11,.66)));
  }
  deeds.apply({work:id,k:0,t:1,swing:1,stroke:0,after:0,held:true,...extra},{hero,at:target,ground:0},gentle);
  scene.updateMatrixWorld(true);
  return {target,palm:palmWorld(hero.bones['DEF-handR'],new T.Vector3())};
}
let r=pose('kasumi',{id:'offer',k:1});
assert.ok(r.palm.distanceTo(r.target)<.14,'palm meets muzzle '+r.palm.distanceTo(r.target).toFixed(3));
const top=pose('kasumi',{id:'stroke',stroke:0}).palm,end=pose('kasumi',{id:'stroke',stroke:.9}).palm;
assert.ok(top.y-end.y>.04,'the hand travels down her nose '+(top.y-end.y).toFixed(3));
r=pose('banner',{id:'catch'});
const held=deeds.tailEnd.position.clone();pose('banner',{id:'catch',swing:-1});
assert.ok(deeds.tail.visible&&deeds.tailEnd.position.distanceTo(held)>.1,'the tail visibly swings');
pose('banner',{id:'catch',swing:-1},true);
assert.ok(deeds.tailEnd.position.distanceTo(held)<.02,'reduced motion hangs it in reach');
r=pose('banner',{id:'tuck',k:1});
assert.ok(r.palm.distanceTo(deeds.eye.position)<.14,'hand at the loop '+r.palm.distanceTo(deeds.eye.position).toFixed(3));
r=pose('striker',{id:'press',k:.5});
assert.ok(r.palm.distanceTo(r.target)<.16,'striker at stone '+r.palm.distanceTo(r.target).toFixed(3));
assert.ok(deeds.striker.visible&&deeds.breath.every(b=>b.visible));
pose('striker',{id:'press',k:1,done:true,after:1});
assert.ok(deeds.breath.every(b=>!b.visible),'the breathing stops');
deeds.apply(null);assert.ok(deeds.root.children.every(o=>!o.visible));

console.log('Childhood hand actions: timing, controls, hooks and contact hold.');
