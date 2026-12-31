// Storm-night marks in cottage tiles. Nothing here is saved.
import {newEntry,stepEntry} from './door-entry.js';

// Where the farewell knock poses the child, and where Elias holds the split.
export const sillMark={x:10,z:.77};
export const sealMark={x:6.94,z:4.26};
const crack={x:6.91,z:4.38};
export const sealYaw=Math.atan2(crack.x-sealMark.x,crack.z-sealMark.z);

// The firewood under the window is scenery with no collision. Go round it.
export const firewood={x0:9.09,x1:9.75,z0:1.3,z1:1.8};
const rounds=[[],[{x:8.88,z:1.08}],[{x:10,z:1.95}]];
function crosses(a,b){
  for(let i=0;i<=40;i++){
    const x=a.x+(b.x-a.x)*i/40,z=a.z+(b.z-a.z)*i/40;
    if(x>firewood.x0-.07&&x<firewood.x1+.07&&z>firewood.z0-.07&&z<firewood.z1+.07)return true;
  }
  return false;
}
const length=path=>path.slice(1).reduce((d,p,i)=>d+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);
// Turn, walk from the latch to the sill, face the window and settle.
export function newSillWalk(x,z){
  const paths=rounds.map(via=>[{x,z},...via,{...sillMark}]);
  const open=paths.filter(path=>path.slice(1).every((p,i)=>!crosses(path[i],p)));
  const path=open.sort((a,b)=>length(a)-length(b))[0]||paths[0];
  return newEntry(path.slice(1));
}
export const stepSillWalk=stepEntry;

// Returns true while Elias is still on their way. A child in the path is never
// walked through: Elias braces where they stand and finishes once it is clear.
export function walkToSeal(a,dt,x,z){
  const dx=sealMark.x-a.x,dz=sealMark.z-a.z,d=Math.hypot(dx,dz);
  if(d<1e-6){a.yaw=sealYaw;return false}
  const step=Math.min(d,dt*1.08),nx=a.x+dx*step/d,nz=a.z+dz*step/d;
  const near=Math.hypot(nx-x,nz-z);
  if(near<.65&&near<Math.hypot(a.x-x,a.z-z)){a.yaw=Math.atan2(crack.x-a.x,crack.z-a.z);return false}
  a.x=nx;a.z=nz;a.yaw=Math.atan2(dx,dz);
  return true;
}
