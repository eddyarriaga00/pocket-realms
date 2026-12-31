import * as T from 'three';
import {holdAt,gripFrame} from './pose.js';

// Room-local marks for the breach farewell. Render-only: the saved player never moves.
export const sill={x:10,z:.77,top:.836,edge:.495};
export const ledge={x:sill.x,y:.776,z:.31,w:1.9,h:.12,d:.47};

const contact=new T.Vector3(),pole=new T.Vector3();
const flat=gripFrame(0,0,-1,0,-1,0);
const ease=u=>{const k=T.MathUtils.clamp(u,0,1);return k*k*(3-2*k)};

// Height of the knocking hand above the wood, by seconds since the tap.
// The first tap lands on the press. The answer lifts first, so even a rapid pair reads as two.
export function knockLift(age,gentle,answer){
  const lift=gentle?.04:.075;
  if(age==null)return lift;
  const t=age-(answer?.09:0);
  return t<-.04?lift:t<0?lift*ease(-t/.04):t<.08?0:lift*ease((t-.08)/.17);
}

export function sillHands(ch,origin,age,gentle,answer){
  const y=origin.y+sill.top+.028;
  contact.set(origin.x+sill.x+.13,y+knockLift(age,gentle,answer),origin.z+sill.edge);
  holdAt(ch,'R',contact,flat,pole.set(.8,-.6,.2),1,.82);
  contact.set(origin.x+sill.x-.15,y,origin.z+sill.edge);
  holdAt(ch,'L',contact,flat,pole.set(-.8,-.6,.2),1,.3);
}

// Seconds since the answering knock, shaped into his look up and his weight going back down.
export function keeperReply(since,gentle){
  const ack=since==null?0:ease((since-.1)/.58)*(1-ease((since-1.28)/.83));
  return {ack:ack*(gentle?.6:1),press:since==null?0:ease((since-1.56)/.65)};
}

let gripYaw,grip;
const axis=new T.Vector3(),turn=new T.Quaternion(),world=new T.Quaternion(),parent=new T.Quaternion();
function bend(ch,name,angle){
  const bone=ch.bones['DEF-'+name];bone.updateWorldMatrix(true,false);
  bone.getWorldQuaternion(world).premultiply(turn.setFromAxisAngle(axis,angle));
  bone.parent.getWorldQuaternion(parent).invert();
  bone.quaternion.copy(parent.multiply(world));bone.updateWorldMatrix(false,true);
}

// Folded over the seal on straight arms. `free` lifts the thread hand to reach or reply.
export function keeperHands(ch,x,floor,z,yaw,free,press,weight=1){
  const fx=Math.sin(yaw),fz=Math.cos(yaw),lean=(1.7+.12*press)*weight;
  axis.set(fz,0,-fx);
  bend(ch,'spine001',lean*.55);bend(ch,'spine002',lean*.45);bend(ch,'neck',-lean*.48-.44*free*weight);bend(ch,'head',-.2*free*weight);
  if(yaw!==gripYaw){gripYaw=yaw;grip=gripFrame(fx,0,fz,0,-1,0)}
  for(let s=1;s>=-1;s-=2){
    const side=s===1?'L':'R',up=s===1?free:0;
    contact.set(x+fx*.47+fz*.16*s,floor+.085+.5*up,z+fz*.47-fx*.16*s);
    holdAt(ch,side,contact,grip,pole.set(fz*s-fx*.3,.2,-fx*s-fz*.3),weight,.2);
  }
}
