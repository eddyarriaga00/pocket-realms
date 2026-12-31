// The first load on the real rigs: one handle each, then a mutual lift. node tools/first-linen.mjs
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
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const warn=console.warn;console.warn=()=>{};  // The knight portrait needs a DOM.
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
await loadCharacters('models/');console.warn=warn;
const {laundryProp}=await import('../js/r3d/handcraft.js');
const {performLinen,linenMarks}=await import('../js/r3d/laundry.js');

const TS=16,PS=.64;
const P={name:'hero'},Amelia={name:'Amelia',height:.97,look:{age:16,avatar:2,relation:'Amelia',sword:false}};
const hero={age:12,avatar:1,sword:false},heroHeight=1-6*.019;
const rigs=new Map([[Amelia,makeCharacter(Amelia.look,true)],[P,makeCharacter(hero,true)]]);
const room={g:new T.Group()};
room.g.position.set(100,2,200);
const basket=laundryProp('basket');basket.scale.setScalar(1.89);
room.g.add(basket);room.g.userData.linenBasket=basket;
// An approximation of person() for a still actor in a room. The WebKit
// ward-delivery route is what checks contact through the real one.
const staged=new Set();
function person(e,look,x,y,yaw,dt,st){
  const ch=rigs.get(e),height=e===P?heroHeight:st.height;
  ch.root.scale.setScalar(PS*height*1.39);
  ch.root.position.set(x/TS,room.g.position.y+st.alt,y/TS);
  ch.root.rotation.set(st.pitch,yaw,0,'YXZ');
  const cutToMark=!staged.has(ch);staged.add(ch);
  animate(ch,dt,{speed:0,directed:true,cutToMark,talk:st.talk,look:st.look});
  ch.root.updateMatrixWorld(true);
  return {ch};
}
const palm=(e,s)=>rigs.get(e).bones['DEF-hand'+s].localToWorld(new T.Vector3(0,.09,.02));
// Find each grip in the baked mesh: only the handle bars reach past the weave.
const grips=[-1,1].map(sign=>{
  const at=basket.geometry.attributes.position,box=new T.Box3(),v=new T.Vector3();
  for(let i=0;i<at.count;i++)if(v.fromBufferAttribute(at,i).x*sign>.185)box.expandByPoint(v);
  const size=box.getSize(new T.Vector3());
  assert.ok(size.z>.11&&size.x<.03&&size.y<.03,'a handle bar '+size.toArray());
  return box.getCenter(new T.Vector3());
});
const handle=sign=>basket.localToWorld(grips[sign<0?0:1].clone());
function pose(shot,gentle){
  performLinen(shot,room,person,P,hero,{Amelia},1/60,TS,gentle);
  for(const ch of rigs.values())ch.root.updateMatrixWorld(true);
  // The weave extends .34 from the centre. Neither knee can enter it,
  // including during a fast reach before either hand has settled.
  for(const ch of rigs.values())for(const side of ['L','R']){
    const v=basket.worldToLocal(ch.bones['DEF-shin'+side].getWorldPosition(new T.Vector3())).multiply(basket.scale);
    assert.ok(Math.hypot(v.x,v.z)>.39,'knee clear of the linen '+v.toArray());
  }
  return {gaps:[palm(Amelia,'R').distanceTo(handle(-1)),palm(P,'L').distanceTo(handle(1))],
    height:basket.position.y,
    heads:[...rigs.values()].map(ch=>ch.bones['DEF-head'].getWorldPosition(new T.Vector3()).y-room.g.position.y),
    feet:[...rigs.values()].flatMap(ch=>['L','R'].map(s=>ch.bones['DEF-foot'+s].getWorldPosition(new T.Vector3()).y-room.g.position.y))};
}
for(const gentle of [false,true]){
  const shot={linen:{t:0}},log=[];
  let s;
  for(let i=0;i<180;i++){
    s=pose(shot,gentle);
    if(gentle||shot.linen.t>=.96)assert.ok(Math.max(...s.gaps)<.025,'grip on the page '+s.gaps);
    assert.equal(s.height,linenMarks.rest,'no lift before the tap');
  }
  log.push(['held',s]);
  const boots=s.feet;
  shot.linen.take={visibleTime:0};
  let last=s.height;
  for(let t=0;t<=1.6;t+=1/60){
    shot.linen.take.visibleTime=t;s=pose(shot,gentle);
    assert.ok(Math.max(...s.gaps)<.025,'grip through the lift '+t+' '+s.gaps);
    assert.ok(s.height>=last&&(gentle||s.height-last<.012),'smooth rise');last=s.height;
  }
  log.push(['lifted',s]);
  // Ankles keep their standing height (the idle clip rocks them by .03).
  for(const h of [...boots,...s.feet])assert.ok(h>.085&&h<.14,'boots stay on the boards '+h);
  assert.equal(s.height,linenMarks.rest+linenMarks.lift);
  console.log(gentle?'calm':'moving',JSON.stringify(log,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
}
// A tap on the very first frame still reaches before it lifts.
{
  const shot={linen:{t:0,take:{visibleTime:0}}};
  for(let t=0;t<=1.6;t+=1/60){
    shot.linen.take.visibleTime=t;
    const s=pose(shot,false);
    if(t>=.3)assert.ok(Math.max(...s.gaps)<.025,'fast tap '+t+' '+s.gaps);
    else assert.equal(s.height,linenMarks.rest);
  }
}
// Both walk in from a few steps back, turn, then reach. An early tap hurries them.
for(const early of [false,true]){
  const shot={linen:{t:0,walk:true}},spot=ch=>ch.root.position.clone();
  pose(shot,false);
  const from=[...rigs.values()].map(spot);
  if(early)shot.linen.take={visibleTime:0};
  let last=from;
  for(let i=1;i<=140;i++){
    if(early)shot.linen.take.visibleTime=Math.min(1.6,i/60);
    const s=pose(shot,false),at=[...rigs.values()].map(spot);
    at.forEach((p,j)=>assert.ok(Math.hypot(p.x-last[j].x,p.z-last[j].z)<(early?.07:.02),'no jump to the basket'));
    last=at;
    if(i===140)assert.ok(Math.max(...s.gaps)<.025,'grip after the walk '+s.gaps);
  }
  last.forEach((p,j)=>assert.ok(Math.abs(p.z-from[j].z-.6)<.02,'walked the whole way'));
}
{
  const shot={linen:{t:0,walk:true}};pose(shot,true);
  const z=[...rigs.values()].map(ch=>ch.root.position.z);
  assert.ok(z.every(v=>Math.abs(v-room.g.position.z-linenMarks.z)<.01),'reduced motion starts on the mark');
}
console.log('First linen on live rigs: ok');
