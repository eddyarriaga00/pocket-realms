// Player-performed story actions on the real rigs. node tools/deeds.mjs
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
const {makeDeeds}=await import('../js/r3d/deeds.js');
const {palmWorld}=await import('../js/r3d/grip.js');
const {DEEDS,deedKneel,deedPose,graveState}=await import('../js/eclipse/deeds.js');
const {CHILD}=await import('../js/eclipse/childhood.js');
const {passage,lampPaving}=await import('../js/eclipse/passage.js');


// The story beats that offer an action, and the line each one belongs to.
const crossing=CHILD.find(b=>b.cast&&b.deeds);
assert.deepEqual(Object.entries(crossing.deeds).map(([i,id])=>[crossing.lines[i][0],id]),[['dad','bell'],['handover','child']]);
assert.deepEqual(CHILD.find(b=>b.verb==='Hang the bell').deeds,{0:'hang'});
const mending=CHILD.find(b=>b.repairs);
assert.equal(mending.repairs.length,mending.pts.length);
for(const id of [...mending.repairs,...Object.values(crossing.deeds),'hang','dig','stones','wrist','wick'])assert.ok(DEEDS[id].seconds<4,id);
const farewell=passage({edition:1,step:2,household:{escape:'outside'},seen:{},dawn:{}});
assert.deepEqual(Object.keys(farewell.choiceDeeds),farewell.choices.map(c=>c[0]));
assert.equal(farewell.x,lampPaving.x);

// Offered, under way, done. Reduced motion shows the result at once.
assert.equal(deedPose({id:'bell',t:0,pending:true}),0);
assert.equal(deedPose({id:'bell',t:99}),1);
assert.equal(deedPose({id:'bell',t:0},true),deedPose({id:'bell',t:2},true));
assert.deepEqual(graveState(2,{id:'dig',t:0,pending:true}),{graves:1,cairn:1});
assert.equal(graveState(2,{id:'dig',t:3}).graves,2);
assert.equal(graveState(3,{id:'stones',t:0,pending:true}).cairn,0);
assert.equal(graveState(3,{id:'stones',t:9}).cairn,1);
assert.equal(graveState(3,{id:'stones',t:0},true).cairn,1);
assert.deepEqual(graveState(3,null),{graves:3,cairn:1});
assert.equal(deedKneel({id:'bell',t:1}),0);
assert.ok(deedKneel({id:'dig',t:1.5})>.99);

const PS=.64,rigs={};
const scales={hero:PS*1.04,elias:PS*1.04,mother:PS*.97,father:PS*1.04};
for(const name in scales)rigs[name]=makeCharacter({age:18},true);
const scene=new T.Scene(),deeds=makeDeeds(scene);
const at=(ch,name)=>ch.bones['DEF-'+name].getWorldPosition(new T.Vector3());
const palm=(ch,side)=>palmWorld(ch.bones['DEF-hand'+side],new T.Vector3());
function stand(places,st={}){
  for(const [name,[x,z,yaw]] of Object.entries(places)){
    const ch=rigs[name];ch.root.scale.setScalar(scales[name]);ch.root.position.set(x,0,z);ch.root.rotation.set(0,yaw,0);
    animate(ch,1/30,{speed:0,directed:true,...st});ch.root.updateMatrixWorld(true);
  }
}
function play(id,places,extra={},gentle=false,check=()=>{}){
  for(let t=0;t<=DEEDS[id].seconds+1/30;t+=1/30){
    const deed={id,t},kneel=deedKneel(deed,gentle);
    stand(places,{kneel});
    if(kneel){
      const h=rigs.hero;h.root.position.y+=kneel*(.056-Math.min(at(h,'shinL').y,at(h,'shinR').y));h.root.updateMatrixWorld(true);
    }
    const cast=Object.fromEntries(Object.keys(places).map(n=>[n,rigs[n]]));
    deeds.apply(deed,{...cast,ground:0,...extra},gentle);
    scene.updateMatrixWorld(true);check(t/DEEDS[id].seconds);
  }
}
const face=Math.PI/2;
// The bell leaves the father's palm and arrives in Elias's.
const pair={hero:[0,0,face],father:[1.1,0,-face]};
stand(pair);deeds.apply({id:'bell',t:0,pending:true},{...rigs,ground:0},false);
assert.ok(deeds.bell.visible&&deeds.bell.position.distanceTo(palm(rigs.father,'R'))<.04,'the father holds it');
let meet=9;
play('bell',pair,{},false,u=>{if(u>.46&&u<.56)meet=Math.min(meet,palm(rigs.hero,'R').distanceTo(palm(rigs.father,'R')))});
assert.ok(meet<.1,'palms do not meet '+meet.toFixed(3));
assert.ok(!deeds.bell.visible,'tucked away');

// Exactly one baby is visible on every frame: hers, the passing one, or the
// one in his coat. Ownership comes from the shipped getter, as in the game.
const gameSource=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const pick=(from,to)=>{const i=gameSource.indexOf(from),j=gameSource.indexOf(to,i);assert.ok(i>0&&j>i,from);return gameSource.slice(i+from.length,j)};
const owner=new Function('b','CH','P',`return {noBaby:${pick('noBaby:',',tea:CH.in')},cast:${pick(',cast:',',atStones:')}}`);
const owned={stats:{lostForest:{child:{beat:10}}}};
const two={hero:[0,0,face],mother:[1.05,0,-face]};
function carried(ch){
  const prop=ch.gear.baby=new T.Mesh(new T.BoxGeometry(.2,.27,.17),new T.MeshBasicMaterial());
  ch.bones['DEF-spine003'].add(prop);
  prop.position.set(.07,-.13,.15);prop.rotation.z=.55;prop.scale.x=-1;
  return prop;
}
const mine=carried(rigs.hero),hers=carried(rigs.mother);
let given=null;
function babies(){
  const view=owner(crossing,{par:[{who:'mother',baby:true}],given,in:false},owned);
  hers.visible=!!view.cast[0].baby;mine.visible=!view.noBaby;
}
const one=label=>assert.equal([mine.visible,hers.visible,deeds.bundle.visible].filter(Boolean).length,1,label);
for(const gentle of [false,true]){
  given=null;babies();deeds.apply({id:'child',t:0,pending:true},{hero:rigs.hero,mother:rigs.mother,ground:0},gentle);one('offered');
  given=10;
  let last,jump=0,first,end;
  for(let t=0;t<=DEEDS.child.seconds+.1;t+=1/30){
    stand(two);babies();
    rigs.mother.root.position.y=-.24; // slope down to the water
    rigs.mother.root.updateMatrixWorld(true);
    deeds.apply({id:'child',t},{hero:rigs.hero,mother:rigs.mother,ground:0},gentle);one('frame '+t.toFixed(2)+' gentle '+gentle);
    if(!gentle&&t===0)assert(deeds.bundle.position.distanceTo(hers.getWorldPosition(new T.Vector3()))<1e-5);
    if(gentle)assert(mine.visible&&!deeds.bundle.visible);
    if(t>1.24&&t<1.5&&!gentle)assert(rigs.mother.root.position.y>-.13,'the parent climbs the bank');
    if(deeds.bundle.visible){
      assert.equal(deeds.bundle.children.length,1);
      assert.equal(deeds.bundle.children[0].geometry,hers.geometry);
      assert.equal(deeds.bundle.children[0].material,hers.material);
      if(t>2.2)assert(deeds.bundle.position.distanceTo(mine.getWorldPosition(new T.Vector3()))<1e-5);
      const p=deeds.bundle.position.clone();first??=p;end=p;if(last)jump=Math.max(jump,p.distanceTo(last));last=p}
  }
  if(!gentle){assert.ok(end.x<first.x-.12,'it moves toward Elias');assert.ok(jump<.05,'jump '+jump)}
}
// Continue at any frame: the page closes and he is already holding the baby.
for(let t=0;t<DEEDS.child.seconds;t+=.2){
  babies();deeds.apply({id:'child',t},{hero:rigs.hero,mother:rigs.mother,ground:0},false);
  babies();deeds.apply(null);one('interrupted at '+t.toFixed(1));assert.ok(mine.visible);
}
// The mother has no attachment on a late load. Keep the carried model.
hers.removeFromParent();babies();
deeds.apply({id:'child',t:1},{hero:rigs.hero,mother:rigs.mother,ground:0},false);
one('late load');assert(mine.visible);
mine.removeFromParent();
delete rigs.hero.gear.baby;delete rigs.mother.gear.baby;

// On one knee at the grave, palms at the soil; stones set the same way.
for(const id of ['dig','stones','plank']){
  let low=9,hip=9;
  play(id,{hero:[0,0,face]},{},false,u=>{if(u>.3&&u<.8){low=Math.min(low,palm(rigs.hero,'R').y);hip=Math.min(hip,at(rigs.hero,'hips').y)}});
  assert.ok(low<.26,id+' palm '+low.toFixed(3));
  assert.ok(hip<.45,id+' kneels '+hip.toFixed(3));
}
// Each repair, from its authored standing spot, lands on its fixture and
// that spot is clear of the landmarks.
const {forestHit}=await import('../js/eclipse/forest.js');
const fixtures=CHILD.find(b=>b.repairs),heights={latch:.72,hook:.86,plank:.05};
for(const [i,id] of fixtures.repairs.entries()){
  const [sx,sz]=fixtures.stands[i],[x,z]=fixtures.pts[i];
  assert.ok(!forestHit(sx,sz,.25,false),id+' stand is blocked');
  const dx=x-sx,dz=z-sz;
  assert.ok(Math.hypot(dx,dz)<.45,id+' stands close');
  const target=new T.Vector3(dx,heights[id],dz);
  let gap=9;play(id,{hero:[0,0,Math.atan2(dx,dz)]},{at:target},false,()=>gap=Math.min(gap,palm(rigs.hero,'R').distanceTo(target)));
  assert.ok(gap<.18,id+' misses by '+gap.toFixed(3));
}
// The player taps the new plank with the left heel without lifting both feet.
let lift=0,drift=0;
play('stamp',{hero:[0,0,face]},{},false,u=>{
  lift=Math.max(lift,at(rigs.hero,'footL').y-at(rigs.hero,'footR').y);
  if(u>.8)drift=Math.max(drift,Math.abs(at(rigs.hero,'footL').y-at(rigs.hero,'footR').y));
});
assert.ok(lift>.035&&lift<.18&&drift<.024,'heel lift '+lift+', drift '+drift);
let thread=false;play('wrist',{hero:[0,0,face]},{},false,u=>{if(u>.5)thread||=deeds.loop.visible&&deeds.loop.position.distanceTo(at(rigs.hero,'handL'))<.02});
assert.ok(thread,'thread round the wrist');
let woven=false;play('wick',{hero:[0,0,face]},{at:new T.Vector3(.45,.82,0)},false,u=>{if(u>.7&&u<.8)woven||=deeds.line.visible});
assert.ok(woven,'thread to the wick');
// The bell goes from the child's hands, to Elias, to the nail.
const nail=new T.Vector3(.1,1.22,-.28);
play('hang',{hero:[0,0,face],elias:[.5,0,-face]},{at:nail});
assert.ok(deeds.bell.visible&&deeds.bell.position.distanceTo(nail)<.001,'hung');
play('hang',{hero:[0,0,face],elias:[.9,0,-face]},{at:nail},true);
assert.ok(deeds.bell.position.distanceTo(nail)<.001,'reduced motion shows it hung');
// Reduced motion holds still.
let held;play('dig',{hero:[0,0,face]},{},true,()=>{
  const p=deeds.flat.position;if(held)assert.ok(p.distanceTo(held)<.03,'gentle motion');held=p.clone();
});
// Nothing lingers after the page closes.
deeds.apply(null);assert.ok(deeds.root.children.every(o=>!o.visible));

console.log('Story actions posed on the live rigs.');
