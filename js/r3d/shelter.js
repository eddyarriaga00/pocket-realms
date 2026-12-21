import * as T from 'three';

// Built once per settlement. Canvas, posts, bedding and lashings share one draw.
export function makeShelter(ground,method){
  const parts=[];
  const beam=(x,y,z,w,h,d,color,roll=0)=>parts.push([x,y,z,w,h,d,color,roll]);
  const wood=0x673d29, flax=0xe1c589;
  for(const z of [-1.12,1.12]){
    for(const x of [-.84,.84]){
      beam(x,.8,z,.08,1.6,.08,wood);
      beam(x,1.43,z,.12,.12,.12,flax);
    }
    beam(0,1.53,z,1.88,.08,.08,wood);
  }
  for(const sign of [-1,1]){
    beam(.53*sign,1.86,0,1.27,.06,2.86,0x467476,-.53*sign);
    for(const z of [-1.32,1.32])beam(.53*sign,1.9,z,1.27,.04,.1,flax,-.53*sign);
    beam(.99*sign,1.43,0,.13,.28,2.86,0x315056);
    beam(.99*sign,1.32,0,.14,.04,2.87,flax);
  }
  beam(0,2.19,0,.12,.12,3,wood);
  const raised=method==='raise';
  for(const z of [-.51,.51]){
    if(raised)for(const x of [-.42,.42])beam(x,.17,z,.74,.34,.75,0x935b32);
    const y=raised?.41:.09;
    beam(0,y,z,1.63,.15,.78,flax);
    beam(.65,y+.13,z,.27,.15,.58,0xeeddbc);
    beam(-.22,y+.1,z,1.1,.09,.8,z>0?0x8c3542:0x405b8b);
    beam(.26,y+.15,z,.055,.015,.8,flax);
  }
  if(!raised)for(const s of [-1,1])beam(.96+s*.069,1.09,1.12,.035,.44,.035,flax,.32*s);
  const mesh=woodwork(parts);
  mesh.name='West road shelter';
  mesh.position.set(411.9,ground(411.9*16,200.8*16),200.8);
  return mesh;
}

export function makeBucket(){
  const parts=[];
  for(const side of [-1,1]){
    parts.push([side*.17,.19,0,.032,.38,.35,0x935632,0],
      [0,.19,side*.16,.31,.38,.032,0xb77946,0],
      [side*.17,.46,0,.023,.28,.03,0x39343a,0]);
  }
  parts.push([0,.59,0,.38,.044,.044,0xb38457,0],[0,.24,0,.3,.02,.29,0x325e70,0]);
  for(const y of [.07,.32])for(const side of [-1,1]){
    parts.push([side*.19,y,0,.014,.035,.37,0x514347,0],
      [0,y,side*.18,.38,.035,.014,0x514347,0]);
  }
  return woodwork(parts);
}

function woodwork(parts){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const temp=new T.Object3D(),color=new T.Color();
  parts.forEach(([x,y,z,w,h,d,c,r],i)=>{
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.z=r;temp.updateMatrix();
    mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color.set(c));
  });
  mesh.receiveShadow=mesh.castShadow=true;
  return mesh;
}
