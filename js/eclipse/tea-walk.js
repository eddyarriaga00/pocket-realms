// Approach the hook on the south face of the solid wayside lamp. Stay
// outside the post's .45 footprint plus the child's .25 collision radius.
export function teaRoute(x,z){
  const path=[],side=x<439.5?438.75:440.25;
  const add=(u,v)=>{
    const length=Math.hypot(u-x,v-z);
    if(length>.001)path.push({x:u,z:v});
    x=u;z=v;
  };
  if(z<211.20){
    if(z<=209.8&&Math.abs(x-439.5)<.70)add(side,209.75);
    add(side,211.24);
  }
  add(439.43,211.21);
  return path;
}

export function teaShot(w,x,z,wide){
  const p=Math.min(1,w.reach/.76),k=p*p*(3-2*p);
  return {id:'hang-tea',at:{x:439.5+(x-439.5)*.46,y:210.98+(z-210.98)*.44},
    dist:(wide?2.32:2.58)+Math.hypot(x-439.43,z-211.21)*.83-.55*k,
    y:1.14,yaw:1.3-.1*k,pitch:.16+.12*(1-k),gnd:1,low:1,snap:1};
}
