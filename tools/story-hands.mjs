// The palm road and the welcome home on the real rigs. node tools/story-hands.mjs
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
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();const warn=console.warn;console.warn=()=>{};  // The knight portrait needs a DOM.
await loadCharacters('models/');console.warn=warn;
const {makeDeeds}=await import('../js/r3d/deeds.js');
const {shoreDeeds:offer,DEEDS,DOORSTEP,inviteWalk,deedPose,palmKneel}=await import('../js/eclipse/deeds.js');
const {CHILD,SCALE}=await import('../js/eclipse/childhood.js');
console.warn=warn;

// The offer lands on the line that describes it, with or without added pages.
const shore=CHILD.find(b=>b.eastBank),home=CHILD.find(b=>b.leadHome);
assert.match(shore.lines[1][2],/draws a road across my palm/);
assert.deepEqual(offer(shore,shore.lines),{1:'palm'});
assert.deepEqual(offer(shore,[['river','Elias','hare'],...shore.lines]),{2:'palm'});
assert.deepEqual(offer(home,home.lines),{0:'invite'});
assert.equal(deedPose({id:'palm',pending:true,t:3}),0);
for(const id of ['palm','invite'])assert.equal(deedPose({id,t:0},true),DEEDS[id].still);

const PS=.64;
const hero=makeCharacter({age:8,avatar:1},true),elias=makeCharacter({age:18,avatar:1,relation:'Elias'},true);
const scene=new T.Scene(),deeds=makeDeeds(scene),{marks}=deeds.story;
const at=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
const hands=()=>[hero,elias].flatMap(ch=>['L','R'].map(s=>ch.bones['DEF-hand'+s].scale.toArray()));
function stand(ch,scale,x,z,yaw,st){
  ch.root.scale.setScalar(scale);ch.root.position.set(x,0,z);ch.root.rotation.set(0,yaw,0);
  animate(ch,1/30,{speed:0,directed:true,...st});ch.root.updateMatrixWorld(true);
}
function pose(t,gentle){
  stand(hero,PS*SCALE[8],0,0,0);stand(elias,PS*1.04,0,.47,Math.PI,{kneel:palmKneel({id:'palm',t},gentle)});
  deeds.apply({id:'palm',t},{hero,elias},gentle);
  scene.updateMatrixWorld(true);hero.root.updateMatrixWorld(true);elias.root.updateMatrixWorld(true);
}
// Inspect the shipped skinned gloves, including the age-specific arm scale.
function glove(ch,s){
 const verts=[];
 ch.root.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  const {skinWeight:w,skinIndex:b}=m.geometry.attributes;
  const re=new RegExp('(hand|thumb|f_).*'+s+'$');
  for(let i=0;i<w.count;i++)if([0,1,2,3].some(j=>w.getComponent(i,j)>.2&&re.test(m.skeleton.bones[b.getComponent(i,j)].name)))verts.push([m,i]);
 });
 return verts;
}
const own=glove(hero,'R'),his=glove(elias,'R');
function closest(verts,pt){
 let dist=99,near;const v=new T.Vector3();
 for(const [m,i] of verts){
   m.getVertexPosition(i,v);m.localToWorld(v);
   if(v.distanceTo(pt)<dist){dist=v.distanceTo(pt);near=v.clone()}
 }
 return near;
}
const before=hands();
function touch(){
  // The last revealed ring of the trace should meet both gloves.
  const i=Math.floor(marks.geometry.drawRange.count/30);
  const v=marks.localToWorld(marks.geometry.parameters.path.getPointAt(i/28));
  const a=closest(own,v),b=closest(his,v);
  assert.ok(a.distanceTo(v)<.014,'missed the offered glove '+a.distanceTo(v));
  assert.ok(b.distanceTo(v)<.014,'missed the tracing glove '+b.distanceTo(v));
  assert.ok(a.distanceTo(b)<.016,'hands separated '+a.distanceTo(b));
  return v;
}
let last,count=0,travel=0,end;
for(let t=0;t<=DEEDS.palm.seconds;t+=1/30){
  pose(t);
  const u=t/DEEDS.palm.seconds;
  if(u>.3&&u<.85){
    const point=touch();count++;
    end=point;if(last)travel+=point.distanceTo(last);
    if(last)assert.ok(point.distanceTo(last)<.012,'jump');
    last=point;
  }
  assert.deepEqual(hands(),before);
}
assert.ok(count>80&&travel>.029,'the stroke travels');
assert.ok(marks.geometry.drawRange.count===marks.geometry.index.count,'the road stays drawn');
assert.ok(hero.root.position.distanceTo(elias.root.position)>.4,'bodies overlap');
assert.ok(at(elias,'head').distanceTo(at(hero,'head'))>.2,'heads collide');
// He goes down without sinking or floating, and takes his hands back after.
let knees=at(elias,'shinR').y,drop=0;
for(let t=0;t<=1;t+=1/30){
  pose(t);
  const y=Math.min(at(elias,'shinL').y,at(elias,'shinR').y),feet=Math.min(at(elias,'footL').y,at(elias,'footR').y);
  if(t){drop=Math.max(drop,Math.abs(y-knees));assert.ok(feet>-.03&&feet<.14&&y>.03,'kneel leaves the ground at '+t.toFixed(2)+' '+feet+' '+y)}
  knees=y;
}
assert.ok(drop<.06,'kneel snaps '+drop);
pose(DEEDS.palm.seconds);
assert.ok(closest(his,end).distanceTo(end)>.08,'tracing hand did not withdraw');
pose(0,true);
assert.equal(marks.geometry.drawRange.count,marks.geometry.index.count);
const held=touch();
pose(3,true);
assert.ok(touch().distanceTo(held)<.02,'reduced motion holds still');
// Continue, Skip or a closed page at any moment gives every hand back.
for(let t=0;t<=DEEDS.palm.seconds;t+=.7){
  pose(t);deeds.apply(null);
  assert.deepEqual(hands(),before);assert.ok(!marks.visible);
}

// Elias walks toward the door and past the child, who has stepped off his line.
const from={x:441.22,y:203.63},aside=new T.Vector3(DOORSTEP.aside[0],0,DOORSTEP.aside[1]);
const door=new T.Vector3(DOORSTEP.threshold[0],0,DOORSTEP.threshold[1]-.8);
assert.deepEqual(inviteWalk(from,0),from);
assert.deepEqual(inviteWalk(from,1),{x:DOORSTEP.threshold[0],y:DOORSTEP.threshold[1]});
assert.ok(inviteWalk(from,1).y>201.9,'short of the door');
assert.ok(!DEEDS.palm.lasts&&DEEDS.invite.lasts);
// The whole walk stays in front of the shipped cottage, porch posts and all.
const front=199.5+new T.Box3().setFromObject((await new GLTFLoader().loadAsync('models/eclipse/cottage.glb')).scene).max.z;
assert.ok(Math.min(from.y,DOORSTEP.threshold[1],DOORSTEP.aside[1])-.15>front,'walks into the cottage '+front);
for(const gentle of [false,true])for(let t=0;t<=DEEDS.invite.seconds;t+=1/15){
  const deed={id:'invite',t},e=inviteWalk(from,deedPose(deed,gentle));
  stand(hero,PS*SCALE[8],439.97,203.45,Math.PI/2);stand(elias,PS*1.04,e.x,e.y,Math.PI);
  deeds.apply(deed,{hero,elias,at:door,aside},gentle);scene.updateMatrixWorld(true);
  assert.ok(Math.hypot(hero.root.position.x-e.x,hero.root.position.z-e.y)>.6,'Elias walks into the child');
}
assert.ok(hero.root.position.distanceTo(aside)<1e-6,'stepped aside, hand held out');
const hand=at(hero,'handL').sub(hero.root.position).setY(0).normalize();
assert.ok(hand.dot(door.clone().sub(hero.root.position).normalize())>.5,'the hand shows him in');
assert.equal(marks.visible,false);
deeds.apply(null);assert.deepEqual(hands(),before);
console.log('Palm contact, the walk home and cleanup hold.');
