// Coordinates are map tiles, with south positive. The world renderer uses +Z for south.
export function driveInput(c, x, y, pads, dt, sensitivity) {
  const speed = Math.abs(c.v);
  // A physical pedal takes priority over accidental vertical thumb motion.
  const raw = pads.brake ? -1 : pads.gas || pads.boost ? 1 : -y;
  let throttle = Math.abs(raw) < 0.14 ? 0 : raw;
  if (throttle < 0 && c.v > 4) c.reverseWait = 0.28;
  if (throttle >= 0) c.reverseWait = 0;
  if (c.reverseWait && c.v <= 4) {
    c.reverseWait = Math.max(0, c.reverseWait - dt);
    throttle = 0;
  }
  const axis = Math.max(0, (Math.abs(x) - 0.075) / 0.925);
  const target = Math.sign(x) * Math.min(1, axis ** 1.3 * sensitivity);
  const response = !target || target * c.steer < 0 ? 15 : 11 - 4 * Math.min(1, speed / c.max);
  c.steer += (target - c.steer) * (1 - Math.exp(-response * dt));
  return throttle;
}

// Advance along the local part of a route, never jump across a distant hairpin.
export function advanceRoute(path, x, y, tolerance) {
  let best = Infinity, index = 0;
  for (let i = 1; i < Math.min(path.length, 16); i++) {
    const [a,b] = path[i-1], dx = path[i][0]-a, dy = path[i][1]-b;
    const u = Math.min(1, Math.max(0, ((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy || 1)));
    const d = Math.hypot(x-a-u*dx, y-b-u*dy);
    if (d < best) { best = d; index = i-1 + (u > 0.94 ? 1 : 0); }
  }
  if (best > tolerance) return false;
  path.splice(0, Math.min(index, path.length-2));
  return true;
}

// Sample across several smoothed tiles so a rounded corner still produces a turn.
export function nextTurn(path, x, y) {
  let distance = 0, prev = [x,y], best = null;
  for (let i = 1; i < path.length-1; i++) {
    const p = path[i], a = path[Math.max(0,i-3)], b = path[Math.min(path.length-1,i+3)];
    distance += Math.hypot(p[0]-prev[0], p[1]-prev[1]);
    prev = p;
    if (best && distance > best.d + 2.5) break;
    const h = Math.atan2(b[1]-p[1], b[0]-p[0]);
    const delta = h - Math.atan2(p[1]-a[1],p[0]-a[0]);
    const angle = Math.atan2(Math.sin(delta),Math.cos(delta));
    if (Math.abs(angle) > (best?.angle ?? 0.56) && distance > 0.35)
      best = { dir: angle > 0 ? 'right' : 'left', d: distance, sharp: Math.abs(angle)>2.2,
        angle: Math.abs(angle), x:p[0]+3*Math.cos(h), y:p[1]+3*Math.sin(h) };
  }
  return best;
}

// Nominal speeds in tiles/second. State comes from the active vehicle/ability,
// never from instantaneous velocity (a stopped car is still driving).
const modes = {
  Walk: [4,1.05], Drive:[10,1.65], Bike:[12,1.4], Ride:[6.6,1.2],
  Skate:[6,1.15], Fly:[13,2], Glide:[8,2], Boat:[9,1.4], Swim:[2,1],
  Transit:[9,2]
};
export function travelMode(p,skate=false,transit=false) {
  if (transit) return 'Transit';
  if (p.car?.air || p.pk?.mode==='fly') return 'Fly';
  if (p.pk?.mode==='glide') return 'Glide';
  if (p.car?.boat) return 'Boat';
  if (p.car) return p.car.bike ? 'Bike' : 'Drive';
  return p.swim ? 'Swim' : p.riding ? 'Ride' : skate ? 'Skate' : 'Walk';
}
export const directMode = m => ['Fly','Glide','Transit'].includes(m);
export const routeTolerance = m => modes[m][1];
export const etaSeconds = (mode,len) => Math.max(1,Math.round(len/modes[mode][0]));
// A vehicle or movement change usually needs a short route. Fill only
// rows the search touches, preserving Float32 rounding and mode rules.
export function routeProfile(base,world,mode,width) {
  const cost=new Float32Array(base.length);
  const ready=new Uint8Array(base.length/width);
  function ensure(y) {
    if(y<0 || y>=ready.length || ready[y])return;
    fillCosts(cost,base,world,mode,y*width,(y+1)*width);
    ready[y]=1;
  }
  return {cost,ready,ensure};
}
export function profileGrid(base,world,mode) {
  const c=new Float32Array(base.length);
  fillCosts(c,base,world,mode,0,c.length);
  return c;
}
function fillCosts(c,base,world,mode,start,end) {
  if(mode==='Drive'||mode==='Bike'){
    const road=world.road, offRoad=mode==='Drive'?4:3;
    for(let k=start;k<end;k++){
      const cost=base[k];
      if(!cost) continue;
      const rd=road[k];
      c[k]=(rd===3 ? .45 : rd===1 ? .52 : rd===4 ? 2.4 : rd ? 2 : offRoad)+(cost>=2.6?6:0);
    }
    return;
  }
  for(let k=start;k<end;k++){
    const rd=world.road[k], water=world.tiles[k]<=1;
    if(mode==='Boat'){ c[k]=water?1:0; continue; }
    if(mode==='Swim' && water){ c[k]=1.5; continue; }
    if(!base[k]) continue;
    if(mode==='Ride') c[k]=rd ? .72:base[k];
    else if(mode==='Skate') c[k]=rd ? .58:base[k]*2;
    else c[k]=rd===4?.7:rd===3?1.3:rd ? .79:base[k];
  }
}

// The quest compass aims a few strides down the route, even between GPS ticks.
// advanceRoute only trims the front. Cache distances from the end so long walks
// cost the same per frame as short ones, without allocating on each update.
export function makeTrailCompass(){
  let cached=null,tail=new Float32Array(0);
  const bearing={dx:0,dy:0,length:0};
  return function heading(path,x,y){
    if(!path||path.length<2)return null;
    const last=path.length-1;
    if(path!==cached){
      cached=path;
      if(tail.length<=last)tail=new Float32Array(Math.max(64,last+1));
      for(let j=1;j<=last;j++){
        const a=path[last-j],b=path[last-j+1];
        tail[j]=tail[j-1]+Math.hypot(b[0]-a[0],b[1]-a[1]);
      }
    }
    // Project onto the first few segments so a waypoint just crossed can't
    // point the player back, or skip to the far side of a switchback.
    let closest=Infinity,at=0,px=x,py=y;
    for(let i=0;i<Math.min(last,4);i++){
      const a=path[i],b=path[i+1],vx=b[0]-a[0],vy=b[1]-a[1];
      const u=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy||1)));
      const ax=a[0]+u*vx,ay=a[1]+u*vy,d=(x-ax)**2+(y-ay)**2;
      if(d<closest){closest=d;at=i;px=ax;py=ay}
    }
    if(closest>6.25)return null; // Teleport or detour. Wait for the new route.
    const next=path[at+1];
    bearing.length=Math.sqrt(closest)+Math.hypot(next[0]-px,next[1]-py)+tail[last-at-1];
    let ahead=Math.max(.45,2.35-Math.sqrt(closest));
    for(let i=at+1;i<=last;i++){
      const p=path[i],vx=p[0]-px,vy=p[1]-py,d=Math.hypot(vx,vy);
      if(d>=ahead){px+=vx*ahead/d;py+=vy*ahead/d;break}
      px=p[0];py=p[1];ahead-=d;
    }
    bearing.dx=px-x;bearing.dy=py-y;
    return bearing;
  };
}
