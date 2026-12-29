import * as T from 'three';
import {caveHides} from './cave-rock.js';

// Reuse the terrain's painted stone. Bed lines follow a tilted seam through
// the crag and break up in the grain. The shelf catches moss and snow.
function bedrock(detail,wet,frost,focus){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true});
  material.forceSinglePass=true;
  const peel=material.userData.peel={value:0};
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uStone:detail,uRain:wet,uSnow:frost,uFocus:focus,uPeel:peel});
    const field='varying vec3 vBed, vCliff;\n';
    s.vertexShader=field+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vBed=position; vCliff=normal;');
    s.fragmentShader=field+'uniform sampler2D uStone; uniform vec3 uFocus; uniform float uRain,uSnow,uPeel;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      // Peel back only near-facing stone. Keep the far wall, silhouette
      // and edges of the ceiling even when the traveller is underground.
      if(uPeel>.001){
        vec3 ray=normalize(cameraPosition-uFocus),v=vBed-uFocus;
        float along=dot(v,ray),width=length(v-ray*along);
        float rim=smoothstep(1.32,2.24,width+.07*along);
        float openSide=smoothstep(-.68,.12,along);
        diffuseColor.a*=1.-uPeel*openSide*(1.-rim);
        if(diffuseColor.a<.10)discard;
      }
      vec3 n=abs(vCliff);
      vec2 plane=n.y>.72?vBed.xz:(n.x>n.z?vBed.zy:vBed.xy);
      float grain=texture2D(uStone,plane*vec2(.28,.42)).g;
      float lichen=texture2D(uStone,(plane+vBed.xz*.27)*.103).g;
      float seam=vBed.y+.23*vBed.z-.12*vBed.x+.29*grain+.83*lichen;
      float crack=1.-smoothstep(.01,.075,abs(fract(seam*1.18)-.5));
      float moss=smoothstep(.58,.87,lichen+.2*vCliff.y+.35*(grain-.71));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.092,.158,.062),
        .76*moss*smoothstep(-.18,.22,vCliff.y));
      diffuseColor.rgb*=(.12+1.13*grain)*(1.-.35*crack)*(1.-.17*uRain);
      diffuseColor.rgb*=mix(.54,1.,smoothstep(-.32,.45,vCliff.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.72,.88)*(.65+.44*grain),
        uSnow*smoothstep(.45,.96,vCliff.y+.32*(grain-.64)));
    `);
  };
  return material;
}

// Low, prismatic mineral sprays. A dark root and six differently lit facets
// give the cut tips a glint without another light or a bloom pass.
export function quartz(){
  const pts=[],colors=[];
  const rim=(i,y,r)=>[Math.cos(i*Math.PI/3)*r,y,Math.sin(i*Math.PI/3)*r];
  for(let i=0;i<6;i++){
    const a=rim(i,0,.072),b=rim(i+1,0,.072),c=rim(i,.38,.085),d=rim(i+1,.38,.085);
    pts.push(...a,...c,...b,...b,...c,...d,...c,.022,.56,0,...d);
    const light=.65+.31*Math.cos(i*2);
    for(const t of [.14,1,.14,.14,1,1,1.2,1.95,1.2])colors.push(light*t,light*t,light*t);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return g;
}

// Compact only after travelling several tiles. The extra band beyond the fog
// keeps visible instances in the batch throughout camera turns and fast travel.
function localBatch(mesh){
  const src=mesh.instanceMatrix.array.slice(),rgb=mesh.instanceColor?.array.slice(),count=mesh.count;
  let lastX=Infinity,lastZ=Infinity;
  return ({x,z})=>{
    if((x-lastX)**2+(z-lastZ)**2<64)return;
    lastX=x;lastZ=z;
    let next=0;
    for(let i=0;i<count;i++){
      if((src[i*16+12]-x)**2+(src[i*16+14]-z)**2>90*90)continue;
      mesh.instanceMatrix.array.set(src.subarray(i*16,i*16+16),next*16);
      mesh.instanceColor.array.set(rgb.subarray(i*3,i*3+3),next++*3);
    }
    mesh.visible=next>0;mesh.count=next;
    if(next)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  };
}

export function caveView({land,roofed,skin,ceiling,cover,ids,N,detail,wet,frost,stones,gems}){
  const focus={value:new T.Vector3()};
  const crags=[],debris=localBatch(stones),crystals=localBatch(gems);
  // Geometry arrives in contiguous roof order. Merge the skin and underside
  // per hill so the camera can cull each silhouette with a single draw.
  let roof=0,under=0;
  while(roof<skin.attributes.position.count){
    const id=skin.attributes.aHill.getX(roof),r=roof,u=under;
    while(roof<skin.attributes.position.count&&skin.attributes.aHill.getX(roof)===id)roof++;
    while(under<ceiling.attributes.position.count&&ceiling.attributes.aHill.getX(under)===id)under++;
    const g=new T.BufferGeometry();
    for(const key of ['position','normal','color']){
      const buf=new Float32Array((roof-r+under-u)*3);
      buf.set(skin.attributes[key].array.subarray(3*r,3*roof));
      buf.set(ceiling.attributes[key].array.subarray(3*u,3*under),3*(roof-r));
      g.setAttribute(key,new T.BufferAttribute(buf,3));
    }
    g.computeBoundingSphere();
    const mesh=new T.Mesh(g,bedrock(detail,wet,frost,focus));
    mesh.receiveShadow=true;
    land.add(mesh);crags.push({id,mesh});
  }
  return {
    roofed,
    update(cam,target,cell,dt){
      debris(cam);crystals(cam);focus.value.copy(target);
      const inside=ids.get(cell);
      const blocked=caveHides(cover,N,cam,target);
      for(const {id,mesh} of crags){
        const {center,radius}=mesh.geometry.boundingSphere;
        if(center.distanceToSquared(cam)>(82+radius)**2){mesh.visible=false;continue;}
        mesh.visible=true;
        const peel=mesh.material.userData.peel;
        const amount=(id===inside||blocked.includes(id))?1:0;
        peel.value+=(amount-peel.value)*Math.min(1,dt*12);
        if(Math.abs(amount-peel.value)<.01)peel.value=amount;
      }
    },
    dispose(){for(const {mesh} of crags)mesh.material.dispose();}
  };
}
