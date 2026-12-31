// Walk straight through an openable door: the geometry and the short stride over
// the sill. Tiles, measured from the building centre. Story revisits use the door itself as origin.
export const walkable=(o,f)=>!!f?.campaign&&!!o&&(o.type==='relay'||o.type==='lodging'&&(!!o.village||
  f.away&&!f.done&&o.ward!==undefined&&(o.id==='keeperHome'||o.id==='washHome')));
// lodgingAt already checks the ward, the ruined cottage and chapter access.
// In the Arlens' east-facing opening the approach is west, not north.
const east=o=>o.id==='washHome';

// plane: how close to the front wall the walk takes over. sill: where the room takes over.
export const doorShape=o=>o.type==='relay'?{plane:1.95,sill:1.45}:{plane:2.22,sill:1.75};
export const doorHalf=.7;
const stride=3.2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Stick or keys in world axes: 1 heads in, -1 turns away, 0 is rest or a slight wobble.
export function heading(ix,iy,o){
  const m=Math.hypot(ix,iy);
  if(m<.3)return 0;
  const north=-(o&&east(o)?ix:iy)/m;
  return north>.72?1:north<.4?-1:0;
}
// The leaf opens for someone facing it on the path.
export function approaching(o,t,x,z,angle){
  const dx=x-o.x/t,dz=z-o.y/t;
  if(o.ward!==undefined)return east(o)
    ?Math.abs(dz)<1&&dx>-.72&&dx<1.48&&Math.cos(angle)<-.64
    :Math.abs(dx)<1&&dz>-.54&&dz<1.48&&Math.sin(angle)<-.64;
  return Math.abs(dx)<1.5&&dz>doorShape(o).sill&&dz<3.6&&Math.sin(angle)<-.6;
}
export function atThreshold(o,t,x,z){
  const dx=x-o.x/t,dz=z-o.y/t,{plane,sill}=doorShape(o);
  if(o.ward!==undefined)return east(o)
    ?Math.abs(dz)<doorHalf&&dx<=-.16&&dx>-.63
    :Math.abs(dx)<doorHalf&&dz<=.03&&dz>-.44;
  return Math.abs(dx)<doorHalf&&dz<=plane&&dz>sill;
}
// u runs from the clear spot outside (0) to the sill (1), in either direction.
export function newStride(o,t,x,z,inward){
  if(o.ward!==undefined){
    const to=east(o)?{x:o.x/t-.68,z:o.y/t}:{x:o.x/t,z:o.y/t-.51};
    return {from:{x,z},to,side:east(o),u:inward?0:1,goal:inward?1:0};
  }
  const cx=o.x/t;
  return {from:{x,z},to:{x:cx+clamp(x-cx,-.3,.3),z:o.y/t+doorShape(o).sill},u:inward?0:1,goal:inward?1:0};
}
export function stepStride(w,dt,way){
  if(way)w.goal=way>0?1:0;
  const dx=w.to.x-w.from.x,dz=w.to.z-w.from.z;
  w.u=clamp(w.u+(w.goal?1:-1)*dt*stride/Math.max(.05,Math.hypot(dx,dz)),0,1);
  return {x:w.from.x+dx*w.u,z:w.from.z+dz*w.u,yaw:w.side?(w.goal?Math.PI:0):w.goal?-Math.PI/2:Math.PI/2,
    done:w.goal&&w.u===1?'in':!w.goal&&w.u===0?'out':null};
}
