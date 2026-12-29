// Keep the resident trees and low plants across camera turns. A colour draw
// uses the visible prefix, in the original order. Depth draws additionally
// use offscreen instances whose shadows can reach the visible scene.
import * as T from 'three';
import {KitSet} from './kit.js';

// Extrude the view towards the sun. Reuse the plane array across frames.
export function buildShadowHull(viewFrustum,sunDir,shadowHull){
  let hullCount=0;
  const planes=viewFrustum.planes;
  for(const a of planes){
    const da=a.normal.dot(sunDir);
    if(da<0)continue;
    (shadowHull[hullCount++] ||= new T.Plane()).copy(a);
    for(const b of planes){
      const db=b.normal.dot(sunDir);
      if(db>=0 || Math.abs(a.normal.dot(b.normal))>.99999)continue;
      // Positive linear combination whose normal is perpendicular to the
      // light ray. This is also valid for redundant pairs of clip planes.
      const side=(shadowHull[hullCount++] ||= new T.Plane());
      side.normal.copy(a.normal).multiplyScalar(-db).addScaledVector(b.normal,da);
      if(side.normal.lengthSq()<1e-9){hullCount--;continue;}
      side.constant=da*b.constant-db*a.constant;
      side.normalize();
    }
  }
  return hullCount;
}

const bounds=new T.Box3(), point=new T.Vector3();
function grow(source,size){
  const next=new Float32Array(size);
  if(source)next.set(source);
  return next;
}

export class Grove extends KitSet {
  constructor(name,cap,time,options){
    super(name,cap,time,options);
    bounds.makeEmpty();
    this.casts=false;
    for(const mesh of this.parts){
      const geo=mesh.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      bounds.union(geo.boundingBox);
      if(mesh.castShadow){
        this.casts=true;
        mesh.onBeforeShadow=()=>{mesh.count=this.uploaded};
        mesh.onAfterShadow=()=>{mesh.count=this.shown};
      }
    }
    // kit.js applyWind caps the trunk bend at (.15,0,.10) and leaf
    // motion along the normal at .0525. Include both at every angle.
    this.local=bounds.getBoundingSphere(new T.Sphere());
    this.local.radius+=.25;
    this.capacity=this.shown=this.resident=0;
    this.colors=[];
    this.seasonal=!!options?.cherry;
  }
  // The nearby list is rebuilt in grid order. Most slots keep their exact
  // transform, even on a walk. Keep the previous inputs per occupied slot,
  // separate for each species and LOD. Never retain world object references.
  place(i,d,x,y,z,scale,seed,tilt){
    const k=i*6, old=this.placement;
    if(old && i<this.resident && old[k]===x && old[k+1]===y && old[k+2]===z &&
       old[k+3]===scale && old[k+4]===seed && old[k+5]===tilt){
      if(this.seasonal)this.setColorAt(i,null,seed);
      return;
    }
    d.position.set(x,y,z);
    d.rotation.set(0,seed*6.283,tilt);
    d.scale.setScalar(scale);
    d.updateMatrix();
    this.setMatrixAt(i,d.matrix);
    this.setColorAt(i,null,seed);
    if(!old || k>=old.length){
      this.placement=new Float64Array(this.capacity*6);
      if(old)this.placement.set(old);
    }
    const a=this.placement;
    a[k]=x;a[k+1]=y;a[k+2]=z;a[k+3]=scale;a[k+4]=seed;a[k+5]=tilt;
  }
  setMatrixAt(i,m){
    this.dirty=true;
    // Allocate only for occupied species and LODs. Reuse across refills.
    if(i>=this.capacity){
      const n=this.capacity=Math.min(this.cap,Math.max(16,this.capacity*2,i+1));
      this.matrices=grow(this.matrices,n*16);
      this.spheres=grow(this.spheres,n*4);
      for(let j=0;j<this.parts.length;j++)this.colors[j]=grow(this.colors[j],n*3);
      this.front=new Uint16Array(n);
      this.back=new Uint16Array(n);
      this.dirty=true;
    }
    m.toArray(this.matrices,i*16);
    point.copy(this.local.center).applyMatrix4(m).toArray(this.spheres,i*4);
    this.spheres[i*4+3]=this.local.radius*m.getMaxScaleOnAxis()+.01;
  }
  setColorAt(i,c,hs=0){
    this.dirty=true;
    for(let j=0;j<this.parts.length;j++){
      const color=this.tint?this.tint(this.parts[j].userData.role,hs,c):c;
      color.toArray(this.colors[j],i*3);
    }
  }
  refresh(count){
    if(count!==this.resident)this.dirty=true;
    this.resident=count;
  }
  select(view,shadows,hull,planeCount=0){
    if(!this.parts.length)return null;
    const keep=shadows&&this.casts;
    let dirty=this.dirty||this.keep!==keep,n=0,b=0;
    this.keep=keep;
    this.dirty=false;
    const {front,back,spheres}=this;
    instances: for(let i=0;i<this.resident;i++){
      const k=i*4,r=spheres[k+3];
      point.fromArray(spheres,k);
      let visible=true;
      for(const plane of view.planes){
        if(plane.distanceToPoint(point)<-r){visible=false;break}
      }
      if(visible){
        if(front[n]!==i)dirty=true;
        front[n++]=i;
      }else if(keep){
        // Use the same safety margin as the individual mesh shadow test.
        // A light change alone can replace a caster without changing b.
        for(let j=0;j<planeCount;j++){
          if(hull[j].distanceToPoint(point)<-r-.5)continue instances;
        }
        if(back[b]!==i)dirty=true;
        back[b++]=i;
      }
    }
    if(!dirty&&this.shown===n&&this.uploaded===n+b)return null;
    this.shown=n;
    const count=n+b;
    const matrices=this.instanceMatrix.array;
    // Visibility/count changes alone do not change the contents of the
    // GPU buffers. Upload only the suffix that actually changed.
    let first=Math.min(count,this.uploaded??0);
    for(let i=0;i<count;i++){
      const index=i<n?front[i]:back[i-n];
      for(let j=i*16,k=index*16;j<i*16+16;j++,k++){
        const v=this.matrices[k];
        if(matrices[j]!==v){matrices[j]=v;if(i<first)first=i}
      }
      for(let p=0;p<this.parts.length;p++){
        const dst=this.parts[p].instanceColor.array,src=this.colors[p];
        for(let j=i*3,k=index*3;j<i*3+3;j++,k++){
          if(dst[j]!==src[k]){dst[j]=src[k];if(i<first)first=i}
        }
      }
    }
    for(const mesh of this.parts){
      mesh.visible=count>0;
      mesh.count=n;
    }
    this.uploaded=count;
    this.firstChange=first;
    return first<count?count:null;
  }
}
