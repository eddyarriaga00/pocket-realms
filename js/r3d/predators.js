// Cross sections along a curved centreline. Batch by moving joint, not by colour.
import * as T from 'three';

// Apply wear in each moving piece's own coordinates. The same finish works
// on the carved masks without UVs and on the hand-built creature rigs.
// Emissive cues and the void behind the eyes are separate materials.
export function weathered(material){
  material.onBeforeCompile=shader=>{
    const varying='varying vec3 vCarving;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vCarving=position;');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 piece=vCarving;
      float span=length(fwidth(piece));
      float closeup=1.-smoothstep(.003,.014,span);
      if(closeup>0.){
        float pale=smoothstep(.06,.29,dot(diffuseColor.rgb,vec3(.25,.62,.13)));
        vec2 grainUV=piece.xy+piece.z*vec2(.67,.36);
        vec3 cloud=fract(floor(piece*225.)*vec3(.1031,.11369,.13787));
        cloud+=dot(cloud,cloud.yzx+17.17);
        float grit=fract((cloud.x+cloud.y)*cloud.z);
        float patina=sin(dot(grainUV,vec2(38.,17.))+sin(grainUV.y*62.));
        // Fine branching stains in ivory. Dark robes carry a streaked nap.
        float vein=abs(sin(dot(grainUV,vec2(43.,-26.))+patina*.91+.12*grit));
        float crack=(1.-smoothstep(.012,.11,vein))*smoothstep(-.34,.73,patina);
        float pits=smoothstep(.94,.99,grit);
        float ribs=sin(grainUV.x*238.+patina*1.5+grainUV.y*11.);
        float micro=1.-smoothstep(.0016,.005,span);
        vec3 glaze=vec3(.91,.88,.83)+vec3(.09,.11,.14)*patina;
        glaze-=micro*(.35*crack+.28*pits+.12*(grit-.5));
        vec3 nap=vec3(.96,.98,1.06)*(.96+.15*patina+micro*(.13*ribs+.24*(grit-.5)));
        diffuseColor.rgb*=mix(vec3(1.),mix(nap,glaze,pale),closeup);
      }
    `);
  };
  return material;
}

export function sculpt(){
  const p=[],colors=[],indices=[],uv=[];
  function sweep(color,rings,n=8){
    const base=p.length/3,c=new T.Color(color);
    const centers=rings.map(([x,y,z])=>new T.Vector3(x,y,z));
    let right=new T.Vector3(1,0,0);
    for(let i=0;i<rings.length;i++){
      const axis=centers[Math.min(i+1,rings.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
      if(Math.abs(right.dot(axis))>.99)right.set(0,1,0);
      const up=axis.clone().cross(right).normalize();
      right=up.clone().cross(axis);
      const [,,,w,h=w]=rings[i];
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n;
        const v=centers[i].clone().addScaledVector(right,w*Math.cos(a)).addScaledVector(up,h*Math.sin(a));
        p.push(v.x,v.y,v.z);
        // Project in local space so the grain follows each moving piece.
        uv.push(v.x*1.43+v.z*.79,v.y*1.49+v.z*.43);
        const k=(.72+.23*up.y*Math.sin(a))*(.92+.08*Math.sin(39*i+7*j));
        colors.push(c.r*k,c.g*k,c.b*k);
        if(i){
          const u=base+(i-1)*n+j,b=base+(i-1)*n+(j+1)%n;
          indices.push(u,b,u+n,b,b+n,u+n);
        }
      }
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setIndex(indices);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    return g;
  }
  return {sweep,finish};
}
// Two small, mipmapped detail maps shared by every instance.
const grain=[];
export function surface(fur){
  const slot=fur?1:0;
  if(grain[slot])return grain[slot];
  const pixels=new Uint8Array(128*128*4);
  let seed=627;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>16)/65536;
  for(let y=0;y<128;y++){
    let strand=noise();
    for(let x=0;x<128;x++){
      if(noise()<.14)strand=noise();
      const k=fur?165+68*strand+22*noise():noise()<.036?126:204+51*noise();
      const i=(y*128+x)*4;
      // Periodic slate veins across scales, with a warm mineral edge.
      const phase=2*Math.PI/128;
      const seam=fur?0:Math.max(0,Math.cos((3*x+2*y)*phase+1.2*Math.sin(5*y*phase))-.8)*.94;
      pixels[i]=k*(1-.72*seam);
      pixels[i+1]=k*(1-.9*seam);
      pixels[i+2]=k*(1-seam);
      pixels[i+3]=255;
    }
  }
  const map=new T.DataTexture(pixels,128,128);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return grain[slot]=map;
}
const ivory=0xd3ba90,black=0x17121b,fur=0x514045;
function hog(){
  const trunk=sculpt(),face=sculpt(),eyes=sculpt(),leg=sculpt();
  trunk.sweep(fur,[[0,.67,-.91,0],[0,.68,-.76,.29,.32],[0,.68,-.45,.37,.4],[0,.71,-.14,.34,.38],[0,.79,.19,.44,.5],[0,.81,.42,.4,.44],[0,.76,.65,.29,.31],[0,.76,.73,0]],14);
  for(let i=0;i<12;i++){
    const z=.56-i*.105,y=1.24-.28*(z-.21)**2;
    for(const s of [-1,1]){
      trunk.sweep(i%2?0x382d36:0x241f29,[[0,y-.23,z,.115],[s*.08,y-.02,z-.07,.08],[s*.12,y+.13+.07*Math.sin(i*.43),z-.29,0]],5);
    }
  }
  // The neck pivot is behind the cheek. The snout drops as the shoulders load.
  face.sweep(0x695250,[[0,0,-.17,0],[0,.04,.05,.36,.37],[0,.02,.24,.33,.32],[0,-.055,.39,.23,.225],[0,-.13,.55,.165,.135],[0,-.13,.64,0]],12);
  face.sweep(0x50343a,[[0,-.12,.52,0],[0,-.13,.58,.18,.14],[0,-.13,.66,.16,.11],[0,-.13,.68,0]],12);
  for(const s of [-1,1]){
    face.sweep(0x302632,[[s*.19,.19,.04,.14],[s*.32,.36,.015,.1],[s*.42,.48,-.11,0]]);
    face.sweep(0x090810,[[s*.065,-.13,.65,.04],[s*.065,-.13,.68,.034,.058],[s*.065,-.13,.695,0]]);
    face.sweep(ivory,[[s*.11,-.2,.39,.08],[s*.23,-.21,.52,.079],[s*.36,-.13,.61,.058],[s*.43,.025,.62,.036],[s*.42,.18,.58,0]]);
    face.sweep(0xa78c67,[[s*.2,-.14,.35,.055],[s*.33,-.08,.42,.038],[s*.41,.025,.39,0]]);
    face.sweep(black,[[s*.205,.065,.24,.1],[s*.25,.06,.338,.092,.063],[s*.245,.055,.39,0]]);
    eyes.sweep(0xffb264,[[s*.19,.045,.388,0],[s*.246,.061,.382,.021,.029],[s*.306,.09,.352,0]]);
    face.sweep(0x98735c,[[s*.1,.13,.41,.036],[s*.244,.135,.34,.066],[s*.37,.21,.2,.05],[s*.46,.27,.06,0]]);
    for(let i=0;i<6;i++){
      const y=.16-i*.058;
      face.sweep(i%2?fur:0x332734,[[s*.27,y,.16,.09],[s*.36,y-.05,.12,.066],[s*.43,y-.19,-.13,0]],5);
      trunk.sweep(0x342933,[[s*.31,.99,.31-i*.09,.092],[s*.415,.83,.28-i*.09,.052],[s*.38,.61,.12-i*.09,0]],5);
    }
  }
  leg.sweep(fur,[[0,.12,0,0],[0,-.02,0,.176,.185],[0,-.19,-.03,.134],[0,-.32,.03,.086],[0,-.47,-.02,.062],[0,-.52,0,0]]);
  leg.sweep(black,[[0,-.43,-.02,0],[0,-.47,0,.077],[0,-.56,.035,.098,.12],[0,-.56,.04,0]]);
  return [trunk,face,eyes,leg].map(s=>s.finish());
}

let hogParts;
export function boar(tint){
  const [body,mask,glints,foot]=hogParts??=hog();
  const coat=new T.MeshStandardMaterial({vertexColors:true,map:surface(true),roughness:.87});
  if(tint)coat.color.lerp(new T.Color(tint),.45);
  const glow=fire(0xff4214);
  const root=new T.Group(),back=new T.Mesh(body,coat),head=new T.Mesh(mask,coat);
  head.add(new T.Mesh(glints,glow));
  back.add(head);root.add(back);
  const legs=Array.from({length:4},()=>new T.Mesh(foot,coat));
  root.add(...legs);
  let phase=0,load=0;
  return {root,mats:[coat,glow],tick(e,dt,t,speed=0){
    const charge=e.state==='charge',paw=e.state==='scrape',dazed=e.state==='daze';
    const drive=charge?1:Math.min(1,speed*.25);
    const hit=Math.min(1,(e.hit||0)/.12);
    phase+=dt*(charge?19:5+drive*7);
    load+=((paw||charge||dazed?1:0)-load)*(1-Math.exp(-dt*12));
    back.position.y=.014*Math.sin(t*3)+drive*.036*Math.cos(2*phase)-.065*load;
    head.position.set(0,.754,.46+charge*.07-hit*.07);
    head.rotation.x=.08+load*.42-hit*.32+(dazed?.2:0)+drive*.076*Math.sin(phase);
    head.rotation.z=dazed?.23*Math.sin(t*8):0;
    glow.emissiveIntensity=dazed?.1:paw?1+2*Math.max(0,1-e.st/.65):charge?2:.52;
    for(let i=0;i<4;i++){
      const leg=legs[i],front=i<2,s=i%2?1:-1;
      const stride=phase+(front?0:charge?2.3:Math.PI)+(s>0?charge?.66:Math.PI:0);
      const scrape=paw&&i===0?Math.sin(t*18):0;
      leg.rotation.x=.62*drive*Math.sin(stride)+.32*scrape;
      leg.position.set(s*.235,.56+.1*drive*Math.max(0,Math.cos(stride))+.07*Math.max(0,scrape),front?.32:-.5);
    }
  }};
}
function fire(color){
  const m=new T.MeshStandardMaterial({vertexColors:true,emissive:color});
  m.userData.ember=true;
  return m;
}

function lantern(){
  const skull=sculpt(),jaw=sculpt(),flame=sculpt(),veil=sculpt();
  skull.sweep(black,[[0,0,-.33,0],[0,0,-.16,.26,.31],[0,.04,.07,.255,.29],[0,.03,.21,.18,.17],[0,.02,.26,0]],12);
  skull.sweep(0xc9ae87,[[0,.29,.06,0],[0,.24,.15,.196,.087],[0,.15,.2,.215,.081],[0,.09,.246,.062,.058],[0,-.044,.32,0]]);
  for(const s of [-1,1]){
    skull.sweep(0x806356,[[s*.13,.16,0,.105],[s*.26,.29,-.09,.075],[s*.29,.47,-.2,.042],[s*.18,.62,-.29,0]]);
    skull.sweep(ivory,[[s*.206,.18,.114,.076],[s*.238,.01,.15,.045],[s*.13,-.04,.247,.048],[s*.088,-.14,.27,0]]);
    flame.sweep(0xffd890,[[s*.035,.028,.256,0],[s*.104,.057,.233,.044,.052],[s*.19,.116,.19,0]]);
    jaw.sweep(0xaf8b71,[[s*.19,0,0,.044],[s*.157,-.145,.085,.049],[s*.09,-.19,.18,.035],[0,-.196,.192,.023]]);
    for(let i=0;i<4;i++){
      const x=s*(.025+.032*i);
      skull.sweep(ivory,[[x,-.038,.228,.022],[x,-.078,.256,.018],[x,-.135-i*.011,.264,0]],5);
      jaw.sweep(ivory,[[x,-.175,.17,.02],[x,-.124,.194,.015],[x,-.095,.205,0]],5);
      const y=.09-i*.099;
      veil.sweep(i%2?0x543039:0x342537,[[s*.15,y,-.02,.082],[s*.35,y-.09,-.165,.065],[s*(.45-i*.047),y-.26,-.27,.039],[s*(.39-i*.046),y-.47,-.46,0]],6);
      flame.sweep(0xff8032,[[s*.135,y,-.141,.032],[s*.208,y-.088,-.21,.027],[s*.24,y-.265,-.34,0]],5);
    }
  }
  flame.sweep(0xffb641,[[0,-.13,.056,0],[0,-.134,.17,.11,.091],[0,-.13,.244,0]]);
  return [skull,jaw,flame,veil].map(s=>s.finish());
}
let lanternParts;
export function revenant(tint){
  const [mask,teeth,coals,ash]=lanternParts??=lantern();
  const bone=weathered(new T.MeshStandardMaterial({vertexColors:true,map:surface(false),roughness:.73}));
  const glow=fire(tint||0xff4711);
  const root=new T.Group(),head=new T.Mesh(mask,bone),jaw=new T.Mesh(teeth,bone);
  const veil=new T.Mesh(ash,bone);
  head.add(jaw,new T.Mesh(coals,glow));root.add(head,veil);
  jaw.position.set(0,-.074,.065);
  let last=0,kick=0;
  return {root,mats:[bone,glow],glow:true,tick(e,dt,t){
    const charge=e.state==='tell'?Math.max(0,1-e.sh/.5):0;
    if(last>.6&&!charge)kick=1;
    last=charge;
    kick*=Math.exp(-dt*10);
    const hit=Math.min(1,(e.hit||0)/.12);
    root.position.y=.95+(e.h||0)*.064+.05*Math.sin(t*4+(e.max||0));
    head.position.z=-.13*charge-.185*kick;
    head.rotation.x=-.23*charge-.34*kick-.23*hit;
    head.rotation.z=.08*Math.sin(t*2.5)*(1-charge);
    jaw.rotation.x=-.23+.92*charge+.06*Math.sin(t*6);
    veil.rotation.x=.15*Math.sin(t*3)-charge*.54;
    veil.scale.x=1+.42*charge;
    glow.emissiveIntensity=.72+charge*2.8+.11*Math.sin(t*9);
  }};
}
