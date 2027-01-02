// The first lamp: Elias wipes the glass, sets his lantern down and ties the
// child's boot. Dialogue pages only pick the pose to move towards, so an early
// Continue blends on from wherever the two of them are.
import * as T from 'three';
import {workshop} from './handcraft.js';
import {plant,gripFrame,holdAt,reach} from './pose.js';

export const LACE_SETTLED=4.2,SEAT=.22;
const TIED=3.4;
const ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,UP=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
const gripL=gripFrame(.8,-.6,0,0,-.5,1),gripR=gripFrame(.8,-.6,0,0,-.5,-1);
const boot=new T.Vector3(),toe=new T.Vector3(),knot=new T.Vector3(),at=new T.Vector3(),hip=new T.Vector3();
const endL=new T.Vector3(),endR=new T.Vector3(),pole=new T.Vector3(),span=new T.Vector3(),spin=new T.Quaternion();
const touch=new T.Vector3(),hand=new T.Vector3();

// `cue` says who has the line on screen; it never drives the tie or the rise.
export function advanceLace(s,step,dt,gentle,cue={}){
  s.step=step;s.speaker=cue.speaker;s.talk=!!cue.talk&&!gentle;s.time=gentle?0:(s.time||0)+dt;
  const towards=(key,on,seconds)=>s[key]=gentle?+on:(s[key]||0)+Math.max(-dt/seconds,Math.min(dt/seconds,+on-(s[key]||0)));
  if(s.p==null){s.p=step>=2?LACE_SETTLED:0;s.u=step>=3?1:0}
  // Even on a fast Continue, lower the lantern gently before hurrying the tie.
  if(step>=1)s.p=gentle?LACE_SETTLED:Math.min(LACE_SETTLED,s.p+dt*(step<3?1:s.p<1.8?1.6:3));
  if(step<3)s.u=0;
  else if(s.p>=TIED)s.u=gentle?1:Math.min(1,s.u+dt/1.4);
  // Hold his attention on the knot until the child speaks.
  if(step>=2&&s.p>=TIED)s.listen=gentle?1:Math.min(1,(s.listen||0)+dt/.65);
  towards('ask',cue.speaker==='You',.45);
  towards('tell',cue.speaker==='Elias'&&!cue.reply&&s.u>.8,.6);
  towards('comfort',!!cue.reply&&s.u>.8,.8);
  // Up, and every gesture put away: ordinary posing can take over unseen.
  s.done=step>=3&&s.u===1&&!cue.speaker&&!s.ask&&!s.tell&&!s.comfort;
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

function bootKnot(B,scale){
  B['DEF-footL'].getWorldPosition(boot);
  if(B['DEF-toeL'])B['DEF-toeL'].getWorldPosition(toe);
  else toe.copy(boot).x-=.08;
  knot.copy(boot).lerp(toe,.45);knot.y+=.05*scale;
}

// The bow stays on the boot, whichever way the child walks off with it.
export function tieBoot(kit,ch){
  bootKnot(ch.bones,ch.root.scale.y);
  const yaw=Math.atan2(toe.x-boot.x,toe.z-boot.z),x=Math.sin(yaw),z=Math.cos(yaw);
  for(const [i,strand] of kit.strands.entries()){
    const side=i?.04:-.04;
    at.set(knot.x+x*.035-z*side,knot.y-.025,knot.z+z*.035+x*side);
    stretch(strand,knot,at);
  }
  for(const loop of kit.bows){
    const side=loop.userData.side;
    loop.visible=true;
    loop.position.set(knot.x-z*side*.027,knot.y+.012,knot.z+x*side*.027);
    loop.rotation.set(-Math.PI/2+side*.5,yaw+Math.PI/2,0,'YXZ');
    loop.scale.set(.62,1.23,1);
  }
  kit.tie.visible=true;
}

// `ground` is the walking height under a world point. `free` is the child's rig
// once the player has walked off: Elias finishes rising where he knelt.
export function performLace(kit,s,person,P,look,keeperActor,dt,tile,ground,gentle,free){
  const p=s.p,up=1-ease(s.u,.3,1),walk=s.step===0?0:gentle?1:ease(p,.3,.85);
  const sit=ease(p,.3,1.3)*up,kneel=ease(p,.6,1.5)*up;
  const floor=ground(s.seat.x,s.seat.y);
  const east=Math.PI/2,west=-Math.PI/2;
  const play=(actor,x,z,yaw,pose)=>person(actor,actor===P?look:actor.look,x*tile,z*tile,yaw,dt,
    {always:true,snap:8,unarmedScene:true,weapon:'fist',
      talk:s.talk&&s.speaker===(actor===P?'You':'Elias'),listening:!!s.speaker&&s.speaker!==(actor===P?'You':'Elias'),
      voiceRole:actor===P?undefined:'Elias',...pose});

  const childX=mix(s.child.x,s.seat.x,sit);
  const listen=ease(s.listen||0,0,1);
  // Meet where his eyes were a frame ago, not at a fixed height.
  at.set(s.elias.x+.1,floor+mix(.95,.5,kneel),s.elias.y);
  if(s.eye)at.lerp(s.eye,listen);
  const hero=free||play(P,childX,s.child.y,west,{still:true,snap:40,seated:sit,hands:s.u>=1,look:at});
  const ch=hero.ch,B=ch.bones,scale=ch.root.scale.y;
  if(sit&&!free){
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
  // The shared gaze stops short of a grown man's eyes; lift the chin the rest of the way.
  if(!free)B['DEF-head'].quaternion.multiply(spin.setFromAxisAngle(X,-.39*listen*(1-kneel)));
  if(free&&s.knot)knot.copy(s.knot);
  else{bootKnot(B,scale);s.knot=(s.knot||new T.Vector3()).copy(knot)}

  const x=mix(s.post.x,s.elias.x,walk),z=mix(s.post.y,s.elias.y,walk)+(s.step>0?0:.02);
  const face=B['DEF-head'].getWorldPosition(touch);
  at.copy(knot).lerp(face,listen);
  // Continue from his walking grip. Turn to the glass and lift the
  // handle first, then let the wiping hand meet it. A reload is posed.
  const arriving=!s.step&&s.walkedIn&&!gentle;
  const raise=arriving?ease(s.time,0,.54):1;
  const elias=play(keeperActor,x,z,mix(.58,east,walk),{height:keeperActor.height,
    still:walk===0||walk===1,snap:arriving?7:40,kneel,
    look:s.step===0?at.set(s.post.x+.16,floor+.77,s.post.y+.25):at});
  const keeper=elias.ch,K=keeper.bones;
  if(kneel){
    K['DEF-shinR'].getWorldPosition(at);
    keeper.root.position.y+=kneel*(ground(at.x,at.z)+.056-at.y);
    keeper.root.position.x+=kneel*(knot.x-.13-at.x);
    for(const bone of ['DEF-spine001','DEF-spine002'])
      K[bone]?.quaternion.multiply(spin.setFromAxisAngle(X,(.665-.425*listen)*kneel));
    // Head down to the work: from the log you see the crown of it.
    K["DEF-neck"]?.quaternion.multiply(spin.setFromAxisAngle(X,-.32*listen*kneel));
    K["DEF-head"]?.quaternion.multiply(spin.setFromAxisAngle(X,(.45-.69*listen)*kneel));
  }

  // The post is much too tall to touch. He cleans the lantern he carries.
  const wipe=1-ease(p,.03,.58);
  if(wipe){
    const phase=gentle?1:ease(s.wipeTime||0,arriving?.75:.1,arriving?2.35:1.8);
    at.set(s.post.x+.215,floor+1.01,s.post.y+.25);
    holdAt(keeper,'L',at,gripL,pole.set(-.1,-.4,-1),wipe*raise,.8);
    at.set(s.post.x+.132+.075*phase,floor+.74+.052*Math.sin(phase*Math.PI*2),s.post.y+.34);
    holdAt(keeper,'R',at,gripR,pole.set(-.5,-.3,.6),wipe*(arriving?ease(s.time,.21,.74):1),.29);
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
  // Once the bow is pressed he lets go of the ends and settles.
  const done=ease(p,3.9,LACE_SETTLED),tying=take*(1-done);
  const pull=ease(p,2,2.5)-ease(p,2.6,3)+ease(p,3.1,3.7)*.8;
  // One end passes over the other, then a second pull and a thumb on the bow.
  const tuck=ease(p,2.54,2.97)-ease(p,3.02,3.42),press=ease(p,3.72,4.18);
  const spread=.035+.085*pull-.051*tuck;
  endL.set(knot.x-.02+.024*tuck,knot.y+.015+.045*pull+.047*tuck,knot.z-spread+.04*press);
  endR.set(knot.x-.02-.03*tuck,knot.y+.015+.045*pull-.034*press,knot.z+spread-.077*press);
  if(tying){
    holdAt(keeper,'R',endR,gripR,pole.set(-.2,-.2,1),tying,.75);
    // The left hand is still busy with the lantern until it is down.
    if(p>1.35)holdAt(keeper,'L',endL,gripL,pole.set(-.2,-.2,-1),tying*ease(p,1.35,1.8),.75);
  }
  const rest=take*done;
  if(rest){
    // A pat on the boot as he looks up, and the other arm easy on his knee.
    hand.copy(knot);hand.y+=.012+.035*Math.sin(Math.PI*listen);hand.z+=.025;
    holdAt(keeper,'R',hand,gripR,pole.set(-.2,-.2,1),rest,.3);
    K['DEF-shinL'].getWorldPosition(hand);hand.y+=.05;
    holdAt(keeper,'L',hand,gripL,pole.set(-.4,-.3,-1),rest,.3);
  }
  // Child's hands rest on the log; the one nearer us moves with a question.
  const wave=Math.sin(s.time*2.3),ask=ease(s.ask||0,0,1);
  if(sit&&!free)for(const [side,z] of [['L',.105],['R',-.105]]){
    hand.set(s.seat.x-.02,floor+SEAT+.045,s.child.y+z);
    const lifted=side==='L'?ask:0;
    if(lifted)hand.lerp(pole.set(childX-.17,floor+SEAT+.25+.018*wave,s.child.y+.13),lifted);
    reach(ch,side,hand,sit,pole.set(.35,-1,z*5));
  }
  // Standing, the same gesture fades in as the log lets go of them.
  const afoot=free?0:ask*(1-sit);
  if(afoot){
    B['DEF-upper_armL'].getWorldPosition(hand);
    hand.x-=.14;hand.y-=.07-.018*wave;hand.z+=.04;
    reach(ch,'L',hand,afoot,pole.set(.2,-1,.6));
  }
  // His free hand only: toward the lamp, then over his heart. The lantern stays put.
  const tell=ease(s.tell||0,0,1),comfort=ease(s.comfort||0,0,1);
  if(tell){
    K['DEF-upper_armR'].getWorldPosition(hand);
    hand.x+=.09;hand.y-=.1-.02*wave;hand.z+=.13;
    reach(keeper,'R',hand,tell,pole.set(-.3,-1,.6));
  }
  if(comfort){
    K['DEF-spine003'].getWorldPosition(hand);hand.x+=.11;hand.y+=.02;hand.z+=.02;
    holdAt(keeper,'R',hand,gripR,pole.set(-.3,-1,.8),comfort,.15);
  }
  s.eye=K['DEF-head'].getWorldPosition(s.eye||new T.Vector3());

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
