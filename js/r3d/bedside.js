// A temporary path on the render clock. Never move a pet's saved waiting
// point, interrupt a cottage routine or change which companion follows.
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function bedside(bed,actor,x,z,cat,equipped=false){
  const guests=bed.guests??=new Map();
  let g=guests.get(actor);
  if(!g){
    const dx=bed.x+bed.side*(bed.width/2+(equipped?.95:.48));
    const dz=bed.z+(equipped?-.48:cat?.33:bed.length/2-.3);
    // Round the supper table on the hearth side of the rug.
    const bend=bed.inside&&z>bed.z+1.95;
    const via=bend?{x:bed.x+4.41,z:bed.z+1.52}:null;
    g={...pathAroundBed(bed,{x,z},{x:dx,z:dz},.22,via),pose:{}};
    guests.set(actor,g);
  }
  const t=bed.t,delay=cat?.23:0;
  const u=ease((t-.12-delay)/2.15)*(1-ease((t-5.22+delay)/1.74));
  let dist=u*g.length,leg=g.legs[0];
  for(let i=1;i<g.legs.length&&dist>leg.d;i++) {
    dist-=leg.d;
    leg=g.legs[i];
  }
  const p=g.pose,k=leg.d?Math.min(1,dist/leg.d):1;
  p.x=leg.q.x+(leg.p.x-leg.q.x)*k;
  p.z=leg.q.z+(leg.p.z-leg.q.z)*k;
  p.sleep=t>2.42+delay&&t<4.82-delay;
  p.sit=!p.sleep&&t>2.12+delay&&t<5.22-delay;
  p.yaw=p.sleep||p.sit?Math.atan2(bed.x-p.x,bed.z-p.z):undefined;
  return p;
}

// Does the walk from p to q pass over the box of half-size w by l?
export function overBed(bed,p,q,w,l){
  let from=0,to=1;
  for(const [start,step,half] of [[p.x-bed.x,q.x-p.x,w],[p.z-bed.z,q.z-p.z,l]]){
    if(Math.abs(step)<1e-9){if(Math.abs(start)>=half)return false;continue}
    const a=(-half-start)/step,b=(half-start)/step;
    from=Math.max(from,Math.min(a,b));to=Math.min(to,Math.max(a,b));
  }
  return to-from>1e-6;
}

// Shared by the hero and pets. Compute the route just once per actor.
export function pathAroundBed(bed,from,end,body,via){
  const w=bed.width/2+body,l=bed.length/2+body;
  // Someone already against the frame gets a tighter margin on the first leg,
  // and only someone over the mattress steps off its nearest side first.
  const origin=via||from;
  const dx=origin.x-bed.x,dz=origin.z-bed.z,clear=Math.max(Math.abs(dx)-bed.width/2,Math.abs(dz)-bed.length/2);
  const near=Math.max(0,Math.min(clear-.005,body));
  let start=origin;
  if(clear<=0){
    const out=[{x:bed.x+w,z:origin.z},{x:bed.x-w,z:origin.z},{x:origin.x,z:bed.z+l},{x:origin.x,z:bed.z-l}];
    start=out.reduce((a,b)=>Math.hypot(a.x-origin.x,a.z-origin.z)<=Math.hypot(b.x-origin.x,b.z-origin.z)?a:b);
  }
  const nodes=[start,end];
  // A pillow usually stands against a wall, so going round that end costs extra.
  for(const x of [-1,1])for(const z of [-1,1])
    nodes.push({x:bed.x+x*(bed.width/2+.35),z:bed.z+z*(bed.length/2+.35),cost:z<0?3:0});
  const cost=nodes.map((_,i)=>i?Infinity:0),back=[],done=new Set();
  while(!done.has(1)){
    let i=-1;
    for(let j=0;j<nodes.length;j++)if(!done.has(j)&&(i<0||cost[j]<cost[i]))i=j;
    if(cost[i]===Infinity)break;
    done.add(i);
    for(let j=0;j<nodes.length;j++){
      const pad=i||clear<=0?body:near;
      if(done.has(j)||overBed(bed,nodes[i],nodes[j],bed.width/2+pad,bed.length/2+pad))continue;
      const d=cost[i]+Math.hypot(nodes[j].x-nodes[i].x,nodes[j].z-nodes[i].z)+(nodes[j].cost||0);
      if(d<cost[j]){cost[j]=d;back[j]=i}
    }
  }
  const points=[end];
  for(let i=back[1];i!==undefined;i=back[i])points.unshift(nodes[i]);
  if(points.length===1)points.unshift(start);
  if(start!==origin)points.unshift(origin);
  if(via)points.unshift(from);
  let length=0;
  const legs=points.slice(1).map((p,i)=>{
    const q=points[i],d=Math.hypot(p.x-q.x,p.z-q.z);length+=d;
    return {q,p,d};
  }).filter(leg=>leg.d>1e-6);
  return {legs:legs.length?legs:[{q:end,p:end,d:0}],length};
}
