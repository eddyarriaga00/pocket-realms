import {scatterGravel,gravelClump,gravelHash} from './gravel.js';
// South meadow. Bake the timber, bindings, stone and flowers into batches.
// Only the fallen hive, the traveller's offering and the bees need to move.
import * as T from 'three';
import {meadowStops,meadowState} from '../eclipse/meadow-stops.js';
import {fork,fences,meadowWalks,walkPoint} from '../eclipse/meadow-layout.js';

const bark=0x573427,oak=0x925533,pine=0xc2824e,cord=0xd9ad6a,red=0xb13932,iron=0x392c34;
const slate=[0x405457,0x41605a,0x354451,0x527274,0x465962];
const lichen=[0x7d903b,0x547541,0x657942,0x8c9b4e];
const ash=[0x695d58,0x8d7865,0x958373,0x55515a,0x726b6b];

export function workshop(){
  const surfaces=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92});
  const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(.5),bud=new T.OctahedronGeometry(.5);
  const log=new T.CylinderGeometry(.46,.5,1,8),straw=new T.CylinderGeometry(.46,.5,1,16);
  const loop=new T.TorusGeometry(.5,.055,3,12);
  const twig=new T.CylinderGeometry(.28,.5,1,4,1,true);
  const point=new T.Vector3(),part=new T.Object3D(),color=new T.Color();
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3();
  let pos=[],rgb=[],indices=[],seed=56187;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=palette=>palette[Math.floor(random()*palette.length)];
  function add(shape,tint,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    part.position.set(x,y,z);part.scale.set(w,h,d);
    if(rx===null)part.quaternion.setFromUnitVectors(axis,dir);
    else part.rotation.set(rx,ry,rz);
    part.updateMatrix();
    const p=shape.attributes.position,start=pos.length/3;
    color.setHex(tint);
    // Chalk and honey wax catch the last light on the dark side of the post.
    if(tint===0xffe8c0||tint===0xffca4e)color.multiplyScalar(3.1);
    for(let j=0;j<p.count;j++){
      point.fromBufferAttribute(p,j).applyMatrix4(part.matrix);
      pos.push(point.x,point.y,point.z);
      const shade=.9+.19*p.getY(j);
      rgb.push(color.r*shade,color.g*shade,color.b*shade);
    }
    if(shape.index)for(const n of shape.index.array)indices.push(n+start);
    else for(let j=0;j<p.count;j++)indices.push(start+j);
  }
  function beam(c,x,y,z,u,v,w,r,shape=log){
    dir.set(u-x,v-y,w-z);
    const length=dir.length();dir.normalize();
    add(shape,c,(u+x)/2,(v+y)/2,(w+z)/2,r,length,r,null);
  }
  function finish(name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    pos=[];rgb=[];indices=[];
    const m=new T.Mesh(g,surfaces);m.name=name;return m;
  }
  return {cube,rock,log,bud,straw,loop,twig,random,pick,add,beam,finish,vertexCount:()=>pos.length/3};
}

function shelter(kit){
  const {cube,rock,log,loop,random,pick,add,beam,finish}=kit;
  const board=(...args)=>add(cube,...args);
  for(const s of [-1,1]){
    const x=s*1.31;
    for(const z of [-.96,.17]){
      const top=z<0?1.4:2.01;
      beam(bark,x,-.25,z,x,top,z,.166);
      add(rock,0x676062,x,.02,z,.47,.45,.42);
      for(let j=0;j<3;j++)add(log,j===1?pine:cord,x,top-.3+j*.037,z,.183,.035,.183);
    }
    beam(oak,x,1.32,.17,x-s*.55,1.89,.17,.105,cube);
    beam(oak,x,1.13,-.96,x,1.64,.17,.095);
    beam(bark,x,1.15,-1.34,x,2.18,.58,.13,cube);
  }
  for(let i=0;i<7;i++)board(pick([oak,bark,0x70402b]),0,.09+i*.186,-.99,2.66,.173,.088,0,0,(random()-.5)*.017);
  board(oak,0,1.91,.19,3.16,.18,.15);
  // Shingles overlap from the low, rain-facing edge to the ridge.
  for(let j=0;j<6;j++)for(let i=0;i<11;i++){
    const x=(i-5)*.299,z=-1.19+j*.326;
    board(pick(slate),x,1.32+j*.173+random()*.022,z,.296,.068,.435+random()*.055,-.49,0,(random()-.5)*.076);
    if(random()<.38)add(rock,pick(lichen),x,1.393+j*.173,z,.37,.085,.25,-.47);
  }
  board(bark,0,2.185,.575,3.37,.135,.138);
  board(pine,0,2.22,.653,3.4,.026,.025);
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*(.84+i*.21);
    const end=.24+random()*.42;
    beam(0x425336,x,2.2,.675,x-.13*s,2.2-end,.7,.024);
    for(let j=0;j<6;j++)add(rock,pick(lichen),x-.13*s*j/6+.047*(j%2?1:-1),2.2-end*j/6,.706,.145,.17,.05,0,0,j%2?.56:-.6);
  }
  for(let i=0;i<5;i++)board(i%2?oak:0x7b492f,0,.115,-.77+i*.225,2.65,.112,.217);
  // One dry shelf, rolled bed linen, a peg and the keeper's scratched note.
  board(oak,0,.59,-.11,2.48,.12,.68);
  board(pine,0,.607,.238,2.46,.047,.02);
  for(const x of [-1.09,0,1.09])board(bark,x,.34,-.1,.13,.58,.42);
  add(log,0x3f6f72,-.77,.794,-.02,.32,.59,.32,0,0,1.57);
  for(const x of [-.94,-.59])add(log,cord,x,.794,-.02,.342,.052,.342,0,0,1.57);
  board(0xb98956,.15,1.29,-.92,.76,.46,.069,0,0,-.035);
  board(0xffdf9c,.15,1.29,-.88,.64,.39,.01,0,0,.05);
  for(let i=0;i<4;i++)board(bark,.09,i*.054+1.2,-.869,.36+random()*.13,.013,.01,0,0,.05);
  add(log,red,.37,1.19,-.85,.086,.03,.086,1.57);
  for(let i=0;i<7;i++){
    const x=.68+i%3*.19,y=.26+Math.floor(i/3)*.158;
    add(log,bark,x,y,.023,.19,.57,.19,1.57);
    add(log,pine,x,y,.31,.14,.018,.14,1.57);
  }
  for(let j=0;j<3;j++)board(j===1?red:0x8f2522,-1.31,1.17-j*.208,.274,.313,.22,.025,0,0,j*.034);
  board(cord,-1.31,.984,.293,.124,.124,.02,0,0,.785);
  // Lantern cap, hanging ring and four iron bars. The glass is luminous.
  add(loop,iron,.959,1.821,.425,.18,.21,.17);
  for(const y of [1.29,1.69]){
    add(log,iron,.96,y,.43,.393,.062,.393);
    add(log,pine,.96,y+.018,.43,.404,.019,.404);
  }
  for(const s of [-1,1])for(const k of [-1,1])board(iron,.96+s*.126,1.49,.43+k*.126,.029,.4,.029);
  add(rock,iron,.96,1.724,.43,.491,.234,.491);
  return finish('Wayfarers • cedar and slate');
}

function hive(kit){
  const {add,straw,loop,cube,rock,finish}=kit;
  // Rounded straw coils cinched by willow withes and a dark flight hole.
  for(let j=0;j<11;j++){
    const d=.756*Math.sqrt(1-(j/11.3)**2);
    add(straw,j%3===0?0xb77a34:0xd89940,0,.04+j*.071,0,d,.087,d);
    add(loop,j%2?0xf8c25a:0xe8ad4a,0,.056+j*.071,0,d*.939,d*.939,.52,1.571);
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;
    for(let j=0;j<6;j++){
      const b=j*.24,r=.385*Math.cos(b);
      add(cube,0x805126,Math.sin(a)*r,.087+.708*Math.sin(b),Math.cos(a)*r,.029,.2-.018*j,.022,-b*.65,a);
    }
  }
  add(rock,0x734320,0,.78,0,.326,.146,.326);
  add(loop,bark,0,.884,0,.135,.19,.24);
  add(cube,0x311914,0,.156,.37,.174,.121,.048);
  add(cube,oak,0,.094,.425,.263,.037,.183);
  return finish('Hollow • willow-bound straw');
}

function verge(k,ground){
  const {add,beam,random,pick,cube,rock,log,bud,twig,finish}=k;
  const y=(x,z)=>ground(x*16,z*16);
  const {leanto:l,hollow:h}=meadowStops;
  function flowers(x,z,size,color){
    if(Math.abs(x-l.x)<1.46&&z>l.z-1.31&&z<l.z+.79)return;
    if(Math.abs(x-h.x)<.76&&Math.abs(z-h.z)<.57)return;
    const base=y(x,z)-.025,top=base+size;
    const lean=(random()-.5)*.27;
    beam(0x668646,x,base,z,x+lean,top,z,.025,twig);
    for(let i=0;i<3;i++){
      const side=i%2?1:-1;
      add(bud,pick(lichen),x+lean*.36+.075*side,base+size*(.37+i*.113),z,.26,.085,.135,0,random()-.5,side*.54);
    }
    for(let i=0;i<4;i++){
      const a=i*1.571;
      add(bud,color,x+lean+Math.sin(a)*.055,top,z+Math.cos(a)*.055,.084,.09,.143,-.52,a);
    }
    add(bud,0xffc245,x+lean,top+.024,z,.1,.1,.1);
  }
  const gold=[0xffb229,0xffe16b,0xfff3b5],violet=[0x9885ff,0xd3bbff,0x86a6fa,0xe095b4];
  for(const [index,walk] of meadowWalks.entries()){
    const n=[11,21,13][index];
    for(let i=0;i<n;i++){
      const [x,z]=walkPoint(walk,(i+.5)/n);
      if(Math.abs(x-441.55)<1.04)continue;
      const a=random()*6.28,u=x+Math.sin(a)*.15,v=z+Math.cos(a)*.15;
      if(random()<.8)scatterGravel(add,rock,bud,y,u,v,pick(ash),.39+random()*.37,.34+random()*.29,a);
      for(let j=0;j<3;j++){
        const dx=x+(random()-.5)*.8,dz=z+(random()-.5)*.8;
        const tint=pick(ash),g=gravelClump(dx,dz);
        if(gravelHash(dx,dz)<.14+g)add(bud,tint,dx,y(dx,dz),dz,.08+.05*g,.052+.037*g,.09+.08*g,0,a+j);
      }
      if(i%2===0)for(let j=0;j<3;j++)flowers(x-.56+random()*.43,z-.53+random()*.37,.32+random()*.27,pick(index===1?gold:violet));
    }
  }
  // Cold fire ring, stones half sunk in the turf. Leave the walking gap open.
  const fx=l.x-1.17,fz=l.z+1.41;
  add(rock,0x30262a,fx,y(fx,fz),fz,1.13,.09,1.06);
  for(let j=0;j<11;j++){
    const a=j*6.283/11,x=fx+.51*Math.sin(a),z=fz+.51*Math.cos(a);
    add(rock,pick(ash),x,y(x,z)+.07,z,.334,.215+random()*.14,.255,0,a);
  }
  for(let i=0;i<4;i++)add(log,0x352a2b,fx,y(fx,fz)+.073+i*.033,fz,.098,.7,.096,1.57,i*1.24);
  for(const [x,z,d] of [[h.x,h.z,1.56],[h.x+1.18,h.z-.66,1.04]]){
    const height=y(x,z);
    add(rock,0x696461,x,height-.05,z,d,.57,1.21,0,.17);
    add(rock,0x83904d,x,height+.145,z,d*.93,.213,1.068);
    add(cube,oak,x,height+.249,z,d*.81,.087,.809);
  }
  // Two crooked lengths of coppiced fence, wool caught on split posts.
  for(const [x,z,dx,dz,n] of fences){
    for(let i=0;i<n;i++){
      const u=x+i*dx,v=z+i*dz,b=y(u,v),lean=random()*.17-.08;
      beam(oak,u,b-.14,v,u+lean,b+.81+random()*.17,v,.117);
      if(i){
        for(const j of [.35,.645])beam(bark,u-dx*1.105,y(u-dx,v-dz)+j,v-dz*1.105,u+dx*.114,b+j+.04,v+dz*.114,.116,cube);
      }
      for(let j=0;j<2;j++)add(log,i?cord:red,u+lean*.77,b+.68+j*.052,v,.157,.055,.157);
      if(!i)add(cube,red,u-.107,b+.554,v+.058,.122,.312,.039,0,.17,-.477);
    }
  }
  for(const [x,z,r,palette] of [[h.x-1.15,h.z+.02,1.2,gold],[h.x+1.04,h.z+.37,.88,gold],[l.x-1.53,l.z+.25,.85,violet],[l.x+1.49,l.z+.51,.74,violet],[438.98,256.74,.74,gold],[435.9,257.15,.59,violet]]){
    for(let i=0;i<15;i++){
      const a=random()*6.28,s=r*random();
      flowers(x+s*Math.sin(a),z+s*Math.cos(a),.39+random()*.42,pick(palette));
    }
  }
  // The waypost is readable from the first steps. Its carvings match the
  // shelter and the honey, even for players who cannot tell the blooms apart.
  const {x,z}=fork,b=y(x,z);
  beam(bark,x,b-.13,z,x+.027,b+1.68,z,.174);
  for(const i of [-1,1]){
    const u=x+i*.237,v=b+1.21-i*.176;
    add(cube,i>0?pine:0x8a677f,u,v,z+.099,1.05,.291,.086,0,0,i*.036);
    add(cube,pine,u,v+.137,z+.144,1.04,.022,.015,0,0,i*.036);
    add(cube,cord,u+.401*i,v,z+.148,.083,.083,.026,0,0,.785);
    add(log,iron,x,v,z+.15,.053,.025,.053,1.57);
  }
  const etch=(u,v,w,r)=>beam(0xffe8c0,x+u,b+v,z+.15,x+w,b+r,z+.15,.033,cube);
  etch(-.49,1.37,-.34,1.49);etch(-.34,1.49,-.19,1.37);
  etch(-.445,1.4,-.445,1.29);etch(-.235,1.4,-.235,1.29);
  for(let j=0;j<3;j++)add(log,0xffca4e,x+.33+(j-1)*.091,b+(j===1?1.1:1.014),z+.151,.113,.021,.113,1.57);
  for(let j=0;j<4;j++)add(log,j===2?cord:red,x+.023,b+.735+j*.045,z,.201,.049,.201);
  beam(red,x,b+.78,z+.095,x-.11,b+.515,z+.116,.093,cube);
  beam(red,x-.11,b+.52,z+.116,x-.09,b+.34,z+.171,.094,cube);
  for(let j=0;j<6;j++){
    const u=x+.26*Math.sin(j*1.04),v=z+.24*Math.cos(j*1.04);
    add(rock,pick(ash),u,y(u,v)+.072,v,.36,.23+random()*.24,.34,0,j);
  }
  // A mossy birch snag on the bank between the paths, with bracket fungi.
  const ax=435.33,az=253.57,ay=y(ax,az)+.156,bx=437.52,bz=252.71,by=y(bx,bz)+.203;
  beam(0x887460,ax,ay,az,bx,by,bz,.49);
  beam(0xd8b17d,bx,by,bz,bx+.03,by,bz-.012,.373);
  for(let j=0;j<18;j++){
    const t=random(),u=ax+(bx-ax)*t,v=az+(bz-az)*t,w=ay+(by-ay)*t;
    add(rock,pick(lichen),u,w+.183,v,.39,.19,.28,0,random());
    if(j%3===0)add(rock,0xce6b3b,u,w+.073,v+.227,.192,.057,.182);
  }
  return finish('South meadow • the fork');
}

export function meadowScenery(ground,glowTex,frost){
  const k=workshop(),{add,cube,rock,log,bud,finish}=k;
  const {leanto:l,hollow:h}=meadowStops;
  const root=new T.Group(),shed=shelter(k);
  root.name='South meadow';
  shed.position.set(l.x,ground(l.x*16,l.z*16),l.z);
  root.add(shed,verge(k,ground));
  const glass=new T.Mesh(new T.CylinderGeometry(.143,.14,.39,8),new T.MeshBasicMaterial({color:0xffdfa1}));
  glass.position.set(.96,1.49,.43);shed.add(glass);
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff913e,transparent:true,opacity:.54,depthWrite:false,blending:T.AdditiveBlending}));
  glow.scale.setScalar(2.72);glow.position.z=.18;glass.add(glow);
  for(const bundle of [false,true]){
    add(rock,0x699044,0,0,0,.55,.108,.403);
    if(bundle){
      for(let j=0;j<5;j++)add(rock,0x9c4870,j*.061-.14,.066,.039*Math.sin(j*2),.118,.109,.117);
      add(cube,cord,0,.11,0,.033,.048,.297);
      for(const s of [-1,1])add(bud,0xc3be66,s*.088,.16,0,.21,.087,.075,0,0,s*.52);
    }else{
      for(let i=0;i<6;i++)add(log,i%2?0xffbe42:0xf7a544,(i%3-1)*.104,.082,i<3?-.06:.06,.126,.097,.123);
    }
    const prop=finish(bundle?'bundle':'comb');prop.position.set(.22,.703,.037);shed.add(prop);
  }
  const comb=shed.getObjectByName('comb'),bundle=shed.getObjectByName('bundle');
  const skep=hive(k),standing=skep.clone(),base=ground(h.x*16,h.z*16)+.298;
  const sx=h.x+1.18,sz=h.z-.66;
  standing.position.set(sx,ground(sx*16,sz*16)+.298,sz);standing.rotation.y=-.41;
  root.add(skep,standing);
  const swarm=new T.InstancedMesh(new T.OctahedronGeometry(.032),new T.MeshBasicMaterial({color:0xffcf66}),7);
  swarm.position.set(h.x,base+.56,h.z);
  swarm.boundingSphere=new T.Sphere(new T.Vector3(),2.6);
  const matrix=new T.Matrix4();root.add(swarm);
  add(log,0xe4b890,.734,.742,.083,.186,.181,.186);
  add(log,0x81adc4,.734,.835,.083,.151,.009,.151);
  add(k.loop,0xe4b890,.834,.753,.083,.109,.116,.196);
  const cleanCup=finish('The clean cup');shed.add(cleanCup);
  let lastTilt,tipped,previousDay,previousComb,paid,previousTime=-1;
  function update(P,f,t,gentle,day){
    const dx=P.x/16-439,dz=P.y/16-252;
    root.visible=!!f.campaign&&!f.done&&Math.abs(dx)<38&&Math.abs(dz)<36;
    if(!root.visible)return;
    cleanCup.visible=f.errands?.thread==='shared'||f.errands?.thread==='rested';
    const m=f.meadow;
    if(tipped===undefined||previousDay!==day||previousComb!==m?.comb||paid!==m?.paid){
      const state=meadowState(f,day);
      if(tipped===undefined)tipped=state.skep==='tipped'?1:0;
      previousDay=day;previousComb=m?.comb;paid=m?.paid;
      comb.visible=state.shelf==='comb';bundle.visible=state.shelf==='bundle';
    }
    const dt=Math.min(.1,Math.max(0,t-previousTime));previousTime=t;
    const goal=previousComb?0:1;
    tipped=gentle?goal:goal?1:Math.max(0,tipped-dt*1.5);
    if(tipped!==lastTilt){
      const a=1.46*tipped*tipped*(3-2*tipped);
      skep.rotation.z=a;
      skep.position.set(h.x+.35*Math.sin(a),base+.357*Math.sin(a),h.z);
      lastTilt=tipped;
    }
    swarm.visible=!gentle&&frost.value<.28&&(dx-8.4)**2+(dz+3.6)**2<11**2;
    if(swarm.visible)for(let j=0;j<swarm.count;j++){
      const u=t*(1.17+j*.077)+j*37;
      matrix.makeTranslation(.35+Math.sin(u)*1.24,.16*Math.sin(u*3.1)+Math.sin(u*.48)*.39,Math.cos(u*1.13)*.85);
      swarm.setMatrixAt(j,matrix);
    }
    if(swarm.visible)swarm.instanceMatrix.needsUpdate=true;
  }
  return {root,update,surfaces:shed.material};
}

// Baked timber and stone share the same tiling swatch as the forest.
// Skew Y into both coordinates to keep upright faces from streaking.
export function weatherSurface(mesh,texture){
  if(!texture)return;
  const g=mesh.geometry,p=g.attributes.position,uv=new Float32Array(2*p.count);
  for(let i=0;i<p.count;i++){
    uv[i*2]=p.getX(i)*.64+p.getY(i)*.52;
    uv[i*2+1]=p.getZ(i)*.64-p.getY(i)*.39;
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  mesh.material.map=texture;
}
