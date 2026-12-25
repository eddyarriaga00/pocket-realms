import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {awakening,passage,sealReady,SNARE} from '../eclipse/passage.js';

// The same strip of thread links the post, the house and the counter.
// Change vertices in place while the player runs. No new curves per frame.
export function breach(scene,ground){
  const root=new T.Group();
  root.name='The measuring thread';
  scene.add(root);
  function mesh(geometry,color,parent=root){
    const obj=new T.Mesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    parent.add(obj);
    return obj;
  }
  function strip(color){
    const geometry=new T.PlaneGeometry(1,1,40,1);
    const obj=mesh(geometry,color),pos=geometry.attributes.position;
    pos.setUsage(T.DynamicDrawUsage);
    obj.frustumCulled=false;
    return (x,z,u,v,h,k,width,t,drop)=>{
      const dx=u-x,dz=v-z,length=Math.max(.01,Math.hypot(dx,dz));
      for(let i=0;i<=40;i++){
        const f=i/40,s=Math.sin(f*Math.PI);
        const w=width*(1+.25*Math.cos(12*f+t)),bend=s*.062*Math.sin(f*13+t);
        const y=h+f*(k-h)+s*(.038*Math.cos(f*11+t)-drop);
        const a=x+dx*f+bend*dz/length,b=z+dz*f-bend*dx/length;
        pos.setXYZ(i,a+w*dz/length,y+w*.5,b-w*dx/length);
        pos.setXYZ(i+41,a-w*dz/length,y-w*.5,b+w*dx/length);
      }
      pos.needsUpdate=true;
      obj.visible=true;
      return obj;
    };
  }
  const silk=strip(0xffecca),lash=strip(0x090613);
  const crack=new T.Group();root.add(crack);
  const center=ground(440.5*16,202*16);
  crack.position.set(440.5,center+.07,202);
  const fissure=new T.Shape();
  for(const side of [1,-1])for(let i=0;i<=46;i++){
    const f=side>0?i/46:1-i/46;
    const edge=Math.sin(f*Math.PI)*(.24+.14*Math.cos(72*f)+.18*Math.sin(143*f));
    const x=5.2*f-2.6,y=.13*Math.sin(39*f)+.09*Math.sin(18*f)+edge*side;
    if(!i&&side>0)fissure.moveTo(x,y);
    else fissure.lineTo(x,y);
  }
  fissure.closePath();
  const fracture=new T.ShapeGeometry(fissure);
  const lip=mesh(fracture,0xffc899,crack),voidMesh=mesh(fracture,0x080614,crack);
  lip.rotation.x=voidMesh.rotation.x=-Math.PI/2;
  voidMesh.position.y=.008;
  lip.scale.set(1.035,1.16,1);
  // Reuse the fissure geometry for the thin scar left after the anchor closes.
  const scar=new T.Group();
  scar.name='Eclipse scar';
  scar.position.copy(crack.position);
  scar.scale.z=.32;
  const rim=mesh(fracture,0xf7faff,scar),cut=mesh(fracture,0x030307,scar);
  rim.rotation.x=cut.rotation.x=-Math.PI/2;
  rim.scale.set(1.025,1.28,1);
  cut.position.y=.009;
  root.add(scar);
  const shard=new T.OctahedronGeometry(1);
  const ash=new T.InstancedMesh(shard,new T.MeshBasicMaterial({color:0x1a1021}),46);
  const mote=new T.Object3D();
  ash.frustumCulled=false;crack.add(ash);
  const beacon=mesh(shard,0xff6ad5);
  const loop=mesh(new T.TorusGeometry(.24,.014,5,32),0xff8fe0);
  const counter=mesh(new T.TorusGeometry(.32,.012,5,48),0xfff5dc);
  counter.scale.y=1.35;
  const black=mesh(new T.CircleGeometry(.31,40),0x0a0814);
  black.scale.y=1.35;
  const threadStart=root.children.slice(0,2);
  // A loop of copper is the first thing the player is asked to find.
  // Follow the black ice up the verge. The choice at the snare determines
  // whether the crystals remain visible on the walk to the lamp.
  const trap=new T.Group();trap.name='Copper snare';root.add(trap);
  trap.position.set(SNARE[0],ground(SNARE[0]*16,SNARE[1]*16)+.049,SNARE[1]);
  const marker=new T.Group();
  marker.name='Last waymark';marker.position.copy(trap.position);root.add(marker);
  const peg=mesh(new T.CylinderGeometry(.043,.064,.52,7),0x834322,marker);
  peg.position.set(.635,.19,.11);peg.rotation.z=-.18;
  // A double turn around the tilted stake and a sliding eye. Keep the
  // bends in one continuous wire, sampled more densely around the knots.
  const turns=[];
  for(let i=0;i<=32;i++){
    const a=i*Math.PI/8,y=.385-.002*i;
    turns.push(new T.Vector3(.635+.182*(y-.19)-.052*Math.cos(a),y,.11+.052*Math.sin(a)));
  }
  turns.push(
    new T.Vector3(.55,.159,.147),new T.Vector3(.32,.018,.081),
    new T.Vector3(.142,.02,-.215),new T.Vector3(-.22,.032,-.179),new T.Vector3(-.33,.018,.04),
    new T.Vector3(-.18,.029,.25),new T.Vector3(.118,.022,.285),new T.Vector3(.319,.043,.103)
  );
  for(let i=0;i<=24;i++){
    const a=i*Math.PI/6;
    turns.push(new T.Vector3(.343+.0017*i-.012*Math.cos(a),.029+.001*i+.021*Math.cos(a),
      .088+.0005*i+.022*Math.sin(a)));
  }
  const wire=new T.CatmullRomCurve3(turns);
  // Bake a narrow polished ridge and tarnished underside into the wire.
  const copper=new T.TubeGeometry(wire,192,.007,8,false);
  const normals=copper.attributes.normal,patina=[],metal=new T.Color();
  const copperMid=new T.Color(0xe48343),glint=new T.Color(0xffefb2);
  for(let i=0;i<normals.count;i++){
    const shine=Math.max(0,normals.getY(i)*.85+normals.getZ(i)*.52);
    metal.set(0x87351e).lerp(copperMid,shine)
      .lerp(glint,shine**12);
    metal.multiplyScalar(.9+.1*Math.cos(Math.floor(i/9)*.81)).toArray(patina,i*3);
  }
  copper.setAttribute('color',new T.Float32BufferAttribute(patina,3));
  const wireMesh=new T.Mesh(copper,new T.MeshBasicMaterial({vertexColors:true}));
  trap.add(wireMesh);
  const ribbon=mesh(new T.BoxGeometry(.114,.21,.051),0xc33447,marker);
  ribbon.position.set(.738,.255,.116);ribbon.rotation.z=.57;
  // The two stamped sides turn around the same loop. Keep a simple
  // stake and the ordinary notebook picture if the file is unavailable.
  let token,attempted=false,turned=false,turnStart,releaseAt,previous;
  function loadMark(){
    attempted=true;
    new GLTFLoader().loadAsync(new URL('../../models/eclipse/waymark.glb',import.meta.url).href)
      .then(({scene})=>{
        const hazel=scene.getObjectByName('Hazel'),disc=scene.getObjectByName('HearthToken');
        if(!hazel||!disc)return;
        peg.visible=ribbon.visible=false;
        hazel.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
        disc.material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:28,specular:0x644029});
        hazel.position.copy(peg.position);hazel.rotation.copy(peg.rotation);
        disc.position.set(0,.096,.10);
        disc.rotation.order='ZXY';
        disc.material.emissive.setHex(0x210e04);
        hazel.add(disc);marker.add(hazel);token=disc;
      }).catch(()=>{});
  }
  // A loose coil remains under the peg. The wire is drawn to the side
  // before it falls. Use the original positions on every frame, so the
  // result stays the same after a save reload or a reduced-motion change.
  const pos=copper.attributes.position,rest=pos.array.slice();
  let drawn=-1,lastBranch;
  function release(t,branch,gentle){
    if(!branch)releaseAt=undefined;
    else releaseAt??=previous===undefined?t-1:t;
    previous=branch||false;
    const u=branch?(gentle?1:Math.min(1,Math.max(0,(t-releaseAt)/.58))):0;
    if(u===drawn&&lastBranch===branch)return;
    drawn=u;lastBranch=branch;
    const retract=T.MathUtils.smoothstep(u,0,.78);
    const arc=Math.sin(u*Math.PI);
    for(let i=0;i<pos.count;i++){
      const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2];
      const loose=1-T.MathUtils.smoothstep(y,.06,.32);
      const lift=branch==='track'?.15:.025;
      pos.setXYZ(i,x+(.573-x)*.79*retract*loose,
        y+lift*arc*loose+.015*retract*loose,
        z+(.13-z)*.58*retract*loose);
    }
    pos.needsUpdate=true;
  }
  // Keep the ash geometry separate. Ice graduates from ink to bright tips.
  const ice=shard.clone(),facets=[],vertex=ice.attributes.position;
  for(let i=0;i<vertex.count;i++){
    const tip=Math.max(0,vertex.getY(i));
    facets.push(.045+.955*tip,.025+.975*tip,.12+.88*tip);
  }
  ice.setAttribute('color',new T.Float32BufferAttribute(facets,3));
  const rime=new T.InstancedMesh(ice,new T.MeshLambertMaterial({vertexColors:true}),96);
  const veins=[];
  function vein(x,y,z,u,h,v,w){
    const dx=v-z,dz=x-u,k=w/Math.hypot(dx,dz);
    veins.push(x-dx*k,y,z-dz*k,x+dx*k,y,z+dz*k,u,h,v);
  }
  let last;
  rime.name='Black frost';root.add(rime);
  const tint=new T.Color();
  for(let i=0;i<24;i++){
    const v=i/23,x=SNARE[0]+.2-2.4*v,z=SNARE[1]-.24+.23*Math.sin(v*7)-v*.3; /* the frost creeps west, toward home */
    const y=ground(x*16,z*16)+.029;
    const a=x+.038+.048*Math.sin(i*7),b=y+.052;
    if(last){
      vein(a,b,z,...last,.014);
      vein(...last,a,b,z,.007);
      const side=i%2?1:-1;
      vein(a,b,z,a+side*(.12+.09*Math.sin(i*5)**2),y+.029,z-.08,.009);
    }
    last=[a,b,z];
    for(let j=0;j<4;j++){
      const h=.032+.095*Math.sin(i*11+j*4)**2;
      mote.position.set(x+j*.043+.046*Math.sin(i*7),y+.029,z+.052*Math.sin(i+j));
      mote.scale.set(j?.027:.1,j?h:.019,j?.031:.103);
      mote.rotation.set(j?.41*Math.cos(i):0,i*.36,j?.82-j*.51:0);
      mote.updateMatrix();rime.setMatrixAt(i*4+j,mote.matrix);
      rime.setColorAt(i*4+j,tint.set([0x251a45,0x8f82ef,0x393876,0x8efaff][j]));
    }
  }
  const seamGeo=new T.BufferGeometry();
  seamGeo.setAttribute('position',new T.Float32BufferAttribute(veins,3));
  const seam=mesh(seamGeo,0x94eaff);
  seam.material.transparent=true;seam.material.depthWrite=false;
  seam.material.forceSinglePass=true;
  return G=>{
    const {P}=G,f=P.stats.lostForest;
    root.visible=!!(G.started&&!G.indoor&&!P.dead&&f?.edition===1&&!f.done&&G.FLOOR===1);
    if(!root.visible)return;
    const t=G.gentle?0:G.time,inspect=G.inspect;
    const s=passage(f),x=P.x/16,z=P.y/16;
    trap.visible=f.step===0&&!f.seen?.snare;
    marker.visible=f.step<=1&&!f.seen?.measure;
    if(marker.visible){
      if(!attempted)loadMark();
      if(wireMesh.parent!==(trap.visible?trap:marker))(trap.visible?trap:marker).add(wireMesh);
      release(G.time,f.seen?.snare,G.gentle);
      if(token){
        const back=inspect==='waymarkBack',now=performance.now();
        if(turned!==back){turned=back;turnStart=now}
        const q=G.gentle||turnStart==null?1:T.MathUtils.smoothstep(now-turnStart,0,420);
        token.rotation.y=Math.PI*(turned?q:1-q);
        // Lift the disc off the peg as it turns so the trailing edge
        // can pass in front of the wood instead of cutting through it.
        token.rotation.x=-.31*Math.sin(q*Math.PI);
        token.rotation.z=.18+(G.gentle||inspect?0:.052*Math.sin(t*2.8));
      }
    }
    rime.visible=trap.visible||(f.step===0&&f.seen?.snare==='track');
    seam.visible=rime.visible;
    if(seam.visible)seam.material.opacity=.76+.16*Math.sin(2.2*t);
    beacon.visible=loop.visible=!!s&&!inspect&&!s.auto&&!G.hunt?.held&&f.line==null;
    if(s&&!inspect){
      const y=ground(s.x,s.y);
      beacon.position.set(s.x/16,y+.6+.05*Math.sin(t*3),s.y/16);
      beacon.rotation.y=t;
      beacon.scale.set(.054,.113,.054);
      loop.position.set(s.x/16,y+.05,s.y/16);
      loop.rotation.x=-Math.PI/2;
    }
    for(const obj of threadStart)obj.visible=false;
    counter.visible=black.visible=false;
    scar.visible=!!(f.dawn&&f.seen?.farewell&&Math.abs(x-440.5)<30&&Math.abs(z-202)<30);
    crack.visible=f.step===2&&!f.seen?.farewell||f.step===1&&!!f.seen?.measure;
    if(crack.visible){
      for(let i=0;i<ash.count;i++){
        const a=(t*.45+i*.618)%1;
        mote.position.set(Math.sin(57*i)*2.1+.1*Math.cos(t+4*i),a*1.65,.16*Math.cos(77*i));
        mote.rotation.set(t+i,i*2.4+t*.6,3*i);
        mote.scale.set(.032,.087,.025).multiplyScalar(Math.sin(a*Math.PI)*1.6);
        mote.updateMatrix();
        ash.setMatrixAt(i,mote.matrix);
      }
      ash.instanceMatrix.needsUpdate=true;
      // The post already carries a red cord to the window. Reserve pale silk for the escape.
      if(f.step===2&&!f.household?.escape)silk(439.8,202.2,x,z,center+.65,ground(P.x,P.y)+.45,.016,t*3,.18);
    }
    if(sealReady(f)){
      const y=ground(419*16,196.5*16)+.8;
      silk(416.6,196.5,419,196.5,y,y,.024,t,.15);
    }
    if(awakening(f)){
      const e=G.enemies.find(e=>e.forestShade&&!e.dead);
      if(!e)return;
      const u=e.x/16,v=e.y/16,h=ground(e.x,e.y)+.98,k=ground(P.x,P.y)+.62;
      lash(u,v,x,z,h,k,.096,t*3,-.15);
      silk(u,v,x,z,h+.069,k+.065,.013,t*3,-.15);
      const yaw=Math.atan2(x-u,z-v);
      counter.position.set((x+u)/2,(h+k)/2+.1,(z+v)/2);
      counter.rotation.set(0,yaw,-.65,'YXZ');
      black.rotation.copy(counter.rotation);
      black.position.copy(counter.position);
      black.translateZ(-.013);
    }
  };
}
