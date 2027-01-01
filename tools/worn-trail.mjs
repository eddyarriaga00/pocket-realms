// The worn lane stays one draw, keeps snow, and tags every vertex with its lane.
import assert from 'node:assert/strict';
import {gravelShader} from '../js/r3d/gravel.js';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as T from '../js/vendor/three.module.min.js';

// Bare imports resolve to the vendored three, as the page's import map does.
registerHooks({resolve:(spec,context,next)=>spec==='three'
  ?{url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true}
  :next(spec,context)});
const {troddenBed,troddenDetail}=await import('../js/r3d/trodden.js');
const src=readFileSync(new URL('../js/r3d/forest.js',import.meta.url),'utf8');
const cut=(from,to)=>{
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return src.slice(a,b).replace('export function','function');
};
const trailX=z=>440.54+.19*Math.sin((z-202)*.81);
const snowcap=new Function(cut('function snowcap','export function dressFirs')+';return snowcap')();
const verge=new Function('T','trailX','stations','approach','deerPath','swatch','snowcap','gravelShader','troddenBed','troddenDetail',
  cut('// Pack the five worn approaches','// All visible repairs')+';return verge')(
  T,trailX,{a:[436,204],b:[445,212]},(x,z,t)=>[440.5+(x-440.5)*t,z],x=>205,()=>new T.Texture(),snowcap,gravelShader,troddenBed,troddenDetail);

const group=verge(()=>0,false,{value:0});
assert.equal(group.children.length,3,'one soil draw, one scatter draw and one litter draw');
const bed=group.getObjectByName('Keeper paths'),{position,lane,uv,color}=bed.geometry.attributes;
for(const a of [lane,uv,color])assert.equal(a.count,position.count);
assert.ok(lane.array.every(v=>Number.isFinite(v)&&Math.abs(v)<=1.0001));
assert.equal(bed.material.customProgramCacheKey(),'keeper-worn-trail-2');

const lambert=T.ShaderLib.lambert;
const shader={uniforms:{},vertexShader:lambert.vertexShader,fragmentShader:lambert.fragmentShader};
bed.material.onBeforeCompile(shader);
assert.match(shader.vertexShader,/vTrail=vec3\(position\.xz/);
assert.match(shader.fragmentShader,/trailBit\(bits,p/);
assert.equal(shader.uniforms.uCatch.value,.54,'snow patch still runs at the original strength');
assert.match(shader.fragmentShader,/diffuseColor\.rgb=mix\(diffuseColor\.rgb,dust,amount\)/,'snow lands on top of the wear');
assert.match(shader.fragmentShader,/mix\(diffuseColor\.rgb,ground,open\)/,'full snow leaves the old surface');

// Build the real bridge batches. Only textures need a DOM, and only as blanks.
const blank=()=>({style:{},addEventListener(){},removeEventListener(){},getContext:()=>new Proxy({},{
  get:(_,key)=>key==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):()=>({addColorStop(){}})})});
globalThis.document={createElement:blank,createElementNS:blank};
const {district}=await import('../js/r3d/district.js');
const {ford}=await import('../js/eclipse/ford.js');
const meshes=district(()=>0,false).children.filter(o=>o.isMesh);
assert.equal(meshes.length,12,'bridge detail adds no batches');
// Opposed nosings and end grain share a winding, so neither side may be culled.
for(const name of ['River current','East fork','Loose board','Last crossing'])
  assert.equal(meshes.find(o=>o.name===name).material.side,T.DoubleSide,name);
const grown=meshes.filter(o=>['River current','East fork','Loose board','Last crossing'].includes(o.name))
  .reduce((n,o)=>n+o.geometry.attributes.position.count,0);
assert.ok(grown<=17600,'under 1000 vertices over the 16663 before the detail: '+grown);
// world3d hides these two states' pieces. Nothing left may bridge the gap.
for(const o of meshes){
  if(o.userData.crossing||o.userData.stones)continue;
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)+o.position.x-ford.x,y=p.getY(i)+o.position.y,z=p.getZ(i)+o.position.z-ford.z;
    assert.ok(!(Math.abs(x)<1.2&&Math.abs(z)<1&&y>.3&&y<.6),o.name+' floats in the collapsed span');
  }
}
console.log('worn trail ok');
