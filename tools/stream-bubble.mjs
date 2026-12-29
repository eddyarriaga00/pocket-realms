// Compare the local selection to an exhaustive walk, including a partially
// filled map edge and cold jumps with a very different projection.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';
import {GrassWindow} from '../js/r3d/meadow.js';
const text=readFileSync(new URL('../js/r3d/chunks.js',import.meta.url),'utf8')
  .replace("'three'", JSON.stringify(new URL('../js/vendor/three.module.min.js',import.meta.url).href));
const {Chunks,CH,tileIndices}=await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));
const n=498,stride=n+1,heights=Float32Array.from({length:stride**2},(_,k)=>7*Math.sin(k*.008));
const chunks=new Chunks(n,heights,stride), base=new T.BufferGeometry();
base.setAttribute('position',new T.BufferAttribute(new Float32Array(3*heights.length),3));
const land=chunks.terrain(base,new T.MeshBasicMaterial(),n,stride);
const camera=new T.PerspectiveCamera(61,1,.1,220), frustum=new T.Frustum(), box=new T.Box3();
const old=new Uint8Array(chunks.list.length).fill(1);
let peak=0,changes=0;
for(let k=0;k<240;k++){
  const x=k<16?32:249+Math.sin(k*.092)*256, z=k<16?448:249+Math.cos(k*.26)*254;
  const radius=[46,68,30,46][k%4],far=[88,88,52,33][k%4];
  camera.aspect=k%2?435/640:640/435;
  camera.updateProjectionMatrix();
  camera.position.set(x+8*Math.sin(k*2),4,z+8*Math.cos(k*2));
  camera.lookAt(x,1,z);camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const changed=chunks.update(camera,x,z,radius,far);
  const distance=g=>Math.sqrt(Math.max(g.i0-x,0,x-g.i1)**2+Math.max(g.j0-z,0,z-g.j1)**2);
  let closest=Infinity,count=0;
  for(const c of chunks.list){
    const d=distance(c);
    assert.equal(c.d,d);
    assert.equal(c.near,d<radius);
    box.min.set(c.i0-4,c.lo-5,c.j0-4);
    box.max.set(c.i1+4,c.hi+12,c.j1+4);
    const visible=d<radius&&(d<9||frustum.intersectsBox(box));
    assert.equal(chunks.flag(c.i0,c.j0),+visible);
    if(visible)count++;
    if(old[c.index]!==+visible)closest=Math.min(d,closest);
    old[c.index]=+visible;
  }
  assert.equal(chunks.closestChange,closest);
  assert.equal(changed,closest!==Infinity);
  assert.equal(count,chunks.seen);
  const shown=new Set(land.children.filter(m=>m.visible));
  for(const g of chunks.ground){
    if(distance(g)>=far||!frustum.intersectsBox(g.box))continue;
    assert.ok(shown.delete(g.m),'missing or reused a live section');
    const geo=g.m.geometry;
    assert.equal(geo.attributes.position,base.attributes.position);
    assert.ok(geo.boundingBox.equals(g.box));
    assert.deepEqual(geo.index.array.subarray(0,geo.drawRange.count),tileIndices(g.i0,g.j0,g.i1,g.j1,stride));
  }
  assert.equal(shown.size,0,'a retired section survived a camera change');
  peak=Math.max(peak,land.children.length);
  if(changed)changes++;
  const versions=land.children.map(m=>m.geometry.index.version);
  assert.equal(chunks.update(camera,x,z,radius,far),false);
  assert.deepEqual(land.children.map(m=>m.geometry.index.version),versions,'idle index upload');
}
assert.ok(changes>200);
assert.ok(peak<40,'mesh count should track the largest local circle');
assert.equal(CH,16);
const garden=new GrassWindow(18),data=garden.data;
garden.begin(heights,1);
const a=garden.tile(7,25,101);
data[a+2]=3;
garden.begin(heights,1);
assert.equal(data[garden.tile(7,25,101)+2],3);
assert.equal(data[garden.tile(44,25,330)+2],0,'wrapped slot must forget old plants');
data[a+2]=-1;
garden.begin(heights,2);
assert.equal(data[garden.tile(44,25,330)+2],0,'story roads invalidate exclusion masks');
data[a+2]=12;
garden.begin(heights.slice(),2);
assert.equal(data[garden.tile(44,25,330)+2],0,'another floor must not reuse heights');
console.log('Camera bubble matched 240 exhaustive views, peak',peak,'of',chunks.ground.length,'ground meshes');
