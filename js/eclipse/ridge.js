// Follow the existing ride waypoints. The shoulders fall away before the
// stream, the cottage rail and the wet sand at the burned ferry.
function smooth(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
export function deerPath(x){
  if(x<451.6)return 205.6+(x-444)*3/7.6;
  if(x<461.6)return 208.6+(x-451.6)*.16;
  return 210.2+(x-461.6)*7/10.6;
}
export function headland(x,z){
  if(x<=446||x>=472||z<=189||z>=222)return 0;
  const d=z-deerPath(x);
  const crest=smooth((x-446)/13)*smooth((472-x)/11);
  const bluff=smooth((z-189)/12)*smooth((222-z)/9);
  return crest*bluff*(3.65+1.7*smooth((-d-1)/6));
}

// Measure rise in the direction of travel, not the steepest face nearby.
// A traverse stays fast. A descent never pushes the player downhill.
export function hillPace(ground,x,z,dx,dz,mounted){
  const len=Math.hypot(dx,dz);
  if(len<.001)return 1;
  const k=8/len;
  const grade=ground(x+dx*k,z+dz*k)-ground(x-dx*k,z-dz*k);
  return 1-(mounted?.21:.29)*smooth((grade-.065)/.48)-.09*smooth((-grade-.27)/.42);
}

// Gull Rock. The chalk seam and the player's grip follow the same fault.
export const crag={x:458,z:206,height:6.4};
export const seam=u=>.57*Math.sin(u*6.283185)*Math.sin(u*Math.PI);
export function rockHit(x,z,r){
  return Math.abs(x-crag.x)<2.55+r&&z<crag.z+.09+r&&z>crag.z-3.6-r;
}
export function onApron(x,z){
  return Math.abs(x-crag.x)<1.65&&z>=crag.z&&z<crag.z+2.4;
}
export function climbStep(k,input,dt){
  const speed=Math.abs(input)<.16?0:Math.sign(input)*Math.min(1,Math.abs(input));
  k.u=Math.max(0,Math.min(1,k.u+speed*dt/(speed>0?5.2:4.2)));
  const pull=smooth((k.u-.86)/.14);
  k.x=crag.x+seam(k.u);
  k.z=crag.z+.43-1.31*pull;
  k.h=crag.height*Math.min(1,k.u/.93)+.17*Math.sin(pull*Math.PI);
  k.top=k.u===1;
  return !k.u&&speed<0;
}
