// Real instance transforms and ring state, without a canvas or a running save.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true};
  return next(id,ctx);
}});
const T=await import('three');
const {bootprints}=await import('../js/r3d/bootprints.js');
const {GRASS,WATER}=await import('../js/world.js');
const ctx=new Proxy({},{get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
globalThis.Path2D=class {};
let echoTrail=false,heard=0;
let samples=0,tile=GRASS;
const slope=(x,z)=>.31*x-.21*z;
const tracks=bootprints((x,z)=>{samples++;return slope(x/16,z/16)});
const p={x:446*16,y:289*16,moving:true},f={step:0,campaign:true,edition:1};
const left=new T.Object3D(),right=new T.Object3D(),m=new T.Matrix4();
const rig={bones:{'DEF-footL':left,'DEF-footR':right}};
for(const foot of [left,right]){foot.rotation.x=-Math.PI/2;foot.scale.setScalar(.54)}
const world={tileAt:()=>tile};
function tick(phase,dt=.033,rain=false){
  left.position.set(p.x/16-.08,0,p.y/16);right.position.set(p.x/16+.08,0,p.y/16);
  rig.stridePhase=phase;
  tracks.userData.tracks(p,f,rig,{asElias:true,echoTrail},f.step===5?1:0,rain,dt,null,world,()=>heard++);
}
function walk(steps){
  for(let i=0;i<steps;i++){p.y-=5;tick(i%2?.75:.25)}
}
tick(.9);walk(2);
assert.equal(tracks.count,2);
for(let i=0;i<2;i++){
  tracks.getMatrixAt(i,m);
  assert.equal(tracks.geometry.attributes.mark.getX(i),i?-1:1);
  for(const x of [-.055,.055])for(const z of [-.108,.108]){
    const point=new T.Vector3(x,0,z).applyMatrix4(m);
    assert.ok(Math.abs(point.y-slope(point.x,point.z)-.012)<.0001);
  }
}
const old=samples;
p.moving=false;walk(5);p.moving=true;
p.y+=160;tick(.25);
for(const key of ['swim','jT','riding','dead','board','pk','sit']){p[key]=true;walk(2);delete p[key]}
tile=WATER;walk(2);tile=GRASS;
assert.equal(samples,old,'no idle or invalid terrain samples');
assert.equal(tracks.count,2);
walk(82);assert.equal(tracks.count,48);
p.moving=false;tick(.3,19);assert.equal(tracks.count,0,'tracks fade out');
f.step=5;f.winter={index:10};tick(.3);assert.equal(tracks.count,44);
const memory=tracks.instanceMatrix.array.slice(0,44*16);
p.moving=true;walk(120);assert.equal(tracks.count,92);
assert.deepEqual(tracks.instanceMatrix.array.slice(0,44*16),memory);
p.moving=false;tick(.3,60);assert.equal(tracks.count,44);
tracks.userData.clear();assert.equal(tracks.count,0);assert.equal(tracks.visible,false);
// The echo leaves two distinct delayed marks. Its final footstep sounds
// once on stopping, and cannot follow Elias into the next scene.
f.step=0;p.moving=true;echoTrail=true;tick(.75);walk(2);
assert.equal(tracks.count,4);
const marks=tracks.geometry.attributes.mark;
assert.equal(Math.abs(marks.getX(1)),2);
assert.ok(Math.abs(marks.getY(1)-marks.getY(0)-.52)<.001);
p.moving=false;tick(.25,.6);tick(.25,.6);assert.equal(heard,1);
p.moving=true;walk(2);echoTrail=false;p.moving=false;tick(.25,.7);assert.equal(heard,1);
tick(.25,.1,true);p.moving=true;p.y-=4;tick(.75,.1,true);assert.equal(tracks.count,1);
p.moving=false;tick(.5,10,true);assert.equal(tracks.count,0);
console.log('Sole placement, slopes, gait, idle, water, fading, winter journeys and delayed Hunter tracks passed.');
