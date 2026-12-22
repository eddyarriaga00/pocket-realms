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
