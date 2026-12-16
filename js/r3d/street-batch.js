import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Utility poles, wires and signal housings are built in world space.
// Keep the vertex buffers static. Select complete components by their
// original indices, preserving both their winding and the order of draws.
export function streetBatch(parts, color, name) {
  const spans = [];
  let offset = 0;
  for (const part of parts) {
    part.deleteAttribute('uv');
    part.computeBoundingSphere();
    spans.push({bounds:part.boundingSphere, offset, end:offset+part.index.count, active:false});
    offset += part.index.count;
  }
  const geo = mergeGeometries(parts);
  geo.computeBoundingSphere();
  const source = geo.index.array;
  geo.setIndex(new T.BufferAttribute(new source.constructor(source.length),1).setUsage(T.DynamicDrawUsage));
  geo.setDrawRange(0,0);
  const mesh = new T.Mesh(geo,new T.MeshLambertMaterial({color}));
  mesh.castShadow = true;
  mesh.name = name;
  mesh.selectVisible = (camera, shadows, planes, count) => {
    let dirty = false;
    for (const span of spans) {
      const b = span.bounds;
      let active = camera.intersectsSphere(b);
      if (!active && shadows) {
        // Keep offscreen geometry if its shadow can still reach the image.
        active = true;
        for (let j=0; j<count; j++) {
          if (planes[j].distanceToPoint(b.center)<-b.radius-.5) { active=false; break; }
        }
      }
      if (span.active !== active) { span.active=active; dirty=true; }
    }
    if (!dirty) return;
    const dst = geo.index.array;
    let n=0;
    for (const span of spans) if (span.active) {
      for (let k=span.offset; k<span.end; k++) dst[n++]=source[k];
    }
    geo.setDrawRange(0,n);
    geo.index.needsUpdate=true;
  };
  return mesh;
}
