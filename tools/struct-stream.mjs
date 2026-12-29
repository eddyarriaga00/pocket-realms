// Streamed structures must show, tick and light exactly what a scan of every cached mesh would.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../js/vendor/three.module.min.js';
import {genWorld,FLOORS,T,N} from '../js/world.js';
import {structStream} from '../js/r3d/struct-stream.js';

const CH=16, REACH=50;
const read=path=>readFileSync(new URL('../js/r3d/'+path,import.meta.url),'utf8');
// Distances come from the renderer's own Chunks, so the two cannot drift apart.
const {Chunks}=await import('data:text/javascript;base64,'+Buffer.from(read('chunks.js')
  .replace("'three'",JSON.stringify(new URL('../js/vendor/three.module.min.js',import.meta.url).href))).toString('base64'));
const heights=new Float32Array((N+1)**2), camera=new THREE.PerspectiveCamera();
camera.updateMatrixWorld();
const reference=new Chunks(N,heights,N+1);
let at='';
function dist(x,z,fx,fz){
  if(at!==fx+','+fz){reference.update(camera,fx,fz,100);at=fx+','+fz}
  return reference.at(x,z).d;
}
const scene=new Set(), parent={add:m=>scene.add(m),remove:m=>scene.delete(m)};
const stream=structStream(N,parent,CH);
const world=genWorld(FLOORS[1].seed,1);
const objects=world.objects.filter(o=>!['tree','rock','bush'].includes(o.type));
// Built pieces, including one far from everything else.
for(const [x,y] of [[20,20],[21,20],[400,430]])objects.push({x:x*T+8,y:y*T+8,type:'wall',piece:'wall'});
const meshes=new Map();
for(const o of objects){
  const x=o.x/T,z=o.y/T;
  stream.add(o,x,z);
  const m={o,x,z,visible:false};
  meshes.set(o,m);
}

let frames=0, fullFrame=0, localFrame=0;
function frame(fx,fz,fog,tx=fx,tz=fz){
  const visible=fog+8;
  stream.focus(fx,fz,visible,tx,tz,REACH);
  const list=stream.shown(), shown=new Set(list.map(e=>e.m));
  assert.equal(shown.size,list.length,'no duplicates');
  assert.deepEqual(new Set(scene),shown,'scene holds exactly the frame list');
  let last=-1;
  for(const {m,seq} of list){
    assert.ok(seq>last,'world order is kept'); last=seq;
    m.visible=dist(m.x,m.z,fx,fz)<visible;
  }
  for(const m of meshes.values()){
    const d=dist(m.x,m.z,fx,fz);
    if(d<visible){assert.ok(shown.has(m),'visible mesh missing');assert.ok(m.visible)}
    else assert.ok(!m.visible,'mesh beyond the fog left visible');
    if((m.x-tx)**2+(m.z-tz)**2<=REACH**2)assert.ok(shown.has(m),'tick or light source missing');
    // Hysteresis is bounded: nothing far beyond both ranges stays attached.
    if(d>=visible+16+1e-9 && Math.hypot(m.x-tx,m.z-tz)>REACH+16+CH*Math.SQRT2)assert.ok(!shown.has(m),'distant mesh retained');
  }
  frames++; fullFrame+=meshes.size; localFrame+=list.length;
}

// Meshes mounted before the first focus stay detached until wanted.
for(const [o,m] of meshes)stream.mount(o,m);
assert.equal(scene.size,0);
const sx=world.spawn.x/T, sz=world.spawn.y/T;
for(let i=0;i<=160;i++)frame(sx+i*.37,sz+i*.21,80);
// Cutaway and cinematic targets away from the player; mist, caves and storms.
for(const fog of [80,54,44,26,25,80])frame(sx,sz,fog,sx+38,sz-52);
// Teleports, island edges and back again.
for(const [x,z] of [[0,0],[N-1,N-1],[400,430],[sx,sz],[-3,N+3],[20,20],[sx,sz]])frame(x,z,54);

// Walking back and forth across one retirement edge must not churn the scene.
const edge=Math.ceil(sx/CH)*CH;
for(let i=0;i<4;i++){frame(edge-2,sz,54);frame(edge+2,sz,54)}
const {attached,detached,tested}=stream.stats;
for(let i=0;i<40;i++)frame(edge+(i&1?2:-2),sz,54);
assert.equal(stream.stats.attached,attached);
assert.equal(stream.stats.detached,detached);
// A stationary view does no streaming work at all.
frame(sx,sz,54);
const still=stream.stats.tested;
for(let i=0;i<20;i++)frame(sx,sz,54);
assert.equal(stream.stats.tested,still);
assert.ok(stream.stats.tested>tested);

// Removal, a replacement mesh, and a late mount in live and retired squares.
const nearest=stream.shown()[0];
const {o,m}=nearest;
stream.drop(o); meshes.delete(o);
assert.ok(!scene.has(m)&&!m.visible);
frame(sx,sz,54);
const next={o,x:m.x,z:m.z,visible:false};
meshes.set(o,next); stream.mount(o,next);
assert.ok(scene.has(next),'a mount in a live square attaches at once');
frame(sx,sz,54);
const far=objects.at(-1), farMesh=meshes.get(far);
stream.drop(far); stream.mount(far,farMesh);
assert.ok(!scene.has(farMesh),'a mount in a retired square waits');
assert.ok(stream.near(far.x/T,far.y/T,8).some(e=>e.m===farMesh),'cached meshes remain queryable');

// The build scan reaches every piece, everything in range and anything still listed.
const seen=new Set(), before=stream.stats.visited;
stream.each(sx,sz,54+24,q=>seen.add(q));
const local=stream.stats.visited-before;
assert.equal(seen.size,local,'each candidate once');
for(const q of objects)if(q.piece||dist(q.x/T,q.y/T,sx,sz)<=54+24)assert.ok(seen.has(q));
for(const e of stream.shown())assert.ok(seen.has(e.o));
assert.ok(local<objects.length/2,'build scan is local');
assert.ok(localFrame<fullFrame/2,'frame list is local');

// Floor change or reload empties the scene and can be filled again.
stream.clear();
assert.equal(scene.size,0); assert.equal(stream.shown().length,0);
stream.add(o,o.x/T,o.y/T); stream.mount(o,next);
stream.focus(o.x/T,o.y/T,62,o.x/T,o.y/T,REACH);
assert.deepEqual(stream.shown().map(e=>e.m),[next]);

console.log({structures:objects.length,frames,meshesPerFrame:{full:Math.round(fullFrame/frames),streamed:Math.round(localFrame/frames)},buildScan:{full:objects.length,streamed:local}});

// The renderer's own build, preload and kit replacement code, driven over every floor.
const world3d=read('world3d.js');
const cut=(from,to)=>{
  const a=world3d.indexOf(from), b=world3d.indexOf(to,a);
  assert.ok(a>=0&&b>a,'renderer source moved: '+from);
  return world3d.slice(a,b);
};
const building=cut('  const preload=[];','  /* ---------- fight marks');
const swaps=cut('if (CITY.ready && !cityIn && world)','const P = G.P, t = G.time; UT.value');
function harness(floor,spawn){
  const world=genWorld(FLOORS[floor].seed,Number(floor));
  const scene=new Set(); scene.fog={far:54}; scene.remove=m=>scene.delete(m);
  const builds=new Map(), props=new Map(), chunks=new Chunks(N,heights,N+1);
  let clock=0, step=0;
  const env={world,props,chunks,scene,structs:structStream(N,scene,CH),tileMap:new Map(),
    buildStruct:o=>{
      builds.set(o,(builds.get(o)||0)+1);
      return {o,visible:false,userData:{},rotation:{},position:{set(x,y,z){this.x=x;this.z=z}},scale:{setScalar(){}}};
    },
    performance:{now:()=>clock+=step}};
  const run=new Function('env',`
    const {world,props,chunks,scene,structs,tileMap,buildStruct,performance}=env;
    const NATK={tree:1,rock:1,bush:1},HAND={},TS=16,WL=0,G={},gy=()=>0,hRaw=()=>0,isWall=o=>!!o;
    let scanI=0,built=0;
    ${building}
    let cityIn=false,vilIn=false;
    const CITY={ready:false},VILLAGE={ready:false},makeTraffic=()=>{};
    return {syncStructs,warmStructs,preload,
      swap(){CITY.ready=VILLAGE.ready=true;${swaps} return structFog;}};`)(env);
  const [sx,sz]=spawn||[world.spawn.x/T,world.spawn.y/T];
  const list=world.objects.filter(o=>!['tree','rock','bush'].includes(o.type));
  // One renderer frame. Every mesh the old full scan would show must be attached.
  function view(fx,fz,{tx=fx,tz=fz,scan=true}={}){
    chunks.update(camera,fx,fz,100);
    if(scan)run.syncStructs(fx,fz);
    if(run.preload.length)run.warmStructs();
    env.structs.focus(fx,fz,scene.fog.far+8,tx,tz,REACH);
    for(const {o,m} of env.structs.shown())m.visible=chunks.at(m.position.x,m.position.z).d<scene.fog.far+8;
    for(const o of list){
      const m=props.get(o), d=chunks.at(o.x/T,o.y/T).d;
      if(!o.gone&&d<=scene.fog.far+16)assert.ok(props.has(o),'floor '+floor+' left a structure unbuilt');
      if(!m)continue;
      const visible=!o.gone&&chunks.at(m.position.x,m.position.z).d<scene.fog.far+8;
      assert.equal(scene.has(m)&&m.visible,visible,'floor '+floor+' visibility and shadow casters differ');
    }
  }
  return {world,env,run,scene,props,builds,list,chunks,sx,sz,view,slow:v=>step=v?2:0};
}

const totals={};
for(const floor of Object.keys(FLOORS)){
  // A cold start whose camera already cuts away from the player. Construction follows the player, as before.
  const h=harness(floor), {view,props,scene,list,sx,sz,chunks}=h;
  const tx=sx>N/2?sx-200:sx+200, tz=sz>N/2?sz-200:sz+200;
  view(sx,sz,{tx,tz});
  for(const o of props.keys())if(!o.piece)assert.ok(chunks.at(o.x/T,o.y/T).d<=scene.fog.far+24);

  // A slow device builds one of the outer ring per frame, then the player teleports before it finishes.
  h.slow(true);
  view(sx,sz); view(sx+9,sz);
  const queued=h.run.preload.length;
  if(queued){
    const distances=h.run.preload.map(o=>chunks.at(o.x/T,o.y/T).d);
    assert.deepEqual(distances,[...distances].sort((a,b)=>b-a),'nearest is prepared first');
  }
  view(tx,tz); view(sx,sz);
  for(let i=0;h.run.preload.length&&i<10000;i++)view(sx,sz,{scan:false});
  assert.equal(h.run.preload.length,0);
  h.slow(false);
  for(const count of h.builds.values())assert.equal(count,1,'interrupted preload built twice');

  // Harvested while retired: the cache lets go at the next scan and a cutaway cannot bring it back.
  view(sx,sz);
  const victim=list.find(o=>props.get(o)&&!o.piece);
  const mesh=props.get(victim);
  view(tx,tz);
  assert.ok(!scene.has(mesh));
  victim.gone=true;
  view(tx,tz,{tx:victim.x/T,tz:victim.y/T});
  assert.ok(!props.has(victim)&&!scene.has(mesh));
  assert.ok(!h.env.structs.near(victim.x/T,victim.y/T,8).some(e=>e.m===mesh));

  // City and village kits arrive: old stand-ins leave the cache and the stream, then rebuild once.
  view(sx,sz);
  const before=new Map(props);
  const scanAfterSwap=h.run.swap();
  const replaced=[...before].filter(([o,m])=>!props.has(o)&&m);
  if(replaced.length)assert.equal(scanAfterSwap,-1,'kit swap needs a same-frame scan');
  for(const [o,m] of replaced)assert.ok(!scene.has(m)&&!h.env.structs.near(o.x/T,o.y/T,8).some(e=>e.m===m));
  view(sx,sz);
  for(const [o,m] of replaced)if(props.get(o))assert.notEqual(props.get(o),m);

  // Camera clearance: nearby meshes cover every footprint the old full scan could use.
  let footprints=0;
  for(const o of h.world.objects){
    if(!o.rect)continue;
    const [i,j,w,d]=o.rect;
    assert.ok(Math.abs(i+w/2-o.x/T)+w/2<=32&&Math.abs(j+d/2-o.y/T)+d/2<=32);
    if(!props.get(o))continue;
    const reach=6, edge=i+w/2+reach+w/2-.01;
    assert.ok(h.env.structs.near(edge,j+d/2,reach+32).some(e=>e.o===o));
    footprints++;
  }
  totals[floor]={structures:list.length,built:h.builds.size,replaced:replaced.length,footprints};
}
console.table(totals);
