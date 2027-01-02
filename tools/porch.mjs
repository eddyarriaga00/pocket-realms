// Pose the real skinned rigs on the step, without a browser. node tools/porch.mjs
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
const {makePorch,makeLampMoth,makeReunion}=await import('../js/r3d/porch.js');
const {porchShot,eveningShot}=await import('../js/eclipse/childhood.js');
const {palmWorld}=await import('../js/r3d/grip.js');
// Exercise the production skeleton and skinned mesh without a browser image decoder.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');

const PS=.64,boards=.33;
const child=makeCharacter({age:7,style:'spiky'},true),elias=makeCharacter({age:18},true);
const seats=[[child,0,PS*(1-11*.019)*.8],[elias,.8,PS*1.04]];
const at=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
const palm=(ch,side)=>palmWorld(ch.bones['DEF-hand'+side],new T.Vector3());
const road=new T.Vector3(.1,.75,6),facing=new T.Vector3(.8,.92,0);
function sit(porch,dt=1/30,gentle=false){
  for(const [ch,x,scale] of seats){
    ch.root.scale.setScalar(scale);ch.root.rotation.set(0,0,0);ch.root.position.set(x,0,0);
    animate(ch,dt,{seated:1,speed:0,gentle,
      look:ch===child&&porch.on?porch.choice==='light'?road:facing:null});
    ch.root.updateMatrixWorld(true);
    ch.root.position.y+=boards+.15*scale-at(ch,'thighL').y;
    ch.root.updateMatrixWorld(true);
  }
  porch.apply(child,elias,boards);
  for(const [ch] of seats)ch.root.updateMatrixWorld(true);
}
function run(porch,choice,seconds,gentle=false){
  for(let i=0;i<seconds*30;i++){porch.follow(true,{choice},1/30,gentle);sit(porch,1/30,gentle)}
}
for(let i=0;i<60;i++)sit(makePorch());

const porch=makePorch();
run(porch,null,1.5);
assert.ok(palm(child,'L').distanceTo(palm(elias,'R'))>.15,'hands rest apart before the choice');
let last=palm(child,'L'),biggest=0;
for(let i=0;i<120;i++){
  porch.follow(true,{choice:'hand'},1/30,false);sit(porch);
  const next=palm(child,'L');biggest=Math.max(biggest,next.distanceTo(last));last=next;
}
assert.ok(biggest<.045,'the reach jumps '+biggest.toFixed(3));
const gap=palm(child,'L').distanceTo(palm(elias,'R'));
assert.ok(gap<.04,'palms do not meet '+gap.toFixed(3));
assert.ok(!porch.grains.visible,'flour has settled');

const flour=makePorch();
for(let i=0;i<44;i++){flour.follow(true,{flour:true},1/30,false);sit(flour)}
assert.ok(flour.grains.visible,'powder on the lifted palm');
run(flour,null,1);
assert.ok(!flour.grains.visible,'dust clears on the next page');

const falling=makePorch();
run(falling,'hand',2);
assert.ok(falling.grains.visible,'flour falls after contact');

const still=makePorch();
run(still,'hand',.1,true);
assert.ok(palm(child,'L').distanceTo(palm(elias,'R'))<.04,'reduced motion starts clasped');
assert.ok(!still.grains.visible,'no falling flour with reduced motion');

// Glove against glove, not only the two palm markers.
function glove(ch,side){
  let mesh;ch.root.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o});
  mesh.skeleton.update();
  const {skinIndex,skinWeight}=mesh.geometry.attributes,out=[];
  for(const i of new Set(mesh.geometry.index.array)){
    let best=0;for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,best))best=k;
    if(!new RegExp('(hand|f_|thumb|palm).*'+side+'$').test(mesh.skeleton.bones[skinIndex.getComponent(i,best)].name))continue;
    out.push(mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld));
  }
  return out;
}
run(porch,'hand',.1);
const theirs=glove(elias,'R');
const touch=Math.min(...glove(child,'L').map(p=>Math.min(...theirs.map(q=>p.distanceTo(q)))));
console.log('closest glove points',touch.toFixed(4));
assert.ok(touch<.012,'gloves do not touch');

// Grains carry on below the top board, where it hides them.
const sinking=makePorch(),matrix=new T.Matrix4();let lowest=Infinity;
for(let i=0;i<110;i++){
  run(sinking,'hand',1/30);
  if(!sinking.grains.visible)continue;
  for(let g=0;g<sinking.grains.count;g++){
    sinking.grains.getMatrixAt(g,matrix);
    if(matrix.getMaxScaleOnAxis()>.5)lowest=Math.min(lowest,matrix.elements[13]);
  }
}
assert.ok(lowest<boards-.02,'flour stops on the boards '+lowest.toFixed(3));

// Continue mid-reach, close the dialogue: the same motion carries on.
const skipped=makePorch();
run(skipped,'hand',.5);
let from=palm(child,'L');
skipped.follow(true,null,1/30,false);sit(skipped);
assert.ok(skipped.on&&skipped.choice==='hand','the answer is dropped with the caption');
assert.ok(palm(child,'L').distanceTo(from)<.045,'Continue jumps the hand');

// A reload has no pose to restore and begins from resting hands.
const reloaded=makePorch();
run(reloaded,'hand',1/30);
assert.ok(palm(child,'L').distanceTo(palm(elias,'R'))>.15,'reload starts clasped');

// Standing or leaving childhood lets go, and a later seat waits for a page.
skipped.follow(false,undefined,1/30,false);
assert.deepEqual([skipped.on,skipped.choice,skipped.reach,skipped.grains.visible],[false,null,0,false]);
skipped.follow(true,null,1/30,false);
assert.equal(skipped.on,false);

// The head turns to the road over several frames and ends facing it.
function headYaw(){
  const q=child.bones['DEF-head'].getWorldQuaternion(new T.Quaternion()).multiply(upright);
  const f=new T.Vector3(0,0,1).applyQuaternion(q);
  return Math.atan2(f.x,f.z);
}
const bare=makePorch();
for(let i=0;i<60;i++)sit(bare);
const upright=child.bones['DEF-head'].getWorldQuaternion(new T.Quaternion()).invert();
for(const gentle of [false,true]){
  const gazing=makePorch();
  run(gazing,null,2,gentle);
  const before=headYaw();let yaw=before,step=0;
  for(let i=0;i<60;i++){
    run(gazing,'light',1/30,gentle);
    const next=headYaw();step=Math.max(step,Math.abs(next-yaw));yaw=next;
  }
  console.log('head yaw',gentle?'reduced':'full',before.toFixed(2),'->',yaw.toFixed(2));
  assert.ok(before-yaw>.15&&Math.abs(yaw)<.2,'does not turn to the road');
  if(!gentle)assert.ok(step<.12,'head snaps '+step.toFixed(3));
  assert.ok(palm(child,'L').distanceTo(palm(elias,'R'))>.15,'looking away leaves the hands alone');
}

// Sitting closer must not push one body into the other. Arms are excluded.
function edge(ch,pick){
  let mesh;ch.root.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o});
  mesh.skeleton.update();
  const {skinIndex,skinWeight}=mesh.geometry.attributes,v=new T.Vector3(),xs=[];
  for(const i of new Set(mesh.geometry.index.array)){
    let best=0;for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,best))best=k;
    if(/arm|shoulder|hand|f_|thumb|palm/.test(mesh.skeleton.bones[skinIndex.getComponent(i,best)].name))continue;
    mesh.getVertexPosition(i,v);xs.push(v.applyMatrix4(mesh.matrixWorld).x);
  }
  return pick(...xs);
}
run(porch,'hand',.1);
const between=edge(elias,Math.min)-edge(child,Math.max);
console.log('space between bodies',between.toFixed(3));
assert.ok(between>-.01&&between<.1,'seated bodies '+between.toFixed(3));

// Heads stay clear of the captions, at the foot or at the top of the screen.
const heads=()=>[child,elias].map(ch=>[at(ch,'head'),at(ch,'head').add(new T.Vector3(0,.3*ch.root.scale.y,0))]);
for(const [w,h] of [[640,435],[435,640],[390,844]])for(const top of [false,true]){
  run(porch,'hand',.1);
  const s=porchShot(.4,0,w>h,top),camera=new T.PerspectiveCamera(w<h?60:48,w/h,.3,600);
  const y=s.y*PS,c=Math.cos(s.pitch)*s.dist;
  camera.position.set(s.at.x+Math.sin(s.yaw)*c,y+Math.sin(s.pitch)*s.dist,s.at.y+Math.cos(s.yaw)*c);
  camera.lookAt(s.at.x,y,s.at.y);camera.updateMatrixWorld();
  const screen=p=>{const q=p.clone().project(camera);return [(q.x+1)/2,(1-q.y)/2]};
  const tops=heads().map(([,crown])=>screen(crown)[1]),hands=screen(palm(elias,'R'))[1];
  const label=`${w}x${h} ${top?'top':'bottom'}: crowns ${tops.map(n=>n.toFixed(2))} hands ${hands.toFixed(2)}`;
  console.log(label);
  for(const [head,crown] of heads())for(const p of [head,crown]){
    const [u]=screen(p);assert.ok(u>.04&&u<.96,label+' cut off at the side');
  }
  // Allow four lines plus speaker and age in landscape, five in portrait.
  const captionBottom=h<w?132:177;
  assert.ok(Math.min(...tops)*h>(top?captionBottom:32),label);
  assert.ok(hands*h<(top?h-104:h*.62),label);
}
// Each saved branch starts on its own shot. The moth must only appear
// with a real lamp, and reduced motion holds a single composition.
const lamp={x:439.5,y:210.5,h:4.81},moth=makeLampMoth();
for(const wide of [false,true]){
  const shot=(i,c,t,still=false,target=lamp)=>eveningShot(.4,0,wide,i,c,t,still,target);
  assert.ok(shot(0,null,1).yaw>0&&shot(1,null,1).yaw<0);
  assert.equal(shot(1,null,2).detail,true);
  assert.equal(shot(2,null,2).detail,undefined);
  assert.equal(shot(0,'hand',1).detail,true);
  assert.equal(shot(0,'hand',3).detail,undefined);
  assert.equal(shot(0,'light',.8).action,'porch');
  assert.equal(shot(0,'light',2,false,null).action,'porch');
  for(const c of ['hand','light']){
    const first=shot(0,c,0,true),late=shot(0,c,6,true);
    assert.deepEqual({...late,elapsed:0},first);
    assert.equal(first.action,c==='hand'?'porch':'moth');
    assert.equal(first.hold,true);
  }
  const wings=moth.children.slice(1);
  assert.equal(wings[0].geometry,wings[1].geometry);
  for(let i=0;i<150;i++){
    const s=shot(0,'light',.86+i/24);
    assert.equal(s.action,'moth');
    moth.fly(s.lamp,s.mothTime);
    assert.ok(moth.position.distanceTo(new T.Vector3(lamp.x,lamp.h,lamp.y))<.6);
    assert.equal(wings[0].rotation.y,-wings[1].rotation.y);
  }
}
// The ferry marks: Elias draws them on time, and Shino's finger finds them.
const board=new T.Group(),reunion=makeReunion(board);
const first=board.getObjectByName('First print'),second=board.getObjectByName('Second print');
const idle=makePorch();
function ferry(elapsed,{point=false,still=false,drawn=false}={}){
  sit(idle);
  reunion.apply({act:'dots',elapsed,point,still,drawn},child,elias);
  for(const o of [board,child.root,elias.root])o.updateMatrixWorld(true);
  const tip=child.bones['DEF-f_index03L'].localToWorld(new T.Vector3(0,.025,0));
  return {tip,shown:[first.visible,second.visible],
    gap:tip.distanceTo(first.getWorldPosition(new T.Vector3()).add(second.getWorldPosition(new T.Vector3())).multiplyScalar(.5))};
}
assert.deepEqual(ferry(2.9).shown,[false,false]);
assert.deepEqual(ferry(3).shown,[true,false]);
assert.deepEqual(ferry(3.9).shown,[true,true]);
assert.deepEqual(ferry(0,{drawn:true}).shown,[true,true]);
const rest=ferry(3.9),pointed=ferry(3.9,{point:true});
console.log('finger to ferry marks',rest.gap.toFixed(3),'->',pointed.gap.toFixed(3));
assert.ok(pointed.gap<.08&&pointed.gap<rest.gap-.08,'the point does not reach the marks');
assert.ok(ferry(6,{point:true}).tip.distanceTo(ferry(6).tip)<.005,'the point is let go');
assert.ok(ferry(0,{point:true,still:true}).gap<.08,'reduced motion holds the point');
assert.deepEqual(ferry(2.9,{point:true,still:true}).shown,[false,false]);
console.log('porch passed');
