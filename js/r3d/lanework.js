// One shared vertex-colour kit for the college streets. All instances keep
// their world object's position, interaction radius and original facing.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {lampPool} from './signs.js';

const names={lamppost:'WatchLantern',bench:'CedarSeat',bin:'StaveBin',bollards:'Moorings',hydrant:'WaterValve'};
const dusk={value:0},wind={value:0};
let templates,pending,retry=0;
export function streetLight(t,night,calm){
  dusk.value=night;
  wind.value=calm?0:t;
}

async function load(){
  const url=new URL('../../models/eclipse/lanework.glb',import.meta.url);
  const {scene}=await new GLTFLoader().loadAsync(url.href);
  const wood=new T.MeshPhongMaterial({vertexColors:true,shininess:11,specular:0x241916});
  const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:35,specular:0x42352d});
  metal.onBeforeCompile=shader=>{
    shader.uniforms.wardNight=dusk;
    shader.uniforms.wardWind=wind;
    shader.vertexShader='uniform float wardWind;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        // The forked pennant hangs from the brass arm at 2.016 m.
        if(wardWind>0. && position.x>.08 && position.y<2. && position.y>1.36){
          float drop=2.-position.y;
          float phase=wardWind*2.6+modelMatrix[3].x*.37+modelMatrix[3].z*.26;
          transformed.z+=drop*drop*.21*sin(phase-drop*6.+position.x*9.);
        }`);
    shader.fragmentShader='uniform float wardNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        // Only the pale honey glass exceeds this green-channel threshold.
        totalEmissiveRadiance+=vec3(1.8,.84,.22)*wardNight*step(.67,vColor.g);`);
  };
  const kit=new Map();
  for(const [kind,name] of Object.entries(names)){
    const obj=scene.getObjectByName(name);
    if(!obj?.geometry?.attributes.color)throw Error('Missing street prop '+name);
    obj.material=kind==='lamppost'?metal:wood;
    obj.castShadow=obj.receiveShadow=true;
    kit.set(kind,obj);
  }
  templates=kit;
}

const amber=['#ffbe71',4.2,2.61,10];
export function streetProp(kind,yaw,fallback){
  const group=new T.Group();
  group.rotation.y=yaw;
  group.userData.city=true;
  if(kind==='lamppost'){
    group.add(lampPool(true));
    group.userData.light=()=>dusk.value>.07?amber:null;
  }
  if(templates){
    group.add(templates.get(kind).clone());
  }else{
    const old=fallback();
    group.add(old);
    if(!pending && performance.now()>=retry){
      pending=load().catch(()=>{retry=performance.now()+10000}).finally(()=>{pending=null});
    }
    pending?.then(()=>{
      if(!templates||!group.parent)return;
      group.remove(old);
      group.add(templates.get(kind).clone());
    });
  }
  return group;
}
export const hasStreetProp=kind=>Object.hasOwn(names,kind);
