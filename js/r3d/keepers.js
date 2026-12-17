import {breach} from './breach.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {keepers,visitor,courier,guardReady} from '../eclipse/keepers.js';

// Each Blender part has its origin at its joint. Only one instance of a
// speaker ever exists, including when Quill leaves the street to follow.
export function cast(scene,ground){
  let drawBreach,fleeAt;
  function hare(f,t,gentle){
    const released=f.seen?.snare==='free'||(f.seen?.snare==='track'&&f.step===1);
    if(f.step>1||f.step===1&&f.seen?.snare==='free')return;
    const r=figures.get('snowhare');
    if(!r||r.retry<performance.now()){load('snowhare');return}
    if(!r.root)return;
    const {root,bones}=r;
    if(!released&&f.seen?.snare)return;
    if(released)fleeAt??=t;
    const run=released?t-fleeAt:0;
    if(released&&(gentle||run>1.6))return;
    const x=(f.step===0?440.5:439.9)+run*1.5,z=(f.step===0?212.5:210.6)-run*2.2;
    root.visible=true;
    root.position.set(x,ground(x*16,z*16)+.035+.23*Math.abs(Math.sin(10*run)),z);
    root.rotation.y=released?2.55:-.8;
    bones.HareHead.rotation.y=gentle?0:.16*Math.sin(3*t);
    bones.EarR.rotation.x=gentle?0:.28*Math.pow(Math.sin(t*4),8);
    bones.EarL.rotation.z=gentle?0:.22*Math.sin(3*t);
  }
  const figures=new Map(),loader=new GLTFLoader();
  let lastX,lastZ;
  function load(id){
    const record={retry:Infinity};
    figures.set(id,record);
    loader.load(new URL('../../models/eclipse/'+id+'.glb',import.meta.url).href,({scene:root})=>{
      const bones={};
      root.traverse(o=>{
        if(o.isMesh){o.castShadow=o.receiveShadow=true;bones[o.name]=o}
      });
      root.visible=false;
      record.root=root;record.bones=bones;
      scene.add(root);
    },undefined,err=>{
      record.retry=performance.now()+20000;
      console.warn('Chapter character unavailable',id,err);
    });
  }
  function show(id,P,t,dt,gentle,following,flight){
    const who=keepers[id],r=figures.get(id);
    if(!r||r.retry<performance.now()){load(id);return}
    if(!r.root)return;
    const {root,bones:b}=r,px=P.x/16,pz=P.y/16;
    const reach=flight&&!gentle?Math.sin(Math.PI*(t-flight.at)/.85):0;
    const x=following?px-.67+reach*((flight?.x??px)-px+.67):who.x;
    const z=following?pz+.41+reach*((flight?.z??pz)-pz-.41):who.z;
    const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz);
    if(d>19)return;
    root.visible=true;
    const target=Math.atan2(dx,dz),toward=1-Math.exp(-6*dt);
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
      const flap=gentle?0:Math.sin(t*10.7);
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
      b.OwlHead.rotation.z=gentle?0:.13*Math.sin(t*1.72);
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
    if(!drawBreach&&f?.edition===1&&!f.done)drawBreach=breach(scene,ground);
    if(drawBreach)drawBreach(G);
    for(const r of figures.values())if(r.root)r.root.visible=false;
    circle.visible=mark.visible=false;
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
      mark.visible=!f[id]?.won;
      mark.position.set(x,ground(x*16,z*16)+.087,z);
      show(id,P,t,dt,gentle,false);
    }
    if(courier(f))show('quill',P,t,dt,gentle,true,G.quillFlight);
    else lastX=undefined;
  };
}
