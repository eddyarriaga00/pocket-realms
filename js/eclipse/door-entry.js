// The storm arrival at Elias's cottage: up to the latch, then one stride onto
// the mat. Only safe outdoor coordinates are checkpointed.
export const threshold={x:440.5,z:201.65};
const approach={x:440.5,z:202.15};
export const matStride=.38;
const pace=1.85,insidePace=1.1,latchHold=.12;

export const stormEntry=f=>!!(f?.campaign&&f.edition===1&&f.mode!=='hardcore'&&!f.done&&!f.away&&
  f.step===1&&(f.age??12)===12&&f.line==null&&f.seen?.measure);

function clear(blocked,a,b){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1));
  for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true;
}
// Null means something is in the way: the caller enters as it did before.
export function doorRoute(x,z,blocked){
  const from={x,z};
  if(Math.abs(x-threshold.x)>.6&&clear(blocked,from,approach)&&clear(blocked,approach,threshold))
    return [approach,threshold];
  return clear(blocked,from,threshold)?[threshold]:null;
}
export const newEntry=(path,inside=false)=>({path:[...path],inside,armed:false,hold:0,foot:inside?.3:0});

// A stick still held from the tap is ignored until it has been let go once.
export function yields(w,pushing){
  if(!pushing)w.armed=true;
  return w.armed&&pushing;
}
export function stepEntry(w,x,z,dt,angle){
  const p=w.path[0];
  // A reloaded hero faces out. Plant their feet until they have turned toward
  // the next mark, including a final turn toward the latch on a side approach.
  const yaw=p&&Math.hypot(p.x-x,p.z-z)>.01?Math.atan2(p.z-z,p.x-x):-Math.PI/2;
  if(angle!=null&&Math.cos(yaw-angle)<.65)return {x,z,moving:false,yaw,done:false,footfall:false};
  if(!p){
    w.hold+=dt;
    return {x,z,moving:false,yaw:-Math.PI/2,done:w.inside||w.hold>=latchHold,footfall:false};
  }
  const dx=p.x-x,dz=p.z-z,left=Math.hypot(dx,dz);
  const step=Math.min(left,(w.inside?insidePace:pace)*dt),k=left?step/left:1;
  if(step>=left)w.path.shift();
  w.foot+=step;
  const footfall=w.foot>.6;
  if(footfall)w.foot-=.6;
  return {x:x+dx*k,z:z+dz*k,moving:step>0,yaw,
    done:w.inside&&!w.path.length,footfall};
}
// Keep the camera on the same shoulder as the stride continues indoors.
export function doorShot(w,x,z){
  return w.inside?{id:'doorMat',at:{x,y:z-.6},yaw:.35,dist:3.9,pitch:.3,y:1.02,low:1,snap:1}:
    {id:'doorStep',at:{x:(x+threshold.x)/2,y:(z+threshold.z)/2-.3},yaw:.3,dist:4.6,pitch:.25,y:1,low:1};
}
