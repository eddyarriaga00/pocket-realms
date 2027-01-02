// Scratches, paws and high fives on the real hero and animal rigs. node tools/pet-care.mjs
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
// Exercise the production skeleton and skinned mesh without a browser image decoder.
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
await loadCharacters('models/');
const {companionModel}=await import('../js/r3d/companions.js');
const {createPetCare,startCare,stepCare,careReach}=await import('../js/r3d/pet-care.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {cottagePets,companion}=await import('../js/eclipse/trail-life.js');

// Timing, range and interruption.
const dt=1/30,near={blocked:false,moving:false,distance:.56,gentle:false};
function run(care,entry,seconds,state=near){
  const weights=[];
  for(let i=0;i<Math.round(seconds/dt);i++){
    entry.response=Math.max(0,entry.response-dt);
    weights.push(stepCare(care,dt,state));
  }
  return weights;
}
const begin=(action='pet')=>{
  const entry={reaction:action,response:2.4,sitting:true},care=createPetCare();
  startCare(care,entry,action);
  return {care,entry};
};
{
  const {care,entry}=begin(),weights=run(care,entry,2.5);
  assert.ok(weights[0]<.05&&Math.max(...weights)>.99,'eases in and holds');
  assert.ok(weights.every((w,i)=>!i||Math.abs(w-weights[i-1])<.13),'no jumps');
  assert.equal(weights.at(-1),0);
  assert.equal(care.entry,null,'finished care lets go');
}
{
  const {care,entry}=begin('trick');run(care,entry,1);
  const out=run(care,entry,.4,{...near,moving:true});
  assert.ok(out[0]>.5&&out.at(-1)===0,'moving releases over a few frames');
  assert.equal(entry.response,0,'pet releases too');
  assert.ok(run(care,entry,.5).every(w=>!w),'and does not take it up again');
}
{
  const {care,entry}=begin();run(care,entry,1);
  assert.equal(run(care,entry,dt,{...near,blocked:true})[0],0,'a fight drops it at once');
  assert.equal(care.entry,null);
}
for(const distance of [.2,.44,.69,1.3]){
  const {care,entry}=begin();
  assert.ok(run(care,entry,2.4,{...near,distance}).every(w=>!w),'out of range '+distance);
}
{
  const {care,entry}=begin();entry.sitting=false;
  assert.ok(run(care,entry,.3).every(w=>!w),'waits for the animal to settle');
  const slow=begin(),quick=begin();
  assert.ok(run(quick.care,quick.entry,.3,{...near,gentle:true}).at(-1)>.99);
  assert.ok(run(slow.care,slow.entry,.3).at(-1)<.6);
}
for(const action of ['feed','brush','play','find']){
  const {care}=begin();
  startCare(care,{response:2.4,reaction:action},action);
  assert.equal(care.entry,null,action+' keeps its own pose');
}

// A waiting or at-home companion must never silently change its saved order.
for(const order of ['stay','home','follow']){
  const bonds={dog:{adopted:true,order,level:2,day:1,signal:'tap'}};
  if(order==='stay')bonds.dog.waitAt=[.58,0];
  const start=structuredClone(bonds);
  const entry={owner:bonds,route:['dog','dog'],pose:{},ox:0,oz:0,patience:0,clear:()=>true,
    reaction:'trick',sideAngle:Math.PI/2,response:2.4};
  const care=createPetCare();startCare(care,entry,'trick');
  let contact=false;
  for(let i=0;i<128;i++){
    // The game lays down the base patrol before applying the local offset.
    entry.pose.x=1.95;entry.pose.z=0;
    companion(entry,'dog',0,0,true,dt,bonds,1);
    const distance=Math.hypot(entry.pose.x,entry.pose.z);
    const weight=stepCare(care,dt,{...near,distance});
    if(!entry.sitting&&i<6)assert.equal(entry.response,2.4,'walk up before the paw rises');
    if(weight>.95)contact=true;
  }
  assert.ok(contact,order+' gets a turn');
  assert.equal(care.entry,null);
  assert.deepEqual(bonds,start);
}
{
  const {care,entry}=begin('trick');
  entry.sitting=false;
  run(care,entry,4.2,{...near,distance:1.4});
  assert.equal(care.entry,null,'a blocked path cannot hold the camera');
}

// Before the breach a cottage guest still walks within reach for these two.
for(const action of ['pet','trick','brush']){
  const house={people:[{name:'Elias',x:0,z:0}]};
  const bonds={dog:{adopted:true,order:'follow'}};
  const px=7.4,pz=5;
  const dog=cottagePets(house,bonds,dt,false,px,pz).dog;
  Object.assign(dog,{x:px,z:pz+1.5,response:2.4,reaction:action,sideAngle:Math.PI/2});
  for(let i=0;i<60;i++)cottagePets(house,bonds,dt,false,px,pz);
  const gap=Math.hypot(dog.x-px,dog.z-pz);
  if(action==='brush')assert.ok(gap>1.4,'brushing stays put');
  else assert.ok(Math.abs(gap-.63)<.08&&dog.sitting,action+' meets at '+gap);
}

// Contact on the live rigs, adult and child, hound and cat, both floors.
const PS=.64,v=new T.Vector3();
const bone=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
function skin(rig,point){
  let best=Infinity;
  rig.root.updateMatrixWorld(true);
  rig.root.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const count=mesh.geometry.attributes.position.count;
    for(let i=0;i<count;i++){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      best=Math.min(best,v.distanceTo(point));
    }
  });
  return best;
}
// A rig mid-action, `d` tiles off and turned `yaw` away from face to face.
function meet(age,kind,indoor,action,d,yaw=0){
  const hero=makeCharacter({age},true),rig=companionModel(kind,'#97623b','#dfc69e');
  hero.root.scale.setScalar(PS*(1-(18-age)*.019)*(indoor?1.39:1));
  const outer=new T.Group();outer.add(rig.root);
  outer.scale.setScalar(kind==='hound'?(indoor?.508:.447):(indoor?.53:.45));
  outer.position.z=d;outer.rotation.y=Math.PI+yaw;
  const pet={sit:true,sitting:true,response:2.4,reaction:action},care=createPetCare();
  startCare(care,pet,action);
  let clock=0;
  const frame=(state={})=>{
    pet.response=Math.max(0,pet.response-dt);clock+=dt;
    rig.tick(pet,dt,3+clock,0);
    animate(hero,dt,{speed:0,directed:true});
    const weight=stepCare(care,dt,{...near,distance:d,askew:yaw,...state});
    const target=careReach(hero,rig,care,weight,clock,false);
    hero.root.updateMatrixWorld(true);
    return {weight,target,palm:palmWorld(hero.bones['DEF-handR'],new T.Vector3())};
  };
  return {hero,rig,outer,care,pet,frame};
}

// Both edges of the range and of the pet's heading still make contact.
let edge=0;
for(const age of [18,7])for(const kind of ['hound','cat'])for(const indoor of [false,true])
for(const action of ['pet','trick'])for(const d of [.5,.56,.63])for(const yaw of [-.35,0,.35]){
  const m=meet(age,kind,indoor,action,d,yaw);
  let now;for(let i=0;i<39;i++)now=m.frame();
  const miss=now.palm.distanceTo(now.target);
  assert.ok(now.weight>.99&&miss<.13,[age,kind,indoor,action,d,yaw,miss].join(' '));
  edge=Math.max(edge,miss);
}
for(const yaw of [.41,-1.57,3.14]){
  const m=meet(18,'hound',false,'pet',.56,yaw);
  for(let i=0;i<45;i++)assert.equal(m.frame().weight,0,'turned away '+yaw);
}

// A pet turning side-on, or drifting across the hero, keeps the chosen cheek.
for(const kind of ['hound','cat']){
  const m=meet(18,kind,false,'pet',.56);
  for(let i=0;i<30;i++)m.frame();
  const chosen=m.care.side;
  for(let i=0;i<30;i++){
    const swing=Math.sin(i/30*Math.PI*2);
    m.outer.position.x=.12*swing;m.outer.rotation.y=Math.PI+1.6*swing;
    m.frame();
    assert.equal(m.care.side,chosen,kind+' side');
  }
}

// Walking off, or the pet leaving, releases in the hero's own frame.
for(const why of ['walk','leave'])for(const age of [18,7])for(const action of ['pet','trick']){
  const m=meet(age,'hound',false,action,.56);
  let now;for(let i=0;i<36;i++)now=m.frame();
  const held=m.hero.root.worldToLocal(now.target.clone());
  let frames=0;
  while(now.weight>0){
    if(why==='walk'){m.hero.root.position.z-=.06;m.hero.root.rotation.y+=.3}
    else m.outer.position.z=1.2+frames*.08;
    now=m.frame(why==='walk'?{moving:true}:{distance:m.outer.position.z});
    if(now.target)assert.ok(m.hero.root.worldToLocal(now.target.clone()).distanceTo(held)<.06,why+' drags the hand');
    assert.ok(++frames<20,why+' releases');
  }
}

const report=[];
let worst=0,worstSkin=0;
for(const age of [18,7])for(const kind of ['hound','cat'])for(const indoor of [false,true])
for(const action of ['pet','trick'])for(const hand of ['L','R'])for(const sit of [true,false])for(const gentle of [false,true]){
  const name=[age,kind,hand,indoor?'cottage':'trail',action,sit?'sit':'stand',gentle?'gentle':''].join(' ');
  const hero=makeCharacter({age},true),rig=companionModel(kind,'#97623b','#dfc69e');
  hero.root.scale.setScalar(PS*(1-(18-age)*.019)*(indoor?1.39:1));
  const outer=new T.Group();outer.add(rig.root);
  outer.scale.setScalar(kind==='hound'?(indoor?.508:.447):(indoor?.53:.45));
  outer.position.z=indoor?.63:.56;outer.rotation.y=Math.PI;
  const pet={sit,response:2.4,reaction:action};
  for(let i=0;i<90;i++){
    rig.tick({sit},dt,i*dt,0);
    animate(hero,dt,{speed:0,directed:true,gentle});
  }
  hero.root.updateMatrixWorld(true);
  const feet=['footL','footR'].map(n=>bone(hero,n)),hips=bone(hero,'hips');
  const care=createPetCare();pet.sitting=true;startCare(care,pet,action);
  care.hand=hand;
  let low=Infinity,held=0,miss=0,gapToFur=0,previous=null,jump=0;
  while(pet.response>0){
    pet.response=Math.max(0,pet.response-dt);
    const t=2.4-pet.response;
    rig.tick(pet,dt,3+t,0);
    animate(hero,dt,{speed:0,directed:true,gentle});
    const weight=stepCare(care,dt,{...near,distance:outer.position.z,gentle});
    const target=careReach(hero,rig,care,weight,t,gentle);
    hero.root.updateMatrixWorld(true);
    const palm=palmWorld(hero.bones['DEF-hand'+hand],new T.Vector3());
    assert.ok(Number.isFinite(palm.x+palm.y+palm.z),name);
    if(previous)jump=Math.max(jump,palm.distanceTo(previous));
    previous=palm;
    low=Math.min(low,bone(hero,'shinL').y,bone(hero,'shinR').y,bone(hero,'hand'+hand).y);
    if(t>.95&&t<1.75){
      held++;
      miss=Math.max(miss,palm.distanceTo(target));
      if(held%6===1)gapToFur=Math.max(gapToFur,skin(rig,target));
    }
    if(Math.abs(t-1.3)<dt/2){
      assert.ok(bone(hero,'hips').y<hips.y-.08,name+' kneels');
      assert.ok((hand==='R'?bone(hero,'footL').distanceTo(feet[0]):bone(hero,'footR').distanceTo(feet[1]))<.06,name+' keeps the front boot planted');
    }
  }
  report.push({name,miss,gapToFur,low,jump});
  worst=Math.max(worst,miss);worstSkin=Math.max(worstSkin,gapToFur);
  assert.ok(held>20,name);
  animate(hero,dt,{speed:0,directed:true,gentle});hero.root.updateMatrixWorld(true);
  assert.equal(careReach(hero,rig,care,0,0,gentle),null);
  assert.ok(bone(hero,'hips').distanceTo(hips)<.05,name+' stands again');
}
if(process.env.CARE_REPORT)console.table(report);
for(const r of report){
  assert.ok(r.miss<.04,`${r.name}: palm misses by ${r.miss.toFixed(3)}`);
  assert.ok(r.gapToFur<.05,`${r.name}: target ${r.gapToFur.toFixed(3)} off the coat`);
  assert.ok(r.low>-.02,`${r.name}: below the floor ${r.low.toFixed(3)}`);
  assert.ok(r.jump<(r.name.includes('gentle')?.24:.11),`${r.name}: hand jumps ${r.jump.toFixed(3)}`);
}
console.log(`Care timing, cottage approach and ${report.length} rig contacts passed; worst palm ${worst.toFixed(3)}, at the edges ${edge.toFixed(3)}, coat ${worstSkin.toFixed(3)}`);
