import {wildCoat} from './wild-coat.js';
// One vertex-coloured skin per animal. Bones use the same rest coordinates as
// the lofts. Adjacent rings can share weight across a neck or a tail joint.
import * as T from 'three';

function sculpt(name){
  const bones=[],pos=[],col=[],ids=[],weights=[],idx=[],ink=new T.Color();
  function joint(parent,x=0,y=0,z=0){
    const b=new T.Bone();
    b.anchor=new T.Vector3(x,y,z);
    b.position.copy(b.anchor);
    if(parent){b.position.sub(parent.anchor);parent.add(b)}
    b.slot=bones.length;
    bones.push(b);
    return b;
  }
  const root=joint();
  function vertex(b,x,y,z,tint,shade=1,blend=0){
    pos.push(x,y,z);
    ink.setHex(tint).multiplyScalar(shade).toArray(col,col.length);
    ids.push(b.slot,blend?b.parent.slot:0,0,0);
    weights.push(1-blend,blend,0,0);
  }
  // Each section gives a centre and two radii. The last pair optionally
  // transfers the section to a different bone and feathers the seam.
  function loft(b,tint,rings,n=10,axis='z'){
    const a=pos.length/3;
    for(let j=0;j<rings.length;j++){
      const [x,y,z,w,h,bone=b,mix=0]=rings[j];
      const vertical=axis==='y',back=axis==='tail';
      // Sweep across the curl instead of flattening a vertical section.
      let ry=vertical?0:1,rz=vertical?-1:0;
      if(back){
        const a=rings[Math.max(0,j-1)],b=rings[Math.min(j+1,rings.length-1)];
        const dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dy,dz);
        ry=-dz/length;rz=dy/length;
      }
      for(let i=0;i<n;i++){
        const angle=i*Math.PI*2/n,u=Math.cos(angle),v=Math.sin(angle);
        const c=typeof tint==='function'?tint(j,u,v):tint;
        vertex(bone,x+u*w,y+ry*h*v,z+rz*h*v,c,
          (vertical?.86+.14*j/rings.length:.85+.15*v)*(1+.034*Math.cos(i*5+j*3)),mix);
        if(j){
          const p=a+(j-1)*n+i,q=a+(j-1)*n+(i+1)%n;
          if(rings[j-1][3]>0){
            if(back)idx.push(p,p+n,q);
            else idx.push(p,q,p+n);
          }
          if(w>0){
            if(back)idx.push(q,p+n,q+n);
            else idx.push(q,q+n,p+n);
          }
        }
      }
    }
  }
  function oval(b,c,x,y,z,w,h,d,n=8){
    const rings=[];
    for(let i=0;i<=5;i++){
      const t=(i/5-.5)*Math.PI;
      rings.push([x,y,z+d*Math.sin(t),i&&i<5?w*Math.cos(t):0,i&&i<5?h*Math.cos(t):0]);
    }
    loft(b,c,rings,n);
  }
  function skin(){
    const g=new T.BufferGeometry();
    for(const [key,arr] of [['position',pos],['color',col],['skinWeight',weights]])
      g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='skinWeight'?4:3));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
    g.setIndex(idx);g.computeVertexNormals();
    const mesh=new T.SkinnedMesh(g,new T.MeshLambertMaterial({vertexColors:true}));
    mesh.add(root);mesh.bind(new T.Skeleton(bones));
    mesh.name=name;mesh.frustumCulled=false;mesh.receiveShadow=true;
    mesh.castShadow=name==='fox'||name==='badger'||name==='squirrel';
    return mesh;
  }
  return {joint,root,loft,oval,skin};
}

const dark=0x281d20,eye=0x100f12,cream=0xffe6bd;
function mammal(name){
  const {joint,root,loft,oval,skin}=sculpt(name);
  const fox=name==='fox',badger=name==='badger',mouse=name==='mouse',small=mouse||name==='squirrel';
  const coat=fox?0xc85220:badger?0x787077:mouse?0x956e5b:0xb44722;
  const shade=fox?0x922f19:badger?0x383239:mouse?0x61463c:0x7d2e1b;
  const bib=badger?dark:cream,foot=mouse?0xd69280:small?shade:dark;
  const y=badger?.29:small?.27:.434,w=badger?.216:small?.146:.147;
  const h=badger?.2:small?.162:.179;
  const shoulder=small?.16:.241,hip=small?-.147:-.225;
  const skull=small?.294:badger?.426:.438,cy=y+(fox?.174:badger?.028:.102);
  const head=joint(root,0,cy-.066,skull-.111);
  // Fuller haunches, tucked waist, shoulder and soft ruff.
  loft(root,(j,u,v)=>v<-.42?bib:v>.68?shade:coat,[
    [0,y-.026,hip-.188,0,0],[0,y,hip-.121,w*.86,h*.81],[0,y,hip,w,h],
    [0,y,-.033,w*.91,h*.92],[0,y+.008,shoulder,w,h*1.06],
    [0,cy-.046,skull-.145,w*.88,h,head,.67],
    [0,cy-.03,skull-.048,w*.68,h*.78,head,.22],[0,cy,skull+.01,0,0,head]
  ],14);
  const muzzle=mouse?.165:badger?.293:fox?.268:.154;
  const hw=fox?.14:badger?.137:.119;
  loft(head,(j,u,v)=>{
    if(badger)return Math.abs(u)>.66&&v>-.5?dark:0xe4d5b9;
    if(v<-.2||j>=4&&v<.35)return cream;
    return j===1?shade:coat;
  },[
    [0,cy,skull-.149,0,0],[0,cy,skull-.08,hw*.96,.132],
    [0,cy,skull,hw,.14],[0,cy-.009,skull+.072,hw*.83,.115],
    [0,cy-.029,skull+muzzle*.62,hw*.55,.069],
    [0,cy-.043,skull+muzzle*.94,hw*.31,.04],[0,cy-.046,skull+muzzle,0,0]
  ],16);
  oval(head,mouse?0xe09890:dark,0,cy-.026,skull+muzzle-.01,.04,.031,.035);
  const ears=[],legs=[];
  for(const side of [-1,1]){
    const ex=side*hw*.79;
    oval(head,badger?dark:shade,ex,cy+.018,skull+.064,.032,.035,.035);
    oval(head,eye,ex*1.058,cy+.021,skull+.076,.027,.028,.026);
    oval(head,0xfff0cb,ex*1.21,cy+.033,skull+.092,.008,.008,.008,6);
    if(fox||badger){
      // Pale cheek tufts below the eyes; keep clear of the badger mask.
      loft(head,fox?cream:0xe4d5b9,[
        [side*hw*1.15,cy-.064,skull-.101,0,0],
        [side*hw*.8,cy-.053,skull-.053,.047,.044],
        [side*hw*.68,cy-.046,skull+.062,.032,.024],
        [side*hw*.48,cy-.047,skull+.118,0,0]
      ],7);
    }
    const ear=joint(head,.08*side,cy+.085,skull-.03);ears.push(ear);
    if(mouse||badger){
      const r=mouse?.089:.054;
      oval(ear,badger?cream:shade,.119*side,cy+.118,skull-.059,r,r,.039,10);
      oval(ear,mouse?0xd98b82:dark,.119*side,cy+.12,skull-.042,r*.76,r*.77,.032);
    }else{
      const length=fox?.263:.24;
      loft(ear,(j,u,v)=>j>=3?dark:v<-.66?0xe69271:shade,[
        [.069*side,cy+.073,skull-.055,0,0],[.088*side,cy+.098,skull-.048,.078,.059],
        [.11*side,cy+.175,skull-.055,.05,.042],[.132*side,cy+length*.91,skull-.069,.021,.022],
        [.143*side,cy+length,skull-.075,0,0]
      ],10,'y');
    }
    for(const front of [true,false]){
      const x=w*side*.635,z=front?shoulder:hip,knee=y*.46;
      const b=joint(root,x,y,z),lower=joint(b,x,knee,z+(front?-.029:.068));
      legs.push({b,lower,front,side});
      const dx=front?.062:.085;
      loft(b,(j)=>j<4?foot:coat,[
        [x,.016,z,0,0,lower],[x,.052,z,.03,.04,lower],
        [x,knee*.72,z+(front?-.012:-.045),.036,.048,lower],
        [x,knee,z+(front?-.029:.068),dx*.65,.065,lower,.5],
        [x,y*.8,z+.024,dx,.095],[x,y,z,dx,.093],[x,y+.107,z,0,0]
      ],8,'y');
      oval(lower,foot,x,.039,z+.036,.047,.035,.075);
    }
  }
  const tail=joint(root,0,y+.032,hip-.12);
  const tip=joint(tail,0,y-.033,hip-.435);
  if(badger)oval(tail,shade,0,y,hip-.187,.054,.046,.116);
  else if(small&&!mouse){
    loft(tail,(j,u,v)=>j>6?0xe68445:v>.3?0xd6642e:shade,[
      [0,y,hip-.07,0,0],[0,y-.03,hip-.19,.064,.07],[0,y,hip-.35,.092,.111],
      [0,y+.147,hip-.493,.125,.174,tip,.58],[0,y+.329,hip-.513,.143,.173,tip],
      [0,y+.49,hip-.422,.139,.144,tip],[0,y+.538,hip-.262,.091,.09,tip],
      [0,y+.44,hip-.162,0,0,tip]
    ],12,'tail');
  }else{
    const r=mouse?.013:.121;
    loft(tail,(j,u,v)=>j>=5?mouse?0xc18577:cream:mouse?0xb9756c:v<-.45?shade:coat,[
      [0,y+.04,hip-.05,0,0],[0,y+.03,hip-.17,r*.57,r*.65],
      [0,y-.047,hip-.326,r*.89,r],[.015,y-.124,hip-.46,r,r*1.1,tip,.47],
      [.042,y-.17,hip-.58,r*.9,r*.96,tip],[.061,y-.163,hip-.688,r*.66,r*.73,tip],
      [.092,y-.108,hip-.812,0,0,tip]
    ],10,'tail');
  }
  const mesh=skin();
  mesh.material.map=wildCoat(mesh.geometry,1.65);
  mesh.material.color.setScalar(1.21);
  function pose(t,phase,speed,alert,look){
    const bound=small?Math.sin(phase)*speed:0;
    root.position.y=(small?.038:.012)*speed*Math.abs(Math.sin(phase))+.005*Math.sin(t*3.2);
    root.rotation.x=bound*.115;
    root.scale.y=1+.017*(1-speed)*Math.sin(t*4.6);
    if(mouse||fox)head.position.z=skull-.111+.009*Math.sin(t*14)*(1-speed);
    head.rotation.x=.09+(.41+.18*Math.sin(t*3.5))*(1-speed)*(1-alert)-.21*alert;
    head.rotation.y=look*.74+.16*Math.sin(t*2.2)*(1-speed);
    head.rotation.z=.088*Math.sin(t*1.7)*alert;
    tail.rotation.y=.29*Math.sin(t*3.3)+.18*speed;
    tail.rotation.x=(mouse?-.07:small?.07:0)+.11*Math.sin(phase)*speed;
    tip.rotation.y=.24*Math.sin(t*3.3-.72);
    for(let i=0;i<2;i++)ears[i].rotation.x=.14*Math.sin(i+t*3)+.22*Math.max(0,Math.cos(t*5+i)-.7)-.26*alert;
    for(const {b,lower,front,side} of legs){
      const step=phase+(small?(front?0:Math.PI)+side*.22:side*(front?1:-1)>0?0:Math.PI);
      b.rotation.x=Math.sin(step)*speed*(small?.59:.45);
      lower.rotation.x=(front?.63:-.54)*Math.max(0,Math.cos(step))*speed;
    }
  }
  return {mesh,pose};
}
function frog(){
  const {joint,root,oval,skin}=sculpt('frog'),lime=0x9fac47,back=0x537638;
  const legs=[];
  oval(root,back,0,.21,0,.21,.158,.282,12);
  oval(root,lime,0,.22,.187,.218,.146,.172,12);
  oval(root,0xecca78,0,.166,.23,.194,.09,.136,12);
  for(const s of [-1,1]){
    oval(root,back,s*.13,.318,.19,.084,.093,.093);
    oval(root,0xeeb039,s*.136,.33,.238,.076,.073,.068);
    oval(root,eye,s*.149,.33,.286,.061,.024,.034);
    oval(root,cream,s*.155,.346,.31,.014,.012,.012);
    const b=joint(root,s*.14,.17,-.15);legs.push(b);
    oval(b,back,s*.18,.165,-.126,.116,.121,.19);
    oval(b,lime,s*.192,.072,-.156,.076,.051,.195);
    oval(root,lime,s*.159,.115,.13,.055,.101,.047);
    for(let k=-1;k<=1;k++){
      oval(b,0xdaa941,s*(.205+k*.049),.032,-.01,.025,.022,.09,6);
      oval(root,0xdaa941,s*(.168+k*.035),.032,.193,.022,.018,.075,6);
    }
    for(let i=0;i<4;i++)oval(root,0x254823,s*.126,.33-Math.abs(i-1)*.02,.05-i*.069,.039,.022,.031,6);
  }
  return {mesh:skin(),pose(t,phase,speed){
    root.scale.y=1+.046*Math.sin(t*4);
    root.rotation.x=-.22*Math.sin(phase)*speed;
    for(const leg of legs)leg.rotation.x=-.87*Math.max(0,Math.cos(phase))*speed;
  }};
}
function butterfly(){
  const {joint,root,oval,skin}=sculpt('butterfly'),wings=[];
  oval(root,dark,0,0,0,.023,.027,.182);
  for(const s of [-1,1]){
    const bone=joint(root);wings.push(bone);
    for(const front of [true,false]){
      const z=front?.088:-.116;
      const plume=(x,y,z,w,d,c)=>oval(bone,c,x*s,y,z,w,.01,d,10);
      plume(front?.194:.156,0,z,front?.213:.152,front?.148:.111,0x211e29);
      plume(front?.178:.135,.006,z,front?.16:.122,front?.129:.094,front?0xf09021:0xb73d15);
      plume(front?.178:.135,-.006,z,front?.16:.122,front?.129:.094,front?0xb9601d:0x813321);
      for(let i=-1;i<=1;i++)plume((front?.369:.28)-.038*Math.abs(i),.008,z+i*.066,.015,.016,cream);
      plume(front?.24:.179,.012,z,.044,.035,dark);
      plume(front?.24:.179,.016,z,.023,.019,0xa7dbe5);
    }
  }
  return {mesh:skin(),pose(t){
    const open=.46+.74*Math.sin(t*23);
    wings[0].rotation.z=-open;wings[1].rotation.z=open;
    root.rotation.x=.12*Math.sin(t*5);
  }};
}
export function wildModel(kind){
  return kind==='frog'?frog():kind==='butterfly'?butterfly():mammal(kind);
}

// Clearings along the meadow, the ford, the cottage, the east woods and
// the outpost trails. One reusable skin per species, even on long journeys.
// Scale, sight range, startle distance, speed and possible home sites.
const dens=[
  ['fox',.82,14,3.8,2.4,[[434,214],[461,211],[445,251],[405,139],[386,230]]],
  ['badger',.74,12,2.8,1.3,[[443.5,228.7],[432,200],[447,343],[471,214]]],
  ['squirrel',.55,9,2.5,2.1,[[435.3,239],[433,258.2],[437,209],[455,214],[411,130],[438,348]]],
  ['mouse',.35,6,1.6,1.4,[[443,238],[432,251],[435,203],[448,217],[380,229],[440,342]]],
  ['frog',.42,7,1.7,1.5,[[437,226.8],[468,218],[380,219]]],
  ['butterfly',.29,9,1.3,.65,[[442.1,235],[439,258.8],[443,212],[466,208],[383,231],[439,254]]]
];
const angleDiff=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function wildWood(scene,clear,height,inView){
  const root=new T.Group();
  root.name='Woodland wildlife';
  scene.add(root);
  const residents=dens.map(([name,size,range,shy,pace,sites],i)=>({
    name,size,range,shy,pace,sites,seed:i+1,site:null,art:null
  }));
  // Never pin a previous floor's terrain while the player is indoors.
  let land;
  function settle(a,site){
    // Search the verge once on approach, including on changed world seeds.
    a.site=site;
    a.ready=false;
    for(let i=0;i<22;i++){
      const r=.48*Math.sqrt(i),theta=i*2.4+a.seed;
      const x=site[0]+r*Math.sin(theta),z=site[1]+r*Math.cos(theta);
      if(!clear(x,z))continue;
      a.x=a.homeX=x;a.z=a.homeZ=z;
      a.y=height(x,z);
      a.time=a.yaw=a.seed;
      a.stride=a.left=a.alert=a.speed=a.turns=a.look=0;
      a.wait=.45;a.ready=true;
      a.pitch=a.slope=null;a.blocked=0;a.fleeing=false;a.lift=a.name==='butterfly'?.69:0;
      return;
    }
  }
  function move(a,px,pz,dt,sneak){
    const dx=px-a.x,dz=pz-a.z,d2=dx*dx+dz*dz;
    const hop=a.name==='frog',flying=a.name==='butterfly';
    const fear=a.shy*(sneak?.44:1),bolt=d2<fear*fear;
    const watch=d2<a.shy*a.shy*2.8;
    const blend=1-Math.exp(-dt*8);
    a.time+=dt;
    a.alert+=((watch?1:0)-a.alert)*blend;
    const toward=Math.atan2(dx,dz);
    a.look+=((watch?Math.sin(toward-a.yaw):0)-a.look)*blend;
    a.wait-=dt;
    // A bolt interrupts foraging, but a frog must finish its current jump.
    if((!a.left&&a.wait<=0)||(bolt&&!a.fleeing&&(!hop||!a.left))){
      const home=Math.atan2(a.homeX-a.x,a.homeZ-a.z);
      const far=(a.x-a.homeX)**2+(a.z-a.homeZ)**2>1.5;
      a.fleeing=bolt;
      a.heading=bolt?toward+Math.PI:far?home:a.yaw+Math.sin(++a.turns*2.4+a.seed)*1.7;
      if(a.blocked)a.heading+=a.blocked*1.12;
      a.length=a.left=hop?.68:flying?.96:bolt?1.8:.76;
      a.rate=a.pace*(bolt||hop||flying?1:.37);
      if(hop){
        // Check the bank before taking off so a blocked landing shortens
        // the hop instead of dropping the frog out of the air.
        const dx=Math.sin(a.heading),dz=Math.cos(a.heading);
        for(let j=1;j<=5;j++){
          const s=j*.136,x=a.x+dx*s,z=a.z+dz*s;
          if((x-a.homeX)**2+(z-a.homeZ)**2>6.25||
             Math.abs(height(x,z)-a.y)>.18||!clear(x,z)){
            a.left=a.length=(j-1)*.136;
            if(!a.left){a.wait=.38;a.blocked=a.blocked%5+1}
            break;
          }
        }
      }
    }
    let lift=0,step=0;
    if(a.left){
      a.yaw+=angleDiff(a.heading-a.yaw)*(1-Math.exp(-dt*(a.fleeing?15:8)));
      if(Math.abs(angleDiff(a.heading-a.yaw))<.4){
        step=Math.min(a.left,a.rate*dt);
        const x=a.x+step*Math.sin(a.heading),z=a.z+step*Math.cos(a.heading);
        const y=height(x,z);
        if((x-a.homeX)**2+(z-a.homeZ)**2>6.25||Math.abs(y-a.y)>.085+step*.68||
           (!flying&&d2<.85&&(x-px)**2+(z-pz)**2<d2)||!clear(x,z)){
          a.left=step=0;
          a.blocked=a.blocked%5+1;
        }else{
          a.x=x;a.z=z;a.y=y;a.left-=step;
          a.stride+=step*(a.name==='squirrel'||a.name==='mouse'?11:8)/a.size;
          a.blocked=0;
        }
        if(!a.left)a.wait=flying?.06:bolt?.28:1.6+.85*Math.sin(a.time*2);
      }
      if(hop)lift=Math.sin(Math.PI*a.left/a.length)*a.length*.38;
    }
    if(flying)lift=.69+.145*Math.sin(a.time*3.1)+.04*Math.cos(a.time*8);
    a.speed+=((step?Math.sqrt(a.rate/a.pace):0)-a.speed)*blend;
    a.lift=lift;
  }
  function tick(world,px,pz,elapsed,sneak,night,snow){
    const dt=Math.min(.067,elapsed);
    if(!land?.has(world)){
      land=new WeakSet([world]);
      for(const a of residents)a.site=null;
    }
    root.visible=true;
    let built=false;
    for(const a of residents){
      if(a.art)a.art.mesh.visible=false;
      if((snow>.15&&(a.name==='frog'||a.name==='butterfly'))||
         (night>.36&&a.name==='butterfly'))continue;
      let nearest=null,d2=(a.range+5)**2;
      for(const site of a.sites){
        const d=(site[0]-px)**2+(site[1]-pz)**2;
        if(d<d2){nearest=site;d2=d}
      }
      if(!nearest){a.site=null;continue}
      if(a.site!==nearest)settle(a,nearest);
      if(!a.ready)continue;
      if(dt>0)move(a,px,pz,dt,sneak);
      const distance=Math.hypot(a.x-px,a.z-pz);
      if(distance>=a.range||!inView(a.x,a.z))continue;
      if(!a.art){
        // Spread first encounters over frames when several dens are close.
        if(built)continue;
        built=true;
        a.art=wildModel(a.name);
        root.add(a.art.mesh);
      }
      const {mesh,pose}=a.art;
      mesh.visible=true;
      mesh.position.set(a.x,a.y+(a.lift||0),a.z);
      // Match the incline between paws. Sample again only after moving
      // or turning, and keep the flying insects free of ground rotation.
      if(a.name!=='butterfly'&&(a.slope===null||Math.abs(a.yaw-a.yawAt)>.08||
         Math.abs(a.x-a.xAt)+Math.abs(a.z-a.zAt)>.065)){
        const run=.23*a.size,dx=run*Math.sin(a.yaw),dz=run*Math.cos(a.yaw);
        const slope=(height(a.x-dx,a.z-dz)-height(a.x+dx,a.z+dz))/(2*run);
        a.slope=Math.max(-.48,Math.min(.48,Math.atan(slope)));
        a.xAt=a.x;a.zAt=a.z;a.yawAt=a.yaw;
      }
      if(a.pitch==null)a.pitch=a.slope||0;
      a.pitch+=((a.slope||0)-a.pitch)*Math.min(1,dt*12);
      mesh.rotation.set(a.pitch,a.yaw,0,'YXZ');
      mesh.scale.setScalar(a.size*Math.min(1,(a.range-distance)*.7));
      pose(a.time,a.name==='frog'?Math.PI*2*a.left/(a.length||1):a.stride,a.speed,a.alert,a.look);
    }
  }
  return {root,tick};
}
