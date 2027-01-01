// Sweep from the focus to the requested lens in tile space. A continuous
// interval catches thin walls even when one swipe moves across an entire lot.
export const TRUNK_SLACK=1.3;
export class CameraClearance {
  constructor(){this.thin=new Float64Array(128);this.above=new Float64Array(40);this.thins=0;this.reset()}
  reset(){this.length=Infinity;this.hold=0;this.blocked=false}
  begin(target,lens,near,fov,aspect,slack=0){
    this.x=target.x;this.y=target.y;this.z=target.z;
    this.dx=lens.x-this.x;this.dy=lens.y-this.y;this.dz=lens.z-this.z;
    // Sweep `slack` past the requested lens, so it can settle just behind a
    // trunk without entering anything unchecked.
    this.want=this.range=Math.hypot(this.dx,this.dy,this.dz);
    if(slack&&this.range){
      const s=1+slack/this.range;
      this.dx*=s;this.dy*=s;this.dz*=s;this.range+=slack;
    }
    this.limit=1;this.thins=0;this.aboves=0;
    // Protect the corners of the near plane in either orientation.
    this.pad=.055+near*Math.max(1,Math.tan(fov*Math.PI/360)*Math.hypot(1,aspect));
  }
  // Projection on the normal of the arm, without normalising it.
  misses(x,z,r){
    const u=x-this.x,v=z-this.z,dx=this.dx,dz=this.dz,p=r+this.pad;
    return Math.abs(u*dz-v*dx)>p*(Math.abs(dx)+Math.abs(dz));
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
  // Measured from font.glb: an open wellhead, not a solid block.
  well(x,z,y){
    // Two strips follow the round rim without filling its corners.
    this.part(x,z,1.07,.74,y-.22,y+.7);
    this.part(x,z,.74,1.07,y-.22,y+.7);
    this.part(x,z,1.62,1.62,y+2.38,y+3.46);
    // Slim timber and the lamp may cross the view; only the lens must miss them.
    this.part(x-.9,z,.08,.08,y+.1,y+2.42,true);
    this.part(x+.9,z,.08,.08,y+.1,y+2.42,true);
    this.part(x,z,1.21,.12,y+2.31,y+2.53,true);
    this.part(x,z,.21,.24,y+2.06,y+2.31,true);
    this.part(x,z,.15,.17,y+1.57,y+2.07,true);
  }
  // Leaves and bark already thin along the sightline, so a trunk at the
  // hero's back must not collapse the arm. Only the lens has to miss it.
  trunk(x,z,y){this.part(x,z,.145,.145,y-.35,y+2.9,true)}
  // Exact vertical extent. A focus beside or above a part is already clear of
  // it, so the lens margin must not reach back and pin the arm to the player.
  part(x,z,w,d,low,high,thin=false){
    // Slim timber needs only the near distance; a wider margin would close
    // the small gap between a post and the lamp and pin the lens to the player.
    const u=this.x-x,v=this.z-z,p=thin?this.pad-.055:this.pad;
    const side=Math.max(Math.abs(u)-w,Math.abs(v)-d),level=Math.max(low-this.y,this.y-high);
    const flat=level<=0&&side>0?Math.min(p,side*.9):p,up=level>0?Math.min(p,level*.9):p;
    const W=w+flat,D=d+flat,bottom=low-up,top=high+up;
    if(this.y<bottom){
      const a=this.above,n=this.aboves;
      a[n]=x;a[n+1]=z;a[n+2]=W;a[n+3]=D;a[n+4]=bottom;this.aboves=n+5;
    }
    let lo=0,hi=Infinity;
    if(this.dx){
      const a=(-W-u)/this.dx,b=(W-u)/this.dx;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }else if(Math.abs(u)>W)return;
    if(this.dz){
      const a=(-D-v)/this.dz,b=(D-v)/this.dz;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }else if(Math.abs(v)>D)return;
    if(this.dy){
      const a=(bottom-this.y)/this.dy,b=(top-this.y)/this.dy;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }else if(this.y<bottom||this.y>top)return;
    if(lo>=hi)return;
    if(!thin){if(lo<this.limit)this.limit=lo}
    else{this.thin[this.thins++]=lo;this.thin[this.thins++]=hi}
  }
  // A lens distance inside slim timber moves out to the far side when the
  // arm reaches that far, otherwise in front. Overlapping pieces chain.
  outside(length,stop){
    const beyond=this.past(length,1);
    return beyond<=stop?beyond:this.past(length,0);
  }
  // One direction per search, so it always terminates.
  past(length,side){
    for(let i=0;i<this.thins;i+=2){
      if(length>this.thin[i]*this.range&&length<this.thin[i+1]*this.range){
        length=this.thin[i+side]*this.range;i=-2;
      }
    }
    return length;
  }
  apply(lens,dt){
    // Every solid is known by now, whatever order they arrived in.
    const stop=this.range*this.limit;
    let max=Math.min(this.want,stop);
    if(this.thins)max=this.outside(max,stop);
    const clear=max>=this.want;
    if(max<this.length||clear&&!this.blocked){
      this.length=max;
      this.hold=clear?0:.065;
    }else if(this.hold>0)this.hold-=dt;
    else this.length+=(max-this.length)*(-Math.expm1(-dt*5));
    if(this.thins)this.length=this.outside(this.length,stop);
    this.blocked=!clear||this.length<this.want-.005;
    const k=this.length/Math.max(.0001,this.range);
    if(Math.abs(this.length-this.want)>this.want*1e-5){
      // Keep a tiny heading vector so lookAt never loses yaw straight down.
      const horizontal=Math.max(.0001,k);
      lens.x=this.x+this.dx*horizontal;lens.z=this.z+this.dz*horizontal;
      // Backed against masonry, look down from above the shoulder.
      const ray=this.y+this.dy*k;
      let y=ray+Math.max(0,1.85-this.length)*.79;
      // The lift stops under anything directly overhead. Allow for rounding at contact.
      for(let i=0,a=this.above;i<this.aboves;i+=5)
        if(Math.abs(lens.x-a[i])<a[i+2]&&Math.abs(lens.z-a[i+1])<a[i+3]&&ray<=a[i+4]+1e-7)y=Math.min(y,a[i+4]);
      lens.y=y;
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

// Swing from a directed view back to the free one round the shorter side.
// A menu holds the turn and the player's own look hurries it along. Null
// means an authored or calm view owns the camera now.
export function orbitBack(from,to,dt,{cancel=false,hold=false,hurry=false}={}){
  if(cancel)return null;
  if(!hold)from.t+=dt*(hurry?3:1);
  const u=Math.min(1,from.t/1.25),k=u*u*u*(u*(u*6-15)+10);
  // Unwrap a moving destination. A swipe across the half-turn must not
  // change sides halfway through the shot.
  const prev=from.endYaw??from.yaw,delta=to.yaw-prev;
  from.endYaw=prev+Math.atan2(Math.sin(delta),Math.cos(delta));
  // Draw in before the roadside stall enters the sweep, then ease back
  // out over the shoulder. The regular clearance pass still owns contact.
  const arm=from.dist+(to.dist-from.dist)*k,s=Math.sin(Math.PI*u),near=s*s;
  const dist=arm-Math.max(0,arm-1.9)*near*(2-near);
  return {yaw:from.yaw+(from.endYaw-from.yaw)*k,
    pitch:from.pitch+(to.pitch-from.pitch)*k,dist,k,done:u===1};
}

// Bridges a change of camera owner (controls, talk page, directed shot) from
// the framing last drawn. Edits inside one sequence stay the cuts they were.
export class CameraHandoff {
  constructor(){this.reset()}
  reset(){this.last=this.from=this.goal=null;this.kind=this.key=''}
  // A pose is {x,y,z,lx,ly,lz,fov,aspect}. Returns the pose to draw.
  apply(pose,kind,key,dt,{cut=false,hold=false,safe}={}){
    const last=this.last,owner=kind!==this.kind,edit=!owner&&key!==this.key;
    this.kind=kind;this.key=key;
    if(cut||!last||edit||Math.abs(last.aspect-pose.aspect)>.001)this.from=null;
    else if(owner){
      this.from=null;
      const m=measure(last,pose);
      // Nothing to bridge, or too far round to travel without a whip.
      if((m.move>.15||m.turn>.045||m.zoom>1.5)&&m.move<=9&&m.turn<=1.25&&m.zoom<=25&&(!safe||safe(last,pose))){
        this.from={...last};this.clear={...pose};this.t=0;
        this.span=.32+.38*Math.max(m.move/9,m.turn/1.25);
      }
    }else if(this.from){
      const m=measure(this.goal,pose); // the destination itself teleported
      if(m.move>1.5||m.turn>.6)this.from=null;
      // It can also drift behind something, as when returning at a walk.
      else if(safe&&measure(this.clear,pose).move>.2){
        if(safe(this.from,pose))this.clear={...pose};else this.from=null;
      }
    }
    this.goal=this.from?{...pose}:null;
    if(!this.from)return pose;
    if(!hold)this.t+=dt;
    const u=Math.min(1,this.t/this.span);
    if(u===1){this.from=this.goal=null;return pose}
    return mix(this.from,pose,u*u*u*(u*(u*6-15)+10));
  }
  // Call with what was finally drawn, after any late refit of the lens.
  rendered(pose){this.last=pose}
}
function ray(p){
  const x=p.lx-p.x,y=p.ly-p.y,z=p.lz-p.z,d=Math.hypot(x,y,z)||1;
  return [x/d,y/d,z/d,d];
}
function measure(a,b){
  const p=ray(a),q=ray(b);
  return {move:Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),zoom:Math.abs(b.fov-a.fov),
    turn:Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])))};
}
function mix(a,b,k){
  const l=(u,v)=>u+(v-u)*k,p=ray(a),q=ray(b),x=l(a.x,b.x),y=l(a.y,b.y),z=l(a.z,b.z);
  // Turn the aim itself, so a near and a far focus do not skew the pan.
  const dx=l(p[0],q[0]),dy=l(p[1],q[1]),dz=l(p[2],q[2]),s=l(p[3],q[3])/(Math.hypot(dx,dy,dz)||1);
  return {x,y,z,lx:x+dx*s,ly:y+dy*s,lz:z+dz*s,fov:l(a.fov,b.fov),aspect:b.aspect};
}
