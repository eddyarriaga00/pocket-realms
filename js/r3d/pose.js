import {palmLocal} from './grip.js';
import {forms} from '../eclipse/boxing.js';
import {cutContact} from '../eclipse/contact.js';
// Hands that hold what they carry. Finger curls, a two-bone arm solver and
// the sword combo built on them. Everything here runs after the mixer, on
// top of whichever clip is playing, and aims in the actor's own frame.
import * as T from 'three';

const FINGERS=['f_index','f_middle','f_ring','f_pinky'];
const CURL=[1.2,1.5,1.05];
// How far a blade in the fist leans toward the knuckles.
const LEAN=.5;
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const _s=new T.Vector3(),_e=new T.Vector3(),_h=new T.Vector3(),_t=new T.Vector3();
const _a=new T.Vector3(),_b=new T.Vector3(),_c=new T.Vector3(),_p=new T.Vector3();
const _q=new T.Quaternion(),_r=new T.Quaternion(),_w=new T.Quaternion(),_m=new T.Matrix4();

// Clips never key the fingers, so a curl only needs setting when it changes.
// Fingers close about their local X on both hands; thumbs mirror.
export function fist(ch,side,k=1,thumb=k){
  const key=k*8+thumb;
  const done=ch.fistNow||={};
  if(done[side]===key)return;
  done[side]=key;
  const rest=ch.fingerRest||={},B=ch.bones;
  FINGERS.forEach((f,i)=>{
    for(let j=1;j<=3;j++){
      const name='DEF-'+f+'0'+j+side,b=B[name];
      if(!b)continue;
      const r=rest[name]||=b.quaternion.clone();
      b.quaternion.copy(r).multiply(_q.setFromAxisAngle(X,k*CURL[j-1]*(1+.05*i)));
    }
  });
  const sign=side==='R'?-1:1;
  for(let j=1;j<=3;j++){
    const name='DEF-thumb0'+j+side,b=B[name];
    if(!b)continue;
    const r=rest[name]||=b.quaternion.clone();
    b.quaternion.copy(r);
    if(j===1)b.quaternion.multiply(_q.setFromAxisAngle(Z,sign*.55*thumb)).multiply(_q.setFromAxisAngle(X,.3*thumb));
    else b.quaternion.multiply(_q.setFromAxisAngle(X,(j===2?.55:.8)*thumb));
  }
}

// Turn a bone in world space so the line from its head through `from`
// passes through `to`, keeping whatever roll the clip gave it.
function swingTo(bone,head,from,to,w){
  _a.copy(from).sub(head).normalize();
  _b.copy(to).sub(head).normalize();
  _q.setFromUnitVectors(_a,_b);
  bone.getWorldQuaternion(_w).premultiply(_q);
  // Age-specific limb scales introduce shear into the world matrices.
  // Return to a unit rotation before interpolating back into local space.
  bone.parent.getWorldQuaternion(_r).invert().multiply(_w).normalize();
  if(w>=1)bone.quaternion.copy(_r);else bone.quaternion.slerp(_r,w);
  bone.updateWorldMatrix(false,false);
}

// Put a wrist on a world point. `pole` is the way the elbow should point.
// Returns how far short the reach fell, in world units.
export function reach(ch,side,target,w=1,pole=null){
  const B=ch.bones;
  return solve(B['DEF-upper_arm'+side],B['DEF-forearm'+side],B['DEF-hand'+side],target,w,pole);
}
// Pin a contact on the palm instead of burying the wrist in the object.
// Define the grip once in shot space. Fingers run along +Y and curl toward +Z.
export function gripFrame(x,y,z,nx,ny,nz){
  _b.set(x,y,z).normalize();
  _a.crossVectors(_b,_c.set(nx,ny,nz)).normalize();
  _c.crossVectors(_a,_b);
  return new T.Quaternion().setFromRotationMatrix(_m.makeBasis(_a,_b,_c));
}
// The wrist and elbow lie along their parent's +Y. Solve in the
// shoulder's frame, where the child's narrower torso no longer skews
// the reach. The upper arm is longer along Y than across X and Z.
function aimJoint(bone,dir,w){
  _a.copy(Y).applyQuaternion(bone.quaternion);
  _q.setFromUnitVectors(_a,dir).multiply(bone.quaternion);
  bone.quaternion.slerp(_q,w);
  bone.updateWorldMatrix(false,false);
}
const palmOffset=new T.Vector3(),palmScale=new T.Vector3();
export function holdAt(ch,side,contact,frame,pole,weight,curl){
  if(weight<=0)return;
  const B=ch.bones,up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],hand=B['DEF-hand'+side];
  if(!hand||!up||!fo)return;
  hand.getWorldScale(palmScale);
  palmLocal(palmOffset).multiply(palmScale).applyQuaternion(frame);
  palmOffset.subVectors(contact,palmOffset);
  // Aiming from a half-raised elbow can reverse a wrist mid-reach.
  // Solve the contact first, then blend the three joints together.
  if(weight<1)saveLimb(up,fo,hand);
  if(!alignLimb(up,fo,hand,palmOffset,pole,.008))return;
  turnHand(ch,side,frame,1,true);
  if(weight<1)blendLimb(up,fo,hand,weight);
  fist(ch,side,.24+(curl-.24)*weight,.5+(curl-.5)*weight);
}
// Staged arms turn at a bounded rate, so a page change or a stalled frame
// is followed through instead of landing at once.
const followed=new WeakMap(),armSides=['L','R'],armJoints=['upper_arm','forearm','hand'];
export function followArms(ch,dt,still){
  const now=performance.now(),max=7*Math.min(dt,1/30);
  for(const side of armSides){
    for(const name of armJoints){
      const bone=ch.bones['DEF-'+name+side];
      if(!bone)continue;
      let last=followed.get(bone);
      if(!last)followed.set(bone,last={q:new T.Quaternion(),at:-Infinity});
      if(!still&&now-last.at<1000)bone.quaternion.copy(last.q.rotateTowards(bone.quaternion,max));
      else last.q.copy(bone.quaternion);
      last.at=now;
    }
    ch.bones['DEF-upper_arm'+side]?.updateWorldMatrix(false,true);
  }
}
const upperRest=new T.Quaternion(),lowerRest=new T.Quaternion(),tipRest=new T.Quaternion();
function saveLimb(up,fo,tip){
  upperRest.copy(up.quaternion);lowerRest.copy(fo.quaternion);tipRest.copy(tip.quaternion);
}
function blendLimb(up,fo,tip,w){
  up.quaternion.slerp(upperRest,1-w);
  fo.quaternion.slerp(lowerRest,1-w);
  tip.quaternion.slerp(tipRest,1-w);
  up.updateWorldMatrix(false,false);
  fo.updateWorldMatrix(false,false);
  tip.updateWorldMatrix(false,false);
}
function alignLimb(up,fo,hand,target,pole,margin){
  _m.copy(up.parent.matrixWorld).invert();
  _t.copy(target).applyMatrix4(_m).sub(up.position);
  const arm=fo.position.y*up.scale.y,fore=hand.position.y*fo.scale.y;
  const axial=fore*up.scale.y,radial=fore*up.scale.x;
  if(arm<=0||fore<=0||_t.lengthSq()<1e-10)return;
  const d=T.MathUtils.clamp(_t.length(),Math.abs(arm-axial)+margin,arm+axial-margin);
  // d² = (arm + axial*cos)² + radial²*sin². This form of the
  // quadratic also works when axial and radial are identical.
  const k=arm*axial,c=arm*arm+radial*radial-d*d;
  const bend=-c/(k+Math.sqrt(Math.max(0,k*k-(axial*axial-radial*radial)*c)));
  const along=T.MathUtils.clamp((arm+axial*bend)/d,-1,1);
  _t.normalize();
  _p.copy(pole).transformDirection(_m);
  _p.addScaledVector(_t,-_p.dot(_t));
  if(_p.lengthSq()<1e-8){
    _p.copy(Math.abs(_t.y)<.9?Y:Z);
    _p.addScaledVector(_t,-_p.dot(_t));
  }
  _p.normalize();
  _b.copy(_t).multiplyScalar(along).addScaledVector(_p,Math.sqrt(1-along*along)).normalize();
  aimJoint(up,_b,1);
  _m.copy(up.matrixWorld).invert();
  _b.copy(target).applyMatrix4(_m).sub(fo.position).normalize();
  aimJoint(fo,_b,1);
  return true;
}

// Follow the rise under each foot without rolling the boot when the knee
// bends. Preserve the clip's ankle pitch, including toe-off during a step.
const shoe=new T.Quaternion();
function restoreShoe(thigh,shin,foot){
  _q.multiplyQuaternions(thigh.quaternion,shin.quaternion);
  foot.quaternion.copy(_q.invert().multiply(shoe)).normalize();
}
export function stepOnto(ch,side,target,pole,rise){
  plantFlat(ch,side,target,pole,T.MathUtils.smoothstep(rise,0,.027*ch.root.scale.y));
}
// Move an ankle without rolling its boot, blended over the current pose.
export function plantFlat(ch,side,target,pole,w){
  const B=ch.bones,thigh=B['DEF-thigh'+side],shin=B['DEF-shin'+side],foot=B['DEF-foot'+side];
  if(w<=0)return;
  if(w<1)saveLimb(thigh,shin,foot);
  shoe.copy(thigh.quaternion).multiply(shin.quaternion).multiply(foot.quaternion);
  thigh.parent.updateWorldMatrix(true,false);
  if(!alignLimb(thigh,shin,foot,target,pole,.001))return;
  restoreShoe(thigh,shin,foot);
  if(w<1)blendLimb(thigh,shin,foot,w);
}
// A knee held still must not turn as a scaled parent crosses a matrix
// decomposition branch. Aim in each joint's local space. Keep the boot's
// original orientation relative to the hips through the whole bend.
export function foldLeg(ch,side,facing,kneel,weight){
  const B=ch.bones,thigh=B['DEF-thigh'+side],shin=B['DEF-shin'+side],foot=B['DEF-foot'+side];
  const left=side==='L';
  shoe.copy(thigh.quaternion).multiply(shin.quaternion).multiply(foot.quaternion);
  thigh.parent.updateWorldMatrix(true,false);
  if(kneel)_b.set(left?.12:-.12,-1,.19);
  else _b.set(left?.17:-.17,-.15,1);
  _b.applyQuaternion(facing).transformDirection(_m.copy(thigh.parent.matrixWorld).invert());
  aimJoint(thigh,_b,weight);
  if(kneel)_b.set(0,-.06,-1);
  else _b.set(0,-1,left?.66:.08);
  _b.applyQuaternion(facing).transformDirection(_m.copy(thigh.matrixWorld).invert());
  aimJoint(shin,_b,weight);
  restoreShoe(thigh,shin,foot);
}
// The same for a leg: put an ankle on a world point, knee toward `pole`.
export function plant(ch,side,target,w=1,pole=null){
  const B=ch.bones;
  return solve(B['DEF-thigh'+side],B['DEF-shin'+side],B['DEF-foot'+side],target,w,pole);
}
function solve(up,fo,ha,target,w,pole){
  if(!up||!fo||!ha||w<=0)return 0;
  up.updateWorldMatrix(true,false);fo.updateWorldMatrix(false,false);ha.updateWorldMatrix(false,false);
  _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
  const l1=_s.distanceTo(_e),l2=_e.distanceTo(_h);
  _t.copy(target).sub(_s);
  const far=_t.length(),d=Math.max(Math.abs(l1-l2)+.004,Math.min(l1+l2-.004,far));
  _t.multiplyScalar(1/(far||1));
  const along=(l1*l1+d*d-l2*l2)/(2*d),out=Math.sqrt(Math.max(0,l1*l1-along*along));
  // Elbow direction: the hint with its component along the reach removed.
  if(pole)_p.copy(pole);else _p.copy(_e).sub(_s);
  _p.addScaledVector(_t,-_p.dot(_t));
  if(_p.lengthSq()<1e-6)_p.set(0,-1,0).addScaledVector(_t,_t.y);
  _p.normalize();
  _c.copy(_s).addScaledVector(_t,along).addScaledVector(_p,out);
  swingTo(up,_s,_e,_c,w);
  fo.updateWorldMatrix(false,false);ha.updateWorldMatrix(false,false);
  _e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
  _c.copy(_s).addScaledVector(_t,d);
  swingTo(fo,_e,_h,_c,w);
  ha.updateWorldMatrix(false,false);
  return far-d;
}

// The child's arm scales shear the wrist matrix. Decomposing that matrix
// directly can jump as the arm rotates. Transform the finger and palm axes
// into forearm space, then build a proper orthonormal grip before twisting.
function localGrip(fo,world){
  _m.copy(fo.matrixWorld).invert();
  _b.copy(Y).applyQuaternion(world).transformDirection(_m);
  _c.copy(Z).applyQuaternion(world).transformDirection(_m);
  _a.crossVectors(_b,_c).normalize();
  _c.crossVectors(_a,_b);
  _r.setFromRotationMatrix(_m.makeBasis(_a,_b,_c));
}
// Give a hand a world orientation, and let the forearm take most of the
// roll so the wrist does not wring.
export function turnHand(ch,side,world,w=1,contact=false){
  const B=ch.bones,fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
  if(!fo||!ha||w<=0)return;
  if(contact)localGrip(fo,world);else fo.getWorldQuaternion(_r).invert().multiply(world);
  // Swing-twist about the bone's length.
  const n=Math.hypot(_r.y,_r.w);
  if(n>1e-5){
    _q.set(0,_r.y/n,0,_r.w/n);
    _w.identity().slerp(_q,.62*w);
    fo.quaternion.multiply(_w);
    fo.updateWorldMatrix(false,false);
    if(contact)localGrip(fo,world);else fo.getWorldQuaternion(_r).invert().multiply(world);
  }
  if(w>=1)ha.quaternion.copy(_r);else ha.quaternion.slerp(_r,w);
  ha.updateWorldMatrix(false,false);
}

// Shortest arcs from the clip flip when an arm passes overhead. A cut instead
// takes each joint's roll from the elbow's bend plane: upper arm X is the
// hinge, and the forearm only flexes about it. Nothing depends on the clip.
const HINGE=new T.Vector3(),TWIST=new T.Quaternion(),limbClip=[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()];
const _d=new T.Quaternion(),_v=new T.Vector3(),_off=new T.Vector3(),limbEase=new T.Quaternion();
function aimSword(up,fo,hand,target,pole){
  up.parent.updateWorldMatrix(true,false);
  _m.copy(up.parent.matrixWorld).invert();
  _t.copy(target).applyMatrix4(_m).sub(up.position);
  const arm=fo.position.y*up.scale.y,fore=hand.position.y*fo.scale.y;
  const axial=fore*up.scale.y,radial=fore*up.scale.x;
  const d=T.MathUtils.clamp(_t.length(),Math.abs(arm-axial)+.008,arm+axial-.008);
  const k=arm*axial,c=arm*arm+radial*radial-d*d;
  const bend=-c/(k+Math.sqrt(Math.max(0,k*k-(axial*axial-radial*radial)*c)));
  const along=T.MathUtils.clamp((arm+axial*bend)/d,-1,1);
  _t.normalize();
  _p.copy(pole).transformDirection(_m);
  _p.addScaledVector(_t,-_p.dot(_t));
  // Poles are kept clear of every authored hand; never build a frame from nothing.
  if(_p.lengthSq()<1e-8){
    if(Math.abs(_t.y)<.85)_p.set(0,-1,0).addScaledVector(_t,_t.y);
    else _p.set(1,0,0).addScaledVector(_t,-_t.x);
  }
  _p.normalize();
  HINGE.crossVectors(_p,_t);
  _b.copy(_t).multiplyScalar(along).addScaledVector(_p,Math.sqrt(1-along*along)).normalize();
  _c.crossVectors(HINGE,_b);
  up.quaternion.setFromRotationMatrix(_m.makeBasis(HINGE,_b,_c));
  up.updateWorldMatrix(false,false);
  _m.copy(up.matrixWorld).invert();
  _b.copy(target).applyMatrix4(_m).sub(fo.position);
  fo.quaternion.setFromAxisAngle(X,Math.atan2(_b.z,_b.y));
  fo.updateWorldMatrix(false,false);
}
// Blend from the clip along one side of the sphere for the whole cut, so a
// half-turn never swaps direction between frames.
function fromClip(q,clip,w,memory){
  _d.copy(clip).invert().multiply(q);
  if(memory.live?_d.dot(memory.q)<0:_d.w<0)_d.set(-_d.x,-_d.y,-_d.z,-_d.w);
  memory.q.copy(_d);memory.live=true;
  if(w>=1)return;
  _v.set(_d.x,_d.y,_d.z);
  const n=_v.length();
  q.copy(clip);
  if(n>1e-6)q.multiply(_d.setFromAxisAngle(_v.divideScalar(n),2*Math.atan2(n,memory.q.w)*w));
}
// Put a sword wrist on its line. `grip` is the hand's world orientation, or
// builds it from the solved forearm. `hold` eases a hand on and off a hilt.
function swordLimb(ch,side,target,pole,w,grip,hold=1,key=side){
  const B=ch.bones,up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
  if(!up||!fo||!ha||w<=0)return;
  const m=(ch.cutArms||={})[key]||={twist:0,turned:false,hand:new T.Quaternion(),ease:{q:new T.Quaternion(),live:false},at:[0,1,2].map(()=>({q:new T.Quaternion(),live:false}))};
  limbClip[0].copy(up.quaternion);limbClip[1].copy(fo.quaternion);limbClip[2].copy(ha.quaternion);
  aimSword(up,fo,ha,target,pole);
  const held=hold>0&&(grip||m.turned);
  if(held){
    let twist=m.twist;
    if(grip){
      const world=typeof grip==='function'?grip(fo):grip;
      localGrip(fo,world);
      // Share the roll with the forearm, unwrapped so it never jumps a turn.
      // A wrist folded right back has no roll of its own, so hold the last.
      const near=m.turned?m.twist:0;
      let turn=2*Math.atan2(_r.y,_r.w)-near;
      turn-=Math.round(turn/(2*Math.PI))*2*Math.PI;
      twist=near+turn*Math.min(1,4*(_r.y*_r.y+_r.w*_r.w));
      m.twist=twist;m.turned=true;
      m.hand.setFromAxisAngle(Y,-twist*.6).multiply(_r);
    }
    fo.quaternion.multiply(TWIST.setFromAxisAngle(Y,twist*.6*hold));
    fo.updateWorldMatrix(false,false);
    limbEase.copy(ha.quaternion);ha.quaternion.copy(m.hand);
    fromClip(ha.quaternion,limbEase,hold,m.ease);
  }
  for(let i=0;i<(held?3:2);i++){
    const bone=i===0?up:i===1?fo:ha;
    fromClip(bone.quaternion,limbClip[i],w,m.at[i]);
    bone.updateWorldMatrix(false,false);
  }
}
// A hand just out of reach brings its shoulder forward along the collarbone.
// The clip owns that bone, so the next frame puts it back before posing.
function rollShoulder(ch,up,target,w){
  const bone=up.parent,fo=ch.bones['DEF-forearmL'],ha=ch.bones['DEF-handL'];
  if(!ha||!fo||w<=0||bone===ch.bones['DEF-spine003']||!bone.parent)return;
  ha.updateWorldMatrix(true,false);
  _a.setFromMatrixPosition(up.matrixWorld);_b.setFromMatrixPosition(fo.matrixWorld);_c.setFromMatrixPosition(ha.matrixWorld);
  const short=_a.distanceTo(target)-(_a.distanceTo(_b)+_b.distanceTo(_c))*.99;
  if(short<=0)return;
  const length=_a.distanceTo(_b.setFromMatrixPosition(bone.matrixWorld));
  (ch.rolled||={bone,was:new T.Quaternion(),live:false}).was.copy(bone.quaternion);ch.rolled.live=true;
  // Always toward the same point ahead and inward: an axis taken from the
  // hand itself would spin when the hand passed behind the shoulder.
  _a.sub(_b).normalize();
  _c.set(-.4,0,1).applyQuaternion(_root).normalize();
  _c.crossVectors(_a,_c).transformDirection(_m.copy(bone.parent.matrixWorld).invert());
  bone.quaternion.premultiply(_q.setFromAxisAngle(_c,Math.min(.8,short/length)*w));
  bone.updateWorldMatrix(false,true);
}
export function restShoulder(ch){
  const r=ch.rolled;
  if(r?.live){r.bone.quaternion.copy(r.was);r.live=false}
}
// A hand frame with the blade on `line` and its flat facing the swing plane.
const HAND_BLADE=new T.Vector3(0,Math.sin(LEAN),Math.cos(LEAN));
const HAND_BASIS=new T.Matrix4().makeBasis(X,HAND_BLADE,new T.Vector3().crossVectors(X,HAND_BLADE)).invert();
const _flat=new T.Vector3(),_edge=new T.Vector3(),_basis=new T.Matrix4();
function cutGrip(line,normal,out){
  _flat.copy(normal).addScaledVector(line,-normal.dot(line)).normalize();
  _edge.crossVectors(_flat,line);
  return out.setFromRotationMatrix(_basis.makeBasis(_flat,line,_edge).multiply(HAND_BASIS));
}
// How a melee weapon sits in a closed right fist: the grip crosses the
// palm, the blade leaves by the thumb and leans toward the knuckles, and
// the edge leads the way the knuckles face.
export const HILT=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,Math.cos(LEAN),-Math.sin(LEAN)),
  new T.Vector3(0,Math.sin(LEAN),Math.cos(LEAN)),
  new T.Vector3(1,0,0)));
export function hiltLocal(out){return out.set(-.026,.098,.004)}
/* The same grip in the left hand: turned half round the blade, so the edge still leads the way the knuckles face. */
export const HILT_L=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,-Math.cos(LEAN),Math.sin(LEAN)),
  new T.Vector3(0,Math.sin(LEAN),Math.cos(LEAN)),
  new T.Vector3(-1,0,0)));
const HILT_L_INV=HILT_L.clone().invert();

// The combo. Each cut is a short list of keys in the actor's frame
// (x to their left, y up, z ahead): where the wrist is from the right
// shoulder in arm lengths, where the blade points, how far the chest
// turns (to the left is positive) and bows, and what the off hand does.
// `two` brings the left hand onto the pommel.
const CUTS=[
  { // high right to low left
    n:[-.68,-.06,.73],
    keys:[
      {u:0,   p:[-.42,.52,-.05],b:[-.35,.78,-.52],tw:-.5,bow:-.05,l:[.5,-.2,.55],dz:0,dy:0},
      {u:.2,  p:[-.38,.5,.25],  b:[-.2,.85,-.1],  tw:-.42,bow:0,  l:[.5,-.15,.6],dz:0.02,dy:-0.01},
      {u:.42, p:[.05,.12,.86],  b:[.42,.3,.86],   tw:.2,bow:.16,  l:[.55,-.5,-.1],dz:0.13,dy:0.07},
      {u:.6,  p:[.5,-.42,.48],  b:[.85,-.42,.3],  tw:.62,bow:.24, l:[.5,-.6,-.45],dz:0.1,dy:0.09},
      {u:1,   p:[.52,-.5,.36],  b:[.8,-.52,.12],  tw:.5,bow:.2,   l:[.45,-.7,-.4],dz:0.08,dy:0.07}]
  },
  { // backhand, left to right at chest height
    n:[0,1,0],
    keys:[
      {u:0,   p:[.56,-.2,.38],  b:[.8,-.1,-.3],   tw:.6,bow:.12,  l:[.3,-.8,-.3],dz:0.04,dy:0.05},
      {u:.2,  p:[.5,-.02,.5],   b:[.92,.08,.1],   tw:.5,bow:.1,   l:[.3,-.8,-.25],dz:0.05,dy:0.05},
      {u:.42, p:[-.1,.04,.92],  b:[-.2,.1,.97],   tw:-.12,bow:.12,l:[.6,-.45,.3],dz:0.11,dy:0.06},
      {u:.6,  p:[-.78,.1,.4],   b:[-.92,.16,-.2], tw:-.6,bow:.06, l:[.7,-.2,.5],dz:0.07,dy:0.05},
      {u:1,   p:[-.8,.06,.22],  b:[-.85,.2,-.45], tw:-.55,bow:.04,l:[.65,-.3,.5],dz:0.05,dy:0.04}]
  },
  { // the finisher: both hands, overhead and down
    two:1,n:[-1,0,0],
    keys:[
      {u:0,   p:[.1,.62,.1],    b:[.1,.75,-.6],   tw:-.1,bow:-.2,dz:-0.03,dy:-0.01},
      {u:.24, p:[.12,.8,-.02],  b:[.05,.35,-.93], tw:-.12,bow:-.26,dz:-0.05,dy:-0.02},
      {u:.44, p:[.2,.3,.82],    b:[0,.62,.78],    tw:.05,bow:.2,dz:0.1,dy:0.06},
      {u:.6,  p:[.24,-.42,.7],  b:[.02,-.45,.89], tw:.1,bow:.5,dz:0.17,dy:0.16},
      {u:1,   p:[.24,-.5,.62],  b:[.02,-.52,.85], tw:.1,bow:.46,dz:0.15,dy:0.15}]
  },
  { // Catch the line on the forte, extend the point, recover the guard.
    n:[1,0,0],
    keys:[
      {u:0,   p:[-.38,.05,.46],b:[.12,.9,.36],tw:-.32,bow:.04,l:[.45,-.45,.2],dz:0,dy:0},
      {u:.19, p:[-.54,.08,.53],b:[-.65,.58,.5],tw:-.45,bow:.02,l:[.48,-.4,.22],dz:-.02,dy:.03},
      {u:.36, p:[-.28,-.1,.64],b:[.08,.15,.98],tw:-.2,bow:.08,l:[.5,-.5,0],dz:.04,dy:.05},
      {u:.55, p:[-.12,.01,.94],b:[.04,.03,1],tw:.29,bow:.2,l:[.47,-.4,-.58],dz:.17,dy:.12},
      {u:1,   p:[-.38,-.2,.48],b:[.16,.72,.65],tw:-.2,bow:.08,l:[.5,-.4,.16],dz:.03,dy:.04}]
  }
];
/* Where the feet go for each cut, in leg lengths from where they stood: left x, left z, right x, right z
   (x to the fighter's left, z ahead). */
const cutWeight=[1,.85,1.6,1.15];
const STEPS=[[.05,.3,-.07,-.1],[.07,.22,-.09,-.16],[.05,.44,-.1,-.18],[.06,.39,-.1,-.08]];
const _k={p:new T.Vector3(),b:new T.Vector3(),l:new T.Vector3(),n:new T.Vector3(),tw:0,bow:0,dz:0,dy:0,hasL:false};
const _k2={p:new T.Vector3(),b:new T.Vector3(),l:new T.Vector3(),n:new T.Vector3(),tw:0,bow:0,dz:0,dy:0,hasL:false};
const ease=x=>x*x*(3-2*x);
function sample(cut,u,out){
  const K=cut.keys;
  let i=1;
  while(i<K.length-1&&K[i].u<u)i++;
  const a=K[i-1],b=K[i],mix=Math.max(0,Math.min(1,(u-a.u)/(b.u-a.u)));
  // Keep some speed through the downswing. Ease alone puts nearly all of
  // the blade travel into a single frame on a 30 Hz display.
  const f=i===2&&cut!==CUTS[3]?(mix+ease(mix))*.5:ease(mix);
  out.p.fromArray(a.p).lerp(_a.fromArray(b.p),f);
  out.b.fromArray(b.b).normalize();
  arc(_a.fromArray(a.b).normalize(),out.b,f);
  out.tw=a.tw+(b.tw-a.tw)*f;out.bow=a.bow+(b.bow-a.bow)*f;
  out.dz=a.dz+(b.dz-a.dz)*f;out.dy=a.dy+(b.dy-a.dy)*f;
  out.hasL=!!a.l;
  out.n.fromArray(cut.n).normalize();
  if(a.l)out.l.fromArray(a.l).lerp(_a.fromArray(b.l),f);
  return out;
}

const _root=new T.Quaternion(),_hq=new T.Quaternion(),_fq=new T.Quaternion();
const _bw=new T.Vector3(),_pw=new T.Vector3(),_ew=new T.Vector3(),_nw=new T.Vector3(),_sq=new T.Quaternion();
// Swing a direction (and its length) round the arc rather than through the shoulder.
function arc(from,to,f){
  const a=from.length(),b=to.length();
  _v.copy(from).divideScalar(a||1);to.divideScalar(b||1);
  _sq.identity().slerp(_d.setFromUnitVectors(_v,to),f);
  return to.copy(_v).applyQuaternion(_sq).multiplyScalar(a+(b-a)*f);
}
// Straight wrist first, then the smallest turn that lays the blade on its line.
function bladeLine(fo,line,out){
  fo.getWorldQuaternion(_fq);
  _a.set(0,Math.sin(LEAN),Math.cos(LEAN)).applyQuaternion(_fq);
  return out.setFromUnitVectors(_a,line).multiply(_fq);
}
// Between cuts: the point rides low at ease, and trails behind on a run
// with the arm let down, so the blade is not waved about by the stride.
export function carryPose(ch,dt,speed,calm){
  const B=ch.bones,ha=B['DEF-handR'],up=B['DEF-upper_armR'],fo=B['DEF-forearmR'];
  if(!ha||!up||!fo)return;
  const f=Math.min(1,dt*9);
  const run=ch.carryRun=(ch.carryRun||0)+(T.MathUtils.smoothstep(speed,3.4,6)*calm-(ch.carryRun||0))*f;
  const ease=ch.carryEase=(ch.carryEase||0)+(calm-(ch.carryEase||0))*f;
  if(run>.01){
    ch.root.updateWorldMatrix(true,false);
    ch.root.getWorldQuaternion(_root);
    up.updateWorldMatrix(true,false);fo.updateWorldMatrix(false,false);ha.updateWorldMatrix(false,false);
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const arm=_s.distanceTo(_e)+_e.distanceTo(_h),beat=Math.sin(4*Math.PI*(ch.stridePhase||0));
    _pw.set(-.3,-.8+.025*beat,-.26+.03*beat).multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _ew.set(-.5,-.1,-.85).applyQuaternion(_root);
    _bw.set(-.3,-.36+.04*beat,-.88).normalize().applyQuaternion(_root);
    // Anchor the trailing blade in the fighter's frame. The stride can
    // cross the wrist's half turn as the running blend takes over.
    _nw.set(-1,0,0).applyQuaternion(_root);
    swordLimb(ch,'R',_pw,_ew,run*.92,cutGrip(_bw,_nw,_hq),1,'carry');
  }
  const dip=ease*(1-run);
  if(dip>.01)ha.quaternion.multiply(_q.setFromAxisAngle(X,-.4*dip));
}
// A long gun comes up to the shoulder: elbow bent and tucked, the stock
// by the collarbone, the barrel level and the thumb side of the fist up.
export function shoulderGun(ch,w,kick=0,pistol=false){
  const B=ch.bones,up=B['DEF-upper_armR'],fo=B['DEF-forearmR'],ha=B['DEF-handR'];
  if(!up||!fo||!ha)return;
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  up.updateWorldMatrix(true,false);fo.updateWorldMatrix(false,false);ha.updateWorldMatrix(false,false);
  _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
  const arm=_s.distanceTo(_e)+_e.distanceTo(_h);
  // A pistol is pushed out on the midline at eye level, both elbows a little bent.
  if(pistol)_pw.set(.3,.06+kick*.3,.74-kick*.25);
  else _pw.set(.22,-.15+kick*.25,.36-kick*.3);
  _pw.multiplyScalar(arm).applyQuaternion(_root).add(_s);
  _ew.set(-.55,-.8,-.2).applyQuaternion(_root);
  reach(ch,'R',_pw,w,_ew);
  _b.set(0,kick,1).normalize();_a.set(-1,0,0);_c.crossVectors(_a,_b);
  _hq.setFromRotationMatrix(_m.makeBasis(_a,_b,_c)).premultiply(_root);
  turnHand(ch,'R',_hq,w);
}
// The bow lives in the left fist: limbs along the thumb, the arrow along the forearm.
export const BOW_GRIP=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0)));
const _nock=new T.Vector3();
// An archer's stance: the chest turns away so the bow shoulder leads, the bow arm
// goes out straight at the mark, and the string hand comes back to the jaw.
export function bowPose(ch,dt,draw,aiming){
  const bow=ch.bow,B=ch.bones;if(!bow)return;
  const w=ch.bowW=(ch.bowW||0)+((aiming?1:0)-(ch.bowW||0))*Math.min(1,dt*11);
  fist(ch,'L',.86,.7);
  if(w<.01){bow.userData.setDraw(0);return}
  for(const n of ['DEF-spine001','DEF-spine002','DEF-spine003']){
    const s=B[n];if(s)s.quaternion.multiply(_q.setFromAxisAngle(Y,-.2*w));
  }
  const head=B['DEF-head'],neck=B['DEF-neck'];
  if(neck)neck.quaternion.multiply(_q.setFromAxisAngle(Y,.22*w));
  if(head)head.quaternion.multiply(_q.setFromAxisAngle(Y,.3*w));
  ch.root.updateWorldMatrix(true,false);ch.root.getWorldQuaternion(_root);
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  const up=B['DEF-upper_armL'],fo=B['DEF-forearmL'],ha=B['DEF-handL'];if(!up||!fo||!ha)return;
  _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
  const arm=_s.distanceTo(_e)+_e.distanceTo(_h);
  _pw.set(-.04,.03,.97).multiplyScalar(arm).applyQuaternion(_root).add(_s);
  _ew.set(.9,-.4,0).applyQuaternion(_root);
  reach(ch,'L',_pw,w,_ew);
  _a.set(-1,0,0);_b.set(0,0,1);_c.set(0,1,0); /* hand: forearm at the mark, thumb up */
  _hq.setFromRotationMatrix(_m.makeBasis(_a,_b,_c)).premultiply(_root);
  turnHand(ch,'L',_hq,w);
  bow.userData.setDraw(draw*w);
  ha.updateWorldMatrix(true,true);
  _nock.set(0,0,bow.userData.nockZ(Math.max(draw,.5))).applyMatrix4(bow.matrixWorld);
  _ew.set(-.7,.35,-.6).applyQuaternion(_root);
  reach(ch,'R',_nock,w,_ew);
  fist(ch,'R',.6,.3);
}
// A dash: chest low over the leading knee, both arms swept back.
export function dashPose(ch,w){
  const B=ch.bones;
  for(const n of ['DEF-spine001','DEF-spine002','DEF-spine003']){
    const s=B[n];
    if(s)s.quaternion.multiply(_q.setFromAxisAngle(X,.17*w));
  }
  const head=B['DEF-head'];
  if(head)head.quaternion.multiply(_q.setFromAxisAngle(X,-.36*w));
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  for(const side of ['L','R']){
    const up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
    if(!up||!fo||!ha)continue;
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const arm=_s.distanceTo(_e)+_e.distanceTo(_h),out=side==='L'?1:-1;
    _pw.set(out*.34,-.42,-.78).multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _ew.set(out*.5,.3,-.8).applyQuaternion(_root);
    reach(ch,side,_pw,w,_ew);
  }
}
// Raise the heel and turn the toes in as a hip drives through. `yaw` and
// `pitch` are in the actor's frame; `_root` holds its facing.
const _pv=new T.Quaternion(),_inv=new T.Quaternion();
function pivotShoe(shoeWorld,yaw,pitch){
  _pv.copy(_root).multiply(_q.setFromAxisAngle(Y,yaw)).multiply(_q.setFromAxisAngle(X,pitch))
    .multiply(_inv.copy(_root).invert());
  shoeWorld.premultiply(_pv);
}
// Keep the off hand up. Travel from guard through load and contact and
// retract along a tighter line so hooks don't unwind through the target.
export function hookPose(ch,dt,guard=0,planted=0,ring=null){
  const move=forms[ch.hookForm]||forms.jab;
  const [hand,dur,hit,lx,ly,lz,x,y,z,twist,dip,weave,flare]=move;
  ch.hookT=Math.max(0,(ch.hookT||0)-dt);
  const t=1-ch.hookT/(ch.hookD||dur),prep=hit*.36;
  const load=t<prep?ease(t/prep):t<hit?1-ease((t-prep)/(hit-prep)):0;
  // Hold extension for a beat after contact so the blow reads, then recover.
  const held=ring?.result==='miss'?0:.16,after=(t-hit)/(1-hit);
  const push=t<prep?0:t<hit?1-load:after<held?1:1-ease((after-held)/(1-held));
  const flow=ring?.flow||0;
  const strike=ease(Math.min(1,t/.15,(1-t)/.24));
  const env=Math.max(guard,strike);
  if(env<=0)return;
  const side=hand==='L'?1:-1,B=ch.bones;
  // Follow a low target with knees, spine and fist together. Reach
  // stays limited by the rig even when the foe moves out of range.
  const low=(ring?.low||0)*push*strike;
  const whiff=ring?.result==='miss'?Math.sin(Math.PI*Math.max(0,(t-hit)/(1-hit))):0;
  const brace=ring?.brace?Math.sin(Math.PI*ring.brace/.16):0;
  const turn=side*(.19*load*(1+.15*flow)-twist*push*(1+.07*flow)-.22*whiff)*strike;
  const lean=.09*guard+.33*low+dip*(load+(ch.hookForm==='rise'?-.24:1)*push)*strike;
  const roll=weave*side*(load+.6*push)*strike;
  ch.root.getWorldQuaternion(_root);
  // Shift the pelvis over a split stance without translating the player.
  // Fade the foot locks away as the locomotion clip takes over.
  const weight=guard*planted;
  const hips=B['DEF-hips'],left=B['DEF-footL'],right=B['DEF-footR'];
  if(weight>.015&&hips&&left&&right){
    left.getWorldPosition(_fl);right.getWorldPosition(_fr);
    left.getWorldQuaternion(_ql);right.getWorldQuaternion(_qr);
    _s.setFromMatrixPosition(hips.matrixWorld);
    const leg=_s.y-Math.min(_fl.y,_fr.y),k=weight*leg;
    const sink=.055+.20*low+.24*dip*load+(ch.hookForm==='rise'?-.032:.022)*push;
    _t.set(side*(load*.04-push*.045),-sink,.08*push+.13*low-.04*load).multiplyScalar(k).applyQuaternion(_root).add(_s);
    hips.position.copy(hips.parent.worldToLocal(_t));
    hips.quaternion.multiply(_q.setFromAxisAngle(Y,turn*.28*weight));
    hips.updateWorldMatrix(false,false);
    _fl.add(_t.set(.06*k,0,.14*k).applyQuaternion(_root));
    _fr.add(_t.set(-.06*k,0,-.14*k).applyQuaternion(_root));
    // The foot behind the punching hip pivots; the other stays flat.
    const drive=Math.min(1,twist*1.35)*push*strike;
    if(drive>.01){
      (side>0?_fl:_fr).y+=(side>0?.022:.048)*k*drive;
      pivotShoe(side>0?_ql:_qr,-side*(side>0?.24:.5)*drive*weight,(side>0?.14:.36)*drive*weight);
    }
    plant(ch,'L',_fl,weight,_ew.set(.22,0,1).applyQuaternion(_root));
    plant(ch,'R',_fr,weight,_ew.set(-.32,0,1).applyQuaternion(_root));
    left.parent.getWorldQuaternion(_q).invert().multiply(_ql);left.quaternion.copy(_q).normalize();
    right.parent.getWorldQuaternion(_q).invert().multiply(_qr);right.quaternion.copy(_q).normalize();
  }
  for(const name of spine){
    const q=B[name]?.quaternion;
    if(q)q.multiply(_q.setFromAxisAngle(Y,turn/3)).multiply(_q.setFromAxisAngle(X,lean/3)).multiply(_q.setFromAxisAngle(Z,roll/3));
  }
  // Chin down behind the guard.
  B['DEF-head']?.quaternion.multiply(_q.setFromAxisAngle(Y,-turn*.65)).multiply(_q.setFromAxisAngle(X,.07*strike-lean*.52));
  for(const s of hands){
    const up=B['DEF-upper_arm'+s],fo=B['DEF-forearm'+s],ha=B['DEF-hand'+s];
    if(!up||!fo||!ha)continue;
    ha.updateWorldMatrix(true,false);
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const length=_s.distanceTo(_e)+_e.distanceTo(_h),sign=s==='L'?1:-1;
    _pw.set(-sign*.12,.08,s==='L'?.46:.34);
    if(brace){_pw.y+=.19*brace;_pw.x-=sign*.10*brace;_pw.z-=.09*brace}
    if(s===hand){
      _pw.multiplyScalar(1-load-push).addScaledVector(_a.set(lx,ly,lz),load).addScaledVector(_b.set(x,y,z),push);
      _pw.y-=.61*low;
      const arc=4*load*push;
      if(flare>.5&&t<hit)_pw.x+=sign*.19*arc;
      if(ch.hookForm==='over')_pw.y+=.27*arc;
      if(ch.hookForm==='rise'||ch.hookForm==='shovel')_pw.z+=.18*arc;
    }else{
      _pw.y+=.09*push+.05*load;
      _pw.z-=.07*push;
    }
    _pw.multiplyScalar(length).applyQuaternion(_root).add(_s);
    const elbow=s===hand?.32+(flare-.32)*strike:.32;
    _ew.set(sign*elbow,-.86+(s===hand?elbow*.68*push:0),-.23).applyQuaternion(_root);
    reach(ch,s,_pw,env,_ew);
  }
}
const hands=['L','R'],spine=['DEF-spine001','DEF-spine002','DEF-spine003'];
// A long gun's fore-end, for the off hand.
export function support(ch,point,w){
  ch.root.getWorldQuaternion(_root);
  _ew.set(.55,-.8,.1).applyQuaternion(_root);
  reach(ch,'L',point,w,_ew);
}

// Sword arts share the hand, elbow and planted-foot solve with ordinary cuts.
// Sample the simulation phase directly so skipping a render never skips a pose change.
function artFrame(art,k){
  const u=art.ph==='pre'?0:art.ph==='post'?1:art.u;
  if(art.id==='comet')return sample(CUTS[3],.19+.36*Math.min(1,u*4),k);
  if(art.id==='flare')return sample(CUTS[0],.6-.39*Math.min(1,u/.32),k);
  k.n.set(0,1,0);
  if(art.id==='whirl'){
    // Turn the whole character around a lowered centre of gravity. Keep
    // the point out and let the second pass rise above the first.
    const lift=u*.36-.18;
    k.p.set(-.28,lift-.13,.88); k.b.set(-.12,lift,1).normalize();
    k.l.set(.56,-.2,-.62); k.hasL=true;
    k.tw=-.08; k.bow=.14; k.dz=.05; k.dy=.13;
    return k;
  }
  // Cross Ember lifts the point on the left between the two diagonal cuts.
  // Sixfold Rush changes direction every sixth of the active phase.
  const cross=art.id==='cross';
  const side=cross&&u>=.3?-1:1;
  const t=cross?Math.min(1,u<.22?u/.22:u<.30?1:(u-.30)/.2):u*6;
  const x=-Math.cos(Math.PI*t)*side, front=Math.abs(Math.sin(Math.PI*t));
  const high=cross?(u<.22?1-2*t:u<.30?-1+2*ease((u-.22)/.08):1-2*t):.2*Math.cos(Math.PI*t);
  k.p.set(.54*x,.34*high,.45+.45*front);
  k.b.set(.78*x,.65*high,.25+.75*front).normalize();
  k.l.set(.54,-.46,-.36*x); k.hasL=true;
  k.tw=.56*x; k.bow=.18-.12*high; k.dz=.12*front; k.dy=.09;
  return k;
}
// Lay one frame of a cut over the clip. Returns the blend weight used.
const _fl=new T.Vector3(),_fr=new T.Vector3(),_ql=new T.Quaternion(),_qr=new T.Quaternion();
export function cutPose(ch,dt,speed=0,air=false,art=null,phase,stroke){
  const B=ch.bones,cut=CUTS[ch.swingCut||0],sw=ch.gear.sword;
  if(phase!=null)ch.swingT=1-phase;
  else if(!art)ch.swingT-=dt;
  const u=art?(art.ph==='pre'?art.u*.2:art.ph==='act'?.2+.44*art.u:.64+.36*art.u):
    1-Math.max(0,ch.swingT)/ch.swingD;
  // Straight in when chaining from the last cut; out over the final third.
  // A parry reverses the stroke phase. Return to guard, never back into
  // the previous attack when this one was chained.
  const recoiling=stroke?.result==='block';
  const lead=recoiling?0:ch.swingLead||0;
  const w=Math.max(0,Math.min(1,Math.max(lead,u/.41),(1-u)/.3));
  const env=(w+ease(w))*.5;
  // A blade that lands drags through the target before it runs on. The
  // contact frame and the end of the swing stay where they were.
  const landed=!art&&(stroke?.result==='hit'||stroke?.result==='break')&&u>stroke.target;
  const at=landed?stroke.target+(1-stroke.target)*((u-stroke.target)/(1-stroke.target))**1.3:u;
  const k=art?artFrame(art,_k):sample(cut,at,_k);
  if(stroke?.low){
    const dip=stroke.low*ease(Math.max(0,1-Math.abs(u-stroke.target)/.36));
    k.bow+=.19*dip;k.dy+=.10*dip;k.p.y-=.39*dip;
    k.b.y-=.48*dip;k.b.normalize();
  }
  if(stroke?.brace){
    const bind=Math.sin(Math.PI*stroke.brace/.16);
    k.p.z-=.15*bind;k.p.y+=.08*bind;
    k.tw-=.12*bind;k.bow+=.09*bind;
  }
  if(stroke?.result==='miss'){
    // Momentum pulls the shoulders past the target without moving the
    // collision body. Recover before the next planted step.
    const reach=Math.sin(Math.PI*Math.max(0,(u-stroke.target)/(1-stroke.target)));
    k.bow+=.13*reach;k.dz+=.055*reach;
    k.tw+=(ch.swingCut===1?-.17:.17)*reach;
  }
  if(!art){
    // Coil against the cut, then let its weight run on. Both are zero on
    // the contact frame, so the blade meets exactly where it always did.
    const n=ch.swingCut||0,hit=stroke?.target??cutContact[n];
    const heft=cutWeight[n]*(1+.14*(stroke?.flow||0)),dir=n===1?-1:n===2?0:1;
    const coil=u<hit&&stroke?.result!=='block'?Math.sin(Math.PI*u/hit)*heft:0;
    const through=u>hit&&stroke?.result!=='miss'?Math.sin(Math.PI*(u-hit)/(1-hit))*heft:0;
    k.tw+=dir*(.09*through-.14*coil);
    k.bow+=(n===2?-.08:0)*coil+.06*through;
    k.dy+=.028*coil+.03*through;
    k.dz-=.022*coil;
  }
  // Carry the end of the last cut into this one so a chain never snaps.
  const from=recoiling?null:ch.swingFrom;
  const carried=from?Math.min(1,u/.34):1;
  // The off hand travels furthest, so it arrives a little later, before contact.
  const joined=from?Math.min(1,u/Math.min(.46,cutContact[ch.swingCut||0])):1;
  if(carried<1){
    arc(from.p,k.p,carried);arc(from.b,k.b,carried);
    arc(from.n,k.n,carried);
    k.tw=from.tw+(k.tw-from.tw)*carried;k.bow=from.bow+(k.bow-from.bow)*carried;
    k.dz=from.dz+(k.dz-from.dz)*carried;k.dy=from.dy+(k.dy-from.dy)*carried;
  }
  const last=ch.swingAt||=swingFrame();
  last.p.copy(k.p);last.b.copy(k.b);last.n.copy(k.n);last.tw=k.tw;last.bow=k.bow;last.dz=k.dz;last.dy=k.dy;last.w=env;
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  // Standing cuts sink into the hips and drive off planted feet. On the
  // run the stride keeps the legs.
  const stance=air?0:env*Math.max(0,1-speed/2.6);
  const hips=B['DEF-hips'],footL=B['DEF-footL'],footR=B['DEF-footR'];
  if(stance>.01&&hips&&footL&&footR){
    hips.updateWorldMatrix(true,true);
    _fl.setFromMatrixPosition(footL.matrixWorld);_fr.setFromMatrixPosition(footR.matrixWorld);
    footL.getWorldQuaternion(_ql);footR.getWorldQuaternion(_qr);
    _s.setFromMatrixPosition(hips.matrixWorld);
    const leg=_s.y-Math.min(_fl.y,_fr.y);
    // Shift weight from the back foot to the lead foot during the arc.
    const transfer=ease(Math.min(1,u/.52))-.5;
    const sink=Math.sin(Math.PI*Math.min(1,u/.63));
    _t.set(transfer*.089*leg*stance,-(k.dy+.033*sink)*leg*stance,(k.dz+.068*transfer)*leg*stance).applyQuaternion(_root).add(_s);
    hips.position.copy(hips.parent.worldToLocal(_t));
    hips.quaternion.multiply(_q.setFromAxisAngle(Y,k.tw*stance*.3));
    hips.updateWorldMatrix(false,true);
    /* Footwork. A cut is thrown off a fighter's base, not off feet side by side: the lead foot steps out toward the
       target and the rear foot drops back and wide, deepest on the finisher. Each foot eases to its mark and lifts
       a little while it travels, then both come home as the cut lets go. */
    { const want=STEPS[ch.swingCut||0],S=(ch.stepAt||=[0,0,0,0]),e=1-Math.exp(-dt*20);let liftL=0,liftR=0;
      for(let i=0;i<4;i++){const d=want[i]-S[i];S[i]+=d*e;if(i===1)liftL=Math.abs(d);if(i===3)liftR=Math.abs(d)}
      _t.set(S[0],Math.min(.07,liftL*.45),S[1]).multiplyScalar(leg*stance).applyQuaternion(_root);_fl.add(_t);
      _t.set(S[2],Math.min(.07,liftR*.45),S[3]).multiplyScalar(leg*stance).applyQuaternion(_root);_fr.add(_t); }
    // The back foot pivots as the hips come through.
    const hit=stroke?.target??cutContact[ch.swingCut||0];
    const drive=art?0:ease(Math.max(0,Math.min(1,(u-hit*.45)/(hit*.55))))*(1-ease(Math.max(0,Math.min(1,(u-.72)/.26))))*stance*(ch.swingCut===1?.4:1);
    if(drive>.01){_fr.y+=.042*leg*drive;pivotShoe(_qr,.42*drive,.3*drive)}
    _ew.set(.25,0,1).applyQuaternion(_root);plant(ch,'L',_fl,1,_ew);
    _ew.set(-.25,0,1).applyQuaternion(_root);plant(ch,'R',_fr,1,_ew);
    footL.parent.getWorldQuaternion(_q).invert().multiply(_ql);footL.quaternion.copy(_q);
    footR.parent.getWorldQuaternion(_q).invert().multiply(_qr);footR.quaternion.copy(_q);
  }
  // Chest next: the shoulders carry the arms round.
  for(const n of ['DEF-spine001','DEF-spine002','DEF-spine003']){
    const s=B[n];
    if(!s)continue;
    s.quaternion.multiply(_q.setFromAxisAngle(Y,k.tw*env/3)).multiply(_q.setFromAxisAngle(X,k.bow*env/3));
  }
  const head=B['DEF-head'];
  if(head)head.quaternion.multiply(_q.setFromAxisAngle(Y,-k.tw*env*.55)).multiply(_q.setFromAxisAngle(X,-k.bow*env*.6));
  const up=B['DEF-upper_armR'],fo=B['DEF-forearmR'],ha=B['DEF-handR'];
  B['DEF-spine001'].updateWorldMatrix(true,true);
  _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
  const arm=_s.distanceTo(_e)+_e.distanceTo(_h);
  _pw.copy(k.p).multiplyScalar(arm).applyQuaternion(_root).add(_s);
  // Elbow down and out to the right, a little behind.
  _ew.copy(RIGHT_POLE).applyQuaternion(_root);
  _bw.copy(k.b).applyQuaternion(_root);
  _nw.copy(k.n).applyQuaternion(_root);
  swordLimb(ch,'R',_pw,_ew,env,cutGrip(_bw,_nw,_hq));
  // Off hand: onto the pommel for the finisher, else out for balance.
  const lu=B['DEF-upper_armL'],lh=B['DEF-handL'];
  if(!lu||!lh)return env;
  lu.updateWorldMatrix(true,false);
  _s.setFromMatrixPosition(lu.matrixWorld);
  // Wrist targets are kept from the shoulder, so a chain starts where the hand was.
  const gripped=!!from?.held&&joined<1;
  const offHand=(weight,pole,grip)=>{
    const w=joined<1&&from.hasL?from.lw+(weight-from.lw)*joined:weight;
    last.lw=w;
    _inv.copy(_root).invert();
    _t.sub(_s).applyQuaternion(_inv).divideScalar(arm);
    if(joined<1&&from.hasL)arc(from.l,_t,joined);
    last.l.copy(_t);last.hasL=true;
    _t.multiplyScalar(arm).applyQuaternion(_root).add(_s);
    // The elbow travels with the hand when a chain changes grip.
    _ew.copy(pole);
    if(joined<1&&from.hasL)arc(from.pole,_ew,joined);
    last.pole.copy(_ew);
    _ew.applyQuaternion(_root);
    const hold=grip?(from&&!from.held?joined:1):gripped?1-joined:0;
    last.held=!!grip;
    _off.copy(_t);
    rollShoulder(ch,lu,_off,w);
    swordLimb(ch,'L',_off,_ew,w,grip,hold);
  };
  last.hasL=last.held=last.paired=false;
  if(ch.twin){
    /* Paired swords. The short sword in the left hand follows the long one through the mirrored cut a beat behind;
       on the finisher both come down together. */
    const k2=sample(cut,stroke?.leftU??Math.max(0,u-(cut.two?0:.17)),_k2);
    if(stroke?.low){
      const dip=stroke.low*ease(Math.max(0,1-Math.abs(stroke.leftU-stroke.target)/.36));
      k2.p.y-=.39*dip;k2.b.y-=.48*dip;k2.b.normalize();
    }
    _t.set(-k2.p.x,k2.p.y,k2.p.z).multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _bw.set(-k2.b.x,k2.b.y,k2.b.z).applyQuaternion(_root);
    _nw.set(-k2.n.x,k2.n.y,k2.n.z).applyQuaternion(_root);
    // HILT_L turns the short sword half round its blade from the right grip.
    _nw.negate();
    _inv.copy(_root).invert();
    _bw.applyQuaternion(_inv);_nw.applyQuaternion(_inv);
    if(joined<1&&from.paired){arc(from.lb,_bw,joined);arc(from.ln,_nw,joined)}
    last.lb.copy(_bw);last.ln.copy(_nw);last.paired=true;
    _bw.applyQuaternion(_root);_nw.applyQuaternion(_root);
    offHand(env,LEFT_POLE_TWIN,cutGrip(_bw,_nw,_hq));
    fist(ch,'L',1);
  }else if(cut.two&&sw){
    // The palm, not the wrist, closes on the grip just below the right fist.
    sw.updateWorldMatrix(true,false);
    _a.setFromMatrixColumn(sw.matrixWorld,1).normalize();
    _b.setFromMatrixColumn(sw.matrixWorld,2).normalize();
    _c.crossVectors(_a,_b);
    _bw.copy(_a);
    _hq.setFromRotationMatrix(_m.makeBasis(_c,_a,_b)).multiply(HILT_L_INV);
    lh.getWorldScale(palmScale);
    palmOffset.set(.026,.098,.004).multiply(palmScale).applyQuaternion(_hq);
    _t.set(0,-.085,0).applyMatrix4(sw.matrixWorld).sub(palmOffset);
    // The palm may sit anywhere round the hilt; take the roll its own elbow gives.
    _nw.copy(k.n).applyQuaternion(_root).negate();
    offHand(env,POMMEL_POLE,cutGrip(_bw,_nw,_hq));
    fist(ch,'L',.9*Math.round(env*4)/4);
  }else if(k.hasL){
    _t.copy(k.l).multiplyScalar(arm*.8).applyQuaternion(_root).add(_s);
    offHand(env*.8,LEFT_POLE,null);
    fist(ch,'L',.55);
  }
  if(ch.swingT<=0){
    ch.swingLead=0;ch.swingFrom=null;
    if(ch.swingAt)ch.swingAt.w=0;
  }
  return env;
}

// Start a cut. A cut begun while the last one is still on screen starts
// from that pose and keeps its weight.
export function startCut(ch,dur,cutIndex){
  const at=ch.swingAt;
  if(ch.swingT>0&&at&&at.w>.05){
    const f=ch.swingFrom||=swingFrame();
    f.p.copy(at.p);f.b.copy(at.b);f.n.copy(at.n);f.l.copy(at.l);f.hasL=at.hasL;f.held=at.held;f.pole.copy(at.pole);
    f.lw=at.lw;f.paired=at.paired;f.lb.copy(at.lb);f.ln.copy(at.ln);
    f.tw=at.tw;f.bow=at.bow;f.dz=at.dz;f.dy=at.dy;
    ch.swingLead=at.w;
  }else{
    ch.swingFrom=null;ch.swingLead=0;if(ch.stepAt)ch.stepAt.fill(0);
    if(ch.cutArms)for(const side of armSides){
      const m=ch.cutArms[side];
      if(m){m.turned=false;for(const j of m.at)j.live=false;m.ease.live=false}
    }
  }
  ch.swingT=ch.swingD=dur;
  ch.swingCut=((cutIndex%CUTS.length)+CUTS.length)%CUTS.length;
}
const swingFrame=()=>({held:false,paired:false,lw:0,lb:new T.Vector3(),ln:new T.Vector3(),pole:new T.Vector3(),p:new T.Vector3(),b:new T.Vector3(),n:new T.Vector3(),l:new T.Vector3(),hasL:false,tw:0,bow:0,dz:0,dy:0,w:0});
// Elbows sit out to the side: never in line with a hand the cuts ask for.
// Reaching across to the pommel, the left elbow hangs under the arm instead.
export const RIGHT_POLE=new T.Vector3(-.73,-.68,0);
const POMMEL_POLE=new T.Vector3(.42,-.76,.5),LEFT_POLE=new T.Vector3(.84,.17,-.51),LEFT_POLE_TWIN=new T.Vector3(.7,-.65,-.3);
export const CUT_COUNT=CUTS.length;

// Swimming. Under way it is a front crawl: each hand reaches past the head,
// pulls down the front of the body and recovers behind, half a turn apart,
// with a fast shallow kick. Holding still it is treading water: hands scull
// out to the sides and the legs pedal slowly. `moving` blends the two.
const _sw=new T.Vector3(),_sp=new T.Vector3();
export function swimPose(ch,dt,moving,w=1){
  const B=ch.bones;
  ch.swimT=(ch.swimT||0)+dt*(2.4+2.6*moving);
  const t=ch.swimT,head=B['DEF-head'],neck=B['DEF-neck'];
  /* face lifted clear of the water, rolling a little with each stroke */
  if(neck)neck.quaternion.multiply(_q.setFromAxisAngle(X,-.3*moving*w));
  if(head)head.quaternion.multiply(_q.setFromAxisAngle(X,-.42*moving*w)).multiply(_r.setFromAxisAngle(Y,Math.sin(t)*.16*moving*w));
  const chest=B['DEF-spine003'];
  if(chest)chest.quaternion.multiply(_q.setFromAxisAngle(Y,Math.sin(t)*.2*moving*w));
  for(const side of ['L','R']){
    const out=side==='L'?1:-1,ph=t+(side==='L'?Math.PI:0);
    const th=B['DEF-thigh'+side],sh=B['DEF-shin'+side],ft=B['DEF-foot'+side];
    const kick=Math.sin(ph*2.2)*.3*moving+Math.sin(ph*.9)*.34*(1-moving);
    const knee=(.22+.2*Math.sin(ph*2.2+1.1))*moving+(.55+.3*Math.sin(ph*.9+1.3))*(1-moving);
    if(th)th.quaternion.multiply(_q.setFromAxisAngle(X,(kick-.12*(1-moving))*w)).multiply(_r.setFromAxisAngle(Z,out*.14*(1-moving)*w));
    if(sh)sh.quaternion.multiply(_q.setFromAxisAngle(X,knee*w));
    if(ft)ft.quaternion.multiply(_q.setFromAxisAngle(X,.5*moving*w));
  }
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  for(const side of ['L','R']){
    const up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
    if(!up||!fo||!ha)continue;
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const arm=_s.distanceTo(_e)+_e.distanceTo(_h),out=side==='L'?1:-1,ph=t+(side==='L'?Math.PI:0);
    _sw.set(out*.1,.86*Math.cos(ph),.14+.5*Math.sin(ph));
    _sp.set(out*(.52+.2*Math.sin(ph*.9)),-.12+.06*Math.cos(ph*.9),.42);
    _pw.copy(_sp).lerp(_sw,moving).multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _ew.set(out*.8,-.2*(1-moving),-.5*moving-.1).applyQuaternion(_root);
    reach(ch,side,_pw,w,_ew);
    fist(ch,side,.12,.2);
  }
}
// Knocked flat: not a plank. Arms fall open at different heights, one knee
// stays bent and the head rolls to one side.
export function downPose(ch,w){
  const B=ch.bones,rot=(n,ax,a)=>{const b=B[n];if(b)b.quaternion.multiply(_q.setFromAxisAngle(ax,a*w))};
  rot('DEF-head',Y,.55);rot('DEF-head',X,-.12);rot('DEF-neck',Y,.2);
  rot('DEF-spine002',Y,-.1);rot('DEF-spine003',Z,.06);
  rot('DEF-thighL',Z,.2);rot('DEF-thighR',Z,-.1);
  rot('DEF-thighL',X,-.62);rot('DEF-shinL',X,1.05);
  rot('DEF-shinR',X,.14);rot('DEF-footR',X,.4);rot('DEF-footL',X,.3);
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  for(const side of ['L','R']){
    const up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
    if(!up||!fo||!ha)continue;
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const arm=_s.distanceTo(_e)+_e.distanceTo(_h),out=side==='L'?1:-1;
    if(side==='L')_pw.set(.74,.5,-.04);else _pw.set(-.8,-.42,-.04);
    _pw.multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _ew.set(out*.6,side==='L'?-.5:.4,-.5).applyQuaternion(_root);
    reach(ch,side,_pw,w,_ew);
    fist(ch,side,.3,.3);
  }
}

// Caught mid-flight: the hips give, the left boot stays ahead and the right
// knee takes the ground with a hand braced on the left one. `jolt` throws the
// weight back off the blow. Both are 0..1 and may run at once. `ground` gives
// the terrain's height above the root at a world point.
const _kl=new T.Vector3(),_kr=new T.Vector3(),_fwd=new T.Vector3(),_side=new T.Vector3();
// Two-foot drop from the window. Take the load through the knees while
// preserving each ankle orientation. The free arm balances the bound wrist.
export function landingPose(ch,load,ground){
  if(!(load>0))return;
  const B=ch.bones,hips=B['DEF-hips'],left=B['DEF-footL'],right=B['DEF-footR'];
  const thigh=B['DEF-thighL'],shin=B['DEF-shinL'];
  if(!hips||!left||!right||!thigh||!shin||!B['DEF-thighR']||!B['DEF-shinR'])return;
  hips.updateWorldMatrix(true,true);
  ch.root.getWorldQuaternion(_root);
  _fwd.set(0,0,1).applyQuaternion(_root);
  _fl.setFromMatrixPosition(left.matrixWorld);_fr.setFromMatrixPosition(right.matrixWorld);
  left.getWorldQuaternion(_ql);right.getWorldQuaternion(_qr);
  const length=_s.setFromMatrixPosition(thigh.matrixWorld).distanceTo(_e.setFromMatrixPosition(shin.matrixWorld));
  _t.setFromMatrixPosition(hips.matrixWorld).addScaledVector(_fwd,-.28*length*load);
  _t.y-=.58*length*load;
  hips.position.copy(hips.parent.worldToLocal(_t));hips.updateWorldMatrix(false,true);
  _fl.y+=ground(_fl.x,_fl.z)*load;_fr.y+=ground(_fr.x,_fr.z)*load;
  plant(ch,'L',_fl,1,_fwd);plant(ch,'R',_fr,1,_fwd);
  left.parent.getWorldQuaternion(left.quaternion).invert().multiply(_ql);
  right.parent.getWorldQuaternion(right.quaternion).invert().multiply(_qr);
  const turn=(name,axis,angle)=>B[name]?.quaternion.multiply(_q.setFromAxisAngle(axis,angle*load));
  turn('DEF-spine001',X,.16);turn('DEF-spine002',X,.26);
  turn('DEF-neck',X,-.13);turn('DEF-head',X,-.15);
  turn('DEF-upper_armL',Z,.36);turn('DEF-upper_armR',Z,-.21);
}
// A look back over one shoulder, then a recoil from a voice close ahead.
export function heedPose(ch,glance,flinch){
  const B=ch.bones,rot=(n,ax,a)=>{if(a)B[n]?.quaternion.multiply(_q.setFromAxisAngle(ax,a))};
  rot('DEF-spine002',Y,.2*glance);rot('DEF-spine003',Y,.34*glance);
  rot('DEF-neck',Y,.42*glance);rot('DEF-head',Y,.5*glance);
  rot('DEF-spine001',X,-.14*flinch);rot('DEF-spine002',X,-.15*flinch);
  rot('DEF-neck',X,.18*flinch);rot('DEF-head',X,.16*flinch);
  rot('DEF-upper_armL',Z,.5*flinch);rot('DEF-upper_armR',Z,-.5*flinch);
}
export function bracePose(ch,kneel,jolt,ground){
  if(kneel<=0&&jolt<=0)return;
  const B=ch.bones,hips=B['DEF-hips'];
  const thigh=B['DEF-thighL'],shin=B['DEF-shinL'],foot=B['DEF-footL'];
  const other=B['DEF-thighR'],rear=B['DEF-footR'];
  if(!hips||!thigh||!shin||!foot||!other||!B['DEF-shinR']||!rear)return;
  ch.root.updateWorldMatrix(true,false);hips.updateWorldMatrix(true,true);
  ch.root.getWorldQuaternion(_root);
  _fwd.set(0,0,1).applyQuaternion(_root);_side.set(1,0,0).applyQuaternion(_root);
  _fl.setFromMatrixPosition(foot.matrixWorld);_fr.setFromMatrixPosition(rear.matrixWorld);
  foot.getWorldQuaternion(_ql);rear.getWorldQuaternion(_qr);
  _s.setFromMatrixPosition(thigh.matrixWorld);_e.setFromMatrixPosition(shin.matrixWorld);
  const l1=_s.distanceTo(_e),l2=_e.distanceTo(_h.setFromMatrixPosition(foot.matrixWorld));
  const floor=v=>ground?ground(v.x,v.z):0;
  const root=ch.root.getWorldPosition(_h);
  const ankle=Math.min(_fl.y,_fr.y)-floor(root),under=v=>ankle+floor(v);
  // One boot travels at a time, so the other always carries the weight.
  const front=T.MathUtils.smoothstep(kneel,0,.5),back=T.MathUtils.smoothstep(kneel,.5,1);
  _s.setFromMatrixPosition(thigh.matrixWorld);
  const drop=Math.max(0,_s.y-under(_s)-l1*.94)*kneel+.07*l1*jolt;
  _t.setFromMatrixPosition(hips.matrixWorld).addScaledVector(_fwd,-.16*l1*jolt).addScaledVector(_side,-.07*l1*jolt);
  _t.y-=drop;
  hips.position.copy(hips.parent.worldToLocal(_t));hips.updateWorldMatrix(false,true);
  _s.setFromMatrixPosition(thigh.matrixWorld);
  _kl.copy(_s).addScaledVector(_fwd,l1*.86).lerp(_fl,1-front);
  _kl.y=under(_kl)+Math.sin(Math.PI*front)*.12*l2;
  _s.setFromMatrixPosition(other.matrixWorld);
  _kr.copy(_s).addScaledVector(_fwd,-l2*.94).lerp(_fr,1-back);
  // Lift the heel as the rear boot rolls onto its toe.
  _kr.y=under(_kr)+(.12*Math.sin(Math.PI*back)+.13*back)*l2;
  _ew.copy(_fwd);_ew.y+=.6;plant(ch,'L',_kl,1,_ew);
  _ew.copy(_fwd);_ew.y-=.8;plant(ch,'R',_kr,1,_ew);
  _w.copy(_ql);foot.parent.getWorldQuaternion(foot.quaternion).invert().multiply(_w);
  _w.setFromAxisAngle(_side,1.15*back).multiply(_qr);rear.parent.getWorldQuaternion(rear.quaternion).invert().multiply(_w);
  const rot=(n,ax,a)=>B[n]?.quaternion.multiply(_q.setFromAxisAngle(ax,a));
  const lean=.2*kneel-.2*jolt;
  rot('DEF-spine001',X,lean*.6);rot('DEF-spine002',X,lean);rot('DEF-spine003',Z,.12*jolt);
  rot('DEF-neck',X,-.12*kneel);rot('DEF-head',X,-.16*kneel+.1*jolt);
  if(kneel<=0)return;
  B['DEF-spine001']?.updateWorldMatrix(true,true);shin.updateWorldMatrix(true,false);
  _pw.setFromMatrixPosition(shin.matrixWorld);_pw.y+=.14*l1;
  _ew.copy(_side).addScaledVector(_fwd,-.5);
  reach(ch,'L',_pw,kneel,_ew);
}

// Fight stances for street enemies. `guard`: both fists up in front of the
// chin, chest hunched. `wind`: the striking hand drawn back past the ear with
// the chest turned away, the other hand out in front. `stag`: dazed, swaying
// on the spot with the head down. Each takes its own weight so they can
// cross-fade.
export function stancePose(ch,guard,wind,stag,t,ring){
  const B=ch.bones,rot=(n,ax,a)=>{const b=B[n];if(b&&a)b.quaternion.multiply(_q.setFromAxisAngle(ax,a))};
  const sway=Math.sin(t*3.1+(ch.swayAt??=Math.random()*6));
  rot('DEF-spine001',X,.07*guard+.1*stag);rot('DEF-spine002',X,.08*guard+.1*stag);
  rot('DEF-spine002',Z,.11*sway*stag);rot('DEF-spine003',Z,.08*sway*stag);
  rot('DEF-spine003',Y,-.42*wind);rot('DEF-spine002',Y,-.2*wind);
  rot('DEF-neck',Y,.3*wind);rot('DEF-head',Y,.26*wind);
  rot('DEF-head',X,.1*guard+.42*stag);rot('DEF-head',Z,.16*Math.sin(t*2.3)*stag);
  const steel=ring?.weapon==='blade';
  const arms=steel?Math.max(guard,wind,stag):Math.max(guard,wind);
  if(arms<.02)return;
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  for(const side of ['L','R']){
    const up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
    if(!up||!fo||!ha)continue;
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const arm=_s.distanceTo(_e)+_e.distanceTo(_h),out=side==='L'?1:-1;
    /* guard target, then pull the right hand back for a wind-up */
    _sw.set(-out*.05,-.2+(side==='L'?.07:0),.52);
    if(side==='R')_sp.set(-.34,.3,-.3);else _sp.set(-.08,.12,.62);
    const mix=wind/(guard+wind||1);
    if(steel&&side==='R'){
      const bind=ring.brace?Math.sin(Math.PI*ring.brace/.16):0;
      _sw.set(.13-.25*bind,-.37+.59*bind,.61-.12*bind);
      _sp.set(-.09,.18,.62);
      _sw.y-=.36*(ring.beat||0);
    }
    _pw.copy(_sw).lerp(_sp,mix).multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _ew.set(out*.5,-.9+(side==='R'?.5*mix:0),-.2-(side==='R'?.6*mix:0)).applyQuaternion(_root);
    reach(ch,side,_pw,arms,_ew);
    if(steel&&side==='R'){
      // Keep the point out from the mask, even while reading the choice.
      _bw.set(-.10,.59+.31*mix-.9*stag-.06*(ring.beat||0),.78-.32*mix).normalize().applyQuaternion(_root);
      turnHand(ch,'R',bladeLine(fo,_bw,_hq),arms);
    }
  }
}

// Sidestepping: turn the hips and legs toward the way the feet travel and
// turn the chest back, so a strafe steps across the body instead of sliding.
const _ty=new T.Vector3(),_tp=new T.Quaternion(),_td=new T.Quaternion();
function yawWorld(bone,angle,up){
  bone.parent.updateWorldMatrix(true,false);
  bone.parent.getWorldQuaternion(_tp);
  _td.setFromAxisAngle(up,angle);
  /* local' = parent^-1 * delta * parent * local */
  bone.quaternion.premultiply(_tp).premultiply(_td).premultiply(_tp.invert());
}
export function twistHips(ch,angle){
  const hips=ch.bones['DEF-hips'],spine=ch.bones['DEF-spine001'];
  if(!hips||!spine)return;
  ch.root.updateWorldMatrix(true,false);
  _ty.set(0,1,0).applyQuaternion(ch.root.getWorldQuaternion(_root));
  yawWorld(hips,angle,_ty);
  yawWorld(spine,-angle,_ty);
}

// Off the ground on purpose. `hang`: under a glider or on a zip line, both
// hands on the bar overhead and the legs trailing. `dive`: a plunge, arms
// swept back and the body an arrow. `climb`: hand over hand up a wall with
// the opposite knee rising.
export function aerialPose(ch,kind,dt,w=1){
  const B=ch.bones,rot=(n,ax,a)=>{const b=B[n];if(b&&a)b.quaternion.multiply(_q.setFromAxisAngle(ax,a*w))};
  ch.airClock=(ch.airClock||0)+dt;
  const t=ch.airClock;
  let hands=null;
  if(kind==='hang'){
    const sway=Math.sin(t*1.7)*.06;
    rot('DEF-spine002',X,-.08);rot('DEF-spine003',X,-.1);rot('DEF-head',X,-.18);
    rot('DEF-thighL',X,.2+sway);rot('DEF-thighR',X,.34-sway);
    rot('DEF-shinL',X,.42);rot('DEF-shinR',X,.62);
    rot('DEF-footL',X,.5);rot('DEF-footR',X,.5);
    hands=side=>{const out=side==='L'?1:-1;_sw.set(out*.3,.92,.16);_sp.set(out*.7,.2,-.3)};
  }else if(kind==='dive'){
    rot('DEF-spine002',X,-.1);rot('DEF-head',X,-.3);
    rot('DEF-thighL',X,.06);rot('DEF-thighR',X,.12);rot('DEF-shinL',X,.1);rot('DEF-shinR',X,.16);
    rot('DEF-footL',X,.7);rot('DEF-footR',X,.7);
    hands=side=>{const out=side==='L'?1:-1;_sw.set(out*.34,-.84,-.3);_sp.set(out*.8,0,-.6)};
  }else if(kind==='climb'){
    const s=Math.sin(t*3.4);
    rot('DEF-spine002',X,.06);rot('DEF-head',X,-.34);
    rot('DEF-thighL',X,-.5-.42*s);rot('DEF-shinL',X,.9+.5*s);
    rot('DEF-thighR',X,-.5+.42*s);rot('DEF-shinR',X,.9-.5*s);
    hands=side=>{const out=side==='L'?1:-1,up=side==='L'?-s:s;_sw.set(out*.26,.6+.3*up,.46);_sp.set(out*.9,-.5,-.1)};
  }
  else if(kind==='mount'){
    /* facing the horse's flank: hands on the saddle, near foot in the stirrup, far leg pushing off the ground */
    rot('DEF-spine002',X,.22);rot('DEF-spine003',X,.1);rot('DEF-head',X,-.16);
    rot('DEF-thighL',X,-1.05);rot('DEF-shinL',X,1.45);rot('DEF-footL',X,.3);
    rot('DEF-thighR',X,.12);rot('DEF-shinR',X,.22);rot('DEF-footR',X,.42);
    hands=side=>{const out=side==='L'?1:-1;_sw.set(out*.2,.42,.5);_sp.set(out*.8,-.4,-.2)};
  }
  else if(kind==='ride'){
    /* astride a mount: knees out and forward, heels down, hands low on the reins, rising a little with the gait */
    const bob=Math.sin(t*5.2)*.03;
    rot('DEF-spine002',X,.06+bob);rot('DEF-head',X,-.08);
    ch.root.updateWorldMatrix(true,false);
    ch.root.getWorldQuaternion(_root);
    for(const side of ['L','R']){
      const out=side==='L'?1:-1,th=B['DEF-thigh'+side],sh=B['DEF-shin'+side];
      if(!th||!sh)continue;
      /* point each leg bone along a set line in the rider's own frame */
      // Kumo's broad barrel puts Elias's knees out to either side.
      // Drop his heels under the hips, keeping the child's shorter pose.
      const keeper=ch.look?.relation==='Elias';
      for(let i=0;i<2;i++){
        const bone=i?sh:th;
        if(keeper){
          if(bone===th)_a.set(out*.66,-.72,.31);
          else _a.set(out*.08,-1,-.34);
        }else if(bone===th)_a.set(out*.5,-.3,.82);
        else _a.set(out*.16,-1,-.12);
        _a.normalize().applyQuaternion(_root);
        _w.setFromUnitVectors(Y,_a);
        bone.parent.updateWorldMatrix(true,false);
        bone.parent.getWorldQuaternion(_r).invert().multiply(_w);
        bone.quaternion.slerp(_r,w);
      }
    }
    hands=side=>{const out=side==='L'?1:-1;_sw.set(-out*.08,-.62,.42);_sp.set(out*.6,-.6,-.5)};
  }
  if(!hands)return;
  ch.root.updateWorldMatrix(true,false);
  ch.root.getWorldQuaternion(_root);
  B['DEF-spine001']?.updateWorldMatrix(true,true);
  for(const side of ['L','R']){
    const up=B['DEF-upper_arm'+side],fo=B['DEF-forearm'+side],ha=B['DEF-hand'+side];
    if(!up||!fo||!ha)continue;
    _s.setFromMatrixPosition(up.matrixWorld);_e.setFromMatrixPosition(fo.matrixWorld);_h.setFromMatrixPosition(ha.matrixWorld);
    const arm=_s.distanceTo(_e)+_e.distanceTo(_h);
    hands(side);
    _pw.copy(_sw).multiplyScalar(arm).applyQuaternion(_root).add(_s);
    _ew.copy(_sp).applyQuaternion(_root);
    reach(ch,side,_pw,w,_ew);
    fist(ch,side,kind==='dive'?.2:.85);
  }
}
