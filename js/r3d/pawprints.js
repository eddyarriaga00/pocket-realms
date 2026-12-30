import * as T from 'three';
import {WATER,SNOW,STONE,N} from '../world.js';

// x and z are in tiles. Road 1 is dirt; higher values and other lots are paved.
export function pawSurface(world,x,z,cave,deck,frost){
  const k=(z|0)*N+(x|0),tile=world.tiles[k],road=world.road?.[k];
  if(!(tile>WATER)||cave?.[k]||deck||road>1||(!road&&world.lot?.[k]))return 0;
  if(tile===SNOW||frost>.3)return 2;
  return tile===STONE?0:1;
}

// Dog on the left of the atlas, with claws. Rounder, clawless cat on the right.
function pads(){
  const mask=document.createElement('canvas');
  mask.width=128;mask.height=64;
  const c=mask.getContext('2d');
  // A scuffed lip and a shaded pad stay readable against flecked gravel.
  // Bake both into the atlas once, like the heel of the player's boot.
  c.lineJoin='round';
  const press=()=>{
    c.lineWidth=3.6;c.strokeStyle='#ffffff98';c.stroke();
    c.fillStyle='#383838';c.fill();
    c.lineWidth=1.2;c.strokeStyle='#131313';c.stroke();
  };
  const dot=(x,y,w,h,a=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);
    if(w>2)press();
    else {c.fillStyle='#191919';c.fill()}
  };
  c.beginPath();c.moveTo(32,31);c.quadraticCurveTo(50,44,46,54);c.quadraticCurveTo(32,48,18,54);
  c.quadraticCurveTo(14,44,32,31);press();
  for(const [x,y,a] of [[13,34,-.45],[24,20,-.12],[40,20,.12],[51,34,.45]]){
    dot(x,y,6,8,a);
    dot(x+a*9,y-12,1.6,3,a);
  }
  dot(96,45,15,11);
  for(const [x,y] of [[78,31],[89,19],[103,19],[114,31]])dot(x,y,5.5,6.5);
  return new T.CanvasTexture(mask);
}

// surfaceAt returns 0 where nothing takes a print, 1 on soft earth, 2 on snow.
export function pawprints(ground,surfaceAt){
  const limit=64,clock={value:0};
  const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const marks=new T.InstancedBufferAttribute(new Float32Array(limit*3),3);
  geo.setAttribute('mark',marks.setUsage(T.DynamicDrawUsage));
  const mat=new T.MeshLambertMaterial({map:pads(),transparent:true,depthWrite:false,opacity:.9});
  mat.onBeforeCompile=s=>{
    s.uniforms.uPawTime=clock;
    s.vertexShader='attribute vec3 mark; uniform float uPawTime; varying float vFade;\n'+
      s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vMapUv.x=(vMapUv.x+mark.x)*.5;
        vFade=1.-smoothstep(.45,1.,(uPawTime-mark.y)*mark.z);`);
    s.fragmentShader='varying float vFade;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.a*=vFade;`);
  };
  const mesh=new T.InstancedMesh(geo,mat,limit);
  mesh.name='Paw trails';mesh.frustumCulled=false;mesh.receiveShadow=true;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const stamp=new T.Object3D(),earth=new T.Color(0xb29a80),snow=new T.Color(0x9ebfe2);
  for(let i=0;i<limit;i++)mesh.setColorAt(i,earth);
  let cursor=0,until=0,owner;
  function clear(){cursor=until=clock.value=mesh.count=0;mesh.visible=false}
  clear();

  // Weather runs the clock faster, so rain and snowfall also wear old prints.
  mesh.userData.tick=(dt,wear,who,shown)=>{
    if(who!==owner){clear();owner=who}
    clock.value+=dt*wear;
    if(mesh.count&&clock.value>=until)clear();
    mesh.visible=shown&&mesh.count>0;
  };
  // state belongs to one animal. A skipped frame or an impossible step only
  // moves its anchor, so warps and returns to view never draw a trail.
  mesh.userData.step=(state,cat,x,z,yaw,dt,frame)=>{
    const dx=x-state.x,dz=z-state.z,d=Math.hypot(dx,dz);
    const broken=state.frame!==frame-1||!(d<=dt*9+.03);
    state.x=x;state.z=z;state.frame=frame;
    if(broken){state.travel=0;return}
    if(!dt||d<dt*.12)return;
    state.travel+=d;
    if(state.travel<(cat?.19:.23))return;
    state.travel=0;
    const side=state.side=state.side===1?-1:1;
    const across=side*(cat?.045:.065),sin=Math.sin(yaw),cos=Math.cos(yaw);
    const px=x+cos*across+sin*.1,pz=z-sin*across+cos*.1;
    const surface=surfaceAt(px,pz);
    if(!surface)return;
    const size=cat?.084:.116;
    stamp.position.set(px,ground(px,pz)+.011,pz);
    stamp.rotation.y=yaw+Math.PI;
    stamp.scale.set(size,1,size);stamp.updateMatrix();
    const m=stamp.matrix.elements;
    for(let j=0;j<9;j+=8){
      const ex=m[j]*.5,ez=m[j+2]*.5;
      m[j+1]=(ground(px+ex,pz+ez)-ground(px-ex,pz-ez));
    }
    mesh.setMatrixAt(cursor,stamp.matrix);
    mesh.setColorAt(cursor,surface===2?snow:earth);
    const life=surface===2?30:14;
    marks.setXYZ(cursor,cat?1:0,clock.value,1/life);
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=marks.needsUpdate=true;
    until=Math.max(until,clock.value+life);
    cursor=(cursor+1)%limit;
    mesh.count=Math.min(limit,mesh.count+1);
    mesh.visible=true;
  };
  mesh.userData.clear=clear;
  return mesh;
}
