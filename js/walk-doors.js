// Walk straight through an openable door: the geometry and the short stride over
// the sill. Tiles, measured from the building centre. Story revisits use the door itself as origin.
export const walkable=(o,f)=>!!f?.campaign&&!!o&&(o.type==='relay'||
  o.type==='lodging'&&(!!o.village||o.ward!==undefined&&!!(f.away||f.done)));
// The four story doors. n points out of the wall; plane, edge and sill are
// distances along it from the door. turn is the camera swing on the way in.
const facades={
  keeperHome:{nx:0,nz:1,plane:-.1,edge:-.72,sill:-.95,turn:0},
  washHome:{nx:1,nz:0,plane:-.16,edge:-.63,sill:-.68,turn:-Math.PI/2},
  herbHall:{nx:-1,nz:0,plane:-.16,edge:-.63,sill:-.68,turn:Math.PI/2},
  // The college front sits further back than the cottage's.
  starHall:{nx:0,nz:1,plane:-.33,edge:-.8,sill:-.87,turn:0}
};
const south={nx:0,nz:1,turn:0};
const facade=o=>o?.ward!==undefined?facades[o.id]:null;
export const doorTurnFor=o=>facade(o)?.turn||0;
// A clear spot just outside, for story rooms whose saved return is elsewhere.
export function outside(o,t){
  const d=facades[o.id],a=(d.plane+.32)*t;
  return {x:o.x+d.nx*a,y:o.y+d.nz*a};
}

// plane: how close to the front wall the walk takes over. sill: where the room takes over.
export const doorShape=o=>o.type==='relay'?{plane:1.95,sill:1.45}:{plane:2.22,sill:1.75};
export const doorHalf=.7;
const stride=3.2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Stick or keys in world axes: 1 heads in, -1 turns away, 0 is rest or a slight wobble.
export function heading(ix,iy,o){
  const m=Math.hypot(ix,iy);
  if(m<.3)return 0;
  const {nx,nz}=facade(o)||south,into=-(ix*nx+iy*nz)/m;
  return into>.72?1:into<.4?-1:0;
}
// Distance out from the wall, and sideways from the door.
function local(d,o,t,x,z){
  const dx=x-o.x/t,dz=z-o.y/t;
  return {a:dx*d.nx+dz*d.nz,b:dx*d.nz-dz*d.nx};
}
// The leaf opens for someone facing it on the path.
export function approaching(o,t,x,z,angle){
  const d=facade(o);
  if(d){
    const {a,b}=local(d,o,t,x,z);
    return Math.abs(b)<1&&a>d.edge-.1&&a<1.48&&Math.cos(angle)*d.nx+Math.sin(angle)*d.nz<-.64;
  }
  const dx=x-o.x/t,dz=z-o.y/t;
  return Math.abs(dx)<1.5&&dz>doorShape(o).sill&&dz<3.6&&Math.sin(angle)<-.6;
}
export function atThreshold(o,t,x,z){
  const d=facade(o);
  if(d){
    const {a,b}=local(d,o,t,x,z);
    return Math.abs(b)<doorHalf&&a<=d.plane&&a>d.edge;
  }
  const dx=x-o.x/t,dz=z-o.y/t,{plane,sill}=doorShape(o);
  return Math.abs(dx)<doorHalf&&dz<=plane&&dz>sill;
}
// u runs from the clear spot outside (0) to the sill (1), in either direction.
export function newStride(o,t,x,z,inward){
  const d=facade(o),n=d||south,cx=o.x/t;
  const to=d?{x:cx+d.nx*d.sill,z:o.y/t+d.nz*d.sill}:
    {x:cx+clamp(x-cx,-.3,.3),z:o.y/t+doorShape(o).sill};
  return {from:{x,z},to,yawIn:Math.atan2(0-n.nz,0-n.nx),yawOut:Math.atan2(n.nz,n.nx),
    u:inward?0:1,goal:inward?1:0};
}
export function stepStride(w,dt,way){
  if(way)w.goal=way>0?1:0;
  // A tap beside the cottage crosses the porch first. Reversing the
  // stick retraces the same path, including the bend before the frame.
  const {from,to,via}=w,mid=via||from;
  const first=via?Math.hypot(mid.x-from.x,mid.z-from.z):0;
  const last=Math.hypot(to.x-mid.x,to.z-mid.z),length=first+last;
  w.u=clamp(w.u+(w.goal?1:-1)*dt*stride/Math.max(.05,length),0,1);
  const at=w.u*length,approach=at<first;
  const a=approach?from:mid,b=approach?mid:to;
  const k=approach?at/first:last?(at-first)/last:1;
  const yaw=approach?Math.atan2(b.z-a.z,b.x-a.x)+(w.goal?0:Math.PI):w.goal?w.yawIn:w.yawOut;
  return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw,
    done:w.goal&&w.u===1?'in':!w.goal&&w.u===0?'out':null};
}
