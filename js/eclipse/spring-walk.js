// Short story walks to the spring, fork, landing and cottage on the age-twelve shore road.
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
export function springRoute(x,z,clear,goal=springLip){
  const from={x,z};
  if(Math.max(Math.abs(x-goal.x),Math.abs(z-goal.z))>SPAN*CELL||
    !clear(x,z)||!clear(goal.x,goal.z))return null;
  if(straight(from,goal,clear))return [{...goal}];
  // A normal Fill only needs the corners of the stone curb. Approach the
  // last step straight on. Search locally only if something else blocks it.
  const approach={x:442.05,z:213.2};
  if(goal===springLip&&clear(approach.x,approach.z)&&straight(approach,springLip,clear)){
    for(const side of [z<213.2?-1:1,z<213.2?1:-1]){
      const west={x:approach.x,z:213.2+side*1.34},east={x:444.74,z:west.z};
      const points=[east,west,approach];
      for(let i=2;i>=0;i--){
        if(straight(from,points[i],clear))return [...points.slice(i),{...springLip}];
        if(!i||!straight(points[i-1],points[i],clear))break;
      }
    }
  }
  const node=(i,j)=>({i,j,x:goal.x+i*CELL,z:goal.z+j*CELL,next:null});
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

// The age-twelve stop at the fork: where the child stands to take Elena's cloth.
export const branchMark={x:461.936,z:209.894};
export const branchFace=Math.atan2(209.64-branchMark.z,462.23-branchMark.x);
export const shoreFace=Math.PI/4;

export function branchFrame(wide,top=false){
  return {at:{x:462.02,y:209.62},yaw:.69,pitch:.17,dist:wide?2.6:2.58,y:wide?(top?1.09:.9):.95};
}
export function branchWalkShot(x,z,wide,top=false){
  const end=branchFrame(wide,top),far=Math.hypot(x-branchMark.x,z-branchMark.z),k=Math.min(1,far/1.5);
  return {...end,id:'branch-walk',action:'branchWalk',
    at:{x:end.at.x+((x+462.23)/2-end.at.x)*k,y:end.at.y+((z+209.64)/2-end.at.y)*k},
    dist:end.dist+far*(wide?.5:.65)};
}
// Keep both feet on the dry side of the water tile at z=218, including
// when a cold load checks the player's full collision radius.
export const shoreMark={x:472.722,z:217.60};
export const shoreYaw=1.91;
// The top tread stands proud of the sand. Ease onto it instead of popping up.
export function shoreLift(x,z){
  const u=Math.max(0,Math.min(1,(.5-Math.hypot(x-shoreMark.x,z-shoreMark.z))/.35));
  return .075*u*u*(3-2*u);
}
// Both sides of the first subtitle share the same lens and target.
export const shoreView={x:473.78,z:217.495,yaw:-1.07,dist:4.81,pitch:.51,y:-.11,fitAspect:.68};
export function shoreWalkShot(x,z,wide){
  const far=Math.hypot(x-shoreMark.x,z-shoreMark.z);
  const t=Math.min(1,far/1.65),k=t*t*(3-2*t),v=shoreView;
  return {id:'shore-walk',action:'shoreWalk',retreat:k,
    at:{x:v.x+((x+473.14)/2-v.x)*k,y:v.z+((z+217.405)/2-v.z)*k},
    dist:v.dist+((wide?3.4:3.9)+far*(wide?.55:.7)-v.dist)*k,
    y:v.y+(.4-v.y)*k,yaw:v.yaw,pitch:v.pitch+(.46-v.pitch)*k,
    fitAspect:v.fitAspect,low:1,snap:1};
}
// Settle, take the cloth, let it go, then turn to the shore. Visible seconds.
export function branchGesture(seconds,still=false){
  if(still)return {hold:1,draw:0,turn:0};
  const rise=(a,b)=>{
    const u=Math.max(0,Math.min(1,(seconds-a)/(b-a)));
    return u*u*(3-2*u);
  };
  return {hold:rise(.6,1.5)*(1-rise(2.8,3.55)),draw:rise(1.7,2.35),turn:rise(3.55,4.65)};
}

// Come around the packing bench to the cottage side of it. When a player
// starts on the bench footprint itself, lay out the cloth on the next shot.
export const packMark={x:440.5,z:202.6};
export const besideBench=(x,z)=>Math.abs(x-packMark.x)>.444||Math.abs(z-packMark.z-.224)>.203;
export function packWalkShot(x,z,wide,top,bench){
  const dx=x-packMark.x,dz=z-packMark.z;
  return {id:'pack-walk',action:'packWalk',bench,at:{x:packMark.x+dx*.5,y:packMark.z+dz*.5},
    dist:(wide?3.36:2.85)+Math.hypot(dx,dz)*.7,
    y:top?1.12:.42,yaw:-.32,pitch:.24,gnd:1,low:1,snap:1};
}
