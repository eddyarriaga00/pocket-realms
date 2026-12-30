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

// The same seed and scale drive the visible instance and the solid core.
// Branches, roots and loose chips should not snag someone passing a trunk.
export const natureSeed=(x,y)=>{
  const s=Math.sin(x*12.9898+y*78.233)*43758.5453;
  return s-Math.floor(s);
};
export const deadPine=o=>!o.oak&&!o.kind&&!o.charred&&!o.snowy&&natureSeed(o.y+31,o.x+7)<.085;
export const treeScale=(o,seed,dead)=>((o.oak ? .8 : .7)+seed*.4)*(dead?1.7:natureSeed(o.y+11,o.x+3)>.86?1.42:1);
export const rockScale=seed=>.55+seed*.45;

// Natural instances are stationary. Cache by object, independent of streamed meshes.
const cores=new WeakMap();
function natureHit(o,x,y,r,tile,firstFloor){
  const dx=x-o.x,dz=y-o.y;
  if(Math.abs(dx)>tile+r||Math.abs(dz)>tile+r)return false;
  let size=cores.get(o);
  if(size===undefined){
    const seed=natureSeed(o.x,o.y);
    if(o.type==='rock')size=rockScale(seed)*(o.basalt ? .53 : o.ore ? .56 : .66);
    else if(o.type==='tree')size=treeScale(o,seed,firstFloor&&deadPine(o))*(o.oak ? .30 : .26);
    else size=(.6+seed*.2)*.36;
    cores.set(o,size);
  }
  return dx*dx+dz*dz<(tile*size+r)**2;
}

// Solid parts of built pieces and plaza landmarks, in tiles from the drawn centre:
// [x, z, half width, half depth]. Sizes include the model scale in world3d.
const whole=[[0,0,.5,.5]], rail=[[0,0,.5,.07]];
const posts=(a,h)=>[[-a,-a],[a,-a],[-a,a],[a,a]].map(([x,z])=>[x,z,h,h]);
// The leaf swings clear, but the two uprights stay in place.
const jambs=[[-.435,0,.07,.08],[.435,0,.07,.08]];
const BUILT={wall:whole,swall:whole,window:whole,door:[[0,0,.5,.09]],fence:rail,fgate:rail,
  torch:[[0,0,.09,.09]],lamp:[[0,0,.11,.11]],chest:[[0,0,.27,.18]],furnace:[[0,0,.38,.38]],
  statue:[[0,0,.29,.29]],plant:[[0,0,.13,.13]],sign:[[0,0,.25,.07]],banner:[[0,-.36,.25,.04]],
  trophyH:[[0,-.22,.19,.16]],trophyS:[[0,-.22,.19,.16]],pelt:[]};
// The story's timber and stone, then the modern city's steel.
const STORY={shrine:[[0,0,.45,.45],...posts(.61,.11)],gate:[[-1,0,.31,.33],[1,0,.31,.33]],
  bell:[[0,0,.57,.15]],qboard:[[0,0,.68,.12]]};
const CITY={shrine:[[0,0,.45,.45],...posts(.69,.07)],gate:[[-1.1,0,.3,.37],[1.1,0,.3,.37]],
  bell:[[0,0,.18,.18]],qboard:[[0,0,.44,.2]]};

// Undefined means the object keeps its ordinary footprint.
export function partsHit(o, x, y, r, tile, modern, turned, firstFloor=true) {
  if(o.type==='tree'||o.type==='rock'||o.type==='bush')return natureHit(o,x,y,r,tile,firstFloor);
  if(o.type==='well'){
    const radius=(o.fountain?1.23:.51)*tile+r;
    return (x-o.x)**2+(y-o.y)**2<radius*radius;
  }
  const open=o.open&&(o.piece==='door'||o.piece==='fgate');
  const parts=open?jambs:o.piece?BUILT[o.piece]:(modern?CITY:STORY)[o.type];
  if(!Array.isArray(parts))return;
  let u=(x-(o.piece?(Math.floor(o.x/tile)+.5)*tile:o.x))/tile;
  let v=(y-(o.piece?(Math.floor(o.y/tile)+.5)*tile:o.y))/tile;
  const pad=r/tile;
  if(o.piece==='door'||o.piece==='fence'||o.piece==='fgate'){
    if(Math.abs(u)>.51+pad||Math.abs(v)>.51+pad)return false;
    if(turned?.(o)){const tmp=u;u=v;v=tmp}
  }
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    if(box(u-p[0],v-p[1],p[2],p[3],pad))return true;
  }
  return false;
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
