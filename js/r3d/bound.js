// The bound shade and rime wolves share a joint layout. A shared template owns the geometry. Each encounter
// gets two disposable materials so hit flashes and fading stay independent.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

import {sculpt} from './predators.js';

// Built once in the mask's local frame. The lower teeth pivot with the chin.
function snarl(wolf){
  const upper=sculpt(),lower=sculpt();
  const enamel=wolf?0xe9d7ae:0xc7b7af,lip=0x24141c;
  const y=wolf?-.184:-.275;
  lower.sweep(0x30242c,[[0,0,-.04,0],[0,-.026,.05,.143,.077],[0,-.057,.24,.14,.056],[0,-.052,.34,.089,.046],[0,-.05,.38,0]]);
  lower.sweep(0x651e2c,[[0,.025,.025,0],[0,.012,.08,.108,.044],[0,-.013,.28,.09,.018],[0,-.024,.32,0]]);
  for(const s of [-1,1]){
    upper.sweep(lip,[[s*.17,y,.41,.052],[s*.155,y,.58,.05],[s*.105,y+.012,.733,.042],[0,y+.022,.79,.026]]);
    for(let i=0;i<5;i++){
      const x=s*(.155-i*.011),z=.51+i*.052;
      upper.sweep(enamel,[[x,y+.012,z,.026],[x,y-.032,z+.006,.021],[x*.94,y-(i===4?(wolf?.154:.22):.076),z-.019,0]],6);
      lower.sweep(enamel,[[x,-.036,z-.45,.023],[x,.012,z-.445,.017],[x*.91,i===3?.094:.046,z-.464,0]],5);
    }
    for(let i=0;i<3;i++){
      const x=s*(.018+.031*i);
      upper.sweep(enamel,[[x,y+.027,.765-i*.006,.017],[x,y-.033,.774-i*.006,0]],5);
    }
    // Swept cheek guard hairs. Longer, exposed splinters on the Bound Shade.
    for(let i=0;i<7;i++){
      const h=.125-i*.052;
      upper.sweep(wolf?(i<3?0x41455a:0x898388):0x342d45,
        [[s*.245,h,.39,.072],[s*.347,h-.025,.29,.051],[s*(.45+.033*Math.sin(i*2)),h-.15,wolf?.084:-.09,0]],5);
    }
    if(!wolf){
      upper.sweep(0x968471,[[s*.05,.017,.63,.035],[s*.217,.079,.555,.049],[s*.37,.18,.36,.027],[s*.5,.38,.22,0]]);
      upper.sweep(0x958573,[[s*.21,y,.45,.063],[s*.3,y-.16,.54,.044],[s*.33,y-.23,.69,0]]);
    }
  }
  return {upper:upper.finish(),lower:lower.finish(),y};
}

export const loadBound=()=>loadBeast(false);
export const loadRime=()=>loadBeast(true);
async function loadBeast(wolf){
  const {scene}=await new GLTFLoader().loadAsync(new URL(wolf?'../../models/eclipse/rime.glb':'../../models/eclipse/bound.glb',import.meta.url).href);
  const parts=['Mask','Embers','Tail','Withers','ForeL','ForeR','HindL','HindR'];
  for(const name of [...parts,...parts.slice(4).map(n=>n+'Paw')]){
    if(!scene.getObjectByName(name)?.geometry?.attributes.color)throw Error('Missing beast part '+name);
  }
  const teeth=snarl(wolf);
  return function makeBound(tint){
    const root=scene.clone();
    root.name=wolf?'RimeWolf':'BoundShade';
    if(wolf)root.scale.setScalar(.72);
    const fur=new T.MeshPhongMaterial({vertexColors:true,specular:0x242337,shininess:15});
    if(tint)fur.color.lerp(new T.Color(tint),.52);
    // Filter fine coat detail out when it falls below one screen pixel.
    fur.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 coatPos;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\ncoatPos=position;');
      shader.fragmentShader='varying vec3 coatPos;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',`#include <color_fragment>
          vec2 p=vec2(coatPos.x+coatPos.z*.46,coatPos.y);
          float fibre=p.x*239.+19.*sin(p.y*6.+p.x*3.)+4.*sin(p.x*74.+p.y*18.);
          // Group short fibres in broader locks and filter the fine
          // strands independently when the animal moves away.
          float footprint=fwidth(fibre);
          float weight=1.-smoothstep(.9,3.,footprint);
          float wisps=1.-smoothstep(.46,1.55,footprint);
          float stroke=sin(fibre)+.55*wisps*sin(1.94*fibre+5.*p.y);
          float lock=sin(.18*fibre+1.9*cos(8.*p.y));
          float tuft=(1.-smoothstep(2.,8.,footprint))*lock;
          diffuseColor.rgb*=vec3(1.)+vec3(.14,.16,.19)*tuft;
          float gloss=smoothstep(.055,.165,diffuseColor.b);
          diffuseColor.rgb*=1.+weight*.19*stroke*(1.-gloss);
          diffuseColor.rgb+=gloss*vec3(.018,.02,.046);
        `);
    };
    const eyes=new T.MeshPhongMaterial({vertexColors:true,emissive:wolf?0xff5215:0xff2010});
    eyes.userData.ember=true;
    const get=name=>root.getObjectByName(name);
    root.traverse(item=>{if(item.isMesh)item.material=item.name==='Embers'?eyes:fur});
    const head=get('Mask'),tail=get('Tail'),body=get('Withers');
    head.attach(get('Embers'));
    const jaw=new T.Mesh(teeth.lower,fur);
    jaw.position.set(0,teeth.y-.031,.445);
    head.add(new T.Mesh(teeth.upper,fur),jaw);
    const legs=parts.slice(4).map((name,i)=>{
      const hip=get(name),paw=get(name+'Paw');
      hip.attach(paw);
      return {hip,paw,sign:i===0||i===3?1:-1,front:i<2};
    });
    const start=head.position.clone(),base=body.position.y;
    let phase=0,run=0,crouch=0,gape=0;
    return {root,mats:[fur,eyes],tick(e,dt,t,speed=0,options={}){
      // Follow combat's own timers so a hit cancels the anticipation pose.
      const wind=wolf?(e.state==='crouch'?1-e.st/.45:0):(e.sw>0?Math.max(0,1-e.sw/(e.swMax||.42)):0);
      const leap=wolf?(e.state==='lunge'?Math.sin(Math.PI*e.st/.36):0):(e.sd>0?Math.sin(Math.PI*e.sd/.26):0);
      const ease=1-Math.exp(-dt*18);
      run+=(Math.min(1,speed*.38)-run)*ease;
      phase+=dt*(4+Math.min(12,speed*2.7));
      crouch+=(wind-crouch)*ease;
      // The first strike breaks the tether. The jaw opens before the
      // shoulders recoil. Normal lunges and the wolf use their usual poses.
      const dtCut=options.gentle||e.severAt==null?1:t-e.severAt;
      const recoil=dtCut<.75 ? Math.sin(Math.PI*Math.sqrt(Math.max(0,dtCut)/.75)) : 0;
      const recovery=wolf?e.state==='recover':e.sr>0;
      const target=leap>0?Math.max(0,1-leap*leap):recovery?.06:wind;
      gape+=(target-gape)*(1-Math.exp(-dt*(leap?36:16)));
      jaw.rotation.x=.045+.48*recoil+gape*(wolf?.56:.83)+.026*Math.sin(t*5);
      const breath=.021*Math.sin(t*2.9);
      const flinch=Math.min(1,(e.hit||0)/.12);
      const dip=breath-.18*crouch+.044*run*Math.cos(2*phase);
      root.position.y=.146*leap;
      body.position.y=base+dip;
      body.rotation.x=.129*crouch-.085*leap-.09*recoil;
      head.position.set(start.x,start.y+dip-.107*crouch+.145*recoil,start.z-.24*recoil-.13*flinch-.142*crouch+.085*leap);
      head.rotation.x=-.36*recoil-.23*flinch+.054*Math.sin(t*2.3)+.24*crouch-.175*leap;
      head.rotation.z=(wolf?.08:.28)*crouch-.09*flinch-.17*recoil;
      head.rotation.y=.058*Math.sin(t*2.08)*(1-run)*(1-crouch);
      if(wolf){
        tail.position.y=1.104+dip*.65;
        head.rotation.x-=.12*crouch;
        if(e.listenUntil>e.t){
          const left=e.listenUntil-e.t;
          const listen=Math.min(1,(2.6-left)*5,left*3);
          head.position.y+=.11*listen;
          head.rotation.x-=.21*listen;
          head.rotation.z+=.19*listen;
          if(!options.gentle)head.rotation.y+=.27*listen*Math.sin(left*3.6);
        }else if(e.scentUntil>e.t&&e.state==='stalk'){
          // Losing the scent. Drop the muzzle, sweep the grass twice,
          // and pick up the player again before the next wind-up.
          const left=e.scentUntil-e.t;
          const search=Math.max(0,Math.min(1,(4-left)*2.4,left*1.8));
          head.position.y-=.23*search;
          head.rotation.x+=.37*search;
          if(!options.gentle)head.rotation.y+=.41*search*Math.sin(left*3.28);
        }
      }
      tail.rotation.y=.33*Math.sin(t*2.1+run);
      tail.rotation.x=.12*Math.sin(t*3.2)-.27*crouch;
      eyes.emissiveIntensity=.33+2.45*wind+.95*recoil;
      for(const {hip,paw,sign,front} of legs){
        const stance=sign*Math.sin(phase)*run;
        const lift=Math.max(0,sign*Math.cos(phase))*run;
        const bend=front?1:-1;
        hip.rotation.x=.42*stance*(1-leap)+bend*(.39*crouch-.73*leap);
        paw.rotation.x=-bend*(.72*crouch+.47*lift)+.17*stance;
        // Compress at the knees while stalking. The feet remain planted at rest.
        hip.scale.y=1-.134*lift-.099*crouch;
        hip.position.y=1.033-.103*crouch;
      }
    }};
  };
}
