// The rock shelter and its trail. Draped on the terrain and baked into a few
// batches; the roof lifts out of the way while the child is under it.
import * as T from 'three';
import {workshop,weatherSurface} from './meadow-stops.js';
import {corners} from './woodland.js';
import {woodWorld} from '../eclipse/woodland.js';
import {hollow,hollowTrail,hollowMood,cupTaken} from '../eclipse/hollow.js';
import {walkPoint} from '../eclipse/meadow-layout.js';
import {gravelClump,gravelHash} from './gravel.js';

const stones=[0x77747a,0x625c66,0x86807a,0x565560,0x6d6c70],moss=[0x718a3d,0x55723d,0x8a9a48];
const rope=0xc9a56d,tar=0x3a2a24,char=0x231c22,wood=0x74482d,red=0xc4433a,cream=0xe8d9b4,clay=0xb06a45;

export function hollowScenery(terrain,glow,texture){
  const k=workshop(),{cube,log,loop,random,pick,add,beam,finish}=k;
  const rock=corners(k.rock),bud=corners(k.bud);
  const root=new T.Group();root.name='Rock shelter';
  const base=terrain(hollow.x*16,hollow.z*16);
  const ground=(x,z)=>terrain((hollow.x+x)*16,(hollow.z+z)*16)-base;
  root.position.set(hollow.x,base,hollow.z);
  // The bed, cups and charcoal drawing share a level plane with the player.
  // Only the trail hugs the grade. The standing stone has its own footing.
  const foot=ground(3.05,2.2);
  function batch(name){
    const m=finish(name),p=m.geometry.attributes.position;
    if(name==='Thread cairns'){
      for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+ground(p.getX(i),p.getZ(i)));
    }else if(name==='Stone and rope'){
      for(let i=stoneStart;i<p.count;i++)p.setY(i,p.getY(i)+foot);
    }
    weatherSurface(m,texture);
    m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();
    root.add(m);return m;
  }
  const boulder=(x,y,z,w,h,d)=>add(rock,pick(stones),x,y,z,w,h,d,random()*.5,random()*6,random()*.4);

  // Floor: flat slabs and swept earth, running out through the mouth.
  for(let j=0;j<8;j++)for(let i=0;i<6;i++){
    const x=-1.3+i*.52+(random()-.5)*.1,z=-1.27+j*.36;
    add(rock,pick([0x8b7964,0x7d6e60,0x96836a]),x,.004,z,.66,.07,.48,0,random()*3);
  }
  // Walls: two courses of leaning boulders, open to the south.
  for(let i=0;i<6;i++){
    const x=-1.75+i*.7;
    boulder(x,.45,-1.72,1.15,1.35,.85);boulder(x+.2,1.27,-1.82,.95,.85,.8);
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=-1.15+i*.68;
      boulder(s*1.9,.43,z,.86,1.3,.98);
      if(i<3)boulder(s*1.98,1.19,z+.2,.75,.8,.86);
    }
    boulder(s*1.45,.4,1.27,1.05,1.3,.72);boulder(s*1.55,1.1,1.21,.8,.72,.62);
    for(let i=0;i<9;i++)add(bud,pick(moss),s*(1.1+random()*.9),.08,1.55+random()*.25,.3,.24+random()*.25,.3,0,random()*6);
  }
  // Charcoal on the back stone: a boat, one tall watcher, nights counted.
  add(cube,0x9c9288,.45,.92,-1.29,1.35,.8,.05,0,0,-.03);
  const stroke=(x,y,u,v)=>beam(char,x,y,-1.255,u,v,-1.255,.022);
  stroke(-.05,.82,.55,.82);stroke(-.05,.82,.08,.68);stroke(.55,.82,.43,.68);stroke(.08,.68,.43,.68);
  stroke(.25,.82,.25,1.2);stroke(.25,1.18,.48,.93);
  stroke(.85,.7,.85,1.04);stroke(.85,.92,.73,.8);stroke(.85,.92,.97,.98);
  add(loop,char,.85,1.11,-1.255,.13,.13,.13);
  for(let i=0;i<14;i++)stroke(-.12+i*.072+(i>4?.04:0)+(i>9?.04:0),.57,-.1+i*.072+(i>4?.04:0)+(i>9?.04:0),.66);
  // A bed strung from tarred ferry rope, one end scorched.
  for(const x of [-1.36,-.28])beam(wood,x,.27,-1.27,x,.27,-.77,.11);
  for(let i=0;i<7;i++)beam(i<2?tar:rope,-1.35,.3,-1.23+i*.072,-.3,.3,-1.23+i*.072,.055);
  for(let i=0;i<6;i++)beam(i<2?tar:rope,-1.25+i*.18,.33,-1.26,-1.25+i*.18,.33,-.78,.045);
  for(const x of [-1.36,-.28])for(const z of [-1.27,-.77])beam(wood,x,0,z,x,.39,z,.1);
  for(let i=0;i<3;i++)add(loop,rope,-1.02,.37+i*.035,-1.02,.33,.33,.6,1.57);
  // The measuring cord, knotted a span apart, and an oar put up as a shelf.
  beam(wood,-.72,1.29,-1.34,-.72,1.29,-1.17,.07);
  beam(rope,-.72,1.29,-1.19,-.76,.5,-1.17,.026);
  for(let i=0;i<5;i++)add(rock,red,-.723-i*.008,1.16-i*.15,-1.187,.085,.07,.085);
  add(cube,wood,1.02,.52,-1.11,.82,.075,.3);
  add(cube,0x8d5a35,1.52,.52,-1.11,.3,.04,.42,0,-.1);
  for(const x of [.75,1.32])add(rock,pick(stones),x,.22,-1.12,.34,.55,.32);
  const cup=(x,y,z)=>{
    add(log,clay,x,y,z,.166,.15,.166);
    add(log,cream,x,y+.063,z,.168,.016,.168);
    add(log,x>1?cream:char,x,y+.078,z,.115,.009,.115);
    add(loop,clay,x+.092,y,z,.1,.1,.2);
  };
  cup(.82,.635,-1.08);
  // A cold fire ring and a child-sized stool by the mouth.
  for(let i=0;i<7;i++)add(rock,pick(stones),1.02+.25*Math.cos(i*.9),.07,.2+.25*Math.sin(i*.9),.19,.15,.18);
  for(let i=0;i<3;i++)beam(tar,.85,.1,.1+i*.09,1.19,.13,.3-i*.08,.065);
  add(log,wood,-1.1,.2,.32,.36,.34,.36);
  // The standing stone and its snag carry a red rag above the trees.
  const stoneStart=k.vertexCount();
  add(rock,0x9d978f,3.05,.52,2.2,1.25,2.27,1.15,0,.4,.08);
  add(rock,0xada69b,3.12,1.95,2.18,.95,1.9,.86,0,1.2,-.1);
  add(rock,0xbdb5a6,3.04,3.02,2.17,.68,1.6,.62,.06,.3,.12);
  beam(0x8f8275,2.95,2.9,2.26,2.65,4.75,2.38,.13);
  beam(0x8f8275,2.74,4.18,2.35,2.16,4.6,2.48,.075);
  add(cube,red,2.4,4.29,2.46,.52,.3,.025,0,.1,-.22);
  add(cube,red,2.11,4.12,2.48,.2,.19,.025,0,.1,-.55);
  beam(wood,3.0,2.92,2.48,4.05,3.02,2.7,.1);
  batch('Stone and rope');
  // A long ferry pennant, unlit so it reads through the gloom from the road.
  add(cube,0xd9573f,0,-.82,0,.6,1.6,.03);
  add(cube,cream,0,-.55,0,.62,.2,.04);
  add(cube,0xd9573f,-.17,-1.75,0,.22,.3,.03);add(cube,0xd9573f,.17,-1.7,0,.22,.22,.03);
  const pennant=finish('Ferry pennant');
  pennant.material=new T.MeshBasicMaterial({vertexColors:true});
  pennant.position.set(3.72,2.96+foot,2.65);root.add(pennant);

  // Low cairns tied with the same red thread lead from the old road.
  for(let i=0;i<8;i++){
    const u=i/8+.015,[x,z]=walkPoint(hollowTrail,u),[a,b]=walkPoint(hollowTrail,u+.02);
    const len=Math.hypot(a-x,b-z),lx=x-hollow.x-(b-z)/len*.72,lz=z-hollow.z+(a-x)/len*.72;
    let y=.04;
    for(const s of [.48,.36,.27,.18]){boulder(lx,y+s*.22,lz,s,s*.6,s*.9);y+=s*.44}
    add(cube,red,lx,.48,lz,.29,.055,.29,0,.7);
    add(cube,red,lx+.16,.37,lz+.08,.035,.21,.06,0,0,.3);
  }
  for(let i=0;i<34;i++){
    const [x,z]=walkPoint(hollowTrail,(i+.5)/34);
    const tone=pick(stones),u=x+(random()-.5)*.22,v=z+(random()-.5)*.22,turn=random()*3;
    const heap=gravelClump(u,v),luck=gravelHash(u,v),g=.45+.6*heap+.45*luck;
    if(luck<.25+heap)add(rock,tone,u-hollow.x+(luck-.5)*.2,-.012-.025*gravelHash(v,u),v-hollow.z,.42*g,.09*g,.34*g,0,turn);
    for(let n=0;n<Math.floor(heap*3);n++){
      const a=gravelHash(u+n,v)*6.283,r=.16+.2*gravelHash(u,v+n),s=.07+.09*gravelHash(v+n,u);
      add(bud,tone,u-hollow.x+Math.cos(a)*r,-.008,v-hollow.z+Math.sin(a)*r,s,s*.4,s*.8,0,a);
    }
  }
  batch('Thread cairns');

  // Before the road breaks: a second cup and a sprig. After: both on the floor.
  for(let i=0;i<5;i++){
    beam(0x58703b,.98,.57,-1.04,.91+i*.04,.75+random()*.06,-1.02,.012);
    add(bud,cream,.91+i*.04,.79,-1.02,.07,.07,.07);
  }
  const whole=batch('Kept ledge');
  cup(1.13,.635,-1.08);
  const righted=batch('Cup set upright');
  righted.geometry.translate(-1.13,-.635,1.08);
  righted.position.set(1.13,.635,-1.08);
  add(log,clay,.62,.11,-.63,.14,.16,.14,0,.5,1.57);
  const spilled=batch('Fallen cup');
  for(let i=0;i<13;i++)boulder((random()-.5)*2.5,.045,-.9+random()*1.7,.13,.09,.12);
  for(let i=0;i<5;i++)beam(0x8fb6d8,-1.05+i*.09,1.62-i*.2,-1.28,-.94+i*.06,1.43-i*.2,-1.27,.018);
  const fallen=batch('Shaken loose');

  // The roof is a few great slabs with a material of its own, so it can fade.
  for(const [x,y,z,w] of [[-1.15,1.72,-.75,2],[.95,1.82,-.85,2.2],[-.5,1.9,.25,2.4],[1.2,1.74,.45,1.7]]){
    add(rock,pick(stones),x,y,z,w,.55,1.65,0,random()*.7,(random()-.5)*.15);
    for(let i=0;i<5;i++)add(rock,pick(moss),x+(random()-.5)*w*.6,y+.24,z+(random()-.5),.5,.14,.42,0,random()*3);
  }
  const roof=batch('Overhang');
  roof.material=roof.material.clone();roof.material.transparent=true;

  const lamp=new T.Group();lamp.position.set(.57,ground(.57,-1.12),-1.12);root.add(lamp);
  add(log,tar,.0,.575,0,.2,.04,.2);add(log,tar,0,.83,0,.17,.05,.17);
  for(const s of [-1,1])beam(tar,s*.075,.58,0,s*.075,.82,0,.022);
  add(loop,0xc29047,0,.9,0,.11,.13,.15);
  const cage=finish('Ferry lamp');weatherSurface(cage,texture);lamp.add(cage);
  const flame=new T.Mesh(new T.OctahedronGeometry(.065),new T.MeshBasicMaterial({color:0xffd27a}));
  flame.scale.y=1.6;flame.position.y=.69;lamp.add(flame);
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff9737,opacity:.75,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  halo.scale.setScalar(2.4);flame.add(halo);
  const motes=new T.InstancedMesh(new T.OctahedronGeometry(.018),new T.MeshBasicMaterial({color:0xffdd9b}),18);
  motes.frustumCulled=false;root.add(motes);
  const matrix=new T.Matrix4();

  let last,open=1,lift=1;
  function update(P,f,t,dt,gentle){
    const dx=P.x/16-hollow.x,dz=P.y/16-hollow.z;
    root.visible=woodWorld(f)&&Math.abs(dx-9)<34&&Math.abs(dz)<30;
    if(!root.visible)return;
    const mood=hollowMood(f);
    const taken=cupTaken(f);
    righted.visible=!taken&&mood!=='shaken';
    spilled.visible=!taken&&mood==='shaken';
    if(mood!==last){
      // Only animate the action in person. A loaded save starts at rest.
      lift=last==='shaken'&&mood==='lit'&&dx*dx+dz*dz<5&&!gentle?0:1;
      righted.position.set(1.13,.635,-1.08);
      righted.rotation.z=0;
      last=mood;
      whole.visible=mood==='before';
      fallen.visible=mood!=='before';flame.visible=mood==='lit';
      motes.material.color.setHex(mood==='shaken'?0x9fc4e8:0xffdd9b);
    }
    if(lift<1){
      lift=gentle?1:Math.min(1,lift+dt/.92);
      const u=lift*lift*(3-2*lift);
      righted.position.set(.62+.51*u,.11+.525*u+.34*Math.sin(Math.PI*u),-.63-.45*u*u);
      righted.rotation.z=1.57*(1-u)*(1-u);
    }
    const under=Math.abs(dx)<1.7&&dz>-1.6&&dz<2.3,want=under?0:1;
    open=gentle?want:open+(want-open)*(1-Math.exp(-dt*7));
    roof.material.opacity=open;roof.visible=open>.02;roof.material.depthWrite=open>.95;
    pennant.rotation.z=gentle?0:.07*Math.sin(t*1.7);
    motes.visible=!gentle&&dx*dx+dz*dz<90;
    if(motes.visible){
      for(let i=0;i<18;i++){
        const a=i*2.4+t*(mood==='shaken'?.08:.25),r=.2+(i%6)*.19;
        // Dust hangs in the warm; ash keeps coming down once the road breaks.
        const y=mood==='shaken'?1.55-(t*.22+i*.137)%1.5:.55+.35*Math.sin(a*1.7+i);
        matrix.makeTranslation(r*Math.cos(a),y,r*Math.sin(a)*.8-.2);
        motes.setMatrixAt(i,matrix);
      }
      motes.instanceMatrix.needsUpdate=true;
    }
  }
  return {root,update};
}
