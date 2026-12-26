// One reusable strip per hand. Sample the blade after IK, in world space,
// so a lunge leaves its light behind and each age has the correct reach.
import * as T from 'three';

const N=24;
export function bladeTrail(parent){
  const positions=new T.BufferAttribute(new Float32Array(N*6),3).setUsage(T.DynamicDrawUsage);
  const colors=new T.BufferAttribute(new Uint8Array(N*6),3,true).setUsage(T.DynamicDrawUsage);
  const geometry=new T.BufferGeometry(),indices=[];
  for(let i=0;i<2*N-2;i+=2)indices.push(i,i+1,i+2,i+1,i+3,i+2);
  geometry.setAttribute('position',positions).setAttribute('color',colors).setIndex(indices);
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false});
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Blade afterlight';
  mesh.visible=mesh.frustumCulled=false;
  parent.add(mesh);
  const color=new T.Color(), tip=new T.Vector3(), edge=new T.Vector3();
  const samples=Array.from({length:N},()=>({tip:new T.Vector3(),edge:new T.Vector3(),at:0}));
  let n=0,first=0,stroke=null,last=-1,life=.11;
  function clear(){
    mesh.visible=false;
    n=first=0;
    stroke=null;
    last=-1;
  }
  function upload(attr,start=0){
    attr.clearUpdateRanges();
    attr.addUpdateRange(start*6,(n-start)*6);
    attr.needsUpdate=true;
  }
  function draw(blade,id,t,tint,bright,thrust){
    if(id!==stroke||t<last){
      clear();
      stroke=id;
      life=bright?.145:.105;
      color.set(tint||'#cdeaff');
      material.opacity=bright?.84:.58;
    }
    const held=t===last;
    if(held&&!blade)return;
    last=t;
    while(n&&t-samples[first].at>=life){first=(first+1)%N;n--}
    if(blade){
      blade.updateWorldMatrix(true,false);
      const m=blade.matrixWorld;
      tip.set(0,1,0).applyMatrix4(m);
      edge.set(0,bright?.34:.56,0).applyMatrix4(m);
      // A thrust is edge-on to its own motion. Leave a thin wake below the point.
      if(thrust)edge.y-=.14;
      const prev=n&&samples[(first+n-1)%N];
      if(prev&&prev.tip.distanceToSquared(tip)>6.25)n=0; // warp or doorway
      // Hit stop freezes history, but the damped skeleton may still settle.
      // Keep only the newest edge attached, even under a long stop.
      if(held&&n){
        prev.tip.copy(tip); prev.edge.copy(edge);
        if(mesh.visible){
          const j=2*(n-1);
          positions.setXYZ(j,edge.x,edge.y,edge.z);
          positions.setXYZ(j+1,tip.x,tip.y,tip.z);
          upload(positions,n-1);
        }
        return;
      }
      if(n===N){first=(first+1)%N;n--}
      const q=samples[(first+n++)%N];
      q.tip.copy(tip); q.edge.copy(edge); q.at=t;
    }
    mesh.visible=n>=2;
    if(!mesh.visible)return;
    for(let i=0;i<n;i++){
      const q=samples[(first+i)%N], u=1-(t-q.at)/life, w=u*u, j=i*2;
      edge.lerpVectors(q.tip,q.edge,u);
      positions.setXYZ(j,edge.x,edge.y,edge.z);
      positions.setXYZ(j+1,q.tip.x,q.tip.y,q.tip.z);
      colors.setXYZ(j,color.r*w*.08,color.g*w*.08,color.b*w*.08);
      colors.setXYZ(j+1,(.25+.75*color.r)*w,(.25+.75*color.g)*w,(.25+.75*color.b)*w);
    }
    geometry.setDrawRange(0,(n-1)*6);
    upload(positions); upload(colors);
  }
  return {draw,clear};
}
