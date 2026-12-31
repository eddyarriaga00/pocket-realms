// The first lamp: Elias wipes the glass, sets his lantern down and ties the
// child's boot. Dialogue pages only pick the pose to move towards, so an early
// Continue blends on from wherever the two of them are.
import * as T from 'three';
import {workshop} from './handcraft.js';
import {plant,gripFrame,holdAt} from './pose.js';

export const LACE_SETTLED=4.2,SEAT=.27;
const TIED=3.4;
const ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,UP=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
const gripL=gripFrame(.8,-.6,0,0,-.5,1),gripR=gripFrame(.8,-.6,0,0,-.5,-1);
const boot=new T.Vector3(),toe=new T.Vector3(),knot=new T.Vector3(),at=new T.Vector3(),hip=new T.Vector3();
const endL=new T.Vector3(),endR=new T.Vector3(),pole=new T.Vector3(),span=new T.Vector3(),spin=new T.Quaternion();

export function advanceLace(s,step,dt,gentle){
  s.step=step;
  if(s.p==null){s.p=step>=2?LACE_SETTLED:0;s.u=step>=3?1:0}
  // An early Continue hurries the tie along; nobody gets up before the bow.
  if(step>=1)s.p=gentle?LACE_SETTLED:Math.min(LACE_SETTLED,s.p+dt*(step>=3?3:1));
  if(step<3)s.u=0;
  else if(s.p>=TIED)s.u=gentle?1:Math.min(1,s.u+dt/1.4);
  // Hold his attention on the knot until the child speaks.
  if(step>=2&&s.p>=TIED)s.listen=gentle?1:Math.min(1,(s.listen||0)+dt/.65);
  return s;
}

export function makeLace(){
  const root=new T.Group();root.name='Lamp lace';
  const log=workshop();
  // Bark, flared roots and growth rings share the stump's single draw.
  log.turn(0,0,0,[[.154,-.13],[.149,.07],[.129,.29],[.121,.98],[.113,1],[0,1]],0x603422,14);
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,x=Math.sin(a),z=Math.cos(a);
    log.rod([x*.14,-.04,z*.14],[x*.117,.93+.057*Math.sin(9*a),z*.117],
      i%3?.019:.028,i%3?0x4e2719:0x79482c,.009,5);
  }
  for(let i=0;i<5;i++)log.turn(0,1+.002*i,0,[[.108-.02*i,0],[0,.002]],i%2?0x97603a:0xba8353,14);
  const seat=log.finish('Lamp log seat');
  const cord=new T.MeshLambertMaterial({color:0xb58753,emissive:0x372312});
  const string=new T.CylinderGeometry(.0037,.0037,1,5),loop=new T.TorusGeometry(.021,.0036,5,12);
  const strands=[0,1].map(()=>new T.Mesh(string,cord)),bows=[-1,1].map(side=>{
    const bow=new T.Mesh(loop,cord);bow.userData.side=side;return bow;
  });
  const tie=new T.Group();tie.add(...strands,...bows);
  root.add(seat,tie);
  return {root,seat,tie,strands,bows,rest:new T.Vector3(),lantern:0};
}

function stretch(mesh,a,b){
  span.copy(b).sub(a);
  const length=span.length();
  mesh.position.copy(a).addScaledVector(span,.5);
  mesh.scale.set(1,length,1);
  mesh.quaternion.setFromUnitVectors(UP,span.multiplyScalar(1/(length||1)));
}

// `ground` is the walking height under a world point.
export function performLace(kit,s,person,P,look,keeperActor,dt,tile,ground,gentle){
  const p=s.p,up=1-ease(s.u,.3,1),walk=s.step===0?0:gentle?1:ease(p,.3,.85);
  const sit=ease(p,.3,1.3)*up,kneel=ease(p,.6,1.5)*up;
  const floor=ground(s.seat.x,s.seat.y);
  const east=Math.PI/2,west=-Math.PI/2;
  const play=(actor,x,z,yaw,pose)=>person(actor,actor===P?look:actor.look,x*tile,z*tile,yaw,dt,
    {always:true,snap:8,unarmedScene:true,weapon:'fist',...pose});

  const childX=mix(s.child.x,s.seat.x,sit);
  const hero=play(P,childX,s.child.y,west,{still:true,snap:40,seated:sit,hands:s.u>=1,
    look:at.set(s.elias.x+.1,floor+mix(.95,.5,kneel),s.elias.y)});
  const ch=hero.ch,B=ch.bones,scale=ch.root.scale.y;
  if(sit){
    // Put the hips on the log whatever height the child has grown to.
    B['DEF-thighL'].getWorldPosition(hip);
    // High enough on the log to look down on him.
    ch.root.position.y+=sit*(floor+SEAT+.05-hip.y);
    // The near boot comes up into his palms. Leave the other hanging
    // behind it so the ankles never occupy the same space.
    for(const side of 'RL'){
      const raised=side==='L',foot=B['DEF-foot'+side];
      foot.getWorldPosition(boot);
      boot.lerp(at.set(s.seat.x-(raised?.29:.165),floor+(raised?.19:.073),s.child.y+(raised?.057:-.072)),sit);
      foot.getWorldQuaternion(spin);
      plant(ch,side,boot,sit,pole.set(-1,.6,raised?.05:-.05));
      foot.parent.getWorldQuaternion(foot.quaternion).invert().multiply(spin);
      foot.updateWorldMatrix(false,false);
    }
  }
  B['DEF-footL'].getWorldPosition(boot);
  if(B['DEF-toeL'])B['DEF-toeL'].getWorldPosition(toe);
  else toe.copy(boot).x-=.08;
  knot.copy(boot).lerp(toe,.45);knot.y+=.05*scale;

  const x=mix(s.post.x,s.elias.x,walk),z=mix(s.post.y,s.elias.y,walk)+(s.step>0?0:.02);
  const listen=ease(s.listen||0,0,1);
  at.copy(knot).lerp(pole.set(childX,floor+mix(.74,.62,sit),s.child.y),listen);
  const elias=play(keeperActor,x,z,mix(.58,east,walk),{height:keeperActor.height,
    still:walk===0||walk===1,snap:40,kneel,
    look:s.step===0?at.set(s.post.x+.16,floor+.77,s.post.y+.25):at});
  const keeper=elias.ch,K=keeper.bones;
  if(kneel){
    K['DEF-shinR'].getWorldPosition(at);
    keeper.root.position.y+=kneel*(ground(at.x,at.z)+.056-at.y);
    keeper.root.position.x+=kneel*(knot.x-.13-at.x);
    for(const bone of ['DEF-spine001','DEF-spine002'])
      K[bone]?.quaternion.multiply(spin.setFromAxisAngle(X,(.6-.245*listen)*kneel));
    // Head down to the work: from the log you see the crown of it.
    K["DEF-neck"]?.quaternion.multiply(spin.setFromAxisAngle(X,-.32*listen*kneel));
    K["DEF-head"]?.quaternion.multiply(spin.setFromAxisAngle(X,(.45-.69*listen)*kneel));
  }

  // The post is much too tall to touch. He cleans the lantern he carries.
  const wipe=1-ease(p,.03,.58);
  if(wipe){
    const phase=gentle?1:ease(s.wipeTime||0,.1,1.8);
    at.set(s.post.x+.215,floor+1.01,s.post.y+.25);
    holdAt(keeper,'L',at,gripL,pole.set(-.1,-.4,-1),wipe,.8);
    at.set(s.post.x+.132+.075*phase,floor+.74+.052*Math.sin(phase*Math.PI*2),s.post.y+.34);
    holdAt(keeper,'R',at,gripR,pole.set(-.5,-.3,.6),wipe,.29);
  }

  // Down with the lantern before the lace; up with it after.
  kit.rest.set(s.elias.x-.04,0,s.elias.y-.28);
  kit.rest.y=ground(kit.rest.x,kit.rest.z);
  const down=ease(p,.9,1.3),lift=s.u?ease(s.u,.45,.75):0;
  kit.lantern=down*(1-lift);
  const toLamp=s.u?ease(s.u,.05,.45)*(1-ease(s.u,.75,1)):ease(p,.6,1.1)*(1-ease(p,1.35,1.7));
  // The crossbar is .476 above the base of the pilgrim lantern.
  if(toLamp)holdAt(keeper,'L',at.copy(kit.rest).setY(kit.rest.y+.476),gripL,pole.set(-.4,-.3,-1),toLamp,.82);

  const take=ease(p,1.4,1.9)*(1-ease(s.u,0,.35));
  const pull=ease(p,2,2.5)-ease(p,2.6,3)+ease(p,3.1,3.7)*.8;
  // One end passes over the other, then a second pull and a thumb on the bow.
  const tuck=ease(p,2.54,2.97)-ease(p,3.02,3.42),press=ease(p,3.72,4.18);
  const spread=.035+.085*pull-.051*tuck;
  endL.set(knot.x-.02+.024*tuck,knot.y+.015+.045*pull+.047*tuck,knot.z-spread+.04*press);
  endR.set(knot.x-.02-.03*tuck,knot.y+.015+.045*pull-.034*press,knot.z+spread-.077*press);
  if(take){
    holdAt(keeper,'R',endR,gripR,pole.set(-.2,-.2,1),take,.75);
    // The left hand is still busy with the lantern until it is down.
    if(p>1.35)holdAt(keeper,'L',endL,gripL,pole.set(-.2,-.2,-1),take*ease(p,1.35,1.8),.75);
  }

  const bow=ease(p,2.8,TIED);
  for(const [i,strand] of kit.strands.entries()){
    const side=i?1:-1;
    // Trailing in the dust, then taut to his fingers, then two short ends.
    at.set(knot.x-.09,ground(knot.x,knot.z)+.012,knot.z+side*.11);
    at.lerp(i?endR:endL,take);
    at.lerp(pole.set(knot.x-.035,knot.y-.025,knot.z+side*.04),bow*(1-take*(1-ease(p,3.8,4.2))));
    stretch(strand,knot,at);
  }
  for(const loop of kit.bows){
    loop.visible=bow>0;
    loop.position.set(knot.x,knot.y+.012,knot.z+loop.userData.side*.027*bow);
    loop.rotation.set(-Math.PI/2+loop.userData.side*.5,0,0);
    loop.scale.set(.62,1.23,1).multiplyScalar(Math.max(.01,bow));
  }
  kit.tie.visible=s.step>0;
  return {hero,keeper};
}
