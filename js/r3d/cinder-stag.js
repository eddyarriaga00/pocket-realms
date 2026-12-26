// The antlers grow like burnt branches. Bake by bone once. Only the hinges,
// gait and heat change from frame to frame, including during the two inserts.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

let parts;
function sculpt(){
  const geo={},chunks=[],up=new T.Vector3(0,1,0);
  const soot=0x231b28,fur=0x633433,rust=0x9b4c37,ash=0x493039,clay=0xd78a57,
    ivory=0xffdda0,black=0x120f1b,brass=0xd6964b,hot=0xff862b;
  function add(g,col,x,y,z){
    const tint=new T.Color(col),count=g.attributes.position.count;
    if(!g.index)g.setIndex(Array.from({length:count},(_,i)=>i));
    const colors=new Float32Array(count*3);
    for(let i=0;i<count;i++)tint.toArray(colors,i*3);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    chunks.push(g.translate(x,y,z));
  }
  function bake(name){
    geo[name]=mergeGeometries(chunks);
    for(const g of chunks)g.dispose();
    chunks.length=0;
  }
  function mass(col,x,y,z,w,h,d,pitch=0,roll=0){
    add(new T.SphereGeometry(1,10,7).scale(w,h,d).rotateX(pitch).rotateZ(roll),col,x,y,z);
  }
  function bone(col,a,b,r,R=0){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const g=new T.CylinderGeometry(R,r,v.length(),7);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    add(g,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  }
  // Spine origin above the pelvis. Brisket and rump have different widths.
  mass(ash,0,.02,.55,.39,.41,1);
  mass(fur,0,.015,.04,.42,.46,.46);
  mass(fur,0,.025,1.09,.44,.58,.53,-.21);
  mass(rust,0,.28,.94,.34,.3,.56,-.13);
  bone(clay,[0,.23,-.32],[0,.03,-.73],.12);
  for(const s of [-1,1]){
    mass(ash,s*.245,.035,1.06,.24,.51,.34,-.2);
    for(let i=0;i<4;i++){
      const z=.55+i*.145;
      bone(i%2?clay:rust,[s*.346,.22,z],[s*.44,-.16,z-.17],.092);
    }
    for(let i=0;i<6;i++)mass(clay,s*.345,.18+.054*Math.sin(i*2),.02+i*.09,.021,.03,.046);
  }
  bake('body');
  mass(rust,0,.35,.18,.318,.69,.36,.44);
  mass(clay,0,.21,.405,.243,.537,.18,.42);
  for(let i=0;i<6;i++){
    const y=i*.14;
    bone(i%2?soot:ash,[0,y,.31*y-.06],[0,y+.26,.31*y-.46],.213-i*.014);
    for(const s of [-1,1])bone(i%2?fur:rust,[s*.21,y,.44*y+.1],[s*.39,.02+y-.36,.44*y-.22],.122);
  }
  bone(soot,[0,.44,.21],[0,.54,.26],.35,.345);
  bone(brass,[0,.51,.245],[0,.55,.264],.36,.35);
  bone(brass,[0,.45,.21],[0,.28,.64],.063,.035);
  add(new T.OctahedronGeometry(.125).scale(1,1.45,.47),brass,0,.23,.61);
  bake('ruff');

  mass(ash,0,0,0,.262,.302,.307);
  mass(rust,0,-.067,.205,.19,.21,.321,.46);
  mass(black,0,-.19,.47,.122,.079,.09);
  mass(clay,0,-.24,.32,.095,.055,.185,.29);
  mass(ivory,0,.075,.22,.093,.137,.225,.59);
  for(const s of [-1,1]){
    mass(soot,s*.314,.15,-.084,.126,.269,.065,-.37,-s*.96);
    mass(rust,s*.334,.166,-.043,.068,.191,.05,-.32,-s*.96);
    mass(black,s*.184,.043,.193,.104,.085,.087,0,s*.27);
    bone(ivory,[s*.034,.111,.281],[s*.294,.192,.12],.061,.021);
    bone(clay,[s*.236,.006,.135],[s*.148,-.194,.357],.042,.01);
    const a=[s*.14,.21,0],b=[s*.36,.49,-.17],c=[s*.745,.68,-.31],
      d=[s*1.02,1.11,-.36],e=[s*.92,1.57,-.195];
    bone(soot,a,b,.112,.084);
    bone(brass,[s*.193,.275,-.04],[s*.225,.315,-.063],.123,.12);
    bone(rust,b,c,.093,.068);bone(clay,c,d,.078,.044);
    bone(hot,d,e,.048);
    bone(clay,b,[s*.414,.72,.033],.063,.044);
    bone(hot,[s*.414,.72,.033],[s*.328,1.058,.174],.047);
    bone(clay,c,[s*.66,1.112,-.086],.065,.031);
    bone(hot,[s*.66,1.112,-.086],[s*.576,1.339,.052],.034);
    bone(clay,c,[s*1.104,.758,-.41],.05,.03);
    bone(hot,[s*1.104,.758,-.41],[s*1.335,1.037,-.286],.035);
    bone(hot,d,[s*1.225,1.475,-.442],.037);
  }
  bake('head');
  for(const s of [-1,1]){
    mass(0xffedac,s*.199,.047,.253,.071,.033,.045,0,s*.27);
    bone(0xffbc47,[s*.155,.228,.068],[s*.36,.49,-.085],.019,.014);
    bone(0xff8128,[s*.36,.49,-.085],[s*.75,.679,-.244],.014,.021);
    bone(0xffaa39,[s*.75,.679,-.244],[s*1.019,1.11,-.32],.021,.011);
    bone(0xffdd75,[s*1.019,1.11,-.32],[s*.92,1.57,-.18],.014);
  }
  add(new T.OctahedronGeometry(.06).scale(1,1.6,.56),0xffde88,0,.259,.207);
  bake('light');
  for(const front of [false,true]){
    const knee=front?.067:.173;
    mass(front?ash:fur,0,-.12,.01,.157,front?.34:.428,front?.166:.253,front?-.03:-.18);
    bone(ash,[0,-.13,.02],[0,-.64,knee],.139,.083);
    mass(rust,0,-.61,knee,.088,.11,.101);
    bake(front?'arm':'thigh');
    const hock=front?-.034:-.293;
    bone(ash,[0,.026,0],[0,-.34,hock],.084,.057);
    bone(soot,[0,-.34,hock],[0,-.755,hock+.078],.073,.051);
    bone(brass,[0,-.622,hock+.052],[0,-.659,hock+.061],.064,.067);
    bone(black,[0,-.723,hock+.07],[0,-.854,hock+.126],.076,.108);
    bake(front?'shin':'hock');
  }
  return geo;
}
export function cinderStag(gentle){
  parts??=sculpt();
  const root=new T.Group();
  const hide=new T.MeshPhongMaterial({vertexColors:true,specular:0x281718,shininess:12});
  const fire=new T.MeshBasicMaterial({vertexColors:true});
  fire.userData.ember=true;
  function joint(parent,key,x,y,z,material=hide){
    const mesh=new T.Mesh(parts[key],material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const body=joint(root,'body',0,1.46,-.56);
  const neck=joint(body,'ruff',0,.25,1.25);
  const head=joint(neck,'head',0,.901,.489);
  joint(head,'light',0,0,0,fire);
  const legs=[];
  for(const front of [false,true])for(const side of [-1,1]){
    const upper=joint(body,front?'arm':'thigh',side*.259,0,front?1.158:0);
    legs.push({upper,lower:joint(upper,front?'shin':'hock',0,-.61,front?.067:.173),front,side});
  }
  let phase=0,bow=0,rear=0;
  return {root,mats:[hide,fire],tick(b,dt,t,sp,o){
    const k=gentle?0:1,breath=Math.sin(t*2.1)*k;
    const speed=Math.min(1,sp/6),stride=.56*speed;
    phase=(phase+dt*(3+sp*1.76))%(Math.PI*2);
    // Both the tell and the following dash hold the crown down. Release
    // the neck over several frames so it never snaps upright on impact.
    bow+=((b.dash?1:b.pant>0?.36:0)-bow)*(1-Math.exp(-dt*12));
    rear+=((b.rear>0?1:0)-rear)*(1-Math.exp(-dt*13));
    const fall=b.phase==='fade'?1-b.rise:0;
    body.rotation.x=-.63*rear+.15*fall;
    body.position.y=1.46+.018*breath+.07*speed*Math.sin(2*phase)-.54*fall;
    neck.rotation.x=.037*breath+.89*bow+.48*fall-.22*rear;
    head.rotation.x=.23*bow+.16*rear-.03*breath-.66*(b.hit||0);
    head.rotation.y=.076*k*Math.sin(t*.97);
    fire.color.setScalar((b.rage?2.45:1.55)+.31*breath+bow);
    for(const {upper,lower,front,side} of legs){
      const step=phase+(front?Math.PI:0)+(side<0?Math.PI:0);
      const flex=Math.max(0,Math.sin(step))*stride;
      upper.rotation.x=stride*Math.cos(step)+(front?-.61*rear:.63*rear)+fall;
      lower.rotation.x=(front?1:-1)*flex+(front?1.24*rear:0)-fall;
    }
  }};
}

// Use the live actor's bearing. Both inserts are above the brush line.
export function antlerShot(camera,look,shot,x,y,z,yaw,gentle){
  const close=shot.cam==='stagEye',u=gentle?.5:shot.u;
  const angle=yaw+(close?.81-.34*u:-.48+.41*u);
  const lens=Math.max(1,.88/camera.aspect)/Math.tan(camera.fov*Math.PI/360);
  const dist=(close?.92:2.13)*lens;
  const forward=close?1.55:1.02;
  look.set(x+Math.sin(yaw)*forward,y+(close?2.94:2.99),z+Math.cos(yaw)*forward);
  camera.position.set(look.x+Math.sin(angle)*dist,y+(close?3.03:2.24-.31*u),look.z+Math.cos(angle)*dist);
}
