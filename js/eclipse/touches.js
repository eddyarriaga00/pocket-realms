// Short physical actions in Eclipse. Positions are in tiles. None of the pose
// is saved, so a reload always finds the hero standing on open ground.
import {fences} from './meadow-layout.js';

// Room-local layout inside Copperleaf Press and Sunwheel's guest loft.
export const press={chest:{x:7.9,z:1.6,w:.8,d:.8},hero:{x:7.93,z:2.63},
  clerk:[{x:10.6,z:1},{x:8.66,z:1},{x:8.34,z:2.14}]};
export const windowSeat={x:7,z:.42,w:1.5,d:.5,stand:{x:7,z:1.12},sit:.52,top:.4};
export const porchTop=.41,porchWall=1.62,fenceTop=.725;

export const proofTimes={approach:1,pull:1.45,lift:2,contact:2.7,close:3.3,leave:3.7,end:4.6};
export const drawerTimes={approach:1,pull:1.45,close:2.3,leave:2.8,end:3.7};
export const vaultTime=1.26;
const settle=.5,rise=.42;

export const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
export const hasProof=P=>P.stats.rooms?.proof===1;

// The back wall of Sunwheel's porch, clear of the futons and hanging lamp.
export const porchSpot=(cx,cz)=>({x:cx+2.05,z:cz+1.95,rest:cz+porchWall+.21,wall:cz+porchWall,cx,cz});

// The east road markers. Only the confirmed dead: your parents, buried in
// chapter two, and Elias, lost sealing the breach. Matches what world3d draws.
export const tributeTimes={kneel:.5,place:1.1,leave:2.9};
export const tributes={
  parents:{sub:'Your parents',mark:{x:450.66,z:292.93},stand:{x:450.66,z:292.36},
    flowers:[{x:450.33,z:292.68},{x:450.95,z:292.88}]},
  elias:{sub:'For Elias',mark:{x:451.65,z:293.67},stand:{x:451.87,z:294.22},
    flowers:[{x:451.74,z:293.9}]}
};
export function tributeReady(f,key,burialBeat=Infinity){
  if(!f?.campaign)return false;
  // The player can revisit the graves as a child after the burial.
  // An interrupted flashback must never reveal a later loss.
  if(f.child&&!f.child.done)return key==='parents'&&burialBeat>=0&&f.child.beat>burialBeat;
  if(!f.child&&!(f.step>=3||f.done))return false;
  return key==='parents'||key==='elias'&&!!(f.step>=3||f.done);
}
export const hasTribute=(f,key)=>f?.tributes?.[key]===1;
export function tributeAt(f,x,z,burialBeat){
  if(x<449||x>453||z<291||z>296)return null;
  let best=null,near=1;
  for(const [key,site] of Object.entries(tributes)){
    const d=Math.hypot(x-(site.mark.x+site.stand.x)/2,z-(site.mark.z+site.stand.z)/2);
    if(d<near&&tributeReady(f,key,burialBeat)){near=d;best=key}
  }
  return best;
}

// The nearest rail section, with a standing mark and a landing either side.
export function vaultAt(x,z){
  let best=null,near=.95;
  for(const [fx,fz,dx,dz,n] of fences){
    const len=Math.hypot(dx,dz),tx=dx/len,tz=dz/len;
    for(let j=0;j<n-1;j++){
      const ax=fx+j*dx,az=fz+j*dz;
      const along=(x-ax)*tx+(z-az)*tz,off=(z-az)*tx-(x-ax)*tz;
      if(along<.15||along>len-.15||Math.abs(off)<.15||Math.abs(off)>near)continue;
      near=Math.abs(off);
      const side=Math.sign(off),nx=-tz*side,nz=tx*side;
      const mid={x:ax+tx*along,z:az+tz*along};
      best={mid,nx,nz,from:{x:mid.x+nx*.55,z:mid.z+nz*.55},to:{x:mid.x-nx*.62,z:mid.z-nz*.62}};
    }
  }
  return best;
}

// Where the clerk stands on the way to the drawer and back.
export function clerkAt(a){
  const times=a.give?proofTimes:drawerTimes,[home,corner,work]=press.clerk;
  const u=a.t<times.leave?ease(a.t,0,times.approach):1-ease(a.t,times.leave,times.end);
  const first=Math.hypot(corner.x-home.x,corner.z-home.z),second=Math.hypot(work.x-corner.x,work.z-corner.z);
  const at=u*(first+second),head=at<first;
  const p=head?home:corner,q=head?corner:work,k=head?at/first:(at-first)/second;
  return {x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k,
    facing:u===1?{x:press.hero.x-work.x,z:press.hero.z-work.z}:null};
}

export function createTouches({P,T,save,sfx,dust,blocked,occupied,burialBeat,now=()=>performance.now()}){
  let a=null,ready=0;
  const free=p=>!blocked(p.x,p.z)&&!occupied(p.x,p.z);
  const put=p=>{P.x=p.x*T;P.y=p.z*T};
  const face=(x,z)=>{
    if(Math.hypot(x,z)<1e-4)return;
    P.angle=Math.atan2(z,x);P.face=Math.abs(x)>Math.abs(z)?x>0?'right':'left':z>0?'down':'up';
  };
  // A second marker can be used straight away. Its button already shows.
  function finish(){ready=now()+(a?.kind==='tribute'?0:350);a=null;P.moving=false}
  function begin(kind,data){
    if(a||now()<ready)return false;
    a={kind,t:0,forest:P.stats.lostForest,armed:false,from:{x:P.x/T,z:P.y/T},...data};
    if(kind==='seat'||kind==='lean'||kind==='tribute'){
      const dx=a.spot.x-a.from.x,dz=a.spot.z-a.from.z;
      a.walk=Math.min(.52,Math.hypot(dx,dz)/2.6);
    }
    P.vx=P.vy=P.buf=P.dashBuf=0;P.target=null;P.moving=false;
    return true;
  }
  function interrupt(){
    if(!a)return;
    // Caught over the rail: come down on whichever side the hips are nearer.
    if(a.kind==='vault')put(a.u<.5||a.back?a.spot.from:a.stride||a.spot.to);
    finish();
  }
  const restful=()=>a.kind==='seat'||a.kind==='lean'||a.kind==='tribute';
  function stand(){
    if(!a||!restful()||a.out!=null)return false;
    a.out=a.t;a.upright=a.weight??0;return true;
  }
  function read(){
    if(a?.kind!=='seat'||a.out!=null||a.reading!=null||a.weight!==1||!hasProof(P))return false;
    a.reading=0;sfx('page');return true;
  }
  // True while the action owns the hero's feet.
  function tick(dt,ix=0,iy=0,indoor=!!a?.indoor){
    if(!a)return false;
    if(a.forest!==P.stats.lostForest||P.dead||indoor!==!!a.indoor){interrupt();return false}
    a.t+=dt;P.vx=P.vy=0;P.moving=false;
    const pushing=Math.hypot(ix,iy)>.3;
    if(!pushing)a.armed=true;
    if(a.kind==='proof')proof();
    else if(a.kind==='vault')vault(dt);
    else{
      if(pushing&&(a.armed||a.kind==='tribute'))stand();
      if(a.out==null&&a.t<a.walk){
        const dx=a.spot.x-a.from.x,dz=a.spot.z-a.from.z,k=ease(a.t,0,a.walk);
        put({x:a.from.x+dx*k,z:a.from.z+dz*k});P.moving=true;face(dx,dz);
        return true;
      }
      if(a.out==null)put(a.spot);
      if(a.reading!=null)a.reading+=dt;
      a.weight=a.out==null?ease(a.t,a.walk,a.walk+settle):a.upright*(1-ease(a.t,a.out,a.out+rise));
      if(a.kind==='tribute')remember();else face(0,1);
      if(a.out!=null&&a.t>=a.out+rise){finish();return false}
    }
    return true;
  }
  // The flowers are only left once the hand reaches the ground.
  function remember(){
    const site=tributes[a.key];
    face(site.mark.x-site.stand.x,site.mark.z-site.stand.z);
    if(a.out!=null)return;
    const at=a.t-a.walk;
    if(!a.placed&&at>=tributeTimes.place){
      a.placed=a.laid=true;
      const f=a.forest;
      if(!hasTribute(f,a.key)){
        if(!f.tributes||typeof f.tributes!=='object'||Array.isArray(f.tributes))f.tributes={};
        f.tributes[a.key]=1;sfx('rustle');save();
      }
    }
    if(at>=tributeTimes.leave)stand();
  }
  function proof(){
    const times=a.give?proofTimes:drawerTimes;
    const mark={x:a.room.x+press.hero.x,z:a.room.z+press.hero.z};
    // Round the chest's front corner instead of walking through it.
    const via={x:a.from.x,z:Math.max(a.from.z,mark.z)};
    const first=Math.abs(via.z-a.from.z),second=Math.hypot(mark.x-via.x,mark.z-via.z);
    const at=ease(a.t,0,times.approach)*(first+second),head=at<first;
    const p=head?a.from:via,q=head?via:mark,k=head?at/first:second?(at-first)/second:1;
    put({x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k});
    if(a.t<times.approach){P.moving=true;face(q.x-p.x,q.z-p.z)}
    else face(press.clerk[2].x-press.hero.x,press.clerk[2].z-press.hero.z);
    if(!a.opened&&a.t>=times.approach){a.opened=true;sfx('latch')}
    // The sheet changes owner once, at the touch of both hands.
    if(a.give&&!a.taken&&a.t>=times.contact){
      a.taken=true;(P.stats.rooms||={}).proof=1;sfx('page');save();
    }
    if(a.t>=times.end)finish();
  }
  function vault(dt){
    const {from,to}=a.spot;
    // Someone stepping onto the landing sends the hero back the way they came.
    if(!a.back&&!free(to)){
      if(a.u<.5||blocked(to.x,to.z))a.back=true;
      else{
        // Already over the rail. Step past a late arrival if the ground
        // beyond them is clear. Never finish on an occupied mark.
        const {nx,nz}=a.spot;
        const farther={x:to.x-.62*nx,z:to.z-.62*nz};
        if(!a.stride&&free(farther)&&!blocked(to.x-.31*nx,to.z-.31*nz))a.stride=farther;
        if(!a.stride)a.back=true;
      }
    }
    if(a.stride&&!free(a.stride)){a.stride=null;if(!free(to))a.back=true}
    a.u=Math.max(0,Math.min(1,(a.u||0)+(a.back?-dt:dt)/vaultTime));
    const approach=ease(a.u,0,.18),over=ease(a.u,.18,.88);
    const x=a.start.x+(from.x-a.start.x)*approach,z=a.start.z+(from.z-a.start.z)*approach;
    put({x:x+(to.x-from.x)*over,z:z+(to.z-from.z)*over});
    if(a.stride){
      const step=ease(a.u,.6,1);
      P.x+=(a.stride.x-to.x)*step*T;P.y+=(a.stride.z-to.z)*step*T;
    }
    face(to.x-from.x,to.z-from.z);
    if(a.u===1){put(a.stride||to);dust();sfx('step');finish()}
    else if(a.back&&a.u===0){put(from);finish()}
  }
  return {
    get act(){return a},begin,tick,interrupt,stand,read,
    // An attack or jump ends a restful pose, and waits out the others.
    busyHands(){
      if(a&&restful()){interrupt();return false}
      return !!a;
    },
    lean(spot){return free(spot)&&begin('lean',{spot})},
    vault(spot){
      if(!free(spot.from)||!free(spot.to))return false;
      return begin('vault',{spot,u:0,start:{x:P.x/T,z:P.y/T}});
    },
    tribute(key){
      const spot=tributes[key]?.stand;
      return !!spot&&tributeReady(P.stats.lostForest,key,burialBeat)&&free(spot)&&
        begin('tribute',{key,spot,placed:hasTribute(P.stats.lostForest,key)});
    },
    sit(room){
      const spot={x:room.x+windowSeat.stand.x,z:room.z+windowSeat.stand.z};
      return free(spot)&&begin('seat',{indoor:true,room,spot});
    },
    proof(room){
      if(!free({x:room.x+press.hero.x,z:room.z+press.hero.z}))return false;
      return begin('proof',{indoor:true,room,give:!hasProof(P)});
    },
    prompt(){
      if(!a)return null;
      if(a.kind==='proof'||a.kind==='vault'||a.out!=null||a.weight!==1)return {k:'Wait',touch:'wait'};
      if(a.kind==='seat'&&a.out==null&&a.reading==null&&hasProof(P))return {k:'Read proof',sub:'Window seat',touch:'read'};
      return {k:'Stand',sub:a.kind==='seat'?'Window seat':a.kind==='tribute'?tributes[a.key].sub:'Porch wall',touch:'stand'};
    },
    extras(first){return first.touch==='read'?[{k:'Stand',sub:'Window seat',touch:'stand'}]:[]},
    // Checkpoints keep the near side until the landing is under both boots.
    safe:{get inside(){return a?.kind==='vault'&&a.u<.88},
      get out(){return {x:a.spot.from.x*T,y:a.spot.from.z*T}}}
  };
}
