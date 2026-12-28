// Sweep from the focus to the requested lens in tile space. A continuous
// interval catches thin walls even when one swipe moves across an entire lot.
export class CameraClearance {
  constructor(){this.reset()}
  reset(){this.length=Infinity;this.hold=0;this.blocked=false}
  begin(target,lens,near,fov,aspect){
    this.x=target.x;this.y=target.y;this.z=target.z;
    this.dx=lens.x-this.x;this.dy=lens.y-this.y;this.dz=lens.z-this.z;
    this.range=Math.hypot(this.dx,this.dy,this.dz);
    this.limit=1;
    // Protect the corners of the near plane in either orientation.
    this.pad=.055+near*Math.max(1,Math.tan(fov*Math.PI/360)*Math.hypot(1,aspect));
  }
  box(x,z,w,d,base,height){
    const u=this.x-x,v=this.z-z,p=this.pad;
    if(Math.abs(u)>w+p+Math.abs(this.dx)||Math.abs(v)>d+p+Math.abs(this.dz))return;
    // At a doorstep the pivot may already touch the safety margin. Always
    // allow retreat from that face, including movement parallel to it.
    if((Math.abs(u)>=w&&u*this.dx>=0)||(Math.abs(v)>=d&&v*this.dz>=0))return;
    if(Math.abs(u)<w&&Math.abs(v)<d){
      // A focus inside an overhanging footprint must still be able to exit.
      if(w-Math.abs(u)<d-Math.abs(v)?u*this.dx>=0:v*this.dz>=0)return;
    }
    const top=base+height+p, bottom=base-.35-p;
    if(this.y>top&&this.dy>=0||this.y<bottom&&this.dy<=0)return;
    let lo=0,hi=this.limit;
    if(this.dx){
      const a=(-w-p-u)/this.dx,b=(w+p-u)/this.dx;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(this.dz){
      const a=(-d-p-v)/this.dz,b=(d+p-v)/this.dz;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(this.dy){
      const a=(bottom-this.y)/this.dy,b=(top-this.y)/this.dy;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(lo<hi)this.limit=lo;
  }
  apply(lens,dt){
    const max=this.range*this.limit;
    if(max<this.length||this.limit===1&&!this.blocked){
      this.length=max;
      this.hold=this.limit<1?.065:0;
    }else if(this.hold>0)this.hold-=dt;
    else this.length+=(max-this.length)*(-Math.expm1(-dt*5));
    this.blocked=this.limit<1||this.length<this.range-.005;
    const k=Math.min(1,this.length/Math.max(.0001,this.range));
    if(k<.99999){
      // Keep a tiny heading vector so lookAt never loses yaw straight down.
      const horizontal=Math.max(.0001,k);
      lens.x=this.x+this.dx*horizontal;lens.z=this.z+this.dz*horizontal;
      // Backed against masonry, look down from above the shoulder.
      lens.y=this.y+this.dy*k+Math.max(0,1.85-this.length)*.79;
    }
  }
}

const ease=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
// How much a carving post covers the player, 0 to 1. Both points are in view
// space: the post's root and the hero's focus, .42 above their feet.
export function carvingCover(root,hero,ux,uy,uz){
  const depth=-hero.z;
  if(depth<=.05)return 0;
  // Steep, close lenses put heads and post ends beside or behind the camera
  // plane. Hold every denominator in front so the bounds never turn over.
  const near=Math.max(.05,-(root.z+.42*uz));
  const front=ease(0,.12,depth-near);
  if(!front)return 0;
  const aside=Math.abs((root.x+.42*ux)/near-hero.x/depth)*depth,reach=.16+.18*depth/near;
  const low=Math.max(root.y/Math.max(.05,-root.z),(hero.y-.42*uy)/Math.max(.05,.42*uz-hero.z));
  const high=Math.min((root.y+1.05*uy)/Math.max(.05,-root.z-1.05*uz),(hero.y+.73*uy)/Math.max(.05,-hero.z-.73*uz));
  return front*(1-ease(reach,reach+.2,aside))*ease(0,.2,(high-low)*depth);
}

// One frame of the thinning. A long gap (slow frame, or a post coming back into
// view) counts as 33ms, so no single frame moves more than 30% of the way.
export const carvingStep=(value,goal,ms)=>value+(goal-value)*Math.min(33,Math.max(0,ms))*.009;
