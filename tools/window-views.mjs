// node tools/window-views.mjs — sightlines through real meshes, no browser or save.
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
// Painted textures are irrelevant to geometry. Accept every canvas call.
const brush=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='data'?new Uint8ClampedArray(1<<20):brush,apply:()=>brush,set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>brush,width:0,height:0,style:{}}),createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){},style:{}})};
globalThis.Image=class{};
const T=await import('three');
const {cottageSite,inDoorFrame}=await import('../js/eclipse/cottage-place.js');
const {approaching}=await import('../js/walk-doors.js');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.load=function(){}; // optional room kits
const {subtractBox,openCottageWindows}=await import('../js/r3d/window-views.js');
const {cottageFall}=await import('../js/r3d/house-fall.js');

const volume=b=>(b[3]-b[0])*(b[4]-b[1])*(b[5]-b[2]);
const parts=subtractBox([0,0,0,4,4,4],[1,1,1,2,2,9]);
assert.equal(parts.reduce((n,b)=>n+volume(b),0),64-3);
assert.deepEqual(subtractBox([0,0,0,1,1,1],[2,2,2,3,3,3]),[[0,0,0,1,1,1]]);

const bytes=fs.readFileSync(new URL('../models/eclipse/cottage.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const damage=cottageFall(scene,null);const weather=openCottageWindows(scene);
scene.getObjectByName('SootSun').visible=false; // a later winter's decal
// Meshes sharing a material must agree on vertex alpha, or three.js swaps
// shader variants on every draw.
const inks=new Map();
scene.traverse(o=>{
  if(!o.isMesh||!o.material.vertexColors)return;
  const size=o.geometry.attributes.color?.itemSize||0;
  assert.equal(inks.get(o.material)??size,size,'mixed vertex colours on '+o.material.name);
  inks.set(o.material,size);
});
const rim=scene.getObjectByName('Keeper window frame').geometry.attributes.color;
for(let i=0;i<rim.count;i++)
  assert.deepEqual([rim.getX(i),rim.getY(i),rim.getZ(i),rim.getW(i)],[0,0,0,1],'trim keeps WebGL\'s default colour');
scene.updateMatrixWorld(true);
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const ray=new T.Raycaster();ray.camera=new T.PerspectiveCamera();
function sight(root,from,to){
  ray.set(from,to.clone().sub(from).normalize());
  return ray.intersectObject(root,true).filter(h=>shown(h.object));
}
// Level and downward lenses, both windows. Lead beads may stand proud of the
// glass, but nothing may stand between the glass and the room.
let clear=0,rays=0;
for(const side of [-1,1])for(const u of [1.33,1.48,1.79,1.93])for(const y of [1.17,1.36,1.67,1.86])for(const [dx,dy] of [[0,0],[0,1.6],[side*1.2,1],[-side*1.2,.6]]){
  const hits=sight(scene,new T.Vector3(side*u+dx,y+dy,6),new T.Vector3(side*u,y,1.81));
  const pane=hits.findIndex(h=>h.object.name==='Cottage window glass');
  if(pane<0)continue; // this ray ends on the outer frame
  rays++;
  if(!pane)clear++;
  // The interior belongs to the real room now: only the far logs remain.
  assert(!hits[pane+1]||hits[pane+1].point.z<=-1.6||hits[pane+1].point.y<=.6||Math.abs(hits[pane+1].point.x)>=2.45,`blocked behind the glass at ${side*u},${y},${dx},${dy}`);
}
assert(rays>90&&clear/rays>.6,`only ${clear} clear of ${rays} rays through glass`);
console.log(`cottage sightlines: ${rays} of 128 reach the glass and the room, ${clear} past no lead`);
const leaf=scene.getObjectByName('Keeper storm shutters');
weather(1,true,.36);
assert(leaf.position.x<0&&leaf.position.x>-.477,'shutters travel gradually');
weather(1,true,1);
assert.equal(Math.abs(leaf.position.x),0);
weather(1,true,.02,true);
assert(!leaf.visible,'escape drill beats rain');
weather(1,false,1);
assert(leaf.visible&&leaf.position.x===-.477,'clearing sky reopens the window');
// The pane, rim and bars swing with the escape sash and leave the way clear.
const sash=scene.getObjectByName('EscapeSash'),pane=sash.getObjectByName('Cottage window glass');
assert(pane,'glass belongs to the sash');
const hinge=new T.Group();hinge.position.set(2.103,1.5,1.79);
sash.position.sub(hinge.position);hinge.add(sash);scene.add(hinge);
hinge.rotation.y=-1.42;scene.updateMatrixWorld(true);
assert(new T.Box3().setFromObject(pane).getCenter(new T.Vector3()).z<1.5,'glass swings inward with the sash');
assert(sight(scene,new T.Vector3(1.6,1.5,6),new T.Vector3(1.6,1.5,1.81)).every(h=>h.point.z<=-1.6));
hinge.rotation.y=0;scene.updateMatrixWorld(true);
// Timber still closes the wall between and below the openings.
for(const [x,y] of [[-2.4,1.5],[0,.4],[2.4,1.5],[-1.6,.6]]){
  const hit=sight(scene,new T.Vector3(x,y,6),new T.Vector3(x,y,0))[0];
  assert(hit&&hit.point.z>1.6,`front closed at ${x},${y}`);
}
// The collapse carries the glass and hollow with the timber, without NaNs.
const left=scene.getObjectByName('cottage').getObjectByName('Cottage window glass');
const leftFrame=scene.getObjectByName('Keeper window frame');
const gap=()=>new T.Box3().setFromObject(left).getCenter(new T.Vector3())
  .distanceTo(new T.Box3().setFromObject(leftFrame).getCenter(new T.Vector3()));
const fitted=gap();
damage({campaign:true,edition:1,step:3},undefined,true);
left.geometry.computeBoundingBox();leftFrame.geometry.computeBoundingBox();
assert(Math.abs(gap()-fitted)<.15,`caved glass left its frame by ${gap()-fitted}`);

const {buildRoom}=await import('../js/r3d/rooms3d.js');
const {LAYOUTS,initRooms}=await import('../js/rooms.js');
const {chapterLayout}=await import('../js/eclipse/interiors.js');
const tm=c=>new T.MeshLambertMaterial({color:c}),glow=new T.Texture();
function room(L){
  const fx=buildRoom(L,tm,glow);
  fx.g.updateMatrixWorld(true);return fx;
}
function through(fx,from,to){
  return sight(fx.g,new T.Vector3(...from),new T.Vector3(...to))
    .filter(h=>!h.object.isSprite&&!h.object.material.transparent)[0];
}
const keeper=room(chapterLayout('keeperHome',{step:0}));
// The keeper's room lives on the map. Look along the trail in both directions,
// from below and above the eaves, including the hitching rail at local z=13.9.
for(const z of [10.5,13.9,15.8])for(const y of [.8,3.1])for(const x of [-1,15]){
  const hits=sight(keeper.g,new T.Vector3(7,y,z),new T.Vector3(x,y,z));
  assert(!hits.some(h=>h.distance<8&&!h.object.isSprite&&!h.object.material.transparent),
    `Cottage geometry on the trail at z=${z}, y=${y}, toward x=${x}`);
}
for(const x of [3.6,4.4,9.6,10.4]){
  const hit=through(keeper,[x,2.3,3],[x,1.3,0]);
  assert.equal(hit?.object.name,'Birch yard',`north window ${x}: ${hit?.object.name}`);
}
// The breach opens the west half of the actual roof. The painted ceiling
// inside the room must not stick up through that opening from the yard.
const ceiling=keeper.g.userData.innerRoof;
const highSight=y=>through(keeper,[3,y,18],[3,y,-1]);
assert(through(keeper,[3,2,4],[3,6,4])?.object.parent===ceiling);
// Walk behind the same cached room, then re-enter it. Every layer of the
// painted yard must disappear outside, including its floor and side panels.
const backdrop=keeper.g.userData.birchBackdrop;
assert.equal(backdrop.children.length,4);
backdrop.visible=false;
ceiling.visible=false;
for(const y of [3.7,5.4])assert(!highSight(y),'a second roof crosses the broken ridge at '+y);
ceiling.visible=true;
assert(through(keeper,[3,2,4],[3,6,4])?.object.parent===ceiling);
keeper.g.traverseVisible(m=>assert.notEqual(m.name,'Birch yard'));
assert(!through(keeper,[9.6,2.3,3],[9.6,1.3,0]),'no false wall through the open sash');
backdrop.visible=true;
assert.equal(through(keeper,[9.6,2.3,3],[9.6,1.3,0])?.object.name,'Birch yard');
const yard=keeper.g.getObjectByName('Birch yard').material;
keeper.g.userData.air(0,true,0);const dusk=yard.color.r;
keeper.g.userData.air(0,true,1);
assert(yard.color.r>dusk,'the yard follows daylight');
const home=room(LAYOUTS.cottage);
for(const z of [7.5,8.6]){
  const hit=through(home,[3,2.3,z],[0,1.25,z]);
  assert.equal(hit?.object.name,'Window view',`west window ${z}: ${hit?.object.name}`);
}
// Close, angled and upward looks must end on something, never on the void.
for(const [fx,openings] of [
  [home,[{at:(u,y)=>[0,y,8.13+u],away:(a,b)=>[1,b,a],half:1}]],
  [keeper,[4,10].map(x=>({at:(u,y)=>[x+u,y,0],away:(a,b)=>[a,b,1],half:.65}))],
])for(const o of openings)for(const u of [-.9,0,.9])for(const y of [1,1.5,2])for(const a of [-4,-1.5,0,1.5,4])for(const b of [-.6,0,.6]){
  const to=o.at(u*o.half,y),from=o.away(a,b).map((v,i)=>to[i]+v*.5);
  const hit=sight(fx.g,new T.Vector3(...from),new T.Vector3(...to))
    .find(h=>!h.object.isSprite&&!h.object.material.transparent);
  assert(hit&&hit.object.material.color?.getHex()!==0x0b0d16,`void at ${to} looking from ${from}`);
}
const shared=home.g.getObjectByName('Window view').geometry;
let released=false;shared.addEventListener('dispose',()=>released=true);
home.sky(true,false);home.dispose();
assert(!released,'the cached view survives its room');
assert.equal(room(LAYOUTS.cottage).g.getObjectByName('Window view').geometry,shared);

// Looking ahead through a door must not move the story or rebuild each frame.
const P={stats:{lostForest:{campaign:true,edition:1,step:0,child:{done:true,waved:true}}}};
const rooms=initRooms({P,T:16});
const saved=JSON.stringify(P);
const door={kind:'keeperHome',o:{type:'chapter'}};
const ahead=rooms.peek(door);
assert.equal(ahead.key,'keeperHome');
assert.equal(rooms.peek({kind:'keeperHome',o:{type:'chapter'}}),ahead);
assert.equal(JSON.stringify(P),saved);
assert.equal(rooms.peek(null),null);
// The real cache with real entry: a room built at the door is the one shown.
const {roomCache}=await import('../js/r3d/room-cache.js');
let built=0,freed=0;
const stage=new T.Group(),cache=roomCache(v=>{
  built++;const fx=buildRoom(v.L,tm,glow),dispose=fx.dispose;
  fx.dispose=()=>{freed++;dispose()};return fx;
},stage);
const api={P:{stats:{lostForest:{campaign:true,edition:1,step:0,household:{}}}},T:16,
  sfx(){},toast(){},float(){},save(){},day:()=>1};
const play=initRooms(api);
const cottageDoor={kind:'keeperHome',o:{type:'chapter',door:{x:0,y:0}}};
const enter=()=>{play.enter({kind:'keeperHome',o:{type:'chapter',door:{x:0,y:0}}});play.tick(1/60);return play.view()};
cache.prepare('keeperHome',play.peek(cottageDoor));
const early=built,shownRoom=cache.show('keeperHome',enter());
assert.equal(built,early,'entry reuses the room built at the door');
assert.deepEqual(stage.children,[shownRoom.g]);
// The household changes between approach and entry within one story step.
play.leave(true);
cache.show('cafe',{key:'cafe',L:LAYOUTS.cafe});
assert.equal(freed,1,'a used story room is released');
cache.prepare('keeperHome',play.peek({...cottageDoor}));
api.P.stats.lostForest.household.goodBowl=true;
const stale=built;cache.show('keeperHome',enter());
assert.equal(built,stale+1,'changed layout is rebuilt');
assert.equal(freed,2,'and the stale one released');
// Ordinary rooms come back from reserve.
const again=built;cache.show('cafe',{key:'cafe',L:LAYOUTS.cafe});
assert.equal(built,again);
assert.equal(stage.children.length,1);


// Leave, change the story, and return directly without visiting another room.
const visit=enter(),current=cache.show('keeperHome',visit);
assert.equal(cache.show('keeperHome',play.view()),current);
play.leave(true);
api.P.stats.lostForest.household.goodBowl=false;
assert.notEqual(cache.show('keeperHome',enter()),current);

const {openWardWindows,homeThreshold}=await import('../js/r3d/window-views.js');
for(const name of ['arlen','infirmary','college']){
  const file=fs.readFileSync(new URL('../models/eclipse/'+name+'.glb',import.meta.url));
  const {scene:front}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
  openWardWindows(front,name);front.updateMatrixWorld(true);
  for(const x of [-1.77,1.77])for(const y of [1.43,3.22]){
    const hits=sight(front,new T.Vector3(x+.13,y-.1,3),new T.Vector3(x+.13,y-.1,0));
    const labels=hits.map(h=>h.object.name);
    assert.equal(labels[0],'Ward glass',name+' '+x+' '+y+' '+labels);
    assert.equal(labels[1],'Ward shelves',name+' '+x+' '+y+' '+labels);
  }
}
// A moving door has to clear the sightline all the way into the building.
for(const [name,home] of Object.entries({cottage:'keeperHome',arlen:'washHome',infirmary:'herbHall',college:'starHall'})){
  const file=fs.readFileSync(new URL('../models/eclipse/'+name+'.glb',import.meta.url));
  const {scene:front}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
  const keeper=name==='cottage';
  if(keeper){
    openCottageWindows(front);
    for(const label of ['SootSun','StormBrace','PitchPatch','DoorBell'])front.getObjectByName(label).visible=false;
  }else openWardWindows(front,name);
  const tick=homeThreshold(front,name);
  if(keeper){
    // The leaf shares its vertex buffer with the entire wall. Measure
    // only the indexed triangles that actually swing with the hinge.
    front.updateMatrixWorld(true);
    const bounds=new T.Box3(),p=new T.Vector3();
    for(const panel of front.getObjectByName('Door leaf hinge').children){
      if(panel.name!=='Door leaf')continue;
      const geo=panel.geometry;
      for(const i of geo.index.array)bounds.expandByPoint(
        p.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(panel.matrixWorld).multiply(cottageSite.scale));
    }
    const size=bounds.getSize(p);
    assert(size.x>1.1&&size.x<1.5&&size.y>1.7&&size.y<2.05,'single cottage door at world scale');
  }
  const probe=x=>{
    front.updateMatrixWorld(true);
    return sight(front,new T.Vector3(x,1.19,4),new T.Vector3(x,1.19,0))[0];
  };
  const closed=()=>assert.equal(probe(.13).object.name,'Door leaf',name);
  closed();
  tick({home:'somewhere else'},.5,false,{step:5});closed();
  for(let i=0;i<24;i++)tick({home},1/60,false,{step:5});
  for(const x of keeper?[-.12,0,.13]:[-.24,.13,.29]){
    const h=probe(x);
    assert(!h||h.point.z<1.5,name+' still blocked by '+h?.object.name+' at '+h?.point.z);
    if(keeper)assert(!h||h.point.z<=-1.6,'the cottage opens on its real room');
    else assert.equal(h.object.name,'Threshold');
  }
  if(keeper){
    // Facing away inside the frame holds the door and its hearth spill.
    const spill=front.getObjectByName('Hearth spill');
    tick(null,.5,false,{step:5},null,0,true);
    assert(spill.visible&&spill.material.opacity>.2,'spill through the open door');
    assert((probe(.13)?.point.z??-2)<1.5,'door held for someone in the frame');
  }
  tick(null,.5,false,{step:5});closed();
  if(keeper){
    const spill=front.getObjectByName('Hearth spill');
    assert(!spill.visible,'no spill through a shut door');
    tick(null,.5,false,{step:5},null,0,true);closed(); // hold never opens a shut door
    tick({home},.5,false,{step:4});assert(!spill.visible,'a cold hearth spills nothing');
    tick(null,.5,false,{step:5});
    // Nothing of the doorway reaches far past the wall the player collides with.
    for(const x of [-.6,-.262,.262,.6])assert(!sight(front.getObjectByName('Threshold'),new T.Vector3(x,1.2,4),new T.Vector3(x,1.2,0)).some(h=>h.point.z>1.8));
  }
  if(keeper){
    // The renderer's own door call, fed by a player who turns in the frame.
    const view=fs.readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
    const from=view.indexOf('        if(obj.userData.homeDoor){'),to=view.indexOf('        if(obj.userData.dial)',from);
    assert(from>0&&to>from);
    const call=new Function('obj','G','camera','pz','doorway','dt','chapter','storyCamera','t','TS','cottageSite','cottageDoor','inDoorFrame',view.slice(from,to));
    const obj={userData:{homeDoor:tick,cutaway:true}},facade={id:'keeperHome',ward:0,x:440.5*16,y:201.9*16};
    const leaf=front.getObjectByName('Door leaf hinge');
    const step=(x,z,angle,placed)=>call(obj,{P:{x:x*16,y:z*16},room:placed?{placed}:null,gentle:false},
      {position:{z:z+3}},z,!placed&&approaching(facade,16,x,z,angle)?{home}:null,1/60,{step:5},null,0,16,
      cottageSite,{home},inDoorFrame);
    const north=-Math.PI/2,south=Math.PI/2;
    // In, turning every way on the sill; then out, facing away.
    for(let z=202.3;z>201.3;z-=.05)step(440.5,z,north,false);
    for(const angle of [0,south,Math.PI,north,south])for(let i=0;i<30;i++){
      step(440.5,201.4,angle,false);
      assert(leaf.rotation.y>.5,'the door never shuts on a turning player');
    }
    for(let z=201.4;z>199.6;z-=.05)step(440.5,z,north,true);
    for(let z=199.6;z<201.9;z+=.05){
      step(440.5,z,south,z<=201.7);
      assert(leaf.rotation.y>1.4,'open all the way out');
    }
    for(let i=0;i<60;i++)step(440.5,202.6,south,false);
    assert.equal(leaf.rotation.y,0,'shut once clear of the frame');
  }
  tick({home},0,true,{step:5});assert((probe(.13)?.point.z??-2)<1.5);
  if(keeper){tick({home},0,false,{step:2},0);closed()}
}
for(const kind of ['washHome','starHall','herbHall']){
  const fx=room(chapterLayout(kind,{step:12}));
  for(const x of [3.6,4.4,9.6,10.4]){
    const hit=through(fx,[x,1.36,2.5],[x,1.36,0]);
    assert.equal(hit?.object.name,'Window view',kind+' '+x+' '+hit?.object.name);
  }
  fx.dispose();
}
const {streamOutlands}=await import('../js/r3d/outlands.js');
const {outposts}=await import('../js/eclipse/outlands.js');
const village=new T.Scene(),load=streamOutlands(village,()=>0);
let homes=0;
for(const {name,x,z,ruin} of outposts){
  if(ruin)continue;
  load(true,x,z);village.updateMatrixWorld(true);
  for(const m of village.children.filter(m=>m.name.startsWith(name+' · '))){
    const side=Number(m.name.split(' · ')[1])%2?-1:1;
    for(const direction of [-1,1]){
      for(const [u,y,w,a,b] of [[1.3*direction+.11,1.37,3,0,-1],[side*3,1.64,direction*.87,-side,0]]){
        const from=m.position.clone().add(new T.Vector3(u,y,w));
        const hits=sight(m,from,from.clone().add(new T.Vector3(a,0,b)));
        assert.equal(hits[0]?.object.name,'Village glass',m.name+' '+u+' '+w);
        assert(hits.some(h=>h.object===m&&h.distance>hits[0].distance+.25),m.name+' empty');
      }
    }
    homes++;
  }
  load(false,x,z);
}
assert.equal(homes,18);
const {chapterDoor}=await import('../js/eclipse/interiors.js');
const f={campaign:true,step:5,age:12,away:false};
const player={x:440.5*16,y:205*16,stats:{lostForest:f}};
assert.equal(chapterDoor(player,16,false),undefined);
assert.equal(chapterDoor(player,16,false,5)?.chapterRoom,'keeperHome');
const {lodgingAt,villageHouses}=await import('../js/eclipse/lodgings.js');
const villageDoor=villageHouses[0].door;
assert.equal(lodgingAt([],villageDoor.x,villageDoor.y+48,f),undefined);
assert.equal(lodgingAt([],villageDoor.x,villageDoor.y+48,f,80),villageHouses[0]);
console.log('Window sightlines, village and ward glass, approach ranges and room reuse passed');
