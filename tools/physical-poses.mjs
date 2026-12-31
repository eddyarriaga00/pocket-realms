// Contacts of the drawer, seat, wall and fence on the shipped hero rigs.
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
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();const warn=console.warn;console.warn=()=>{};
await loadCharacters('models/');console.warn=warn;
const {palmLocal}=await import('../js/r3d/grip.js');
const {makeTouches,touchFixtures}=await import('../js/r3d/touches.js');
const {SCALE}=await import('../js/eclipse/childhood.js');
const {press,windowSeat,proofTimes,porchSpot,porchTop,fenceTop,vaultAt,clerkAt}=await import('../js/eclipse/touches.js');
const pen=new Proxy({},{get:()=>()=>{},set:()=>true});
globalThis.Path2D=class {};
globalThis.document={createElement:()=>({getContext:()=>pen})};

const scene=new T.Scene(),apply=makeTouches(scene),sheet=scene.getObjectByName('Printed proof');
const room=new T.Group();room.position.set(20,0,30);scene.add(room);
const {workshop}=await import('../js/r3d/joinery.js');
touchFixtures({press:true},room,workshop());
touchFixtures({loft:true},room,workshop());
const PS=.64,loft=1.92;
const at=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
const palm=(ch,s)=>ch.bones['DEF-hand'+s].localToWorld(palmLocal(new T.Vector3()));
function stand(ch,age,x,y,z,yaw,st){
  // Childhood borrows the age-12 body and shrinks it, as the game does.
  ch.root.scale.setScalar(PS*(1-(18-Math.max(12,age))*.019)*(SCALE[age]||1));
  ch.root.position.set(x,y,z);ch.root.rotation.set(0,yaw,0,'YXZ');
  animate(ch,1/30,{speed:0,directed:true,snap:40,unarmedScene:true,...st});
  ch.root.updateMatrixWorld(true);
}
const settle=(ch,...pose)=>{for(let i=0;i<20;i++)stand(ch,...pose)};
const worst={hand:0,boot:0,clear:9};
const note=(key,value)=>{worst[key]=key==='clear'?Math.min(worst[key],value):Math.max(worst[key],value)};

const clerk=makeCharacter({age:18,avatar:1,modern:1},true);
for(let avatar=1;avatar<=6;avatar++)for(const age of [7,8,9,10,11,12,15,18]){
  const who='avatar '+avatar+' age '+age,hero=makeCharacter({age:Math.max(12,age),avatar},true);

  // Both gloves meet the sheet at the moment of the handover.
  const act={kind:'proof',give:true,t:proofTimes.contact};
  const c=clerkAt(act),mine={x:20+press.hero.x,z:30+press.hero.z},his={x:20+c.x,z:30+c.z};
  const pose=()=>{
    settle(hero,age,mine.x,0,mine.z,Math.atan2(his.x-mine.x,his.z-mine.z),{});
    settle(clerk,18,his.x,0,his.z,Math.atan2(mine.x-his.x,mine.z-his.z),{});
    apply(act,{hero,clerk,room,floor:0,height:()=>0});scene.updateMatrixWorld(true);
  };
  pose();
  for(const ch of [hero,clerk]){
    const edge=sheet.localToWorld(new T.Vector3(0,ch===hero?-.108:.108,0));
    const gap=palm(ch,'R').distanceTo(edge);note('hand',gap);
    assert.ok(sheet.visible&&gap<.08,who+' handover reach '+gap.toFixed(3));
  }

  // The clerk's glove is on the worn pull as the drawer starts to move.
  const opening={kind:'proof',give:true,t:proofTimes.pull-.35},w=clerkAt(opening);
  settle(clerk,18,20+w.x,0,30+w.z,Math.atan2(w.facing.x,w.facing.z),{});
  apply(opening,{hero,clerk,room,floor:0,height:()=>0});scene.updateMatrixWorld(true);
  const {x,z,d}=press.chest;
  const reach=palm(clerk,'R').distanceTo(room.localToWorld(new T.Vector3(x+.21,.67,z+d/2+.046)));
  note('hand',reach);assert.ok(reach<.08,who+' drawer pull '+reach.toFixed(3));

  // Seated on the cushion with the page between both hands.
  const sit={kind:'seat',t:2,weight:1,reading:1,room:{x:20,z:30}};
  settle(hero,age,20+windowSeat.stand.x,loft,30+windowSeat.stand.z,0,{seated:1});
  apply(sit,{hero,room,floor:0,height:()=>loft});scene.updateMatrixWorld(true);
  const hip=at(hero,'thighL').y-loft;
  assert.ok(Math.abs(hip-windowSeat.top-.15*hero.root.scale.y)<.06,who+' hips on seat '+hip.toFixed(3));
  for(const s of 'LR'){
    assert.ok(at(hero,'foot'+s).y>loft+.02,who+' boot above boards');
    const gap=palm(hero,s).distanceTo(sheet.position);note('hand',gap);
    assert.ok(gap<.19,who+' reading hand '+gap.toFixed(3));
  }
  assert.ok(room.getObjectByName('Seat cushion').scale.y<.75,'cushion compresses');

  // Back to the porch wall with one sole against it.
  const spot=porchSpot(50,60);
  settle(hero,age,spot.x,0,spot.z,0,{});
  apply({kind:'lean',t:2,weight:1,spot},{hero,floor:0,height:()=>0});scene.updateMatrixWorld(true);
  const boot=at(hero,'footR');
  note('boot',Math.abs(boot.z-spot.wall-.09));
  assert.ok(Math.abs(boot.z-spot.wall-.09)<.07&&boot.y>porchTop+.09,who+' boot on wall '+[boot.y,boot.z-spot.wall]);
  assert.ok(at(hero,'head').z>spot.wall+.05,who+' head outside the wall');
  for(const s of 'LR'){
    const gap=palm(hero,s).distanceTo(new T.Vector3(spot.x+(s==='L'?.19:-.19),porchTop+.5*hero.root.scale.y/PS,spot.wall+.025));
    note('hand',gap);assert.ok(gap<.14,who+' palm on wall '+gap.toFixed(3));
  }

  // Hips and boots clear the rail all the way across.
  const v=vaultAt(439.5,256.2);
  for(let i=0;i<=40;i++){
    const u=i/40,over=T.MathUtils.smoothstep(u,.18,.88);
    const x=v.from.x+(v.to.x-v.from.x)*over,z=v.from.z+(v.to.z-v.from.z)*over;
    stand(hero,age,x,0,z,Math.atan2(v.to.x-v.from.x,v.to.z-v.from.z),{air:u>.25&&u<.8,jumpPhase:u});
    apply({kind:'vault',u,spot:v},{hero,floor:0,height:()=>0});scene.updateMatrixWorld(true);
    for(const [name,size] of [['footL',.05],['footR',.05],['thighL',.08],['thighR',.08]]){
      const p=at(hero,name);
      if(Math.abs((p.x-v.mid.x)*v.nx+(p.z-v.mid.z)*v.nz)>.07)continue;
      note('clear',p.y-size-fenceTop);
      assert.ok(p.y-size>fenceTop-.03,who+' '+name+' clips the rail at '+u+': '+p.y.toFixed(3));
    }
    if(i===16){
      const gap=palm(hero,'L').distanceTo(new T.Vector3(v.mid.x,fenceTop,v.mid.z));
      assert.ok(gap<.3,who+' hand plant '+gap.toFixed(3));
    }
  }
}
apply(null,{room,floor:0,height:()=>0});
assert.ok(!sheet.visible&&room.getObjectByName('Seat cushion').scale.y===1);
console.log('Six heroes, ages 7 to 18: handover, seat, wall and vault contacts passed',worst);
