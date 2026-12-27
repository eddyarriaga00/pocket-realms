// Elias at the floor seal. Everything here is a pure function of the page
// clock, applied over the frozen idle sample, so a reload, a skipped frame
// or a long read always lands on the same pose.
import * as T from 'three';
import {fist,gripFrame,holdAt} from './pose.js';

export const sealFacing=.55;
// The open sash in the north wall, in room space.
export const sealWindow=[10,1.56,.38];
// Joint height above the boards when a knee carries weight.
export const kneeRest=.085;
const sole=.112;

const up=new T.Vector3(0,1,0),f=new T.Vector3(),l=new T.Vector3(),base=new T.Vector3();
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3();
const hip=new T.Vector3(),knee=new T.Vector3(),ankle=new T.Vector3(),want=new T.Vector3();
const target=new T.Vector3(),pole=new T.Vector3(),spot=new T.Vector3();
const q=new T.Quaternion(),r=new T.Quaternion(),w=new T.Quaternion(),feetTurned=new T.Quaternion();
const level={neck:new T.Quaternion(),head:new T.Quaternion()};
const feet={L:new T.Quaternion(),R:new T.Quaternion()};
const mix=(u,v,k)=>u+(v-u)*k;
const ease=(u,lo,hi)=>T.MathUtils.smoothstep(u,lo,hi);
// Forward, left and height from his spot on the boards.
const at=(out,fwd,left,height)=>out.copy(base).addScaledVector(f,fwd).addScaledVector(l,left).addScaledVector(up,height);
// Blend on toward an authored point.
const toward=(out,fwd,left,height,k)=>out.lerp(at(spot,fwd,left,height),k);
const torso=[['hips',.34],['spine001',.3],['spine002',.2],['spine003',.16]];
const gaze=[['neck',.5],['head',1]];
function turn(bone,delta){
  bone.getWorldQuaternion(w).premultiply(delta);
  bone.parent.getWorldQuaternion(r).invert();
  bone.quaternion.copy(r.multiply(w)).normalize();
  bone.updateWorldMatrix(false,true);
}
const spin=(bone,axis,angle)=>{if(angle)turn(bone,q.setFromAxisAngle(axis,angle))};
function aim(bone,child,point){
  a.setFromMatrixPosition(bone.matrixWorld);
  b.setFromMatrixPosition(child.matrixWorld).sub(a).normalize();
  c.copy(point).sub(a).normalize();
  turn(bone,q.setFromUnitVectors(b,c));
}
// The bend of a leg that isn't resting on its knee.
function bend(from,to,thigh,shin,hint,out){
  d.copy(to).sub(from);
  const span=T.MathUtils.clamp(d.length(),Math.abs(thigh-shin)+.004,thigh+shin-.004);
  d.normalize();
  const along=(thigh*thigh+span*span-shin*shin)/(2*span);
  a.copy(hint).addScaledVector(d,-hint.dot(d)).normalize();
  return out.copy(from).addScaledVector(d,along).addScaledVector(a,Math.sqrt(Math.max(0,thigh*thigh-along*along)));
}

export function sealVigil(ch,x,floor,z,pose,window){
  const {t,sink,impact,breath,gather,bow,shiver,brace,glance,draw,lay,settle}=pose;
  const B=ch.bones,root=ch.root;
  f.set(Math.sin(sealFacing),0,Math.cos(sealFacing));l.set(f.z,0,-f.x);
  base.set(x,floor,z);
  const tremor=shiver*Math.sin(t*27)*.5+shiver*Math.sin(t*43)*.25;
  // The effort to get up lifts his hips. The last weight goes back to his heels.
  const effort=breath*(1-settle);

  root.position.copy(base);root.rotation.set(0,sealFacing,0,'YXZ');root.updateMatrixWorld(true);
  for(const side of 'LR')B['DEF-foot'+side].getWorldQuaternion(feet[side]);
  for(const name in level)B['DEF-'+name].getWorldQuaternion(level[name]);

  const lean=mix(.16,1.32,sink)+.1*impact-.09*effort-.32*glance+.04*bow+.06*tremor;
  const wring=glance*.7-.1*draw*(1-lay);
  const dip=.6*brace-.02*effort+.24*glance;
  for(const [name,share] of torso){
    const bone=B['DEF-'+name];
    spin(bone,up,wring*share+tremor*.035*share);
    spin(bone,l,lean*share);
    // Drop the right shoulder over the arm that is taking his weight.
    spin(bone,f,dip*share);
  }

  // Place the pelvis from the weight-bearing knee, so it cannot float or sink.
  const thigh=B['DEF-thighR'],shin=B['DEF-shinR'],foot=B['DEF-footR'];
  a.setFromMatrixPosition(thigh.matrixWorld);b.setFromMatrixPosition(shin.matrixWorld);
  const upper=a.distanceTo(b),lower=b.distanceTo(c.setFromMatrixPosition(foot.matrixWorld));
  const back=1.08-.09*effort+.1*impact+.04*settle+.1*glance;
  at(want,-.03,-.13,kneeRest);
  want.addScaledVector(f,-Math.sin(back)*upper*.99).addScaledVector(l,.04).addScaledVector(up,Math.cos(back)*upper*.99);
  want.sub(at(c,-.03,-.13,kneeRest)).setLength(upper).add(c);
  at(hip,-.02+.008*tremor,-.09-.035*(1-sink)+.012*tremor,.855-.025*impact);
  hip.lerp(want,sink);
  root.position.add(hip).sub(a.setFromMatrixPosition(thigh.matrixWorld));
  root.updateMatrixWorld(true);

  for(const side of 'RL'){
    const s=side==='L'?1:-1,leg=B['DEF-thigh'+side],calf=B['DEF-shin'+side],end=B['DEF-foot'+side];
    // Right knee takes the fall. The left foot stays under him until the end.
    const down=side==='R'?sink:settle;
    const step=side==='R'?ease(t,.42,1.3):settle;
    const k=pose.still&&side==='R'?1:down;
    // Age-scaled limbs change length a little as they turn, so solve twice.
    for(let pass=0;pass<2;pass++){
      hip.setFromMatrixPosition(leg.matrixWorld);
      const thighLength=hip.distanceTo(a.setFromMatrixPosition(calf.matrixWorld));
      const shinLength=a.distanceTo(b.setFromMatrixPosition(end.matrixWorld));
      at(ankle,side==='L'?.27:-.04,s*.17,sole);
      bend(hip,ankle,thighLength,shinLength,pole.copy(f).addScaledVector(up,.35).addScaledVector(l,s*.12),knee);
      if(side==='R')at(want,-.03,-.13,kneeRest);
      else{
        const drop=hip.y-floor-kneeRest;
        const out=Math.sqrt(Math.max(0,thighLength*thighLength-drop*drop));
        want.copy(hip).addScaledVector(f,out*.98).addScaledVector(l,out*.2).setY(floor+kneeRest);
      }
      knee.lerp(want,k);
      // The second knee lifts before it folds, to bring the boot through.
      if(side==='L')knee.y+=Math.sin(Math.PI*settle)*.18;
      knee.y=Math.max(knee.y,floor+kneeRest);
      aim(leg,calf,knee);
      knee.setFromMatrixPosition(calf.matrixWorld);
      aim(calf,end,ankle);
    }
    // Shin and instep lie along the boards behind a resting knee.
    // Swing the shin from planted to lying back, never steeper than the
    // boards allow, so a folding leg can't drive its boot through them.
    const folded=pose.still&&side==='R'?1:step;
    const shinLength=knee.distanceTo(b.setFromMatrixPosition(end.matrixWorld));
    // Fold front to back only; a shortest arc would swing the boot sideways.
    c.copy(ankle).sub(knee).normalize();
    // A folded boot points down behind him, so its ankle rides higher.
    const clear=mix(sole-.008,.175,ease(folded,0,.5));
    const flat=(floor+.175-knee.y)/shinLength;
    const swing=mix(Math.atan2(c.dot(f),-c.y),-Math.acos(T.MathUtils.clamp(-flat,-1,1)),folded);
    const steepest=Math.max(-1,(floor+clear-knee.y)/shinLength);
    const drop=Math.max(steepest,-Math.cos(swing));
    const level=Math.sqrt(1-drop*drop);
    const along=T.MathUtils.clamp(Math.sin(swing),-level,level);
    // Whatever can't fit under the knee turns out to the side.
    const out=Math.max(Math.abs(c.dot(l))*(1-folded),Math.sqrt(level*level-along*along))*s;
    c.set(0,drop,0).addScaledVector(f,along).addScaledVector(l,out).normalize();
    ankle.copy(knee).addScaledVector(c,shinLength);
    ankle.y+=Math.sin(Math.PI*step)*.05;
    q.setFromAxisAngle(l,1.45*(pose.still&&side==='R'?1:step));
    feetTurned.copy(q).multiply(feet[side]);
    aim(calf,end,ankle);
    end.parent.getWorldQuaternion(r).invert();
    end.quaternion.copy(r.multiply(feetTurned)).normalize();
    end.updateWorldMatrix(false,true);
  }

  // Right palm: off the thigh, onto the boards, and it never slides again.
  toward(at(target,.14,-.27,.72),.04,-.3,.056,brace);
  target.y+=Math.sin(Math.PI*brace)*.08;
  holdAt(ch,'R',target,gripFrame(f.x-l.x*.25,0,f.z-l.z*.25,0,-1,0),
    pole.copy(l).multiplyScalar(-1).addScaledVector(f,-.45).addScaledVector(up,.15),1,.08);
  // The bound hand fights the pull, gathers the thread to his heart,
  // draws it out once and lays it on the seal.
  const haul=ease(t,.72,1.5);
  toward(at(target,.4,.15,.82),.31,.12,.3,haul);
  toward(target,.16,.06,.45,gather);
  toward(target,.25,.11,.53,draw);
  toward(target,.07,.09,.05,lay);
  target.addScaledVector(l,.014*tremor).addScaledVector(up,.02*tremor+Math.sin(Math.PI*lay)*.05);
  const flat=lay,held=gather*(1-lay);
  a.copy(f).addScaledVector(up,.85*held).addScaledVector(l,-.6*held*(1-draw)).normalize();
  b.copy(up).multiplyScalar(mix(-1,.1,held*(1-draw))).addScaledVector(f,-held*(1-draw)).normalize();
  holdAt(ch,'L',target,gripFrame(a.x,a.y,a.z,b.x,b.y,b.z),
    pole.copy(l).addScaledVector(f,-.35).addScaledVector(up,-.25),1,mix(.8,.1,flat));
  fist(ch,'L',mix(.3+.5*gather,.12,flat),mix(.5,.1,flat));

  // Look: the pull, the window, his thread, and down. Turn and tip
  // separately so the head stays level over a bent back.
  // Aim from his eyes at the opening itself, however high it is.
  d.copy(window).sub(a.setFromMatrixPosition(B['DEF-head'].matrixWorld));
  const bearing=Math.atan2(d.x,d.z)-sealFacing;
  const turnTo=mix(mix(0,Math.atan2(Math.sin(bearing),Math.cos(bearing)),glance),.12,bow);
  const rise=Math.atan2(d.y,Math.hypot(d.x,d.z));
  const tip=mix(mix(mix(mix(.05,.5,sink)-.22*effort,.55,draw),-rise,glance),.82,bow);
  for(const [name,share] of gaze){
    const bone=B['DEF-'+name];
    q.setFromAxisAngle(up,turnTo);
    w.setFromAxisAngle(l,tip);
    q.multiply(w).multiply(level[name]);
    bone.getWorldQuaternion(w).slerp(q,share);
    bone.parent.getWorldQuaternion(r).invert();
    bone.quaternion.copy(r.multiply(w)).normalize();
    bone.updateWorldMatrix(false,true);
  }
}
