// Bake vertex tint and transforms once per joint. The renderer only moves
// the joint meshes, with no per-frame geometry changes or material groups.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function sculptKit(){
  const geo={},chunks=[],up=new T.Vector3(0,1,0);
  function add(g,col,x,y,z){
    const tint=new T.Color(col),count=g.attributes.position.count;
    if(!g.index)g.setIndex(Array.from({length:count},(_,i)=>i));
    const colors=new Float32Array(count*3);
    for(let i=0;i<count;i++)tint.toArray(colors,i*3);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    chunks.push(g.translate(x,y,z));
  }
  function bake(name){
    geo[name]=mergeGeometries(chunks);
    for(const g of chunks)g.dispose();
    chunks.length=0;
  }
  function mass(col,x,y,z,w,h,d,pitch=0,roll=0){
    add(new T.SphereGeometry(1,10,7).scale(w,h,d).rotateX(pitch).rotateZ(roll),col,x,y,z);
  }
  function bone(col,a,b,r,R=0){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const g=new T.CylinderGeometry(R,r,v.length(),7);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    add(g,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  }
  return {geo,add,bake,mass,bone};
}
