import {MeshoptDecoder} from '../vendor/addons/libs/meshopt_decoder.module.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// Keep only the small accessory lists at startup. Build a character's
// index buffer on first appearance, reusing the existing body vertices.
function storyWardrobe(base,owner,extra,textures,fringe){
  let cached;
  return ()=>{
    if(cached)return cached;
    const {start,count}=base.drawRange;
    const src=base.index.array;
    const panel=base.attributes._panel.array,flow=base.attributes._flow.array;
    const indices=new src.constructor(count+extra.length);
    let at=0;
    for(let i=start;i<start+count;i+=3){
      const v=src[i];
      if(panel[v]===3 ? fringe && (fringe[v]&64) : flow[v*2]===owner)continue;
      indices[at++]=v;indices[at++]=src[i+1];indices[at++]=src[i+2];
    }
    indices.set(extra,at);
    const body=new T.BufferGeometry();
    for(const [name,attr] of Object.entries(base.attributes))body.setAttribute(name,attr);
    body.setIndex(new T.BufferAttribute(indices,1));
    body.setDrawRange(0,at+extra.length);
    body.boundingSphere=base.boundingSphere.clone();
    cached={...textures,geometry:body,sheathed:body,helmet:null};
    return cached;
  };
}

// Retry just the failed resource. Never silently swap the entire cast
// or download the other atlases twice when one file is interrupted.
async function retryAsset(load){
  try{return await load()}catch{return load()}
}

export async function loadKnight(base){
  // Decode large WebP atlases alongside the rig. In WebKit ordinary image
  // elements can postpone all three decodes until the first GPU upload.
  // Preserve the source orientation and straight alpha used by the outfit UVs.
  async function portrait(name){
    const url=base+'../textures/eclipse/'+name;
    if(name.endsWith('.webp')&&typeof createImageBitmap==='function'){
      try{
        const image=await new T.ImageBitmapLoader().setOptions({imageOrientation:'none',premultiplyAlpha:'none'}).loadAsync(url);
        const texture=new T.Texture(image);
        texture.needsUpdate=true;
        return texture;
      }catch{/* Some WebKit builds can display WebP but cannot decode it as a bitmap. */}
    }
    return new T.TextureLoader().loadAsync(url);
  }
  const [asset,map,faces,tailoring,childhood]=await Promise.all([
    retryAsset(()=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base+'eclipse/knight.glb')),
    ...['shibu.jpg','faces.webp','tailoring.webp'].map(name=>retryAsset(()=>portrait(name))),
    portrait('childhood.webp').catch(()=>null)
  ]);
  for(const texture of [map,faces,tailoring,childhood]){
    if(!texture)continue;
    texture.flipY=false;
    texture.colorSpace=T.SRGBColorSpace;
    // Keep lashes and stitching legible on turned faces and moving cloth.
    texture.anisotropy=4;
  }
  const geometry=asset.scene.children[0].geometry;
  const rig=geometry.attributes._rig;
  const layers=new Uint8Array(rig.count);
  const joints=new Uint8Array(rig.count*4),weights=new Float32Array(rig.count*4);
  for(let i=0;i<rig.count;i++){
    const code=Math.trunc(rig.getX(i)), w=(code%128)*.01;
    layers[i]=code>>19;
    joints[4*i]=(code>>13)&63;
    joints[4*i+1]=(code>>7)&63;
    weights[4*i]=1-w;
    weights[4*i+1]=w;
  }
  geometry.setAttribute('skinIndex',new T.BufferAttribute(joints,4));
  geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  geometry.deleteAttribute('_rig');
  geometry.computeBoundingSphere();
  // Each triangle belongs to one panel. Decode the six-bit outfit mask
  // once and share the vertex buffers across all characters and ages.
  const src=geometry.index.array, encoded=geometry.attributes._panel.array;
  const panel=new Uint8Array(encoded.length),flow=new Uint8Array(encoded.length*2);
  const masks=new Uint8Array(panel.length);
  for(let i=0;i<panel.length;i++){
    // The keeper omits loose hero locks marked by an exact quarter
    // above the rig integer. Old models have integer codes throughout.
    const packed=rig.getX(i);
    masks[i]=((encoded[i]>>5)&63)|(packed!==Math.trunc(packed)?64:0);
    panel[i]=encoded[i]&31;
    flow[i*2]=(encoded[i]>>11)&127;
    // The bell has its own equipment layer. Reuse the unused second
    // tangent byte here so the clasp and other fittings stay stationary.
    flow[i*2+1]=layers[i]===3?1:encoded[i]>>18;
  }
  geometry.setAttribute('_panel',new T.BufferAttribute(panel,1));
  geometry.setAttribute('_flow',new T.BufferAttribute(flow,2));
  // Offline updates can temporarily pair a previous model with the new loader.
  // Legacy meshes identified the detached helmet and hilt only by material.
  if(!layers.includes(2)){
    for(let i=0;i<layers.length;i++)layers[i]=panel[i]===4?6:panel[i]===5?5:0;
  }
  // High bits hold hair tangents on strands. Elsewhere, a story owner
  // switches off shared gear or adds a zero-mask accessory for that role.
  const cast=[null];
  const extras=Array.from({length:10},()=>[]);
  for(let i=0;i<src.length;i+=3){
    const v=src[i];
    if(masks[v])continue;
    const owner=panel[v]===25?1:flow[v*2];
    extras[owner]?.push(v,src[i+1],src[i+2]);
  }
  for(let id=1;id<=6;id++){
    const bit=1<<(id-1);
    // Only the small scabbard and hilt ranges repeat. The head, hands
    // and boots occupy one common block between the two wardrobes.
    const [adult,common,forest,bell,scabbard,hilt,helmet]=[0,1,2,3,4,5,6];
    const size=new Uint32Array(7),cursor=new Uint32Array(7);
    for(let i=0;i<src.length;i+=3){
      const v=src[i];
      if(masks[v]&bit)size[layers[v]]+=3;
    }
    let total=size[hilt]+size[scabbard];
    for(const k of [bell,forest,common,adult,scabbard,hilt,helmet]){
      cursor[k]=total;
      total+=size[k];
    }
    const start=cursor.slice();
    const indices=new src.constructor(total);
    for(let i=0;i<src.length;i+=3){
      const v=src[i];
      if(!(masks[v]&bit))continue;
      const k=layers[v],at=cursor[k];
      indices[at]=v;
      indices[at+1]=src[i+1];
      indices[at+2]=src[i+2];
      cursor[k]+=3;
    }
    indices.copyWithin(0,start[hilt],start[helmet]);
    indices.copyWithin(size[hilt],start[scabbard],start[hilt]);
    const shared=new T.BufferAttribute(indices,1);
    function subset(start,count){
      const part=new T.BufferGeometry();
      for(const [name,attr] of Object.entries(geometry.attributes))part.setAttribute(name,attr);
      part.setIndex(shared);
      part.setDrawRange(start,count);
      part.boundingSphere=geometry.boundingSphere.clone();
      return part;
    }
    const range=(from,to)=>subset(from,to-from);
    const textures={map,faces,tailoring,childhood};
    const apprentice=size[forest]?{
      ...textures,helmet:null,
      empty:range(start[forest],start[adult]),
      bell:range(start[bell],start[adult]),
      geometry:range(size[hilt],start[adult]),
      sheathed:range(0,start[adult])
    }:null;
    const stories=Object.create(null);
    const name=[null,'Elias','Amelia',null,'Sen','Elena','Daniel'][id];
    const unarmed={2:'Sable',3:'Nettle',4:'Ilsa'}[id];
    if(unarmed){
      const dress=range(start[common],start[scabbard]);
      stories[unarmed]=()=>({...textures,geometry:dress,sheathed:dress});
    }
    if(id===4)stories.Wren=stories.Ilsa;
    if(id===3)stories.Vara=stories.Nettle;
    if(name)stories[name]=storyWardrobe(range(start[common],start[scabbard]),id,extras[id],textures,id===1?masks:null);
    if(id===6)stories.Pell=stories.Bram=stories.Daniel;
    if(apprentice && id===1)stories.Leo=storyWardrobe(apprentice.empty,7,extras[7],textures);
    if(apprentice && id===4)stories.Lily=storyWardrobe(apprentice.empty,8,extras[8],textures);
    // The adult head has its own normals and topology. Build one alternate
    // index stream only when needed, sharing all GPU vertex attributes.
    let fitted;
    function college(){
      if(fitted)return fitted;
      const replacement=extras[9];
      const ids=indices.slice();
      let n=0;
      for(let i=start[common];i<start[adult];i+=3){
        if(panel[ids[i]]!==2)continue;
        for(let k=0;k<3;k++)ids[i+k]=replacement[n++];
      }
      if(n!==replacement.length)throw Error('Shibu head topology mismatch');
      const index=new T.BufferAttribute(ids,1);
      const geometry=range(start[common],start[hilt]).setIndex(index);
      const sheathed=range(start[common],start[helmet]).setIndex(index);
      const visor=subset(start[helmet],size[helmet]).setIndex(index);
      const unarmed=range(start[common],start[scabbard]).setIndex(index);
      fitted={...textures,geometry,sheathed,unarmed,helmet:visor};
      replacement.length=0;
      return fitted;
    }
    cast.push({...textures,stories,apprentice,college:id===1&&extras[9].length?college:null,geometry:range(start[common],start[hilt]),
      sheathed:range(start[common],start[helmet]),
      unarmed:range(start[common],start[scabbard]),
      helmet:size[helmet]?subset(start[helmet],size[helmet]):null});
  }
  return cast;
}

// Cloth, hair, metal trim, crystal, complexion, iris.
const palettes=[null,
  ['#5a1a20','#141113','#796354','#99d9ed','#fffcfa','#472f22'],
  ['#174d70','#283250','#b9babe','#61eeff','#eec5ad','#214d6b'],
  ['#922515','#7a351e','#d69851','#ff963b','#fff0dc','#77461c'],
  ['#482969','#b5adbf','#d7b781','#cc98ff','#fff2f0','#674195'],
  ['#215041','#492920','#aa884a','#82f0a5','#c18a6c','#546425'],
  ['#342438','#2e1b2b','#9d7470','#ff384c','#e2c7b7','#842136']
].map(row=>row?.map(hex=>new T.Color(hex)));

// Centres and landmark heights in the original reference sheet.
const features=[null,[264,202,345,63],[772,214,348,63],[1286,214,342,63],
  [266,723,862,64],[774,724,862,67],[1293,707,856,64]].map(f=>f&&new T.Vector4(...f));
// Each atlas has its own pupil centres, lip seam and interocular distance.
// Register these before blending to avoid double lips or pupils at 15–17.
const early=[null,[263,218,347,61],[772,226,350,62],[1289,227,350,62],
  [265,735,863,63],[776,735,864,66],[1296,729,862,63]].map(f=>f&&new T.Vector4(...f));
const nose=[null,[293,302],[301,309],[301,310],[814,818],[809,819],[803,817]].map(n=>n&&new T.Vector2(...n));
// Story cast share the knight rigs and face maps but own their dyes.
const keeperId={Elias:1,Daniel:2,Elena:3,Sen:4,Ilsa:5,Bram:6,Pell:7,Nettle:8,Vara:9,Wren:10,Sable:11,Ada:12,Leo:-1,Lily:-2,Amelia:-3};
const household={
  'Corvin Rusk':['#6f2425','#302327','#be9059','#e4763a','#b67552','#80794a'],
  'Dessa Pike':['#22534b','#732f1c','#d6ad6a','#ffa65e','#cc896b','#799274'],
  Ada:['#375847','#392734','#f1cb82','#faaeb5','#d69e82','#b3b198'],
  Sable:['#761d3a','#211c2d','#ddb76a','#78f2ff','#e5b498','#6590ac'],
  Wren:['#195456','#b4d2cf','#deb882','#73ffe2','#ba805e','#5db4ae'],
  Vara:['#3e6f85','#693821','#da8743','#71d8df','#cd926b','#87582b'],
  Nettle:['#226451','#415439','#ffbf77','#d7614e','#ffd2a6','#b9612d'],
  Pell:['#563873','#bd7130','#e5af55','#5bc2ee','#ecc49e','#398355'],
  Bram:['#a45f26','#706356','#c58544','#78cca3','#dfaf91','#576773'],
  Ilsa:['#911b3a','#c3c9df','#e7b969','#38ccda','#eabda4','#246f99'],
  Elias:['#36383c','#c6bca9','#a58358','#edf8ff','#e8c8af','#8cbcb9'],
  Daniel:['#863931','#463733','#976c42','#ccaa61','#e2b89a','#463126'],
  Elena:['#186268','#683926','#e6c887','#b7fff5','#dcaf93','#966e44'],
  Amelia:['#374a75','#a45530','#d6b073','#ffe792','#f9e2c7','#68542e'],
  Patient:['#3c6973','#483126','#b19a72','#a1cfcb','#f2dabd','#514834'],
  Leo:['#95522d','#71391e','#b47e38','#fff5b2','#ffe9c7','#5a372a'],
  Lily:['#386253','#4e3023','#cca265','#affddd','#fbd8be','#554320'],
  Sen:['#20283c','#d6ccc5','#c8a56f','#9ccfff','#e6c4ab','#564d47']
};
export function knightMaterial({map,faces,tailoring,childhood},youth,id,role,stitch,wool,{moonlit={value:0},scenic={value:0},dyes=null}={}){
  const material=new T.MeshPhongMaterial({map,side:T.DoubleSide,shininess:38,specular:0x373338});
  // Seconds, running blend, eyelid closure and jaw opening.
  // Vector4 defaults w to 1. A newly streamed face should start with
  // its jaw closed, even when the first frame is someone else's line.
  const motion=new T.Vector4(0,0,0,0);
  material.userData.motion=motion;
  const fieldDye=material.userData.fieldDye=new T.Vector3(1,1,1);
  // Personal weathering. Never modify the shared skin or costume atlas.
  const weathering=material.userData.weathering=new T.Vector2();
  const gaze=material.userData.gaze=new T.Vector2();
  const stride=material.userData.stride={value:0};
  // Bedtime only: a footprint (x0, z0, x1, z1) and the height cloth rests on.
  const restRect=material.userData.restRect=new T.Vector4(),restTop=material.userData.restTop={value:-1e5};
  material.onBeforeCompile=shader=>{
    const [cloth,hair,trim,gem,skin,iris]=household[role]?.map(hex=>new T.Color(hex))||palettes[id];
    shader.uniforms.fieldDye={value:fieldDye};
    shader.uniforms.uMoonlit=moonlit;
    shader.uniforms.uScenic=scenic;
    shader.uniforms.order={value:id};
    shader.uniforms.keeper={value:keeperId[role]||0};
    shader.uniforms.features={value:features[id]};
    shader.uniforms.faces={value:faces};
    shader.uniforms.early={value:early[id]};
    shader.uniforms.nose={value:nose[id]};
    shader.uniforms.childhood={value:childhood||faces};
    shader.uniforms.earlyWeight={value:childhood?youth*youth*(3-2*youth):0};
    shader.uniforms.tailoring={value:tailoring};
    for(const [name,value] of Object.entries({cloth,hair,trim,gem,skin,iris}))shader.uniforms[name]={value};
    // Tint only this instance. The swatches and texture atlases are shared.
    if(dyes)for(const [name,color] of Object.entries(dyes)){
      if(typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color))
        shader.uniforms[name].value=shader.uniforms[name].value.clone().lerp(new T.Color(color),.48);
    }
    // Each hero owns these colours. Never dye the shared palette or a relative.
    if(stitch&&!role){
      const thread=new T.Color(stitch==='blue'?0x74bce0:0x91be8f);
      shader.uniforms.trim.value=thread.lerp(trim,.18+.35*(1-youth));
      if(wool)shader.uniforms.cloth.value=cloth.clone().lerp(new T.Color(0x54778a),.58);
    }
    shader.uniforms.motion={value:motion};
    shader.uniforms.weathering={value:weathering};
    shader.uniforms.gaze={value:gaze};
    shader.uniforms.strideAngle=stride;
    shader.uniforms.restRect={value:restRect};
    shader.uniforms.restTop=restTop;
    shader.uniforms.youth={value:youth};
    // Material IDs are discrete. Interpolation can put adjacent pixels on different shader branches.
    const common='uniform float keeper,order; uniform vec3 cloth,hair,trim,gem,skin,iris; uniform vec4 motion; uniform float youth; flat varying float panel; varying vec3 rest,axis;\n';
    shader.vertexShader=common+'uniform float strideAngle,restTop; uniform vec4 restRect; attribute float _panel; attribute vec2 _flow;\n'+shader.vertexShader.replace('#include <skinnormal_vertex>',`
      // Roll the sheathed sword edge-forward around its own long axis.
      // Both straps are weighted along their length, not by world height.
      bool riding=_panel!=3. && _flow.y>=2.;
      float carry=0.,sine=0.,bend=0.;
      vec3 pole=normalize(vec3(.285,-1.,-.236));
      if(riding){
        carry=smoothstep(.0,.22,motion.y)*(_flow.y-2.)/61.;
        sine=sin(.999*carry);
        bend=1.-cos(.999*carry);
        vec3 turn=cross(pole,objectNormal);
        objectNormal+=sine*turn+bend*cross(pole,turn);
      }
      #include <skinnormal_vertex>
      axis=vec3(0.,1.,0.);
      #ifdef USE_SKINNING
      if(_panel==3.){
        vec2 q=_flow/vec2(63.5,31.5)-1.;
        vec3 t=vec3(q,1.-abs(q.x)-abs(q.y));
        t.xy-=sign(t.xy)*max(0.,-t.z);
        axis=normalize(mat3(modelViewMatrix)*mat3(skinMatrix)*t);
      }
      #endif
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      panel=_panel; rest=position;
      if(riding){
        vec3 turn=cross(pole,position-vec3(.236,1.0403,.18794));
        transformed+=sine*turn+bend*cross(pole,turn)+carry*vec3(.045,.0207,.0522);
      }
      if((_panel==7.||_panel==15.)&&_flow.y==1.){
        // The loop stays fixed at the belt. Let the bell swing behind
        // the stride with a smaller secondary bounce clear of the tunic.
        float q=1.-smoothstep(.977,1.046,position.y);
        float a=.156*motion.y*q*sin(strideAngle-.74);
        float c=cos(a),s=sin(a);
        vec2 p=position.xy-vec2(.059,1.046);
        transformed.xy+=vec2((c-1.)*p.x-s*p.y,s*p.x+(c-1.)*p.y);
        transformed.z+=q*.011*motion.y*(1.-cos(2.*strideAngle));
        if(_panel==7.)panel=32.;
      }
      // The short forest tunic uses the same opening as the long
      // doublet. Its welt and stitches carry the same thigh joint.
      bool forestTail=false;
      #ifdef USE_SKINNING
      forestTail=(panel==21.||panel==6.||panel==7.)&&
        (skinIndex.y==45.||skinIndex.y==49.)&&youth>.99;
      #endif
      if(panel==19.||panel==20.||forestTail){
        // Open each front flap around the hips during the stride. Keep
        // hem piping on the same path as the cloth, away from sword fittings.
        float drop=max(0.,1.088-position.y);
        float skirt=smoothstep(.0,forestTail?.27:.36,drop);
        float run=motion.y*skirt;
        float front=smoothstep(-.14,.19,position.z);
        float side=sign(position.x)*mix(smoothstep(0.,.145,abs(position.x)),1.,front);
        float angle=run*(.21+front*(forestTail?.99:1.19))*side;
        float c=cos(angle),s=sin(angle);
        transformed.x=position.x*c+position.z*s;
        transformed.z=position.z*c-position.x*s;
        transformed.x+=skirt*.012*sin(motion.x*3.+position.y*7.);
        transformed.z-=drop*run*.39;
        transformed.y+=drop*run*(.18+.075*front);
      }
      if(panel==1.||panel==12.){
        float d=clamp((1.61-position.y)*.75,0.,1.);
        transformed.z+=d*d*(.044*sin(position.x*13.+motion.x*2.-d*6.)-.43*motion.y);
        transformed.y+=d*d*motion.y*.18;
        // Daniel's travelling cloak clears the bindings on his calf.
        // Keep both the border and the wool on the same lifted hem.
        if(keeper==8.)transformed.y+=.41*max(0.,1.42-position.y);
        if(keeper==7.)transformed.y+=.58*max(0.,1.47-position.y);
        if(keeper==6.)transformed.y+=.49*max(0.,1.38-position.y);
        if(keeper==2.)transformed.y+=.32*max(0.,1.32-position.y);
        if(order==4.)transformed.y-=.065*motion.y*smoothstep(.0,.12,d)*(1.-smoothstep(.12,.48,d));
      }
      #ifdef USE_SKINNING
      if(order==1. && keeper==0. && youth<.1 && panel==6.){
        float collar=smoothstep(1.44,1.57,position.y)*(1.-smoothstep(.068,.152,abs(position.x)));
        transformed.y+=.023*collar;
        transformed.xz*=1.+.037*collar;
      }
      if(order==6. && keeper==0. && skinIndex.x==5. && panel==6.){
        // The veil nods with the head while the hood lining sits on the
        // neck. Lift its upper fold as the runner leans into a stride.
        float tuck=smoothstep(1.643,1.73,position.y)*motion.y;
        transformed.y+=.037*tuck;
        transformed.z+=.013*tuck;
      }
      if(skinIndex.x==6.){
        float headWeight=skinWeight.x;
        if(order==1. && keeper==0. && youth<.1)transformed.y+=.016*headWeight;
        transformed.y-=(.022+.021*youth)*headWeight;
        if(order==1. && keeper!=7.)transformed.y+=.036*(1.-youth)*headWeight;
        if(panel==3.){
          if(order==1.){
            // Fan the fringe out and settle the high points of the part.
            float crown=smoothstep(2.125,2.196,position.y);
            transformed.y-=.019*crown*smoothstep(.05,.145,position.z);
            transformed.x+=.016*crown;
            if(keeper==0. && youth<.1){
              float wave=smoothstep(1.94,2.108,position.y);
              float loose=sin(position.x*47.+position.z*21.);
              // Off-centre part. Sweep the temple locks back past the ears.
              float part=position.x+.033;
              float fringe=smoothstep(.102,.18,position.z)*(1.-smoothstep(2.01,2.15,position.y));
              float sweep=smoothstep(-.044,.044,part)*2.-1.;
              float temple=smoothstep(.10,.17,abs(position.x));
              transformed.x+=.021*sweep*fringe;
              transformed.y+=fringe*(-.003+.015*sweep)-.018*temple;
              transformed.z-=.036*temple*smoothstep(.01,.14,position.z);
              transformed.x+=wave*(.008*loose+.024*position.x);
              transformed.y+=wave*(.008+.006*loose);
              transformed.z+=wave*position.z*.078;
              // Soften peaks along the crown without flattening the loose ends.
              vec3 dome=transformed-vec3(.006,1.993,.0);
              float radius=length(dome);
              float excess=max(0.,radius-.211);
              transformed-=dome*(.45*wave*excess/max(radius,.001));
            }
            // The forehead stays clear as the loose wave lifts on each footfall.
            // Leo’s fringe stays pinned beneath the brim of his cap.
            if(keeper>=0. && motion.y>0.){
              float freeTip=smoothstep(.144,.19,position.z)*(1.-smoothstep(1.966,2.106,position.y));
              float wave=freeTip*motion.y*(1.-.22*youth);
              float beat=2.*strideAngle+position.x*13.-freeTip;
              transformed.x+=wave*.006*sin(beat);
              transformed.y+=wave*(.009+.006*cos(beat));
              transformed.z+=wave*.005;
            }
            if(keeper<-.5){
              float tuck=smoothstep(1.968,2.065,position.y);
              transformed.xz*=1.-.27*tuck;
              transformed.y-=.014*tuck;
            }
          }
          if(keeper==2.||keeper==6.||keeper==7.){
            // Fold the rogue's loose fringe under Daniel's combed part.
            float brushed=smoothstep(.094,.147,position.z)*smoothstep(1.89,1.945,position.y)
                         *(1.-smoothstep(1.984,2.053,position.y));
            transformed.z-=.063*brushed;
            transformed.y+=.039*brushed;
            // Tuck the hooded base cut behind Daniel’s ears.
            float tuck=smoothstep(.109,.155,abs(position.x))*(1.-smoothstep(1.86,1.991,position.y));
            transformed.y+=.044*tuck;
            transformed.z-=.042*tuck;
            transformed.x*=1.-.046*tuck;
          }
          float ends=1.-smoothstep(1.39,1.973,position.y);
          if(keeper==-2.){
            // Lily wears a shorter cut with the ends curled under her bows.
            float cut=1.-smoothstep(1.36,1.998,position.y);
            float curl=cut*cut*cut*smoothstep(0.,.15,-position.z);
            transformed.y+=cut*.214+.03*curl;
            transformed.z+=cut*(.074-.18*position.z)+.05*curl;
            transformed.x*=1.-.077*cut-.105*curl;
          }
          if(keeper==4.){
            // Sen wears the loose lengths folded up under a pinned knot.
            // Mirror the bind-space fold in the editable atelier.
            float sweepBack=smoothstep(-.18,.119,position.z);
            float tuck=1.-smoothstep(1.52,1.935,position.y-.105*sweepBack);
            transformed.x*=1.-.71*tuck;
            transformed.z=mix(transformed.z,-.245,tuck);
            transformed.y+=tuck*(1.887-position.y);
          }else if(order==4. && position.z<0.){
            // As the torso pitches forward the mantle rises. Sweep the
            // long back locks behind it, leaving the face framing curls free.
            float loose=(1.-smoothstep(1.36,1.93,position.y))*smoothstep(.0,.094,-position.z);
            // Lily's curled bob has less free length below the ribbon.
            float trail=loose*motion.y*(keeper==-2.?.42:1.);
            float beat=strideAngle-1.82*loose+position.x*5.;
            transformed.z-=(.221+.012*cos(beat*2.))*trail;
            // Lift the ends clear of the rising cloak during a sprint.
            float nearShoulder=smoothstep(.06,.17,abs(position.x));
            transformed.y+=trail*(.094+.047*loose+.012*youth+.052*nearShoulder+.012*cos(beat*2.));
            transformed.x+=trail*.035*sin(beat);
          }
          if(order==4. && keeper==0. && position.z>.04){
            // Let the two forelocks sweep across the front of the robe.
            float fall=(1.-smoothstep(1.49,1.822,position.y))*smoothstep(.04,.14,position.z);
            float phase=strideAngle-1.3*fall+sign(position.x)*.38;
            transformed.x+=fall*(.005*sin(motion.x*2.4)+.019*motion.y*sin(phase));
            transformed.z+=fall*(.012+.059*motion.y);
            transformed.y+=fall*.019*motion.y*cos(phase);
          }
          if(order==2.){
            // Let the ends of the bob trail the head. The rigid fringe
            // above the hinges keeps its clearance from the glasses.
            float loose=1.-smoothstep(1.741,1.913,position.y);
            // Round the shorter childhood cut at the sides. The curled
            // cheek ends grow below the jaw over the Arlen years.
            float cheek=loose*smoothstep(-.11,.09,position.z);
            transformed.y+=.026*youth*cheek;
            transformed.x*=1.+.047*youth*cheek;
            float beat=strideAngle-1.16*loose+position.x*3.6;
            transformed.x+=loose*(.004*sin(motion.x*2.2)+.018*motion.y*sin(beat));
            transformed.y+=loose*.012*motion.y*(1.+cos(beat*2.));
            transformed.z-=loose*motion.y*(.019+.008*sin(beat));
          }
          if(order==3. && position.z<-.215){
            // The ponytail trails the head. Phase lag increases toward
            // the tips while the ferrule and swept scalp remain still.
            // Use distance down the tail for all strands in a section.
            // Sampling the curved tips by depth let the inside of the
            // curl lag far behind the outside during a fast turn.
            float drop=max(0.,1.984-position.y);
            float freeLength=drop*1.94*smoothstep(.215,.269,-position.z);
            // A shorter tail at twelve has a smaller arc and catches
            // the head sooner. Keep the hinge inside the fixed sleeve.
            transformed.y+=.103*youth*freeLength;
            float phase=strideAngle-freeLength*(1.45-.31*youth);
            float swing=sin(phase);
            transformed.x+=freeLength*(.012*sin(motion.x*2.3-freeLength)+(.061-.012*youth)*motion.y*swing);
            // Lift the lower arc over the cloak as the torso pitches
            // forward. The adult shoulder plates need more clearance.
            float lift=freeLength*motion.y;
            float tip=lift*freeLength;
            transformed.y+=lift*(.094+.016*cos(phase*2.))+tip*(.074-.019*youth);
            transformed.z-=lift*(.133+.017*sin(phase*2.))+tip*(.061-.023*youth);
          }
          if(keeper!=4. && (order!=5. || position.z<.04))
            transformed.z-=ends*(.051*motion.y+.009*sin(motion.x*3.5+position.x*7.));
        }
        if(order==5. && (panel==3. || panel==7.) && position.z>.04){
          // Both ends of a cuff must follow its braid, including when
          // the shoulders pitch forward into a sprint.
          float drop=1.-smoothstep(1.49,1.94,position.y);
          float side=sign(position.x);
          float sway=sin(strideAngle-drop*1.21+side*.31);
          transformed.x+=drop*(.012*sin(motion.x*2.1+side)+.029*motion.y*sway);
          // The ranger mantle reaches farther forward than the forest
          // scarf. Ease the weighted tips over the rim at walking speed.
          float mantle=1.-smoothstep(.53,.97,youth);
          float clearance=mix(-.019,.066,mantle)*(1.-.91*motion.y);
          transformed.z+=drop*(.012+clearance+.029*motion.y*(1.+side*sway));
          transformed.y+=.016*drop*motion.y*sway*sway;
        }
        // Follow the younger scholar's lowered eye line and shorter nose.
        // Only the wire frames use head-bound silver on this outfit.
        if(order==2. && panel==7. && position.y>1.85){
          transformed.y+=.004-.002*youth;
          // Keep the upper rim clear of the child brow. The nose pads
          // follow the smaller displacement at the sides of the bridge.
          transformed.z-=.0025*youth*smoothstep(.04,.18,position.z);
        }
        transformed.x*=1.-(.05+.019*youth)*headWeight;
      }
      #endif
      if(order==1. && keeper==0. && youth<.1 && position.y>1.43){
        float high=smoothstep(1.57,1.72,position.y);
        if(panel==10. && abs(position.x)<.14)transformed.y+=.011*high;
        if(panel==8.)transformed.y+=.011*high;
        if(panel==6.){
          transformed.y+=high*(.013+.048*position.x+.009*sin(position.x*25.+position.z*19.));
          transformed.z-=.009*high*smoothstep(.07,.18,position.z);
        }
      }
      if(panel==25.){
        // Only the beard follows the jaw. The nape rides on the neck.
        float chin=smoothstep(.092,.144,position.z)*(1.-smoothstep(1.79,1.835,position.y));
        float ends=1.-smoothstep(1.49,1.754,position.y);
        transformed.y-=motion.w*.012*chin;
        transformed.z-=motion.w*.003*chin;
        float ripple=sin(2.4*motion.x+position.x*14.+position.y*7.);
        transformed.x+=ends*motion.y*.014*ripple;
        transformed.z+=ends*motion.y*(.018+.012*ripple)*sign(position.z);
      }
      if(panel==2. && _flow.x==9.){
        // The Blender sculpt is already posed at rest. Only animate speech.
        float hinge=(1.-smoothstep(1.765,1.84,position.y))*smoothstep(.024,.128,position.z);
        transformed.y-=motion.w*.012*hinge;
        transformed.z-=motion.w*.003*hinge;
      }else if(panel==2.){
        bool shibu=order==1. && keeper==0. && youth<.1;
        // Include the underside of the chin in the adult jaw deformation.
        float face=shibu?smoothstep(1.706,1.741,position.y):smoothstep(1.736,1.774,position.y);
        float jaw=(1.-smoothstep(1.75,1.94,position.y))*face;
        float front=smoothstep(.055,.128,position.z);
        vec2 offset=(vec2(abs(position.x),position.y)-vec2(.079,1.86))/vec2(.066,.047);
        float cheek=exp(-dot(offset,offset))*front;
        // Keep the cheek beneath Fumiriya's mask. The other children
        // have a fuller cheek and a higher eye line than the masked rig.
        float masked=order==6.?1.:0.;
        float orbit=1.-smoothstep(.0,.072,abs(position.y-1.935));
        transformed.z+=youth*((.016-.004*masked)*cheek-.006*jaw*front);
        transformed.x*=1.+youth*((.079-.039*masked)*cheek+.005*jaw);
        transformed.y+=youth*((.004+.007*masked)*jaw-(.004+.002*masked)*face
                           -(.002+.006*masked)*front*orbit);
        if(order>1. && order<6.){
          transformed.z-=.007*smoothstep(.148,.195,position.z);
          transformed.x*=1.-.033*jaw;
        }
        transformed.z-=youth*max(position.z-.15,0.)*.38;
        if(order==1.){
          float adult=(1.-youth)*face;
          float ridge=1.-smoothstep(.007,.043,abs(position.x));
          float noseBand=1.-smoothstep(0.,.072,abs(position.y-1.891));
          transformed.z+=adult*front*(.009*ridge*noseBand+.006*cheek);
          transformed.x*=1.-adult*.019*cheek;
          // The lower jaw slides over the throat. Do not drag the
          // first neck ring down through the one beneath it.
          float chin=adult*(1.-smoothstep(1.76,1.937,position.y));
          transformed.y-=.016*chin*(keeper==0.?smoothstep(.056,.115,position.z):1.);
          transformed.z+=.014*adult*jaw*front;
          transformed.x*=1.+.069*adult*jaw;
          // Shibu grows into the high cheekbones and finer bridge of
          // the college portrait. Elias and Leo share only the base mesh.
          if(keeper==0.){
            float outer=smoothstep(.026,.102,abs(position.x));
            float plane=1.-smoothstep(0.,.069,abs(position.y-1.812));
            float bridge=ridge*noseBand*front;
            float brow=(1.-smoothstep(.0,.026,abs(position.y-1.956)))*front;
            transformed.x*=1.-adult*(.043*outer*plane+.16*bridge);
            transformed.z+=adult*(.002*bridge-.005*front*outer*plane+.004*brow);
            transformed.y-=adult*(.006*jaw*front*(1.-outer)+.001*bridge);
          }
          if(shibu){
            float mandible=1.-smoothstep(1.76,1.876,position.y);
            float neck=1.-smoothstep(1.716,1.786,position.y);
            float tip=smoothstep(.161,.194,position.z)*noseBand;
            transformed.x*=1.+.15*neck+.045*mandible*face-.04*orbit;
            transformed.z+=.011*neck-.007*tip-.008*cheek;
            transformed.y+=.002*tip+.004*mandible*front+.008*orbit*front;
          }
          if(keeper==1.){
            // Keep the lower face fixed to the fitted beard. Define the
            // bridge, brows and hollow temples above its attachment.
            float upper=smoothstep(1.89,1.925,position.y);
            float temple=smoothstep(.094,.14,abs(position.x));
            float brow=1.-smoothstep(.0,.032,abs(position.y-1.965));
            transformed.x*=1.-upper*temple*brow*.036;
            transformed.z+=.005*brow*front+.004*ridge*noseBand*upper;
          }
          if(keeper>.5){
            transformed.z+=front*(.009*ridge*noseBand-.009*cheek);
            transformed.x*=1.+.046*ridge*noseBand;
          }
        }
        if(keeper==0. && order!=6.){
          // Round the lower cheek before the chin grows forward. Taper
          // to zero at the throat seam and below the spectacle pads.
          float junior=youth*(1.5-.5*youth);
          float lower=face*(1.-smoothstep(1.796,1.876,position.y))*smoothstep(.026,.1,position.z);
          float sideJaw=smoothstep(.029,.107,abs(position.x));
          float taper=order==3.?.045:order==4.?.073:order==5.?.022:.055;
          float mature=order==1.?0.:1.-junior;
          transformed.x*=1.+lower*sideJaw*(.046*junior-taper*mature);
          transformed.y+=lower*((order==1.?.005:.009)*junior-.005*mature);
          transformed.z+=lower*(.003*junior*sideJaw+mature*(.006-.011*sideJaw));
        }
        if(keeper==-3.){
          // Amelia's jaw rounds forward below the fixed spectacle bridge.
          float lower=face*(1.-smoothstep(1.795,1.882,position.y))*smoothstep(.026,.1,position.z);
          transformed.x*=1.+.076*lower;
          transformed.z+=.005*lower;
          transformed.y+=.009*lower;
        }
        if(keeper>=2.){
          transformed.x*=1.+(keeper==2.?.091:.062)*jaw;
          transformed.z+=.007*cheek;
          transformed.y-=.009*jaw;
        }
        if(keeper==6.){
          // Broad chin, high nasal bridge and a heavier brow for Old Bram.
          float ridge=1.-smoothstep(.009,.042,abs(position.x));
          float nose=1.-smoothstep(.0,.066,abs(position.y-1.89));
          float arch=1.-smoothstep(.0,.025,abs(position.y-1.963));
          transformed.x*=1.+.11*jaw+.071*cheek+.16*ridge*nose*front;
          transformed.z+=front*(.017*ridge*nose+.009*arch+.011*jaw);
          transformed.y-=.011*jaw*front;
        }
        if(keeper==7.){
          // A tapered jaw with fuller cheeks beneath the reading frames.
          transformed.x*=1.-.127*jaw+.043*cheek;
          transformed.y+=.013*jaw;
          transformed.z+=.009*front*cheek;
        }
        if(keeper==8.){
          transformed.x*=1.+.064*cheek-.097*jaw;
          transformed.z+=.009*cheek;
          transformed.y+=.017*jaw;
        }
        if(keeper==9.){
          transformed.x*=1.+.084*jaw;
          transformed.z+=.006*cheek;
        }
        // Keep the hinge under the ears and carry the chin with the jaw.
        float hinge=(1.-smoothstep(1.765,1.84,position.y))*smoothstep(.024,.128,position.z);
        transformed.y-=motion.w*.012*hinge;
        transformed.z-=motion.w*.003*hinge;
      }
      if(order>1. && order<6. && panel==18. && position.y>1.1){
        // Keep childhood clothing straighter through the waist.
        transformed.x*=1.+youth*.116*max(0.,1.-abs(position.y-1.225)*6.5);
        transformed.z*=1.-youth*.082*max(0.,1.-abs(position.y-1.42)*6.);
      }
    `);
    shader.fragmentShader=common+'uniform vec2 weathering;\n'+`
      uniform vec3 fieldDye;
      uniform float uMoonlit, uScenic;
      float eyeGlint=0.;
      // Uneven locks in bind space, so the variation rides with the hair.
      float hairClump(vec3 p){
        float around=atan(p.x,p.z+.01);
        // Fade each band by its own size on screen so moving hair cannot
        // shimmer. Measured from position: atan jumps behind the head.
        float turn=length(fwidth(p))/max(length(p.xz),.06);
        float locks=sin(around*23.+1.3*sin(p.y*11.))*(1.-smoothstep(.35,1.1,turn*23.));
        float fine=sin(around*61.+p.y*17.+2.*sin(around*7.))*(1.-smoothstep(.35,1.1,turn*61.));
        return locks*(.65+.35*sin(around*9.-p.y*4.))+.3*fine;
      }
      uniform sampler2D faces, tailoring, childhood;
      uniform vec4 features, early;
      uniform vec2 nose, gaze;
      uniform float earlyWeight;
      // Repeating stem, paired pointed leaves and a small gold bud.
      // The border follows the cut of each panel, including the rolled cuff.
      float keeperBorder(vec2 coord,float aa){
        float x=fract(coord.x)-.5;
        float y=coord.y-.51;
        float stem=abs(y-.073*sin(6.283*coord.x))-.025;
        vec2 p=vec2(abs(x)-.21,y*sign(x)-.14);
        vec2 q=vec2(.78*p.x+.626*p.y,.78*p.y-.626*p.x);
        float leaf=abs(q.y)+.44*abs(q.x)-.081;
        float vein=.013-abs(q.y);
        leaf=max(leaf,vein);
        float bud=length(vec2(abs(x)-.39,abs(y)-.252))-.057;
        float edge=abs(abs(y)-.389)-.026;
        float petal=length(vec2(abs(x)*1.3,abs(y)-.155))-.070;
        float d=min(min(stem,leaf),min(petal,min(bud,edge)));
        return (1.-smoothstep(-aa,aa,d))*(1.-smoothstep(.09,.32,aa));
      }
      vec3 complexion(vec2 pixel) {
        vec2 scale=vec2(1536.,1024.);
        if(earlyWeight<=0.)return texture2D(faces,pixel/scale).rgb;
        float x=early.x+(pixel.x-features.x)*early.w/features.w;
        float y=pixel.y;
        if(y<=features.y)y+=early.y-features.y;
        else if(y<nose.x)y=mix(early.y,nose.y,(y-features.y)/(nose.x-features.y));
        else if(y<features.z)y=mix(nose.y,early.z,(y-nose.x)/(features.z-nose.x));
        else y+=early.z-features.z;
        vec3 child=texture2D(childhood,vec2(x,y)/scale).rgb;
        if(earlyWeight>=1.)return child;
        return mix(texture2D(faces,pixel/scale).rgb,child,earlyWeight);
      }
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 st=vMapUv;
      vec2 px=st*vec2(1536.,1024.);
      vec3 albedo;
      if(panel==2.){
        vec2 eye=vec2(abs(px.x-features.x)-features.w,px.y-features.y);
        float lid=(1.-smoothstep(10.,26.,abs(eye.y)))*(1.-smoothstep(22.,38.,abs(eye.x)));
        // Broader open eyes on the youngest faces. Keep the painted
        // lashes and eyebrows attached to the eyelid while it blinks.
        eye.y*=1.-lid*(.05+.023*youth)+(order==1. ? .134*(1.-youth)*lid:0.);
        if(keeper==0.){
          // More clearance at the upper lid on the youngest faces,
          // particularly under the shadow of the hood.
          float opening=order==6.?.12+.15*youth:order==1.?.19*youth:.055+.045*youth;
          eye.y*=1.-opening*lid;
        }
        // Shift the iris in atlas space. Keep the lashes, corners and
        // blink seam fixed and move both pupils in the SAME direction.
        float sideSign=sign(px.x-features.x);
        float pupil=(1.-smoothstep(12.,24.,abs(eye.x)))*(1.-smoothstep(5.,11.,abs(eye.y)));
        vec2 pigment=vec2(px.x,features.y+eye.y)-pupil*gaze*(1.-motion.z);
        vec2 sight=eye-vec2(sideSign*gaze.x,gaze.y)*(1.-motion.z);
        if(keeper==6.||keeper==2.||keeper==3.||keeper==0.||keeper==1.){
          // Lift the inner brow without shifting the painted lid or iris.
          float arch=smoothstep(11.,23.,-eye.y)*(1.-smoothstep(28.,52.,-eye.y));
          pigment.y+=(keeper==0.?5.*youth:keeper==1.?10.:keeper==2.?12.:keeper==6.?11.:8.)*arch*(1.-smoothstep(-21.,14.,eye.x));
        }
        vec2 mouth=px-vec2(features.x,features.z);
        if(keeper==3.||(keeper==0. && order!=6.)){
          // Raise the outer corners as the healer returns to rest.
          float corner=smoothstep(9.,39.,abs(mouth.x))*(1.-smoothstep(41.,58.,abs(mouth.x)));
          float lift=(keeper==3.?4.5:4.*youth)*corner*(1.-smoothstep(5.,25.,abs(mouth.y)))*(1.-motion.w);
          if(order==1. && keeper==0. && youth<.1){
            lift+=3.1*corner*(1.-smoothstep(5.,26.,abs(mouth.y)))*(1.-motion.w);
            float arch=smoothstep(9.,22.,-eye.y)*(1.-smoothstep(32.,54.,-eye.y));
            pigment.y-=arch*4.*(1.-smoothstep(-19.,26.,eye.x));
          }
          pigment.y+=lift;
          mouth.y+=lift;
        }
        float gap=motion.w*(1.-smoothstep(5.,36.,abs(mouth.x)));
        if(gap>0.){
          // Pull the painted vermilion away from the seam, keeping the corners fixed.
          pigment.y-=gap*mix(-2.,5.,smoothstep(-1.,3.,mouth.y))*(1.-smoothstep(6.,22.,abs(mouth.y)));
        }
        albedo=complexion(pigment);
        if(keeper==1.||keeper==2.||keeper==6.){
          // Pale hair catches the light along the keeper’s brow. Keep the
          // skin and the painted lashes beneath it visible.
          float arch=1.-smoothstep(.44,1.,length(vec2(eye.x/52.,(pigment.y-features.y+31.)/21.)));
          float hairs=1.-smoothstep(.018,.125,dot(albedo,vec3(.27,.61,.12)));
          albedo+=arch*hairs*(keeper==1.?vec3(.104,.082,.069):vec3(.048,.026,.016));
        }
        float exposed=1.;
        if(motion.z>0. && lid>0.){
          // The upper lid sweeps over the iris. The lower comes up to meet it.
          float arc=1.-smoothstep(0.,32.,abs(eye.x));
          float seam=4.*arc-.06*eye.x;
          float upper=mix(-12.-3.*arc,seam,motion.z);
          float lower=mix(12.,seam,motion.z);
          float reveal=smoothstep(upper-1.,upper+1.,eye.y)*(1.-smoothstep(lower-1.,lower+1.,eye.y));
          exposed=reveal*(1.-smoothstep(.9,1.,motion.z));
          float cover=(1.-exposed)*lid*smoothstep(0.,.32,motion.z);
          vec3 skinFold=complexion(vec2(px.x,features.y+21.+.35*eye.y));
          float edge=abs(eye.y-upper);
          skinFold*=vec3(1.,.92,.89)*(.83+.22*smoothstep(0.,8.,edge));
          albedo=mix(albedo,skinFold,cover);
          float lash=1.-smoothstep(.7,2.8,edge);
          float fold=1.-smoothstep(0.,3.,abs(eye.y-upper+7.));
          albedo*=1.-(.91*lash+.24*fold)*lid*smoothstep(0.,.45,motion.z);
        }
        // A soft lid shadow, a darker limbal ring, reflected light
        // below the pupil and a small catchlight on the cornea.
        float aperture=1.-smoothstep(.68,1.,length(eye/vec2(30.,11.)));
        float visible=aperture*exposed*smoothstep(.09,.13,rest.z);
        float r=length(sight)/12.5;
        float ring=smoothstep(.72,.91,r)*(1.-smoothstep(.93,1.1,r));
        float light=smoothstep(-5.,7.,eye.y);
        float glow=smoothstep(.26,.57,r)*(1.-smoothstep(.7,.96,r))*light;
        // Both eyes reflect one light, even though the atlas coordinates
        // used for the radial masks are mirrored.
        vec2 shine=sight+vec2(sideSign*3.3,3.);
        float glint=1.-smoothstep(.72,2.9,length(shine));
        albedo*=1.+visible*(.06+.28*light-.36*ring-.24*(1.-light));
        albedo+=visible*(iris*glow*.74+vec3(.68,.81,.91)*glint);
        // Richer iris pigment, a lid shadow across the top of the eye and a
        // second, smaller reflection opposite the catchlight.
        float pigmented=visible*(1.-smoothstep(.8,1.05,r));
        float grey=dot(albedo,vec3(.27,.61,.12));
        albedo=mix(albedo,max(vec3(grey)+(albedo-grey)*1.3,0.),pigmented);
        albedo*=1.-.17*visible*(1.-smoothstep(-9.,-2.,eye.y));
        float spark=1.-smoothstep(.4,2.1,length(sight-vec2(sideSign*3.,3.5)));
        albedo+=visible*spark*vec3(.15,.2,.26);
        eyeGlint=visible*(glint+.4*spark);
        if(keeper==0.){
          float socket=(1.-smoothstep(.6,1.5,length(eye/vec2(34.,18.))))*smoothstep(.09,.13,rest.z);
          float bounce=order==6. ? .19 : order==5. ? .12 : (order==1. && youth<.1 ? .23 : .07);
          albedo*=1.+socket*(bounce+.14*youth)*(1.-motion.z);
          albedo+=visible*vec3(.034,.031,.029)*smoothstep(12.,19.,abs(sight.x));
        }
        if(gap>0.){
          float top=-2.*gap;
          float inside=smoothstep(top-1.,top+.6,mouth.y)*(1.-smoothstep(5.*gap-.6,5.*gap+1.,mouth.y));
          float teeth=(1.-smoothstep(top+.5,top+2.4,mouth.y))*smoothstep(.35,.9,gap);
          vec3 cavity=mix(vec3(.032,.006,.009),vec3(.47,.37,.29),teeth);
          albedo=mix(albedo,cavity,inside*smoothstep(0.,.34,gap));
        }
      }else if(panel==5.){
        // Oath hilt finishes. The dark marks count the same twelve
        // birthdays as the drawn guard, without another material pass.
        albedo=st.x<.2?vec3(.086,.021,.018):st.x<.4?vec3(.156,.063,.035):
               st.x<.6?vec3(.349,.192,.081):st.x<.8?vec3(.024,.013,.021):vec3(.27,.74,.79);
      }else if(panel==3.)albedo=hair;
      else if(panel==20.)albedo=trim;
      else if(panel==18.||panel==19.){
        albedo=texture2D(tailoring,st).rgb;
        // Lift embroidery from its weave by comparing with a coarser mip.
        vec3 luma=vec3(.28,.58,.14);
        float around=dot(texture2D(tailoring,st,2.).rgb,luma);
        albedo*=clamp(1.+.3*(dot(albedo,luma)-around)/(around+.03),.8,1.28);
      }
      else albedo=texture2D(map,st).rgb;
      // Object-space grain fades out at distance to avoid sparkling in motion.
      vec3 cell=fract(floor(rest*612.)*vec3(.1031,.11369,.13787));
      cell+=dot(cell,cell.yzx+19.19);
      float grain=fract((cell.x+cell.y)*cell.z)-.5;
      float detail=1.-smoothstep(.001,.005,length(fwidth(rest)));
      albedo*=1.+grain*detail*.18;
      if(panel==2.){
        float neck=1.-smoothstep(1.758,1.8,rest.y);
        float jawShade=1.-.12*neck;
        float side=max(1.-smoothstep(.038,.113,rest.z),
                       smoothstep(.098,.139,abs(rest.x))*(1.-smoothstep(1.895,1.94,rest.y)));
        vec2 cheekUV=features.xy+vec2(77.+rest.x*102.,53.+(rest.y-1.8)*102.);
        vec3 cheek=complexion(cheekUV);
        albedo=mix(albedo,cheek*(.84+.085*youth),side);
        // Both sides of the throat share the cheek pigment. Keep light
        // on the two muscle ridges between the jaw and scarf shadows.
        float throat=neck*(1.-smoothstep(.079,.121,rest.z));
        float height=smoothstep(1.66,1.76,rest.y);
        float ridge=abs(rest.x)-(.018+.045*height);
        float tendon=1.-smoothstep(.002,.019,abs(ridge));
        float hollow=1.-smoothstep(.0,.017,abs(ridge+.018));
        float lightBand=smoothstep(1.677,1.718,rest.y)*(1.-smoothstep(1.723,1.764,rest.y));
        float shadeNeck=.53+.19*lightBand+.22*smoothstep(1.728,1.803,rest.y);
        shadeNeck+=(.092*tendon-.066*hollow)*smoothstep(.01,.052,rest.z)+.072*grain*detail;
        albedo=mix(albedo,cheek*shadeNeck,throat);
        // Lift the midtones around the orbit without washing out the iris.
        float underEye=1.-smoothstep(.0,.036,abs(rest.y-1.907));
        float soft=underEye*smoothstep(.08,.145,rest.z);
        albedo*=(1.16+.145*youth+.17*soft)*jawShade;
        // Warm the cheek and soften the hard falloff across the temples.
        // Scale by local pigment so the effect follows each complexion.
        vec2 blush=(vec2(abs(rest.x),rest.y)-vec2(.083,1.874))/vec2(.058,.041);
        float flush=max(0.,1.-dot(blush,blush))*smoothstep(.061,.116,rest.z);
        albedo*=vec3(1.)+vec3(.103,-.017,-.024)*flush;
        // The cheek catches warm light; leave a cooler hollow under it.
        float hollowCheek=max(0.,1.-dot(blush+vec2(-.35,.84),blush+vec2(-.35,.84)));
        albedo*=1.-hollowCheek*vec3(.085,.075,.045)*smoothstep(.056,.105,rest.z)*(1.-.62*youth);
        albedo*=1.+.2*side*(1.-neck);
        if(order==1.){
          // Short beard shadow around the mandible, kept off the lips.
          float beard=(1.-smoothstep(1.784,1.87,rest.y-.047*smoothstep(.054,.139,abs(rest.x))));
          beard*=smoothstep(1.725,1.764,rest.y)*smoothstep(.014,.086,rest.z);
          float lips=1.-smoothstep(.74,1.22,length((px-vec2(features.x,features.z))/vec2(44.,17.)));
          float stubble=keeper==0.?smoothstep(.44,1.,1.-youth):1.-youth;
          albedo*=1.-stubble*beard*(1.-lips)*(.28+(keeper==0. && youth<.1 ? .14 : .29)*grain*detail);
          if(keeper==0. && youth<.1){
            albedo*=1.-beard*(1.-lips)*(.09+.12*detail*grain);
            albedo=mix(albedo,vec3(dot(albedo,vec3(.27,.61,.12))),.16);
          }
          float brow=1.-smoothstep(.0,.034,abs(rest.y-1.952));
          albedo*=1.-brow*(1.-youth)*smoothstep(.067,.127,rest.z)*.17;
          albedo*=mix(vec3(.937,.951,.984),vec3(1.),youth);
          if(keeper==0.){
            // Let the cheek hollow follow the jaw up to the ear. Stop
            // short of the lip corners and of the lower eyelid.
            float hollow=1.-smoothstep(.003,.036,abs(rest.y-1.792-.58*abs(rest.x)));
            float sidePlane=smoothstep(.049,.093,abs(rest.x))*smoothstep(.018,.074,rest.z);
            albedo*=1.-.088*(1.-youth)*hollow*sidePlane;
            if(youth<.1){
              float hairline=smoothstep(1.962,2.058,rest.y-.021*sin(rest.x*36.));
              float temple=smoothstep(.094,.16,abs(rest.x))*smoothstep(1.884,1.964,rest.y);
              albedo*=1.-.59*max(hairline,temple);
              albedo*=1.-.33*neck;
            }
          }
        }
        if(keeper==-3.||keeper==8.||(keeper==0. && order==3.)){
          // Sparse freckles across the high cheek. Fade with the skin grain.
          float freckles=smoothstep(.27,.43,grain)*flush*detail;
          albedo*=vec3(1.)-vec3(.28,.45,.54)*freckles;
          if(keeper==-3.)albedo*=1.+.16*soft;
          if(keeper==8.)albedo*=1.+.21*soft+.17*flush;
        }
        if(keeper>.5){
          if(keeper==1.){
            float forehead=smoothstep(1.971,1.99,rest.y)*(1.-smoothstep(2.03,2.056,rest.y));
            float lines=sin(338.*rest.y+abs(rest.x)*28.+grain*1.4);
            float worn=smoothstep(.57,1.,lines)*forehead;
            float scar=abs(rest.x+.079+(rest.y-1.914)*.32);
            float nick=(1.-smoothstep(.001,.004,scar))*smoothstep(1.887,1.912,rest.y)
                      *(1.-smoothstep(1.968,1.996,rest.y));
            float frontSkin=smoothstep(.062,.13,rest.z)*detail;
            albedo*=1.-worn*.23*frontSkin;
            albedo=mix(albedo,skin*vec3(.92,.58,.47),nick*frontSkin*.65);
            float border=1.804+.083*pow(min(1.,abs(rest.x)*7.6),1.65);
            float down=1.-smoothstep(-.019,.023,rest.y-border-.009*grain*detail);
            down*=smoothstep(.024,.081,rest.z)*smoothstep(.04,.075,abs(rest.x));
            albedo=mix(albedo,hair*(.18+.17*grain*detail),down*.8);
          }
          if(keeper==2.){
            float stubble=(1.-smoothstep(1.782,1.87,rest.y-.034*side))*smoothstep(1.736,1.786,rest.y);
            float lipClear=smoothstep(.64,1.24,length((px-vec2(features.x,features.z))/vec2(48.,15.)));
            float pepper=smoothstep(.05,.47,grain)*detail;
            albedo=mix(albedo,hair*(.36+.72*pepper),stubble*lipClear*(.52+.34*detail*grain));
          }
          if(keeper==6.){
            // Grey at the jaw and temples. Leave the moving lip seam bare.
            float beardLine=1.846+.057*smoothstep(.055,.145,abs(rest.x));
            float beard=1.-smoothstep(-.015,.009,rest.y-beardLine+grain*.009);
            float clearLip=smoothstep(.8,1.31,length((px-vec2(features.x,features.z))/vec2(39.,12.)));
            float whiskers=sin(rest.x*1832.+sin(134.*rest.y)*2.2+grain*5.);
            float strand=detail*detail;
            float grey=.24+.44*smoothstep(.063,.131,abs(rest.x));
            vec3 whisker=mix(hair*.45,vec3(.42,.36,.29),grey);
            albedo=mix(albedo,whisker*(.71+detail*(.47*grain+.114*strand*whiskers)),
                       beard*clearLip*smoothstep(.018,.086,rest.z)*.84);
            float fold=abs(abs(rest.x)-.036-(1.884-rest.y)*.42);
            float crease=(1.-smoothstep(.001,.005,fold))*smoothstep(1.804,1.826,rest.y)
                         *(1.-smoothstep(1.858,1.883,rest.y));
            albedo*=1.-crease*.28*detail;
          }
          vec2 orbital=vec2(abs(rest.x)-.061,rest.y-1.931);
          float bag=length(orbital/vec2(.051,.024));
          float crease=(1.-smoothstep(.0,.13,abs(bag-1.23)))*step(orbital.y,0.);
          float socket=1.-smoothstep(.55,1.9,bag);
          if(keeper==6.){
            float temple=smoothstep(.093,.132,abs(rest.x));
            float fan=abs(sin(atan(orbital.y,orbital.x)*9.));
            albedo*=1.-.19*temple*socket*detail*(1.-smoothstep(.08,.44,fan));
            albedo*=1.+.26*soft+.14*socket;
          }
          float ageShadow=keeper==6.?.77:keeper==1.?.69:.44;
          albedo*=1.-ageShadow*(.20*socket+.22*crease)*smoothstep(.081,.13,rest.z);
          if(keeper==3.)albedo*=1.+.22*soft+.13*flush+.14*socket;
          if(keeper==2.)albedo*=1.+.27*soft+.19*socket*smoothstep(.08,.13,rest.z);
          albedo=mix(albedo,vec3(dot(albedo,vec3(.27,.61,.12))),keeper==1.?.19:.086);
        }
      }else if(panel==31.){
        vec2 border=vec2(st.x*6.,st.y*10.);
        float aa=max(.007,length(fwidth(border))*.52);
        float gilt=keeperBorder(border,aa);
        float wool=.98+.11*sin(rest.y*78.+rest.x*37.)+.10*cos(rest.z*82.);
        wool+=.16*sin(39.*rest.x+27.*rest.z+6.*rest.y);
        // The underside of each bell cuff falls into shadow.
        if(abs(rest.x)>.45)wool*=.62+.38*smoothstep(.057,.105,length(rest.yz-vec2(1.59,-.064)));
        albedo=mix(cloth*wool,vec3(.348,.181,.074),gilt*.81);
        albedo*=1.+.38*grain*detail;
      }else if(panel==32.){
        // The same weathered brass keeps its colour across all orders.
        float rim=1.-smoothstep(.001,.004,abs(rest.y-.908));
        albedo=vec3(.32,.161,.051)*(1.+.27*grain*detail+.54*rim);
      }else if(panel==30.){
        float ribs=cos(atan(rest.z+.018,rest.x)*76.);
        albedo=cloth*(.68+.19*grain*detail+.145*ribs*detail);
      }else if(panel==29.){
        albedo=vec3(.39,.027,.038)*(1.+.14*grain*detail);
      }else if(panel==28.){
        float temple=smoothstep(.099,.17,abs(rest.x))*(1.-smoothstep(1.92,2.083,rest.y));
        float fibre=sin((st.x*853.-470.)*2.7+sin(st.y*490.))*detail;
        float silver=temple*(.26+.15*fibre+.12*grain*detail);
        albedo=mix(hair,vec3(.23,.21,.193),silver)*(.76+.13*fibre+.21*grain*detail);
      }else if(panel==26.){
        albedo=vec3(.68,.591,.449)*(1.+.18*grain*detail);
        if(keeper==2.){
          // The waxed thread crosses over itself between the brass flanges.
          float winding=rest.y*1580.+sin(110.*rest.x)*1.7;
          albedo*=.83+.21*cos(winding)*detail;
        }
      }else if(panel==27.){
        albedo=vec3(.144,.053,.024)*(1.+.28*grain*detail);
        if(keeper==2. && rest.y<1.378 && rest.z>.205){
          vec2 delta=abs(rest.xy-vec2(.055,1.3444))/.88;
          float edge=max(delta.x-.077,delta.y-.024);
          float dash=sin(628.*(delta.x+delta.y));
          float seam=1.-smoothstep(.001,.0027,abs(edge));
          float flap=smoothstep(.214,.222,rest.z);
          albedo*=.53+.63*flap;
          albedo+=vec3(.29,.17,.074)*seam*flap*detail*smoothstep(-.44,.22,dash);
        }
      }else if(panel==25.){
        float fall=smoothstep(1.65,1.85,rest.y);
        // Roots sit in shadow. Streaks follow each lock's transported frame.
        float along=clamp((st.y*1280.-188.)/12.,0.,1.);
        float across=st.x*853.-470.;
        float fibre=sin(across*2.6+1.8*sin(along*4.))*detail;
        float lock=.14+.32*smoothstep(.06,.55,along)+.12*(1.-fall);
        // Light along the wave separates the pale outer strands from
        // the deeper layers behind the ears and under the chin.
        float tuft=sin(rest.x*126.+3.*sin(rest.y*26.)+rest.z*84.);
        float nape=1.-smoothstep(.05,.14,rest.z);
        if(keeper==1.){
          float silver=smoothstep(.14,.95,tuft+.24*fibre);
          // Slate beneath silver tips. Carve out the split between
          // the two sides of the beard, without darkening the lip.
          float chin=smoothstep(.121,.219,rest.z)*(1.-smoothstep(1.68,1.77,rest.y));
          float part=1.-smoothstep(.0,.033,abs(rest.x+.006*tuft));
          lock*=1.-.35*chin*part;
          lock+=.1*silver+.05*(1.-fall);
        }
        lock*=mix(.85,.92,nape)+.16*tuft*detail+.18*nape*(1.-along);
        albedo=hair*lock*(1.+.35*grain*detail+.23*fibre+.14*sin(across*.7));
        albedo*=1.+.19*hairClump(rest)*detail;
        if(keeper==1.)albedo*=vec3(.91,.945,1.)*(.79+.18*along+.09*tuft*detail);
      }else if(panel==24.){
        vec2 p=vec2(rest.z+(rest.y-1.59)*.65,abs(rest.x))*vec2(70.,87.);
        p.x+=mod(floor(p.y),2.)*.5;
        vec2 c=fract(p)-.5;
        float steel=1.-smoothstep(.048,.156,abs(length(c)-.392));
        float reflectance=.087+.12*c.y+.056*c.x;
        albedo=vec3(.019,.016,.015)+mix(vec3(.025),steel*vec3(1.,.91,.87)*reflectance,1.-smoothstep(.38,.83,length(fwidth(p))));
      }else if(panel==23.){
        // Keep the four pauldron leaves in the same tonal range as
        // the cuirass. Use a darker lip beneath each pale rolled edge.
        float band=mod(st.y*1280.-191.,25.);
        float edge=1.-smoothstep(0.,2.,abs(band-12.));
        float dark=1.-smoothstep(0.,3.,abs(band-14.));
        float steel=dot(albedo,vec3(.29,.60,.11));
        albedo=mix(vec3(steel),albedo,.55)*.51;
        albedo*=1.+detail*(grain*.42+.24*edge-.31*dark);
      }else if(panel==22.){
        albedo=vec3(.123,.094,.069)*(1.+grain*detail*.39);
      }else if(panel==21.){
        float fibre=sin(rest.x*1210.)*sin(rest.y*1180.);
        vec3 linen=mix(vec3(.136,.093,.061),cloth,.55);
        vec2 bias=vec2(rest.x+rest.z*.58,rest.y)*vec2(14.,10.);
        vec2 seam=abs(fract(vec2(bias.x+bias.y,bias.x-bias.y))-.5);
        float quilt=smoothstep(.0,.075,min(seam.x,seam.y));
        linen*=1.-.2*(1.-quilt)*detail;
        albedo=linen*(.55+albedo.r*7.+detail*(.16*fibre+.27*grain));
      }else if(panel>=18.){
        albedo*=1.27;
      }else if(panel==1.||panel==6.){

        vec3 dye=cloth;
        if(panel==6. && rest.y>1.44){
          if(keeper==6.)dye=vec3(.071,.234,.142);
          if(keeper==7.)dye=vec3(.021,.133,.207);
          if(keeper==9.)dye=vec3(.31,.068,.024);
          if(keeper==8.)dye=vec3(.49,.072,.111);
        }
        albedo=dye*(.52+dot(albedo,vec3(4.,11.,5.)));
        float thread=sin(rest.x*1610.)*sin(rest.y*1680.);
        albedo*=1.+(.13*thread+.19*grain)*detail;
        // The scarf UV rows follow the winding of the wool, including
        // the mirrored drape. Shade the two recessed folds in bind space.
        if(panel==6. && youth>.75 && rest.y>1.3){
          float row=(220.-1280.*st.y)/3.;
          float valley=min(abs(row-4.),abs(row-7.));
          float shadow=1.-smoothstep(.07,1.1,valley);
          float hem=1.-smoothstep(.08,.4,abs(row-9.));
          float piping=1.-smoothstep(.15,1.25,abs(row-14.));
          float seam=1.-smoothstep(.0,.86,abs(row-12.));
          float shade=1.-smoothstep(14.7,16.,row);
          albedo*=(1.08-.36*shadow+.14*hem+.25*piping-.41*seam)*(.68+.32*shade);
        }
        if((order==1. || order==6.) && panel==6. && youth<.75 && rest.y>1.44){
          float fold=(224.-1280.*st.y)/3.;
          float valley=min(abs(fold-4.),abs(fold-8.));
          // A worn selvedge runs along the raised lip of the upper wrap.
          float welt=1.-smoothstep(.08,.66,abs(fold-11.));
          float nap=sin(rest.x*643.+rest.z*317.)*detail;
          albedo*=1.-.43*(1.-smoothstep(.03,1.6,valley));
          albedo*=1.+welt*(.26+.15*nap);
          albedo*=1.-.29*smoothstep(12.,14.,fold);
        }
        if(order==3. && panel==6. && youth<.75){
          float fold=(218.-1280.*st.y)/3.;
          float seam=min(abs(fold-4.),abs(fold-8.));
          albedo*=.83-.34*(1.-smoothstep(.1,1.55,seam));
        }
        if(panel==1.)albedo*=.66+.34*smoothstep(.21,1.3,rest.y);
        if(order==1.){
          albedo*=vec3(.76,.82,.86);
          float weave=sin(rest.x*715.+rest.z*344.)*sin(rest.y*721.);
          albedo*=1.+weave*.104*detail;
          if(panel==1.){
            float pleat=rest.x*(49.-12.*(1.4-rest.y))+.89*rest.y;
            float fold=.86+.16*sin(pleat)+.09*sin(pleat*2.13);
            float soil=1.-smoothstep(.28,.97,rest.y+.067*sin(pleat));
            float velvet=sin(rest.x*247.+cos(rest.y*36.))*sin(rest.y*116.+rest.z*52.);
            float foldEdge=1.-smoothstep(.0,.10,abs(sin(pleat*.75)));
            albedo=mix(albedo,cloth*.78,.22)*fold;
            albedo*=1.+(.16*velvet+.36*grain)*detail+.065*foldEdge;
            float fleck=sin(rest.x*152.+sin(rest.z*187.))*sin(rest.y*177.+cos(rest.z*105.));
            float weathered=smoothstep(.1,.75,soil*.65+.21*fleck+.14*grain);
            albedo=mix(albedo,vec3(.043,.019,.013),weathered*.52);
            albedo+=vec3(.032,.022,.017)*weathered*detail*smoothstep(.18,.58,fleck+grain);
          }
          if(keeper==1.){
            float drop=(1280.*st.y-531.)/441.;
            vec2 border=panel==1.?vec2(rest.x*7.,(1.-drop)*10.):
                                  vec2(rest.x*11.,(224.-1280.*st.y)/33.);
            float gilt=keeperBorder(border,max(.008,length(fwidth(border))*.52));
            albedo=mix(albedo,vec3(.34,.153,.059)*(.79+.34*grain*detail),gilt);
          }
          albedo+=detail*vec3(.026,.013,.009)*abs(grain);
          if(keeper==0. && youth<.1){
            // Thin diagonal wool ribs on the bias of the draped folds.
            float seam=rest.y-.51*rest.x-.049*sin(12.*rest.x+rest.z*4.);
            float ridges=seam*164.+.8*sin(51.*rest.z+rest.x*34.);
            float relief=panel==6.?sin(ridges)+.45*cos(ridges*2.1):0.;
            float fade=1.-smoothstep(.5,2.,fwidth(ridges));
            albedo*=vec3(.54,.72,.69)*(1.+.34*fade*relief);
            albedo+=vec3(.013,.009,.007)*(.55+grain)*detail;
          }
        }
        // The lower border follows the cut of the cloth even where the
        // two corners have different lengths. Leave the keeper's long
        // travelling coat and the knight's frayed edge to their own cuts.
        if(panel==1. && (order!=1. || youth>.75)){
          vec2 hem=vec2((853.*st.x-619.)*.25,(920.-1280.*st.y)*.032-.61);
          float aa=max(.006,length(fwidth(hem))*.43);
          float pattern=keeperBorder(hem,aa);
          vec3 silk=mix(trim,vec3(.7,.51,.29),.25);
          albedo=mix(albedo,silk*(.82+.24*grain*detail),.8*pattern);
        }
        // A matching hearth mark on the child's cape and Elias's mantle.
        // Work in rest space so the stitching follows the animated folds.
        if(panel==1. && rest.z<0. && (keeper==1. || (keeper==0. && youth>.75))){
          vec2 p=vec2(rest.x,rest.y-1.17);
          float diamond=abs(p.x)+abs(p.y)*.72;
          float wire=min(abs(diamond-.123),abs(diamond-.093));
          wire=min(wire,max(abs(p.x),abs(p.y)-.185));
          float aa=clamp(fwidth(diamond),.003,.028);
          float braid=1.-smoothstep(.004,.007+aa,wire);
          albedo=mix(albedo,vec3(.74,.70,.66)*(.84+.16*thread*detail),braid*.94);
        }
      }else if(panel==7.||panel==12.){
        albedo=trim*(1.+grain*detail*.65);
        if(order==1.)albedo*=.44+albedo.g*.33;
        if(order==2.&&panel==7.&&rest.y>1.85){
          // Brushed wire and a polished pin at each hinge.
          float pin=smoothstep(.115,.12,abs(rest.x))*smoothstep(.14,.15,rest.z);
          albedo*=.54+.46*pin;
        }
      }
      else if(panel==10.){
        vec2 p=vec2(rest.x+rest.z*.55,rest.y)*vec2(114.,147.);
        p.x+=.5*mod(floor(p.y),2.);
        vec2 link=fract(p)-.5;
        float ring=1.-smoothstep(.04,.14,abs(length(link)-.397));
        albedo=mix(albedo,vec3(.018)+ring*(.077+link.y*.13),detail*.8);
      }
      else if(panel==9.){
        // Separate the stitched leather upper from the compressed sole.
        float rise=smoothstep(.137,.25,rest.z)*.016;
        float edge=smoothstep(.007,.015,rest.y-rise);
        vec3 hide=mix(vec3(.046,.028,.02),albedo,.19);
        float toe=smoothstep(.165,.209,rest.z);
        float heel=1.-smoothstep(-.08,-.035,rest.z);
        float welt=1.-smoothstep(.001,.004,abs(rest.y-rise-.007));
        float seam=1.-smoothstep(.001,.004,abs(rest.z-.18));
        float flex=1.-smoothstep(.005,.047,abs(rest.z-.144));
        float folds=sin(rest.z*345.+rest.y*108.+1.8*sin(rest.x*91.));
        hide*=.91+.27*toe+.14*heel+detail*(grain*.51+.12*flex*folds-.38*seam);
        vec3 sole=vec3(.016,.011,.009)*(1.+.26*grain*detail);
        albedo=mix(sole,hide,edge);
        // Break the narrow strip above the sole into short stitches.
        float stitch=smoothstep(-.47,.2,sin(rest.z*497.+abs(rest.x)*139.));
        albedo+=vec3(.084,.049,.024)*welt*detail*(.45+.55*stitch);
      }
      else if(panel==8.){
        // Split gorget with brass piping and alternating rows of small links.
        float edge=abs(rest.y-1.702);
        vec2 p=vec2((abs(rest.x)+rest.z*.63)*99.,rest.y*132.);
        p.x+=.5*mod(floor(p.y),2.);
        vec2 loopUV=fract(p)-.5;
        float loopMask=1.-smoothstep(.052,.15,abs(length(loopUV)-.365));
        float lip=1.-smoothstep(.002,.006,edge);
        albedo=vec3(.048,.043,.042)*(1.+detail*(loopMask*(.67+loopUV.y)-.25+grain*.23));
        albedo=mix(albedo,trim*.46,lip*(.56+.42*detail));
      }
      else if(panel==3.){
        // Lock-local fibres stay attached as the tip bends. Fade the two
        // spatial frequencies independently once they reach pixel scale.
        float u=st.x+.032*sin(9.*st.y+7.*st.x);
        float du=fwidth(u);
        float coarse=cos(14.*u+1.4*sin(u*3.))*(1.-smoothstep(.05,.175,du));
        float fine=sin(58.*u+1.9*sin(27.*u))*(1.-smoothstep(.014,.052,du));
        float strands=.17*coarse+.17*fine+.08*grain*detail;
        // A continuous highlight follows the fitted guide through the skin.
        vec3 view=normalize(vViewPosition);
        vec3 halfLight=normalize(view+vec3(.44,.77,.47));
        float incidence=abs(dot(normalize(axis),halfLight));
        float band=incidence-.105+.033*coarse;
        float sheen=exp(-band*band*32.)*.91;
        float root=smoothstep(2.023,2.174,rest.y);
        float inward=1.-smoothstep(.115,.192,length(rest.xz));
        float under=(1.-smoothstep(1.805,2.03,rest.y))*inward;
        float rim=1.-abs(dot(view,normalize(vNormal)));
        float tint=.7+.095*sin(st.x*5.9)+strands-.17*root;
        albedo=hair*max(.13,tint);
        // Break up the silhouette of dark locks with reflected skylight.
        albedo+=vec3(.014,.017,.025)*(.12+sheen+.9*rim*rim);
        if(order==5.){
          // Catch a warm highlight on the outer crossings of the plait.
          float crest=smoothstep(.15,.19,length(rest.xz));
          albedo*=.84+.16*crest;
          albedo+=vec3(.036,.015,.006)*crest*sheen*(1.+.45*fine);
        }
        if(order==2.){
          // Darker underlayers and a narrow sheen around the side part.
          float lift=smoothstep(.139,.192,length(rest.xz));
          albedo*=.7+.3*lift;
          albedo+=sqrt(hair)*sheen*lift*(.064+.037*fine);
        }
        if(order==4. && keeper==0.){
          // Separate recessed strands from the silver top layer. The
          // lavender shadow follows the curl in bind space at every speed.
          float depth=length(vec2(rest.x,rest.z+.105*clamp(1.96-rest.y,0.,.6)));
          float outer=smoothstep(.143,.237,depth);
          float shade=(1.-outer)*smoothstep(1.45,1.97,rest.y);
          albedo*=mix(vec3(1.),vec3(.61,.57,.72),shade);
          albedo+=vec3(.047,.052,.074)*sheen*outer*(1.+.43*fine);
        }
        if(order==3.){
          // Split the broad copper sheen into warm fibres while close.
          float glint=(.5+.5*coarse)*sheen*detail;
          albedo+=vec3(.044,.015,.005)*glint;
          albedo*=1.-.18*root;
        }
        if(order==1.){
          float wisps=cos(38.*u+1.7*sin(st.y*12.+u*5.))*(1.-smoothstep(.015,.067,du));
          albedo*=vec3(.61,.65,.72)*(1.+.31*wisps);
          // Break the broad gloss into fine, cool highlights along the wave.
          float streak=.74+.23*coarse+.29*wisps+.17*fine;
          albedo+=vec3(.013,.013,.016)*sheen*streak;
          sheen*=streak;
          // Darken the recessed hairline without affecting lifted tips.
          float base=1.-smoothstep(.17,.212,length(vec3(rest.x,rest.y-1.947,rest.z+.012)));
          under=max(under,.61*base);
          rim*=.65;
          if(keeper==0. && youth<.1){
            float ribbon=sin(92.*u+sin(st.y*11.))*(1.-smoothstep(.008,.032,du));
            albedo+=vec3(.012,.011,.01)*sheen*(1.+.76*ribbon+.23*fine);
          }
        }
        albedo+=sqrt(hair)*(.011+.063*rim*rim+(.07+.025*fine)*sheen);
        if(keeper>=2.){
          float temple=smoothstep(.108,.168,abs(rest.x))*smoothstep(1.79,1.93,rest.y)
                      *(1.-smoothstep(1.94,2.12,rest.y));
          albedo=mix(albedo,vec3(.28,.25,.22),temple*(.24+.13*coarse+.09*fine));
        }
        albedo*=1.-.71*under;
        // Separate the locks, then add a second narrow reflection. Dark hair
        // answers in ink blue; pale hair keeps cool shadow between strands.
        float clump=hairClump(rest)*detail*.83;
        float pale=smoothstep(.12,.4,dot(hair,vec3(.27,.61,.12)));
        albedo*=max(.5,1.+clump*mix(.32,.14,pale));
        albedo*=mix(vec3(1.),vec3(.8,.77,.9),pale*clamp(-clump,0.,1.));
        float second=incidence-.34+.06*clump;
        albedo+=(sqrt(hair)*mix(.068,.04,pale)+vec3(.009,.017,.046)*(1.-pale))
                *exp(-second*second*30.)*max(0.,1.+.6*clump)*(1.-under);
      }
      else if(panel==11.){
        albedo=cloth*(.46+albedo.r*19.);
        if(order==6. && keeper==0. && rest.y>1.58){
          // Woven lozenges run around the opening. Use the same hood
          // coordinates for the child and adult, even at the corners.
          float along=(st.x*853.-341.)/87.;
          float depth=(st.y*1280.-187.)/29.;
          float band=abs(depth-.029);
          float diamond=abs(fract(along*39.)-.5)+band*17.;
          float stitch=1.-smoothstep(.038,.135,abs(diamond-.383));
          float facing=1.-smoothstep(.025,.031,band);
          float backing=smoothstep(.57,.59,depth)*(1.-smoothstep(.717,.746,depth));
          albedo*=1.+.24*detail*grain-.45*facing-.22*backing;
          albedo+=trim*detail*facing*stitch*.41;
          // A raised, double-stitched fell seam follows the crown to the nape.
          float centre=abs(along-.5);
          float cord=1.-smoothstep(.001,.0037,abs(centre-.007));
          float running=smoothstep(-.4,.35,sin(depth*437.));
          float outer=smoothstep(.057,.078,depth)*(1.-smoothstep(.94,.996,depth));
          albedo*=1.-outer*.34*(1.-smoothstep(.004,.014,centre));
          albedo+=trim*detail*outer*cord*(.049+.26*running);
        }
      }
      else if(panel==13.){
        // A deep coloured core and a reflected window move across the
        // enamel when a character turns. All light comes from the scene.
        vec3 ray=reflect(-normalize(vViewPosition),normalize(vNormal))*mat3(viewMatrix);
        float pane=smoothstep(.72,.975,dot(ray,vec3(-.48,.77,.42)));
        float edge=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
        albedo=gem*(1.28+.53*edge+.37*ray.y)+vec3(.56,.66,.75)*pane;
      }
      else if(panel==14.)albedo=vec3(.69,.56,.38);
      else if(panel==15.){
        albedo=albedo*vec3(.74,.45,.35);
        if(keeper==1. && rest.y>1.46)albedo=cloth*.79;
        if(order==6. && keeper==0. && rest.y>1.70){
          float ridge=1.-smoothstep(.004,.029,abs(rest.x));
          float fold=(219.-1280.*st.y)/3.;
          float valley=min(abs(fold-4.),abs(fold-6.));
          albedo=mix(albedo,cloth,.58)*(.78+.31*ridge+.24*grain*detail);
          albedo*=.62+.46*smoothstep(.08,.86,valley);
        }
      }
      else if(panel==16.){
        if(order==4.){
          // Sweep UVs run from -1 to 1 across each feather and 0 to 1
          // along its curve. A bright quill divides two engraved vanes.
          float w=abs((st.x*853.-470.)*.125);
          float lengthwise=(st.y*1280.-188.)/12.;
          float raised=1.-smoothstep(.045,.12,w);
          float edge=smoothstep(.78,.96,w);
          float ribs=cos(92.*lengthwise-5.*w);
          float chase=.38+.21*w+detail*(.11*ribs+.14*grain);
          albedo=trim*mix(chase,1.07,max(raised,edge));
        }else if(order==3.){
          // Warm burnished steel under a rolled brass lip. Follow the
          // arched plate boundary and chase a double chevron inside it.
          float q=abs(st.x-.5)*2.;
          float border=min(1.-st.y,1.-q);
          float lip=1.-smoothstep(.047,.085,border);
          float inlay=1.-smoothstep(.012,.034,abs(border-.145));
          float etch=abs(fract(q*6.)-.5);
          float mark=1.-smoothstep(.006,.025,abs(st.y-.753+.25*etch));
          vec3 plate=vec3(.067,.047,.041)*(.41+.75*st.y+.38*detail*grain);
          float crest=1.-smoothstep(.0,.15,q);
          plate+=vec3(.036,.029,.022)*crest;
          albedo=mix(plate,trim*(.58+.19*grain*detail),
                     max(lip,detail*max(inlay,.39*mark)));
        }else albedo=trim*(.51+albedo.r*3.);
      }
      else if(panel==5.){
        // Cord grooves follow the grip. Fade the fine relief in the field.
        if(st.x<.2){
          float height=dot(rest-vec3(.229,1.0683,.1948),normalize(vec3(-.285,1.,.236)));
          albedo*=.85+detail*(.19*cos(height*836.)+.26*grain);
        }else if(st.x<.6)albedo*=.92+detail*.33*grain;
      }
      else if(panel==17.)albedo=cloth*1.92;
      else {
        albedo*=(order==1. ? .81 : 1.08);
        if(order>1.&&panel!=5.)albedo*=vec3(.69)+cloth*1.25+trim*.37;
        if(order==1.){
          // Small pits and brushed highlights follow the plate rather than the camera.
          float brush=sin(498.*rest.y+112.*rest.z+grain*3.);
          albedo*=1.+detail*(grain*.25+brush*.056);
        }
        albedo+=vec3(.036,.03,.025)*detail*smoothstep(.45,.5,grain);
      }
      // Atlas U=802 marks the unlit interior behind the visor.
      if(panel==4.){
        if(st.x>.9)albedo=vec3(.002,.0016,.0023);
        else if(st.x>.7)albedo=vec3(.205,.143,.079)*(1.+grain*detail*.28);
      }
      if(keeper==5. && (panel==18.||panel==19.)){
        // Preserve the bright embroidery. Redye the violet warp only.
        float warp=smoothstep(.0,.18,(albedo.b-albedo.g)/(.03+albedo.r));
        float luma=dot(albedo,vec3(.28,.58,.14));
        albedo=mix(albedo,luma*vec3(3.2,.43,.75),warp);
      }
      if((keeper==8.||keeper==9.) && (panel==18.||panel==19.)){
        // Dye the quilted cloth, keeping the copper stitching visible.
        float wool=smoothstep(.42,.7,(albedo.r-albedo.g)/(.01+albedo.r));
        float luma=dot(albedo,vec3(.28,.58,.14));
        albedo=mix(albedo,luma*(keeper==9.?vec3(.37,1.15,1.84):vec3(.41,1.36,.86)),wool);
      }
      if(keeper==7. && panel==0. && rest.y>1.11){
        // Enamel on the upper plates, with the bright engraving left bare.
        float etch=smoothstep(.14,.32,albedo.r);
        albedo*=mix(vec3(1.26,.73,2.05),vec3(1.),etch);
      }
      // Dye the torso fabric only. Keep skin, face and heirloom cape intact.
      if(keeper==0. && (panel==18. || panel==19. || (panel==0. && rest.y>1.06 && rest.y<1.47)))albedo*=fieldDye;
      // Work in bind space so the uneven line of dried clay follows a raised boot.
      if(weathering.y>0. && rest.y<.34 && keeper==0.){
        float grit=fract(dot(floor(rest*86.),vec3(.371,.619,.183)));
        float soil=1.-smoothstep(.01,.115,rest.y-.183*weathering.y+.071*grit);
        albedo=mix(albedo,vec3(.17,.079,.036)*(.67+grit*.48),soil*weathering.y*.87);
      }
      if(weathering.x>0. && panel!=2.){
        float damp=weathering.x*(panel==3.?.42:.29);
        albedo*=1.-damp;
        float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
        albedo+=vec3(.052,.072,.102)*rim*rim*damp;
      }
      diffuseColor.rgb*=albedo;
    `).replace('#include <specularmap_fragment>',`
      #include <specularmap_fragment>
      float polish=.092;
      if(panel==4.&&vMapUv.x>.9)polish=0.;
      else if(panel==32.||panel==0.||panel==4.||panel==5.||panel==7.||panel==16.||panel==22.||panel==23.){
        float edge=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
        float steel=smoothstep(.023,.185,dot(albedo,vec3(.28,.57,.15)));
        diffuseColor.rgb+=vec3(.068,.077,.094)*edge*edge*(.4+steel);
        if(order==1. || panel==7. || panel==16. || panel==5.){
          // A cool broad reflection and narrow warm horizon following
          // the normals of the plate. No environment texture or extra pass.
          // Rotate the reflected ray back into the world. The sky stays
          // above the horizon when the player tilts the camera.
          vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal))*mat3(viewMatrix);
          float sky=max(0.,r.y*.63+r.x*.38+r.z*.23);
          float strip=max(0.,1.-abs(r.x-.43*r.y-.32)*3.6);
          float shade=smoothstep(-.28,.48,r.y);
          vec3 reflected=vec3(.034,.038,.051)*sky+vec3(.044,.039,.034)*strip*strip;
          float wear=.61+.24*steel+detail*grain*.23;
          diffuseColor.rgb*=.77+.2*shade;
          diffuseColor.rgb+=reflected*wear;
        }
        polish=(.46+steel*1.11+.39*grain*detail)*(panel==7.?1.16:1.);
        if(panel==5. && (vMapUv.x<.2 || (vMapUv.x>.6 && vMapUv.x<.8)))polish=.14;
      }else if(panel==2.){
        float grazing=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
        float skinEdge=smoothstep(.18,.89,grazing)*smoothstep(1.73,1.81,rest.y);
        diffuseColor.rgb+=albedo*vec3(.21,.109,.072)*skinEdge;
        polish=(order==1. && keeper==0. && youth<.1) ? .105 : .18;
      }else if(panel==25.&&keeper!=0.)polish=.24;
      else if(panel==3.)polish=keeper==1.?.13:.21;
      else if(panel==18.)polish=.24+.43*smoothstep(.06,.3,albedo.r);
      specularStrength*=polish;
    `).replace('#include <opaque_fragment>',`
      // Reuse the actual diffuse lighting so dark rooms stay dark. Warm
      // the skin in half-light, with a softer sheen on wool and hair.
      if(panel==2.){
        float key=dot(reflectedLight.directDiffuse,vec3(.27,.62,.11));
        float bounce=1.-smoothstep(.015,.27,key);
        // Soft skylight inside the brow, modulated by actual scene fill.
        float upper=smoothstep(1.78,1.92,rest.y)*smoothstep(.052,.13,rest.z);
        float portrait=(order==1. && keeper==0. && youth<.1)?1.:0.;
        vec3 fill=reflectedLight.indirectDiffuse;
        outgoingLight+=fill*vec3(.32,.19,.14)*bounce;
        if(keeper!=0.){
          // Broad warm bounce under the brow. Tied to the scene light
          // rather than emissive paint so a dark room stays dark.
          vec3 soft=sqrt(max(fill,vec3(0.)));
          outgoingLight+=bounce*(.74+.26*upper)*
            (fill*vec3(.82,.49,.29)+soft*vec3(.18,.105,.065));
        }
        if(keeper==0. && portrait==0.){
          // Let ambient light reach the brow and cheeks in deep shade.
          // Keep iris contrast, preserve the adult Shibu portrait treatment.
          vec3 soft=sqrt(max(fill,vec3(0.)));
          outgoingLight+=bounce*(.62+.38*upper)*
            (soft*vec3(.159,.101,.073)+fill*vec3(.32,.22,.16));
        }
        if(portrait>0.){
          // The bright sliver across the nose should not overpower the
          // cheek in the shade. Keep the fill tied to ambient irradiance.
          outgoingLight-=reflectedLight.directDiffuse*.19;
          vec3 soft=sqrt(max(fill,vec3(0.)));
          outgoingLight+=bounce*(.64+.36*upper)*
            (fill*vec3(1.12,.89,.69)+soft*vec3(.17,.124,.089));
        }
      }else if(keeper!=0.&&(panel==1.||panel==25.)){
        float edge=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        vec3 sky=reflectedLight.indirectDiffuse;
        outgoingLight+=sky*.19+sqrt(max(sky,vec3(0.)))*vec3(.095,.127,.154)*edge*edge;
      }else if(panel==3.||panel==18.||panel==19.){
        float nap=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        vec3 fill=reflectedLight.indirectDiffuse;
        outgoingLight+=fill*(.12+.44*nap*nap)+vec3(.038,.049,.073)*nap*nap*sqrt(max(fill,vec3(0.)));
      }
      // Separate the silhouette from dusk and foliage. Every term follows the
      // scene lights or the outdoor-only uniforms, so dark rooms stay dark.
      {
        vec3 luma=vec3(.27,.62,.11);
        float base=max(dot(diffuseColor.rgb,luma),.05);
        float ambient=clamp(dot(reflectedLight.indirectDiffuse,luma)/base,0.,1.);
        float turned=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        // A broad falloff, held back on skin and thin hair cards, so the
        // edge does not sparkle as the hero runs.
        float weight=panel==2. ? .25 : (panel==3. || panel==25.) ? .15 : .85;
        float rim=smoothstep(.1,.95,turned*turned)*weight*(.24+.76*smoothstep(.04,.32,base));
        // Ease the blue edge down in dim light on fine, moving strands.
        outgoingLight+=vec3(.036,.056,.105)*ambient*rim;
        #if NUM_DIR_LIGHTS > 0
          float sunSide=smoothstep(-.15,.5,dot(normal,directionalLights[0].direction));
          float lit=smoothstep(.02,.18,dot(reflectedLight.directDiffuse,luma)/base);
          outgoingLight+=rim*sunSide*lit*(vec3(.15,.1,.04)*uScenic+vec3(.033,.053,.099)*uMoonlit);
          outgoingLight+=rim*(1.-sunSide)*ambient*vec3(.05,.095,.19)*uScenic;
        #endif
        outgoingLight+=eyeGlint*sqrt(ambient)*vec3(.22,.27,.32);
      }
      #include <opaque_fragment>
    `);
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      if(restTop>-1e4){
        vec4 lain=modelMatrix*vec4(transformed,1.);
        if(lain.y<restTop&&all(greaterThan(lain.xz,restRect.xy))&&all(lessThan(lain.xz,restRect.zw))){
          lain.y=restTop;mvPosition=viewMatrix*lain;gl_Position=projectionMatrix*mvPosition;
        }
      }`);
  };
  return material;
}

// A static presentation pose for portraits only. Aim each segment in its
// parent's space so that the same pose fits the different growth stages.
export function armoryPose(ch){
  if(!ch.mantle)return;
  const bones=ch.mesh.skeleton.bones;
  ch.root.updateMatrixWorld(true);
  const pos=i=>new T.Vector3().setFromMatrixPosition(bones[i].matrixWorld);
  function direct(i,next,x,y,z){
    const b=bones[i], inv=b.parent.matrixWorld.clone().invert();
    const from=pos(next).sub(pos(i)).transformDirection(inv);
    const to=new T.Vector3(x,y,z).transformDirection(inv);
    b.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(from,to));
    b.updateMatrixWorld(true);
  }
  function rotate(i,x,y,z){
    const b=bones[i], parent=b.parent.getWorldQuaternion(new T.Quaternion());
    const twist=new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
    b.quaternion.premultiply(parent.clone().invert().multiply(twist).multiply(parent));
    b.updateMatrixWorld(true);
  }
  const road=ch.helmet&&ch.look.avatar===1&&!ch.look.relation;
  rotate(3,0,ch.helmet ? .17 : .31,0);
  direct(45,46,road?.175:ch.helmet ? .115 : .12,-1,.17);
  direct(46,47,.096,-1,-.09);
  direct(49,50,road?-.211:ch.helmet ? -.12 : -.15,-1,.076);
  direct(50,51,-.087,-1,-.15);
  if(ch.helmet){
    // Let the greave follow the foot. Restore the ankle target after
    // twisting the shin so that the two knees keep their original bend.
    rotate(46,0,.18,0);direct(46,47,.096,-1,-.09);
    rotate(50,0,.161,0);direct(50,51,-.087,-1,-.15);
  }
  // Level each sole against its bind orientation.
  for(const i of [47,51]){
    const foot=bones[i], bind=ch.mesh.skeleton.boneInverses[i].clone().invert();
    const rest=new T.Quaternion().setFromRotationMatrix(bind.extractRotation(bind));
    const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i===47 ? (ch.helmet ? .53 : .25) : (ch.helmet ? -.58 : -.47));
    foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(turn).multiply(rest);
    // Uneven growth scales on the shin and foot tilt a horizontal sole
    // even after cancelling the parent rotation. Match the floor normal
    // in parent space, then seat the flat tread on the portrait floor.
    const normal=new T.Vector3(0,1,0).applyQuaternion(rest.clone().invert())
      .divide(foot.scale).normalize().applyQuaternion(foot.quaternion);
    const floorNormal=new T.Vector3(0,1,0).transformDirection(foot.parent.matrixWorld.clone().transpose());
    foot.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(normal,floorNormal));
    foot.updateMatrixWorld(true);
    const tread=new T.Vector3(0,-.024,0).applyMatrix4(ch.mesh.skeleton.boneInverses[i]).applyMatrix4(foot.matrixWorld);
    const origin=pos(i);
    origin.y-=tread.y;
    foot.position.copy(foot.parent.worldToLocal(origin));
    foot.updateMatrixWorld(true);
  }
  if(ch.look.avatar===1&&!ch.look.relation){
    // Keep the child's eyes level and let the older knight look back
    // towards the portrait camera across the raised pauldron.
    if(ch.helmet && ch.look.age===18)rotate(6,-.374,-.215,-.026);
    else rotate(6,ch.helmet?-.35:-.288,ch.helmet?-.185:-.31,.015);
  }else{
    const tilt=ch.look.relation==='Elias'?-.245:ch.look.avatar===6?-.115:-.21;
    rotate(6,ch.helmet?-.36:tilt,ch.helmet?-.44:-.35,.015);
  }
  direct(27,28,-.65,-1,.12);
  direct(28,29,road?.35:.18,road?-.63:-.29,.96);
  direct(8,9,ch.helmet ? .16 : .265,-1,-.14);
  direct(9,10,ch.helmet ? .09 : -.025,-1,.29);
  if(!ch.helmet){
    // Give the armory different resting silhouettes without touching gameplay clips.
    const id=ch.look.avatar;
    if(id===2){
      direct(27,28,-.31,-1,.12);
      direct(28,29,.24,-1,.59);
      direct(9,10,-.13,-1,.56);
    }else if(id===3){
      direct(27,28,-.51,-1,-.02);
      direct(28,29,.51,-1,.95);
      rotate(6,.02,.12,-.055);
    }else if(id===4){
      direct(27,28,-.27,-1,.05);
      direct(28,29,-.31,-1,.51);
      direct(9,10,-.08,-1,.52);
    }else if(id===5){
      direct(27,28,-.36,-1,.03);
      direct(28,29,-.082,-1,.49);
      direct(8,9,.57,-1,-.11);
      direct(9,10,-.58,-1,.93);
    }else{
      direct(27,28,-.28,-1,.04);
      direct(28,29,ch.look.age===12?-.16:.16,-1,.43);
      rotate(6,.145,.18,.01);
    }
    return;
  }
  // Tuck the visor behind the gloved fingers before parenting to the wrist.
  rotate(29,-.16,.69,.13);
  const hand=bones[29], helm=new T.Mesh(ch.helmet,ch.mesh.material);
  helm.castShadow=true;
  helm.position.copy(pos(29)).add(new T.Vector3(.061,.117,-.109));
  helm.scale.setScalar(road?1.02:.954);
  helm.rotation.set(.07,.26,-.095);
  hand.attach(helm);
}
