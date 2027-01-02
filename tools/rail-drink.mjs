// Pose the real child and horse through the first bucket at the rail,
// without a browser. node tools/rail-drink.mjs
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
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
const {horse}=await import('../js/r3d/horse.js');
const {railAction,drinkBeat}=await import('../js/r3d/rail-action.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {BAIL}=await import('../js/r3d/handcraft.js');
const {railShot,frameDrink}=await import('../js/eclipse/director.js');
// Exercise the production skeleton and skinned mesh without a browser image decoder.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');

const PS=.64,HEIGHT=1-6*.019,v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function stage(){
  const scene=new T.Scene(),act=railAction(scene);
  const child=makeCharacter({age:12,style:'spiky'},true),mare=horse();
  child.root.scale.setScalar(PS*HEIGHT);mare.root.scale.setScalar(.52);
  scene.add(child.root,mare.root);
  const get=name=>scene.getObjectByName(name);
  return {scene,child,mare,get,pail:get('Drinking pail'),bail:get('Pail handle'),burr:get('Burr'),
    step(t,{gentle=false,carry=true,action='drink',dt=1/30}={}){
      const shot={action,rail:true,elapsed:t,atStrap:carry&&action==='burr',drinkAt:carry?{x:0,z:0}:undefined};
      const beat=drinkBeat(t,gentle);
      mare.root.position.set(0,0,0);mare.tick(null,dt,t,0,{low:0});
      animate(child,dt,{gentle,still:true,speed:beat.speed/PS*.8/HEIGHT});
      child.root.position.set(beat.x,0,beat.z);
      act(shot,mare,child,gentle);
      scene.updateMatrixWorld(true);
      return beat;
    }};
}

const live=stage(),{child,mare,pail,bail,burr}=live;
const bone=name=>child.bones['DEF-'+name].getWorldPosition(v());
const palm=()=>palmWorld(child.bones['DEF-handR'],v());
const top=()=>bail.localToWorld(v(0,BAIL.r,0));
const lip=()=>pail.worldToLocal(mare.head.localToWorld(v(0,-.045,.722)));
const loopPoints=()=>Array.from({length:13},(_,i)=>
  bail.localToWorld(v(.205*Math.cos(i*Math.PI/12),BAIL.r*Math.sin(i*Math.PI/12),0)));
const worst={grip:0,stride:0,jump:0,turn:0,feet:0,saddle:0,sip:0,level:0};
let last,planted,walked=0;
for(let i=0;i<=240;i++){
  const t=i/30,beat=live.step(t);
  assert.ok(pail.visible,'pail stays in the shot');
  if(beat.bend>.5)assert.ok(bone('head').y-pail.position.y>.39,'keep the face clear of the rim');
  const at={pail:pail.position.clone(),boy:child.root.position.clone(),palm:palm()};
  if(beat.hold>.99)worst.grip=Math.max(worst.grip,palm().distanceTo(top()));
  if(last){
    worst.jump=Math.max(worst.jump,at.pail.distanceTo(last.pail),at.boy.distanceTo(last.boy));
    worst.turn=Math.max(worst.turn,Math.abs(beat.yaw-last.yaw));
    // The cadence asked of the walk clip matches the ground covered.
    const mid=drinkBeat(t-1/60).speed,real=Math.hypot(at.boy.x-last.boy.x,at.boy.z-last.boy.z)*30;
    worst.stride=Math.max(worst.stride,Math.abs(real-mid));
    const move=at.boy.clone().sub(last.boy);
    if(beat.speed>.35){
      walked++;
      const heading=v(Math.sin(beat.yaw),0,Math.cos(beat.yaw));
      assert.ok(move.normalize().dot(heading)>.85,'faces the way she walks at '+t);
      assert.ok(child.w.Walk_Loop>.2||t<.3,'walk cycle plays at '+t);
    }
  }
  if(t>=1.75)assert.ok(at.pail.distanceTo(v(-.032,.066,.79))<.002,'set down on straw '+t);
  if(t<.8)assert.ok(at.pail.y>.1,'carried clear of the ground '+t);
  const skull=bone('head').add(v(0,.09,0));
  for(const z of [0,.2,.4,.6])
    assert.ok(skull.distanceTo(mare.head.localToWorld(v(0,0,z)))>.16,'heads do not meet at '+t);
  // Soles hold still through the bend and rise.
  const feet=[bone('footL'),bone('footR')];
  if(t>=1.2&&t<=3.2){
    planted??=feet;
    feet.forEach((f,k)=>worst.feet=Math.max(worst.feet,f.distanceTo(planted[k])));
  }
  if(t>=3.75){
    const q=lip();
    worst.sip=Math.max(worst.sip,Math.hypot(q.x,q.z));
    worst.level=Math.max(worst.level,Math.abs(q.y-.267));
    const nose=mare.head.localToWorld(v(0,-.045,.722));
    for(const p of loopPoints())assert.ok(nose.distanceTo(p)>.06,'muzzle clear of the handle');
  }
  if(t>=6.2){
    worst.saddle=Math.max(worst.saddle,palm().distanceTo(v(-.33,.798+.11*beat.shift,.04)));
  }
  assert.equal(burr.visible,beat.shift>0,'burr is noticed as she shifts');
  last={...at,yaw:beat.yaw};
}
console.log(worst,{walked});
assert.ok(walked>30);
assert.ok(worst.stride<.02,'stride speed follows displacement');
assert.ok(worst.grip<.035,'hand stays on the handle');
assert.ok(worst.jump<.05&&worst.turn<.3,'no pops');
assert.ok(worst.feet<.04,'planted feet');
assert.ok(worst.sip<.055&&worst.level<.034,'muzzle at water level');
assert.ok(worst.saddle<.12,'hand reaches the saddle');
assert.ok(top().y<pail.localToWorld(v(0,.34,0)).y-.1,'handle lies below the rim');
assert.ok(mare.legs[0].rotation.x<-.29,'weight comes off the hoof');
assert.ok(Math.hypot(child.root.position.x+.49,child.root.position.z+.07)<1e-6,'ends on the burr page mark');

// The gaze reaches the saddle first and drops to the burr with the shift.
assert.deepEqual(drinkBeat(5).look,[-.032,.25,.79]);
assert.equal(drinkBeat(6).look[1],1.02);
assert.ok(Math.abs(drinkBeat(7).look[1]-.87)<1e-9);

// Reduced motion holds props, mare and contacts from the first frame on.
// The child keeps only the ambient idle breathing, as on other rail pages.
const still=stage();
const hand=()=>palmWorld(still.child.bones['DEF-handR'],v());
const foot=s=>still.child.bones['DEF-foot'+s].getWorldPosition(v());
const snap=()=>[still.child.root.position,still.child.root.rotation.y,still.pail.position,still.bail.rotation.x,
  still.mare.neck.rotation.x,still.mare.head.rotation.x,still.mare.legs[0].rotation.x,still.burr.visible]
  .map(x=>x?.toArray?x.toArray():x);
let held;
const drift=[0,0,0];
for(let i=0;i<=240;i++){
  still.step(i/30,{gentle:true});
  const now=[hand(),foot('L'),foot('R')];
  held??={pose:snap(),points:now};
  assert.deepEqual(snap(),held.pose);
  now.forEach((p,k)=>drift[k]=Math.max(drift[k],p.distanceTo(held.points[k])));
  assert.ok(!still.child.w.Walk_Loop,'no walk cycle in reduced motion');
}
assert.ok(drift[0]<.001,'palm holds the saddle: '+drift);
assert.ok(drift[1]<.035&&drift[2]<.035,'soles move no more than the idle clip: '+drift);
assert.equal(still.burr.visible,true);

// Skip mid-carry or mid-bend, or answer with palm or hum: the pail
// rests on the straw through the burr shot. The carry pose always ends.
for(const action of ['burr','palm','hum'])for(const from of [.5,1.9,4.5]){
  const skipped=stage(),control=stage();
  for(let i=0;i<=from*30;i++){skipped.step(i/30);control.step(i/30,{carry:false})}
  for(let i=0;i<=90;i++){skipped.step(i/30,{action});control.step(i/30,{action,carry:false})}
  assert.equal(skipped.pail.visible,action==='burr');
  if(action==='burr')assert.equal(skipped.bail.rotation.x,BAIL.fold);
  for(const [name,bone] of Object.entries(skipped.child.bones)){
    if(/^DEF-(hips|spine|neck|head|upper_arm|forearm|hand|thigh|shin|foot)/.test(name))
      assert.ok(bone.getWorldPosition(v()).distanceTo(control.child.bones[name].getWorldPosition(v()))<.002,
        `${name} recovers after skipping ${from} to ${action}`);
  }
}

// Only the age 12 early standard campaign is given the carried pail.
const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const early=game.match(/function earlyTrail\(f\)\{[^}]*\}/)[0];
const gate=game.match(/if\((cs\?\.action==='drink'.*)\)\{\s*frameDrink\(/)[1];
const carried=(family,action='drink')=>new Function('family','cs',
  `${early};return !!(${gate})`)(family,{action});
const player={campaign:true,edition:1,step:5,age:12,mode:'standard'};
assert.equal(carried(player),true);
for(const other of [{mode:'hardcore'},{age:15},{campaign:false},{edition:undefined},{done:true},{step:6}])
  assert.equal(carried({...player,...other}),false,JSON.stringify(other));
for(const action of ['burr','palm','hum','brush'])assert.equal(carried(player,action),false);

// Other ages and campaigns keep the parked pail and saddle-side child.
const parked=stage();
parked.step(2,{carry:false});
assert.ok(parked.pail.position.distanceTo(v(-.032,.066,.79))<1e-6);
assert.ok(Math.abs(parked.child.root.position.x+.49)<1e-6);
assert.equal(parked.bail.rotation.x,BAIL.fold);

// Keep the whole performance inside the existing lens both ways up.
const mark={x:0,y:0};
for(const [w,h] of [[435,640],[640,435]]){
  const camera=new T.PerspectiveCamera(w<h?60:48,w/h,.1,100);
  for(const t of [0,1,1.9,3,4.5,6,7]){
    const shot=railShot('mareCare',0,t,mark);
    frameDrink(shot,mark,false,w>h);
    const aim=v(shot.at.x,shot.y*PS,shot.at.y),c=Math.cos(shot.pitch);
    camera.position.set(Math.sin(shot.yaw)*c,Math.sin(shot.pitch),Math.cos(shot.yaw)*c).multiplyScalar(shot.dist).add(aim);
    camera.lookAt(aim);camera.updateMatrixWorld();
    live.step(t);
    for(const p of [bone('head'),bone('footL'),bone('footR'),pail.position,mare.head.localToWorld(v(0,0,.6))]){
      const q=p.clone().project(camera);
      assert.ok(Math.abs(q.x)<.95&&q.y>-.6&&q.y<.8,`in frame ${w}x${h} at ${t}: ${q.x} ${q.y}`);
    }
  }
}
console.log('rail drink passed');
