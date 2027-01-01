// The left sill gives way. The lintel over the child's only way back in
// holds. Work on this cottage instance only, never a shared landmark mesh.
import * as T from 'three';
import {collapsedHome,fallEase as ease,lanternPose,roofDrop} from '../eclipse/house-fall.js';
import {cottageSite} from '../eclipse/cottage-place.js';

const slates=new Set(['473a69','243657','324475','454b76']);
// The shell is stretched wider than tall. Turn boards in on-screen proportion.
const K=cottageSite.scale.x/cottageSite.scale.y;
function turn(x,y,a,px,py){
  const u=(x-px)*K,v=y-py,c=Math.cos(a),n=Math.sin(a);
  return [px+(u*c-v*n)/K,py+u*n+v*c];
}
// The west half of the roof comes down in one piece on its eave. It opens a
// gap at the ridge and comes to rest on the broken wall and the lamp bracket.
function westRoof(x,y,p){
  const [u,v]=turn(x,y,-.235*p,-2.95,2.3);
  return [u-.45*p,v-.5*p];
}
const eastRoof=(x,y,p)=>turn(x,y,.04*p,2.95,2.3);

// The glb and the ironwork are batches of separate boards. Find each one so
// it can break whole, not stretch like cloth.
// The roof cutaway has already moved some triangles into a child mesh that
// shares these vertices. Read both, or a board comes apart at its corners.
function triangles(mesh){
  return [mesh,...mesh.children.filter(o=>o.name==='Cutaway')]
    .flatMap(({geometry:g})=>g.index?Array.from(g.index.array):[...Array(g.attributes.position.count).keys()]);
}
function boards(mesh){
  const p=mesh.geometry.attributes.position,ix=triangles(mesh),count=ix.length;
  const root=Int32Array.from({length:p.count},(_,i)=>i);
  const find=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i};
  const join=(a,b)=>{root[find(a)]=find(b)};
  const seen=new Map();
  for(let i=0;i<p.count;i++){
    const key=Math.round(p.getX(i)*1e3)+','+Math.round(p.getY(i)*1e3)+','+Math.round(p.getZ(i)*1e3);
    if(seen.has(key))join(i,seen.get(key));
    else seen.set(key,i);
  }
  for(let i=0;i<count;i+=3){join(ix[i+1],ix[i]);join(ix[i+2],ix[i])}
  const parts=new Map();
  for(let i=0;i<p.count;i++){
    const r=find(i);
    if(!parts.has(r))parts.set(r,{verts:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]});
    const part=parts.get(r);
    part.verts.push(i);
    for(let k=0;k<3;k++){
      const n=p.array[i*3+k];
      part.lo[k]=Math.min(part.lo[k],n);part.hi[k]=Math.max(part.hi[k],n);
    }
  }
  return [...parts.values()].map(({verts,lo,hi})=>({verts,
    x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:(lo[2]+hi[2])/2,
    w:hi[0]-lo[0],h:hi[1]-lo[1],d:hi[2]-lo[2]}));
}
function kind(b){
  const ax=Math.abs(b.x);
  if(ax<.3&&b.y>1.95&&b.y<2.85&&b.z>2.12&&b.z<2.62&&b.w<.5&&b.h<.45&&b.d<.5)return 'lamp';
  if(ax<.3&&b.y>2.8&&b.y<4.2&&b.z>1.7&&b.z<2.1&&b.w<1.3&&b.d<.3)return 'window';
  if(b.y<=2.28)return 'low';
  if(b.d>4&&b.y>4.5)return 'ridge';
  if(ax<.05&&b.w>.65)return 'course';
  return b.x<-.12?'west':b.x>.12?'east':'low';
}

// The porch lamp tears free of its bracket and hangs on a short chain.
// Rebuilt from its own boards as two draws that swing as one.
function hangingLamp(scene,sources){
  const rig=new T.Group(),swing=new T.Group(),body=new T.Group();
  rig.name='Fallen porch lamp';rig.position.set(0,2.8,2.4);rig.scale.x=1/K;
  rig.add(swing);swing.add(body);scene.add(rig);
  const frame={position:[],normal:[],color:[]},glass={position:[],normal:[],color:[]};
  const color=new T.Color(),paint=new T.Color();
  function add(out,g,i,paint){
    const p=g.attributes.position,n=g.attributes.normal;
    out.position.push(p.getX(i)*K,p.getY(i)-2.8,p.getZ(i)-2.4);
    out.normal.push(n.getX(i),n.getY(i),n.getZ(i));
    out.color.push(paint.r,paint.g,paint.b);
  }
  for(const {mesh,members} of sources){
    const g=mesh.geometry,ix=triangles(mesh);
    const amber=mesh.material.name==='ffad33*';
    for(let i=0;i<ix.length;i+=3){
      if(!members.has(ix[i]))continue;
      for(let k=0;k<3;k++){
        const v=ix[i+k],c=g.attributes.color;
        const m=mesh.material;
        if(amber)color.setHex(0xffc56a);
        else{
          color.copy(m.color);
          if(m.vertexColors&&c)color.multiply(paint.fromBufferAttribute(c,v));
          if(m.map)color.multiplyScalar(.74); /* the wood grain's average */
        }
        add(amber?glass:frame,g,v,color);
      }
    }
  }
  const chain=new T.BoxGeometry(.035,.3,.035).translate(0,.1,-.06).toNonIndexed();
  color.setHex(0x8b7a6a);
  for(let i=0;i<chain.attributes.position.count;i++){
    const p=chain.attributes.position,n=chain.attributes.normal;
    frame.position.push(p.getX(i),p.getY(i),p.getZ(i));
    frame.normal.push(n.getX(i),n.getY(i),n.getZ(i));
    frame.color.push(color.r,color.g,color.b);
  }
  chain.dispose();
  const meshes=[frame,glass].map((data,i)=>{
    const g=new T.BufferGeometry();
    for(const key in data)g.setAttribute(key,new T.Float32BufferAttribute(data[key],3));
    const mesh=new T.Mesh(g,i?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):
      new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}));
    mesh.name=i?'Guttering lamp glass':'Swinging lamp frame';
    body.add(mesh);
    return mesh;
  });
  return (on,age,still)=>{
    rig.visible=on;
    if(!on)return;
    const {angle,drop,glow}=lanternPose(age,still);
    swing.rotation.z=angle;body.position.y=-drop;
    const g=glow*glow;
    meshes[1].material.color.setRGB(g,g*(.55+.45*glow),g*(.4+.6*glow));
  };
}

function timbers(scene){
  const changes=[],tiles=[],lamp=[];
  function split(mesh){
    const g=mesh.geometry;
    const p=g.attributes.position,normals=g.attributes.normal;
    const slate=slates.has(mesh.material.name);
    const source=p.array.slice(),facing=normals?.array.slice();
    // Low boards lean with the west wall. Everything above moves rigidly.
    const delta=new Float32Array(source.length),rigid=[],gone=[];
    for(const b of boards(mesh)){
      const type=kind(b);
      const seed=Math.abs(Math.sin(b.x*14.51+b.z*9.32+b.y*3.7));
      if(type==='lamp'){gone.push(...b.verts);continue}
      if(type==='low'){
        for(const i of b.verts){
          const x=source[i*3],y=source[i*3+1],z=source[i*3+2];
          // Preserve the door, its seal and the working east window.
          const west=ease(-x,.59,2.57),rise=ease(y,.15,2.52);
          const lean=west*rise,lay=west*ease(z,-1.61,1.86);
          delta[i*3]=-.275*lean;
          delta[i*3+1]=-lean*(.88+.49*lay)-.66*west*ease(y,1.98,2.69)*ease(z,-.1,1.8);
          delta[i*3+2]=.29*lay*rise;
        }
        continue;
      }
      // About half the west slates shake loose and slide to the ground.
      if(slate&&type==='west'&&b.z>-.54&&seed<.62){
        const start=1.74+.5*seed;
        const slid=westRoof(b.x,b.y,roofDrop(start));
        // Down the pitch and off the eave, then fall into one of two heaps.
        const ex=slid[0]-.4,ey=slid[1]-.17,vy=-.9;
        const endX=-1.45-2.13*seed,endZ=2.03+.27*seed+(b.z+.56)*.29;
        const flight=(vy+Math.sqrt(vy*vy+19.62*Math.max(0,ey-.088)))/9.81;
        tiles.push({p,source,b,seed,start,x:slid[0],y:slid[1],ex,ey,vy,flight,endX,endZ});
      }
      rigid.push({b,type,seed,slate});
    }
    if(gone.length){
      lamp.push({mesh,members:new Set(gone)});
    }
    changes.push({p,normals,source,facing,delta,rigid,gone});
  }
  const cottage=scene.getObjectByName('cottage');
  if(!cottage)return ()=>{};
  const chimney=[];
  for(const mesh of cottage.children){
    if(!mesh.isMesh)continue;
    const name=mesh.material.name;

    if(name==='695a6c'||name==='45364c'){
      const p=mesh.geometry.attributes.position,source=p.array.slice(),delta=new Float32Array(source.length);
      for(let i=0;i<p.count;i++){
        delta[i*3]=(p.getY(i)-3)*.24;
        delta[i*3+1]=-.34-(p.getX(i)-1.64)*.24;
      }
      chimney.push({p,source,delta});
      continue;
    }
    split(mesh);
  }
  for(const key of ['Veyr cottage • keeper ironwork','Wind bells · cottage','WindowHerbs','Glazed posy']){
    const mesh=scene.getObjectByName(key);
    if(mesh?.isMesh&&!mesh.isInstancedMesh)split(mesh);
  }
  const hang=hangingLamp(scene,lamp);

  function pose(change,age){
    const {p,normals,source,facing,delta,rigid,gone}=change;
    const a=p.array,n=normals?.array;
    const wall=.105*ease(age,.67,1.51)+.895*ease(age,1.69,2.45);
    for(let j=0;j<source.length;j++)a[j]=source[j]+(delta?delta[j]*wall:0);
    if(facing)n.set(facing);
    const drop=roofDrop(age);
    for(const {b,type,seed,slate} of rigid||[]){
      // Each board settles a little differently along the break.
      const jolt=(seed-.5)*(slate?.24:b.w>2?.045:.17)*drop;
      const sag=seed*(b.w>2?.04:.13)*drop;
      const angle=type==='west'?jolt-.235*drop:type==='east'?.04*drop:type==='window'?.46*drop:0;
      for(const i of b.verts){
        const j=i*3;
        let x=source[j],y=source[j+1];
        const z=source[j+2];
        if(type==='west'){
          [x,y]=turn(x,y,jolt,b.x,b.y);
          [x,y]=westRoof(x,y-sag,drop);
        }else if(type==='east')[x,y]=eastRoof(x,y,drop);
        else if(type==='window'){
          [x,y]=turn(x,y,.46*drop,0,3.46);
          x-=.22*drop;y-=.55*drop;
        }else if(type==='ridge'){
          const front=Math.max(0,z/2.3)*drop;
          x-=.28*front;y-=.72*front+.12*drop;
        }else if(x<0){
          // A gable course snaps: its west end drops, the east end holds. The
          // lintel over the only way back in barely moves.
          if(b.y<2.6)y-=.42*drop*Math.min(1,-x/2.6);
          else{
            const [u,v]=westRoof(x,y,drop*(.64+.36*seed));
            x=u;y=v;
          }
        }else [x,y]=eastRoof(x,y,drop);
        a[j]=x;a[j+1]=y;
        if(facing&&angle){
          const c=Math.cos(angle),s=Math.sin(angle);
          n[j]=facing[j]*c-facing[j+1]*s;n[j+1]=facing[j]*s+facing[j+1]*c;
        }
      }
    }
    for(const i of gone||[]){a[i*3]=0;a[i*3+1]=2.62;a[i*3+2]=2}
  }

  let last=-1,lampAt;
  return (k,age,still)=>{
    const clock=Math.min(age,3.81),on=!!k&&age>=.67;
    if(lampAt!==(on?Math.min(age,4.9):-1)){
      lampAt=on?Math.min(age,4.9):-1;
      hang(on,lampAt,still);
    }
    if(clock===last)return;
    last=clock;
    for(const change of [...changes,...chimney]){
      const {p,source,normals,facing}=change;
      if(!k){p.array.set(source);if(facing)normals.array.set(facing)}
      else if(change.rigid)pose(change,clock);
      else for(let j=0;j<source.length;j++)p.array[j]=source[j]+change.delta[j]*k;
      p.needsUpdate=true;if(normals)normals.needsUpdate=true;
    }
    for(const tile of tiles){
      const {p,source,b,seed,start,x,y,ex,ey,vy,flight,endX,endZ}=tile;
      if(!k||clock<=start)continue;
      const slide=Math.min(1,(clock-start)/.32),run=slide*slide;
      const dt=Math.max(0,Math.min(clock-start-.32,flight)),u=dt/flight;
      const cx=dt?ex+(endX-ex)*u:x+(ex-x)*run;
      const cy=dt?ey+vy*dt-4.905*dt*dt:y+(ey-y)*run;
      const cz=b.z+(endZ-b.z)*u;
      const a=-.235*roofDrop(start)-.33*run-.68*u+(seed-.5)*6.8*Math.sin(Math.PI*u);
      const sn=Math.sin(a),cs=Math.cos(a);
      // Off the roof the slate is a free body. It lies flat where it lands.
      const flat=ease(u,.6,1),tilt=.235*roofDrop(start);
      for(const i of b.verts){
        const j=i*3,rx=(source[j]-b.x)*K,ry=source[j+1]-b.y;
        const lie=a*(1-flat)+(-.68+tilt*.4)*flat;
        const c=flat?Math.cos(lie):cs,s=flat?Math.sin(lie):sn;
        p.array[j]=cx+(rx*c-ry*s)/K;
        p.array[j+1]=cy+rx*s+ry*c;
        p.array[j+2]=source[j+2]-b.z+cz;
      }
      p.needsUpdate=true;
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
    const vy=glass?1.3+random():.2+random()*1.1;
    const tilt=(random()-.5)*(beam?.47:.29);
    const w=beam?1.46+1.11*random():tile?.33:glass?size:.19+random()*.32;
    const endY=(beam?.11:tile?.051:.035)+w*.5*Math.abs(Math.sin(tilt));
    // Rafters and slates leave from wherever the slab has carried them.
    const from=glass?[x,y]:westRoof(x,y,roofDrop(start));
    const flight=(vy+Math.sqrt(vy*vy+19.62*Math.max(0,from[1]-endY)))/9.81;
    const endX=Math.min(-.83-w*.5,x+.48-random()*1.64);
    const endZ=2.42+(beam?.46:1.03)*random();
    const color=glass?0xafdfff:(tile?slate:timber)[i%4];
    pieces.push({x:from[0],y:from[1],z:glass?1.86:2.24,endX,endY,endZ,start,vy,flight,color,
      w,
      h:beam?.136:tile?.047:glass?.017:.043,
      d:beam?.14:tile?.45:size*.73,
      tilt,yaw:(random()-.5)*1.5,spin:(random()-.5)*11,glass,beam});
  }
  // Small damp puffs, each where something struck: the west wall, the lamp
  // bracket, then every rafter that reached the ground.
  const strikes=[[-2.75,1.75,2.3,2.36],[-1.65,2.05,2.4,2.39],[-.55,2.7,2.4,2.42],
    ...pieces.filter(b=>b.beam).map(b=>[b.endX,.12,b.endZ,b.start+b.flight])];
  for(const [x,y,z,start] of strikes)for(let i=0;i<3;i++)
    dust.push({x:x+(random()-.5)*.38,y,z:z+.25*random(),start:start+.07*i,
      life:.95+random()*.55,extent:.42+.34*random()});
  // Fresh pale wood flies from the parting ridge and from where it lands.
  for(let i=0;i<34;i++){
    const impact=i>=18;
    const x=impact?-2.6+2.3*random():-.12-.4*random(),y=impact?1.8+.9*random():3+1.6*random();
    const w=.24+.38*random(),start=impact?2.36+.1*random():1.72+.4*random(),vy=.4+1.9*random();
    const endY=.05,flight=(vy+Math.sqrt(vy*vy+19.62*(y-endY)))/9.81;
    pieces.push({x,y,z:2.32+.15*random(),endX:Math.min(-.75,x-.2-1.3*random()),endY,endZ:2.4+1.1*random(),
      start,vy,flight,color:i%3?0xd8a96c:0xa8703f,w,h:.035,d:.07,
      tilt:(random()-.5)*.3,yaw:random()*3,spin:(random()-.5)*13,splinter:true});
  }
  // Torn ends stay fixed in the ridge beam of the half that holds.
  for(let i=0;i<5;i++){
    const x=.02+.05*random(),y=4.64-.07*i,w=.22+.3*random();
    const angle=.25+.75*random();
    pieces.push({x:x-w*.4*Math.cos(angle),y:y-w*.4*Math.sin(angle),z:2.22+.03*i,start:1.9+.03*i,jag:true,
      color:i%2?0xd8a96c:0xb47c48,w,h:.075,d:.09,tilt:angle,yaw:0,spin:0,flight:0,vy:0});
  }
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
    map:glow,transparent:true,depthWrite:false,color:0x9a7b66,opacity:.46,side:T.DoubleSide}),dust.length+sparks.length);
  cloud.name='Plaster dust';
  const color=new T.Color(),o=new T.Object3D();
  for(const m of [debris,cloud]){
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);
  }
  for(let i=0;i<pieces.length;i++)debris.setColorAt(i,color.setHex(pieces[i].color));
  for(let i=0;i<cloud.count;i++){
    color.setRGB(1,1,1);
    if(i>=dust.length)color.setRGB(7,5,2.4);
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
      const size=age<0?0:b.glass?1-ease(land,.02,.44):b.jag?ease(age,0,.2):1;
      if(b.jag){
        o.position.set(b.x,b.y,b.z);o.rotation.set(0,0,b.tilt);
        o.scale.set(b.w*size,b.h*size,b.d*size);
        o.updateMatrix();debris.setMatrixAt(i,o.matrix);continue;
      }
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
      // It billows once and sinks back onto the wet boards.
      o.position.set(d.x-u*.3,d.y+u*.55-u*u*.5,d.z+u*.55);
      o.rotation.set(0,-.23,i+u*.6);o.scale.set(r,r*.72,1);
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
    bend(.105*ease(age,.67,1.51)+.895*ease(age,1.69,2.45),age,still);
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
