// The four plaza landmarks share one download. Keep the existing interactive
// prop until its replacement is available, including when playing offline.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

let pending;
// The plaza keeps no yellow: gilding and bronze are shifted to rose gold,
// keeping each vertex's own lightness so the modelling still reads.
const tone=new T.Color(),hsl={};
function rose(colors){
  for(let i=0;i<colors.count;i++){
    tone.fromBufferAttribute(colors,i).getHSL(hsl);
    if(hsl.h<(hsl.l>.2?.05:.075)||hsl.h>.2||hsl.s<.3)continue;
    tone.setHSL(.92,hsl.s*.72,hsl.l);colors.setXYZ(i,tone.r,tone.g,tone.b);
  }
  colors.needsUpdate=true;
}
const names={bell:['Belfry','HollowBell','Clapper'],gate:['Ascent'],qboard:['Notices'],shrine:['Vigil','VigilLight','EclipseStone']};
async function load(){
  const {scene}=await new GLTFLoader().loadAsync(new URL('../../models/eclipse/belfry.glb',import.meta.url).href);
  const parts=new Map();
  for(const name of Object.values(names).flat()){
    const mesh=scene.getObjectByName(name);
    if(!mesh?.geometry?.attributes.color)throw Error('Missing plaza part '+name);
    const light=name==='EclipseStone'||name==='VigilLight';
    const bronze=name==='HollowBell'||name==='Clapper';
    mesh.material=new T.MeshPhongMaterial({vertexColors:true,
      specular:bronze?0x875024:0x231d19,shininess:bronze?38:9,
      emissive:name==='EclipseStone'?0x167668:light?0xff9933:0});
    if(!light)rose(mesh.geometry.attributes.color);
    mesh.castShadow=mesh.receiveShadow=!light;
    parts.set(name,mesh);
  }
  return parts;
}
export async function installVigil(g,type,G){
  let parts;
  try{parts=await(pending??=load())}
  catch(error){pending=null;throw error}
  const objects=names[type].map(name=>parts.get(name).clone());
  const portal=g.userData.portal;
  g.clear();
  g.add(...objects);
  if(portal)g.add(...portal);
  const u=g.userData;
  if(type==='bell'){
    const [,bell,clapper]=objects;
    u.tick=(t,o)=>{
      const shot=G.cut;
      const elapsed=shot?.cam==='vigilBell'?shot.u*2.8:t-(o?.rangAt??-10);
      const swing=G.gentle||elapsed<0||elapsed>4?0:Math.exp(-elapsed*1.17);
      bell.rotation.x=.48*swing*Math.sin(elapsed*8);
      clapper.rotation.x=.68*swing*Math.sin(elapsed*8-1.23);
      clapper.position.z=-.85*Math.sin(bell.rotation.x);
      clapper.position.y=2.08-.85*Math.cos(bell.rotation.x);
    };
  }
  if(type==='shrine'){
    const [,flame,stone]=objects;
    const bell=G.world.objects.find(o=>o.type==='bell');
    flame.scale.y=1.55;
    flame.position.y+=.026;
    const echoes=new T.InstancedMesh(flame.geometry,flame.material,5);
    echoes.name='Five missing voices';
    const transform=new T.Matrix4();
    for(let i=1;i<=5;i++){
      const a=i*Math.PI/3;
      transform.makeRotationY(a).scale(flame.scale).setPosition(0,flame.position.y,0);
      echoes.setMatrixAt(i-1,transform);
    }
    echoes.computeBoundingSphere();
    g.add(echoes);
    u.releaseVigil=()=>echoes.dispose();
    u.tick=t=>{
      const shot=G.cut;
      // Three names on Pell's receipt, then two replies. Ilsa takes
      // the last part. Keep the candles in step even on a long-text cut.
      if(shot?.id?.startsWith('emberBell')){
        // Just two places at the hearth. Maren answers across the stone.
        echoes.count=shot.cam==='vigilBell'||!G.gentle&&shot.cam==='vigilFlames'&&shot.u<.23?0:1;
      }else if(shot?.cam==='vigilBell')echoes.count=G.gentle?2:Math.min(2,Math.floor(shot.u*4));
      else if(shot?.cam==='vigilFlames')echoes.count=G.gentle?4:2+Math.min(2,Math.floor(shot.u*5));
      else if(shot?.cam==='vigilChoir')echoes.count=5;
      else{
        const elapsed=t-(bell?.rangAt??-10);
        echoes.count=elapsed<0||elapsed>4?0:G.gentle?5:Math.min(5,Math.floor(elapsed*5));
      }
      echoes.visible=echoes.count>0;
      stone.rotation.y=G.gentle?0:t*.39;
      stone.position.y=1.732+(G.gentle?0:.047*Math.sin(t*1.8));
    };
    u.light=()=>['#74efda',4.4,1.7,7];
  }
  u.tick?.(G.time,u.o);
}
