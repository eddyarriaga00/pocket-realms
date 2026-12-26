// Forty passengers on a single coat. The same five rows of masks in the
// close-up ride the moving mantle during combat.
import * as T from 'three';
import {sculptKit} from './sculpt.js';

let plates;
const sea=0x18645e,tar=0x102232,deep=0x102f37,foam=0x93c4bb,
  brass=0xd29858,bronze=0x875239,jade=0x429b8a,eye=0x91fff8;
function sculpt(){
  const {geo,bake,add,bone,mass}=sculptKit();
  function band(y,r,thick,col,depth=1){
    add(new T.TorusGeometry(r,thick,5,28).rotateX(Math.PI/2).scale(1,1,depth),col,0,y,0);
  }
  function cloth(rows,col){
    const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),48);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=Math.floor(i/rows.length)*Math.PI/24,y=p.getY(i);
      const pleat=1+Math.cos(a*12)*.047;
      p.setXYZ(i,p.getX(i)*pleat,y+(y<.6?.15*Math.cos(8*a)+.1*Math.sin(3*a):0),p.getZ(i)*.86*pleat);
    }
    g.computeVertexNormals();
    add(g,col,0,0,0);
  }
  cloth([[.04,.26],[1.24,.21],[1.13,.92],[.77,2.02],[.93,2.94],[.48,3.41]],deep);
  cloth([[1.28,.26],[1.22,.48],[1.16,.92],[.92,1.65]],sea);
  cloth([[1.29,.26],[1.26,.34]],brass);
  cloth([[1.18,2.8],[1.24,3.04],[.61,3.58],[.23,3.64]],jade);
  band(2.85,1.18,.065,brass,.86);
  band(3.46,.74,.07,bronze,.86);
  band(3.58,.65,.044,brass,.86);
  // Each scale has a brow, cut eye sockets and a tapered chin. All forty
  // are built into one indexed mesh. Stagger the seams between courses.
  const pos=[],cols=[],indices=[],color=new T.Color();
  for(let row=0;row<5;row++)for(let i=0;i<8;i++){
    const a=(i-3.5+(row%2?.35:0))*.35;
    const radius=[1.19,1.063,.94,.926,1.06][row];
    const y=.98+row*.41+.036*Math.cos(6*a);
    const point=(x,h,z,col)=>{
      const r=radius+z;
      pos.push(Math.sin(a)*r+x*Math.cos(a),y+h,Math.cos(a)*r*.86-x*Math.sin(a));
      color.set(col).toArray(cols,cols.length);
    };
    const base=pos.length/3;
    const shell=[0x528e86,0x91b6a7,0xc79563,0x477e7f][(i+row*3)%4];
    point(0,.02,.114,0xe2c699);
    for(const [x,h] of [[0,.22],[-.15,.146],[-.145,-.09],[0,-.23],[.145,-.09],[.15,.146]])
      point(x,h,0,h<0?0x284951:shell);
    for(let j=0;j<6;j++)indices.push(base,base+1+j,base+1+(j+1)%6);
    for(const side of [-1,1]){
      const k=pos.length/3;
      point(.019*side,.048,.115,tar);point(.118*side,.09,.05,tar);point(.066*side,-.007,.088,tar);
      indices.push(k,k+(side<0?1:2),k+(side<0?2:1));
    }
  }
  const coat=new T.BufferGeometry();
  coat.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  coat.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  coat.setIndex(indices);coat.computeVertexNormals();
  geo.voices=coat;
  add(new T.TorusGeometry(.183,.038,5,16),brass,0,3.12,1.02);
  bake('mantle');
  // Corroded bronze diving helm, glass face and wave crest.
  mass(tar,0,0,0,.6,.64,.54);
  band(-.41,.586,.08,brass);
  band(.16,.594,.077,bronze);
  band(.26,.562,.031,brass);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,x=Math.sin(a),z=Math.cos(a);
    const h=.67+.38*Math.abs(x);
    bone(i%2?jade:brass,[x*.54,.19,z*.51],[x*.85,h,z*.69],.119,.017);
    mass(brass,x*.604,.175,z*.59,.069,.069,.069);
  }
  for(const s of [-1,1]){
    mass(sea,s*.41,-.16,.27,.16,.34,.21,.15,s*-.31);
    bone(brass,[s*.48,.1,.41],[s*.04,-.004,.64],.09,.028);
    bone(foam,[s*.53,.06,.39],[s*.16,-.39,.59],.048,.012);
    for(let i=0;i<3;i++)bone(jade,[s*.45,-i*.124,.07],[s*(.84+i*.06),.38-i*.24,-.28],.125);
  }
  bone(brass,[0,.44,.395],[0,-.25,.69],.094,.013);
  bake('helm');
  for(const s of [-1,1])mass(eye,s*.2,-.11,.538,.132,.032,.042,0,s*.27);
  mass(eye,0,.285,.554,.064,.109,.031);
  bake('eyes');
  for(const s of [-1,1]){
    const top=[0,.05,0],elbow=[s*.29,-.81,.07],wrist=[s*.26,-1.55,.36];
    bone(tar,top,elbow,.31,.18);
    mass(sea,0,.01,0,.43,.39,.46);
    bone(brass,[s*.05,-.14,0],[s*.06,-.21,0],.426,.385);
    bone(jade,elbow,wrist,.178,.281);
    bone(bronze,[s*.27,-1.39,.3],wrist,.29,.308);
    mass(tar,s*.26,-1.67,.4,.203,.243,.18);
    for(let j=-1;j<=1;j++){
      const x=s*.26+j*.115;
      bone(foam,[x,-1.69,.43],[x,-2.03+.077*Math.abs(j),.57],.078,.017);
    }
    bake('arm'+s);
  }
  add(new T.OctahedronGeometry(.17).scale(.8,1,.64),eye,0,0,0);
  bake('signal');
  return geo;
}

export function tideKeeper(gentle){
  plates??=sculpt();
  const shell=new T.MeshPhongMaterial({vertexColors:true,shininess:25,specular:0x495354});
  const light=new T.MeshBasicMaterial({vertexColors:true});
  light.userData.ember=true;
  function part(parent,key,x,y,z,mat=shell){
    const m=new T.Mesh(plates[key],mat);
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const root=new T.Group(),body=part(root,'mantle',0,0,0);
  part(body,'voices',0,0,0);
  const head=part(body,'helm',0,4,0);
  part(head,'eyes',0,0,0,light);
  const signal=part(body,'signal',0,3.12,1.045,light);
  const left=part(body,'arm-1',-1,2.96,0),right=part(body,'arm1',1,2.96,0);
  let lift=0;
  return {root,mats:[shell,light],tick(b,dt,t){
    const breath=gentle?0:Math.sin(t*1.9);
    const pull=b.charge?1-b.charge.t/b.charge.max:0;
    lift+=(pull-lift)*(1-Math.exp(-dt*18));
    body.position.y=.06+.056*breath;
    head.rotation.y=gentle?0:.128*Math.sin(t*1.12);
    head.rotation.x=.11+.055*breath+.29*lift;
    const sweep=.13+.06*breath+(b.rage?.31:0)+1.04*lift;
    left.rotation.z=-sweep;right.rotation.z=sweep;
    left.rotation.x=right.rotation.x=-.08-.75*lift;
    signal.scale.setScalar(.76+.09*breath+lift);
    light.color.setRGB(b.rage?7:1.22,(b.rage?.78:1.74)+lift,b.rage?.38:2.42);
  }};
}

export function tideShot(camera,look,shot,x,y,z,yaw,gentle){
  const close=shot.cam==='tideHelm',u=gentle?.5:shot.u;
  const a=yaw+(close?.46-.39*u:-.61+.57*u);
  const d=(close?.97:1.23)*Math.max(1,.88/camera.aspect)/Math.tan(camera.fov*Math.PI/360);
  look.set(x+Math.sin(yaw)*.68,y+(close?3.29:1.28+.4*u),z+Math.cos(yaw)*.68);
  camera.position.set(look.x+d*Math.sin(a),look.y+(close?-.21:.17),look.z+d*Math.cos(a));
}
