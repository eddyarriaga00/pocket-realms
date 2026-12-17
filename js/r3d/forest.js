import {district} from './district.js';
import {swatch,finishSurface,landmarkSurfaces} from './masonry.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {stations} from '../eclipse/winter.js';
import {landmarks,borough} from '../eclipse/forest.js';

// A single batch drapes paving over the actual height field, including the
// uneven forest approach. Leave gaps and moss on the older trail.
function paving(terrain,city){
  const columns=city?7:3,rows=city?31:34;
  const tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.95,map:swatch(city?'flags':'lichen')}),columns*rows+(city?0:15));
  const stone=new T.Object3D(),color=new T.Color();
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const n=j*columns+i,v=Math.sin(n*792.41),x=(city?416.5:440.5)+(i-(columns-1)/2)*.68+(j%2)*.16,z=(city?192.6:202)+j*.51;
    stone.position.set(x,terrain(x*16,z*16)-.05,z);
    stone.scale.set(.65+v*.025,.18,city?.48:.37+v*.09);
    // Orient the top to the slope instead of burying one edge in a hill.
    const dx=terrain((x+.3)*16,z*16)-terrain((x-.3)*16,z*16);
    const dz=terrain(x*16,(z+.22)*16)-terrain(x*16,(z-.22)*16);
    stone.rotation.set(-Math.atan(dz/.44),v*(city?.035:.15)+(j%2)*Math.PI,Math.atan(dx/.6),'ZXY');
    stone.updateMatrix();tiles.setMatrixAt(n,stone.matrix);
    tiles.setColorAt(n,color.set(city?0xafa4a0:0xa19b84).multiplyScalar(.84+v*.16));
  }
  // Three worn stepping stones turn off the road at each work site.
  if(!city){
    let n=columns*rows;
    for(const [sx,sz] of Object.values(stations)){
      const side=Math.sign(sx-440.5);
      for(let j=0;j<3;j++){
        const x=440.5+side*(1.23+j*.42),z=sz+1.13+Math.sin(j*1.8)*.09;
        stone.position.set(x,terrain(x*16,z*16)-.024,z);
        stone.rotation.set(0,side*(j-1)*.21,0);
        stone.scale.set(.36,.15,.53-j*.04);
        stone.updateMatrix();tiles.setMatrixAt(n,stone.matrix);
        tiles.setColorAt(n++,color.set(0xb3a387).multiplyScalar(.8+j*.08));
      }
    }
  }
  tiles.receiveShadow=true;
  tiles.userData.path=true;
  return tiles;
}
// A low bed below the ward stones closes green slivers between joints.
// Petals along the verge share a single geometry and material per district.
function verge(terrain,city){
  const group=new T.Group();
  group.userData.path=true;
  if(city){
    const bed=new T.PlaneGeometry(4.58,15.7,7,32).rotateX(-Math.PI/2);
    const p=bed.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=416.57+p.getX(i),z=200.27+p.getZ(i);
      p.setXYZ(i,x,terrain(x*16,z*16)+.014,z);
    }
    bed.computeVertexNormals();
    const joints=new T.Mesh(bed,new T.MeshLambertMaterial({color:0x50443f}));
    joints.receiveShadow=true;
    group.add(joints);
  }
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,.04,-1,-.55,0,.11,0,.09,.28,.55,0,.11,0,.23,1],3));
  leaf.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);leaf.computeVertexNormals();
  const count=city?76:155;
  const litter=new T.InstancedMesh(leaf,new T.MeshBasicMaterial({side:T.DoubleSide}),count);
  const obj=new T.Object3D(),col=new T.Color();
  let seed=city?197:607;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<count;i++){
    const z=(city?193:202.5)+random()*(city?14:16.8);
    const edge=(i%2?1:-1)*(city?2.02:.88);
    const x=(city?416.5:440.5)+edge*(random()<.23?random():.86+.37*random());
    obj.position.set(x,terrain(x*16,z*16)+.061,z);
    obj.scale.setScalar(.026+.041*random());
    obj.rotation.y=random()*Math.PI*2;
    obj.updateMatrix();litter.setMatrixAt(i,obj.matrix);
    col.set(city?(i%2?0xda843d:0xbba147):(i%3?0xf199b4:0xffc2c8));
    litter.setColorAt(i,col.multiplyScalar(.46+.48*random()));
  }
  group.add(litter);
  return group;
}
export async function forestSet(terrain,city=false,glowTex){
  const loader=new GLTFLoader().register(landmarkSurfaces);
  const objects=await Promise.all((city?borough:landmarks).map(async ([name,x,z,w,d,turn])=>{
    const {scene}=await loader.loadAsync(new URL('../../models/eclipse/'+name+'.glb'+(name==='oath'?'?v=231':''),import.meta.url).href);
    // The oath's solid base is only .8 tiles wide on either side of centre.
    // The pennants at ±1.3 project much farther into the camera path.
    scene.userData.width=name==='font'?1.73:name==='oath'?2.05:Math.max(w,d);
    scene.rotation.y=turn||0;
    scene.position.set(x,terrain(x*16,z*16),z);
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.castShadow=mesh.receiveShadow=true;
      const m=mesh.material;
      finishSurface(mesh);
      if(name==='beacon'&&m.emissive?.getHex())scene.userData.lamp=m;
    });
    if(name==='oath')scene.userData.blade=scene.getObjectByName('EliasBlade');
    if(name==='spring'){
      const ripple=new T.Mesh(new T.RingGeometry(.92,1,32),new T.MeshBasicMaterial({color:0xc8ffff,transparent:true,depthWrite:false}));
      ripple.position.y=.365;
      ripple.rotation.x=-Math.PI/2;
      scene.add(ripple);
      scene.userData.ripple=ripple;
    }
    if(name==='beacon'){
      // Two little brass suns mark the child's reply in Ash on the sill.
      const suns=new T.Group();
      const sun=new T.Shape();
      for(let i=0;i<16;i++){
        const r=i%2?.065:.13;
        const x=Math.sin(i*Math.PI/8)*r,y=Math.cos(i*Math.PI/8)*r;
        if(i)sun.lineTo(x,y);else sun.moveTo(x,y);
      }
      sun.closePath();
      const crest=new T.Mesh(new T.ShapeGeometry(sun),new T.MeshBasicMaterial({color:0xffd569,side:T.DoubleSide}));
      crest.position.set(0,1.28,.174);
      const small=crest.clone();small.position.y=1.05;small.scale.setScalar(.65);
      suns.add(crest,small);scene.add(suns);scene.userData.suns=suns;
      const flame=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffa33e,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      flame.position.y=2.18;
      flame.scale.setScalar(1.9);
      scene.userData.flame=flame;
      scene.add(flame);
      const pool=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({map:glowTex,color:0xffad52,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      pool.rotation.x=-Math.PI/2;pool.position.y=.105;
      scene.userData.pool=pool;
      scene.add(pool);
    }
    return scene;
  }));
  objects.push(paving(terrain,city),verge(terrain,city),district(terrain,city));
  return objects;
}
