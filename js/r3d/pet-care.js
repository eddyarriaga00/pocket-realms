// The hero's half of a scratch, a given paw or a high five. It only poses
// render bones while a Care action runs: nothing is saved or locked.
import * as T from 'three';
import {careRange} from '../eclipse/trail-life.js';
import {plant,reach,holdAt,gripFrame} from './pose.js';

const ease=T.MathUtils.smoothstep;
export const careActions=new Set(['pet','trick']);

export function createPetCare(){
  return {entry:null,action:null,engage:0,cancelled:false,letting:false,weight:0,
    side:0,hand:null,approach:0,held:false,local:new T.Vector3(),facing:new T.Vector3()};
}
export function startCare(care,entry,action){
  const on=careActions.has(action);
  care.entry=on?entry:null;care.action=on?action:null;
  care.hand=null;care.approach=0;
  care.engage=care.weight=care.side=0;care.cancelled=care.letting=care.held=false;
}
// `blocked` drops the pose at once (a fight, a ride, a scene). `moving`
// lets it go over a few frames and does not take it up again.
export function stepCare(care,dt,state){
  const e=care.entry;
  if(!e)return 0;
  const {blocked,moving,distance,askew=0,gentle}=state;
  if(blocked||!(e.response>0)||e.reaction!==care.action){
    if(blocked&&e.reaction===care.action)e.response=0;
    startCare(care,null);return 0;
  }
  if(moving)care.cancelled=true;
  if(care.cancelled)e.response=Math.min(e.response,.6);
  const inRange=distance>=careRange.near&&distance<=careRange.far&&
    Math.abs(Math.atan2(Math.sin(askew),Math.cos(askew)))<=careRange.turn&&(care.engage>0||e.sitting);
  // Walk up on all fours. Give a slower cottage guest time to reach
  // the aisle before raising a paw. Never wait forever on a blocked path.
  if(!care.cancelled&&!care.held&&!e.sitting&&care.approach<1.4){
    care.approach+=dt;
    e.response=2.4;
  }
  care.letting=care.cancelled||!inRange;
  const rate=care.cancelled?-1/.22:inRange?1/(gentle?.25:.55):-1/.3;
  care.engage=T.MathUtils.clamp(care.engage+rate*Math.min(dt,.08),0,1);
  // Begin rising while the animal is still settled, so both release together.
  care.weight=ease(care.engage,0,1)*ease(e.response,.04,.6);
  if(care.cancelled&&!care.engage){e.response=0;startCare(care,null)}
  return care.weight;
}

const point=new T.Vector3(),shoulder=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3();
const pivot=new T.Vector3(),arm=new T.Vector3(),probe=new T.Vector3();
const side=new T.Vector3(),ahead=new T.Vector3(),inward=new T.Vector3(),pole=new T.Vector3();
const turn=new T.Quaternion(),world=new T.Quaternion(),parent=new T.Quaternion(),facing=new T.Quaternion();

function pitch(bone,angle){
  bone.parent.updateWorldMatrix(true,false);
  bone.parent.getWorldQuaternion(parent);
  bone.getWorldQuaternion(world).premultiply(turn.setFromAxisAngle(side,angle));
  bone.quaternion.copy(parent.invert().multiply(world)).normalize();
  bone.updateWorldMatrix(false,true);
}

const sole=[new T.Vector3(),new T.Vector3()],heel=[new T.Quaternion(),new T.Quaternion()];
const hipAt=new T.Vector3(),knee=new T.Vector3(),heelAt=new T.Vector3(),bend=new T.Vector3(),roll=new T.Quaternion();
// Down on the back knee, lower for a low paw than for a head. The front boot
// stays where it stood, so nothing steps forward into the animal.
function kneelBack(ch,w,ground,target,hand,sign){
  const free=hand==='R'?'L':'R';
  const B=ch.bones,hips=B['DEF-hips'],legs=[free,hand].map(s=>['thigh','shin','foot'].map(n=>B['DEF-'+n+s]));
  if(!hips||legs.some(leg=>leg.some(b=>!b)))return;
  legs.forEach(([,,foot],i)=>{sole[i].setFromMatrixPosition(foot.matrixWorld);foot.getWorldQuaternion(heel[i])});
  const [thigh,shin]=legs[0];
  knee.setFromMatrixPosition(shin.matrixWorld);
  const l1=hipAt.setFromMatrixPosition(thigh.matrixWorld).distanceTo(knee),l2=knee.distanceTo(sole[0]);
  const floor=p=>ground?ground(p.x,p.z):0;
  const ankle=Math.min(sole[0].y,sole[1].y)-floor(ch.root.position);
  const deep=1-ease((target.y-floor(target))/(hipAt.y-floor(hipAt)),.4,.95);
  const drop=Math.max(0,hipAt.y-ankle-floor(hipAt)-l1*(.94-.36*deep))*w;
  // A far head draws the weight forward over the planted boot.
  const stretch=T.MathUtils.clamp(bend.copy(target).sub(hipAt).dot(ahead)-1.32*l1,0,.6*l1);
  // Settle over the planted leg so the reaching shoulder lines up with
  // the animal and the hero's face clears the muzzle.
  hipAt.setFromMatrixPosition(hips.matrixWorld).addScaledVector(ahead,(l1*(.2*deep-.1)+stretch)*w)
    .addScaledVector(side,sign*l1*.56*w);
  hipAt.y-=drop;
  hips.position.copy(hips.parent.worldToLocal(hipAt));hips.updateWorldMatrix(false,true);
  // Solve twice: age-scaled limbs change length a little as they turn.
  bend.copy(ahead);bend.y+=.6;for(let i=0;i<2;i++)plant(ch,free,sole[0],1,bend);
  // Put the back knee on the soil behind its hip, with the shin laid out after it.
  const [back,calf,boot]=legs[1];
  hipAt.setFromMatrixPosition(back.matrixWorld);
  const r1=hipAt.distanceTo(knee.setFromMatrixPosition(calf.matrixWorld));
  const r2=knee.distanceTo(bend.setFromMatrixPosition(boot.matrixWorld));
  const down=Math.min(r1,Math.max(0,hipAt.y-floor(hipAt)-ankle*.9));
  knee.copy(hipAt).addScaledVector(ahead,-Math.sqrt(r1*r1-down*down));knee.y-=down;
  heelAt.copy(knee).addScaledVector(ahead,-r2*.96);heelAt.y=ankle+floor(heelAt)+.2*r2;
  heelAt.lerp(sole[1],1-w);heelAt.y+=.12*Math.sin(Math.PI*w)*r2;
  bend.copy(knee).addScaledVector(hipAt,-.5).addScaledVector(heelAt,-.5);
  for(let i=0;i<2;i++)plant(ch,hand,heelAt,1,bend);
  legs.forEach(([,,foot],i)=>{
    if(i)heel[i].premultiply(roll.setFromAxisAngle(side,1.15*w));
    foot.quaternion.copy(foot.parent.getWorldQuaternion(roll).invert().multiply(heel[i])).normalize();
    foot.updateWorldMatrix(false,true);
  });
  // The free hand rests on the raised knee.
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  knee.setFromMatrixPosition(shin.matrixWorld);knee.y+=.14*l1;
  bend.copy(side).multiplyScalar(sign).addScaledVector(ahead,-.5);
  reach(ch,free,knee,w,bend);
}

// Kneel, lean only as far as the arm needs, and put the palm on a point
// read from the animal's own paw or head this frame.
export function careReach(ch,rig,care,weight,time,gentle,ground){
  if(!(weight>0))return null;
  const action=care.action,armSide=care.hand||'R',sign=armSide==='R'?1:-1;
  const B=ch.bones,up=B['DEF-upper_arm'+armSide],fore=B['DEF-forearm'+armSide],hand=B['DEF-hand'+armSide];
  const spine=B['DEF-spine001'],head=B['DEF-head'];
  if(!up||!fore||!hand||!spine)return null;
  ch.root.updateWorldMatrix(true,true);
  ch.root.getWorldQuaternion(facing);
  ahead.set(0,0,1).applyQuaternion(facing).setY(0).normalize();
  side.set(1,0,0).applyQuaternion(facing).setY(0).normalize();
  // One ear or cheek for the whole action, picked from the reaching side. A
  // release keeps the hand's own path, not an animal left behind.
  if(care.letting&&care.held){
    ch.root.localToWorld(point.copy(care.local));
    inward.copy(care.facing).applyQuaternion(facing);
  }else{
    shoulder.setFromMatrixPosition(up.matrixWorld).addScaledVector(side,-4*sign);
    care.side||=rig.nearSide(shoulder);
    rig.contact(action,care.side,point,inward);
    ch.root.worldToLocal(care.local.copy(point));
    care.facing.copy(inward).applyQuaternion(turn.copy(facing).invert());
    care.held=true;
  }
  kneelBack(ch,weight,ground,point,armSide,sign);
  spine.updateWorldMatrix(true,true);
  shoulder.setFromMatrixPosition(up.matrixWorld);
  elbow.setFromMatrixPosition(fore.matrixWorld);wrist.setFromMatrixPosition(hand.matrixWorld);
  const reach=(shoulder.distanceTo(elbow)+elbow.distanceTo(wrist))*.9;
  pivot.setFromMatrixPosition(spine.matrixWorld);
  arm.copy(shoulder).sub(pivot);
  const short=a=>probe.copy(arm).applyAxisAngle(side,a).add(pivot).distanceTo(point)-reach;
  // The smallest lean that reaches, or else the one that comes closest.
  let low=0,high=0;
  for(let a=.1,best=short(0);best>0&&a<1.5;a+=.1){
    const d=short(a);
    if(d<best){best=d;low=high;high=a}
  }
  if(high&&short(high)<=0)for(let i=0;i<10;i++){
    const mid=(low+high)/2;
    if(short(mid)>0)low=mid;else high=mid;
  }
  const lean=high*weight;
  if(lean>0){
    pitch(spine,lean);
    if(head)pitch(head,-.6*lean);
  }

  const rub=action==='pet'&&!gentle?Math.sin(time*11):0;
  let frame,curl;
  if(action==='pet'){
    // Fingers comb back over the ear or cheek, palm against the fur.
    point.addScaledVector(ahead,.016*rub);point.y+=.009*rub;
    frame=gripFrame(ahead.x,.25,ahead.z,inward.x,inward.y,inward.z);
    curl=.42+.2*rub;
  }else if(rig.cat){
    // An upright open palm meets the pad.
    frame=gripFrame(ahead.x*.2,1,ahead.z*.2,ahead.x,0,ahead.z);
    curl=.06;
  }else{
    // A cupped palm waits underneath the offered paw.
    frame=gripFrame(ahead.x,0,ahead.z,0,1,0);
    curl=.2;
  }
  pole.copy(side).multiplyScalar(-.8*sign).addScaledVector(ahead,-.35);pole.y=-.6;
  holdAt(ch,armSide,point,frame,pole,weight,curl);
  return point;
}
