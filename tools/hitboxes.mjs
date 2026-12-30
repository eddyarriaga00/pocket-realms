// Built pieces and plaza landmarks are as solid as their models. node tools/hitboxes.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import vm from 'node:vm';
import {objectHit,partsHit} from '../js/footprints.js';
import * as F from '../js/furniture.js';

const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three'||s.endsWith('three.module.min.js'))return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
globalThis.self=globalThis.window=globalThis;globalThis.location={search:''};
const ink=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:ink,apply:()=>ink,set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>ink}),createElementNS:()=>({addEventListener(){}})};
console.warn=()=>{}; // scenery packs cannot fetch here
const THREE=await import('three');
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const {STRUCT,PIECE}=await import('../js/r3d/props.js');
const T=16,R=4;
const world3d=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const HAND=Function('return '+world3d.match(/const HAND = (\{.*?\});/)[1])();

// Where a footprint blocks a point-sized body, in tiles from the centre.
function extent(o,modern,turned){
  const c=o.piece?8:0,b=[Infinity,-Infinity,Infinity,-Infinity];
  for(let i=-150;i<=150;i++)for(let j=-150;j<=150;j++){
    const x=i/100,z=j/100;
    if(!partsHit(o,c+x*T,c+z*T,.001,T,modern,()=>turned))continue;
    b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],z);
  }
  return b;
}
// The drawn extent of everything a body would meet, ignoring glows and flat decals.
function drawn(model,scale){
  model.scale.setScalar(scale);model.updateMatrixWorld(true);
  const all=new THREE.Box3();
  model.traverse(m=>{
    if(!m.isMesh||m.material.blending===THREE.AdditiveBlending)return;
    const b=new THREE.Box3().setFromObject(m);
    if(b.max.y>.15&&b.min.y<1)all.union(b);
  });
  return [all.min.x,all.max.x,all.min.z,all.max.z];
}
function matches(label,solid,seen,slack){
  solid.forEach((v,i)=>assert.ok(Math.abs(v-seen[i])<=slack,`${label} side ${i}: solid ${v} drawn ${seen[i].toFixed(2)}`));
}
const G={FLOOR:1,clock:{},gateOpen:()=>false,cropStage:()=>0,P:{stats:{lostForest:{campaign:true}}}};
for(const piece of ['wall','swall','window','fence','fgate','torch','lamp','chest','furnace','statue','plant','sign'])
  matches(piece,extent({piece,x:8,y:8},false),drawn(PIECE[piece]({x:8,y:8},G),HAND[piece]||1),.08);
for(const [piece,offset] of [['table',0],['chair',0],['shelf',0],['bench',0]]){
  const b=F.surfaceBox({piece,x:8+offset,y:8},T);
  matches(piece,[b.x-b.hw-8,b.x+b.hw-8,b.y-b.hh-8,b.y+b.hh-8].map(v=>v/T),
    drawn(PIECE[piece](),HAND[piece]),.05);
}
for(const [modern,game] of [[false,G],[true,{...G,P:{stats:{}}}]])
  for(const type of ['shrine','gate','bell','qboard']){
    const model=STRUCT[type]({x:0,y:0},game),seen=drawn(model,HAND[type]||1);
    const solid=extent({type,x:0,y:0},modern);
    // The shrine's low steps may be walked over; its posts and plinth may not.
    if(type==='shrine')assert.ok(solid[1]>.6&&solid[1]<=seen[1],'shrine posts');
    else matches((modern?'city ':'story ')+type,solid,seen,.16);
  }

// The game's own movement test, on real neighbouring pieces.
const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const slice=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)};
function game(objects,classic=null){
  const c={...F,T,classic,objectHit,partsHit,FLOOR:1,P:{x:0,y:0,stats:{}},LOW:new Set(),
    nearObjects:(x,y,r,fn)=>objects.forEach(fn)};
  vm.createContext(c);
  vm.runInContext('function blocked(x,y,r,hop){let hit=false;'+
    slice('  nearObjects(x, y, Math.max(24, 1.6*T+r)','function move(e,')+slice('function unstick()','\n'),c);
  return c;
}
const piece=(tx,ty,name,type='furn')=>({x:tx*T+8,y:ty*T+8,piece:name,type,r:7,solid:true});

{ // A north-south wall has no slit between its tiles. Classic keeps its old circles.
  const walls=[piece(5,5,'wall','wall'),piece(5,6,'wall','wall')],seam=6*T;
  assert.ok(game(walls).blocked(5*T+8,seam,R));
  assert.ok(!game(walls,{}).blocked(5*T+8,seam,R),'Classic unchanged');
  assert.ok(!game(walls).blocked(5*T-R,seam,R),'clear beside the face');
}
{ // Fences and doors turn with their neighbours, as they are drawn.
  for(const name of ['fence','fgate','door']){
    const run=[4,5,6].map(ty=>piece(5,ty,ty===5?name:'fence',ty===5&&name==='door'?'wall':'furn'));
    const c=game([run[1],run[0],run[2]]);
    assert.ok(c.blocked(5*T+8,5*T+1,R),name+' runs north-south');
    assert.ok(!c.blocked(5*T+2,5*T+8,R),name+' is thin from the side');
    const alone=game([run[1]]);
    assert.ok(alone.blocked(5*T+1,5*T+8,R)&&!alone.blocked(5*T+8,5*T+2,R),name+' east-west');
  }
}
{ // Removal and open doors free the tile; a flat pelt never blocks.
  const wall=piece(5,5,'wall','wall');wall.gone=true;
  const door=piece(7,5,'door','wall');door.solid=false;
  const c=game([wall,door,piece(9,5,'pelt')]);
  for(const tx of [5,7,9])assert.ok(!c.blocked(tx*T+8,5*T+8,R));
}
{ // Both gate pillars are solid, the way between them is open.
  const gate={type:'gate',x:200,y:200,r:6,solid:true},c=game([gate]);
  c.P.stats={lostForest:{campaign:true}};
  assert.ok(!c.blocked(200,200,R));
  for(let z=-20;z<=20;z++)assert.ok(!c.blocked(200,200+z,R),'through the middle');
  for(const s of [-1,1])assert.ok(c.blocked(200+s*T,200,R),'pillar');
}
{ // A save inside a newly wider shape steps to nearby ground.
  for(const o of [piece(5,5,'wall','wall'),piece(5,5,'furnace'),{type:'qboard',x:88,y:88,r:6,solid:true}]){
    const c=game([o]);c.P.x=o.x;c.P.y=o.y;
    assert.ok(c.unstick());
    assert.ok(!c.blocked(c.P.x,c.P.y,R)&&Math.hypot(c.P.x-o.x,c.P.y-o.y)<=2*T);
  }
  assert.match(slice('function recoverStoryPosition(','if(overlap)return unstick();'),/propHit\(o,P\.x,P\.y,4\)/);
}
{ // The fountain basin is round.
  const well={type:'well',fountain:true,x:0,y:0,r:18};
  assert.ok(partsHit(well,0,T+R-1,R,T),'front rim');
  assert.ok(!partsHit(well,0,1.23*T+R+1,R,T));
  assert.ok(!objectHit(well,0,T+R-1,R,T),'Classic keeps its squashed circle');
}
for(const name of ['fgate','door'])for(const turned of [false,true]){
  const gate=piece(5,5,name,'wall');
  gate.open=true;gate.solid=false;
  const c=game(turned?[gate,piece(5,4,'fence')]:[gate]);
  assert.ok(!c.blocked(88,88,R));
  for(const side of [-7,7])assert.ok(c.blocked(88+(turned?0:side),88+(turned?side:0),R),name+' post');
  gate.gone=true;
  assert.ok(!c.blocked(88,88,R));
}
// The collision radius follows the instance, with the same clearance
// when walking up the screen or across it. Downed nodes release their space.
for(const type of ['tree','rock','bush']){
  const o={type,x:424.5*T,y:210.5*T,solid:true,r:type==='rock'?8:4};
  const c=game([o]);
  let radius=0;
  for(let i=0;i<28;i++){
    const hit=c.blocked(o.x+i,o.y,R);
    if(hit)radius=i;
    assert.equal(c.blocked(o.x,o.y-i,R),hit,type+' from the north');
    assert.equal(c.blocked(o.x,o.y+i,R),hit,type+' from the south');
  }
  assert.ok(radius>=6&&radius<=16,type);
  if(type==='rock')assert.ok(radius>=12,'the large rock has a solid front');
  o.down=true;
  assert.ok(!c.blocked(o.x,o.y,R));
  o.down=false;o.gone=true;
  assert.ok(!c.blocked(o.x,o.y,R));
}
console.log('hitboxes: ok');
