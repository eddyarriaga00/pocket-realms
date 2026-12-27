// The twelve-year-old's walk to the lip of the spring before the first fill.
export const springLip={x:442.42,z:213.2};
export const springStep=f=>!!(f?.campaign&&f.edition===1&&f.mode!=='hardcore'&&!f.done&&
  f.dawn&&f.step===5&&f.age===12);
// The lip is inside the spring's square footprint. This narrow step stays open
// for the whole chapter step, so a save made there reloads in place.
export const onSpringStep=(x,z)=>x<=springLip.x+.01&&Math.abs(z-springLip.z)<=.3;

const CELL=.25,SPAN=20;
function straight(a,b,clear){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.01));
  for(let i=1;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true;
}
// Search outwards from the lip on a fine grid. Returns the corners to walk,
// or null when the child cannot get there on foot from where they stand.
export function springRoute(x,z,clear){
  const from={x,z};
  if(Math.max(Math.abs(x-springLip.x),Math.abs(z-springLip.z))>SPAN*CELL||
    !clear(x,z)||!clear(springLip.x,springLip.z))return null;
  if(straight(from,springLip,clear))return [{...springLip}];
  // A normal Fill only needs the corners of the stone curb. Approach the
  // last step straight on. Search locally only if something else blocks it.
  const approach={x:442.05,z:213.2};
  if(clear(approach.x,approach.z)&&straight(approach,springLip,clear)){
    for(const side of [z<213.2?-1:1,z<213.2?1:-1]){
      const west={x:approach.x,z:213.2+side*1.34},east={x:444.74,z:west.z};
      const points=[east,west,approach];
      for(let i=2;i>=0;i--){
        if(straight(from,points[i],clear))return [...points.slice(i),{...springLip}];
        if(!i||!straight(points[i-1],points[i],clear))break;
      }
    }
  }
  const node=(i,j)=>({i,j,x:springLip.x+i*CELL,z:springLip.z+j*CELL,next:null});
  const queue=[node(0,0)],seen=new Set(['0,0']);
  for(let head=0;head<queue.length;head++){
    const at=queue[head];
    if(Math.hypot(at.x-x,at.z-z)<=CELL*1.5&&straight(from,at,clear)){
      const points=[];
      for(let p=at;p;p=p.next)points.push({x:p.x,z:p.z});
      const path=[];
      // Drop grid corners the child can cut across without touching a prop.
      for(let here=from,k=0;k<points.length;k++){
        let far=points.length-1;
        while(far>k&&!straight(here,points[far],clear))far--;
        here=points[far];path.push(here);k=far;
      }
      return path;
    }
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const i=at.i+di,j=at.j+dj,key=i+','+j;
      if(Math.abs(i)>SPAN||Math.abs(j)>SPAN||seen.has(key))continue;
      const to=node(i,j);
      if(!straight(at,to,clear))continue;
      seen.add(key);to.next=at;queue.push(to);
    }
  }
  return null;
}

export function springWalkShot(x,z,wide,seconds=0){
  const t=Math.min(1,seconds/.54),raise=t*t*(3-2*t);
  return {id:'spring-walk',action:'springWalk',raise,at:{x:(x+442.82)/2+.2*raise,y:(z+springLip.z)/2},
    dist:2.65+Math.hypot(x-springLip.x,z-springLip.z)*(wide ? .6 : .74),
    y:.62-.09*raise,yaw:-.49,pitch:.31,gnd:1,low:1,snap:1};
}
