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
