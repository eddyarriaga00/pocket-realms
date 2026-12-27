// Elias's model of Aozora. One cut at a time, with the same geography and
// clock across the first telling, the storm memory and restored replies.
import * as T from 'three';

const {smoothstep:ease,lerp}=T.MathUtils;
const {sin,cos,PI}=Math;
const oak=0x582b24,cedar=0xab5c32,gilt=0xffbe59,cream=0xffe6a5,slate=0x393348;
const stream=z=>.071*sin(z*5+.63);

// Bake the fixed parts of each moving piece together. A whole bank of
// firs, stones, grass and houses costs the same draw as a single plank.
function carvings(keep){
  const block=keep(new T.BoxGeometry()),rock=keep(new T.DodecahedronGeometry(1));
  const cone=keep(new T.ConeGeometry(1,1,8)),rod=keep(new T.CylinderGeometry(1,1,1,10));
  const paint=keep(new T.MeshPhongMaterial({vertexColors:true,shininess:6,specular:0x211820,side:T.DoubleSide}));
  const glow=keep(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const point=new T.Vector3(),matrix=new T.Matrix4(),angles=new T.Euler(),tint=new T.Color();
  let xyz=[],rgb=[];
  function vertex(x,y,z){xyz.push(x,y,z);rgb.push(tint.r,tint.g,tint.b)}
  function solid(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    matrix.makeRotationFromEuler(angles.set(rx,ry,rz)).setPosition(x,y,z);
    tint.set(c);
    const pos=shape.attributes.position,idx=shape.index;
    for(let i=0,n=idx?idx.count:pos.count;i<n;i++){
      point.fromBufferAttribute(pos,idx?idx.getX(i):i);
      point.set(point.x*w,point.y*h,point.z*d).applyMatrix4(matrix);
      vertex(point.x,point.y,point.z);
    }
  }
  function quad(c,a,b,d,e){
    tint.set(c);
    for(const pt of [a,b,d,a,d,e])vertex(...pt);
  }
  function finish(parent,lit=false){
    const geo=keep(new T.BufferGeometry());
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    if(!lit)geo.computeVertexNormals();
    xyz=[];rgb=[];
    const obj=new T.Mesh(geo,lit?glow:paint);
    parent.add(obj);
    return obj;
  }
  return {solid,block,rock,cone,rod,quad,finish};
}

export function flourMap({shot,props,keep,fire,rim,camera}){
  const {id,options,duration}=shot;
  const ferry=id==='ferry',toll=id==='toll',opens=id==='homeLight',after=toll||opens;
  const {solid,block,rock,cone,rod,quad,finish}=carvings(keep);
  const box=(...args)=>solid(block,...args);
  const peg=(c,x,y,z,r,h)=>solid(rod,c,x,y,z,r,h,r);
  let seed=873;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const width=1.51,depth=1.03;
  box(oak,0,.098,0,3.08,.18,2.12);
  box(gilt,0,.118,0,3.085,.014,2.125);
  box(0x844129,0,.18,0,3.11,.051,2.15);
  box(0x14526a,0,.211,0,3.02,.018,2.06);
  for(const s of [-1,1]){
    let last=0;
    for(let i=0;i<=52;i++){
      const z=-depth+2*depth*i/52,z0=z-2*depth/52;
      const edge=stream(z)+s*(.294+.043*cos(z*7)+.022*rand());
      if(i){
        const a=[last,.256,z0],b=[edge,.256,z];
        quad(i%3===1?0xb7aa72:0xb9ab72,a,b,[width*s,.256,z],[width*s,.256,z0]);
        quad(0x965633,a,b,[edge,.21,z],[last,.21,z0]);
        quad(0x4eb2ad,[edge,.221,z],[last,.221,z0],[last-.036*s,.221,z0],[edge-.036*s,.221,z]);
        solid(rock,i%3?0x858483:0xced4bb,edge,.245,z,.019+rand()*.035,.009+rand()*.02,.03,0,rand());
      }
      last=edge;
    }
    for(let i=0;i<35;i++){
      const x=s*(.43+rand()*.99),z=rand()*1.92-.96;
      if(Math.abs(z-.53)<.21||Math.abs(z+.5)<.22||s>0&&x>.67&&z>0||s<0&&z<-.17&&x<-.67)continue;
      const h=.12+rand()*.4;
      solid(rock,0x74834c,x,.251,z,.119,.034,.118);
      peg(oak,x,.32,z,.011,.13);
      for(let j=0;j<3;j++){
        const r=h*(.265-.052*j);
        solid(cone,[0x104443,0x226354,0x438161][j],x,.31+h*(.23+j*.22),z,r,h*.54,r,0,i);
      }
    }
    // Wind-scattered rice flour, tiny blossoms and the two worn paths.
    for(let i=0;i<280;i++){
      const x=s*(.39+rand()*1.08),z=rand()*2-.99;
      const path=Math.abs(Math.abs(z)-.51)<.092;
      const r=path?.014+rand()*.036:.003+rand()*.009;
      solid(block,path?0xe7c385:i%6?0xf6e4ba:0xbb392e,x,.258,z,r,.005,r*.72,0,rand()*PI);
    }
  }

  // A dusting of flour on the step catches the lamplight at the board edge.
  for(let i=0;i<285;i++){
    const x=sin(i*38.73)*2.24,z=cos(i*77.61)*1.49;
    if(Math.abs(x)<1.55&&Math.abs(z)<1.08)continue;
    box(0xe5c495,x,.002,z,.009,.004,.012,0,i);
  }
  // The mine's squared portal and iron rails.
  for(let i=0;i<18;i++)solid(rock,i%2?0x4b495c:0x696579,-1.07+.32*cos(i*2),.29,-.825+.072*sin(i*2),.2,.19+rand()*.35,.19,.3,i);
  box(0x160e22,-1.04,.391,-.509,.352,.29,.049);
  for(const s of [-1,1]){
    box(cedar,-1.04+s*.108,.489,-.431,.142,.021,.023,0,0,s*.81);
    box(gilt,-1.04+s*.157,.545,-.42,.017,.017,.02);
  }
  for(const s of [-1,1]){
    box(cedar,-1.04+s*.152,.404,-.457,.045,.31,.05,0,0,s*.08);
    box(slate,-.722,.27,-.407+s*.055,.598,.012,.017,0,.23);
  }
  box(cedar,-1.04,.551,-.45,.42,.051,.06);
  for(let i=0;i<4;i++)box(0xb1abb1,-1.13+i*.06,.4,-.474,.013,.26,.018);

  // A gabled house, with a tiled ridge, shutters, porch and lit panes.
  const hx=1.041,hz=.473;
  box(0xeecc86,hx,.446,hz,.495,.365,.398);
  for(const s of [-1,1]){
    box(oak,hx+s*.241,.443,hz,.034,.385,.437);
    box(oak,hx,.437,hz+s*.2,.51,.36,.018);
    quad(0x8d4928,[hx-.27,.605,hz+s*.2],[hx+.27,.605,hz+s*.2],[hx+.008,.81,hz+s*.2],[hx-.008,.81,hz+s*.2]);
    box(0x8a2628,hx+s*.156,.714,hz,.394,.039,.546,0,0,-s*.61);
    for(let i=-5;i<=5;i++)box(0xb0392a,hx+s*.156,.738,hz+i*.052,.39,.011,.015,0,0,-s*.61);
    box(gilt,hx+s*.32,.616,hz,.016,.023,.57);
    box(oak,hx+s*.095,.675,hz+.208,.26,.021,.019,0,0,-s*.88);
    for(const dx of [-.159,.159])box(cedar,hx+dx,.438,hz+s*.215,.142,.189,.017);
    box(cedar,hx-.255,.447,hz+s*.102,.018,.183,.135);
  }
  box(oak,hx,.414,hz+.221,.095,.296,.02);
  box(cedar,hx,.275,hz+.26,.19,.039,.086);
  box(oak,hx,.84,hz,.049,.045,.595);
  box(slate,hx+.183,.735,hz-.115,.081,.27,.089);
  box(oak,hx+.183,.869,hz-.115,.103,.04,.108);
  // River stakes and a short jetty.
  for(let i=0;i<5;i++)box(cedar,-.32+i*.031,.27,.028,.029,.023,.2);
  for(const z of [-.063,.121])peg(oak,-.21,.293,z,.018,.156);
  finish(props);
  for(const s of [-1,1])for(const i of [-1,1])for(const j of [-1,1]){
    box(cream,hx+s*.159+i*.027,.448+j*.036,hz+.226,.043,.06,.006);
    box(cream,hx-.266,.445+j*.037,hz+s*.102+i*.026,.006,.061,.044);
  }
  box(gilt,hx,.692,hz+.211,.065,.065,.01,0,0,.785);
  finish(props,true);

  // Moving silver flecks follow the current. Keep them in a single batch.
  for(let i=0;i<158;i++){
    const z=rand()*1.83-.995;
    box([0x317a8c,0x5aa9ad,0xa3dad2,0x387e91][i%4],stream(z)+(rand()-.5)*.4,.223,z,.012+rand()*.072,.002,.002+rand()*.006,0,(rand()-.5)*.34);
  }
  const ripples=finish(props,true);
  function bridge(z,side){
    for(let j=0;j<7;j++){
      const x=side*(j+.5)*.066,y=.32-.038*(x/.46)**2;
      box(j%2?cedar:0xb7794a,x,y,z,.064,.036,.225,0,0,-x*.34);
      for(const s of [-1,1]){
        box(oak,x,y-.024,z+s*.083,.069,.029,.022,0,0,-x*.34);
        box(0xe5bb7e,x,y+.109,z+s*.098,.069,.009,.009,0,0,-x*.34);
        if(j%3===0){
          peg(oak,x,y+.038,z+s*.098,.013,.178);
          peg(gilt,x,y+.125,z+s*.098,.016,.018);
        }
      }
    }
    const part=finish(props);
    part.geometry.translate(-side*.462,0,0);
    part.position.x=side*.462;
    return part;
  }
  const spans=[bridge(-.46,-1),bridge(-.46,1)];
  bridge(.53,-1);bridge(.53,1);
  // Lanterns on the home crossing stay lit after the other lights go out.
  for(const x of [-.43,.43])for(const z of [.432,.628]){
    peg(cream,x,.45,z,.022,.056);
    solid(cone,gilt,x,.49,z,.033,.025,.033);
  }
  finish(props,true);

  // A shallow ferry, battened sail and red pennant. List towards the
  // broken bridge, leaving a charred hull against the jetty.
  const boat=new T.Group();props.add(boat);
  for(let i=-5;i<=5;i++){
    const x=i*.039,w=.184-.0038*i*i;
    box(i%2?oak:cedar,x,.002+.001*i*i,0,.041,.058,w);
    for(const s of [-1,1])box(0xd08343,x,.036+.001*i*i,s*w*.5,.042,.023,.014);
  }
  const hull=finish(boat);
  hull.material=keep(hull.material.clone());
  peg(oak,-.036,.208,0,.012,.396);
  box(cedar,.02,.366,0,.308,.013,.014);
  quad(0xc22623,[-.04,.389,0],[-.04,.435,0],[-.176,.408,.024],[-.085,.4,.02]);
  const mast=finish(boat);
  for(let i=0;i<6;i++){
    const y=.097+i*.043,z=.05*sin(i*PI/6),z1=.05*sin((i+1)*PI/6);
    quad(i===3?0xb73527:0xffdc94,[-.089,y,z],[.163,y,z],[.154,y+.043,z1],[-.089,y+.043,z1]);
    box(0x64392b,.034,y,z,.26,.006,.006);
  }
  const sail=finish(boat);
  sail.geometry.translate(0,-.36,0);sail.position.y=.36;

  // Three dark figures emerge behind the mine gate.
  const shades=[];
  if(ferry)for(let i=0;i<3;i++){
    const root=new T.Group();props.add(root);
    solid(cone,0x160e28,0,.088,0,.057,.181,.052);
    solid(rock,0x251835,0,.155,0,.041,.055,.041);
    finish(root);
    for(const x of [-.016,.016])box(0xd4feff,x,.157,.039,.014,.011,.01);
    finish(root,true);
    shades.push(root);
  }
  // Shared soft falloff for lamp halos, firelight and smoke. The sprites
  // face the camera even when the player rotates the phone mid-shot.
  const pad=document.createElement('canvas');pad.width=pad.height=64;
  const ctx=pad.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.32,'#ffffff85');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const haze=keep(new T.CanvasTexture(pad));
  function halo(x,y,z,w,smoke=false){
    const mat=keep(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false,
      blending:smoke?T.NormalBlending:T.AdditiveBlending,color:smoke?0x241923:0xff7a19,opacity:.48}));
    const sprite=new T.Sprite(mat);
    sprite.position.set(x,y,z);sprite.scale.set(w,w,1);
    props.add(sprite);
    return sprite;
  }
  for(const x of [-.43,.43])halo(x,.455,.65,.201);
  halo(hx,.467,hz+.235,.447);
  // Flames and their broken gold reflections are grouped by burn site.
  function blaze(x,y,z,r){
    const light=halo(x,y+.154,z+.055,.83),smoke=halo(x,y+.325,z-.025,.57,true);
    for(let i=0;i<27;i++){
      const dx=(rand()-.5)*r,h=.08+rand()*.225;
      // Bent tongues of flame cut from three layers of coloured paper.
      const dz=(rand()-.5)*.102,w=.028+rand()*.024,bend=(rand()-.38)*.086;
      let left=[dx-w,0,dz],right=[dx+w,0,dz];
      for(let j=1;j<=5;j++){
        const u=j/5,center=dx+bend*u+.018*sin(i+u*6),size=w*(1-u*u);
        const l=[center-size,h*u,dz+.018*u],r=[center+size,h*u,dz+.018*u];
        quad([0xff521a,0xff9917,0xffe989][i%3],left,right,r,l);
        left=l;right=r;
      }
      box(i%3?0xffb032:0xff7144,dx,-y+.226,.065+rand()*.168,.022+rand()*.044,.002,.006);
    }
    const flames=finish(props,true);flames.position.set(x,y,z);
    for(let i=0;i<26;i++){
      const h=rand()*.457;
      box(i%2?gilt:cream,(rand()-.5)*r+h*.22,h,.02,.008,.017,.007,0,0,-.58);
    }
    const sparks=finish(props,true);
    return (t,start,end,gentle)=>{
      const life=ease(t,start,start+1.14)*(1-ease(t,end-1.32,end));
      sparks.visible=flames.visible=light.visible=smoke.visible=life>0;
      if(!flames.visible)return 0;
      light.material.opacity=life*.72;
      smoke.position.set(x+.095+.157*life,y+.32+.077*(gentle?0:sin(t*3)),z-.032);
      smoke.material.opacity=life*.65;
      sparks.position.set(x,y+.094+(gentle?0:.094*sin(5*t)),z);
      sparks.scale.setScalar(life);
      flames.scale.set(life,life*(gentle?1:1+.112*sin(15*t)+.079*sin(23*t)),life);
      flames.position.y=.226+(y-.226)*flames.scale.y;
      return life;
    };
  }
  const burnSpan=ferry&&blaze(0,.335,-.46,.485);
  const burnSail=ferry&&blaze(.04,.319,.034,.326);
  const gate=after&&new T.Group(),family=[];
  if(after){
    peg(oak,.356,.383,.645,.022,.226);
    peg(gilt,.356,.509,.645,.033,.038);
    finish(props);
    props.add(gate);gate.position.set(.356,.47,.645);
    for(let j=0;j<6;j++)box(j%2?cream:0xa52226,0,0,-.022-.043*j,.025,.024,.043);
    finish(gate);
    for(let i=0;i<3;i++){
      const h=i?.084:.135;
      solid(cone,[0xb02935,0x25777d,0xe29f32][i],0,h*.42,0,h*.36,h*.94,h*.36);
      solid(rock,cream,0,h*.946,0,h*.254,h*.29,h*.25);
      solid(cone,oak,0,h*1.21,0,h*.418,h*.253,h*.418);
      family.push(finish(props));
    }
    peg(gilt,-.379,.275,.721,.072,.023);
    box(oak,-.379,.287,.721,.043,.004,.043);
    finish(props);
  }
  // These are the two grains and the low steps the player will recognise
  // at the wreck. They belong to the ferry story, separate from the toll.
  const clues=[];
  if(opens){
    for(let i=0;i<5;i++){
      box(0xffdb98,.228+i*.038,.229+.012*i,-.02,.039,.018,.139);
      box(oak,.228+i*.038,.239+.012*i,-.029,.007,.002,.033,0,.24);
      clues.push(finish(props));
    }
    for(const z of [-.068,.016])solid(rock,cream,.432,.28,z,.044,.021,.022,0,z*6);
    clues.push(finish(props));
  }
  // Project the subject above regular captions or below Focus subtitles.
  // Only the camera travels. All motion is a pure function of the shot time.
  return (t,aspect,gentle,focus)=>{
    const u=t/duration,clock=gentle?0:t;
    const broken=after?1:ferry?ease(u,.425,.505):0;
    const sinking=after?1:ferry?ease(u,.794,.967):0;
    for(let i=0;i<spans.length;i++){
      const part=spans[i];
      const dir=i?1:-1;
      part.rotation.z=dir*broken*.94;
      part.position.x=dir*(.462+.234*broken);
      part.position.y=.117*broken;
    }
    ripples.position.z=.075*(1+sin(1.8*clock));
    boat.position.set(.033+.017*sin(clock*1.4),.252+.005*sin(clock*2)-.052*sinking,.024);
    boat.rotation.set(-.48*sinking,.13,.042*sin(clock*1.9)-.245*sinking);
    sail.scale.y=1-.98*ease(sinking,0,.65);
    mast.rotation.z=-1.63*ease(sinking,.65,.89);
    sail.visible=sinking<.65;
    mast.visible=sinking<.88;
    hull.material.color.setScalar(1-.89*sinking);
    for(let i=0;i<shades.length;i++){
      const a=ease(t,.86+.46*i,3.7+.47*i),s=shades[i];
      s.position.set(-1.04+.631*a,.258,-.352-i*.071);
      s.scale.setScalar(a*(1-broken));
      s.visible=a>0&&broken<1;
    }
    const blaze1=ferry?burnSpan(t,duration/3,duration*.54,gentle):0;
    const blaze2=ferry?burnSail(t,duration*2/3,duration*.987,gentle):0;
    rim.position.set(.038,.624,blaze1>0?-.42:.045);
    rim.intensity=.31+(blaze1+blaze2)*(gentle?1.6:1.76+.18*sin(17*t));
    fire.position.set(.859,.91,.934);
    fire.intensity=opens?1.52:1.02;
    for(let i=0;i<clues.length;i++){
      const at=(options.memory?0:duration*.5)+.167*i;
      const drop=ease(t,at,at+.37);
      clues[i].visible=drop>0;
      clues[i].position.y=gentle?0:(1-drop)*.19;
    }
    if(after){
      gate.rotation.x=opens?1.48*ease(t,.25,1.81):0;
      for(let i=0;i<family.length;i++){
        const x=-.36-i*.128+(opens?1.114*ease(t,1.2+i*.77,4.54+i*.77):-.37*(1-ease(u,.53,.71)));
        family[i].position.set(x,Math.max(.257,.336-.24*x*x),.514+i*.02);
      }
    }
    let x=0,z=0,y=.369,yaw=gentle?0:-.17+.29*u,pitch=.697,span=3.42;
    if(!gentle){
      if(ferry){
        // Approach the mine, follow the falling timbers, cut to the boat.
        if(u<2/3){
          const move=ease(u,.16,.396);
          x=lerp(-.643,-.092,move);z=-.414;
          yaw=.34-.57*move;span=1.98-.32*move;pitch=.46+.36*move;
        }else{
          const reveal=ease(u,.878,1);
          x=.032+.19*reveal;z=.048+.143*reveal;
          pitch=.386+.391*reveal;y=.46-.09*reveal;yaw=-.42+.26*reveal;
          span=1.39+.24*(u-.666)+1.28*reveal;
        }
      }else if(id==='crossing'){
        const home=options.houseFirst===(u<.5);
        x=home?.574:-.578;z=home?.51:-.424;
        yaw=home?-.468+.24*u:.395-.27*u;pitch=.58;y=.45;
        span=2.32-.22*(u%0.5);
      }else if(opens&&(options.memory||u>=.5)){
        const reveal=ease(u,.716,.94);
        x=lerp(.239,0,reveal);z=.063;y=.29+.106*reveal;
        yaw=-.36+.49*u;pitch=.84-.18*reveal;span=1.24+2.06*reveal;
      }else if(after){
        const path=opens?ease(u,.06,.48):1-ease(u,.515,.8);
        x=lerp(-.24,.322,path);z=.541;y=.398;pitch=.46+.18*path;
        span=opens?1.94:1.46+.64*path;
        yaw=.24-.61*path;
      }else span+=.34*(1-ease(u,0,.8));
    }
    const wide=aspect>1;
    const dist=span/(.65*Math.min(aspect,gentle||id==='flour'?1.19:1.39));
    camera.position.set(x+sin(yaw)*dist*cos(pitch),y+dist*sin(pitch),z+cos(yaw)*dist*cos(pitch));
    camera.lookAt(x,y,z);
    camera.setViewOffset(aspect*1000,1000,0,focus?(wide?-44:-40):(wide?133:102),aspect*1000,1000);
  };
}
