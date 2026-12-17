import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {landmarks} from '../eclipse/forest.js';

export async function forestSet(terrain){
  const loader=new GLTFLoader();
  const objects=await Promise.all(landmarks.map(async ([name,x,z])=>{
    const {scene}=await loader.loadAsync(new URL('../../models/eclipse/'+name+'.glb',import.meta.url).href);
    scene.userData.width=name==='cottage'?2.95:name==='oath'?1.68:.51;
    scene.position.set(x,terrain(x*16,z*16),z);
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.castShadow=mesh.receiveShadow=true;
      // Blender exports the grain map separately from its named timber tint.
      const m=mesh.material;
      if(m.map && /^[0-9a-f]{6}$/.test(m.name))m.color.set("#"+m.name).multiplyScalar(1.6);
      if(name==='beacon'&&mesh.material.emissive?.getHex())scene.userData.lamp=mesh.material;
    });
    return scene;
  }));
  return objects;
}
