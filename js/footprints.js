// Generated streets and room exits must agree on the spot in front of a facade.
export function buildingDoor(o, tile) {
  if (o.door) return o.door;
  const [, , w, h] = o.rect, f = o.face || 0;
  const reach = ((f & 1 ? w : h) / 2 + .7) * tile;
  return {x:o.x+[0,-1,0,1][f]*reach, y:o.y+[1,0,-1,0][f]*reach};
}

// Local coordinates in tiles. Match FURN and FACE_ROT in r3d/props.js.
// Test each solid part separately so the open side of a shelter stays usable.
function box(x, z, hw, hd, r) {
  const dx = Math.max(0, Math.abs(x) - hw), dz = Math.max(0, Math.abs(z) - hd);
  return dx * dx + dz * dz < r * r || (!dx && !dz);
}

export function objectHit(o, x, y, r, tile) {
  const dx = x - o.x, dy = y - o.y;
  if (o.type === 'block') return Math.abs(dx) < 8 + r * .8 && Math.abs(dy) < 8 + r * .6;
  if (o.type === 'car' || (o.type === 'stall' && o.truck)) {
    const yaw = o.truck ? (o.v ? .4 : -.3) : o.yaw || 0;
    const s = Math.sin(yaw), c = Math.cos(yaw);
    return box(dx*c - dy*s, dx*s + dy*c, .55*tile, (o.truck ? 1.22 : 1.05)*tile, r);
  }
  if (o.type === 'furn' && !o.piece) {
    const face = o.face || 0, sign = face >= 2 ? -1 : 1;
    const u = (face & 1 ? dy : dx)*sign/tile, v = (face & 1 ? -dx : dy)*sign/tile;
    const pad = r/tile;
    switch (o.kind) {
      case 'bus':
        return box(u,v+.48,1.18,.03,pad) || box(u-1.15,v+.05,.03,.46,pad) ||
          box(u+.3,v+.25,.6,.17,pad) || box(u+1.15,v-.38,.03,.03,pad) ||
          box(u+1.45,v-.35,.03,.03,pad);
      case 'bench': return box(u,v,.6,.17,pad);
      case 'vend': return box(u,v,.35,.27,pad);
      case 'bollards': return Math.hypot(Math.min(Math.abs(u),Math.abs(Math.abs(u)-.7)),v) < pad+.07;
    }
  }
  return dx*dx + (dy*1.4)**2 < (o.r+r)**2;
}

// These sites are placed separately from the world object grid. Index their
// solid parts once, independent of mesh loading, fog and camera direction.
export function siteIndex(stops, atms, roadside) {
  const cells = new Map();
  const key = (i,j) => j * 65536 + i;
  function part(q,u,v,hw,hd,yaw=q.yaw || 0) {
    const c=Math.cos(yaw), s=Math.sin(yaw);
    const x=q.x+u*c+v*s, z=(q.z ?? q.y)-u*s+v*c;
    const bound=Math.hypot(hw,hd);
    const shape={x,z,c,s,hw,hd};
    for(let j=Math.floor(z-bound);j<=z+bound;j++) for(let i=Math.floor(x-bound);i<=x+bound;i++){
      const id=key(i,j);
      if(!cells.has(id)) cells.set(id,[]);
      cells.get(id).push(shape);
    }
  }
  for(const q of stops){
    part(q,0,-.38,1,.03);
    part(q,0,-.2,.75,.16);
    part(q,1,-.15,.025,.25);
    part(q,-1.3,.35,.025,.025);
  }
  for(const q of atms) part(q,0,.05,.33,.3,Math.atan2(q.fx,q.fy));
  for(const q of roadside){
    if(q.kind==='hoop') part(q,0,-.55,.12,.12);
    if(q.kind!=='gas') continue;
    part(q,0,-2.6,1.6,.9);
    part(q,3.9,1.9,.15,.15);
    for(const side of [-1,1]){
      part(q,side,.2,.45,.25);
      part(q,side*2.2,.2,.11,.11);
    }
  }
  return (x,z,r)=>{
    for(let j=Math.floor(z-r);j<=z+r;j++) for(let i=Math.floor(x-r);i<=x+r;i++){
      const nearby=cells.get(key(i,j));
      if(!nearby) continue;
      for(const b of nearby){
        const dx=x-b.x, dz=z-b.z;
        if(box(dx*b.c-dz*b.s,dx*b.s+dz*b.c,b.hw,b.hd,r)) return true;
      }
    }
    return false;
  };
}
