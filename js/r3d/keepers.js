import {breach} from './breach.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {keepers,visitor,courier,guardReady} from '../eclipse/keepers.js';
import {SNARE} from '../eclipse/passage.js';

// Each Blender part has its origin at its joint. Only one instance of a
// speaker ever exists, including when Quill leaves the street to follow.
export function cast(scene,ground,glowTex,cottageY){
  const shade=new T.Mesh(new T.PlaneGeometry(.73,.49).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:glowTex,color:0x170f2a,transparent:true,depthWrite:false}));
  shade.visible=false;scene.add(shade);
  let drawBreach,hopAt,homeAt,prints,lastStep;
  const RUN_HOPS=Math.max(4,Math.round(Math.hypot(440.9-SNARE[0],209.7-SNARE[1])/1.15));
  // A saved lamp or notch has already been reached. Resume there without
  // replaying the escape or snapping back to the snare during a close-up.
  function hare(f,t,gentle){
    if(f.step>1||f.step===1&&f.seen?.measure)return;
    const r=figures.get('snowhare');
    if(!r||r.retry<performance.now()){load('snowhare');return}
    if(!r.root)return;
    const {root,bones}=r,choice=f.seen?.snare;
    const toPost=f.step===1&&(f.line==null||!!f.interlude);
    if(!choice)hopAt=homeAt=undefined;
    else hopAt??=lastStep===undefined?t-2:t;
    if(toPost)homeAt??=lastStep===undefined||f.interlude?t-2:t;
    lastStep=f.step;
    const tracked=choice==='track';
    // Four short hops to the lamp, or straight to cover on the far verge.
    // On the first toll both paths converge at the red post.
    let x=SNARE[0],z=SNARE[1],lift=0,turn=-1.32,stride=0;
    if(choice){
      const start=toPost?homeAt:hopAt;
      const endX=tracked?440.19:441.65,endZ=tracked?210.23:209.18;
      /* it bolts for home in long bounds, a little faster than you can run */
      const hops=toPost?5:RUN_HOPS;
      const elapsed=gentle?1:Math.min(1,(t-start)/(toPost?1.56:hops*.25));
      const phase=elapsed*hops,arc=phase%1;
      const u=(Math.floor(phase)+arc*arc*(3-2*arc))/hops;
      const sx=toPost?endX:x,sz=toPost?endZ:z;
      const dx=(toPost?441.07:endX)-sx,dz=(toPost?206.41:endZ)-sz;
      x=sx+dx*u;z=sz+dz*u;
      lift=(toPost?.195:.27)*4*arc*(1-arc);
      stride=Math.sin(arc*Math.PI*2);
      turn=elapsed<1?Math.atan2(dx,dz):toPost?-.66:tracked?.61:-.79;
      if(tracked){
        prints??=snowPrints(scene,ground);
        prints.show(toPost,phase,endX,endZ);
      }
    }
    root.visible=true;
    root.position.set(x,ground(x*16,z*16)+.035+lift,z);
    shade.visible=true;shade.position.set(x,ground(x*16,z*16)+.054,z);
    shade.material.opacity=.65-lift*1.65;
    root.rotation.y=turn;
    // Short scanning movements between longer still periods.
    const listen=gentle?0:Math.tanh(5*Math.sin(t*1.37));
    // Tuck the forelegs on the rise, then reach forward before landing.
    // Optional pivots allow an older cached hare to finish the same run.
    if(bones.Forefeet)bones.Forefeet.rotation.x=.53*stride-.71*lift;
    if(bones.Hindfeet)bones.Hindfeet.rotation.x=.39*stride+.63*lift;
    const breath=gentle||lift?0:Math.sin(t*5.6);
    bones.Hare.scale.y=1+.012*breath;
    bones.HareHead.position.y=.247+.003*breath;
    bones.HareHead.rotation.y=.104*listen;
    bones.HareHead.rotation.x=gentle?0:.018*Math.sin(t*4.2)+lift*.45;
    bones.EarR.rotation.x=gentle?0:-.17*Math.pow(Math.sin(t*2),12)-lift;
    bones.EarL.rotation.z=gentle?0:.087*listen;
  }
  const figures=new Map(),loader=new GLTFLoader();
  let lastX,lastZ;
  function load(id){
    const record={retry:Infinity};
    figures.set(id,record);
    loader.load(new URL('../../models/eclipse/'+id+'.glb'+(id==='snowhare'?'?v=351':''),import.meta.url).href,({scene:root})=>{
      const bones={};
      root.traverse(o=>{
        if(o.isMesh){
          o.castShadow=o.receiveShadow=true;bones[o.name]=o;
          if(id==='iven'||id==='quill'||id==='snowhare')dress(o,id);
        }
      });
      root.visible=false;
      if(id==='snowhare'){
        root.name='Wayside hare';
        bones.HareHead.attach(bones.EarL);
        bones.HareHead.attach(bones.EarR);
        const whiskers=[],muzzle=bones.Forefeet ? .161 : .199;
        for(const side of [-1,1])for(let i=-1;i<=1;i++){
          whiskers.push(.036*side,.041+.004*i,muzzle,.078*side,.042+.011*i,muzzle+.008,
            .078*side,.042+.011*i,muzzle+.008,.13*side,.044+.022*i,muzzle-.008);
        }
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(whiskers,3));
        bones.HareHead.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xf6d2b7,transparent:true,opacity:.42})));
      }
      if(id==='iven'){
        root.name='Sir Iven';
        const sole=new T.PlaneGeometry(.47,.58).rotateX(-Math.PI/2);
        const ink=new T.MeshBasicMaterial({map:glowTex,color:0x100c10,transparent:true,opacity:.84,depthWrite:false});
        for(const side of [-1,1]){
          const contact=new T.Mesh(sole,ink);
          contact.position.set(.125*side,.001,.04);
          contact.layers.set(3);root.add(contact);
        }
        root.traverse(o=>o.layers.enable(3));
        scene.userData.watchReady=true;
      }
      record.root=root;record.bones=bones;
      scene.add(root);
    },undefined,err=>{
      record.retry=performance.now()+20000;
      console.warn('Chapter character unavailable',id,err);
    });
  }
  function show(id,P,t,dt,gentle,following,flight,watch){
    const who=keepers[id];
    let r=figures.get(id);
    if(!r||r.retry<performance.now()){
      load(id);
      r=figures.get(id);
    }
    if(!r.root)return;
    const {root,bones:b}=r,px=P.x/16,pz=P.y/16;
    const reach=flight&&!gentle?Math.sin(Math.PI*(t-flight.at)/.85):0;
    const x=following?px-.67+reach*((flight?.x??px)-px+.67):who.x;
    const z=following?pz+.41+reach*((flight?.z??pz)-pz-.41):who.z;
    const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz);
    if(d>19)return;
    root.visible=true;
    const target=watch?-.31:Math.atan2(dx,dz),toward=watch?1:1-Math.exp(-6*dt);
    const turn=target-root.rotation.y;
    root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*toward;
    if(id==='iven'){
      root.position.set(x,ground(x*16,z*16),z);
      root.scale.setScalar(.82);
      const breath=gentle?0:Math.sin(t*2.2);
      const welcome=1-T.MathUtils.smoothstep(d,1,3.2);
      b.Visor.rotation.x=.17*welcome+breath*.025;
      b.Lance.rotation.x=-.09*welcome+.012*breath;
      b.Shield.rotation.x=b.Buckler.rotation.x=.09*welcome;
      b.Visor.rotation.y=gentle?0:.07*Math.sin(t*1.18);
    }else{
      // Lead with the wrist on the downstroke and sweep back on recovery.
      const beat=t*10.7;
      const flap=gentle?0:Math.sin(beat)+.14*Math.sin(2*beat);
      const sweep=gentle?0:.16*Math.cos(beat);
      b.WingL.rotation.y=sweep;
      b.WingR.rotation.y=-sweep;
      b.WingL.rotation.x=b.WingR.rotation.x=-sweep*.86;
      const bob=gentle?0:.055*Math.sin(t*3);
      root.scale.setScalar(following?.55:.93);
      const y=ground(x*16,z*16)+(P.jz||0)*.55+1.05+bob-.65*reach;
      if(following){
        if(!Number.isFinite(lastX)||Math.hypot(lastX-px,lastZ-pz)>3)root.position.set(x,y,z);
        const k=1-Math.exp(-8*dt);
        root.position.x+=(x-root.position.x)*k;
        root.position.z+=(z-root.position.z)*k;
        root.position.y+=(y-root.position.y)*k;
        lastX=px;lastZ=pz;
      }else root.position.set(x,ground(x*16,z*16)+1.03+bob,z);
      b.WingL.rotation.z=-flap*.51;
      b.WingR.rotation.z=flap*.51;
      b.OwlHead.rotation.y=gentle?0:.28*Math.tanh(4*Math.sin(t*1.21));
      b.OwlHead.rotation.z=gentle?0:.045*Math.sin(t*1.72);
    }
  }
  function halo(color){
    const ring=new T.Mesh(new T.RingGeometry(.385,.412,24),new T.MeshBasicMaterial({color,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide}));
    ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
    return ring;
  }
  const circle=halo(0xffd781),mark=halo(0x8bf6ed);
  return (G,dt)=>{
    const {P,time:t,gentle}=G,f=P.stats.lostForest;
    if(!drawBreach&&f?.edition===1&&!f.done)drawBreach=breach(scene,ground,cottageY());
    if(drawBreach)drawBreach(G);
    for(const r of figures.values())if(r.root)r.root.visible=false;
    shade.visible=circle.visible=mark.visible=false;
    if(prints)prints.mesh.visible=false;
    if(!G.started||G.indoor||P.dead||P.car||P.riding||P.swim||!f?.campaign){
      lastX=undefined;return;
    }
    if(f.edition===1&&!f.done&&G.FLOOR===1)hare(f,t,gentle);
    if(guardReady(f)){
      circle.visible=true;
      circle.position.set(P.x/16,ground(P.x,P.y)+.16+(P.jz||0)*.55,P.y/16);
    }
    const id=visitor(f);
    if(id&&G.FLOOR===1){
      const {x,z}=keepers[id];
      mark.visible=!G.watchman&&!f[id]?.won;
      mark.position.set(x,ground(x*16,z*16)+.087,z);
      show(id,P,t,dt,gentle,false,null,G.watchman);
    }
    if(courier(f))show('quill',P,t,dt,gentle,true,G.quillFlight);
    else lastX=undefined;
  };
}

// One small swatch for both coats. Generate once at load, with mipmaps so
// individual guard hairs fade as the camera pulls back to the road.
let coatMap;
function coatTexture(){
  if(coatMap)return coatMap;
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#afafaf';ctx.fillRect(0,0,256,256);
  let seed=629;
  const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<4300;i++){
    const x=next()*256,y=next()*256,l=3+next()*15;
    const dx=next()*4-2+Math.sin(x*Math.PI/32)*3;
    ctx.strokeStyle=i%3?'#fff9dc65':'#2c1c17aa';
    ctx.lineWidth=.6+next();
    for(let j=y+l>256?-256:0;j<=0;j+=256){
      ctx.beginPath();ctx.moveTo(x,y+j);ctx.lineTo(x+dx,y+j+l);ctx.stroke();
    }
  }
  coatMap=new T.CanvasTexture(c);
  coatMap.wrapS=coatMap.wrapT=T.RepeatWrapping;
  return coatMap;
}
function dress(o,id){
  const mat=o.material;
  if(id==='iven'){
    mat.roughness=.59;mat.metalness=.18;
    return;
  }
  mat.roughness=.89;
  if(id==='snowhare')mat.metalness=0;
  mat.customProgramCacheKey=()=>'keeper-fur-79';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.coat={value:coatTexture()};
    shader.vertexShader='varying vec3 furPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      furPos=position;
    `);
    shader.fragmentShader='uniform sampler2D coat; varying vec3 furPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 hair=vec2(furPos.x+furPos.z*.67,furPos.y-.36*furPos.z);
      vec3 fleck=texture2D(coat,hair*4.).rgb;
      diffuseColor.rgb*=.19+1.25*fleck;
    `);
  };
}

// One impression per landing. A bounding hare brings the long hind feet
// past the forefeet. The split front pair is the tail of the arrow.
function snowPrints(scene,ground){
  const N1=Math.max(4,Math.round(Math.hypot(440.9-SNARE[0],209.7-SNARE[1])/1.15));
  const points=[],colors=[],indices=[];
  const rim=new T.Color(0x7dd5df),bed=new T.Color(0x223758);
  function pad(x,z,w,d){
    const start=points.length/3;
    points.push(x,0,z);
    colors.push(bed.r,bed.g,bed.b);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      points.push(x+w*Math.cos(a),0,z+d*Math.sin(a));
      const c=j<5?rim:bed;
      colors.push(c.r,c.g,c.b);
      indices.push(start,start+1+(j+1)%10,start+1+j);
    }
  }
  for(const side of [-1,1]){
    pad(side*.083,.083,.041,.084);
    pad(side*.042,-.075+side*.047,.034,.046);
    for(let k=-1;k<=1;k++)pad(side*.083+.024*k,.175-.008*k*k,.011,.016);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  const prints=new T.InstancedMesh(geo,new T.MeshBasicMaterial({vertexColors:true}),N1+5);
  prints.name='Hare bounds';prints.visible=false;prints.count=0;
  // The transforms arrive in two batches. Do not cache an incomplete sphere.
  prints.frustumCulled=false;
  scene.add(prints);
  const stamp=new T.Object3D();
  // The four marks are one rabbit landing, distinct from the boot tread.
  stamp.scale.setScalar(.74);
  let first=false,second=false;
  function leg(i,n,x,z,dx,dz){
    stamp.rotation.y=Math.atan2(dx,dz);
    for(let j=0;j<n;j++){
      const px=x+j*dx/n,pz=z+j*dz/n;
      stamp.position.set(px,ground(px*16,pz*16)+.036,pz);
      stamp.updateMatrix();
      prints.setMatrixAt(i+j,stamp.matrix);
    }
    prints.instanceMatrix.needsUpdate=true;
  }
  return {mesh:prints,show(toPost,phase,endX,endZ){
    if(!first){
      leg(0,N1,SNARE[0],SNARE[1],endX-SNARE[0],endZ-SNARE[1]);
      first=true;
    }
    if(toPost&&!second){
      leg(N1,5,endX,endZ,441.07-endX,206.41-endZ);
      second=true;
    }
    prints.count=Math.min(N1+5,(toPost?N1:0)+Math.ceil(phase));
    prints.visible=prints.count>0;
  }};
}
