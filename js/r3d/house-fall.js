// The left sill gives way. The lintel over the child's only way back in
// holds. Work on this cottage instance only, never a shared landmark mesh.
import * as T from 'three';
import {collapsedHome,fallEase as ease} from '../eclipse/house-fall.js';

const slates=new Set(['473a69','243657','324475','454b76']);
function timbers(scene){
  const changes=[],tiles=[];
  function split(mesh){
    const g=mesh.geometry;
    const p=g.attributes.position;
    const slate=slates.has(mesh.material.name);
    // The slate batches use 24 vertices per lap. Keep every corner of a
    // loosened tile on the same trajectory, including its hidden faces.
    const source=p.array.slice(),delta=new Float32Array(source.length);
    if(slate&&p.count%24===0){
      for(let i=0;i<p.count;i+=24){
        let x=0,y=0,z=0;
        for(let j=i;j<i+24;j++){
          x+=p.getX(j);y+=p.getY(j);z+=p.getZ(j);
        }
        x/=24;y/=24;z/=24;
        if(x>-.42||z<-.54)continue;
        const seed=Math.abs(Math.sin(x*14.51+z*9.32));
        const start=1.56+.18*seed+.07*Math.abs(x);
        const vy=.25+seed*1.79;
        const flight=(vy+Math.sqrt(vy*vy+19.62*(y-.088)))/9.81;
        const endX=-1.45-2.13*seed;
        // Interleave the shingles in two heaps against the broken wall.
        const endZ=2.03+.27*seed+(z+.56)*.29;
        tiles.push({p,i,source,x,y,z,start,vy,flight,endX,endZ,seed});
      }
    }
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      // Follow the caving west wall all the way down to the stone footings.
      // Preserve the door, its seal and the working east window.
      const west=ease(-x,.59,2.57),rise=ease(y,.15,2.52);
      const crown=ease(y,2.49,4.78);
      const lean=west*rise,split=west*ease(z,-1.61,1.86);
      delta[i*3]=-.275*lean-.39*crown;
      delta[i*3+1]=-lean*(.88+.49*split)-.77*crown-.66*west*ease(y,1.98,2.69)*ease(z,-.1,1.8);
      delta[i*3+2]=.29*split*rise+.082*crown;
    }
    changes.push({p,source,delta});
  }
  const cottage=scene.getObjectByName('cottage');
  if(!cottage)return ()=>{};
  for(const mesh of cottage.children){
    if(!mesh.isMesh)continue;
    const name=mesh.material.name;

    if(name==='695a6c'||name==='45364c'){
      const p=mesh.geometry.attributes.position,source=p.array.slice(),delta=new Float32Array(source.length);
      for(let i=0;i<p.count;i++){
        delta[i*3]=(p.getY(i)-3)*.24;
        delta[i*3+1]=-.34-(p.getX(i)-1.64)*.24;
      }
      changes.push({p,source,delta});
      continue;
    }
    split(mesh);
  }
  for(const key of ['Veyr cottage • keeper ironwork','Wind bells · cottage','WindowHerbs','Glazed posy']){
    const mesh=scene.getObjectByName(key);
    if(mesh?.isMesh)split(mesh);
  }
  let last=-1;
  return (k,age)=>{
    const clock=age>3.81?3.81:age;
    if(clock===last)return;
    last=clock;
    for(const {p,source,delta} of changes){
      if(!k)p.array.set(source);
      else for(let j=0;j<source.length;j++)p.array[j]=source[j]+delta[j]*k;
      p.needsUpdate=true;
    }
    for(const tile of tiles){
      const {p,source,i,x,y,z,start,vy,flight,endX,endZ,seed}=tile;
      if(age<=start)continue;
      const dt=Math.min(age-start,flight),u=dt/flight;
      const a=-.68*u+(seed-.5)*6.8*Math.sin(Math.PI*u);
      const sn=Math.sin(a),cs=Math.cos(a);
      const dx=(endX-x)*u,dy=vy*dt-4.905*dt*dt,dz=(endZ-z)*u;
      const free=ease(dt,0,.16);
      for(let j=i*3;j<(i+24)*3;j+=3){
        const rx=source[j]-x,ry=source[j+1]-y;
        p.array[j]+=(x+dx+rx*cs-ry*sn-p.array[j])*free;
        p.array[j+1]+=(y+dy+rx*sn+ry*cs-p.array[j+1])*free;
        p.array[j+2]+=(source[j+2]+dz-p.array[j+2])*free;
      }
    }
  };
}

// Debris uses an absolute shot clock. Skipping or restoring the save at
// the witness never depends on how many frames the collapse managed to draw.
function rubble(scene,glow){
  const pieces=[],dust=[];
  let seed=13287;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const timber=[0x563127,0x936044,0xaa7350,0x64351d];
  const slate=[0x3d3951,0x565577,0x34364c,0x2b2738];
  for(let i=0;i<91;i++){
    const glass=i<21,tile=i>=21&&i<57,beam=i>=57&&i<62;
    const x=glass?-1.61+(random()-.5)*.88:-.77-2*random();
    const y=glass?1.09+random()*.91:4.73+.76*x;
    const size=.055+.099*random();
    const start=glass?.92+random()*.11:1.54+random()*.69;
    const vy=glass?1.3+random():.7+random()*2.62;
    const tilt=(random()-.5)*(beam?.47:.29);
    const w=beam?1.46+1.11*random():tile?.33:glass?size:.19+random()*.32;
    const endY=(beam?.11:tile?.051:.035)+w*.5*Math.abs(Math.sin(tilt));
    const flight=(vy+Math.sqrt(vy*vy+19.62*(y-endY)))/9.81;
    const endX=Math.min(-.83-w*.5,x+.48-random()*1.64);
    const endZ=2.42+(beam?.46:1.03)*random();
    const color=glass?0xafdfff:(tile?slate:timber)[i%4];
    pieces.push({x,y,z:glass?1.86:2.24,endX,endY,endZ,start,vy,flight,color,
      w,
      h:beam?.136:tile?.047:glass?.017:.043,
      d:beam?.14:tile?.45:size*.73,
      tilt,yaw:(random()-.5)*1.5,spin:(random()-.5)*11,glass,beam});
  }
  for(let i=0;i<28;i++)dust.push({x:-.73-random()*2.12,y:.22+random()*.82,z:2.31+.56*random(),
    start:2.02+random()*.78,life:1.38+random()*.9,extent:1.7+2.4*random()});
  const debris=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),pieces.length);
  debris.name='Broken rafters, slates and glass';
  // Share the existing dust draw. Sparks peel from the eight points of
  // the seal, then a second spray follows the broken west wall to ground.
  const sparks=[];
  for(let i=0;i<48;i++){
    const seal=i<24,a=i*Math.PI/4;
    const start=seal?1.22+random()*.32:2.23+random()*.28;
    const r=seal?.55*(1-ease(start,1.22,1.72)):0;
    sparks.push({start,life:.5+random()*.56,x:seal?r*Math.sin(a):-.88-1.6*random(),
      y:seal?1.36+r*Math.cos(a):.13,z:seal?1.98:2.43+random()*.38,
      vx:seal?Math.sin(a)*(.36+random()):-.23-1.25*random(),
      vy:seal?.47+Math.cos(a)*1.23:1.39+random()*1.85,
      size:.045+.058*random(),vz:.16+.77*random()});
  }
  const cloud=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:glow,transparent:true,depthWrite:false,color:0xe3b294,opacity:.32,side:T.DoubleSide}),dust.length+sparks.length);
  cloud.name='Plaster dust';
  const color=new T.Color(),o=new T.Object3D();
  for(const m of [debris,cloud]){
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);
  }
  for(let i=0;i<pieces.length;i++)debris.setColorAt(i,color.setHex(pieces[i].color));
  for(let i=0;i<cloud.count;i++){
    color.setRGB(1,1,1);
    if(i>=dust.length)color.setRGB(5,3.6,1.7);
    cloud.setColorAt(i,color);
  }
  let last=-1;
  return t=>{
    if(last===t)return;
    last=t;
    debris.visible=t>=.92;
    cloud.visible=t>1.22&&t<5.06;
    if(!debris.visible)return;
    for(let i=0;i<pieces.length;i++){
      const b=pieces[i],age=t-b.start;
      const u=Math.max(0,Math.min(age,b.flight)),k=u/b.flight;
      const land=Math.max(0,age-u);
      const bounce=Math.sin(Math.min(1,land/.28)*Math.PI)*(b.beam?.087:.17);
      const size=age<0?0:b.glass?1-ease(land,.02,.44):1;
      o.position.set(b.x+(b.endX-b.x)*k,b.y+b.vy*u-4.905*u*u+bounce,b.z+(b.endZ-b.z)*k);
      o.rotation.set((1-k)*b.spin*.68+bounce,b.yaw+(1-k)*b.spin*.41,b.tilt+(1-k)*b.spin);
      o.scale.set(b.w*size,b.h*size,b.d*size);
      o.updateMatrix();debris.setMatrixAt(i,o.matrix);
    }
    debris.instanceMatrix.needsUpdate=true;
    if(!cloud.visible)return;
    for(let i=0;i<dust.length;i++){
      const d=dust[i],u=Math.min(1,Math.max(0,(t-d.start)/d.life));
      const r=Math.sin(Math.PI*u)*d.extent;
      o.position.set(d.x-u*.89,d.y+u*1.41,d.z+u*1.52);
      o.rotation.set(0,-.23,i+u*.6);o.scale.set(r,r*.79,1);
      o.updateMatrix();cloud.setMatrixAt(i,o.matrix);
    }
    for(let i=0;i<sparks.length;i++){
      const s=sparks[i],a=Math.min(s.life,Math.max(0,t-s.start)),v=a/s.life;
      const y=s.y+a*(s.vy-2.7*a);
      const size=y<=.02||v>=1?0:s.size*Math.sin(v*Math.PI);
      o.position.set(s.x+s.vx*a,Math.max(y,.02),s.z+s.vz*a);
      o.rotation.set(0,-.23,Math.atan2(s.vy-5.4*a,s.vx));
      o.scale.set(size*1.7,size*.58,1);
      o.updateMatrix();cloud.setMatrixAt(dust.length+i,o.matrix);
    }
    cloud.instanceMatrix.needsUpdate=true;
  };
}

export function cottageFall(scene,glow){
  scene.userData.home=true;
  let bend,scatter;
  return (f,t,still)=>{
    const after=collapsedHome(f);
    if(t==null&&!after&&!bend)return;
    const age=t==null?(after?6:0):still?(t<2?0:6):t;
    if(age<=0&&!bend)return;
    bend??=timbers(scene);
    scatter??=rubble(scene,glow);
    const impact=ease(age,2.36,2.52)-ease(age,2.52,2.74);
    bend(.105*ease(age,.67,1.51)+.895*ease(age,1.69,2.45)+.054*impact,age);
    scatter(age);
  };
}

// The still is bolted to a workbench beside the wall. It pitches forward
// until the front feet bite. Keep its station coordinates for winter.
export function rockStill(scene){
  let last=0;
  return (f,t,still,fall)=>{
    const time=fall==null?(collapsedHome(f)?5:0):fall;
    const dt=Math.max(time-2.43,0);
    const settle=ease(dt,0,.34);
    const kick=still||dt>1.37?0:Math.sin(dt*13)*.19*Math.exp(-dt*3.46);
    const angle=settle*.23+kick;
    if(angle===last)return;
    last=angle;
    scene.rotation.x=angle;
    scene.rotation.z=.14*settle;
  };
}

// The roof starts to come down behind him. Keep the strip between his
// hands and the lens clear even on a narrow phone. The second break is
// pulled inward, toward the spot where he pins the cord to the floor.
export function breakingRoom(g){
  const o=new T.Object3D(),color=new T.Color();
  const oak=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),47);
  const embers=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),48);
  oak.name='Broken ceiling and floorboards';
  embers.name='Cinders drawn into the seal';
  for(const m of [oak,embers]){
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(m);
  }
  for(let i=0;i<oak.count;i++)oak.setColorAt(i,color.setHex([0x72402c,0x4e281d,0xb67940,0x8c4724][i%4]));
  for(let i=0;i<embers.count;i++)embers.setColorAt(i,color.setHex([0xff8a34,0xffd687,0xffb860][i%3]));
  return (time,still)=>{
    const t=still?5.7:time;
    const shut=ease(t,3.46,4.52);
    // Hold one end of the tie beam while its mate tears out of the wall.
    for(let i=0;i<3;i++){
      const k=ease(t,.31+i*.43,1.21+i*.43);
      const a=(i===0?-1:1)*(.06+1.05*k);
      const x=i===1?4.47:8.94+i*.95;
      const offset=i===1?1.38:i===2?.83:-1.28;
      o.position.set(x+offset*Math.cos(a),3.12-offset*Math.sin(a),2.16+i*.16);
      o.rotation.set(0,0,-a);
      o.scale.set(Math.abs(offset)*2,.134,.15);
      o.updateMatrix();oak.setMatrixAt(i,o.matrix);
    }
    for(let i=3;i<oak.count;i++){
      const k=(i*.618034)%1;
      const side=i%2?1:-1;
      const age=Math.max(0,t-.47-k*1.16);
      const settle=ease(age,.69,.83);
      const y=Math.max(.025,3.17-4.905*age*age);
      o.position.set(6.94+side*(.72+1.12*k),y,2.12+.84*((i*.3547)%1)+Math.min(.51,age*.6));
      o.rotation.set(age*5*(1-settle),i+.5,age*4*(1-settle));
      o.scale.set(.04+.21*k,.023,.03);
      o.updateMatrix();oak.setMatrixAt(i,o.matrix);
    }
    oak.instanceMatrix.needsUpdate=true;
    embers.visible=t>.26&&t<4.52;
    if(!embers.visible)return;
    for(let i=0;i<embers.count;i++){
      const seed=(i*.618034)%1,phase=(t*.47+seed)%1;
      const angle=i*7.31+t*(.7+seed);
      const radius=(.67+seed*.83)*(1-shut);
      o.position.set(6.94+Math.sin(angle)*radius,
        .085+phase*(1.62+seed*.76)*(1-shut),4.18+Math.cos(angle)*radius*.67);
      const scale=(.007+.01*seed)*Math.sin(phase*Math.PI)*(1-shut)*ease(t,.26,1.13);
      o.scale.set(scale,scale*(2+seed),scale);o.rotation.set(0,i,angle);
      o.updateMatrix();embers.setMatrixAt(i,o.matrix);
    }
    embers.instanceMatrix.needsUpdate=true;
  };
}
