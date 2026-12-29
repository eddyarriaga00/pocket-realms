// Baked foliage colours, and the sun value leaf transmission relies on.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const cut=(p,from,to)=>{
  const s=read(p),a=s.indexOf(from),b=s.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return s.slice(a,b);
};
const crown=new Function('T','LEAF',cut('../js/r3d/kit.js','function woodlandTint','// a white bark')+
  'return woodlandTint')(T,new Set(['leafN']));
const plant=new Function('T',cut('../js/r3d/forest.js','function rootTone','// Dust upward')+'return rootTone')(T);
function shape(points,Array,value){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.BufferAttribute(new Array(points.length).fill(value),3,true));
  g.computeBoundingSphere();
  return g;
}

const leaves=shape([0,0,0, 2,4,2, -2,2,-2],Uint8Array,200);crown(leaves,'leafN');
const c=leaves.attributes.color;
assert.ok(c.getX(1)>c.getX(0)&&c.getX(1)/c.getZ(1)>c.getX(0)/c.getZ(0),'warm outer tips');

const fern=shape([0,0,0, 0,1,0],Uint16Array,65535);plant(fern);
const f=fern.attributes.color;
assert.ok(f.getX(0)<f.getZ(0)&&f.getX(1)>f.getZ(1),'cool root, warm tip');
for(let i=0;i<2;i++)for(const v of [f.getX(i),f.getY(i),f.getZ(i)])assert.ok(v>.5&&v<=1,'no wrap or black');

// three must leave the shadowed sun in directLight before the final colour.
const lambert=T.ShaderLib.lambert.fragmentShader;
assert.ok(lambert.indexOf('#include <lights_fragment_begin>')<lambert.indexOf('#include <opaque_fragment>'));
assert.match(T.ShaderChunk.lights_fragment_begin,/IncidentLight directLight;[\s\S]*directLight\.color \*=[^\n]*directionalShadowMap/);
for(const p of ['../js/r3d/world3d.js','../js/r3d/forest.js'])
  assert.match(read(p),/outgoingLight\+=directLight\.color\*diffuseColor\.rgb/);
console.log('foliage light ok');
