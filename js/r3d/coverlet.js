// A single reusable piece of folded wool. Open it over the legs as the
// hero lies back. No texture loads, cloth solver or extra lighting pass.
import * as T from 'three';
import {wovenTrim} from './rest.js';

function makeCover(){
  const geometry=new T.PlaneGeometry(1,1,20,18);
  geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  const count=geometry.attributes.position.count;
  geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3),3));
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:wovenTrim()}));
  mesh.receiveShadow=true;
  mesh.frustumCulled=false;
  return mesh;
}
const smooth=T.MathUtils.smoothstep;
// Both the wrist and the wool follow this edge while tucking in.
export function quiltLip(bed,dims,t){
  const fold=smooth(t,2.23,2.98)*(1-smooth(t,4.32,4.98));
  const {hips,torso}=dims;
  const neck=-bed.length/2+(bed.inside?bed.length*.205:.4)+torso*.73;
  const hem=Math.min(bed.length*.46,neck+hips*2.12);
  const z=neck+Math.min((hem-neck)*.8,hips*1.17)*(1-fold);
  const lift=Math.sin(Math.PI*fold)*.54;
  return {fold,hem,z,lift};
}
export function coverlet(scene,state,bed){
  let cloth=state.cloth;

  if(!bed){
    if(cloth?.parent)scene.remove(cloth);
    return;
  }
  if(!cloth)cloth=state.cloth=makeCover();
  if(!cloth.parent){
    const wool=new T.Color(bed.inside?0x375982:0x913e58),thread=new T.Color(0xf4be76);
    const colors=cloth.geometry.attributes.color;
    for(let i=0;i<colors.count;i++){
      const row=Math.floor(i/21);
      const c=row===1||row===16||i%21===1||i%21===19?thread:wool;
      colors.setXYZ(i,c.r,c.g,c.b);
    }
    colors.needsUpdate=true;
    scene.add(cloth);
    state.fold=-1;
  }
  const {fold,hem,z:lip,lift}=quiltLip(bed,state.dims,bed.t);
  if(state.fold===fold)return;
  state.fold=fold;
  const {hips}=state.dims;
  const width=Math.min(bed.width*.47,hips*.87);
  const pos=cloth.geometry.attributes.position;
  cloth.position.set(bed.x,state.floor+bed.y,bed.z);
  for(let i=0;i<pos.count;i++){
    const edgeX=i%21-10,row=Math.floor(i/21);
    const x=Math.abs(edgeX)===9?Math.sign(edgeX)*.956:edgeX*.1;
    const v=row<2?row*.018:row===16?.957:row===17?.977:row===18?1:(row-1)/16;
    const z=lip+(hem-lip)*v;
    const edge=smooth(Math.abs(x),.36,1);
    const toes=smooth(v,.59,.94);
    const rise=hips*((.64-.21*v)*(1-edge)*(1-toes)*fold+lift*(1-v)*(1-.28*edge));
    const ripple=.013*Math.sin(19*x+v*5)+.008*Math.sin(33*x-v*7);
    pos.setXYZ(i,x*width,(bed.inside?.066:.035)+ripple+rise+.034*(1-smooth(v,0,.14)),z);
  }
  pos.needsUpdate=true;
  cloth.geometry.computeVertexNormals();
}
