// node tools/frame-churn.mjs — per-frame work that must stay out of the hot path.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
const T=await import('three');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const flat=g=>{g.computeBoundingBox();const s=g.boundingBox.getSize(new T.Vector3());return Math.min(s.x,s.y,s.z)<1e-6};

// One pass is only the same picture on flat geometry.
const world=read('js/r3d/world3d.js');
const shapes=world.match(/const G_RING = .*;/)[0];
const made=new Function('T','flatG',shapes+'return {G_RING,G_DISC,G_PLANE,G_ARC,G_ARC2,G_BAND}')(T,g=>g.rotateX(-Math.PI/2));
for(const [name,g] of Object.entries(made))assert(flat(g),name+' is flat');
const uses=[...world.matchAll(/new T\.Mesh\(\s*(\w+)\s*,\s*flatM\(/g)].map(m=>m[1]);
assert.equal(uses.length,world.match(/flatM\(/g).length,'every flatM names its geometry');
assert.equal(uses.length,8);
for(const name of uses)assert(name in made,'flatM on unchecked geometry '+name);

const brush=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:brush,apply:()=>brush,set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>brush})};
const {createGuidance}=await import('../js/r3d/guidance.js');
const scene=new T.Scene();
createGuidance(scene,new T.Texture(),()=>0,16,()=>()=>{});
const arrows=scene.children.find(o=>o.isInstancedMesh);
assert(arrows.material.forceSinglePass&&flat(arrows.geometry));
assert(!arrows.material.map&&!arrows.material.fog&&!arrows.instanceColor,'one colour, so arrow order cannot show');

// The warning shapes set one pass on their own material, so build them as the game does.
const warnings=new Function('T','pool',world.slice(world.indexOf('const pTell = pool('),world.indexOf('const pSpike = pool('))+'return pTell')(T,make=>make());
assert.equal(warnings.children.length,6);
for(const m of warnings.children)assert(m.isMesh&&!m.isInstancedMesh&&m.material.forceSinglePass&&flat(m.geometry),'warning shape is flat');
// Any other one-pass switch needs its own check here. The steam one predates this file.
assert.equal(world.match(/forceSinglePass/g).length,3);

// The four water probes answer as the old array walk did, in the same order,
// with bridges, floes and swimming each able to change between calls.
const game=read('js/game.js'),TILE=16;
const source=['const tkey','function wetEdge','  if (wetEdge('].map(start=>game.split('\n').find(line=>line.startsWith(start)));
const bridgeSet=new Set(),ice=new Set(),seen=[];
const wet=(u,v)=>(Math.floor(u/TILE)+Math.floor(v/TILE)*3)%4===0;
const rig=new Function('T','world','solidTile','bridgeSet','ice',`let swimPass=false;
  ${source[0]}
  ${source[1]}
  return {tkey,swim:v=>swimPass=v,hit:(x,y,r)=>{
${source[2]}
    return false}}`)(TILE,{tileAt:(u,v)=>{seen.push([u,v]);return wet(u,v)}},v=>v,bridgeSet,ice);
let swimming=false;
const check=(x,y,r)=>{
  const points=[[-r,0],[r,0],[0,-r*.6],[0,r*.6]].map(([a,b])=>[x+a,y+b]);
  const first=points.findIndex(([u,v])=>wet(u,v)&&!bridgeSet.has(rig.tkey(u,v))&&!ice.has(rig.tkey(u,v))&&!swimming);
  seen.length=0;
  assert.equal(rig.hit(x,y,r),first>=0,`probe ${x},${y},${r}`);
  assert.deepEqual(seen,first<0?points:points.slice(0,first+1));
  return first>=0;
};
let seed=7;const random=()=>(seed=seed*48271%2147483647)/2147483647;
const edges=[-TILE,-1e-9,0,1e-9,TILE-1e-9,TILE,TILE+1e-9,5*TILE];
const spots=[];
for(const x of edges)for(const y of edges)for(const r of [0,1e-9,6,TILE])spots.push([x,y,r]);
for(let n=0;n<4000;n++)spots.push([random()*900,random()*900,random()*30]);
const flipped={bridge:0,floe:0,swim:0};
for(const [x,y,r] of spots){
  bridgeSet.clear();ice.clear();rig.swim(swimming=false);
  if(!check(x,y,r))continue;
  const keys=seen.map(([u,v])=>rig.tkey(u,v));
  const cover=(set,name)=>{
    // Cover every probed tile, then lift the cover again.
    for(const [a,b] of [[-r,0],[r,0],[0,-r*.6],[0,r*.6]])set.add(rig.tkey(x+a,y+b));
    if(!check(x,y,r))flipped[name]++;
    set.clear();assert(check(x,y,r));
  };
  cover(bridgeSet,'bridge');cover(ice,'floe');
  rig.swim(swimming=true);if(!check(x,y,r))flipped.swim++;
  rig.swim(swimming=false);assert(check(x,y,r));
  // Only the first wet tile is covered, so a later probe may still block.
  bridgeSet.add(keys.at(-1));check(x,y,r);
}
assert(Object.values(flipped).every(n=>n>100),JSON.stringify(flipped));
console.log('Flat effects take one pass and water probes match');
