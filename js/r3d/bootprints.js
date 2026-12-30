import * as T from 'three';
import {WATER,STONE} from '../world.js';

// A left boot seen from above. The instanced UV flips the arch on the
// opposite foot. Pale scuffed edges catch light around a dark pressed sole.
function leather(){
  const mask=document.createElement('canvas');
  mask.width=mask.height=192;
  const c=mask.getContext('2d');
  c.scale(1.5,1.5);
  for(const path of [
    'M9 59C3 36 4 12 23 5C42 -2 58 9 58 29C58 46 51 56 45 65L43 74Q27 70 15 78Z',
    'M15 87Q30 81 47 86L50 110Q50 124 34 125Q13 125 13 111Z'
  ]){
    const sole=new Path2D(path);
    c.lineJoin='round';
    c.lineWidth=4;c.strokeStyle='#ffffff70';c.stroke(sole);
    c.fillStyle='#454545';c.fill(sole);
    c.save();c.clip(sole);
    c.lineWidth=6;c.strokeStyle='#111111';c.stroke(sole);
    c.translate(1,2);c.lineWidth=2;c.strokeStyle='#c0c0c0';c.stroke(sole);
    c.lineWidth=1.6;c.strokeStyle='#1c1c1c';
    for(const y of [29,41,53,97,105]){
      c.beginPath();c.moveTo(10,y);c.lineTo(31,y+5);c.lineTo(55,y-1);c.stroke();
    }
    c.restore();
  }
  for(const [x,y] of [[17,23],[32,13],[47,21],[15,42],[47,41],[19,62],[39,61],[21,95],[41,94],[31,115]]){
    c.fillStyle='#aaaaaa';c.beginPath();c.arc(x,y+1,3.5,0,2*Math.PI);c.fill();
    c.fillStyle='#101010';c.beginPath();c.arc(x,y,2.9,0,2*Math.PI);c.fill();
  }
  // The other side of the atlas matches the journal's heel-less tracks.
  c.translate(64,0);
  c.fillStyle='#181420';c.strokeStyle='#c6daeea0';c.lineWidth=1.6;
  const pad=new Path2D('M8 60 Q9 41 32 47 Q59 46 52 70 L45 92 Q35 80 24 85 Z');
  c.fill(pad);c.stroke(pad);
  for(let j=0;j<5;j++){
    const x=10+j*11,y=31+2*(j-2)**2;
    c.beginPath();c.ellipse(x,y,4.6,9,.11*(j-2),0,Math.PI*2);c.fill();c.stroke();
    c.beginPath();c.moveTo(x-2,y-11);c.lineTo(x+2*(j-2),y-26);c.lineTo(x+2,y-11);c.fill();
  }
  return new T.CanvasTexture(mask);
}

// Two triangles per step. Keep the winter memory outside the live ring.
export function bootprints(terrain){
  const limit=48,memory=44,clock={value:0};
  const geo=new T.PlaneGeometry(.11,.216).rotateX(-Math.PI/2);
  const marks=new T.InstancedBufferAttribute(new Float32Array((limit+memory)*3),3);
  geo.setAttribute('mark',marks.setUsage(T.DynamicDrawUsage));
  const mat=new T.MeshLambertMaterial({map:leather(),transparent:true,depthWrite:false});
  mat.onBeforeCompile=s=>{
    s.uniforms.uTrailTime=clock;
    s.vertexShader='attribute vec3 mark; uniform float uTrailTime; varying float vWear;\n'+
      s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        if(mark.x<0.) vMapUv.x=1.-vMapUv.x;
        bool echo=abs(mark.x)>1.5;
        vMapUv.x=(vMapUv.x+(echo?1.:0.))*.5;
        float age=uTrailTime-mark.y;
        vWear=mark.z==0.?1.:1.-smoothstep(.38,1.,age*mark.z);
        if(echo)vWear*=smoothstep(0.,.22,age);`);
    s.fragmentShader='varying float vWear;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.a*=vWear;`);
  };
  const mesh=new T.InstancedMesh(geo,mat,limit+memory);
  mesh.name='Tracks home';mesh.frustumCulled=false;mesh.receiveShadow=true;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const stamp=new T.Object3D(),foot=new T.Vector3(),toe=new T.Vector3(),scale=new T.Vector3();
  let echoAt=0,lastX,lastZ,base=0,cursor=0,contact,rig,mode,owner,lane,until=0,lifetime=0;
  function clear(){
    lastX=lastZ=contact=rig=owner=mode=undefined;
    base=cursor=mesh.count=until=echoAt=clock.value=0;mesh.visible=false;
  }
  clear();
  mesh.userData.clear=clear;
  const ground=(x,z)=>terrain(x*16,z*16)+(lane?lane(x,z):0);
  function soleStamp(i,x,z,yaw,side,ratio=1){
    const length=.351*scale.y*ratio/.206,width=.171*scale.x*ratio/.091;
    stamp.position.set(x,ground(x,z)+.012,z);
    stamp.rotation.y=yaw;
    stamp.scale.set(width,1,length);stamp.updateMatrix();
    // Fit the plane to the actual hill at heel, toe and both edges. Only
    // sample on footfall, never on idle frames or for old impressions.
    const m=stamp.matrix.elements;
    for(const j of [0,8]){
      const d=j===8?.103:.045;
      const dx=d*m[j],dz=d*m[j+2];
      m[j+1]=(ground(x+dx,z+dz)-ground(x-dx,z-dz))/(2*d);
    }
    mesh.setMatrixAt(i,stamp.matrix);mesh.instanceMatrix.needsUpdate=true;
    const echo=Math.abs(side)>1;
    marks.setXYZ(i,side,echo?clock.value+.52:clock.value,i<base?0:echo?1/7:1/lifetime);marks.needsUpdate=true;
  }
  mesh.userData.tracks=(P,f,ch,child,frost,rain,dt,soleHeight,world,sound)=>{
    const trail=f.edition===1&&f.seen?.snare==='track'&&(f.step===0||f.step===1&&!f.seen.measure);
    const snow=!!child?.frost||f.step===5&&frost>.46;
    const walking=f.edition===1&&(f.away||f.step===0&&child);
    const nextMode=trail?'frost':snow?'snow':walking?(rain?'wet':'earth'):null;
    if(!nextMode){if(mode)clear();return}
    const paired=snow&&f.step===5&&f.winter?.index===10;
    if(nextMode!==mode||owner!==f||rig!==ch||paired!==(base>0)){
      clear();mode=nextMode;owner=f;rig=ch;lane=soleHeight;
      base=mesh.count=paired?memory:0;
      lifetime=trail?55:snow?38:rain?9:17;
      mat.color.setHex(trail?0x655682:snow?0x9ebfe2:rain?0xa5a4aa:0xb29a80);
      mat.opacity=(trail||snow) ? .95 : rain ? .86 : .76;
      const bone=ch?.bones['DEF-footL'];
      if(bone)bone.getWorldScale(scale);
      else scale.set(.37,.4,.4);
      if(paired)for(let i=0;i<memory;i++){
        const child=i<24,j=child?i:i-24,side=j%2?1:-1;
        const u=j/(child?23:19);
        if(f.campaign&&f.edition===1&&f.dawn&&f.mode!=='hardcore'){
          // The adult slows and crosses in to walk beside the child.
          const v=child?u:u+.064*Math.sin(u*Math.PI);
          const path=.11*Math.sin(v*5),sideStep=child?.29:-.34+.21*T.MathUtils.smoothstep(v,.12,.6);
          soleStamp(i,440.5+sideStep+side*(child?.057:.079)+path,
            210.15-v*7.94+.024*Math.sin(j*2.1),side*.105-.066*Math.cos(v*5),-side,child?.83:1.26);
        }else soleStamp(i,440.5+(child?.34:-.34)+side*.085+.11*Math.sin(u*5),
          210.15-u*7.94,side*.1,-side,child?1:1.26);
      }
    }
    lane=soleHeight;
    clock.value+=dt;
    // A last footfall after Elias stops. Never carry a queued sound into
    // an encounter, indoor transition or another chapter.
    if(echoAt&&(!child?.echoTrail||clock.value>=echoAt)){
      if(child?.echoTrail&&!P.moving&&!P.dead&&!P.swim&&!P.jT)sound?.('hunterStride');
      echoAt=0;
    }
    if(clock.value>=until){cursor=0;mesh.count=base}
    mesh.visible=mesh.count>0||!!base||snow||trail;
    const x=P.x/16,z=P.y/16,phase=ch?.stridePhase;
    const dx=x-lastX,dz=z-lastZ,d=Math.hypot(dx,dz);
    if(!P.moving||lastX===undefined||phase==null||P.jz>0||P.jT>0||P.dead||P.riding||
       P.car||P.pk||P.swim||P.board||P.sit||P.stance==='crawl'||d>1.5){
      lastX=x;lastZ=z;contact=undefined;return;
    }
    const next=phase<.5?'L':'R';
    if(d<.08||next===contact)return;
    const bone=ch.bones['DEF-foot'+next];
    if(!bone)return;
    lastX=x;lastZ=z;contact=next;
    bone.getWorldScale(scale);
    bone.localToWorld(foot.set(0,.126,0));
    const tile=world.tileAt(foot.x*16,foot.z*16);
    if(tile<=WATER||tile===STONE&&!snow&&!trail)return;
    bone.localToWorld(toe.set(0,.302,0));
    const yaw=Math.atan2(foot.x-toe.x,foot.z-toe.z);
    const side=next==='L'?1:-1;
    soleStamp(base+cursor,foot.x,foot.z,yaw,side);
    cursor=(cursor+1)%limit;
    let added=1;
    if(child?.echoTrail&&!paired){
      const ex=foot.x-.38*Math.cos(yaw),ez=foot.z+.38*Math.sin(yaw);
      if(world.tileAt(ex*16,ez*16)>WATER){
        soleStamp(cursor,ex,ez,yaw,side*2,1.65);
        cursor=(cursor+1)%limit;
        echoAt=clock.value+.52;
        added++;
      }
    }
    until=clock.value+lifetime;
    mesh.visible=true;
    mesh.count=Math.min(base+limit,mesh.count+added);
  };
  return mesh;
}
