import {wetLeaves} from './wet-surfaces.js';
import {reflection} from './atmosphere.js';
import {patchFade,CAMFADE,CAMHERO} from './character.js';
import {carvingCover,carvingStep} from './camera-clearance.js';
import {practiceBands} from './school.js';
import {slackDrop} from '../eclipse/thread.js';
import {forestWaysides} from './woodland.js';
import {hollowScenery} from './hollow.js';
import {meadowScenery} from './meadow-stops.js';
import {birds,brokenRoad} from '../eclipse/forest-secrets.js';
import {cottageSite} from '../eclipse/cottage-place.js';
import {cottageFall,rockStill} from './house-fall.js';
import {collapsedHome,fallEase} from '../eclipse/house-fall.js';
import {dressEaves} from './eaves.js';
import {deerPath} from '../eclipse/ridge.js';
import {palmWorld} from './grip.js';
import {district} from './district.js';
import {gravelClump,gravelHash,gravelShader} from './gravel.js';
import {openCottageWindows,openWardWindows,homeThreshold,cottageCutaway} from './window-views.js';
import {swatch,hearthGlass,arlenCloth,finishSurface,landmarkSurfaces} from './masonry.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {bellWarning} from '../eclipse/prologue.js';
import {troddenBed,troddenDetail} from './trodden.js';
import {stations,basketPending} from '../eclipse/winter.js';
import {landmarks,borough,trailX,approach,workLane,forestHit,underCart} from '../eclipse/forest.js';

// Share the small Blender kit between the two districts. The original box
// profile stays usable if this extra file is unavailable on an offline visit.
let stones;
function footway(){
  return stones??=new GLTFLoader().loadAsync(new URL('../../models/eclipse/footway.glb',import.meta.url).href)
    .then(({scene})=>{
      const kit={};
      for(const name of ['Fieldstone','Dressed','Waystar','Bellstar']){
        const g=scene.getObjectByName(name).geometry;
        if(name==='Fieldstone'||name==='Dressed'){
          const p=g.attributes.position,uv=new Float32Array(p.count*2);
          for(let i=0;i<p.count;i++){
            uv[i*2]=p.getX(i)+.5;
            uv[i*2+1]=p.getZ(i)+.5+p.getY(i);
          }
          g.setAttribute('uv',new T.BufferAttribute(uv,2));
        }
        kit[name]=g;
      }
      // Older offline copies of the kit still supply the main paving.
      const slate=scene.getObjectByName('SplitSlate')?.geometry;
      if(slate){
        const p=slate.attributes.position,uv=new Float32Array(p.count*2);
        for(let i=0;i<p.count;i++){
          uv[i*2]=p.getX(i)+.5;
          uv[i*2+1]=p.getZ(i)+.5+p.getY(i)*.22;
        }
        slate.setAttribute('uv',new T.BufferAttribute(uv,2));
        kit.slate=slate;
      }
      return kit;
    }).catch(()=>{stones=null;return null});
}

// Bake cool shade at a plant's root and warm light at its tips, once.
function rootTone(geometry){
  const {position:p,color}=geometry.attributes;
  if(!color)return;
  geometry.computeBoundingBox();
  const top=Math.max(.001,geometry.boundingBox.max.y);
  for(let i=0;i<p.count;i++){
    const lift=T.MathUtils.smoothstep(p.getY(i)/top,0,.85);
    color.setXYZ(i,
      Math.min(1,color.getX(i)*(.66+.52*lift)),
      Math.min(1,color.getY(i)*(.78+.32*lift)),
      Math.min(1,color.getZ(i)*(1-.12*lift)));
  }
  color.needsUpdate=true;
}

// Dust upward-facing pitches. Keep mortar darker than exposed stone.
function snowcap(material,frost,strength,patch){
  material.customProgramCacheKey=()=>patch ? "snow-firs" : "snow-stone";
  material.onBeforeCompile=s=>{
    patch?.(s);
    s.uniforms.uFrost=frost;
    s.uniforms.uCatch={value:strength};
    s.fragmentShader='uniform float uFrost,uCatch;\n'+s.fragmentShader.replace(
      '#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        float facing=inverseTransformDirection(normal,viewMatrix).y;
        float amount=smoothstep(.13,.83,facing)*uFrost*uCatch;
        vec3 dust=vec3(.54,.69,.86)+diffuseColor.rgb*.33;
        diffuseColor.rgb=mix(diffuseColor.rgb,dust,amount);`);
  };
}

export function dressFirs(valley,frost,patchTrees){
  const firs=valley.getObjectByName('Western firs').material.clone();
  snowcap(firs,frost,.85,patchTrees);
  for(const side of ['Western firs','Eastern firs','Northern firs'])valley.getObjectByName(side).material=firs;
}

// Sample the worn surface, ignoring loose chips. Smooth transitions
// prevent a camera bob at every joint. This never changes fall physics.
function soleHeight(x,z){
  const side=Math.abs(x-trailX(z));
  if(side>1.18||z<201.68||z>219.15)return 0;
  const shoulder=T.MathUtils.smoothstep(side,.35,.96);
  const ends=Math.min(z-201.68,219.15-z);
  return (.018+.018*shoulder)*T.MathUtils.smoothstep(ends,0,.32)*
    (1-T.MathUtils.smoothstep(side,.94,1.18));
}

function paving(terrain,city,kit,frost){
  const columns=city?7:3,rows=city?31:34;
  const name=city?'Dressed':'Fieldstone';
  const geo=kit?.[name]||new T.BoxGeometry(1,.155,1).translate(0,-.0775,0);
  const tiles=new T.InstancedMesh(geo,new T.MeshStandardMaterial({
    roughness:city ? .78:.96,vertexColors:!!kit,map:swatch(city?'flags':'lichen')
  }),columns*rows+(city?40:Object.keys(stations).length*3));
  if(!city){
    snowcap(tiles.material,frost,.87);
    tiles.material.roughness=.66;weatherStone(tiles.material);
  }
  tiles.name=name;
  tiles.receiveShadow=true;
  const group=new T.Group();
  group.userData.path=true;
  group.add(tiles);
  if(!city&&kit?.slate){
    // Use the same snow, dampness and lichen shader as the worn lane.
    // Keep the high fractures outside the boot line and taper loose
    // flakes toward the joints. Nothing here changes collision height.
    const outcrop=new T.InstancedMesh(kit.slate,tiles.material,rows*5);
    outcrop.name='Split slate';
    outcrop.receiveShadow=true;
    const chip=new T.Object3D(),tint=new T.Color();
    let count=0;
    function rock(x,z,w,h,d,yaw,color){
      if(forestHit(x,z,.15)||workLane(x,z,.44))return;
      // Heaps, stragglers and swept gaps, each chip bedded to its own depth.
      const heap=gravelClump(x,z),luck=gravelHash(x,z);
      if(luck>.2+1.1*heap)return;
      const grow=.55+.5*heap+.55*luck*luck,sunk=gravelHash(z,x);
      w*=grow;h*=grow*(1-.45*sunk);d*=grow;yaw+=luck*2.3;
      chip.position.set(x,terrain(x*16,z*16)+.013-h*.3*sunk,z);
      chip.rotation.set(.06*Math.cos(z*2),yaw,.09*Math.sin(z*5),'ZXY');
      chip.scale.set(w,h,d);
      chip.updateMatrix();
      outcrop.setMatrixAt(count,chip.matrix);
      // Moss gathers in sheltered pockets, with dry warm chips between.
      const pocket=.5+.5*Math.sin(z*2.7+x*1.3);
      tint.setHex(color);
      tint.r*=1.06-.27*pocket;
      tint.g*=.98+.045*pocket;
      tint.b*=.99-.22*pocket;
      tint.multiplyScalar(.78+.36*gravelHash(x+7,z));
      outcrop.setColorAt(count++,tint);
    }
    for(let j=0;j<rows;j++){
      const side=Math.sin(j*2.47)>0?1:-1;
      const z=202+j*.51+.23*Math.sin(j*4.17), wave=.5+.5*Math.cos(j*5.71);
      const x=440.57+side*(.96+.32*wave+.09*Math.sin(j*3.6));
      if(Math.abs(z-210.5)<.55&&side<0)continue; // bell plinth
      if(Math.abs(z-206)<.58&&side>0)continue; // measuring post
      rock(x,z,.33+.22*wave,.09+.115*wave,.29+.1*Math.sin(j*1.71),j*2.4,j%2?0x92a19f:0xb8ad99);
      rock(x-side*.22,z+.18,.19,.075+.03*wave,.13,j*3.7,0xbfc0b1);
      rock(x+side*.2,z-.17,.14+.1*wave,.054+.047*wave,.14,j*.85,0x9ba3a1);
      // Low fragments on the opposite bank break up the dirt boundary.
      const bank=440.57-side*(1.06+.09*Math.sin(j*1.23));
      rock(bank,z+.05,.16+.1*wave,.05,.125,j*1.9,0xb9a589);
      rock(bank-side*.09,z-.077,.086,.034,.074,j*2.71,0x8a8b76);
    }
    outcrop.count=count;
    group.add(outcrop);
  }
  const stars=city&&kit&&new T.InstancedMesh(kit.Waystar,new T.MeshPhongMaterial({
    vertexColors:true,shininess:31,specular:0x74532b
  }),6);
  if(stars){
    stars.name='Arlen waystars';stars.receiveShadow=true;group.add(stars);
  }
  const stone=new T.Object3D(),color=new T.Color();
  // Pitch and roll stay in world space when a stone turns end for end.
  function set(n,x,z,w,d,angle,tint,shade){
    const dx=terrain((x+.3)*16,z*16)-terrain((x-.3)*16,z*16);
    const dz=terrain(x*16,(z+.22)*16)-terrain(x*16,(z-.22)*16);
    stone.position.set(x,terrain(x*16,z*16)+(city ? .038:.032),z);
    stone.scale.set(w,1,d);
    stone.rotation.set(-Math.atan(dz/.44),angle,Math.atan(dx/.6),'ZXY');
    stone.updateMatrix();tiles.setMatrixAt(n,stone.matrix);
    tiles.setColorAt(n,color.set(tint).multiplyScalar(shade));
  }
  const palette=city?[0xcbbcac,0xbeb7b6,0xc9b6aa,0xbfb2af]:[0xaebebb,0xc5b6aa,0x9cacc2,0x9dafaa,0xb8aec0];
  // The school road is dressed masonry. In the wood the only large
  // flags left are the cottage doorstep and the remnants by the bell.
  if(city)for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const n=j*columns+i,v=Math.sin(n*792.41);
    const x=416.5+(i-3)*.68+(j%2)*.17;
    const z=192.6+j*.51;
    const edge=i===0||i===columns-1;
    const tint=edge?0x687486:palette[(n*7+j*3+Math.round(v+1))%palette.length];
    set(n,x,z,.657,.49,v*.009+(n%2)*Math.PI,tint,.89+v*.11);
    if(stars&&i===3&&j%5===2){
      stone.scale.setScalar(1);stone.updateMatrix();
      stars.setMatrixAt(Math.floor(j/5),stone.matrix);
    }
  }
  if(city){
    // Continue the school paving through the arch, then let the footprints lead onto dirt.
    // Leave both pillars and the last cart outside the walking surface.
    let n=columns*rows;
    for(let j=0;j<8;j++)for(let i=-2;i<=2;i++){
      const z=192.6+(rows+j)*.51,x=416.5+i*.68;
      set(n++,x,z,.657,.49,0,Math.abs(i)===2?0x687486:palette[(j+i+4)%4],.84+.08*Math.cos(j*3+i));
    }
    tiles.count=n;
  }
  if(!city){
    let n=0;
    for(const [dx,z,w,d,a] of [[-.43,202,.75,.41,.16],[.37,202.08,.71,.53,-.14],
      [-.14,202.57,.57,.35,-.26],[-.82,210.12,.44,.28,.32],[-.6,210.64,.32,.21,.64]]){
      set(n++,440.54+dx,z,w,d,a,0xb09f88,.83);
    }
    // Scree fans thin toward bare earth. Never repeat a full row.
    let seed=453;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(const [z,offset,num] of [[203.3,.68,9],[205,-.61,7],[206.8,.18,5],[208,.81,13],
      [209.6,-.82,8],[211.1,.36,6],[212.4,-.73,10],[213.64,.68,9],[215.4,-.45,12],[218,.6,9]]){
      for(let k=0;k<num;k++){
        const x=trailX(z)+offset+(rnd()-.5)*.72;
        const size=.063+.33*rnd()**3;
        set(n,x,z+(rnd()-.5)*1.29,size,size*(.39+.53*rnd()),rnd()*6.28,palette[n%5],.65+.4*rnd());
        stone.position.y-=.016*rnd();
        stone.scale.y=.32+.55*rnd();
        stone.rotation.x+=.14*rnd();
        stone.updateMatrix();tiles.setMatrixAt(n++,stone.matrix);
      }
    }
    for(const [sx,sz] of Object.values(stations)){
      const side=Math.sign(sx-440.5);
      for(let j=0;j<3;j++){
        const [x,z]=approach(sx,sz,.31+j*.19);
        const worn=.5+.5*Math.sin(sz*3+j*1.7);
        set(n++,x,z,.26+.19*worn,.49-.16*worn,side*(j-1)*.54+sz,0xb3a387,.82+j*.08);
      }
    }
    tiles.count=n;
  }
  if(kit){
    const blooms=new T.InstancedMesh(kit.Bellstar,new T.MeshLambertMaterial({
      side:T.DoubleSide,vertexColors:true
    }),city?24:48);
    blooms.name='Bellstars';blooms.receiveShadow=true;
    let flowers=0;
    for(let i=0;i<blooms.count;i++){
      const cluster=Math.floor(i/3),offset=i%3-1;
      const side=cluster%2?1:-1;
      const x=(city?416.5:440.5)+side*((city?2.61:1.25)+.115*Math.sin(i*3.71));
      const z=(city?193.6:202.84)+cluster*(city?1.83:1.02)+offset*.18;
      if(forestHit(x,z,.18,city)||(city?underCart(x,z,.23):workLane(x,z,.46)))continue;
      stone.position.set(x,terrain(x*16,z*16),z);
      stone.rotation.set(0,i*2.4,0);
      stone.scale.setScalar(1.18+.33*Math.cos(i*4.6));
      stone.updateMatrix();blooms.setMatrixAt(flowers,stone.matrix);
      blooms.setColorAt(flowers++,color.set(city?0xffd688:i%3?0xffb7cf:0xfff6ff));
    }
    blooms.count=flowers;
    group.add(blooms);
  }
  return group;
}
// Stream only after the critical landmarks. The instanced batches share
// one material and one breeze clock. A failed download leaves the existing
// ground cover, walkable lane and all story triggers intact.
let woodlandKit;
function handLamp(path,kit,terrain,glowTex){
  const geo=kit.getObjectByName(T.PropertyBinding.sanitizeNodeName('Pilgrim lamp'))?.geometry;
  if(!geo)return;
  const lantern=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  lantern.name='Elias • road lantern';
  const fire=new T.Sprite(new T.SpriteMaterial({
    map:glowTex,color:0xff9328,transparent:true,opacity:.52,depthWrite:false,blending:T.AdditiveBlending
  }));
  fire.position.y=-.29;fire.scale.setScalar(.82);lantern.add(fire);
  const pool=new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.MeshBasicMaterial({
    map:glowTex,color:0xffac53,transparent:true,opacity:.41,depthWrite:false,blending:T.AdditiveBlending
  }));
  pool.rotation.x=-Math.PI/2;
  lantern.visible=pool.visible=false;
  path.add(lantern,pool);
  const hand=new T.Vector3();
  const along=new T.Vector3();
  let lastZ,lastTime,lean=0;
  path.userData.lampTick=(wrist,t,gentle,set)=>{
    lantern.visible=pool.visible=!!wrist;
    if(!wrist){lastZ=undefined;lean=0;return}
    palmWorld(wrist,hand);
    // The iron crossbar is modelled 5 mm below the lamp origin.
    hand.y+=.005;
    // The bail follows the hand while the base hangs under gravity.
    const dz=lastZ==null?0:hand.z-lastZ;
    const dt=t-lastTime;
    if(gentle||lastZ==null||dt>=.15)lean=0;
    else if(dt>0)lean=T.MathUtils.lerp(lean,T.MathUtils.clamp(dz/dt*.067,-.21,.21),1-Math.exp(-11*dt));
    lastTime=t;
    along.set(1,0,0).transformDirection(wrist.matrixWorld);
    lastZ=hand.z;
    lantern.position.copy(hand);
    lantern.rotation.set(lean,Math.atan2(-along.z,along.x),0,'XYZ');
    if(set){
      // Stand the base in the dust beside him; the glow goes down with it.
      geo.boundingBox||geo.computeBoundingBox();
      hand.set(set.rest.x,set.rest.y-geo.boundingBox.min.y,set.rest.z);
      lantern.position.lerp(hand,set.lantern);
      lantern.rotation.x*=1-set.lantern;
      // Once it stands, his wrist no longer turns it.
      const yaw=lantern.rotation.y;
      lantern.rotation.y-=Math.atan2(Math.sin(yaw),Math.cos(yaw))*set.lantern;
      hand.copy(lantern.position);
    }
    pool.position.set(hand.x,terrain(hand.x*16,hand.z*16)+soleHeight(hand.x,hand.z)+.014,hand.z);
    fire.material.opacity=gentle?.52:.52+.041*Math.sin(9*t)+.028*Math.sin(17*t);
  };
}
function understory(border,cottage,terrain,frost,path,glowTex,wet){
  const wind={value:0};
  woodlandKit??=new GLTFLoader().loadAsync(new URL('../../models/eclipse/woodland.glb',import.meta.url).href)
    .then(({scene})=>scene).catch(()=>{woodlandKit=null;return null});
  woodlandKit.then(kit=>{
    if(!kit)return;
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    snowcap(mat,frost,.69);
    const dust=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>'eclipse-understory-2';
    mat.onBeforeCompile=shader=>{
      dust(shader);
      shader.uniforms.windPhase=wind;
      shader.vertexShader='uniform float windPhase; attribute float bend; varying float vLeaf;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vLeaf=bend;
        vec3 foot=instanceMatrix[3].xyz;
        float gust=sin(windPhase*1.87+foot.z*1.9)+.32*sin(windPhase*3.9+foot.x*4.);
        transformed.x+=.025*gust*bend*bend;
      `);
      // Low light passes through the upper fronds. Shadowed leaves stay dark.
      shader.fragmentShader='varying float vLeaf;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        #if NUM_DIR_LIGHTS > 0
          float throughFrond=max(0.,dot(-directionalLights[0].direction,geometryViewDir));
          outgoingLight+=directLight.color*diffuseColor.rgb*RECIPROCAL_PI*vec3(.32,.25,.08)*throughFrond*throughFrond*vLeaf*(1.-uFrost);
        #endif
        #include <opaque_fragment>`);
      if(wet)wetLeaves(shader,wet,reflection,'vLeaf');
    };
    const stamp=new T.Object3D(),tint=new T.Color();
    function batch(name,plants,parent=border){
      if(parent===border){
        // Shift the verge around the five work paths instead of placing
        // roots, branches and ferns across their mouths.
        plants=plants.flatMap(([x,z,s,a])=>{
          const r=Math.min(.36,.22*s);
          for(const dz of [0,-.44,.44,-.86,.86]){
            if(!workLane(x,z+dz,.29+r)&&!forestHit(x,z+dz,r))return [[x,z+dz,s,a]];
          }
          return [];
        });
      }
      const geometry=kit.getObjectByName(T.PropertyBinding.sanitizeNodeName(name))?.geometry;
      if(!geometry)return;
      if(!geometry.attributes.bend){
        const p=geometry.attributes.position,weights=new Float32Array(p.count);
        const root=name==='Glazed posy' ? .48 : .06;
        if(name!=='Mossy roots'&&name!=='Beech spur'&&name!=='Windfall')for(let i=0;i<p.count;i++)weights[i]=T.MathUtils.clamp((p.getY(i)-root)*3.1,0,1);
        geometry.setAttribute('bend',new T.BufferAttribute(weights,1));
        if(name!=='Mossy roots'&&name!=='Beech spur'&&name!=='Windfall'&&name!=='Glazed posy')rootTone(geometry);
      }
      const bed=new T.InstancedMesh(geometry,mat,plants.length);
      bed.name=name;bed.receiveShadow=true;
      plants.forEach(([x,z,s,a],i)=>{
        stamp.position.set(x,parent===border?terrain(x*16,z*16):0,z);
        if(parent===border&&(name==='Beech spur'||name==='Windfall'||name==='Mossy roots')){
          const slopeX=(terrain((x+.34)*16,z*16)-terrain((x-.34)*16,z*16))/.68;
          const slopeZ=(terrain(x*16,(z+.34)*16)-terrain(x*16,(z-.34)*16))/.68;
          stamp.rotation.set(-Math.atan(slopeZ),a,Math.atan(slopeX),'ZXY');
        }else stamp.rotation.set(0,a,0);
        stamp.scale.setScalar(s);
        stamp.updateMatrix();
        bed.setMatrixAt(i,stamp.matrix);
        bed.setColorAt(i,tint.setRGB(1-.09*(i%3),.98-.06*(i%2),.82+.09*(i%4)));
      });
      bed.computeBoundingSphere();
      parent.add(bed);
    }
    // Alternate the two banks. Do not surround the practice post, the
    // lamp's plinth or Iven's feet with a ring of identical plants.
    const ferns=[],roots=[],stars=[];
    for(const [dx,z,a,s] of [
      [-1.14,202.35,2.3,.86],[2.22,203.24,.3,1.1],[-1.47,204.08,-1.1,1.17],
      [1.2,204.82,-.3,.9],[-1.26,206.81,2,1],[-1.45,208.75,.7,1.26],
      [1.28,209.84,-1.3,.94],[-1.27,211.43,2.9,.94],[1.17,212.21,.15,.81],
      [-1.3,213.15,.4,1.22],[1.42,214.19,.16,1.08],[-1.13,215.22,2.3,.81]
    ]){
      ferns.push([440.55+dx,z,s*1.13,a]);
      if(s>.92)roots.push([440.55+dx*1.14,z+.22,s,dx>0?.77:3.91]);
      stars.push([440.55+dx*.91,z-.35,.64+.17*s,a*3]);
    }
    // Sheltered pockets beside the meadow trail: mature fronds in the shade,
    // with smaller crowns and starflowers toward the open grass.
    for(const [x,z,angle] of [[434,240,.6],[443,244,2.3],[435,251,4.1],[443,253,1.2]]){
      ferns.push([x,z,1.12,angle],[x+.43,z+.31,.67,angle+2]);
      stars.push([x-.48,z+.37,.63,angle+1],[x-.82,z+.28,.49,angle+3]);
    }
    handLamp(path,kit,terrain,glowTex);
    const sedges=[],spurs=[];
    for(const [side,z,s,a] of [[-1,203.72,.96,.24],[1,205.2,.93,-.38],[-1,207.32,1.13,-.24],
      [1,209.13,1.04,.32],[-1,211.39,1.17,-.28],[1,213.47,1.13,.38],[-1,214.97,1.06,.31],[1,217.6,.92,.23]]){
      spurs.push([trailX(z)+side*(s+.24),z,s,side>0?Math.PI+a:a]);
    }
    for(let i=0;i<61;i++){
      const side=i%2?1:-1,z=202.2+i*.275+.22*Math.sin(i*2.23);
      const bank=.97+.29*Math.sin(z*1.9+side)+.16*Math.sin(3.47*i);
      if(Math.abs(z-210.5)<.49&&side<0||Math.abs(z-206)<.55&&side>0)continue;
      sedges.push([trailX(z)+side*bank,z,.48+.56*bank+.24*Math.cos(i*1.6),i*2.4]);
    }
    const windfall=[];
    for(const [z,offset,scale,a] of [[203.13,.77,.85,1.26],[204.63,-.64,.91,-.52],
      [207.47,.59,.71,1.16],[208.6,-.83,1.24,2.14],[211.91,.81,.89,-.31],
      [213.82,-.71,.97,1.2],[215.19,.75,.88,2.21],[217.91,-.85,1.16,.42]]){
      windfall.push([trailX(z)+offset,z,scale,a]);
    }
    batch('Windfall',windfall);
    batch('Beech spur',spurs);
    batch('Wood sedge',sedges);
    batch('Shield fern',ferns);
    batch('Mossy roots',roots);
    batch('Winter stars',stars);
    // Keep the pots parented to the house so they fade with its walls.
    batch('Glazed posy',[[-1.17,2.045,.91,-.25],[1.17,2.015,1.06,.18]],cottage);
  });
  return (t,gentle)=>{wind.value=gentle?0:t};
}

// Pack the five worn approaches into the road mesh. World UVs line up
// through the junctions. Buried ends let the terrain close over each rut.
function workPaths(bed,terrain){
  const lane=[...bed.attributes.lane.array];
  const positions=[...bed.attributes.position.array],uv=[...bed.attributes.uv.array];
  const colors=[...bed.attributes.color.array],indices=[...bed.index.array];
  const col=new T.Color();
  for(const [x,z] of Object.values(stations)){
    const start=positions.length/3,side=Math.sign(x-440.5);
    for(let j=0;j<=12;j++){
      const t=j/12,turn=Math.max(0,(t-.68)/.32);
      const [u,v]=approach(x,z,t);
      for(let i=0;i<7;i++){
        const across=(i-3)/3,edge=Math.abs(across);
        const px=u+side*turn*across*.42;
        const pz=v+across*(.397+.066*Math.cos(u*8+z)+.051*Math.sin(i+v*7));
        const h=.021-.048*edge**6-.044*(1-t)**12-.05*t**12;
        positions.push(px,terrain(px*16,pz*16)+h,pz);
        uv.push(px*.47,pz*.47);lane.push(across);
        col.setHex(edge===1?0x477051:edge>.5?0x715539:0x99613e)
          .multiplyScalar(.86+.19*Math.sin(px*24+pz*18));
        colors.push(col.r,col.g,col.b);
        if(j===12||i===6)continue;
        const a=start+j*7+i;
        if(side>0)indices.push(a,a+1,a+7,a+1,a+8,a+7);
        else indices.push(a,a+7,a+1,a+1,a+7,a+8);
      }
    }
  }
  // Pack the bridleway into the existing soil draw. A sunken centre seam
  // leaves two worn strips, with the margins tucked into the grass.
  const base=positions.length/3;
  for(let j=0;j<=112;j++){
    const x=444+j*.25;
    const middle=deerPath(x)+.13*Math.sin(j*.22);
    for(let i=0;i<9;i++){
      const u=(i-4)*.25,edge=Math.abs(u);
      const z=middle+u*(.85+.11*Math.sin(j*.36)+.045*Math.cos(j*2.3+i));
      const height=.039-.12*edge**6-.075*Math.max(0,1-Math.min(j,112-j)/4);
      positions.push(x,terrain(x*16,z*16)+height,z);
      uv.push(x*.54,z*.54);lane.push(u);
      col.setHex(edge>.74?0x6c693b:edge<.2?0x80613d:0xad7951)
        .multiplyScalar(.87+.12*Math.sin(j*4.73+i*17));
      colors.push(col.r,col.g,col.b);
      if(i&&j){
        const a=base+j*9+i;
        indices.push(a-10,a-9,a,a-10,a,a-1);
      }
    }
  }
  troddenBed(terrain,positions,uv,colors,lane,indices);
  bed.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  bed.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  bed.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  bed.setAttribute('lane',new T.Float32BufferAttribute(lane,1));
  bed.deleteAttribute('normal');
  bed.setIndex(indices);
}

// Per-pixel wear for the worn lanes: a trodden crown, damp shoulders, bedded
// pebbles and leaf drifts. Jittered cells stay inside their own square, so
// each layer costs one hash. Snow fades all of it. Distance drops only stones
// and leaves; the broad wear stays, filtered by the loam mipmaps.
function wornTrail(material,finishLane){
  const snow=material.onBeforeCompile;
  material.customProgramCacheKey=()=>'keeper-worn-trail-2';
  material.onBeforeCompile=s=>{
    snow(s);
    s.vertexShader='attribute float lane; varying vec3 vTrail;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vTrail=vec3(position.xz-vec2(440.,210.),lane);`);
    s.fragmentShader=`varying vec3 vTrail;
      ${gravelShader}
      // One rotated leaf or stone per cell, with its shadow cast down-light.
      void trailBit(inout vec3 ground,vec2 p,float size,float density,float soft,bool leaf){
        vec2 q=p/size,cell=floor(q);
        vec4 h=stoneSeed(cell);
        if(h.x>=density)return;
        vec2 shape=leaf?vec2(.36,.17+.06*h.z):vec2(.18+.16*h.y,.14+.11*h.z)*(.45+.85*h.w*h.w);
        // Stones roam as far as their size allows, so no grid shows.
        vec2 d=fract(q)-.5-(leaf?(h.yz-.5)*.16:(fract(h.zy*17.31)-.5)*2.*max(0.,.43-max(shape.x,shape.y)));
        float a=h.w*6.283,c=cos(a),n=sin(a);
        vec2 r=mat2(c,-n,n,c)*d;
        float buried=leaf?0.:fract(h.y*23.7);
        vec2 cut=r/shape;
        float facet=dot(cut,vec2(.91,.54));
        float reach=leaf?length(cut)+abs(r.x)*.7:max(length(cut)*.91,max(abs(cut.y)*1.11,abs(facet+.12)));
        float cover=1.-smoothstep(1.-soft,1.+soft,reach);
        vec2 shadeUV=mat2(c,-n,n,c)*(d-vec2(.07,.09));
        float shadow=(1.-smoothstep(.8,1.35,length(shadeUV/shape)))*(1.-cover);
        ground*=1.-(leaf?.34:.46*(1.-buried))*shadow;
        if(cover<=0.)return;
        vec3 tint;
        if(leaf){
          tint=mix(vec3(.19,.055,.018),vec3(.52,.25,.045),h.y);
          if(h.z>.76)tint=vec3(.11,.078,.038);
          // Midrib and a curled, paler rim.
          tint*=(.78+.22*smoothstep(.008,.035,abs(r.y)))*(.9+.34*smoothstep(.45,1.,reach));
        }else{
          float shade=fract(h.z*13.9);
          tint=mix(vec3(.11,.095,.08),vec3(.37,.31,.23),h.y);
          if(shade>.8)tint=vec3(.48,.44,.36);
          else if(shade<.2)tint=vec3(.12,.125,.13);
          tint*=clamp(1.-1.5*dot(d,vec2(.6,.8)),.55,1.45);
          tint=mix(tint,ground,buried*.48);
        }
        ground=mix(ground,tint,cover);
      }\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec4 rut=vec4(0.);
      if(uFrost<1.){
        vec2 p=vTrail.xy;
        float grit=texture2D(map,p*1.7+.37).g, broad=texture2D(map,p.yx*.14+.11).g;
        // Long worn stretches, and shoulders that wander in and out.
        float stretch=gravelDrift(p*vec2(.9,.55)+19.);
        float ragged=gravelDrift(p*2.3+5.)-.5;
        float side=abs(vTrail.z)+(broad-.59)*.55+(grit-.59)*.3+ragged*.3;
        float polished=smoothstep(.48,.76,stretch);
        float pixel=length(fwidth(p));
        float near=1.-smoothstep(.05,.13,pixel), open=1.-uFrost;
        float crown=1.-smoothstep(.05,.48,side);
        float damp=smoothstep(.28,.66,side)*(1.-smoothstep(.82,1.,side));
        damp=max(damp,crown*(1.-smoothstep(.45,.56,broad)));
        vec3 ground=diffuseColor.rgb*mix(.55,1.45,smoothstep(.3,.85,grit));
        ground=mix(ground,diffuseColor.rgb*vec3(1.2,1.16,1.08),crown*(.3+.7*polished));
        ground*=mix(vec3(1.),vec3(.74,.75,.78),(1.-smoothstep(.2,.5,stretch))*(1.-crown*.5));
        ground*=mix(vec3(1.),vec3(.5,.55,.64),damp);
        if(near>0.){
          vec3 bits=ground;
          // Pale fines settle where the gravel drifts.
          float soft=clamp(pixel*16.,.06,.6);
          // Heaps and negative space. Boots sweep the polished crown clear.
          float heap=smoothstep(.36,.72,gravelDrift(p*1.9+43.)+ragged*.35);
          float swept=1.-.85*crown*polished;
          bits*=mix(vec3(1.),vec3(1.3,1.27,1.22),heap*swept);
          float spill=smoothstep(.25,.62,side)*(1.-smoothstep(.9,1.08,side));
          trailBit(bits,p+.031,.25,(.1+.36*spill)*heap*swept,soft*.6,false);
          trailBit(bits,p*mat2(.92,-.39,.39,.92),.14,(.015+.82*heap)*swept,soft,false);
          trailBit(bits,p+vec2(.047,.081),.061,(.04+.66*heap)*(.35+.65*swept),min(.7,soft*1.8),false);
          float drift=smoothstep(.3,.72,side)*(.55+.9*smoothstep(.48,.68,broad));
          trailBit(bits,p,.19,drift*.9,soft*.7,true);
          trailBit(bits,p*mat2(.8,-.6,.6,.8)+.093,.16,drift*.65+.025,soft*.8,true);
          ground=mix(ground,bits,near);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,ground,open);
        // Collect in hollows alongside the polished crown. Keep the
        // broken outer edge and the high flecks of gravel above water.
        rut=vec4(.24*damp-.39*stretch-.16*ragged-.19*(grit-.54),grit,broad,1.-smoothstep(.68,1.,side));
      }`);
    finishLane?.(s);
  };
}

// A low bed below the ward stones closes green slivers between joints.
// Petals along the verge share a single geometry and material per district.
function verge(terrain,city,frost,finishLane){
  const group=new T.Group();
  group.userData.path=true;
  {
    const bed=new T.PlaneGeometry(city?4.64:2.74,city?15.7:17.2,city?7:12,city?32:68).rotateX(-Math.PI/2);
    const p=bed.attributes.position;
    const soil=city?null:new T.BufferAttribute(new Float32Array(p.count*3),3);
    const lane=city?null:new T.BufferAttribute(new Float32Array(p.count),1);
    const earth=new T.Color();
    for(let i=0;i<p.count;i++){
      const z=(city?200.27:210.42)+p.getZ(i);
      const u=p.getX(i),side=Math.sign(u),edge=Math.abs(u)/1.37;
      // Sink the ragged outer edge under the turf. Shade the damp hollows
      // between slabs and leave a warmer ribbon of earth at the shoulder.
      const wear=.086*Math.sin(z*4.7+side)+.068*Math.cos(z*11.3+side*2);
      // Draw the south end in to meet the footpath to the ford.
      const taper=city?1:1-.38*T.MathUtils.smoothstep(z,216.6,219.02);
      const x=city?416.58+u:trailX(z)+u*(.84+.095*Math.sin(z*1.63)+edge*wear)*taper;
      p.setXYZ(i,x,terrain(x*16,z*16)+(city ? .012:.009),z);
      if(!city){
        p.setY(i,p.getY(i)+.008*(1-edge)-.041*edge**12);
        bed.attributes.uv.setXY(i,x*.47,z*.47);
        earth.setHex(edge>.9?0x338c65:edge>.77?0x517351:edge>.57?0x68492d:0xa26f47)
          .multiplyScalar(.87+.21*Math.sin(x*21+z*14)+wear);
        // Boots polish the crown of the road. Cool damp pockets settle
        // against the turf where the path bends below the red post.
        const tread=Math.abs(u-.14*Math.sin(z*1.31));
        const worn=1-T.MathUtils.smoothstep(tread,.04,.55);
        const damp=T.MathUtils.smoothstep(edge,.32,.76)*(.5+.5*Math.sin(z*2.8+side));
        earth.r*=1+.28*worn-.36*damp;
        earth.g*=1+.31*worn-.21*damp;
        earth.b*=1+.23*worn;
        soil.setXYZ(i,earth.r,earth.g,earth.b);
        lane.setX(i,u/1.37);
      }
    }
    if(soil){bed.setAttribute('color',soil);bed.setAttribute('lane',lane);workPaths(bed,terrain)}
    bed.computeVertexNormals();
    const joints=new T.Mesh(bed,new T.MeshLambertMaterial({color:city?0x50443f:0xffffff,vertexColors:!city,map:city?null:swatch('loam')}));
    if(!city){
      joints.name='Keeper paths';
      snowcap(joints.material,frost,.54);
      wornTrail(joints.material,finishLane);
    }
    joints.receiveShadow=true;
    group.add(joints);
    if(!city){
      const detail=troddenDetail(terrain);
      snowcap(detail.material,frost,.6);
      group.add(detail);
    }
  }
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,.04,-1,-.55,0,.11,0,.09,.28,.55,0,.11,0,.23,1],3));
  leaf.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);leaf.computeVertexNormals();
  // Eddy the loose petals into catches against roots. Longer russet
  // leaves mark last year's leaf mould below the fresh cherry fall.
  const count=city?76:306;
  const litter=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),count);
  const obj=new T.Object3D(),col=new T.Color();
  let seed=city?197:607;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<count;i++){
    if(!city&&i>=112){
      const drift=(i-112)%13,az=drift*2.4;
      const z=202.75+drift*1.23+.28*Math.cos(az)+(random()+random()-1)*.94;
      const side=Math.sin(az+.4)<0?-1:1;
      const x=trailX(z)+side*(.73+.16*Math.sin(az*2.14)+(random()+random()-1)*.46);
      obj.position.set(x,terrain(x*16,z*16)+.019+random()*.013,z);
      const scale=.034+.052*random();
      obj.scale.set(scale,scale*1.3,scale*(1+random()*.6));
      obj.rotation.set(.056*Math.sin(i*4),az+random()*3.4,.13*Math.cos(i*4));
      obj.updateMatrix();litter.setMatrixAt(i,obj.matrix);
      col.setHex([0x99502b,0xb7813d,0xa95926,0x86452c,0xce913d,0xe49293][i%6]);
      litter.setColorAt(i,col.multiplyScalar(.56+.44*random()));
      continue;
    }
    const z=(city?193:202.5)+random()*(city?14:16.8);
    const edge=(i%2?1:-1)*(city?2.02:.88);
    const x=(city?416.5:440.5)+edge*(random()<.23?random():.86+.37*random());
    obj.position.set(x,terrain(x*16,z*16)+(city ? .044:.039),z);
    obj.scale.setScalar(.026+.041*random());
    obj.rotation.y=random()*Math.PI*2;
    obj.updateMatrix();litter.setMatrixAt(i,obj.matrix);
    col.set(city?(i%2?0xda843d:0xbba147):(i%3?0xf199b4:0xffc2c8));
    litter.setColorAt(i,col.multiplyScalar(.46+.48*random()));
  }
  litter.receiveShadow=true;
  group.add(litter);
  return group;
}
// All visible repairs follow the existing quest cursor, including after reload.
// The older offline meshes may lack any of the separately named pieces.
function foundry(){
  const verts=[],colors=[],normals=[],paint=new T.Color();
  function cast(g,tint,x=0,y=0,z=0){
    const {position:p,normal:n}=g.attributes;
    paint.setHex(tint);
    for(let i=0;i<(g.index||p).count;i++){
      const j=g.index?g.index.getX(i):i;
      verts.push(x+p.getX(j),y+p.getY(j),z+p.getZ(j));
      normals.push(n.getX(j),n.getY(j),n.getZ(j));
      colors.push(paint.r,paint.g,paint.b);
    }
    g.dispose();
  }
  function finish(){
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',verts],['normal',normals],['color',colors]]){
      g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      data.length=0;
    }
    return g;
  }
  return {cast,finish};
}

// Visible through the door only. Keep the whole little orrery or fire
// in one draw and move the batch without rebuilding geometry or lights.
function doorDetail(scene,name){
  if(name==='infirmary')return;
  const {cast,finish}=foundry();
  if(name==='college'){
    cast(new T.IcosahedronGeometry(.116,1),0xffde57);
    for(const a of [-.71,.52,1.22])
      cast(new T.TorusGeometry(.314,.012,4,32).rotateX(a).rotateZ(.56),0xf9b54d);
    cast(new T.IcosahedronGeometry(.038,0),0xc1d5ff,.265,.16,0);
  }else{
    for(let j=-2;j<=2;j++){
      const h=[.22,.38,.47,.26,.31][j+2],x=j*.105;
      for(let i=0;i<3;i++){
        const g=new T.ConeGeometry(.102-i*.027,h*(1-i*.21),6,4);
        const p=g.attributes.position;
        for(let k=0;k<p.count;k++)p.setX(k,p.getX(k)+.043*Math.sin(p.getY(k)*15+j));
        cast(g,[0xe35b1b,0xffab28,0xffed79][i],x,h*(1-i*.21)*.5,i*.042);
      }
    }
  }
  const detail=new T.Mesh(finish(),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  detail.name='Through the door';
  if(name==='college')detail.position.set(0,1.36,.92);
  else detail.position.set(0,name==='arlen'?.58:.71,.54);
  detail.visible=false;
  scene.add(detail);
  return detail;
}

// The same eight rays are stamped on the blanket bell. Keep all fixed
// hardware, wood and foliage in one vertex-coloured draw.
function keeperDoor(scene,glowTex){
  const {cast,finish}=foundry();
  const iron=0x362939,gilt=0xeab25f,patina=0x956040,leaf=0x326053;
  function ring(x,y,z,r,t,c){
    cast(new T.TorusGeometry(r,t,6,32),c,x,y,z);
  }
  function nail(x,y,z,r=.022){
    cast(new T.IcosahedronGeometry(r,0),gilt,x,y,z);
  }
  function line(points,r,c){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    cast(new T.TubeGeometry(path,points.length*2,r,5),c);
  }
  // Wrought strap hinges with split scroll ends and rivet heads.
  for(const y of [.63,1.62]){
    cast(new T.BoxGeometry(.51,.05,.043),iron,-.425,y,1.876);
    cast(new T.CylinderGeometry(.033,.033,.18,10),patina,-.65,y,1.9);
    for(const s of [-1,1]){
      line([[-.47,y,1.9],[-.32,y+s*.055,1.9],[-.21,y+s*.111,1.9],[-.17,y+s*.075,1.9],[-.21,y+s*.06,1.9]],.012,iron);
    }
    for(const x of [-.57,-.43,-.26])nail(x,y,1.907);
  }
  // Sun escutcheon and hanging ring pull.
  cast(new T.CylinderGeometry(.16,.16,.058,24).rotateX(Math.PI/2),iron,0,1.36,1.893);
  ring(0,1.36,1.93,.143,.012,gilt);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    cast(new T.OctahedronGeometry(1).scale(.029,.068,.018).rotateZ(-a),gilt,.078*Math.sin(a),1.36+.078*Math.cos(a),1.93);
  }
  nail(0,1.36,1.95,.053);
  ring(0,1.246,1.975,.109,.017,patina);
  ring(.395,1.02,1.866,.102,.016,iron);
  const latch=new T.Mesh(finish(),new T.MeshStandardMaterial({vertexColors:true,roughness:.56}));
  latch.name='Keeper latch';scene.add(latch);
  // The roof lantern has a cage and guard rails, even when the fire dies.
  for(const y of [2.235,2.41,2.585]){
    cast(new T.CylinderGeometry(.156,.156,.023,6),iron,0,y,2.34);
  }
  for(const s of [-1,1]){
    cast(new T.BoxGeometry(.025,.37,.027),iron,s*.119,2.41,2.414);
    for(let i=0;i<2;i++){
      cast(new T.BoxGeometry(.016,.285,.018).rotateZ(.926*s),iron,0,2.323+i*.175,2.483);
    }
    // Damp moss follows the pitch of the bargeboards. Deterministic patches
    // leave the central lantern, the winter pitch patch and the sill readable.
    for(let i=0;i<28;i++){
      const x=.19+i*.105,y=4.84-.82*x;
      const damp=.5+.26*Math.sin(i*.87+s)+.23*Math.sin(i*1.29);
      if(damp<.24)continue;
      cast(new T.IcosahedronGeometry(1,0).scale(.184,.03+.107*damp,.16).rotateZ(-s*.686),
        damp>.62?0x506338:0x324831,s*x,y,2.256);
      if(damp>.52){
        cast(new T.IcosahedronGeometry(1,0).scale(.088,.068,.096),0x809249,s*x,y+.025,2.365);
        const length=.16+damp*.29;
        line([[s*x,y,2.37],[s*(x+.045),y-.12,2.39],[s*x,y-length,2.4]],.012,leaf);
        for(let j=0;j<5;j++){
          const dir=j%2?-1:1;
          cast(new T.OctahedronGeometry(1).scale(.044,.082,.016).rotateZ(dir*.66),
            j%2?0x647235:0x3c643e,s*x+.035*dir,y-.065-length*j*.21,2.413);
        }
      }
    }
    // A store of split logs under each deep eave. Rings are separate end
    // grain, with uneven radii and setbacks so the stack reads in profile.
    for(let row=0;row<3;row++)for(let j=0;j<4-row;j++){
      const x=s*(1.65+.199*(j+row*.5)),y=.165+row*.171,z=1.91+.045*Math.cos(row+j*3+s);
      cast(new T.CylinderGeometry(.1,.104,.39,9).rotateX(Math.PI/2),row%2?0x4f3029:0x623724,x,y,z);
      cast(new T.CircleGeometry(.081,9),0xbd8150,x,y,z+.198);
      cast(new T.CircleGeometry(.044,8),0x956039,x+.009,y,z+.2);
    }
    // Trailing ivy curls over the window boxes and up the corner posts.
    for(let k=0;k<3;k++){
      const x=s*(1.34+.34*k),drop=[.29,.55,.38][k];
      const vine=u=>[x+.052*Math.sin(6*u+k),1.05-drop*u,2.035+.041*Math.sin(Math.PI*u)];
      line([0,.25,.5,.75,1].map(vine),.009,leaf);
      for(let j=0;j<8;j++){
        const [px,py,pz]=vine(j/8),dir=j%2?1:-1;
        cast(new T.OctahedronGeometry(1).scale(.043,.073,.019).rotateZ(dir*.82),[leaf,0x508154,0x82994a][(j+k)%3],px+dir*.037,py-.03,pz);
      }
    }
  }
  // Lived-in things by the step, clear of the door and the path.
  const oak=0x8a5c3c,straw=0xc79a55,leather=0x5b3426;
  // Water pail with two hoops and a rope bail, on the top step.
  cast(new T.CylinderGeometry(.13,.105,.23,10),oak,.56,.375,1.99);
  for(const [y,r] of [[.31,.115],[.45,.13]])cast(new T.TorusGeometry(r,.012,5,16).rotateX(Math.PI/2),iron,.56,y,1.99);
  cast(new T.CircleGeometry(.115,12).rotateX(-Math.PI/2),0x537f94,.56,.493,1.99);
  line([[.43,.46,1.99],[.47,.59,2.03],[.56,.63,2.05],[.65,.59,2.03],[.69,.46,1.99]],.01,straw);
  // Birch broom resting against the right door post.
  line([[.83,.46,2.03],[.76,1.22,1.87]],.018,oak);
  for(let i=0;i<11;i++){
    const a=i*2.4,r=.035+.045*(i%3)/2;
    line([[.83,.49,2.02],[.84+Math.sin(a)*r,.27,2.04+Math.cos(a)*r*.7]],.008,i%2?straw:0x8d6535);
  }
  cast(new T.TorusGeometry(.033,.009,5,12).rotateX(Math.PI/2),iron,.828,.47,2.026);
  // One grown pair and one small pair, toes to the path.
  for(const [x,s] of [[-.84,1],[-.73,1],[-.53,.7],[-.45,.7]]){
    cast(new T.CircleGeometry(.032*s,8).rotateX(-Math.PI/2),0x25181a,x,.26+.171*s,1.95);
    cast(new T.CylinderGeometry(.04,.046,.15,8).scale(s,s,s),leather,x,.26+.095*s,1.95);
    cast(new T.SphereGeometry(.05,8,5).scale(s,.75*s,1.55*s),leather,x,.26+.036*s,1.95+.045*s);
    cast(new T.TorusGeometry(.042,.009,5,10).rotateX(Math.PI/2).scale(s,s,s),0xc0915f,x,.26+.17*s,1.95);
  }
  // Keep the hatchet in the west woodpile, behind the walkable edge.
  cast(new T.BoxGeometry(.085,.142,.044).rotateZ(-.61),0x94a0a6,-1.87,.62,1.954);
  line([[-1.91,.64,1.95],[-2.19,.806,1.955]],.019,0xb4844f);
  for(let i=0;i<3;i++)line([[-2.09-i*.03,.747+i*.018,1.955],
    [-2.111-i*.03,.76+i*.018,1.955]],.022,leather);

  const hardware=new T.Mesh(finish(),new T.MeshStandardMaterial({vertexColors:true,roughness:.56}));
  hardware.name='Veyr cottage • keeper ironwork';scene.add(hardware);
  // Thin drifting woodsmoke. One batch, no per-frame particle creation.
  const smoke=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:glowTex,color:0xc8bdd4,transparent:true,depthWrite:false,opacity:.135,side:T.DoubleSide
  }),9);
  smoke.name='Veyr cottage • hearth smoke';
  smoke.position.set(1.64,5.23,-.6);
  smoke.boundingSphere=new T.Sphere(new T.Vector3(-.8,1,0),2.6);
  smoke.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(smoke);
  const puff=new T.Object3D();
  let still=false;
  return (lit,t,calm)=>{
    smoke.visible=lit;
    if(!lit||!scene.visible||calm&&still)return;
    still=calm;
    for(let i=0;i<smoke.count;i++){
      const u=(i/smoke.count+(calm?0:t*.184))%1;
      puff.position.set(-1.85*u*u+.11*Math.sin(9*u),2.47*u,.1*Math.sin(i));
      puff.rotation.set(0,.57*Math.sin(i),u*2);
      puff.scale.setScalar((.57+1.36*u)*(1-T.MathUtils.smoothstep(u,.68,1)));
      puff.updateMatrix();smoke.setMatrixAt(i,puff.matrix);
    }
    smoke.instanceMatrix.needsUpdate=true;
  };
}

// The ring pull is the anchor for the same eight-point binding Elias
// draws indoors. A broken outer arc drains down the planks after the reply.
function doorWard(scene){
  const root=new T.Group();
  root.name='Binding on the cottage door';
  scene.add(root);
  const ink=[],gold=[],marks=[];
  function band(target,x,y,u,v,width,tip=width){
    const d=Math.hypot(u-x,v-y)||1,ox=(v-y)/d,oy=(x-u)/d;
    const a=[x+ox*width,y+oy*width,0],b=[x-ox*width,y-oy*width,0];
    const c=[u+ox*tip,v+oy*tip,0],e=[u-ox*tip,v-oy*tip,0];
    target.push(...a,...b,...c,...b,...e,...c);
  }
  // Keep cracks below the sill, where an escaping child passes the window.
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      let x=s*(.15+.36*j),y=.14;
      for(let i=0;i<8;i++){
        const a=11*j+17*i+3*s;
        const u=x+s*(.08*Math.sin(a)+.013),v=y+(.13+.033*Math.cos(a*3))*(j>=2?.76:1.2);
        band(ink,x,y,u,v,.012*(9-i),.011*(8-i));
        if(i%2)band(ink,u,v,u+.18*s*Math.cos(a),v+.19,.025,.001);
        if(i>2&&j<2)band(gold,x,y,u,v,.007,.004);
        x=u;y=v;
      }
    }
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    function spoke(r,b=0){return [r*Math.sin(a+b),1.36+r*Math.cos(a+b)]}
    for(const s of [-1,1]){
      band(marks,...spoke(.22),...spoke(.337,s*.145),.008);
      band(marks,...spoke(.337,s*.145),...spoke(.55),.009,.002);
      band(marks,...spoke(.57),...spoke(.65),.012,0);
    }
    for(let k=0;k<9;k++){
      const t=k*.074;
      for(const r of [.421,.463])band(marks,...spoke(r,t+.05),...spoke(r,t+.126),.006);
    }
  }
  function plane(data,col,z){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));
    m.position.z=z;root.add(m);
    return m;
  }
  plane(ink,0x130f20,1.862);
  const seam=plane(gold,0xffbe75,1.868);
  const seal=plane(marks,0xffdd87,1.921);
  seal.name='Keeper’s sun';
  const high=new T.Color(0xffeba1),low=new T.Color(0xb96937),char=new T.Color(0x281623);
  return (f,t,calm,fall)=>{
    const active=f.step===1&&!!f.seen?.measure||f.step===2&&!f.seen?.farewell&&!collapsedHome(f)&&(fall==null||fall<1.72);
    const scar=f.step>=2&&f.step<5;
    root.visible=active||scar;
    if(!root.visible)return;
    seal.visible=seam.visible=active;
    if(active){
      const strength=calm ? .78 : .65+.23*Math.sin(3*t)+.08*Math.sin(7*t);
      seal.material.color.copy(low).lerp(high,strength);
      // As the roof shears, draw the eight spokes back into the ring pull.
      // Restore the undamaged mark if an earlier checkpoint is loaded.
      const close=fall!=null&&!calm?fallEase(fall,1.22,1.72):0;
      seal.scale.setScalar(1-close);seal.position.y=1.36*close;
      if(fall!=null&&!calm)seal.material.color.multiplyScalar(1+3*fallEase(fall,.1,.85)).lerp(char,close);
      seam.material.color.copy(seal.material.color);
    }
  };
}

function dressHearth(scene,glowTex){
  const ward=doorWard(scene);
  const smoke=keeperDoor(scene,glowTex);
  const bell=scene.getObjectByName('DoorBell'),patch=scene.getObjectByName('PitchPatch');
  const soot=scene.getObjectByName('SootSun'),brace=scene.getObjectByName('StormBrace');
  let fire;
  scene.traverse(o=>{if(o.material?.name==='ffad33*'){fire=o.material;hearthGlass(o,true)}});
  // The exterior and the room share a story state, including on a cold
  // load between the window jump and the second pull at the birches.
  const sash=scene.getObjectByName('EscapeSash');
  if(sash){
    const hinge=new T.Group();
    hinge.name='East window hinge';
    hinge.position.set(2.103,1.5,1.79);
    sash.position.sub(hinge.position);
    hinge.add(sash);
    scene.add(hinge);
  }
  const amber=fire?.color.clone();
  const destroy=cottageFall(scene,glowTex);
  const windows=openCottageWindows(scene);
  windows(1);
  scene.userData.story=(f,t,calm,fall,visiting,storm,dt)=>{
    destroy(f,fall,calm);
    const n=f.winter?.index||0;
    if(sash){
      const c=f.child;
      const drill=c&&!c.done&&(
        c.practice?.beat===c.beat&&(c.practice?.stage==='open'||c.practice?.stage==='run')||
        c.dialogue?.beat===c.beat&&c.dialogue?.part==='return');
      sash.parent.rotation.y=drill||f.step>=2&&f.step<5?-1.42:0;
    }
    if(bell)bell.visible=f.step>=5;
    if(patch)patch.visible=n>=1;
    if(soot)soot.visible=f.step===5&&n===5;
    if(brace)brace.visible=f.step===5&&n>=7;
    scene.userData.firelight=f.step<2||f.step>=5;
    // A lamp may stay lit in the window of the empty cottage.
    smoke(scene.userData.firelight&&(f.step<2||visiting||f.step===5&&!f.away),t,calm);
    ward(f,t,calm,fall);
    // The room behind the glass goes cold with the hearth.
    windows(fall!=null?1-fallEase(fall,.93,calm?2.86:1.75):scene.userData.firelight?1:0,
      storm,calm?1:dt,!!sash?.parent.rotation.y||fall!=null);
    if(fire){
      // After the breach the fire stays out until the child comes home.
      const cold=f.step>=2&&f.step<5;
      // Reduced motion keeps the glass lit until the cut to the broken house.
      if(fall!=null&&!(calm&&fall<2)){
        const flash=calm?.42:fallEase(fall,0,.85);
        const power=1-fallEase(fall,.93,calm?2.86:1.75);
        fire.color.setHex(0x19304b).lerp(amber,power*flash);
        fire.emissiveIntensity=.035+power*flash*1.56;
        return;
      }
      if(cold&&fall==null)fire.color.setHex(0x19304b);
      else fire.color.copy(amber);
      fire.emissiveIntensity=cold&&fall==null ? .035 : calm ? .85 : .85+.044*Math.sin(t*3.2)+.027*Math.sin(t*7);
    }
  };
}

function dressPennants(scene,draft){
  const west=scene.getObjectByName('WestPennant'),east=scene.getObjectByName('EastPennant');
  const torn=scene.getObjectByName('TornPennant');
  if(!west||!east||!torn)return;

  const fold={value:0};
  const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  // Fold the free ends and their shadows together, pinned at the rail.
  fabric.onBeforeCompile=shadow.onBeforeCompile=shader=>{
    shader.uniforms.uBreeze=draft;
    shader.uniforms.uFold=fold;
    shader.vertexShader='uniform vec3 uBreeze; uniform float uFold;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      float hem=clamp((3.22-position.y)*.58,0.,1.);
      float pin=uFold*step(0.,position.x)*smoothstep(.42,1.,hem);
      transformed.x+=pin*(1.3-position.x)*.83;
      transformed.y+=pin*.33;
      transformed.z+=pin*.06;
      hem*=1.-pin;
      float beat=uBreeze.z*2.5+position.x*2.7-hem*4.;
      transformed.xz+=hem*hem*uBreeze.xy*(.24+.13*sin(beat));
      transformed.z+=hem*.055*sin(beat*.64)*length(uBreeze.xy);`);
  };
  // The wind shader skips the default prop fade. Keep its shadow whole,
  // but clear the sightline through the cloth when fighting under the rail.
  const breeze=fabric.onBeforeCompile;
  fabric.onBeforeCompile=shader=>{breeze(shader);patchFade(shader)};
  for(const flag of [west,east,torn]){
    flag.material=fabric;
    flag.customDepthMaterial=shadow;
    flag.geometry.computeBoundingSphere();
    flag.geometry.boundingSphere.radius+=.45;
  }
  scene.userData.story=(f,t,calm)=>{
    const w=f.winter;
    // The right-hand cloth comes off the bar for the loom. The blade
    // and its pedestal remain independent of the missing pennant.
    const mend=f.step===5&&w?.index===3;
    // The blanket run predates the child's walk. Winter replaces the cloth.
    fold.value=f.child?.said?.banner==='tuck'&&(f.child.done||!f.child.el)&&
      !mend&&(f.step<5||f.step===5&&(w?.index||0)<3)?1:0;
    torn.visible=mend&&!w.step;
    east.visible=!mend;

  };
}

// A curved decal follows the inner wall. Paint once, only on the read branch.
function rimLettering(name,warning){
  const plate=document.createElement('canvas');
  plate.width=plate.height=512;
  const ctx=plate.getContext('2d');
  ctx.translate(256,256);
  // A recessed band keeps the lamp reflection off the name. Bake it
  // into the same decal so the reading needs no extra light or mesh.
  const band=ctx.createRadialGradient(0,0,150,0,0,238);
  band.addColorStop(0,'rgba(39,17,13,0)');
  band.addColorStop(.15,'#3d2019');
  band.addColorStop(.53,'#241519');
  band.addColorStop(.86,'#482819');
  band.addColorStop(1,'rgba(46,19,9,0)');
  ctx.fillStyle=band;ctx.fillRect(-256,-256,512,512);
  ctx.strokeStyle='#b88550';ctx.lineWidth=3;
  for(const r of [158,229]){
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
  }
  ctx.textAlign='center';
  function scratch(words,radius,step,base){
    ctx.save();
    ctx.rotate(base-step*(words.length-1)/2);
    for(const letter of words){
      ctx.fillStyle='#482216';ctx.fillText(letter,2,-radius+2);
      ctx.fillStyle='#ffdf94';ctx.fillText(letter,0,-radius);
      ctx.rotate(step);
    }
    ctx.restore();
  }
  // The player supplied their name. Keep it as canvas text, including
  // combining accents, and fit each inscription to its own half-circle.
  const glyphs=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),s=>s.segment):Array.from(name);
  const step=Math.min(.202,2.52/Math.max(1,glyphs.length));
  ctx.font='italic bold '+Math.min(47,Math.floor(step*236))+'px Georgia,serif';
  scratch(glyphs,174,step,0);
  ctx.font='italic bold 38px Georgia,serif';
  scratch(warning+' · E',-204,-.12,0);
  for(const side of [-1,1]){
    ctx.fillStyle='#f5bb59';
    ctx.beginPath();ctx.moveTo(181*side,-19);ctx.lineTo(192*side,0);
    ctx.lineTo(181*side,19);ctx.lineTo(170*side,0);ctx.fill();
  }
  const ink=new T.CanvasTexture(plate);
  ink.colorSpace=T.SRGBColorSpace;
  const g=new T.RingGeometry(.045,.078,64,6);
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getY(i),r=Math.hypot(x,z);
    uv.setXY(i,.5+x/.156,.5+z/.156);
    p.setXYZ(i,x,-.078-(r-.045)*2.56,z);
  }
  const letters=new T.Mesh(g,new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false,side:T.DoubleSide}));
  letters.name='Elias • warning inside rim';
  return letters;
}

// Load the winter exchange only as the child reaches the coat errand.
let winterKit;
function winterGifts(){
  return winterKit??=new GLTFLoader().loadAsync(new URL('../../models/eclipse/winter-gifts.glb',import.meta.url).href)
    .then(({scene})=>{
      const parts=['RainWool','Willow','LoafLeft','LoafRight','LooseEnds','StarDarn'].map(k=>scene.getObjectByName(k)?.geometry);
      if(parts.some(g=>!g?.attributes.color))throw Error('Missing gift');
      return parts;
    }).catch(()=>{winterKit=null;return null});
}

// The baked beacon has both rolls fused to the board. Give each its own
// mesh so a traveller's portion stays behind even without the detail file.
function simpleGifts(){
  const {cast,finish}=foundry();
  cast(new T.BoxGeometry(.37,.02,.222),0x8f542e,0,.35,.31);
  cast(new T.BoxGeometry(.35,.008,.21),0xf2dbac,0,.364,.31);
  for(let i=-3;i<=3;i++)cast(new T.BoxGeometry(.012,.002,.21),0x993c43,i*.05,.369,.31);
  for(let i=-2;i<=2;i++)cast(new T.BoxGeometry(.35,.002,.011),0x993c43,0,.37,.31+i*.045);
  cast(new T.SphereGeometry(.012,8,5),0xe9965d,.067,.372,.407);
  const tray=finish();
  const loaves=[-.085,.085].map(x=>{
    cast(new T.SphereGeometry(1,12,8).scale(.082,.063,.097),0xc47736,x,.416,.31);
    for(const s of [-1,1])cast(new T.SphereGeometry(1,8,4).scale(.047,.007,.008).rotateY(-.25),0xffdc92,x,.473,.31+s*.022);
    return finish();
  });
  for(const s of [-1,1])cast(new T.BoxGeometry(.004,.05,.004).rotateZ(s*.14),0x662b2a,.59+s*.01,1.124,.151);
  const tear=finish();
  cast(new T.BoxGeometry(.048,.048,.005).rotateZ(.785),0x873b34,.59,1.124,.151);
  for(let i=0;i<4;i++)cast(new T.BoxGeometry(.004,.043,.003).rotateZ(i*.785),0xffdf91,.59,1.124,.155);
  return [null,tray,...loaves,tear,finish()];
}

function dressPeg(coat,rolls,kit){
  if(!rolls.children.length){
    coat.material=rolls.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  }
  function fit(parent,index,geometry,name){
    const part=parent.children[index];
    if(part){
      // Only the single-use, locally built geometries are replaced.
      part.geometry.dispose();
      part.geometry=geometry;
    }else{
      const mesh=new T.Mesh(geometry,parent.material);
      mesh.name=name;
      parent.add(mesh);
    }
  }
  fit(rolls,0,kit[2],'Child’s roll');
  fit(rolls,1,kit[3],'Road roll');
  fit(coat,0,kit[4],'Split cuff');
  fit(coat,1,kit[5],'Star stitch');
  if(kit[0]){
    coat.geometry.dispose();
    coat.geometry=kit[0];
    coat.userData.tailored=true;
  }
  rolls.geometry.dispose();
  rolls.geometry=kit[1];
}

// Stream the detail on the final approach from the hare or the red banners.
// The player can light the lamp even if the download never finishes.
let brass;
function bellKit(){
  return brass??=new GLTFLoader().loadAsync(new URL('../../models/eclipse/blanket-bell.glb',import.meta.url).href)
    .then(({scene})=>{
      const kit=['WovenTie','BlanketCup','Tongue','KeeperCage'].map(key=>scene.getObjectByName(key)?.geometry);
      if(kit.some(g=>!g?.attributes.color))throw Error('Incomplete bell');
      return kit;
    }).catch(()=>{brass=null;return null});
}

function mountBell(bell,[tie,cup,tongue,cage]){
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.21,
    emissive:0x2b1105,side:T.DoubleSide});
  const body=new T.Mesh(cup,metal);
  body.name='Keeper sun • chased brass';body.position.y=-.19;
  const clapper=new T.Mesh(tongue,metal);
  clapper.name='Bell tongue';clapper.position.y=-.025;
  body.add(clapper);
  bell.geometry.dispose();
  bell.geometry=tie;
  bell.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  bell.position.set(0,2.31,.331);
  bell.add(body);
  const tracery=new T.Mesh(cage,metal);
  tracery.name='Lantern tracery';
  bell.parent.add(tracery);
  return body;
}

// Preserve the exported hook and quest node. The shell pivots independently
// from the tether when the player turns the bell over to inspect the rim.
function blanketBell(bell){
  const {cast,finish}=foundry();
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.27});
  const band=(r,y,w,c)=>cast(new T.TorusGeometry(r,w,6,40).rotateX(Math.PI/2),c,0,y);
  const gold=0xffdd8c,bronze=0x814321;
  cast(new T.CylinderGeometry(.005,.005,.161,10),0x691926,0,-.08);
  for(let i=0;i<3;i++)band(.006,-.134-i*.007,.003,i===1?gold:bronze);
  cast(new T.TorusGeometry(.019,.004,8,24),gold,0,-.174);
  for(const s of [-1,1]){
    const points=[[0,-.14,0],[s*.044,-.132,.009],[s*.051,-.158,.005],[0,-.147,.012],[s*.037,-.181,.018],[s*.079,-.218,.002],[s*.09,-.27,-.016]];
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    cast(new T.TubeGeometry(path,32,.006,6),s>0?0xad283a:0x80192a);
  }
  bell.geometry.dispose();
  bell.geometry=finish();bell.material=metal;
  bell.position.set(0,2.31,.331);
  // Rolled lip, undercut waist and a recessed inner wall.
  const profile=[[.083,-.166],[.074,-.148],[.053,-.089],[.044,-.044],[.026,-.026],[0,-.026],[0,0],[.025,-.003],[.042,-.013],[.052,-.032],[.055,-.057],[.064,-.095],[.077,-.128],[.097,-.157],[.097,-.166],[.083,-.166]];
  cast(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)).reverse(),48),0xd39445);
  for(const [r,y,w,c] of [[.096,-.163,.005,gold],[.092,-.151,.002,bronze],[.086,-.14,.002,gold],[.052,-.035,.003,gold],[.054,-.045,.002,bronze],[.03,-.005,.003,gold]])band(r,y,w,c);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    cast(new T.SphereGeometry(.003,6,4),gold,.081*Math.sin(a),-.133,.081*Math.cos(a));
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    cast(new T.OctahedronGeometry(1).scale(.004,.014,.002).rotateZ(-a).rotateX(-.31),bronze,.026*Math.sin(a),-.087+.026*Math.cos(a),.062-.008*Math.cos(a));
  }
  cast(new T.OctahedronGeometry(.014).scale(1,1,.26).rotateX(-.31),0x922536,0,-.087,.062);
  cast(new T.CylinderGeometry(.005,.005,.142,8),bronze,0,-.097);
  cast(new T.SphereGeometry(.021,16,10),0x643423,0,-.177);
  const body=new T.Mesh(finish(),metal);
  body.name='Keeper sun • chased brass';body.position.y=-.19;bell.add(body);
  return body;
}

// Elias cut one mark per winter in a strip of painted ash. The keeper's
// practice cuts stay on the dummy itself. The strip belongs only to the
// forest instance, never the second post in the school courtyard.
// One staged download for the carved tally, the loose ends of the
// measuring thread and the straw bindings of the training post.
let postKit;
async function carvePost(target,peg){
  const kit=await (postKit??=new GLTFLoader().loadAsync(new URL('../../models/eclipse/measure-post.glb',import.meta.url).href)
    .then(({scene})=>{
      const parts=['TwelveWinters','KnotFringe','PracticeBindings'].map(k=>scene.getObjectByName(k)?.geometry);
      if(parts.some(g=>!g?.attributes.color))throw Error('Incomplete tally');
      return parts;
    }).catch(()=>{postKit=null;return null}));
  if(!kit)return;
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x230a06});
  const bindings=new T.Mesh(kit[2],material);
  bindings.name='Willow bindings';
  target.add(bindings);
  if(!peg)return;
  const rule=peg.parent,blocks=rule.getObjectByName('Fallback tally');
  const board=new T.Mesh(kit[0],material),fringe=new T.Mesh(kit[1],material);
  board.name='Carved tally';fringe.name='Scarlet tassels';
  rule.remove(blocks);
  blocks.geometry.dispose();blocks.material.dispose();blocks.dispose();
  rule.add(board);peg.add(fringe);
}

function measuringRule(scene){
  const pieces=[],red=0xab2631,brass=0xd99b47,wood=0x481e20;
  const part=(x,y,z,w,h,d,color,a=0)=>pieces.push({x,y,z,w,h,d,color,a});
  part(0,.81,0,.186,1.46,.11,wood);
  part(0,.86,.059,.167,1.35,.016,red);
  for(const y of [.32,1.25])part(.114,y,-.133,.156,.056,.268,wood);
  for(const s of [-1,1])part(s*.084,.914,.067,.011,1.19,.017,brass);
  for(const y of [.27,1.438,1.53])part(0,y,0,.214,.044,.166,brass);
  for(let j=0;j<12;j++){
    const y=.382+.083*j+.031*Math.sin(j*.34);
    const w=j===11?.146:j%3===2?.114:.077;
    const a=.055*Math.sin(j*8);
    part(-.073+w*.5,y,.075,w,.028,.008,wood,a);
    part(-.073+w*.5,y+.005,.081,w,.012,.008,j===11?0xfff3b9:0xffbd71,a);
  }
  part(0,1.59,.017,.107,.107,.107,brass,Math.PI/4);
  part(0,1.59,.079,.071,.071,.024,red,Math.PI/4);
  // Three wraps around a peg beside the newest cut and two loose tails.
  part(.078,1.28,.115,.031,.032,.13,brass);
  for(let j=0;j<3;j++)part(.078,1.28,.121+j*.016,.065,.058,.014,0xf34242,.27*j);
  part(.1,1.163,.143,.023,.224,.012,red,.18);
  part(.145,1.189,.14,.022,.211,.014,0xed3741,.61);
  const rule=new T.Group();
  const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({emissive:0x240e08}),pieces.length);
  blocks.name='Fallback tally';rule.add(blocks);
  const stamp=new T.Object3D(),ink=new T.Color();
  pieces.forEach(({x,y,z,w,h,d,color,a},i)=>{
    stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.z=a;
    stamp.updateMatrix();blocks.setMatrixAt(i,stamp.matrix);blocks.setColorAt(i,ink.setHex(color));
  });
  rule.name='Twelve winters';
  rule.position.set(-.313,0,.261);
  rule.rotation.y=-.26;
  scene.add(rule);
  const peg=new T.Object3D();
  peg.name='Twelfth notch';peg.position.set(.078,1.28,.14);rule.add(peg);
  return peg;
}

// The measuring thread pays out from the right cottage window. After
// the first tug its slack vanishes and a pulse runs back to Elias.
function escapeLine(path,terrain){
  // The cord runs over the outer lip of the window box.
  const x=442.15,z=201.58;
  const anchor=new T.Vector3(x,terrain(440.5*16,199.5*16)+1.23,z);
  const lamp=new T.Vector3(439.72,terrain(439.5*16,210.5*16)+.42,210.5);
  const hand=new T.Vector3(),last=new T.Vector3(),v=new T.Vector3(),axis=new T.Vector3(0,1,0);
  const o=new T.Object3D(),color=new T.Color();
  const thread=new T.InstancedMesh(new T.CylinderGeometry(.013,.013,1,5),
    new T.MeshBasicMaterial(),32);
  thread.name='Signal to Elias';
  thread.instanceMatrix.setUsage(T.DynamicDrawUsage);
  thread.frustumCulled=false;
  path.add(thread);
  let pull;
  return (wrist,t,gentle,active,tug,measuring,signalBeat,released,tension=0)=>{
    thread.visible=!!(active&&wrist);
    if(!thread.visible){pull=undefined;return}
    // The measuring peg starts its own pulse. At the birches only a
    // live pull sends a signal. Restoring a taut cord is silent.
    if(measuring&&tug)pull??=t;
    else pull=undefined;
    const phase=signalBeat?.t??(pull==null?1:t-pull);
    const drop=released?1:signalBeat?.second?(gentle?1:slackDrop(phase)):0;
    const slack=drop?drop*(.86-.64*tension):tug?(gentle?0:.44*Math.exp(-phase*6)):.44;
    const wave=gentle||drop?0:.045*Math.sin(t*4);
    // A peg is already centred on its winding. Applying the glove offset
    // here left the signal floating a palm above the newest notch.
    if(measuring){
      wrist.getWorldPosition(hand);
      wrist.rotation.z=gentle?0:.032*Math.sin(3*t)+(tug?-.61*Math.exp(-phase*3)*Math.sin(phase*12):0);
    }else{
      palmWorld(wrist,hand);
      // Leave the loose end at the lamp instead of stretching it across
      // the meadow when the player steps out of the farewell scene.
      if(released)hand.lerp(lamp,T.MathUtils.smoothstep(Math.hypot(hand.x-440.4,hand.z-210.5),1.8,3.1));
    }
    // Only a short length has paid out while the child clears the box.
    const sag=measuring||released?1:.15+.85*T.MathUtils.smoothstep(hand.distanceToSquared(anchor),.3,8);
    last.copy(hand);
    for(let i=1;i<=thread.count;i++){
      const u=i/thread.count,bend=4*u*(1-u);
      const pulse=tug&&!gentle&&!released?Math.max(0,1-Math.abs(u-phase*1.65)*7):0;
      v.lerpVectors(hand,anchor,u);
      v.x+=bend*wave;
      // Lead the cord around the west edge of the post, clear of
      // its crosspiece. It goes taut when the player finds the notch.
      if(measuring){
        const bendAway=(1-u)*(10*u)*Math.exp(1-10*u);
        v.x-=.76*bendAway;
        v.y+=.193*bendAway;
      }
      v.y-=bend*sag*(slack+.095-.09*pulse);
      o.position.lerpVectors(last,v,.5);
      last.subVectors(v,last);
      const width=(measuring ? (tug?1.28:.82) : released?.58:1)*(1+pulse);
      o.scale.set(width,last.length()+.002,width);
      o.quaternion.setFromUnitVectors(axis,last.normalize());
      o.updateMatrix();thread.setMatrixAt(i-1,o.matrix);
      color.setHex(measuring?0xff233b:tug?0xff6552:0xeb314a);
      color.g+=pulse*.69;color.b+=pulse*.28;
      thread.setColorAt(i-1,color);
      last.copy(v);
    }
    thread.instanceMatrix.needsUpdate=thread.instanceColor.needsUpdate=true;
  };
}

// All movement is relative to the exported pivots. An old offline kit
// without separated meshes still receives the normal game interactions.
function dressWorkshop(scene,name){
  scene.name='Workshop '+name;
  if(name==='still')scene.userData.story=rockStill(scene);
  if(name==='chimes'){
    const bells=[0,1,2].map(i=>scene.getObjectByName('Chime'+i));
    if(bells.some(b=>!b))return;
    const elapsed=[2,2,2];
    bells.forEach((b,i)=>b.material.emissive.setHex([0xe57512,0x66c8ff,0xa852ee][i]));
    scene.userData.strike=i=>{if(bells[i])elapsed[i]=0};
    scene.userData.animateWork=(dt,calm)=>{
      for(let i=0;i<3;i++){
        if(elapsed[i]>=2)continue;
        const t=elapsed[i]=Math.min(2,elapsed[i]+dt);
        const amp=(1-t*.5)**3;
        bells[i].rotation.x=calm?0:.48*amp*Math.sin((13-i)*t);
        bells[i].material.emissiveIntensity=.07+.68*amp;
      }
    };
    for(const bell of bells)bell.material.emissiveIntensity=.07;
    return;
  }
  const mesh=scene.getObjectByName({still:'CopperWorm',loom:'Shuttle',spring:'SpringWater'}[name]);
  if(!mesh)return;
  mesh.material.emissive.setHex(name==='spring'?0x28bbcc:0xe37b23);
  const idle=name==='spring'?.18:0;
  mesh.material.emissiveIntensity=idle;
  let elapsed=1,start=mesh.position.x,end=start,under=false;
  scene.userData.strike=input=>{
    elapsed=0;start=mesh.position.x;end=end<0?.25:-.25;under=input===1;
  };
  scene.userData.animateWork=(dt,calm)=>{
    if(elapsed>=1)return;
    elapsed=Math.min(1,elapsed+dt);
    mesh.material.emissiveIntensity=idle+.32*(1-elapsed)**3;
    const pestle=scene.userData.pestle;
    if(pestle){
      const angle=elapsed*Math.PI*4;
      const stroke=calm?0:Math.sin(Math.PI*elapsed);
      pestle.rotation.z=stroke*(.34*Math.cos(angle)-.47);
      pestle.rotation.x=.27*stroke*Math.sin(angle);
    }
    if(name==='loom'){
      const t=calm?1:T.MathUtils.smoothstep(elapsed,0,.48);
      mesh.position.x=start+(end-start)*t;
      mesh.position.y=1.084+(under?-.042:.064)*Math.sin(Math.PI*t);
    }
  };
}

// Local origins match the Blender landmarks. Request only after the
// opening dialogue. All stations remain usable with the base GLBs offline.
async function forestCraft(sites){
  const {scene}=await new GLTFLoader().loadAsync(new URL('../../models/eclipse/forest-craft.glb',import.meta.url).href);
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide});
  const pieces={};
  for(const [site,names] of Object.entries({
    beacon:['Feverfew','SunTokens'],still:['Apothecary','Pestle'],resin:['PitchPail','PooledAmber'],
    chimes:['NoteKeys'],loom:['Bobbins'],spring:['IceSong'],oath:['Hone'],
    post:['Sheaf'],cottage:['WindowHerbs']
  })){
    for(const name of names){
      const part=scene.getObjectByName(name);
      if(!part)continue;
      part.material=paint;
      part.receiveShadow=part.castShadow=true;
      part.visible=false;
      sites[site].add(part);
      pieces[name]=part;
    }
  }
  sites.still.userData.pestle=pieces.Pestle;
  const {Feverfew,SunTokens,PooledAmber,IceSong}=pieces;
  let last;
  return f=>{
    const n=f.winter?.index??0, step=f.winter?.step??0;
    const state=f.step*1000+n*10+step;
    if(state===last)return;
    last=state;
    for(const piece of Object.values(pieces))piece.visible=true;
    if(Feverfew)Feverfew.visible=n<1||n===1&&!step;
    if(PooledAmber)PooledAmber.visible=f.step===5&&[0,5,9].includes(n)&&step<=(n===5?1:0);
    if(IceSong)IceSong.visible=f.step===5&&n===6&&!step;
    if(SunTokens){
      sites.beacon.userData.suns.children.forEach(o=>o.visible=false);
      // Mount below the upper iron band so it does not cross the rays.
      SunTokens.position.y=f.campaign&&f.edition===1&&f.dawn&&f.mode!=='hardcore'?-.068:0;
      SunTokens.visible=n>=6;
    }
  };
}

// A weathered peg, copper pin, whittled bird and two scraps of cloth.
// One batch per perch. Only rewrite instance transforms on a story change.
function birdPerches(ground){
  // Cut the corners back like knife facets. Reuse the same low-poly blank
  // for the oak spindle, the body, the wings and the tiny brass fittings.
  const group=new T.Group(),blank=new T.CylinderGeometry(.5,.5,1,8,3);
  const pos=blank.attributes.position;
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),end=Math.abs(y)>.4;
    const width=end ? .58 : 1;
    pos.setXYZ(i,pos.getX(i)*width,end?y:y*1.52,pos.getZ(i)*width);
  }
  blank.computeVertexNormals();
  const root=new T.Vector3();
  for(const site of birds){
    // Own uniform per post, shared program: only a post covering the player thins.
    const mat=new T.MeshStandardMaterial({roughness:.83,flatShading:true}),clear={value:0};
    mat.onBeforeCompile=shader=>{
      patchFade(shader);
      shader.uniforms.uBirdClear=clear;
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>','#include <common>\nuniform float uBirdClear;')
        .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if (uBirdClear > 0.0 && 1.0 - uBirdClear <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;');
    };
    mat.customProgramCacheKey=()=>'bird-carving';
    const mesh=new T.InstancedMesh(blank,mat,17),part=new T.Object3D(),color=new T.Color();
    let seen=0;
    mesh.onBeforeRender=(renderer,scene,camera)=>{
      const now=performance.now(),view=camera.matrixWorldInverse,e=view.elements;
      // Studio and inspection shots switch the camera fade off.
      if(CAMFADE.value>0){
        root.setFromMatrixPosition(mesh.matrixWorld).applyMatrix4(view);
        const goal=carvingCover(root,CAMHERO.value,e[4],e[5],e[6]);
        clear.value=carvingStep(clear.value,goal,now-seen);
      }else clear.value=0;
      seen=now;
    };
    mesh.name=site.name;
    mesh.scale.setScalar(.76);
    mesh.position.set(site.x,ground(site.x*16,site.z*16),site.z);
    const body=site.id==='fisher'?0x35818a:site.id==='robin'?0x854932:0xa97548;
    const home=Math.atan2(440.5-site.x,199.5-site.z);
    let previous=-1;
    mesh.userData.pose=(state)=>{
      if(previous===state)return;
      previous=state;
      let n=0;
      function block(c,x,y,z,w,h,d,tilt=0,roll=0){
        part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(tilt,0,roll);part.updateMatrix();
        mesh.setMatrixAt(n,part.matrix);mesh.setColorAt(n++,color.set(c));
      }
      const oak=state===2?0x3d302a:0x67422b;
      block(oak,0,.27,0,.175,1.48,.175);
      block(0xb78a56,0,.86,0,.24,.055,.21);
      block(0xcea675,0,.72,0,.155,.09,.155);
      block(0x922e25,0,.61,0,.16,.105,.16);
      block(0xc44432,.16,.55,0,.25,.068,.032,0,-.35);
      block(0x982c20,.26,.47,0,.14,.055,.025,0,-.72);
      block(0xbba067,0,.94,0,.05,.17,.05);
      block(body,0,1.08,0,.28,.24,.44,-.22);
      block(site.id==='robin'?0xd84924:0xffcf85,0,1.09,.15,.2,.18,.14,-.26);
      block(body,0,1.24,.155,.234,.215,.23,-.08);
      block(0xd29543,0,1.226,.298,.056,.05,.134,.09);
      block(0x181210,0,1.255,.19,.246,.045,.045);
      block(body,0,1.04,-.27,.135,.064,.26,.32);
      for(const side of [-1,1]){
        block(0x60392a,.119*side,1.1,-.06,.064,.155,.32,-.32);
        block(0xffd897,.149*side,1.107,-.052,.015,.028,.197,-.32);
      }
      mesh.count=n;
      mesh.rotation.y=home+(state===0?1.45:state===3 ? .78 : 0);
      mesh.rotation.z=state===3 ? .25 : 0;
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    };
    mesh.userData.pose(0);
    group.add(mesh);
  }
  group.userData.update=(P,f)=>{
    group.visible=!!f.campaign&&!f.done;
    if(!group.visible)return;
    for(let i=0;i<birds.length;i++){
      const b=birds[i],mesh=group.children[i];
      mesh.visible=(P.x/16-b.x)**2+(P.y/16-b.z)**2<26**2;
      if(mesh.visible){
        const state=f.birds?.[b.id]||0;
        mesh.userData.pose(brokenRoad(f)&&state!==2?3:state);
      }
    }
  };
  return group;
}

export async function forestSet(terrain,city=false,glowTex,frost={value:0},patchTrees,draft={value:new T.Vector3()},waterTime,wet,finishLane){
  const loader=new GLTFLoader().register(landmarkSurfaces);
  let ready;
  const kit=footway().then(parts=>ready=parts);
  const objects=await Promise.all((city?borough:landmarks).map(async ([name,x,z,w,d,turn])=>{
    const version=stations[name]&&name!=='resin'?'?v=358':name==='resin'?'?v=357':['arlen','college','infirmary'].includes(name)?'?v=338':
      name==='cottage'?'?v=386':name==='oath'?'?v=336':'';
    const {scene}=await loader.loadAsync(new URL('../../models/eclipse/'+name+'.glb'+version,import.meta.url).href);
    // The oath's solid base is only .8 tiles wide on either side of centre.
    // The pennants at ±1.3 project much farther into the camera path.
    if(name==='font')scene.userData.wardWell=true;
    scene.userData.width=name==='post' ? .84 : name==='beacon' ? .64 : name==='font'?1.73:name==='oath'?2.05:Math.max(w,d);
    scene.rotation.y=turn||0;
    scene.position.set(x,terrain(x*16,z*16),z);
    if(name==='cottage')scene.scale.copy(cottageSite.scale);
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.castShadow=mesh.receiveShadow=true;
      const m=mesh.material;
      /* lit paper, not yellow glass: windows and lamp panes glow the colour of a paper screen with a flame behind it; brass turns to worn copper */
      if(m.name&&m.name.startsWith('ffad33')){m.color.setRGB(1,.78,.62);if(m.emissive)m.emissive.setRGB(.92,.5,.34)}
      else if(m.name&&m.name.startsWith('edb24a'))m.color.setRGB(.5,.24,.15);
      if(m.name==='ffd27a*')hearthGlass(mesh,false);
      if(name==='arlen'&&['f0dcb5','558da7','ba5961'].includes(m.name))arlenCloth(mesh);
      finishSurface(mesh);
      if(!city&&m.map===swatch('slate'))snowcap(m,frost,1);
      if(name==='beacon'&&m.emissive?.getHex())scene.userData.lamp=m;
    });
    if(name==='post'){
      if(!city)scene.userData.peg=measuringRule(scene);
      const marks=[1,2,3].map(i=>scene.getObjectByName('PracticeCut'+i));
      const target=scene.getObjectByName('post');
      const edge=new T.MeshBasicMaterial({vertexColors:true});
      for(const mark of marks)if(mark)mark.material=edge;
      let previous,impact=0,carving=false;
      let bands;
      scene.userData.drill=(f,dt,calm,shot)=>{
        if(city&&target&&f.dawn&&f.step===15){
          bands??=practiceBands(target);
          bands(f.cuts||0,shot);
        }else if(bands)bands(-1);
        // The ward reuses f.cuts. Forest practice must not pre-mark the
        // second target while the family is still settling in.
        const count=city?(f.sealed?3:f.step>=15?Math.min(2,f.cuts||0):0):Math.min(3,f.cuts||0);
        if(!carving&&target&&(city?f.step>=15:f.step>=1&&(f.line==null||f.interlude))){
          carving=true;
          carvePost(target,scene.userData.peg);
        }
        if(previous!=null&&count>previous&&!calm)impact=1;
        previous=count;
        impact=calm?0:Math.max(0,impact-3.5*dt);
        const lean=.062*impact*Math.sin(impact*Math.PI*2);
        if(target)target.rotation.z=lean;
        for(let i=0;i<marks.length;i++){
          const slash=marks[i];
          if(!slash)continue; // cached pre-revamp post
          slash.visible=i<count;
          slash.rotation.z=lean;
          const amount=i===count-1?1-impact*impact:1;
          slash.scale.x=slash.scale.z=amount;
        }
      };
    }
    if(name==='resin'){
      const drops=scene.getObjectByName('PitchDrops');
      if(drops){
        // The stump is tapped three times over the winter. A fresh seam
        // wells up between visits. Paused errands keep their exact state.
        drops.material.emissive.setHex(0xff7714);
        drops.material.roughness=.26;
        snowcap(scene.getObjectByName('Heartwood').material,frost,.58);
        scene.userData.story=(f,t,still)=>{
          const w=f.winter;
          drops.visible=!w||!(w.index===0&&w.step>0||w.index===5&&w.step>1||
            w.index===9&&w.step>0||w.index>=10);
          drops.material.emissiveIntensity=still?.38:.38+.12*Math.sin(t*2.2);
        };
      }
    }
    if(name==='oath'){
      scene.userData.blade=scene.getObjectByName('EliasBlade');
      { /* the stone and the blade were modelled in the middle of the gate. Stand them beside the road instead: only the two banner posts stay where they were */
        const DX=2.75,DY=terrain((x+DX)*16,z*16)-terrain(x*16,z*16);
        scene.userData.stoneDx=DX;
        scene.traverse(m=>{
          if(!m.isMesh||/Pennant/.test(m.name)||/Pennant/.test(m.parent?.name||''))return;
          let b=m,blade=false;while(b){if(b.name==='EliasBlade'){blade=true;break}b=b.parent}
          const g=m.geometry=m.geometry.clone(),p=g.attributes.position;
          for(let i=0;i<p.count;i++)if(blade||Math.abs(p.getX(i))<.95){p.setX(i,p.getX(i)+DX);p.setY(i,p.getY(i)+DY)}
          p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
        });
      }
      dressPennants(scene,draft);
    }
    if(name==='college'){
      const hour=scene.getObjectByName('AetherHour'),minute=scene.getObjectByName('AetherMinute');
      // Exported in building coordinates. Put each hand's pivot at the
      // spindle once, then turn it by the same clock as the player's HUD.
      if(hour&&minute){
        for(const hand of [hour,minute]){
          hand.geometry.translate(0,-4.964,0);
          hand.position.y=4.964;
        }
        scene.userData.dial=time=>{
          const mins=Math.floor(((time+.25)%1)*1440);
          hour.rotation.z=-Math.PI*(mins%720)/360;
          minute.rotation.z=-Math.PI*(mins%60)/30;
        };
      }
    }
    if(name==='cottage')dressHearth(scene,glowTex);
    else if(city&&['college','arlen','infirmary'].includes(name))openWardWindows(scene,name);
    if(['college','arlen','infirmary','cottage'].includes(name)){
      scene.userData.homeDoor=homeThreshold(scene,name,name==='cottage'?null:doorDetail(scene,name));
      dressEaves(scene,name,draft);
    }
    if(name==='cottage')scene.userData.cutaway=cottageCutaway(scene);
    if(stations[name]&&name!=='resin')dressWorkshop(scene,name);
    if(name==='spring'){
      const ripple=new T.Mesh(new T.RingGeometry(.92,1,32),new T.MeshBasicMaterial({color:0xc8ffff,transparent:true,depthWrite:false}));
      ripple.position.y=.365;
      ripple.rotation.x=-Math.PI/2;
      scene.add(ripple);
      scene.userData.ripple=ripple;
    }
    if(name==='beacon'){
      const bell=scene.getObjectByName('BlanketBell');
      const coat=scene.getObjectByName('PinnedCoat');
      const rolls=scene.getObjectByName('WarmRolls');
      const glass=scene.userData.lamp;
      const amber=glass?.color.clone(),ember=glass?.emissive.clone();
      let gifts=false,giftDetail,shell,tongue,pending=false,detail,toll,inscription;
      let turnAt,turnFrom=0,tilt=0,wasReading=false;
      scene.userData.wayside=(f,t,gentle,name,hero,repair,rekindle=1)=>{
        const winter=f.winter;
        if(bell){
          bell.visible=!(f.child&&!f.child.done)&&(f.step===0||(f.step===1&&f.line!=null&&!f.interlude)); /* the bell stays in its tin until Elias hangs it */
          if(!pending&&bell.visible&&(f.seen?.snare||f.seen?.banners||f.step===1)){
            pending=true;
            bellKit().then(kit=>{detail=kit});
          }
          const reading=f.step===1&&f.line===1&&f.bell==='read';
          const ringing=bell.visible&&f.step===1&&f.line===2;
          if(bell.visible&&detail){
            // Swap at a frame boundary, before applying the current grip and tilt.
            // Only the procedural shell owns its geometry and shared tie material.
            if(shell){
              bell.remove(shell);
              shell.geometry.dispose();
              shell.material.dispose();
            }
            shell=mountBell(bell,detail);
            detail=null;
            tongue=shell.getObjectByName('Bell tongue');
            if(inscription)shell.add(inscription);
          }else if(bell.visible&&f.step===1&&!shell){
            shell=blanketBell(bell);
          }
          if(reading&&shell&&!inscription)shell.add(inscription=rimLettering(name||'Wanderer',bellWarning(f)));
          if(reading!==wasReading){turnFrom=tilt;turnAt=performance.now();wasReading=reading}
          if(shell&&bell.visible){
            const progress=gentle||turnAt==null?1:T.MathUtils.smoothstep(performance.now()-turnAt,0,330);
            tilt=T.MathUtils.lerp(turnFrom,reading?1:0,progress);
            if(inscription)inscription.visible=reading;
            shell.rotation.x=-1.42*tilt;
            // The inspection enlargement ends as the child lifts the real keepsake.
            const wrist=ringing&&hero?.bones['DEF-handR'];
            bell.scale.setScalar(wrist ? .44 : 1);
            if(wrist){
              palmWorld(wrist,bell.position);
              bell.parent.worldToLocal(bell.position);
              bell.rotation.y=hero.root.rotation.y;
            }else{
              bell.position.set(0,2.31,.331);
              bell.rotation.y=0;
            }
          }
          if(ringing)toll??=t;else toll=undefined;
          const elapsed=t-(toll??t);
          if(tongue)tongue.rotation.z=gentle||reading?0:ringing?
            -.35*Math.sin(elapsed*10-.28)*Math.exp(-1.36*elapsed):-.022*Math.sin(t*2-.15);
          bell.rotation.z=gentle||reading?0:ringing?.64*Math.sin(10*elapsed)*Math.exp(-1.35*elapsed):.043*Math.sin(2*t);
        }
        if(coat&&rolls){
          const exchange=f.step===5&&winter?.index===8;
          coat.visible=f.step===5&&winter?.index===7&&(!winter.step||repair);
          rolls.visible=exchange;
          if(!gifts&&(coat.visible||exchange)){
            gifts=true;
            winterGifts().then(kit=>{giftDetail=kit});
          }
          if(giftDetail){
            dressPeg(coat,rolls,giftDetail);
            giftDetail=null;
          }else if((exchange||coat.visible)&&!rolls.children.length){
            dressPeg(coat,rolls,simpleGifts());
          }
          if(coat.visible&&coat.children.length){
            coat.children[0].visible=!repair;
            coat.children[1].visible=!!repair;
          }
          if(exchange){
            const unopened=basketPending(winter);
            rolls.children[0].visible=unopened;
            rolls.children[1].visible=unopened||winter.gift==='share';
          }
        }
        if(glass){
          const white=f.seen?.farewell==='wick';
          flame.material.color.setHex(white?0xe0f5ff:0xffa33e);
          pool.material.color.setHex(white?0xc9eaff:0xffad52);
          if(white)glass.emissive.setHex(0xdaf6ff);
          else glass.emissive.copy(ember);
          const kid=f.child&&!f.child.done,lit=kid?!!f.child.lit:f.step>0; /* in the childhood the lamp is dark until the child lights it */
          if(white&&lit)glass.color.setHex(0x7895aa);
          else if(lit)glass.color.copy(amber);
          else glass.color.setHex(0x254656);
          // The pane also receives the point light and additive flame.
          glass.emissiveIntensity=!lit ? 0 : !kid&&f.step===1&&f.line!=null ? .44 : (white ? .52 : .85)*rekindle;
        }
      };
      // Two little brass suns mark the child's reply in Ash on the sill.
      const suns=new T.Group();
      const sun=new T.Shape();
      for(let i=0;i<16;i++){
        const r=i%2 ? .065:.13;
        const x=Math.sin(i*Math.PI/8)*r,y=Math.cos(i*Math.PI/8)*r;
        if(i)sun.lineTo(x,y);else sun.moveTo(x,y);
      }
      sun.closePath();
      const crest=new T.Mesh(new T.ShapeGeometry(sun),new T.MeshBasicMaterial({color:0xffd569,side:T.DoubleSide}));
      crest.position.set(0,1.28,.174);
      const small=crest.clone();small.position.y=1.05;small.scale.setScalar(.65);
      suns.add(crest,small);scene.add(suns);scene.userData.suns=suns;
      const flame=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffa33e,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      flame.position.y=2.18;
      flame.scale.setScalar(1.38);
      scene.userData.flame=flame;
      scene.add(flame);
      const pool=new T.Mesh(new T.PlaneGeometry(6,6,24,24),new T.MeshBasicMaterial({map:glowTex,color:0xffad52,opacity:.52,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      // Fit the halo once to the same ground that supports the lamp.
      const bed=pool.geometry.rotateX(-Math.PI/2).attributes.position;
      for(let i=0;i<bed.count;i++){
        const gx=x+bed.getX(i),gz=z+bed.getZ(i);
        bed.setY(i,terrain(gx*16,gz*16)-scene.position.y+.047);
      }
      scene.userData.pool=pool;
      scene.add(pool);
    }
    return scene;
  }));
  // A slow paving request must not delay the cottage or the lesson.
  const path=new T.Group();
  path.userData.path=true;
  const initial=paving(terrain,city,ready,frost);
  path.add(initial);
  if(!ready)kit.then(parts=>{
    if(!parts)return;
    path.add(paving(terrain,city,parts,frost));
    path.remove(initial);
    const slab=initial.children[0];
    slab.geometry.dispose();slab.material.dispose();slab.dispose();
  });
  const border=verge(terrain,city,frost,finishLane),valley=district(terrain,city,waterTime,frost,wet,patchFade);
  if(!city){
    const post=objects.find(o=>o.userData.peg);
    let signal,talons;
    path.userData.soleHeight=soleHeight;
    path.userData.signalTick=(f,wrist,t,gentle,lampHand,signalBeat,claw,set)=>{
      if(claw&&!talons)talons=birchClaw(path);
      if(talons)talons(claw,wrist,gentle);
      path.userData.lampTick?.(lampHand,t,gentle,set);
      const active=!!claw||f?.step===2&&f.household?.escape==='outside'&&!f.done&&!f.away;
      const measuring=f?.edition===1&&f.step===1&&!f.done&&!f.away&&post?.visible;
      const end=measuring?post.userData.peg:wrist;
      if((active||measuring)&&!signal)signal=escapeLine(path,terrain);
      const taut=f?.seen?.measure||(f?.interlude&&f.line===5);
      const tension=!claw||gentle?0:T.MathUtils.smoothstep(claw.t,1.58,2.29)-T.MathUtils.smoothstep(claw.t,3.14,3.82);
      signal?.(end,t,gentle,active||measuring,measuring?taut:f?.household?.tug,measuring,claw||signalBeat,!measuring&&f?.household?.slack,tension);
    };
    const [,petals]=border.children;
    dressFirs(valley,frost,patchTrees);
    const breeze=understory(border,objects[0],terrain,frost,path,glowTex,wet);
    const glade=meadowScenery(terrain,glowTex,frost);
    snowcap(glade.surfaces,frost,.65);
    border.add(glade.root);
    const ways=forestWaysides(terrain,glowTex,frost);
    snowcap(ways.surfaces,frost,.64);
    border.add(ways.root);
    const shelter=hollowScenery(terrain,glowTex,swatch('lichen'));
    border.add(shelter.root);
    const perches=birdPerches(terrain);border.add(perches);
    const bank=lanternBank(terrain);
    const beams=canopyLight(terrain);border.add(bank,beams);
    const sites=Object.fromEntries(landmarks.map(([name],i)=>[name,objects[i]]));
    let requested=false,updateCraft;
    path.userData.tracks=(P,f,t,gentle,ch,day,dt)=>{
      ways.update(P,f,t,dt,gentle,day);
      shelter.update(P,f,t,dt,gentle);
      glade.update(P,f,t,gentle,day);
      if(!requested&&f.edition===1&&(f.step>0||f.line==null)){
        requested=true;
        forestCraft(sites).then(update=>{updateCraft=update}).catch(()=>{ /* offline landmark fallback */ });
      }
      updateCraft?.(f);
      perches.userData.update(P,f);
      breeze(t,gentle);
      beams.userData.phase(f);
      if(f.edition===1&&f.step<=1&&!f.done)bank.userData.dusk(t,gentle);
      else bank.visible=false;
      petals.visible=frost.value<.49;
    };
  }
  objects.push(path,border,valley);
  return objects;
}

// Clumps are baked together in local coordinates. One draw for the entire
// bank and one for the fireflies. Nothing is placed in the walking lane.
function lanternBank(ground){
  const xyz=[],colors=[];
  const color=new T.Color();
  function triangle(a,b,c,hex,shade=1){
    xyz.push(...a,...b,...c);
    color.setHex(hex).multiplyScalar(shade);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function mushroom(x,y,z,r,cap){
    const top=[x,y+1.85*r,z],base=[x,y-.25*r,z];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=a+Math.PI/4;
      const point=(u,s,h)=>[x+s*r*Math.cos(u),y+h*r,z+s*r*Math.sin(u)];
      const l=point(a,1,1.02),p=point(b,1,1.02),u=point(a,.64,1.62),v=point(b,.64,1.62);
      triangle(l,p,u,cap,.83+.12*Math.sin(a));
      triangle(p,u,v,cap);triangle(u,v,top,0xffde99);
      triangle(l,p,point(a,0,.84),0xf5c896);
      triangle(base,point(a,.31,1),point(b,.31,1),0xf8dbb2);
    }
  }
  function frond(x,y,z,a,l){
    const c=Math.cos(a),s=Math.sin(a);
    const at=(u,v,h)=>[x+l*(u*c-v*s),y+l*(u*(1.6-u)+h),z+l*(u*s+v*c)];
    for(let j=0;j<6;j++){
      const u=.1+j*.14,w=.186-.11*u;
      for(const side of [-1,1]){
        triangle(at(u,0,0),at(u+.2,side*w,.02),at(u+.18,0,0),side<0?0x4e9679:0x8fba74,.7+u*.53);
      }
    }
    triangle(at(0,-.025,0),at(0,.025,0),at(.92,0,.1),0x91b757);
  }
  for(let i=0;i<22;i++){
    const side=i%2?1:-1,z=203.38+i*.51+.28*Math.cos(i*9),x=440.55+side*(1.34+.17*Math.cos(i*4));
    if(Math.abs(z-210.5)<.64&&side<0||Math.abs(z-206)<.65&&side>0)continue;
    const y=ground(x*16,z*16);
    for(let k=0;k<6;k++)frond(x,y,z,k*1.047+i,.28+.14*Math.cos(i+k*3.4));
    for(let j=0;j<3;j++){
      const u=x-side*(.11+j*.068),v=z+.26-.082*j;
      if(i%4===0||i%5===2)continue;
      const offset=.11*Math.sin(i*2.87);
      mushroom(u+offset,ground((u+offset)*16,v*16)-.023,v,.098-.021*j,i%3?0xf28943:0xda4457);
    }
  }
  // Flower spikes and arching blades use the same bank mesh as the ferns.
  // Build them once, including the folded petals and their paler undersides.
  for(let i=0;i<32;i++){
    const side=i%2?-1:1,z=203.19+i*.354,x=440.51+side*(i===0?2.32:1.47+.38*Math.sin(13*i)**2);
    if(side<0&&Math.abs(z-210.5)<.63||side>0&&Math.abs(z-206)<.58)continue;
    const y=ground(x*16,z*16),h=.29+.36*Math.cos(i*3.7)**2;
    const at=(t,u=0,v=0)=>[x+u-.12*side*t*t,y+t*h,z+v+.08*t];
    triangle(at(0,-.019),at(0,.019),at(1),0x7eb65c);
    for(let j=0;j<7;j++){
      const a=i+j*2.4,c=Math.cos(a),s=Math.sin(a),t=.05*j;
      const base=at(t),tip=at(t+.16,.26*c,.26*s),ridge=at(t+.29,.13*c,.13*s);
      for(const sign of [-1,1]){
        const edge=at(t+.18,.14*c+.042*s*sign,.14*s-.042*c*sign);
        triangle(base,ridge,edge,sign<0?0x246452:0x469561);
        triangle(edge,ridge,tip,sign<0?0x62a451:0xa9d568);
      }
      // Flowers open at the base first; the tip still carries closed buds.
      const bud=j>=5,k=.59+j*.066,r=(.061-j*.004)*(bud?.55:1);
      const bloom=at(k,r*c,r*s),lip=at(k-(bud?.035:.09),r*c*(bud?1:1.74),r*s*(bud?1:1.74));
      for(const sign of [-1,1]){
        const edge=at(k-.068,r*(1.4*c+.62*s*sign),r*(1.4*s-.62*c*sign));
        triangle(at(k+.035),bloom,edge,i%3?0x9471e6:0xf67384);
        triangle(bloom,edge,lip,bud?0x889c76:i%3?0xe1beff:0xffe2ab);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const bank=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  bank.name='Lantern bank';bank.receiveShadow=true;
  const swarm=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffde83}),32);
  swarm.frustumCulled=false;bank.add(swarm);
  const stamp=new T.Object3D();
  const sites=Array.from({length:swarm.count},(_,i)=>{
    const x=440.55+(i%2?1:-1)*(1.33+.31*Math.sin(i)),z=203.15+i*.334;
    return [x,ground(x*16,z*16),z];
  });
  bank.userData.dusk=(t,gentle)=>{
    bank.visible=true;
    swarm.visible=!gentle;
    if(gentle)return;
    for(let i=0;i<sites.length;i++){
      const [x,y,z]=sites[i],a=t*.67+i*4.6;
      stamp.position.set(x+.21*Math.cos(a),y+.48+.22*Math.sin(a*1.4),z+.21*Math.sin(a));
      stamp.scale.setScalar(.009+.008*Math.sin(a*2.8));
      stamp.updateMatrix();swarm.setMatrixAt(i,stamp.matrix);
    }
    swarm.instanceMatrix.needsUpdate=true;
  };
  return bank;
}

// A small tiling mask shared by the temporary and finished paving. The
// red channel describes canopy gaps, the green channel stone fractures.
let bankMask;
function stoneMask(){
  if(bankMask)return bankMask;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  let seed=4827;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#22ff00';ctx.fillRect(0,0,512,512);
  const spot=document.createElement('canvas');spot.width=spot.height=64;
  const pen=spot.getContext('2d'),glow=pen.createRadialGradient(32,32,1,32,32,32);
  glow.addColorStop(0,'#ffff00');glow.addColorStop(.44,'#ffff0090');glow.addColorStop(1,'#ffff0000');
  pen.fillStyle=glow;pen.fillRect(0,0,64,64);
  for(let i=0;i<28;i++){
    const x=512*rand(),y=512*rand();
    for(let j=0;j<14;j++){
      const a=x+rand()*98-49,b=y+rand()*84-42,w=12+rand()*63;
      for(let u=a+w>512?-512:0;u<=512;u+=512)for(let v=b+w*.71>512?-512:0;v<=512;v+=512)
        if(a+u<512&&b+v<512)ctx.drawImage(spot,a+u,b+v,w,w*.71);
    }
  }
  ctx.strokeStyle='#174019bf';ctx.lineWidth=1.1;
  for(let j=0;j<34;j++){
    let x=rand()*420+46,y=rand()*420+46,a=rand()*6.28;
    ctx.beginPath();ctx.moveTo(x,y);
    for(let k=0;k<9;k++){
      const angle=a+rand()*1.9-.95;
      x+=Math.cos(angle)*5;y+=Math.sin(angle)*5;
      ctx.lineTo(x,y);
      if(k===4){ctx.lineTo(x+7*Math.sin(angle),y-7*Math.cos(angle));ctx.moveTo(x,y)}
    }
    ctx.stroke();
  }
  bankMask=new T.CanvasTexture(canvas);
  bankMask.wrapS=bankMask.wrapT=T.RepeatWrapping;
  return bankMask;
}

function weatherStone(mat){
  const snow=mat.onBeforeCompile,mask=stoneMask();
  mat.customProgramCacheKey=()=>'keeper-fieldstone-1';
  mat.onBeforeCompile=s=>{
    snow(s);
    s.uniforms.uCanopy={value:mask};
    s.vertexShader='varying vec2 vBank;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vBank=(instanceMatrix*vec4(position,1.)).xz-vec2(440.,210.);`);
    s.fragmentShader='varying vec2 vBank; uniform sampler2D uCanopy;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 marks=texture2D(uCanopy,vBank*.29).rg;
      vec2 bevel=abs(vMapUv-.5)*2.;
      float edge=smoothstep(.73,1.,max(bevel.x,bevel.y)+.12*marks.r);
      float moss=edge*smoothstep(.36,1.06,abs(vBank.x-.5));
      diffuseColor.rgb*=mix(vec3(.65,.78,.91),vec3(1.48,1.32,1.05),marks.r);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.47,.61),edge*.78);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.125,.073),moss*.64);
      diffuseColor.rgb*=marks.g;`);
  };
}

// A few soft shafts in the gaps between the trees. All shafts share the
// same geometry and fade out at both ends and as the camera approaches.
function canopyLight(terrain){
  const geo=new T.BufferGeometry(),pos=[],uv=[],indices=[];
  for(const [x,z,w] of [[439.2,213.24,.4],[440.44,212.19,.69],[441.49,211.8,.21],
    [441.37,208.75,.67],[440.12,208.6,.21],[440.54,205.67,.52],[439.32,205.92,.24]]){
    const y=terrain(x*16,z*16),i=pos.length/3;
    pos.push(x-w,y,z,x+w,y,z,x-3.2-w*.38,y+5,z-1.2,x-3.2+w*.38,y+5,z-1.2);
    uv.push(0,0,1,0,0,1,1,1);indices.push(i,i+1,i+2,i+1,i+3,i+2);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
  const tint={value:new T.Color()};
  const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
    blending:T.AdditiveBlending,uniforms:{tint},
    vertexShader:`varying vec2 st;varying float fade;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);
        fade=smoothstep(1.5,4.,-p.z)*(1.-smoothstep(11.,21.,-p.z));
        st=uv;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 st;varying float fade;uniform vec3 tint;
      void main(){float w=1.-abs(2.*st.x-1.);
        float beam=w*w*smoothstep(0.,.18,st.y)*(1.-smoothstep(.64,1.,st.y));
        gl_FragColor=vec4(tint,.12*beam*fade);}`});
  mat.forceSinglePass=true;
  const rays=new T.Mesh(geo,mat);rays.name='Canopy light';
  rays.userData.phase=f=>{rays.visible=f.edition===1&&f.step<=2&&!f.done;
    tint.value.setHex(f.step===1?0xaabfff:0xffd2a1)};
  return rays;
}

// The reaching shadow is built once on the first close-up. Sweep tapered
// sections along each knuckle and hook. Only the two broken halves, edge
// and splinters move, all in the coordinate system of the live hand.
function birchClaw(path){
  const rig=new T.Group();
  rig.name='The hand beneath the birches';
  rig.scale.setScalar(.79);path.add(rig);
  const ink=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.27,side:T.DoubleSide});
  const color=new T.Color(),nextColor=new T.Color(),up=new T.Vector3(0,1,0);
  function sweep(parts){
    const xyz=[],rgb=[],index=[];
    for(const points of parts){
      const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
      const count=(points.length-1)*4;
      for(let i=0;i<=count;i++){
        const p=curve.getPoint(i/count),axis=curve.getTangent(i/count);
        const a=new T.Vector3().crossVectors(axis,up).normalize(),b=new T.Vector3().crossVectors(axis,a);
        const n=Math.min(points.length-2,Math.floor(i/4)),k=i/4-n;
        const radius=T.MathUtils.lerp(points[n][3],points[n+1][3],k);
        const base=xyz.length/3;
        for(let j=0;j<8;j++){
          const angle=Math.PI*j/4;
          const v=p.clone().addScaledVector(a,Math.cos(angle)*radius).addScaledVector(b,Math.sin(angle)*radius);
          xyz.push(v.x,v.y,v.z);
          color.setHex(points[n][4]||0x231c37).lerp(nextColor.setHex(points[n+1][4]||0x231c37),k);
          color.multiplyScalar(j===2||j===6?1.65:.85);
          rgb.push(color.r,color.g,color.b);
          if(i){const x=base+j,y=base+(j+1)%8;index.push(x-8,x,y,y,y-8,x-8)}
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(index);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,ink);rig.add(mesh);
    return mesh;
  }
  const joint=0xffeed4,horn=0x625579,tip=0xcac1e4;
  const arm=sweep([
    [[2.8,-.65,.74,.38],[1.45,-.31,.43,.21],[.91,-.02,.16,.17],[.49,.04,0,.086,horn],[.44,.04,0,.073,joint]],
    [[.58,.03,0,.043],[.88,.16,.02,.092],[1.1,.23,.08,.036,horn],[1.39,.3,.21,0,tip]],
    [[.63,.03,.08,.046],[.93,.01,-.033,.07],[1.31,.06,-.15,0,horn]],
    [[.68,.052,.01,.038],[.77,.18,-.012,.043,horn],[.93,.29,-.04,0,tip]],
    [[.83,.052,.01,.066],[1.02,.18,-.084,.062,horn],[1.21,.42,-.082,0,tip]],
    [[.61,.02,.04,.06],[1.07,-.23,-.04,.047],[1.38,-.41,.12,.009,horn],[1.87,-.66,.25,0]]
  ]);
  const fingers=[[[.44,.04,0,.073,joint],[.39,.04,0,.086,horn],[.23,.03,0,.15],[.12,.04,.01,.08]]];
  for(let j=-1;j<=1;j++){
    const d=j*.094,h=.16+.056*j,x=-.152+.049*j;
    fingers.push([[.22,.035,d,.048],[.11,h,d,.043],[x+.06,h+.01,d,.026,horn],
      [x,.081,d,.014,tip],[x+.025,.007,d,0,tip]]);
  }
  fingers.push([[.25,-.018,-.04,.063],[.13,-.13,-.02,.05],[.01,-.14,0,.029,horn],[-.054,-.063,.01,0,tip]]);
  const claw=sweep(fingers);
  const white=new T.MeshBasicMaterial({color:0xfff8eb,toneMapped:false});
  // One tapered crescent with an ivory cutting edge and an ink-black
  // wake. Bend it in depth so the stroke reads from the side as well.
  const vertices=[],colors=[],indices=[];
  for(let i=0;i<=32;i++){
    const u=i/32,q=2*u-1,w=Math.sin(u*Math.PI),x=-.21*q*q;
    for(const [offset,lum] of [[-.094*w,.003],[-.016*w,.008],[-.015*w,1],[.018*w,1]]){
      vertices.push(x+offset,q,-.08*q*q);
      colors.push(lum,lum,lum*.96);
    }
    if(i)for(const j of [0,2]){
      const n=4*i+j;
      indices.push(n-4,n-3,n,n,n-3,n+1);
    }
  }
  const crescent=new T.BufferGeometry();
  crescent.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  crescent.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  crescent.setIndex(indices);
  const edge=new T.Mesh(crescent,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}));
  edge.rotation.z=.57;rig.add(edge);
  const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),white,12);
  let detached=false;
  const o=new T.Object3D();shards.frustumCulled=false;rig.add(shards);
  return (beat,wrist,gentle)=>{
    rig.visible=!!(beat&&wrist&&beat.t>1.36&&beat.t<4.68);
    if(!rig.visible){detached=false;return}
    const t=beat.t,step=T.MathUtils.smoothstep;
    const grab=step(t,1.36,2.15),split=step(t,3.14,4.68);
    // On impact the two pieces keep their own momentum. Shibu's
    // recoil must never drag the severed hand back toward his chest.
    if(!detached||t<3.14)palmWorld(wrist,rig.position);
    detached=t>=3.14;
    rig.position.x+=(1-grab)*(gentle?.35:1.35);
    rig.position.y-=.39*(1-grab);
    arm.position.set(1.86*split,-.38*split,.31*split);
    claw.position.set(.18*split,-1.43*split,.05*split);
    claw.rotation.z=.62*(1-grab)-1.62*split;
    const close=step(t,1.97,2.47);
    claw.scale.set(1-split,(1-split)*(1-.32*close),1-split);
    edge.visible=t>=3&&t<3.59;
    if(edge.visible){
      const u=step(t,3,3.59);
      edge.position.set(.37+.37*u,.16-.49*u,-.18);
      edge.rotation.z=.38+.39*u;
      edge.scale.set(1-u,(.47+.65*Math.sin(Math.PI*u))*(gentle?.56:1),1);
    }
    shards.visible=!gentle&&t>=3.14&&t<4.07;
    if(shards.visible){
      const u=(t-3.14)/.93;
      for(let i=0;i<shards.count;i++){
        const a=i*2.4,s=(1-u)*.012;
        o.position.set(.44+Math.sin(a)*u*.66,.04+Math.cos(a)*u*.73-.29*u*u,-.11-u*.18);
        o.rotation.z=i+u*3;o.scale.set(s,s*3.2,s);o.updateMatrix();shards.setMatrixAt(i,o.matrix);
      }
      shards.instanceMatrix.needsUpdate=true;
    }
  };
}
