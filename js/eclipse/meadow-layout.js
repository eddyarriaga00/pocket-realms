// Positions in world tiles. The shelf faces south and the skep rests on a stone.
import {meadowStops} from './meadow-stops.js';
const {leanto,hollow}=meadowStops;
export const fork={x:436.74,z:255.4,w:.112,d:.112,h:1.68};
export const fences=[
  [hollow.x-1.91,hollow.z-1.15,1.04,-.29,5],
  [434.04,254.38,.3,-1.19,3],
  [438.94,256.7,1.12,.06,2]
];
export const meadowFootprints=[
  fork,
  {x:leanto.x,z:leanto.z-.37,w:1.44,d:.68,h:2.16},
  {x:hollow.x,z:hollow.z,w:.65,d:.49,h:1.02},
  {x:hollow.x+1.18,z:hollow.z-.66,w:.42,d:.42,h:1.2}
];
// Short sections approximate the sloping rails without closing off corners.
for(const [x,z,dx,dz,n] of fences)for(let j=0;j<n-1;j++){
  meadowFootprints.push({x:x+(j+.5)*dx,z:z+(j+.5)*dz,w:Math.abs(dx)*.5+.065,d:Math.abs(dz)*.5+.065,h:.8,rail:true});
}
export function meadowSolid(x,z,r){
  if(x<430||x>451||z<245||z>258)return false;
  for(let j=0;j<meadowFootprints.length;j++){
    const p=meadowFootprints[j];
    if(Math.abs(x-p.x)<p.w+r&&Math.abs(z-p.z)<p.d+r)return true;
  }
  return false;
}
// Follow a line of worn stepping stones. Keep the middle of the road and the
// cricket circles clear. A tile lookup keeps grass placement off the paths.
export const meadowWalks=[
  [[437.1,257.3],[436.3,256.4],[434.1,255.6],[432.6,254.25]],
  [[437.1,257.3],[439.5,253.7],[445.7,253.3],[447.25,249.36]],
  [[432.6,254.25],[429.42,254.59],[429.4,251.1],[431.35,247.2]]
];
const marks=new Map();
export function walkPoint([a,b,c,d],u){
  const v=1-u;
  return [0,1].map(k=>v*v*v*a[k]+3*u*v*v*b[k]+3*u*u*v*c[k]+u*u*u*d[k]);
}
for(const walk of meadowWalks)for(let j=0;j<=32;j++){
  const p=walkPoint(walk,j/32);
  for(let i=Math.floor(p[0]-.48);i<=p[0]+.48;i++)
    for(let k=Math.floor(p[1]-.48);k<=p[1]+.48;k++){
      const key=i+512*k;
      if(!marks.has(key))marks.set(key,[]);
      marks.get(key).push(p);
    }
}
export function meadowLane(x,z,r=.37){
  if(z<246||z>258||x<429||x>450)return false;
  if(meadowSolid(x,z,.19))return true;
  const points=marks.get(Math.floor(x)+512*Math.floor(z));
  if(points)for(let j=0;j<points.length;j++){
    const p=points[j];
    if((x-p[0])**2+(z-p[1])**2<r*r)return true;
  }
  return false;
}
export function meadowClutter(o){
  if(o.x<429*16||o.x>451*16||o.y<245*16||o.y>259*16)return false;
  const x=o.x/16,z=o.y/16;
  if(o.type==='tree')return meadowSolid(x,z,1.18)||meadowLane(x,z,.48);
  return (o.type==='rock'||o.type==='bush')&&meadowSolid(x,z,.34);
}
