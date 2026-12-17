import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {landmarks,borough} from '../eclipse/forest.js';

// A single batch drapes paving over the actual height field, including the
// uneven forest approach. Leave gaps and moss on the older trail.
function paving(terrain,city){
  const columns=city?7:3,rows=city?31:26;
  const tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.95}),columns*rows);
  const stone=new T.Object3D(),color=new T.Color();
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const n=j*columns+i,v=Math.sin(n*792.41),x=(city?416.5:440.5)+(i-(columns-1)/2)*.68+(j%2)*.16,z=(city?192.6:202)+j*.51;
    stone.position.set(x,terrain(x*16,z*16)-.05,z);
    stone.scale.set(.65+v*.025,.18,city?.48:.37+v*.09);
    stone.rotation.y=v*(city?.035:.15);
    stone.updateMatrix();tiles.setMatrixAt(n,stone.matrix);
    tiles.setColorAt(n,color.set(city?0x8f8584:0x807960).multiplyScalar(.84+v*.16));
  }
  tiles.receiveShadow=true;
  tiles.userData.path=true;
  return tiles;
}
export async function forestSet(terrain,city=false,glowTex){
  const loader=new GLTFLoader();
  const objects=await Promise.all((city?borough:landmarks).map(async ([name,x,z,w,d,turn])=>{
    const {scene}=await loader.loadAsync(new URL('../../models/eclipse/'+name+'.glb'+(name==='oath'?'?v=231':''),import.meta.url).href);
    scene.userData.width=Math.max(w,d);
    scene.rotation.y=turn||0;
    scene.position.set(x,terrain(x*16,z*16),z);
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.castShadow=mesh.receiveShadow=true;
      const m=mesh.material;
      if(m.map && /^[0-9a-f]{6}$/.test(m.name))m.color.set("#"+m.name).multiplyScalar(1.6);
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
  objects.push(paving(terrain,city));
  return objects;
}
