// Leo's bent spoon, from his hand to Aster's and on to the sixth bowl. The
// room clock and the saved stage drive it, so a reload simply shows it at rest.
import * as T from 'three';
import {palmWorld} from './grip.js';
import {reach} from './pose.js';

// The keepsake's centre in its room, and the end nearest a child at the table.
const rest=new T.Vector3(6.66,.88,5.48),grip=new T.Vector3(6.68,.93,5.66);
const held=.62;
const from=new T.Vector3(),to=new T.Vector3(),wrist=new T.Vector3(),elbow=new T.Vector3(1,-.6,.35);
const turned=new T.Quaternion(),flat=new T.Quaternion(),up=new T.Vector3(0,1,0);
const ease=T.MathUtils.smoothstep;

function carried(room){
  const data=room.userData;
  if(data.spoonInHand!==undefined)return data.spoonInHand;
  const keepsake=data.keepsakes?.find(m=>m.name==='spoon');
  if(!keepsake)return data.spoonInHand=null;
  const pivot=new T.Group(),copy=keepsake.clone();
  copy.visible=true;copy.position.copy(rest).negate();
  pivot.add(copy);pivot.name='Carried spoon';pivot.visible=false;
  room.add(pivot);
  return data.spoonInHand={pivot,keepsake};
}

// `active` is false for Hardcore, cinematics and any other day. Call after posing.
export function spoonTick(room,house,ch,leo,{active,moving,gentle,yaw}){
  const spoon=carried(room);
  if(!spoon)return;
  const {pivot,keepsake}=spoon,mem=house.mem,place=house.spoonPlace,give=house.spoonGive;
  const shown=pivot.visible;
  pivot.visible=false;
  const hand=ch?.bones['DEF-handR'];
  if(!active||!hand||mem.spoon!==2&&!(mem.spoon===3&&place&&!gentle))return;
  turned.setFromAxisAngle(up,yaw);
  ch.root.updateWorldMatrix(true,true);
  if(mem.spoon===3){
    const age=place.reach==null?0:house.time-place.reach;
    const out=ease(age,0,.6)*(1-ease(age,1.15,placeEnd));
    if(!moving&&out>0){
      wrist.copy(grip).add(room.position);wrist.y+=.05;wrist.z+=.07;
      reach(ch,'R',wrist,out,elbow);
    }
    const down=ease(age,.35,.85);
    if(down>=1)return; // The keepsake itself takes over on the same spot.
    keepsake.visible=false;
    palmWorld(hand,from).sub(room.position);
    pivot.position.lerpVectors(from,rest,down);
    pivot.position.y+=.08*Math.sin(Math.PI*down);
    pivot.quaternion.copy(turned).slerp(flat,down);
    pivot.scale.setScalar(T.MathUtils.lerp(held,1,down));
    pivot.visible=true;
    return;
  }
  const age=give?.at!=null&&!gentle?house.time-give.at:Infinity;
  const giver=age<reachEnd&&leo?.bones['DEF-handR'];
  if(give?.left!=null&&!gentle){
    // Leo was left behind before contact. Glide from where the spoon was last drawn.
    if(give.from===undefined){give.from=shown?pivot.position.clone():null;give.scale=pivot.scale.x}
    const k=ease(house.time-give.left,0,.4);
    palmWorld(hand,from).sub(room.position);
    pivot.position.lerpVectors(give.from||from,from,k);
    pivot.position.y+=.08*Math.sin(Math.PI*k);
    pivot.scale.setScalar(T.MathUtils.lerp(give.from?give.scale:held,held,k));
  }else if(giver){
    leo.root.updateWorldMatrix(true,true);
    palmWorld(giver,to);
    const out=ease(age,.75,1.25)*(1-ease(age,1.75,reachEnd));
    if(!moving&&out>0){
      // Meet him halfway. His palm is the mark, a little short of it.
      wrist.copy(to);wrist.y-=.03;
      reach(ch,'R',wrist,out,elbow);
    }
    const pass=ease(age,1.15,takenAt);
    hand.updateWorldMatrix(true,false);
    palmWorld(hand,from);
    pivot.position.lerpVectors(to,from,pass).sub(room.position);
    pivot.scale.setScalar(held*ease(age,0,.4));
  }else{
    palmWorld(hand,pivot.position).sub(room.position);
    pivot.scale.setScalar(held);
  }
  pivot.quaternion.copy(turned);
  pivot.visible=true;
}
const takenAt=1.6,reachEnd=2.4,placeEnd=1.75;
