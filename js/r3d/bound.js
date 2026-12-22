// The bound shade and rime wolves share a joint layout. A shared template owns the geometry. Each encounter
// gets two disposable materials so hit flashes and fading stay independent.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const loadBound=()=>loadBeast(false);
export const loadRime=()=>loadBeast(true);
async function loadBeast(wolf){
  const {scene}=await new GLTFLoader().loadAsync(new URL(wolf?'../../models/eclipse/rime.glb':'../../models/eclipse/bound.glb',import.meta.url).href);
  const parts=['Mask','Embers','Tail','Withers','ForeL','ForeR','HindL','HindR'];
  for(const name of [...parts,...parts.slice(4).map(n=>n+'Paw')]){
    if(!scene.getObjectByName(name)?.geometry?.attributes.color)throw Error('Missing beast part '+name);
  }
  return function makeBound(){
    const root=scene.clone();
    root.name=wolf?'RimeWolf':'BoundShade';
    if(wolf)root.scale.setScalar(.72);
    const fur=new T.MeshPhongMaterial({vertexColors:true,specular:0x242337,shininess:15});
    // Filter fine coat detail out when it falls below one screen pixel.
    fur.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 coatPos;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\ncoatPos=position;');
      shader.fragmentShader='varying vec3 coatPos;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',`#include <color_fragment>
          vec2 p=vec2(coatPos.x+coatPos.z*.46,coatPos.y);
          float fibre=p.x*239.+19.*sin(p.y*6.+p.x*3.)+4.*sin(p.x*74.+p.y*18.);
          float weight=1.-smoothstep(.9,3.,fwidth(fibre));
          float stroke=sin(fibre)+.5*sin(1.94*fibre+5.*p.y);
          float gloss=smoothstep(.055,.165,diffuseColor.b);
          diffuseColor.rgb*=1.+weight*.19*stroke*(1.-gloss);
          diffuseColor.rgb+=gloss*vec3(.018,.02,.046);
        `);
    };
    const eyes=new T.MeshPhongMaterial({vertexColors:true,emissive:0xff7400});
    eyes.userData.ember=true;
    const get=name=>root.getObjectByName(name);
    root.traverse(item=>{if(item.isMesh)item.material=item.name==='Embers'?eyes:fur});
    const head=get('Mask'),tail=get('Tail'),body=get('Withers');
    head.attach(get('Embers'));
    const legs=parts.slice(4).map((name,i)=>{
      const hip=get(name),paw=get(name+'Paw');
      hip.attach(paw);
      return {hip,paw,sign:i===0||i===3?1:-1,front:i<2};
    });
    const start=head.position.clone(),base=body.position.y;
    let phase=0,run=0,crouch=0;
    return {root,mats:[fur,eyes],tick(e,dt,t,speed){
      // Follow combat's own timers so a hit cancels the anticipation pose.
      const wind=wolf?(e.state==='crouch'?1-e.st/.45:0):(e.sw>0?Math.max(0,1-e.sw/(e.swMax||.42)):0);
      const leap=wolf?(e.state==='lunge'?Math.sin(Math.PI*e.st/.36):0):(e.sd>0?Math.sin(Math.PI*e.sd/.26):0);
      const ease=1-Math.exp(-dt*18);
      run+=(Math.min(1,speed*.38)-run)*ease;
      phase+=dt*(4+Math.min(12,speed*2.7));
      crouch+=(wind-crouch)*ease;
      const breath=.021*Math.sin(t*2.9);
      const flinch=Math.min(1,(e.hit||0)/.12);
      const dip=breath-.18*crouch+.044*run*Math.cos(2*phase);
      root.position.y=.146*leap;
      body.position.y=base+dip;
      body.rotation.x=.129*crouch-.085*leap;
      head.position.set(start.x,start.y+dip-.107*crouch,start.z-.13*flinch-.142*crouch+.085*leap);
      head.rotation.x=-.23*flinch+.054*Math.sin(t*2.3)+.24*crouch-.175*leap;
      head.rotation.y=.058*Math.sin(t*2.08)*(1-run);
      if(wolf){
        tail.position.y=1.104+dip*.65;
        head.rotation.x-=.12*crouch;
      }
      tail.rotation.y=.33*Math.sin(t*2.1+run);
      tail.rotation.x=.12*Math.sin(t*3.2)-.27*crouch;
      eyes.emissiveIntensity=.33+2.45*wind;
      for(const {hip,paw,sign,front} of legs){
        const stance=sign*Math.sin(phase)*run;
        const lift=Math.max(0,sign*Math.cos(phase))*run;
        const bend=front?1:-1;
        hip.rotation.x=.42*stance+bend*(.39*crouch-.51*leap);
        paw.rotation.x=-bend*(.72*crouch+.47*lift)+.17*stance;
        // Compress at the knees while stalking. The feet remain planted at rest.
        hip.scale.y=1-.134*lift-.099*crouch;
        hip.position.y=1.033-.103*crouch;
      }
    }};
  };
}
