// Bedtime on the hero's own rig: walk to the bedside, sit, lie down, sleep, get up and walk back.
// Everything here is render-only and follows G.sleep.t. The player never moves.
// Bed frame: -Z is the pillow, +Z the foot, `side` is the edge sat on, `y` the mattress height above the floor.
import * as T from 'three';
import {plant,reach} from './pose.js';
import {quiltLip} from './coverlet.js';
import {pathAroundBed} from './bedside.js';
export {overBed} from './bedside.js';

// Distances from the pillow end of the bed, in tiles, and from a joint to the skin, in hip heights.
export const PILLOW=.4;
export const CONTACT={armoured:.35,plain:.1,seat:.2,heel:.09};

const ss=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
const lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
const LIE=new T.Quaternion().setFromAxisAngle(X,-Math.PI/2);
const Q=new T.Quaternion();
const local=new T.Vector3(),stood=[new T.Vector3(),new T.Vector3()];
const hip=new T.Vector3(),H=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),goal=new T.Vector3(),pole=new T.Vector3();
const at=(bone,out)=>out.setFromMatrixPosition(bone.matrixWorld);

export const sitWeight=t=>ss(.93,1.47,t)*(1-ss(5.66,6.18,t));
export const lieWeight=t=>ss(1.72,2.86,t)*(1-ss(4.45,5.43,t));

// Bone lengths do not change with the pose, so one reading serves the whole night.
export function measure(ch){
  const B=ch.bones;ch.root.updateMatrixWorld(true);
  const span=(...names)=>{let d=0;for(let i=1;i<names.length;i++)d+=at(B['DEF-'+names[i-1]],a).distanceTo(at(B['DEF-'+names[i]],b));return d};
  return {
    hips:at(B['DEF-hips'],a).y-ch.root.position.y,
    torso:span('hips','spine001','spine002','spine003','neck','head'),
    thigh:span('thighL','shinL'),shin:span('shinL','footL'),
    half:Math.abs(at(B['DEF-thighL'],a).distanceTo(at(B['DEF-thighR'],b)))/2
  };
}

// Where the walk ends and the pelvis rests, all in tiles.
export function bedMarks(bed,dims){
  const side=bed.side<0?-1:1;
  const pz=Math.min(bed.z-bed.length/2+(bed.inside?bed.length*.205:PILLOW)+dims.torso,bed.z+bed.length/2-.2);
  const seat=bed.x+side*(bed.width/2-.12);
  const stand=bed.x+side*(bed.width/2+dims.thigh*.62);
  return {side,pz,seat,stand,yaw:side*Math.PI/2};
}

// Shortest walk to the bedside by way of the four corners, keeping off the mattress.
export function bedPath(bed,dims,from){
  const M=bedMarks(bed,dims),end={x:M.stand,z:M.pz};
  return pathAroundBed(bed,from,end,Math.min(.16,Math.abs(M.stand-bed.x)-bed.width/2-.01));
}
function spot(path,d){
  d=clamp(d,0,path.length);
  for(const [i,l] of path.legs.entries()){
    if(d<=l.d||i===path.legs.length-1){
      const k=l.d?clamp(d/l.d,0,1):1;
      return {x:lerp(l.q.x,l.p.x,k),z:lerp(l.q.z,l.p.z,k)};
    }
    d-=l.d;
  }
}
// Face along a chord that grows with the walking speed, so corners are turned through.
function heading(path,d,none){
  const span=Math.min(clamp(path.length*.16,.45,1.5),path.length/2),a=spot(path,Math.min(d,path.length-span)-span),b=spot(path,Math.max(d,span)+span);
  return Math.hypot(b.x-a.x,b.z-a.z)>.02?Math.atan2(b.x-a.x,b.z-a.z):none;
}
const gap=(a,b)=>turn(a,b,1)-a;

// Ground position and heading for this moment. Every turn is a fixed offset
// eased onto a continuous bearing, so the short way round never changes sides.
export function sleepStep(t,path,bedYaw,fromYaw){
  const out=t<3.5,u=out?ss(0,.9,t):1-ss(6.15,6.98,t),d=u*path.length,p=spot(path,d);
  let yaw;
  if(path.length<=.15){
    yaw=out?turn(fromYaw,bedYaw,ss(.6,1.05,t)):turn(bedYaw,fromYaw,ss(6.55,7,t));
  }else if(out){
    yaw=heading(path,d,bedYaw)+gap(heading(path,0,bedYaw),fromYaw)*(1-ss(0,.3,t))+
      gap(heading(path,path.length,bedYaw),bedYaw)*ss(.65,1.05,t);
  }else{
    const way=heading(path,d,bedYaw)+Math.PI;
    yaw=way+gap(heading(path,path.length,bedYaw)+Math.PI,bedYaw)*(1-ss(6.05,6.4,t))+
      gap(heading(path,0,bedYaw)+Math.PI,fromYaw)*ss(6.65,7,t);
  }
  return {x:p.x,z:p.z,yaw};
}

// Let a cloak settle on the mattress instead of hanging through it. The margin
// only opens once the feet are up, so shins beside the bed are never lifted.
function rest(ch,bed,top,s,r){
  const data=ch.mesh.material.userData;
  if(!data.restTop)return;
  if(s<.9){data.restTop.value=-1e5;return}
  const edge=.3*ss(.4,.75,r),w=bed.width/2+edge,l=bed.length/2+edge;
  data.restRect.set(bed.x-w,bed.z-l,bed.x+w,bed.z+l);
  data.restTop.value=top;
}

// Lay the posed rig on the bed. Run after animate(), which restores every
// joint touched here on the next frame.
export function sleepPose(ch,bed,floor,dims,t){
  const s=sitWeight(t),r=lieWeight(t),B=ch.bones,root=ch.root;
  const eyes=t>2.84&&t<4.18;
  if(eyes||ch.sleepEyes){
    if(ch.mantle)ch.mantle.z=Number(eyes);else ch.setEyes?.(eyes);
    ch.sleepEyes=eyes;
  }
  rest(ch,bed,floor+bed.y,s,r);
  if(s<=.0001){
    // Meet the sheath as the weapon changes hands on the approach and return.
    const belt=bed.armed?ss(.08,.43,t)*(1-ss(.54,.9,t))+ss(6.08,6.53,t)*(1-ss(6.67,6.98,t)):0;
    if(belt>0){
      goal.set(.26,.12,.24).multiplyScalar(dims.hips).applyQuaternion(root.quaternion);
      goal.add(B['DEF-hips'].getWorldPosition(hip));
      pole.set(-1,-.5,.15).applyQuaternion(root.quaternion);
      reach(ch,'R',goal,belt,pole);
      B['DEF-neck']?.rotateX(.18*belt);
    }
    return;
  }
  const M=bedMarks(bed,dims),top=floor+bed.y,h=dims.hips;
  root.updateMatrixWorld(true);
  at(B['DEF-hips'],hip);
  at(B['DEF-footL'],stood[0]);at(B['DEF-footR'],stood[1]);
  const ankle=(stood[0].y+stood[1].y)/2-root.position.y;
  root.worldToLocal(local.copy(hip)).multiply(root.scale);

  Q.setFromAxisAngle(Y,M.yaw);
  Q.slerp(LIE,r);
  H.set(M.seat,top+CONTACT.seat*h,M.pz);
  H.lerpVectors(hip,H,s);
  // Ease the weight back over the edge instead of sliding straight down.
  H.y+=Math.sin(Math.PI*s)*.05*h*(1-r);
  H.lerp(a.set(bed.x,top+(ch.mantle?CONTACT.armoured:CONTACT.plain)*h,M.pz),r);
  root.quaternion.slerp(Q,ss(0,.35,s));
  root.position.copy(H).sub(local.applyQuaternion(root.quaternion));
  root.updateMatrixWorld(true);

  // The shoulders start the rise. Shift weight over the feet before
  // releasing the edge, with a slower nod on the way down.
  const rising=t>4,brace=Math.sin(Math.PI*r);
  const lean=Math.sin(Math.PI*s)*(rising?.6:.44)+.1*s*(1-r)+brace*(rising?.35:.19);
  B['DEF-spine001']?.rotateX(lean*.5);B['DEF-spine002']?.rotateX(lean*.5);
  const breath=r*ss(2.6,3,t)*(1-ss(4.4,4.7,t))*Math.sin((t-2.8)*Math.PI*1.25);
  B['DEF-spine002']?.rotateX(-.035*breath);B['DEF-spine003']?.rotateX(-.025*breath);
  B['DEF-neck']?.rotateX(.04*breath-lean*.25);
  const pillow=ss(2.65,3.05,t)*(1-ss(4.15,4.58,t));
  B['DEF-head']?.rotateX(.02*breath-lean*.14+.11*s*(1-r));
  B['DEF-head']?.rotateY(-M.side*.28*pillow);
  root.updateMatrixWorld(true);

  const legs=dims.thigh+dims.shin,footZ=Math.min(M.pz+legs*.985,bed.z+bed.length/2-.12);
  for(const [i,side] of ['L','R'].entries()){
    const hand=i?-1:1;
    // A child's boots dangle from the tall cots. On a low roll the
    // soles stay planted and the knees bend as weight comes down.
    const seatY=top+CONTACT.seat*h;
    a.set(M.seat+M.side*dims.thigh*.94,Math.max(floor+ankle,seatY-dims.shin*.94),M.pz-hand*M.side*dims.half);
    a.lerpVectors(stood[i],a,ss(0,.92,s));
    const lead=hand*M.side;
    // Clear both boots before the hem rises. Let it fall before turning out.
    const u=ss(1.58+.065*lead,2.47+.065*lead,t)*(1-ss(4.78-.065*lead,5.54-.065*lead,t)),v=1-u;
    b.set(bed.x+M.side*(bed.width/2+.15),top+.86*h,M.pz+legs*.69-lead*dims.half);
    c.set(bed.x+hand*dims.half,top+CONTACT.heel*h,footZ);
    goal.set(0,0,0).addScaledVector(a,v*v).addScaledVector(b,2*v*u).addScaledVector(c,u*u);
    pole.set(M.side*(1-u),.18+u,.12*(1-u)).normalize();
    plant(ch,side,goal,clamp(s*5,0,1),pole);
  }
  root.updateMatrixWorld(true);
  for(const [i,side] of ['L','R'].entries()){
    const hand=i?-1:1;
    // Support the turn on the pillow-side hand. The other hand
    // releases first and follows the knees as they swing onto the bed.
    const support=hand*M.side>0;
    const release=support?ss(.45,.97,r):ss(0,.67,r);
    goal.set(M.seat-M.side*h*.12,top+.085*h,M.pz-hand*M.side*(dims.half+.32*h));
    goal.lerp(c.set(bed.x+hand*(dims.half+.26*h),top+.15*h,M.pz+.12*h),release);
    goal.y+=h*(support?.11:.49)*Math.sin(Math.PI*release);
    if(!support&&t>1.91&&t<5.23){
      const lip=quiltLip(bed,dims,t);
      const grip=ss(1.91,2.36,t)*(1-ss(4.86,5.23,t))*(1-ss(2.8,3.07,t)+ss(4.15,4.49,t));
      const edgeY=top+(bed.inside?.066:.035)+.012+h*(.52*lip.fold+lip.lift);
      goal.lerp(c.set(bed.x+hand*.34*h,edgeY,bed.z+lip.z+.042),grip);
    }
    // Let the free arm stretch past the pillow at first light. It comes
    // back to the mattress in time to support the shoulders on the rise.
    if(support&&t>3.91&&t<4.95){
      const stretch=ss(3.91,4.41,t)*(1-ss(4.47,4.95,t));
      goal.lerp(c.set(bed.x+hand*.5*h,top+.85*h,bed.z-bed.length/2+.17),stretch);
    }
    pole.set(hand,-.18,-.52).applyQuaternion(root.quaternion);
    reach(ch,side,goal,ss(0,1,s),pole);
  }
}

const eye=new T.Vector3(),mid=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),fwd=new T.Vector3();

// A bedside shot that holds the whole bed and whoever is standing by it, in either orientation.
export function bedShot(bed,floor,dims,aspect,fov,room){
  const M=bedMarks(bed,dims),top=floor+bed.y,tall=clamp((1.3-aspect)/.6,0,1);
  const yaw=lerp(.5,1.1,tall),pitch=lerp(.66,.82,tall);
  const points=[];
  for(const x of [-1,1])for(const z of [-1,1])points.push(new T.Vector3(bed.x+x*bed.width/2,top,bed.z+z*bed.length/2));
  points.push(new T.Vector3(M.stand,floor,M.pz),new T.Vector3(M.stand,floor+dims.hips*2.3,M.pz),new T.Vector3(M.seat,top+dims.torso*1.6,M.pz));
  // Frame the ground beside the mattress too. A raised cot otherwise
  // crops the animal in landscape, especially on a shallow screen.
  if(bed.guests?.size){
    const near=bed.x+M.side*(bed.width/2+.77);
    points.push(new T.Vector3(near,floor,bed.z+bed.length/2),new T.Vector3(near,floor,bed.z-.57));
  }
  mid.set((bed.x*2+M.stand)/3,top+(bed.guests?.size?-.06:.12),bed.z);
  fwd.set(-M.side*Math.cos(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.sin(yaw)*Math.cos(pitch)).normalize();
  right.crossVectors(fwd,Y).normalize();up.crossVectors(right,fwd);
  const tan=Math.tan(fov*Math.PI/360);
  let dist=2.4;
  for(const p of points){
    a.copy(p).sub(mid);
    dist=Math.max(dist,Math.abs(a.dot(right))/(tan*aspect*.86)-a.dot(fwd),Math.abs(a.dot(up))/(tan*.78)-a.dot(fwd));
  }
  eye.copy(mid).addScaledVector(fwd,-dist);
  let wide=fov;
  if(room){
    const x=clamp(eye.x,room.x0,room.x1),z=clamp(eye.z,room.z0,room.z1);
    if(x!==eye.x||z!==eye.z){
      eye.x=x;eye.z=z;
      // Against a wall the lens cannot back away, so rise and open the lens.
      eye.y=Math.max(eye.y,mid.y+dist*Math.sin(pitch));
      fwd.copy(mid).sub(eye).normalize();right.crossVectors(fwd,Y).normalize();up.crossVectors(right,fwd);
      let need=tan;
      for(const p of points){
        a.copy(p).sub(eye);const d=Math.max(.3,a.dot(fwd));
        need=Math.max(need,Math.abs(a.dot(right))/(d*aspect*.92),Math.abs(a.dot(up))/(d*.88));
      }
      wide=Math.min(82,Math.atan(need)*360/Math.PI);
    }
  }
  return {pos:eye.clone(),look:mid.clone(),fov:wide,points};
}

export const createSleep=()=>({actor:null,path:null,dims:null,yaw:0,k:0,shot:null,look:new T.Vector3()});

// Pose the hero for this frame. `person` is the world's own actor update.
export function performSleep(S,person,previous,P,look,bed,dt,TS,ground){
  previous||=person(P,look,P.x,P.y,0,0,{still:true});
  if(!S.path||bed.t<S.t-.5){
    S.shot=null;
    S.dims=measure(previous.ch);
    // Stature is read in world units from last frame's rig.
    S.yaw=previous.yaw;
    S.path=bedPath(bed,S.dims,{x:P.x/TS,z:P.y/TS});
  }
  S.t=bed.t;
  const step=sleepStep(bed.t,S.path,bedMarks(bed,S.dims).yaw,S.yaw),resting=sitWeight(bed.t)>0;
  const actor=person(P,look,step.x*TS,step.z*TS,step.yaw,dt,{
    snap:1000,still:resting,gentle:resting,unarmedScene:true,weapon:'fist'
  });
  S.actor=actor;S.floor=ground(bed.x*TS,bed.z*TS);
  sleepPose(actor.ch,bed,S.floor,S.dims,bed.t);
  actor.ch.root.updateMatrixWorld(true);
  return actor;
}

// Put the rig back, whether the night finished or was skipped.
export function endSleep(S){
  if(!S.path)return;
  const actor=S.actor;
  if(actor){
    const ch=actor.ch;
    if(ch.sleepEyes){if(ch.mantle)ch.mantle.z=0;else ch.setEyes?.(false);ch.sleepEyes=false}
    ch.poseReady=false;
    const cloth=ch.mesh.material.userData.restTop;
    if(cloth)cloth.value=-1e5;
    actor.wasStill=true;actor.sp=0;actor.yaw=S.yaw;actor.bank=actor.tilt=0;
  }
  S.actor=S.path=S.dims=null;
}

// Blend the bedside shot over whatever the orbit camera chose. Returns the point to look at.
export function sleepCamera(S,camera,look,bed,dt,room){
  if(bed&&S.path){
    S.k=Math.min(ss(0,1.15,bed.t),1-ss(5.9,7,bed.t));
    const fov=camera.userData.fov0||camera.fov;
    const guests=!!bed.guests?.size;
    if(!S.shot||S.aspect!==camera.aspect||S.fov!==fov||S.guests!==guests){
      S.shot=bedShot(bed,S.floor,S.dims,camera.aspect,fov,room);
      S.aspect=camera.aspect;S.fov=fov;S.guests=guests;
    }
  }else{
    S.k*=Math.exp(-dt*9);
    if(S.k<.004){S.k=0;S.shot=null}
  }
  if(!S.shot||!S.k)return look;
  camera.position.lerp(S.shot.pos,S.k);
  const fov=lerp(camera.fov,S.shot.fov,S.k);
  if(Math.abs(fov-camera.fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
  return S.look.copy(look).lerp(S.shot.look,S.k);
}
