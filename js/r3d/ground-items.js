import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {droppable} from '../ground-items.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Build each small still life once. Bake the colors into its vertices so all
// instances of a kind share one draw, including straps, seams and labels.
function model(kind){
  const parts=[];
  function add(geo,color,x,y,z,rz=0){
    geo.rotateZ(rz).translate(x,y,z);
    if(geo.index)geo=geo.toNonIndexed();
    geo.deleteAttribute('uv');
    const col=new T.Color(color), n=geo.attributes.position.count, colors=new Float32Array(n*3);
    for(let i=0;i<n;i++)col.toArray(colors,i*3);
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(geo);
  }
  const box=(w,h,d,...args)=>add(new T.BoxGeometry(w,h,d),...args);
  const cylinder=(r,h,...args)=>add(new T.CylinderGeometry(r,r,h,10),...args);
  const gem=(r,...args)=>add(new T.OctahedronGeometry(r),...args);
  const round=(r,...args)=>add(new T.SphereGeometry(r,9,6),...args);
  const cream='#fff3d2',dark='#283348',gold='#ffbb46',teal='#22cbbb',pink='#ff5379';
  switch(kind){
    case 'cargoTray':
      box(1.42,.08,.76,dark,0,.04,0);
      for(const sign of [-1,1]){
        box(.05,.15,.76,teal,sign*.69,.08,0);
        box(1.34,.045,.045,gold,0,.08,sign*.36);
      }
      break;
    case 'parcel':
      box(.58,.38,.44,'#cd8444',0,.19,0);
      box(.12,.39,.45,'#f8c57b',0,.195,0);
      box(.16,.01,.12,cream,.16,.39,.08);
      for(let i=0;i<4;i++)box(.012,.015,.07,dark,.11+i*.026,.39,.08);
      break;
    case 'toolbox': case 'lunch': {
      const tool=kind==='toolbox', color=tool?'#ec4858':'#41d7c1';
      box(.55,.23,.36,tool?dark:cream,0,.115,0);
      box(.58,.09,.38,color,0,.27,0);
      for(const side of [-1,1]){
        box(.065,.1,.026,gold,side*.16,.21,.19);
        box(.05,.09,.06,dark,side*.1,.35,0);
      }
      box(.25,.046,.06,color,0,.4,0);
      break;
    }
    case 'grocery': case 'satchel': {
      const bag=kind==='grocery';
      box(.43,.38,.28,bag?'#eed09d':'#704533',0,.2,0);
      for(const z of [-.08,.08])add(new T.TorusGeometry(.1,.016,5,12,Math.PI),bag?'#8d5331':gold,0,.385,z);
      box(.32,.18,.045,bag?teal:'#b9744a',0,.21,.145);
      if(bag){round(.095,pink,.1,.39,0);box(.085,.44,.08,'#ffbd59',-.12,.4,.02,.2);}
      else box(.075,.08,.02,gold,0,.19,.175);
      break;
    }
    case 'cans':
      for(const [x,z,color] of [[-.12,.07,pink],[.1,.04,teal],[0,-.13,gold]]){
        cylinder(.092,.27,color,x,.135,z);
        for(const y of [.02,.265])cylinder(.096,.016,'#d2e2ed',x,y,z);
        cylinder(.094,.056,cream,x,.17,z);
        cylinder(.026,.01,dark,x,.28,z+.036);
      }
      break;
    case 'books':
      for(let i=0;i<3;i++){
        const y=.05+i*.105,x=i%2?.045:0;
        box(.45,.085,.34,cream,x,y,0);
        box(.49,.022,.37,[teal,pink,dark][i],x,y+.05,0);
        box(.035,.105,.37,[teal,pink,dark][i],x-.23,y,0);
      }
      box(.25,.01,.06,gold,0,.33,0);
      break;
    case 'basket':
      box(.56,.15,.42,'#975129',0,.08,0);
      for(const s of [-1,1]){
        box(.6,.07,.03,'#ecad63',0,.19,.21*s);
        box(.03,.07,.42,'#d98b48',.28*s,.19,0);
      }
      for(let i=0;i<6;i++)round(.092,i%2?pink:'#ff8e32',i%3*.18-.18,.23,i<3?-.1:.1);
      break;
    case 'wood':
      for(const [y,z] of [[.1,-.1],[.1,.1],[.255,0]]){
        cylinder(.095,.53,'#8a4b29',0,y,z,Math.PI/2);
        cylinder(.073,.546,'#ffc480',0,y,z,Math.PI/2);
      }
      box(.07,.32,.32,cream,0,.17,0);
      break;
    case 'berry': case 'pepper':
      for(let i=0;i<5;i++){
        const x=i===4?0:(i%2-.5)*.21,z=i===4?0:i<2?.1:-.1,y=i===4?.26:.105;
        round(.11,kind==='berry'?'#649bff':'#ff593e',x,y,z);
        gem(.055,'#75cd64',x,y+.102,z);
      }
      break;
    case 'tonic':
      round(.18,'#ff3657',0,.18,0);cylinder(.08,.2,'#d93260',0,.34,0);
      cylinder(.095,.065,gold,0,.45,0);
      for(const w of [.04,.16])box(w,.2-w,.03,cream,0,.18,.176);
      break;
    case 'fish': case 'cfish':
      add(new T.SphereGeometry(.15,10,7).scale(1.55,.65,1),kind==='fish'?teal:'#e99b52',0,.103,0);
      gem(.13,kind==='fish'?'#357ec2':gold,-.24,.11,0);
      round(.033,dark,.135,.18,.035);
      break;
    case 'meat': case 'cooked':
      cylinder(.038,.51,cream,0,.14,0,Math.PI/2);
      cylinder(.14,.28,kind==='meat'?pink:'#ad4f28',0,.14,0,Math.PI/2);
      for(const x of [-.25,.25])round(.064,cream,x,.14,0);
      break;
    case 'hide':
      cylinder(.135,.49,'#a86337',0,.14,0,Math.PI/2);
      for(const x of [-.14,.14])cylinder(.141,.04,cream,x,.14,0,Math.PI/2);
      break;
    case 'coin':
      for(let i=0;i<7;i++)cylinder(.128,.044,i%2?gold:'#ffe673',i<5?-.09:.13,.024+(i%5)*.047,i<5?-.05:.09);
      break;
    case 'gel':
      round(.19,teal,0,.16,0);round(.07,'#a1fff2',.05,.3,.07);break;
    default: {
      const color=({stone:'#9baabb',iron:'#b9dbed',ember:'#ff7734',essence:'#b785ff',cinder:'#952e50'})[kind] || teal;
      gem(.21,color,0,.2,0);
      gem(.125,color,-.16,.12,.09);
      gem(.105,kind==='stone'?'#64788c':gold,.14,.11,.13);
    }
  }
  return mergeGeometries(parts);
}

export function groundItems(scene,G,tile,gy,inShot,indoorBase,carMesh){
  const shrink=new T.Vector3();
  const batches=new Map(), matrix=new T.Matrix4(), birth=new WeakMap();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});
  const group=new T.Group();group.name='Ground items';scene.add(group);
  // One soft contact-shadow pass for the entire patch, even at night.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');
  const fade=ctx.createRadialGradient(16,16,0,16,16,16);
  fade.addColorStop(0,'#151329aa'); fade.addColorStop(.55,'#15132970'); fade.addColorStop(1,'#15132900');
  ctx.fillStyle=fade; ctx.fillRect(0,0,32,32);
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),512);
  shadow.count=0; shadow.frustumCulled=false; group.add(shadow);
  // Skip GPU uploads when only the camera moved and instances did not.
  function write(m){
    const i=m.count++;
    const buffer=m.instanceMatrix.array;
    for(let j=0;j<16;j++){
      if(buffer[i*16+j]===Math.fround(matrix.elements[j]))continue;
      m.setMatrixAt(i,matrix);
      m.userData.changed=true;
      break;
    }
  }
  function flush(m){
    m.visible=m.count>0;
    if(!m.visible || !m.userData.changed)return;
    m.userData.changed=false;
    m.instanceMatrix.clearUpdateRanges();
    m.instanceMatrix.addUpdateRange(0,m.count*16);
    m.instanceMatrix.needsUpdate=true;
  }
  // Defer decoding until a visible resource actually needs it. Keep the
  // local silhouettes for offline saves and while the kit is in flight.
  const kit=new Map(),requested=new Set(),retryAfter=new Map();
  function requestLoot(id){
    if(requested.has(id)||performance.now()<retryAfter.get(id))return;
    requested.add(id);
    new GLTFLoader().loadAsync(new URL('../../models/eclipse/'+id+'-loot.glb',import.meta.url).href)
      .then(({scene})=>{
        for(const part of scene.children){
          if(!part.geometry?.attributes.color)continue;
          const geo=part.geometry;
          geo.name=id+'-'+part.name;
          kit.set(part.name,geo);
          const batch=batches.get(part.name);
          if(!batch)continue;
          batch.geometry.dispose();
          batch.geometry=geo;
          batch.boundingSphere=null;
        }
      }).catch(()=>{
        requested.delete(id);
        retryAfter.set(id,performance.now()+30000);
      });
  }
  function batch(kind){
    if(!kit.has(kind))requestLoot(kind==='coin'||droppable.has(kind)?'trail':'street');
    let m=batches.get(kind);
    if(m)return m;
    m=new T.InstancedMesh(kit.get(kind)||model(kind),mat,128);
    m.name=kind;m.count=0;m.frustumCulled=false;m.receiveShadow=true;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(m);batches.set(kind,m);
    return m;
  }
  function put(q,t){
    let {x,y}=q;
    const u=q.age===undefined ? 0 : Math.min(1,q.age/.54);
    if(u){
      x+=(G.P.x-x)*u*u;
      y+=(G.P.y-y)*u*u;
    }
    if((x-G.P.x)**2+(y-G.P.y)**2>(15*tile)**2 || !inShot(x,y,1,.7))return;
    const kind=q.model || q.item;
    const m=batch(kind);
    let lift=0;
    if(q.age!==undefined)lift=.15+.7*u+2.6*u*(1-u);
    else if(!q.model && !G.gentle){
      if(!birth.has(q))birth.set(q,t);
      const u=(t-birth.get(q))/.58;
      if(u<1)lift=.38*Math.abs(Math.sin(u*Math.PI*2))*(1-u);
    }
    matrix.makeRotationY((x*.17+y*.29)%6.28);
    const scale=(kind==='berry'?.72:kind==='pepper'?.8:1)*(1-.8*u*u*u);
    if(scale!==1)matrix.scale(shrink.setScalar(scale));
    const ground=gy(x,y);
    matrix.setPosition(x/tile,ground+.012+lift,y/tile);
    write(m);
    if(q.age===undefined && shadow.count<shadow.instanceMatrix.count){
      const width=(q.model ? .91 : .68)-lift*.3;
      matrix.scale(shrink.set(width,1,width*.85));
      matrix.setPosition(x/tile,ground+.015,y/tile);
      write(shadow);
    }
  }
  const roofs=new WeakMap(),bounds=new T.Box3();
  function putStorage(q){
    if(!inShot(q.x,q.y,2.6,.65))return;
    let h=indoorBase+q.top;
    if(q.car){
      const mesh=carMesh(q.car);
      if(!mesh)return;
      if(!roofs.has(mesh))roofs.set(mesh,bounds.setFromObject(mesh).max.y);
      h=roofs.get(mesh)+(q.item==='cargoTray'?0:.08);
    }
    matrix.makeRotationY(q.angle||0);
    if(q.scale!=null)matrix.scale(shrink.setScalar(q.scale));
    matrix.setPosition(q.x/tile,h+.009,q.y/tile);
    write(batch(q.item));
  }
  return (t,staged=false)=>{
    group.visible=!staged && G.started && (!G.indoor || G.storageLoot.interior);
    if(!group.visible)return;
    shadow.count=0;
    for(const m of batches.values())m.count=0;
    G.storageLoot.visible(putStorage);
    if(!G.indoor){
      if(!G.gentle)for(const q of G.pickupFX)put(q,t);
      for(const q of G.remains)put(q,t);
      for(const q of G.deposits())put(q,t);
      for(const q of G.streetItems())if(!G.opened(q))put(q,t);
    }
    flush(shadow);
    for(const m of batches.values())flush(m);
  };
}
