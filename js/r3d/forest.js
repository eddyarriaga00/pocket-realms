import {swatch,finishSurface} from './masonry.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {landmarks,borough} from '../eclipse/forest.js';

// A single batch drapes paving over the actual height field, including the
// uneven forest approach. Leave gaps and moss on the older trail.
function paving(terrain,city){
  const columns=city?7:3,rows=city?31:26;
  const tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.95,map:swatch(city?'flags':'lichen')}),columns*rows);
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
    const z=(city?193:202.5)+random()*(city?14:11.9);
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
  const loader=new GLTFLoader();
  const objects=await Promise.all((city?borough:landmarks).map(async ([name,x,z,w,d,turn])=>{
    const {scene}=await loader.loadAsync(new URL('../../models/eclipse/'+name+'.glb'+(name==='oath'?'?v=231':''),import.meta.url).href);
    scene.userData.width=name==='font'?1.73:Math.max(w,d);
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
    if(name==='beacon'){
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
  objects.push(paving(terrain,city),verge(terrain,city));
  return objects;
}
