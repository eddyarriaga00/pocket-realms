// The Arlen home scenes: the real director, rig builder and characters. node tools/arlen-family.mjs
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
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})};
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const warn=console.warn;console.warn=()=>{};
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
await loadCharacters('models/');console.warn=warn;
const {makeArlen}=await import('../js/r3d/arlen.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {arlenShot}=await import('../js/eclipse/director.js');

const TS=16,DT=1/60;
const family={Elena:[1,5],Daniel:[1.02,6],Lily:[.72,4]};
function stage(age,hero){
  const P={x:hero[0]*TS,y:hero[1]*TS},pl={age,avatar:1,sword:false},seen={};
  const cast={};
  for(const [name,[height,avatar]] of Object.entries(family))
    cast[name]={name,height,look:{age:name==='Lily'?12:18,avatar,relation:name,sword:false}};
  const rigs=new Map();
  function person(e,look,x,y,yaw,dt,st){
    let c=rigs.get(e);
    if(!c)rigs.set(e,c={ch:makeCharacter(look,true),name:e===P?'hero':e.name});
    const r=c.ch.root,speed=c.seen?Math.hypot(x/TS-r.position.x,y/TS-r.position.z)/dt:0;
    r.scale.setScalar(.64*(e===P?1-(18-pl.age)*.019:e.height));
    r.position.set(x/TS,st.alt||0,y/TS);r.rotation.y=yaw;
    animate(c.ch,dt,{speed:st.still?0:speed*.8/.64,cutToMark:!c.seen,seated:st.seated,hands:false,directed:true,pitch:st.pitch});
    r.updateMatrixWorld(true);c.seen=seen[c.name]=true;
    return c;
  }
  const home=makeArlen(new T.Scene(),person,cast,()=>0,TS);
  const read=()=>{
    const out={};
    for(const c of rigs.values()){
      c.ch.root.updateMatrixWorld(true);
      out[c.name]={p:c.ch.root.position.clone(),yaw:c.ch.root.rotation.y,
        R:palmWorld(c.ch.bones['DEF-handR'],new T.Vector3()).clone(),
        L:palmWorld(c.ch.bones['DEF-handL'],new T.Vector3()).clone()};
    }
    return out;
  };
  return {P,pl,home,read,rigs,play(shot){home.play(shot,P,pl,DT);return read()},
    // world3d draws the hero at the saved position once a scene closes.
    world(){person(P,pl,P.x,P.y,0,DT,{still:true})}};
}

const scenes={
  cuffs:{age:12,hero:[414.5,196.5],pages:(f)=>[0,1].map(i=>[f,'cuffs',i]),
    f:{campaign:true,dawn:{},step:13,age:12,seen:{safeRoad:true},interlude:true,dialogueStop:'cuffs'}},
  place:{age:15,hero:[416.6,199.7],pages:(f)=>[0,1,2].map(i=>[f,'place',i]),
    f:{campaign:true,dawn:{},step:13,age:15,seen:{safeRoad:true,cuffs:'green'},interlude:true,dialogueStop:'place'}}
};
for(const answer of ['accept','time','elias']){
  const f={campaign:true,dawn:{},step:14,age:15,seasons:true,family:answer,seen:{place:true,cuffs:'blue'}};
  scenes[answer]={age:15,hero:[416.4,199],f,pages:()=>[0,1,2].map(i=>[f,undefined,i])};
}

const gap=(a,b)=>Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z);
// Every frame: nobody jumps, spins or walks through somebody else, and no hand snaps.
function follow(label,was,now,seated){
  for(const [name,n] of Object.entries(now)){
    const w=was?.[name];
    if(!w)continue;
    assert.ok(gap(w,n)<=1.5*DT+1e-6,label+' '+name+' popped '+gap(w,n));
    const turn=Math.abs(Math.atan2(Math.sin(n.yaw-w.yaw),Math.cos(n.yaw-w.yaw)));
    assert.ok(turn<=6*DT+1e-6,label+' '+name+' spun '+turn);
    for(const s of 'LR')assert.ok(n[s].distanceTo(w[s])<.075,label+' '+name+' '+s+' hand snapped '+n[s].distanceTo(w[s]));
  }
  const names=Object.keys(now);
  if(!seated)for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)
    assert.ok(gap(now[names[i]],now[names[j]])>.27,label+' '+names[i]+' walked through '+names[j]+' '+gap(now[names[i]],now[names[j]]));
}

// Both an unhurried read and Continue pressed almost at once.
for(const [name,scene] of Object.entries(scenes))for(const hold of [5.5,.35])for(const wide of [true,false]){
  const s=stage(scene.age,scene.hero),table=scene.f.step===14;
  let was,first;
  scene.pages(scene.f).forEach(([f,part,index],page)=>{
    for(let i=0;i<hold*60;i++){
      const shot=arlenShot(f,part,index,i*DT,false,wide,true);
      assert.ok(shot,name+' page '+index);
      const now=s.play(shot);
      first??=now;
      follow(`${name}/${index}@${(i*DT).toFixed(2)} hold ${hold}`,was,now,table);
      was=now;
    }
  });
  assert.equal(Object.keys(was).length,table?3:Object.keys(was).length);
  if(hold>1){
    const walkers=Object.keys(first).filter(k=>gap(first[k],was[k])>.3);
    assert.ok(walkers.length>=(table?3:name==='cuffs'?2:2),name+' entrances '+walkers);
  }
}

// Visible contact once everyone has arrived.
function settle(name,index,t=1.9,still=false){
  const scene=scenes[name],s=stage(scene.age,scene.hero);
  const [f,part]=scene.pages(scene.f)[index];
  // Get there through the earlier pages, as a player would.
  for(let p=0;p<=index;p++)for(let i=0,end=p<index?330:t*60;i<=end;i++)
    s.play(arlenShot(f,part,p,i*DT,still,true,true));
  return s.read();
}
const touch=(a,b,max,label)=>assert.ok(a.distanceTo(b)<max,label+' '+a.distanceTo(b).toFixed(3));
{
  let c=settle('cuffs',0);touch(c.hero.R,c.Elena.R,.13,'Elena takes the cuff');
  c=settle('cuffs',1);touch(c.hero.R,c.Lily.R,.13,'Lily takes the cuff');
  assert.ok(gap(c.hero,c.Elena)>gap(c.hero,c.Lily)+.2,'Elena steps back for Lily');
  c=settle('place',0);touch(c.hero.R,c.Lily.R,.13,'the last inch');
  c=settle('place',1);touch(c.Elena.L,c.Elena.R,.09,'Elena holds her hands while she asks');
  assert.ok(c.hero.R.distanceTo(c.Elena.L)>.15,'The hero is left to decide');
  c=settle('place',2,3);touch(c.hero.R,c.Elena.L,.13,'Elena squeezes');touch(c.hero.R,c.Elena.R,.13,'from beneath');
  const joy=settle('accept',1,2.2),grief=settle('elias',1,2.2),wait=settle('time',1,2.2);
  touch(joy.Elena.L,joy.Elena.R,.09,'delight clasps');
  assert.ok(grief.Elena.L.distanceTo(grief.Elena.R)>.14,'grief covers her heart with one hand');
  assert.ok(grief.Elena.L.y>grief.Elena.R.y+.08);
  assert.ok(wait.Elena.L.distanceTo(joy.Elena.L)>.14,'time puts the form away');
  touch(grief.hero.R,grief.Daniel.L,.2,'Daniel touches the cuff');
}

// Continue pressed almost at once: each handoff still lands, and stays landed.
for(const [name,holds] of [['cuffs',[[1,'Lily','R']]],['place',[[2,'Elena','L']]]]){
  const scene=scenes[name],s=stage(scene.age,scene.hero);
  for(const [f,part,page] of scene.pages(scene.f)){
    const held=holds.find(h=>h[0]===page);
    for(let i=0;i<(held?330:20);i++){
      const c=s.play(arlenShot(f,part,page,i*DT,false,true,true));
      if(held&&i>=170)touch(c.hero.R,c[held[1]][held[2]],.13,name+' after rapid Continue at '+(i*DT).toFixed(2));
    }
  }
}

// Thumbs, not just palms, stay on their own prints for as long as they show.
{
  const scene=scenes.accept,s=stage(15,scene.hero),f=scene.f,seen=new Set(),tip=new T.Vector3();
  for(let i=0;i<200;i++)s.play(arlenShot(f,undefined,0,i*DT,false,true,true));
  for(let i=0;i<330;i++){
    s.play(arlenShot(f,undefined,1,i*DT,false,true,true));
    const prints=[];s.home.traverse(o=>{if(o.name==='Thumbprint'&&o.visible)prints.push(o.position)});
    for(const c of s.rigs.values()){
      const k=c.name==='hero'?0:c.name==='Daniel'?1:-1;
      // Each press finishes a moment after its print first shows.
      if(k<0||i*DT<[2.75,3.45][k])continue;
      assert.ok(prints[k],c.name+' print missing');
      c.ch.bones[k?'DEF-thumb03L':'DEF-thumb03R'].getWorldPosition(tip);
      touch(tip,prints[k],.05,c.name+' thumbprint at '+(i*DT).toFixed(2));seen.add(c.name);
    }
  }
  assert.equal(seen.size,2);
}

// Reduced motion opens on the finished marks, for every page.
for(const [name,scene] of Object.entries(scenes))scene.pages(scene.f).forEach(([f,part,index])=>{
  const s=stage(scene.age,scene.hero);
  const one=s.play(arlenShot(f,part,index,0,true,true,true));
  const later=s.play(arlenShot(f,part,index,4,true,true,true));
  for(const who of Object.keys(one))assert.ok(gap(one[who],later[who])<1e-6,name+' reduced motion '+who);
});

// Leave, return, and resume on a later page: walk in again, never from the old mark.
{
  const s=stage(12,[414.5,196.5]),f=scenes.cuffs.f,shot=(t)=>arlenShot(f,'cuffs',1,t,false,true,true);
  let now=s.play(shot(0));
  assert.ok(Math.abs(now.hero.p.x-414.5)<.35,'the hero starts where the player stood: '+now.hero.p.x);
  for(let i=1;i<240;i++)now=s.play(shot(i*DT));
  assert.ok(now.hero.p.x>416.3);
  const mark=now.hero.p.x;
  now=s.play(shot(4));
  assert.ok(Math.abs(now.hero.p.x-mark)<1e-6,'a held page stays put');
  s.world();
  now=s.play(shot(0));
  assert.ok(now.hero.p.x<415,'walks in again after the world had the hero');
}

// Presentation only: nothing is written to the save or the player.
{
  const scene=scenes.elias,before=JSON.stringify(scene.f),s=stage(15,scene.hero),at=JSON.stringify(s.P);
  for(const [f,part,index] of scene.pages(scene.f))for(const mode of ['standard','hardcore'])
    s.play(arlenShot({...f,mode},part,index,1,false,false,true));
  assert.equal(JSON.stringify(scene.f),before);
  assert.equal(JSON.stringify(s.P),at);
}
console.log('Arlen family scenes: ok');
