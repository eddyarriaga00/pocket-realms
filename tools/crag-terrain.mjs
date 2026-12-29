import {approach,surveyCaves} from '../js/eclipse/cave-map.js';
import {ford,riverGround,riverLevel,bend} from '../js/eclipse/ford.js';
// Runs the renderer's own height pass over the real Lost Forest, sculpted and
// original, to check what the crag profile is allowed to move.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';
import * as W from '../js/world.js';
import * as ridge from '../js/eclipse/ridge.js';
import {caveRock,caveHides,crosses} from '../js/r3d/cave-rock.js';
import {outposts} from '../js/eclipse/outlands.js';
import {trails} from '../js/eclipse/trails.js';
import {hollowTrail} from '../js/eclipse/hollow.js';
import {walkPoint} from '../js/eclipse/meadow-layout.js';
import {trail} from '../js/eclipse/forest.js';

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const source=read('../js/r3d/world3d.js'), lines=source.split('\n');
const line=(file,start)=>file.split('\n').find(l=>l.startsWith(start)).replace(/^export /,'');
const from=lines.findIndex(l=>l.includes('const cols = tileColors(FL)'));
const to=lines.findIndex(l=>l.includes('// the mountain over each cave:'));
const pass=lines.slice(from,to).join('\n');
// Reconstruct the previous rock profile without turning off the coastal
// headland, roads, story plateaus or the renderer's other campaign rules.
const original=pass.replace('const peak = !coastalRise ? spire :','const peak = true ? spire :')
  .replace('if (coastalRise && at) at = cragRoof(at, was);','')
  .replace('coastalRise ? .44 : 1','1');
assert.ok(original!==pass && !original.includes('cragRoof(') && original.includes('true ? spire :'),'height pass moved');

const world=W.genWorld(W.FLOORS[1].seed,1), {N,STONE}=W;
const scope={ford,riverGround,T,N,TS:W.T,FL:1,world,pal:{snow:'#ffffff'},tileColors:W.tileColors,BMUL:{},
  DEEP:W.DEEP,WATER:W.WATER,SHORE:W.SHORE,GRASS:W.GRASS,FOREST:W.FOREST,SNOW:W.SNOW,STONE,
  G:{eclipseTerrain:true,P:{stats:{lostForest:{campaign:true}}}},liveCity:()=>null,forestBed:()=>null,
  outposts,woodWorld:()=>false,inWard:()=>false,shelterSite:null,outputs:null,...ridge};
const helpers=[line(source,'const clamp = '),line(source,'const BASE_H'),
  line(read('../js/r3d/props.js'),'export const h2'),line(source,'const vn = ')].join('\n');
function heights(code){
  const run=new Function(...Object.keys(scope),
    `${helpers}\nlet H,Ht,cave,caveLid,bedShade,tileCol,bcol;\nreturn function*(){${code}\nreturn {H,Ht,cave};}`);
  const build=run(...Object.values(scope))();
  let step;do step=build.next();while(!step.done);
  return step.value;
}
// Isolate the crag change from the subsequent river grading.
const uncut=code=>code.slice(0,code.indexOf('    if(coastalRise){\n      const bed=H[ford.z'));
assert.ok(uncut(pass).includes('strip(j,')&&!uncut(pass).includes('riverGround('));
const now=heights(uncut(pass)), was=heights(uncut(original)), river=heights(pass);

const n1=N+1, around=(i,j)=>[[i-1,j-1],[i,j-1],[i-1,j],[i,j]].map(([x,y])=>y*N+x);
const lid=(m,i,j)=>m.cave[j*N+i]&&[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>{
  const q=(j+b)*n1+i+a;return m.Ht[q]-m.H[q]>=1.9;
});
let moved=0,raised=0,lids=0,open=Infinity,stepNow=0,stepWas=0;
for(let j=1;j<N;j++)for(let i=1;i<N;i++){
  const q=j*n1+i, d=now.H[q]-was.H[q];
  if(!around(i,j).some(k=>world.tiles[k]===STONE))assert.equal(d,0,'ground clear of crags moved '+[i,j]);
  else if(Math.abs(d)>.01){moved++;if(d>0)raised=Math.max(raised,d);}
}
for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
  const a=!!lid(was,i,j), b=!!lid(now,i,j);
  assert.equal(b,a,'cave roof footprint '+[i,j]);
  if(!b)continue;
  lids++;
  for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
    const q=(j+v)*n1+i+u;open=Math.min(open,now.Ht[q]-.45-now.H[q]);
  }
  for(const [u,v] of [[1,0],[0,1]]){
    const q=j*n1+i,p=(j+v)*n1+i+u;
    stepNow=Math.max(stepNow,Math.abs(now.Ht[p]-now.Ht[q]));
    stepWas=Math.max(stepWas,Math.abs(was.Ht[p]-was.Ht[q]));
  }
}
const rise=m=>{let most=0;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
  const q=j*n1+i;
  for(const p of [q+1,q+n1])if(around(i,j).some(k=>world.tiles[k]===STONE))most=Math.max(most,Math.abs(m.H[p]-m.H[q]));
}return most;};
// Routes, story spots, roads and the bridge approaches keep their height.
const height=(m,x,z)=>{
  const i=x|0,j=z|0,u=x-i,v=z-j,H=m.H;
  return (H[j*n1+i]*(1-u)+H[j*n1+i+1]*u)*(1-v)+(H[(j+1)*n1+i]*(1-u)+H[(j+1)*n1+i+1]*u)*v;
};
const along=l=>l.slice(1).flatMap((b,n)=>Array.from({length:41},(_,k)=>
  [0,1].map(c=>l[n][c]+(b[c]-l[n][c])*k/40)));
const kept={
  trails:trails.flatMap(along),
  hollow:Array.from({length:201},(_,i)=>walkPoint(hollowTrail,i/200)),
  story:trail.map(t=>[t.x/16,t.y/16]),
  bridge:Array.from({length:29*65},(_,k)=>[439+(k%29)/10,220+(k/29|0)/8]),
  roads:[...world.road.keys()].filter(k=>world.road[k]).map(k=>[k%N+.5,(k/N|0)+.5])
};
for(const [name,points] of Object.entries(kept))for(const [x,z] of points)
  assert.equal(height(now,x,z),height(was,x,z),name+' moved at '+[x,z]);
const riverHill=m=>{
  let step=0,peak=0;
  for(let j=217;j<=223;j++)for(let i=448;i<=453;i++){
    const q=j*n1+i;
    peak=Math.max(peak,m.H[q]);
    step=Math.max(step,Math.abs(m.H[q]-m.H[q+1]),Math.abs(m.H[q]-m.H[q+n1]));
  }
  return {step,peak};
};
const oldBank=riverHill(was),bank=riverHill(now);
assert.ok(bank.step<oldBank.step*.55 && bank.peak<oldBank.peak*.65,'lamp detour should have a low crest');
assert.ok(lids>0&&moved>0);
console.log('River hill by the wayside lamp',oldBank,bank);
assert.equal(raised,0,'sculpting only lowers ground');
assert.ok(open>=2,'headroom under cave roofs');
assert.ok(stepNow<=stepWas&&rise(now)<=rise(was),'no steeper than before');
console.log('Crag terrain: routes unmoved, same cave roofs',
  {moved,lids,headroom:open,roofStep:[stepWas,stepNow],walkStep:[rise(was),rise(now)]});

// Real final height field against the last release. The new banks are
// allowed to move, the trails, bridge, quest anchors and cave cells aren't.
for(const [name,points] of Object.entries(kept))for(const [x,z] of points)
  assert.equal(height(river,x,z),height(now,x,z),name+' moved beside river '+[x,z]);
const crest=riverHill(river);
console.log('After river grade',crest);
assert.ok(crest.step<=bank.step && crest.peak<=bank.peak);
let changed=0;
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const q=j*n1+i;
  if(river.H[q]===now.H[q])continue;
  assert.ok(i>=426&&i<=455&&j>=218&&j<=228,'remote change '+[i,j]);
  assert.equal(now.H[q],now.Ht[q],'cave roof '+[i,j]);
  assert.equal(river.H[q],river.Ht[q]);
  changed++;
}
assert.ok(changed>40 && changed<240);
const bed=height(river,440.5,227.6);
let last=Infinity;
for(let i=-112;i<=112;i++){
  const dx=i/8,level=bed+riverLevel(dx);
  assert.ok(level<=last,'upstream flow at '+dx);
  last=level;
  for(const side of [-.54,0,.54]){
    const x=ford.x+dx,z=ford.z+bend(dx)+side,land=ridge.stoneSurface(river.H,n1,x,z);
    assert.ok(land<level-.01,'channel blocked at '+[x,z,land,level]);
  }
}
assert.ok(last<-.22,'river must meet the sea');

// Cave roofs on the final ground: rock reaches the hillside, mouths stay clear.
const h2=new Function(`${line(read('../js/r3d/props.js'),'export const h2')}\nreturn h2;`)();
const noise=new Function('h2',`${line(source,'const vn = ')}\nreturn vn;`)(h2);
const roofs=new Uint8Array(N*N);
for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++)if(lid(river,i,j))roofs[j*N+i]=1;
const footprint=roofs.slice();
const refGround=river.H.slice();
const rocks=caveRock({N,H:river.H,Ht:river.Ht,lid:roofs,cave:river.cave,road:world.road,noise,hash:h2,grade:true,access:e=>approach(world,e)});
let piece=rocks.next(),progress=0;
while(!piece.done){
  assert.ok(piece.value>progress&&piece.value<=1);
  progress=piece.value;piece=rocks.next();
}
const hill=piece.value;
assert.ok(progress>0,'yield during cave construction');
assert.deepEqual(roofs,footprint,'the walked-in cave footprint is untouched');
assert.ok(hill.roofed.every((v,k)=>!v||roofs[k]),'no new roofs');
assert.ok(hill.mouths.length>0&&hill.walls.length>0&&hill.boulders.length>0);
const ground=(x,z)=>ridge.stoneSurface(river.H,n1,x,z);
const tris=[],uses=new Map(),name=p=>p.map(v=>v.toFixed(4)).join();
assert.equal(hill.shell.hill.length,hill.shell.pos.length/3);
assert.equal(hill.under.hill.length,hill.under.pos.length/3);
for(let q=0;q<hill.shell.pos.length;q+=9){
  const t=[0,3,6].map(o=>hill.shell.pos.slice(q+o,q+o+3));
  assert.ok(t.flat().every(Number.isFinite));tris.push({t,id:hill.shell.hill[q/3]});
  for(let e=0;e<3;e++){
    const pair=[t[e],t[(e+1)%3]],id=pair.map(name).sort().join('|');
    uses.set(id,{n:(uses.get(id)?.n||0)+1,pair});
  }
}
// Every open edge is buried along its whole length, or joins the ceiling.
const along12=(a,b,test)=>Array.from({length:49},(_,s)=>a.map((v,c)=>v+(b[c]-v)*s/48)).every(test);
const buried=([x,y,z])=>y<=ground(x,z)-.02;
const onCeiling=([x,y,z])=>{
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
  if(u&&v)return false;
  const at=u?[hill.ceil(i,j),hill.ceil(i+1,j),u]:v?[hill.ceil(i,j),hill.ceil(i,j+1),v]:[hill.ceil(i,j),0,0];
  return Math.abs(y-(at[0]*(1-at[2])+at[1]*at[2]))<1e-6;
};
for(const {n,pair:[a,b]} of uses.values()){
  if(n>1||Math.hypot(a[0]-b[0],a[2]-b[2])<1e-6)continue;
  assert.ok(along12(a,b,buried)||(onCeiling(a)&&onCeiling(b)),'floating rock edge at '+name(a)+' '+name(b));
}
const near=new Map();
for(const tri of tris){
  const xs=tri.t.map(p=>p[0]),zs=tri.t.map(p=>p[2]);
  for(let j=Math.floor(Math.min(...zs));j<=Math.floor(Math.max(...zs));j++)
    for(let i=Math.floor(Math.min(...xs));i<=Math.floor(Math.max(...xs));i++){
      if(!near.has(i+','+j))near.set(i+','+j,[]);near.get(i+','+j).push(tri);
    }
}
const struck=(from,to)=>{
  const found=new Set(),steps=Math.ceil(Math.hypot(to[0]-from[0],to[2]-from[2])*4)||1,seen=new Set();
  for(let s=0;s<=steps;s++){
    const x=from[0]+(to[0]-from[0])*s/steps,z=from[2]+(to[2]-from[2])*s/steps;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const tri of near.get((Math.floor(x)+a)+','+(Math.floor(z)+b))||[])seen.add(tri);
  }
  for(const tri of seen)if(crosses(from,to,tri.t))found.add(tri.id);
  return found;
};
const point=(e,u,out,lift)=>{
  const x=e.a[0]+(e.b[0]-e.a[0])*u+e.n[0]*out,z=e.a[1]+(e.b[1]-e.a[1])*u+e.n[1]*out;
  return [x,ground(x,z)+lift,z];
};
// Every roof keeps an entrance a traveller fits through, at knee to head.
const passable=e=>{
  for(const u of [.25,.375,.5,.625,.75])for(const lift of [.3,.7,1.1,1.3])
    for(const [a,b] of [[-.45,0],[0,.6],[.6,1.2]])
      if(struck(point(e,u,a,lift),point(e,u,b,lift)).size)return false;
  return true;
};
const clear=hill.mouths.filter(passable),entered=new Set(clear.map(e=>e.k)),walled=new Set(hill.walls.map(e=>e.k));
for(const [route,pts] of Object.entries(kept))for(const [x,z] of pts)assert.equal(ground(x,z),ridge.stoneSurface(refGround,n1,x,z),'cut '+route+' at '+[x,z]);
const mapped=surveyCaves(world,hill.mouths);
assert.ok(hill.mouths.filter(e=>e.main).every(passable),'no marked entrance obstructed');
assert.equal(new Set(mapped.map(([x,z])=>Math.floor(z)*N+Math.floor(x))).size,mapped.length);
assert.ok([...hill.cuts].every(([q])=>river.H[q]<=refGround[q]&&Number.isFinite(river.H[q])));
let patchCount=0,bare=0;
for(let k=0,seen=new Set();k<N*N;k++){
  if(!hill.roofed[k]||seen.has(k))continue;
  const patch=[k];seen.add(k);
  for(let h=0;h<patch.length;h++)for(const d of [1,-1,N,-N]){
    const m=patch[h]+d;if(hill.roofed[m]&&!seen.has(m)){seen.add(m);patch.push(m);}
  }
  patchCount++;
  assert.ok(patch.some(t=>entered.has(t)),'roof without a clear entrance at '+[k%N,k/N|0]);
  if(!patch.some(t=>walled.has(t)))bare++;
}
assert.equal(mapped.length,patchCount,'one usable map pin per roof');
assert.equal(bare,0,'every roof stands on rock');
// Quest trails and roads never run into a wall.
for(const [route,points] of Object.entries(kept))for(let n=1;n<points.length;n++){
  const [a,b]=[points[n-1],points[n]];
  if(Math.hypot(b[0]-a[0],b[1]-a[1])>1)continue;
  assert.equal(struck([a[0],ground(...a)+.7,a[1]],[b[0],ground(...b)+.7,b[1]]).size,0,route+' crosses cave rock at '+a);
}
const closed=hill.walls.filter(e=>struck(point(e,.497,-.05,1),point(e,.497,2.6,1)).size||
  ground(e.a[0]+e.n[0],e.a[1]+e.n[1])>ground(e.a[0],e.a[1])+1).length;
// Orbit the camera round travellers by the walls: any hill in the way is found.
// The camera can also be hidden behind a ceiling, so file those faces too.
for(let q=0;q<hill.under.pos.length;q+=9){
  const t=[0,3,6].map(o=>hill.under.pos.slice(q+o,q+o+3)),xs=t.map(p=>p[0]),zs=t.map(p=>p[2]),tri={t,id:hill.under.hill[q/3]};
  for(let j=Math.floor(Math.min(...zs));j<=Math.floor(Math.max(...zs));j++)
    for(let i=Math.floor(Math.min(...xs));i<=Math.floor(Math.max(...xs));i++){
      if(!near.has(i+','+j))near.set(i+','+j,[]);near.get(i+','+j).push(tri);
    }
}
let blockedViews=0,missed=0,clearViews=0,thinned=0;
for(let w=0;w<hill.walls.length;w+=5){
  const at=point(hill.walls[w],.5,-.3,.8);
  for(let yaw=0;yaw<6.28;yaw+=Math.PI/8)for(const [dist,pitch] of [[6,.25],[9,.55],[12,.9]]){
    const cam=[at[0]+Math.sin(yaw)*Math.cos(pitch)*dist,at[1]+Math.sin(pitch)*dist,at[2]+Math.cos(yaw)*Math.cos(pitch)*dist];
    const rock=struck(cam,cam.map((v,c)=>v+(at[c]-v)*.92));
    const [id]=caveHides(hill.cover,N,{x:cam[0],y:cam[1],z:cam[2]},{x:at[0],y:at[1],z:at[2]});
    if(rock.size){blockedViews++;if(!id)missed++;}
    else{clearViews++;if(id)thinned++;}
  }
}
assert.equal(thinned,0,'clear views stay solid');
assert.ok(missed<blockedViews*.01,'hidden traveller '+missed+'/'+blockedViews);
assert.deepEqual(caveHides(hill.cover,N,{x:5,y:40,z:5},{x:6,y:39,z:6}),[0,0]);
console.log('Cave hillsides grounded',{roofs:hill.roofed.reduce((n,v)=>n+v,0),triangles:(hill.shell.pos.length+hill.under.pos.length)/9,
  roofCount:patchCount,mouths:hill.mouths.length,clear:clear.length,walls:hill.walls.length,closed,boulders:hill.boulders.length,views:{blockedViews,missed,clearViews,thinned}});
