// A public, open-front shelter west of the Press. No new world object IDs.
// Collision, floor grading and rendering share the same local coordinates.
export const site={x:-5.15,z:-.03};
// The cedar settle runs along the right eave. Leave the centre aisle open.
export const settleBench={x:1.235,z:1.085,length:1.57,width:.746,y:.34};
const positions=new WeakMap();
export function parcel(world,tile){
  if(!world?.sites)return null;
  if(positions.has(world))return positions.get(world);
  const press=world.sites.find(s=>s.type==='relay'&&s.id===2);
  const pad=press?{x:press.door.x/tile+site.x,z:press.door.y/tile+site.z}:null;
  positions.set(world,pad);
  return pad;
}
export function onParcel(site,x,z,r=0){
  return !!site&&Math.abs(x-site.x)<2.23+r&&Math.abs(z-site.z)<1.58+r;
}
export function wayhouseSolid(site,x,z,r){
  if(!onParcel(site,x,z,r))return false;
  const u=Math.abs(x-site.x),v=z-site.z;
  // Low stone courses and bed platforms remain even in the ruin.
  const b=settleBench;
  if(Math.abs(x-site.x-b.x)<b.length/2+r&&Math.abs(v-b.z)<b.width/2+r)return true;
  return u>2.01-r||v< -1.37+r||(u>1.03-r&&v> -1.24-r&&v<.63+r)||
    (v>1.31-r&&u>1.75-r)||(u<.52+r&&v<-.87+r);
}
