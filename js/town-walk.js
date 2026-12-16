// One distance-based loop shared by all main streets. Walk behind the
// curb furniture, pass in front of the food truck, and cross inside the
// corner lamps. Round bends once, not on every frame for every pedestrian.
const townLoop=(()=>{
  let points=[[-9.15,-3.05],[9.05,-3.05],[9.05,2.88],[5,2.88],[4,3.18],
    [2,3.18],[1,2.84],[-4.4,2.84],[-4.4,1.60],[-8.1,1.60],[-8.1,2.84],[-9.15,2.84]];
  for(let pass=0;pass<2;pass++){
    const smooth=[];
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i], [a,b]=points[(i+1)%points.length];
      const t=Math.min(.25,.4/Math.hypot(a-x,b-z));
      smooth.push([x+(a-x)*t,z+(b-z)*t],[a+(x-a)*t,b+(z-b)*t]);
    }
    points=smooth;
  }
  points.push([...points[0]]);
  points[0][2]=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1], b=points[i];
    b[2]=a[2]+Math.hypot(b[0]-a[0],b[1]-a[1]);
  }
  return points;
})();
export const townLoopLength=townLoop.at(-1)[2];
export function townWalk(w,s){
  s=((s%townLoopLength)+townLoopLength)%townLoopLength;
  let lo=0,hi=townLoop.length-1;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(townLoop[mid][2]<=s)lo=mid;else hi=mid;
  }
  const a=townLoop[lo],b=townLoop[hi],t=(s-a[2])/(b[2]-a[2]);
  w.x=w.ham.i+.5+a[0]+(b[0]-a[0])*t;
  w.z=w.ham.j+.5+a[1]+(b[1]-a[1])*t;
}
