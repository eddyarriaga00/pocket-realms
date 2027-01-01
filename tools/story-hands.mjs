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
const {cottageSite,porchTread,porchRise}=await import('../js/eclipse/cottage-place.js');
const {homecomingShot,asideSteps,footfalls}=await import('../js/eclipse/deeds.js');
const {plantSteps}=await import('../js/r3d/story-hands.js');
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
const stood=(u,[x,y])=>{const p=inviteWalk(from,u);assert.ok(Math.hypot(p.x-x,p.y-y)<1e-6,'walk ends '+p.x+' '+p.y)};
stood(0,[from.x,from.y]);stood(1,DOORSTEP.threshold);
assert.ok(inviteWalk(from,1).y>201.9,'short of the door');
assert.ok(!DEEDS.palm.lasts&&DEEDS.invite.lasts);
// The whole walk stays in front of the shipped cottage, porch posts and all.
// The drawn door frame and porch posts reach 1.82 house units forward of the middle.
const front=cottageSite.z+1.82*cottageSite.scale.z;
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
// The porch stones under the boots, heights measured from the cottage floor.
const surface=(x,z)=>porchTread(x,z)??-cottageSite.floor;
for(const [z,top] of [[201.9,0],[202.28,-.02],[202.65,-.19],[203.01,-.42],[203.37,-.68]])
  assert.ok(Math.abs(porchTread(440.5,z)-top)<.03,'tread at '+z+' '+porchTread(440.5,z));
assert.equal(porchTread(440.5,203.63),null);
const mark={x:439.97,y:203.45};
// The camera from the game, with its 48 degree lens.
const shot={at:{x:0,y:0}},lens=new T.PerspectiveCamera(48,1,.3,600);
const ground=porchRise(mark.x,mark.y)-cottageSite.floor;
function frame(u,near,w,h){
  homecomingShot(shot,u,near,w>h);
  lens.aspect=w/h;lens.updateProjectionMatrix();
  const y=ground+shot.y*PS,flat=Math.cos(shot.pitch)*shot.dist;
  lens.position.set(shot.at.x+Math.sin(shot.yaw)*flat,y+Math.sin(shot.pitch)*shot.dist,shot.at.y+Math.cos(shot.yaw)*flat);
  lens.lookAt(shot.at.x,y,shot.at.y);lens.updateMatrixWorld();
}
const steps=footfalls(),crown=new T.Vector3();
function soles(ch,s){
  const out=[];
  ch.root.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    const {skinWeight:w,skinIndex:b}=m.geometry.attributes,re=new RegExp('(foot|toe).*'+s+'$');
    for(let i=0;i<w.count;i++)if([0,1,2,3].reduce((n,j)=>n+(re.test(m.skeleton.bones[b.getComponent(i,j)].name)?w.getComponent(i,j):0),0)>.6)out.push([m,i]);
  });
  return out;
}
const boots={Elias:{L:soles(elias,'L'),R:soles(elias,'R')},child:{L:soles(hero,'L'),R:soles(hero,'R')}},vv=new T.Vector3();
const old=PS*1.04,young=PS*SCALE[8];
let was=null,worst=0,eye=null;
const gaps={};
for(let i=0;i<=240;i++){
  const u=i/240,e=inviteWalk(from,u);
  stand(elias,old,e.x,e.y,e.yaw);plantSteps(elias,e,surface);
  asideSteps(mark,1.49,u,steps);
  stand(hero,young,steps.x,steps.y,steps.yaw);plantSteps(hero,steps,surface);
  scene.updateMatrixWorld(true);elias.root.updateMatrixWorld(true);hero.root.updateMatrixWorld(true);
  const now=[];
  for(const [ch,plan,rig] of [[elias,e,'Elias'],[hero,steps,'child']])for(const side of ['L','R']){
    const f=plan[side],p=at(ch,'foot'+side),lift=p.y-surface(f.x,f.y);
    now.push(p,ch.root.position.clone());
    let deep=9;
    for(const [m,k] of boots[rig][side]){m.getVertexPosition(k,vv);m.localToWorld(vv);deep=Math.min(deep,vv.y-surface(vv.x,vv.z))}
    assert.ok(deep>-.015,rig+' '+side+' boot enters the stone at '+u.toFixed(3)+' '+deep.toFixed(3));
    // A bearing boot stays on its stone. Neither one ever dips into it.
    if(!f.s){
      assert.ok(lift>-.015&&lift<.14,rig+' '+side+' sinks or floats at '+u.toFixed(3)+' '+lift);
      assert.ok(Math.hypot(p.x-f.x,p.z-f.y)<.07,rig+' '+side+' slides at '+u.toFixed(3));
    }else assert.ok(p.y-Math.min(surface(f.x0,f.y0),surface(f.x1,f.y1))>-.015,rig+' swings through a step at '+u.toFixed(3));
  }
  for(const [ch,rig] of [[elias,'Elias'],[hero,'child']]){
    const a=at(ch,'footL'),b=at(ch,'footR');
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.1,rig+' crosses their feet at '+u.toFixed(3));
    const cloud=side=>boots[rig][side].filter((_,i)=>!(i%5)).map(([m,k])=>{m.getVertexPosition(k,vv);return m.localToWorld(vv).clone()});
    const left=cloud('L'),right=cloud('R');
    let gap=9;
    for(const p of left)for(const q of right)gap=Math.min(gap,p.distanceTo(q));
    gaps[rig]=Math.min(gaps[rig]??9,gap);
  }
  if(was)now.forEach((p,k)=>worst=Math.max(worst,p.distanceTo(was[k])));
  was=now;
  for(const [w,h] of [[640,435],[435,640]]){
    frame(u,0,w,h);
    if(w===640){if(eye)assert.ok(lens.position.distanceTo(eye)<.06,'the camera jumps at '+u);eye=lens.position.clone()}
    for(const near of [0,1]){
      if(near&&u<1)continue;
      frame(u,near,w,h);
      for(const ch of [elias,hero])for(const name of ['head','handL','handR','footL','footR']){
        crown.copy(at(ch,name));if(name==='head')crown.y+=.22;
        crown.project(lens);
        const x=(crown.x+1)/2*w,y=(1-crown.y)/2*h;
        // Under the longest captions, above the action footer.
        assert.ok(x>12&&x<w-12&&y>(name==='head'?72:95)&&y<h-(name.startsWith('foot')?40:60),
          name+' leaves the picture at '+u.toFixed(3)+' '+w+' '+Math.round(x)+','+Math.round(y));
      }
    }
  }
}
assert.ok(gaps.Elias>.01&&gaps.child>.01,'boots touch '+JSON.stringify(gaps));
// The finished pose with its gestures: the hand showing him in, then his bow over his heart.
const threshold=new T.Vector3(DOORSTEP.threshold[0],0,DOORSTEP.threshold[1]-.8),arrived=inviteWalk(from,1);
let resting;
for(const bow of [0,.5,1]){
  for(let i=0;i<45;i++)animate(elias,1/30,{speed:0,directed:true,chore:bow?{work:'thanks',beat:.6}:null});
  elias.root.position.set(arrived.x,0,arrived.y);elias.root.rotation.set(.22*bow,arrived.yaw,0,'YXZ');
  plantSteps(elias,arrived,surface);
  stand(hero,young,mark.x,mark.y,1.49);
  deeds.apply({id:'invite',t:DEEDS.invite.seconds},{hero,elias,at:threshold,aside,surface});
  scene.updateMatrixWorld(true);elias.root.updateMatrixWorld(true);hero.root.updateMatrixWorld(true);
  const chest=Math.min(...['L','R'].map(s=>at(elias,'hand'+s).distanceTo(at(elias,'spine003'))));
  if(!bow)resting=chest;
  else assert.ok(chest<resting-.05,'no hand comes to his heart '+chest+' '+resting);
  for(const [w,h] of [[640,435],[435,640]])for(const near of [0,1]){
    frame(1,near,w,h);
    for(const ch of [elias,hero])for(const name of ['head','handL','handR']){
      crown.copy(at(ch,name));if(name==='head')crown.y+=.22;
      crown.project(lens);
      const x=(crown.x+1)/2*w,y=(1-crown.y)/2*h;
      assert.ok(x>12&&x<w-12&&y>(name==='head'?72:95)&&y<h-60,'gesture leaves the picture: '+name+' '+bow+' '+w);
    }
  }
}
deeds.apply(null);
assert.ok(worst<.075,'a boot or hip jumps '+worst);
console.log('Palm contact, the walk home and cleanup hold.');
