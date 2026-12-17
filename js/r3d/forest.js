import {district} from './district.js';
import {swatch,finishSurface,landmarkSurfaces} from './masonry.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {stations} from '../eclipse/winter.js';
import {landmarks,borough} from '../eclipse/forest.js';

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
      return kit;
    }).catch(()=>{stones=null;return null});
}

// Dust upward-facing pitches. Keep mortar darker than exposed stone.
function snowcap(material,frost,strength){
  material.onBeforeCompile=s=>{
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

// One bounded instance buffer. The two trails in the final journal entry
// live before the circular section, so walking cannot erase the memory.
function bootprints(terrain,frost){
  const geo=new T.BufferGeometry(),points=[],indices=[];
  for(const [z,w,d] of [[-.039,.046,.064],[.065,.039,.031]]){
    const start=points.length/3;
    points.push(0,0,z);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      points.push(w*Math.cos(a),0,z+d*Math.sin(a));
      indices.push(start,start+1+(i+1)%10,start+1+i);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const limit=48,memory=44;
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:0x617597}),limit+memory);
  mesh.name='Tracks home';mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const stamp=new T.Object3D();
  function place(i,x,z,yaw,size){
    const paved=Math.abs(x-440.57)<1.05&&z>201.78&&z<219.06;
    stamp.position.set(x,terrain(x*16,z*16)+(paved?.045:.014),z);
    stamp.rotation.y=yaw;
    stamp.scale.setScalar(size);stamp.updateMatrix();
    mesh.setMatrixAt(i,stamp.matrix);mesh.instanceMatrix.needsUpdate=true;
  }
  let lastX,lastZ,base=0,cursor=0;
  mesh.userData.tracks=(P,f)=>{
    const x=P.x/16,z=P.y/16;
    const trail=f.edition===1&&f.seen?.snare==='track'&&(f.step===0||f.step===1&&!f.seen.measure);
    mesh.visible=trail||frost.value>.46;
    mesh.material.color.setHex(trail?0x281f46:0x617597);
    const paired=mesh.visible&&f.winter?.index===10;
    if(!mesh.visible||paired!==(base>0)){
      cursor=0;lastX=lastZ=undefined;
      base=mesh.count=paired?memory:0;
      if(paired)for(let i=0;i<memory;i++){
        const child=i<24,j=child?i:i-24,side=j%2?1:-1;
        const v=j/(child?23:19);
        place(i,440.5+(child?.34:-.34)+side*.085+.11*Math.sin(v*5),
          210.15-v*7.94,side*.1,child?.87:1.34);
      }
    }
    if(!mesh.visible)return;
    const dx=x-lastX,dz=z-lastZ,d=Math.hypot(dx,dz);
    if(lastX===undefined||P.jz>0||P.dead||d>1.5){
      lastX=x;lastZ=z;return;
    }
    if(d<.32)return;
    const yaw=Math.atan2(-dx,-dz);
    for(let k=.32;k<=d;k+=.32){
      const side=cursor%2?1:-1;
      lastX+=dx*.32/d;lastZ+=dz*.32/d;
      place(base+cursor,lastX-side*dz*.081/d,lastZ+side*dx*.081/d,yaw+side*.09,trail?1.34:.86);
      cursor=(cursor+1)%limit;
      mesh.count=Math.min(base+limit,mesh.count+1);
    }
  };
  return mesh;
}

function paving(terrain,city,kit,frost){
  const columns=city?7:3,rows=city?31:34;
  const name=city?'Dressed':'Fieldstone';
  const geo=kit?.[name]||new T.BoxGeometry(1,.155,1).translate(0,-.0775,0);
  const tiles=new T.InstancedMesh(geo,new T.MeshStandardMaterial({
    roughness:city ? .78:.96,vertexColors:!!kit,map:swatch(city?'flags':'lichen')
  }),columns*rows+(city?0:Object.keys(stations).length*3));
  if(!city){
    snowcap(tiles.material,frost,.87);
    tiles.material.roughness=.66;weatherStone(tiles.material);
  }
  tiles.name=name;
  tiles.receiveShadow=true;
  const group=new T.Group();
  group.userData.path=true;
  group.add(tiles);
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
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const n=j*columns+i,v=Math.sin(n*792.41);
    const x=(city?416.5:440.5)+(i-(columns-1)/2)*.68+(j%2)*(city ? .17:.14);
    const z=(city?192.6:202)+j*.51;
    const edge=city&&(i===0||i===columns-1);
    const tint=edge?0x687486:palette[(n*7+j*3+Math.round(v+1))%palette.length];
    if(!city){
      // Irregular, shaded shoulders around a worn strip down the middle.
      const edgeLight=i===1?1.22:.89+.19*Math.cos(j*1.37);
      const opening=.98+.12*Math.cos(j*.52)+.08*Math.sin(j*1.97+i*2);
      set(n,x,z,.66+v*.012,.456+v*.025,v*.072+(n%2)*Math.PI,tint,edgeLight*opening);
      continue;
    }
    set(n,x,z,.657,.49,v*.009+(n%2)*Math.PI,tint,.89+v*.11);
    if(stars&&i===3&&j%5===2){
      stone.scale.setScalar(1);stone.updateMatrix();
      stars.setMatrixAt(Math.floor(j/5),stone.matrix);
    }
  }
  if(!city){
    let n=columns*rows;
    for(const [sx,sz] of Object.values(stations)){
      const side=Math.sign(sx-440.5);
      for(let j=0;j<3;j++){
        const x=440.5+side*(1.23+j*.42),z=sz+1.13+Math.sin(j*1.8)*.09;
        set(n++,x,z,.4,.53-j*.04,side*(j-1)*.21,0xb3a387,.82+j*.08);
      }
    }
  }
  if(kit){
    const blooms=new T.InstancedMesh(kit.Bellstar,new T.MeshLambertMaterial({
      side:T.DoubleSide,vertexColors:true
    }),city?24:48);
    blooms.name='Bellstars';blooms.receiveShadow=true;
    for(let i=0;i<blooms.count;i++){
      const cluster=Math.floor(i/3),offset=i%3-1;
      const side=cluster%2?1:-1;
      const x=(city?416.5:440.5)+side*((city?2.61:1.25)+.115*Math.sin(i*3.71));
      const z=(city?193.6:202.84)+cluster*(city?1.83:1.02)+offset*.18;
      stone.position.set(x,terrain(x*16,z*16),z);
      stone.rotation.set(0,i*2.4,0);
      stone.scale.setScalar(1.18+.33*Math.cos(i*4.6));
      stone.updateMatrix();blooms.setMatrixAt(i,stone.matrix);
      blooms.setColorAt(i,color.set(city?0xffd688:i%3?0xffb7cf:0xfff6ff));
    }
    group.add(blooms);
  }
  return group;
}
// A low bed below the ward stones closes green slivers between joints.
// Petals along the verge share a single geometry and material per district.
function verge(terrain,city){
  const group=new T.Group();
  group.userData.path=true;
  {
    const bed=new T.PlaneGeometry(city?4.64:2.1,city?15.7:17.2,city?7:5,city?32:36).rotateX(-Math.PI/2);
    const p=bed.attributes.position;
    for(let i=0;i<p.count;i++){
      const z=(city?200.27:210.42)+p.getZ(i);
      const x=(city?416.58:440.57+.062*Math.sin(z*3.1))+p.getX(i);
      p.setXYZ(i,x,terrain(x*16,z*16)+(city ? .012:.009),z);
      if(!city)bed.attributes.uv.setXY(i,x*1.4,z*1.4);
    }
    bed.computeVertexNormals();
    const joints=new T.Mesh(bed,new T.MeshLambertMaterial({color:city?0x50443f:0x4f563e,map:city?null:swatch('lichen')}));
    joints.receiveShadow=true;
    group.add(joints);
  }
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,.04,-1,-.55,0,.11,0,.09,.28,.55,0,.11,0,.23,1],3));
  leaf.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);leaf.computeVertexNormals();
  const count=city?76:155;
  const litter=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),count);
  const obj=new T.Object3D(),col=new T.Color();
  let seed=city?197:607;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<count;i++){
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
function dressHearth(scene){
  const bell=scene.getObjectByName('DoorBell'),patch=scene.getObjectByName('PitchPatch');
  const soot=scene.getObjectByName('SootSun'),brace=scene.getObjectByName('StormBrace');
  let fire;
  scene.traverse(o=>{if(o.material?.name==='ffad33*')fire=o.material});
  const amber=fire?.color.clone();
  scene.userData.story=(f,t,calm)=>{
    const n=f.winter?.index||0;
    if(bell)bell.visible=f.step>=5;
    if(patch)patch.visible=n>=1;
    if(soot)soot.visible=f.step===5&&n===5;
    if(brace)brace.visible=f.step===5&&n>=7;
    scene.userData.firelight=f.step<2||f.step>=5;
    if(fire){
      // After the breach the fire stays out until the child comes home.
      const cold=f.step>=2&&f.step<5;
      if(cold)fire.color.setHex(0x19304b);
      else fire.color.copy(amber);
      fire.emissiveIntensity=cold ? .035 : calm ? .85 : .85+.044*Math.sin(t*3.2)+.027*Math.sin(t*7);
    }
  };
}

function dressPennants(scene){
  const west=scene.getObjectByName('WestPennant'),east=scene.getObjectByName('EastPennant');
  const torn=scene.getObjectByName('TornPennant');
  if(!west||!east||!torn)return;
  const breeze={value:0};
  const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  // Fold the free ends and their shadows together, pinned at the rail.
  fabric.onBeforeCompile=shadow.onBeforeCompile=shader=>{
    shader.uniforms.uBreeze=breeze;
    shader.vertexShader='uniform float uBreeze;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      float hem=clamp((3.22-position.y)*.58,0.,1.);
      float beat=uBreeze*2.5+position.x*2.7-hem*4.;
      transformed.z+=hem*hem*(.085+.13*sin(beat));
      transformed.x+=hem*.05*sin(beat*.64);`);
  };
  for(const flag of [west,east,torn]){
    flag.material=fabric;
    flag.customDepthMaterial=shadow;
    flag.geometry.computeBoundingSphere();
    flag.geometry.boundingSphere.radius+=.24;
  }
  scene.userData.story=(f,t,calm)=>{
    const w=f.winter;
    // The right-hand cloth comes off the bar for the loom. The blade
    // and its pedestal remain independent of the missing pennant.
    const mend=f.step===5&&w?.index===3;
    torn.visible=mend&&!w.step;
    east.visible=!mend;
    breeze.value=calm?0:t;
  };
}

export async function forestSet(terrain,city=false,glowTex,frost={value:0}){
  const loader=new GLTFLoader().register(landmarkSurfaces);
  let ready;
  const kit=footway().then(parts=>ready=parts);
  const objects=await Promise.all((city?borough:landmarks).map(async ([name,x,z,w,d,turn])=>{
    const version=['arlen','college','infirmary'].includes(name)?'?v=338':
      name==='oath'||name==='cottage'?'?v=336':'';
    const {scene}=await loader.loadAsync(new URL('../../models/eclipse/'+name+'.glb'+version,import.meta.url).href);
    // The oath's solid base is only .8 tiles wide on either side of centre.
    // The pennants at ±1.3 project much farther into the camera path.
    scene.userData.width=name==='post' ? .84 : name==='beacon' ? .64 : name==='font'?1.73:name==='oath'?2.05:Math.max(w,d);
    scene.rotation.y=turn||0;
    scene.position.set(x,terrain(x*16,z*16),z);
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.castShadow=mesh.receiveShadow=true;
      const m=mesh.material;
      finishSurface(mesh);
      if(!city&&m.map===swatch('slate'))snowcap(m,frost,1);
      if(name==='beacon'&&m.emissive?.getHex())scene.userData.lamp=m;
    });
    if(name==='post'){
      const marks=[1,2,3].map(i=>scene.getObjectByName('PracticeCut'+i));
      const target=scene.getObjectByName('post');
      const edge=new T.MeshBasicMaterial({vertexColors:true});
      for(const mark of marks)if(mark)mark.material=edge;
      let previous,impact=0;
      scene.userData.drill=(f,dt,calm)=>{
        // The ward reuses f.cuts. Forest practice must not pre-mark the
        // second target while the family is still settling in.
        const count=city?(f.sealed?3:f.step>=15?Math.min(2,f.cuts||0):0):Math.min(3,f.cuts||0);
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
    if(name==='oath'){
      scene.userData.blade=scene.getObjectByName('EliasBlade');
      dressPennants(scene);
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
    if(name==='cottage')dressHearth(scene);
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
      const amber=glass?.color.clone();
      // The exported bell shares the lamp origin. Pivot it at the hook.
      if(bell){
        bell.geometry.translate(0,-2.31,-.285);bell.position.set(0,2.31,.285);
        // Fine brass wire around the lip and the sun from the keeper's oath.
        const trim=new T.InstancedMesh(new T.TorusGeometry(1,.032,5,40),new T.MeshBasicMaterial({color:0xffdc8b}),3);
        const ring=new T.Object3D();
        for(const [i,r,y] of [[0,.093,-.35],[1,.079,-.327],[2,.046,-.242]]){
          ring.rotation.x=Math.PI/2;ring.scale.setScalar(r);ring.position.set(0,y,0);
          ring.updateMatrix();trim.setMatrixAt(i,ring.matrix);
        }
        trim.visible=false;bell.add(trim);
        const badge=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0x603426}),9);
        for(let i=0;i<9;i++){
          const a=i*Math.PI/4;
          ring.position.set(i?Math.sin(a)*.024:0,-.282+(i?Math.cos(a)*.024:0),.062-(i?Math.cos(a)*.011:0));
          ring.rotation.set(-.38,0,i?-a:.785);
          ring.scale.set(i?.004:.018,i?.012:.018,.008);ring.updateMatrix();badge.setMatrixAt(i,ring.matrix);
        }
        badge.visible=false;bell.add(badge);
        scene.userData.filigree=[trim,badge];
      }
      let toll;
      scene.userData.wayside=(f,t,gentle)=>{
        const winter=f.winter;
        if(bell){
          bell.visible=f.step===0||(f.step===1&&f.line!=null&&!f.interlude);
          for(const detail of scene.userData.filigree)detail.visible=f.step===1;
          const ringing=bell.visible&&f.step===1&&f.line===2;
          if(ringing)toll??=t;else toll=undefined;
          const elapsed=t-(toll??t);
          bell.rotation.z=gentle?0:ringing?.64*Math.sin(10*elapsed)*Math.exp(-1.35*elapsed):.043*Math.sin(2*t);
        }
        if(coat)coat.visible=f.step===5&&winter?.index===7&&!winter.step;
        if(rolls)rolls.visible=f.step===5&&winter?.index===8;
        if(glass){
          if(f.step>0)glass.color.copy(amber);
          else glass.color.setHex(0x254656);
          glass.emissiveIntensity=f.step===1&&f.line!=null?.44:f.step>0?1.6:0;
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
      flame.scale.setScalar(1.9);
      scene.userData.flame=flame;
      scene.add(flame);
      const pool=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({map:glowTex,color:0xffad52,opacity:.52,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      pool.rotation.x=-Math.PI/2;pool.position.y=.105;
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
  const border=verge(terrain,city),valley=district(terrain,city);
  if(!city){
    const tracks=bootprints(terrain,frost);
    path.add(tracks);
    const [joints,petals]=border.children;
    snowcap(joints.material,frost,.54);
    const firs=valley.getObjectByName('Western firs').material.clone();
    snowcap(firs,frost,.85);
    for(const side of ['Western firs','Eastern firs'])valley.getObjectByName(side).material=firs;
    const bank=lanternBank(terrain);
    const beams=canopyLight(terrain);border.add(bank,beams);
    path.userData.tracks=(P,f,t,gentle)=>{
      beams.userData.phase(f);
      if(f.edition===1&&f.step<=1&&!f.done)bank.userData.dusk(t,gentle);
      else bank.visible=false;
      petals.visible=frost.value<.49;
      tracks.userData.tracks(P,f);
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
    const side=i%2?-1:1,z=203.19+i*.354,x=440.51+side*(1.47+.38*Math.sin(13*i)**2);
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
      const k=.59+j*.066,r=.061-j*.004;
      const bloom=at(k,r*c,r*s),lip=at(k-.09,r*c*1.74,r*s*1.74);
      for(const sign of [-1,1]){
        const edge=at(k-.068,r*(1.4*c+.62*s*sign),r*(1.4*s-.62*c*sign));
        triangle(at(k+.035),bloom,edge,i%3?0x9471e6:0xf67384);
        triangle(bloom,edge,lip,i%3?0xe1beff:0xffe2ab);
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
