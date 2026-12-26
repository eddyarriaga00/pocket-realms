import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';

// Resolve the same import map as play.html without installing a different Three.
const source=readFileSync(new URL('../js/r3d/chunks.js',import.meta.url),'utf8')
  .replace("'three'",JSON.stringify(new URL('../js/vendor/three.module.min.js',import.meta.url).href));
const {tileIndices,terrainNormals}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
for(const [stride,rows] of [[2,2],[3,4],[18,17],[33,33],[499,499]]) {
  const h=new Float32Array(rows*stride), pos=new Float32Array(h.length*3);
  for(let i=0;i<h.length;i++){
    h[i]=i%11<6?0:Math.sin(i*.719)*8-.22;
    pos.set([i%stride,h[i],Math.floor(i/stride)],i*3);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.BufferAttribute(pos,3));
  mesh.setIndex(new T.BufferAttribute(tileIndices(0,0,stride-1,rows-1,stride),1));
  mesh.computeVertexNormals();
  const expected=mesh.attributes.normal.array, actual=terrainNormals(h,stride);
  assert.equal(Buffer.compare(Buffer.from(actual.buffer),Buffer.from(expected.buffer)),0,'normal mismatch at stride '+stride);
}
console.log('Terrain normals match indexed Three.js byte for byte');
