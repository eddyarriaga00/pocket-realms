// The shore lesson and the welcome at the door use the actors' own gloves.
// Local +Y runs down the glove, and -X is the inside of the right hand.
import * as T from 'three';
import {holdAt,gripFrame,reach} from './pose.js';
import {deedPose,palmKneel} from '../eclipse/deeds.js';

const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const up=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
const road=(s,out=new T.Vector3())=>out.set(-.052,.049+.048*s,.023*Math.sin(s*5-.6));

export function makeStoryHands(root){
  const curve=new T.CatmullRomCurve3(Array.from({length:15},(_,i)=>road(i/14)));
  const marks=new T.Mesh(new T.TubeGeometry(curve,28,.006,5,false),new T.MeshBasicMaterial({color:0xffce79}));
  marks.visible=false;marks.matrixAutoUpdate=false;
  root.add(marks);
  const f=new T.Vector3(),side=new T.Vector3(),goal=new T.Vector3(),pole=new T.Vector3();
  const spin=new T.Quaternion(),aim=new T.Vector3(),axis=new T.Vector3();
  function hide(){marks.visible=false}
  function bow(ch,angle){
    const neck=ch.bones['DEF-neck'];
    if(neck)neck.quaternion.multiply(spin.setFromAxisAngle(X,angle));
  }
  function palm(deed,{hero,elias},gentle){
    if(deed.pending||!hero||!elias)return;
    const u=deedPose(deed,gentle),kneel=palmKneel(deed,gentle);
    f.subVectors(elias.root.position,hero.root.position);f.y=0;
    if(f.lengthSq()<1e-6)hero.root.getWorldDirection(f).setY(0);
    f.normalize();
    side.set(f.z,0,-f.x);
    hero.root.rotation.set(0,Math.atan2(f.x,f.z),0);
    elias.root.position.copy(hero.root.position).addScaledVector(f,.47);
    elias.root.rotation.set(0,Math.atan2(-f.x,-f.z),0);
    const attending=ease(u,.05,.27)*(1-ease(u,.8,.99));
    for(const name of ['spine001','spine002','spine003'])
      elias.bones['DEF-'+name]?.quaternion.multiply(spin.setFromAxisAngle(X,.075*kneel));
    bow(hero,.32*attending);bow(elias,.26*attending);
    hero.root.updateWorldMatrix(true,true);elias.root.updateWorldMatrix(true,true);
    const low=Math.min(elias.bones['DEF-shinL'].matrixWorld.elements[13],elias.bones['DEF-shinR'].matrixWorld.elements[13]);
    elias.root.position.y+=kneel*(hero.root.position.y+.056-low);
    elias.root.updateWorldMatrix(true,true);

    // The near glove is the child's. Elias traces with the far glove, keeping
    // his other sleeve below the line between their faces.
    hero.bones['DEF-upper_armR'].getWorldPosition(goal);
    goal.addScaledVector(f,.216).addScaledVector(side,.051);goal.y-=.104;
    pole.copy(side).multiplyScalar(-.56).sub(up);
    holdAt(hero,'R',goal,gripFrame(f.x,.14,f.z,-side.x,0,-side.z),pole,ease(u,0,.22),.06);
    const hand=hero.bones['DEF-handR'];
    hand.updateWorldMatrix(true,false);
    const s=.5*ease(u,.3,.51)+.5*ease(u,.59,.82);
    const lift=1-ease(u,.19,.30)+ease(u,.83,.98);
    marks.visible=u>.3;
    marks.matrix.copy(hand.matrixWorld);
    marks.matrixWorldNeedsUpdate=true;
    marks.geometry.setDrawRange(0,Math.floor(s*28)*(marks.geometry.index.count/28));

    // Touch, follow the bend, then lift before drawing the hand back.
    road(s,goal).applyMatrix4(hand.matrixWorld);
    goal.addScaledVector(up,.018-.006*s+.085*lift).addScaledVector(f,-.009+.105*lift);
    pole.copy(side).multiplyScalar(.8).sub(up);
    aim.copy(f).multiplyScalar(-.75).addScaledVector(up,-.66);
    axis.copy(side);
    holdAt(elias,'R',goal,gripFrame(aim.x,aim.y,aim.z,axis.x,0,axis.z),pole,
      ease(u,.11,.285)*(1-ease(u,.9,1)),.18);
  }
  function invite(deed,{hero,elias,at,aside},gentle){
    if(deed.pending||!hero||!at||!aside)return;
    const u=deedPose(deed,gentle),step=ease(u,0,.3);
    hero.root.position.lerp(aside,step);
    const toward=elias?elias.root.position:at;
    hero.root.rotation.set(0,Math.atan2(toward.x-hero.root.position.x,toward.z-hero.root.position.z),0);
    const stride=gentle?0:Math.sin(Math.PI*ease(u,0,.3));
    for(const [joint,angle] of [['thighR',-.4],['shinR',.65]])
      hero.bones['DEF-'+joint]?.quaternion.multiply(spin.setFromAxisAngle(X,angle*stride));
    hero.root.updateWorldMatrix(true,true);
    // Sweep the hand on the door's side out toward the threshold, palm up.
    hero.root.getWorldDirection(f);f.y=0;f.normalize();
    side.set(at.x-hero.root.position.x,0,at.z-hero.root.position.z).normalize();
    const s=f.z*side.x-f.x*side.z>0?'L':'R';
    hero.bones['DEF-upper_arm'+s].getWorldPosition(goal);
    goal.addScaledVector(side,.205);goal.y-=.075;
    pole.set(f.z,-1,-f.x);
    if(s==='R')pole.set(-f.z,-1,f.x);
    holdAt(hero,s,goal,gripFrame(side.x,.2,side.z,pole.x,0,pole.z),pole,ease(u,.04,.34),.1);
  }
  return {palm,invite,hide,marks};
}

// Layer a chosen question over the child's settled pose. With no target the
// hand goes to their own head (how tall) or heart (their mother).
const actAt=new T.Vector3(),actPole=new T.Vector3(),actShoulder=new T.Vector3(),actOther=new T.Vector3();
export function choiceHands(ch,act,target){
  const B=ch.bones,{id,w,t}=act;
  if(id==='mark.tall')ch.root.position.y+=.035*w;
  ch.root.updateWorldMatrix(true,true);
  const own=id==='mark.tall'?B['DEF-head']:id==='tin.mother'?B['DEF-spine003']:null;
  if(own){
    const yaw=ch.root.rotation.y,front=id==='mark.tall'?.04:.13;
    own.getWorldPosition(actAt);
    actAt.x+=Math.sin(yaw)*front;actAt.z+=Math.cos(yaw)*front;
    if(id==='mark.tall')actAt.y+=.17;
  }else if(target)actAt.copy(target);
  else return;
  // Trace a gallop with the hand while both feet stay planted at the rail.
  if(id==='mare.fast'&&t)actAt.y+=.64*Math.sin(Math.min(t,Math.PI)*4);
  const L=B['DEF-upper_armL'],R=B['DEF-upper_armR'];
  if(!L||!R)return;
  L.getWorldPosition(actShoulder);R.getWorldPosition(actOther);
  const side=own||actAt.distanceToSquared(actOther)<actAt.distanceToSquared(actShoulder)?'R':'L';
  actPole.subVectors(actShoulder,actOther).normalize().multiplyScalar(side==='L'?.6:-.6);
  actPole.y-=1;
  reach(ch,side,actAt,w,actPole);
}
