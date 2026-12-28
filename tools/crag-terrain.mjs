import {ford,riverGround,riverLevel,bend} from '../js/eclipse/ford.js';
// Runs the renderer's own height pass over the real Lost Forest, sculpted and
// original, to check what the crag profile is allowed to move.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';
import * as W from '../js/world.js';
import * as ridge from '../js/eclipse/ridge.js';
import {outposts} from '../js/eclipse/outlands.js';
import {trails} from '../js/eclipse/trails.js';
import {hollowTrail} from '../js/eclipse/hollow.js';
import {walkPoint} from '../js/eclipse/meadow-layout.js';
import {trail} from '../js/eclipse/forest.js';

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const source=read('../js/r3d/world3d.js'), lines=source.split('\n');
const line=(file,start)=>file.split('\n').find(l=>l.startsWith(start)).replace(/^export /,'');
const from=lines.findIndex(l=>l.includes('const cols = tileColors(FL)'));
const to=lines.findIndex(l=>l.includes('const normals = terrainNormals(H,n1)'));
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
