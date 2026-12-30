// Crafted furniture: inside its old footprint, batched, and absent from the modern city. node tools/joinery.mjs
import assert from 'node:assert/strict';
import {register} from 'node:module';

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
globalThis.document={createElement:()=>({getContext:()=>ink}),createElementNS:()=>({addEventListener(){},set src(v){}})};
globalThis.Image=class{};
console.warn=()=>{}; // optional model kits cannot fetch here
const T=await import('three');
T.TextureLoader.prototype.load=()=>new T.Texture();
const {furnishing,CRAFTED}=await import('../js/r3d/furnishings.js');
const {buildStruct,tm}=await import('../js/r3d/props.js');
const {BED}=await import('../js/bed-layout.js');

// Widest x and z, then height, of each piece on its tile.
const limits={table:[.46,.37,.76],chair:[.22,.22,.95],bench:[.48,.19,.5],chest:[.39,.28,.66],shelf:[.49,.47,1.42],
  plant:[.26,.26,.72],banner:[.37,.5,1.92],pelt:[.46,.73,.18],
  bedroll:[BED.roll.hw+.02,BED.roll.hl+.02,.43],hbed:[BED.raised.hw+.01,BED.raised.hl+.01,1.34]};
assert.deepEqual(Object.keys(limits).sort(),[...CRAFTED].sort());
for(const name of CRAFTED){
  const g=furnishing(name);
  assert.equal(furnishing(name),g,name+' is baked once');
  const n=g.attributes.position.count;
  for(const key of ['position','normal','color','surf','uv']){
    assert.equal(g.attributes[key]?.count,n,name+' '+key);
    assert.ok(g.attributes[key].array.every(Number.isFinite),name+' finite '+key);
  }
  assert.ok(g.index.array.every(i=>i<n),name+' valid index');
  assert.ok(g.index.count/3<4600,name+' triangle budget '+g.index.count/3);
  const box=new T.Box3().setFromBufferAttribute(g.attributes.position),[x,z,y]=limits[name];
  assert.ok(box.min.x>=-x&&box.max.x<=x&&box.min.z>=-z&&box.max.z<=z,`${name} footprint ${JSON.stringify(box)}`);
  assert.ok(box.max.y<=y&&box.min.y>(name==='hbed'?-.01:-.02),`${name} height ${box.min.y} ${box.max.y}`);
}
// What bodies and cloth touch. Heights of the first hits looking straight down.
const down=(name,x,z)=>{
  const mesh=new T.Mesh(furnishing(name),new T.MeshBasicMaterial());
  const ray=new T.Raycaster(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));
  return ray.intersectObject(mesh).map(h=>h.point.y);
};
const near=(got,want,slack,label)=>assert.ok(Math.abs(got-want)<=slack,`${label} ${got} expected ${want}`);
near(down('chair',.01,.01)[0],.43,.01,'chair seat');
near(down('bench',.01,.01)[0],.438,.01,'bench seat');
near(down('table',-.2,.03)[0],.64,.005,'tabletop');
for(const [name,lift] of [['hbed',.4],['bedroll',0]]){
  near(down(name,.01,.6)[0],lift+.265,.012,name+' mattress');
  near(down(name,.01,-.69)[0],lift+.425,.012,name+' pillow');
  // The diamond lies on the quilt, with no daylight beneath it.
  for(const [x,z] of [[.01,.22],[.1,.23],[.01,.32],[-.09,.21]]){
    const [top,...under]=down(name,x,z);
    let last=top;
    for(const y of under.filter(y=>y>lift+.24)){assert.ok(last-y<.009,`${name} ornament floats ${last-y}`);last=y}
    assert.ok(under.length,name+' diamond');
  }
}
// The brass socket sits under the lamp. Its four guards extend to the cap.
near(down('hbed',.475,-.975)[0],1.135,.002,'lamp socket');
near(down('hbed',.539,-.911)[0],1.336,.002,'lamp guard');
// The runner clears both rounded edges of the table.
for(const z of [-.34,-.328,.328,.34])for(const x of [-.03,.13])
  assert.ok(down('table',x,z)[0]>.643,'runner buried at '+z);
for(const piece of ['table','chair','bench','chest','shelf','plant','banner','pelt','hbed']){
  const g=buildStruct({type:'furn',piece,x:0,y:0},{});
  const meshes=[];g.traverse(o=>{if(o.isMesh)meshes.push(o)});
  assert.equal(meshes.length,piece==='hbed'?3:1,piece+' draws');
  assert.ok(meshes[0].castShadow&&meshes[0].receiveShadow);
}

const {buildRoom}=await import('../js/r3d/rooms3d.js');
const {LAYOUTS}=await import('../js/rooms.js');
const {villageHouses,lodgingRoom}=await import('../js/eclipse/lodgings.js');
const {chapterLayout}=await import('../js/eclipse/interiors.js');
const joinery=room=>{
  const F=buildRoom(room,tm,new T.Texture(),room.name),found=[];
  F.g.traverse(o=>{if(o.name==='Joinery')found.push(o)});
  if(found[0]){
    const a=found[0].geometry.attributes;
    assert.ok(a.position.array.every(Number.isFinite),room.name);
  }
  F.dispose();
  return found.length;
};
for(const house of villageHouses)
  assert.equal(joinery(lodgingRoom(house,LAYOUTS,{})),1,house.id);
// The Coast cottage already had the village finish; every other layout is the modern city's.
for(const [key,room] of Object.entries(LAYOUTS))
  assert.equal(joinery(room),key==='cottage'?1:0,key);
for(const key of ['keeperHome','washHome','herbHall','starHall'])
  assert.equal(joinery(chapterLayout(key,{step:8,age:12,campaign:true,seen:{}})),1,key);
console.log('joinery: ok');
