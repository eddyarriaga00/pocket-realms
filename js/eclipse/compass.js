// All distances here are tiles. North stays up even when the camera swings.
const ink='#101924', gold='#ffd276', mint='#73ffeb', bone='#fff6d9';
export const radius=10;

function disk(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
}

export function compassNeedle(c,angle,yaw){
  c.save();
  if(Number.isFinite(yaw)){
    const a=-Math.PI/2-yaw;
    const beam=c.createRadialGradient(0,0,1,0,0,7);
    beam.addColorStop(0,'#bafff9a8');beam.addColorStop(1,'#bafff900');
    c.beginPath();c.moveTo(0,0);c.arc(0,0,7,a-.55,a+.55);
    c.fillStyle=beam;c.fill();
  }
  c.rotate(angle);
  c.lineJoin='round';c.lineWidth=.78;c.strokeStyle=ink;
  c.beginPath();c.moveTo(2.32,0);c.lineTo(-1.54,1.58);c.lineTo(-.94,0);
  c.lineTo(-1.54,-1.58);c.closePath();c.stroke();c.fillStyle='#fffdf4';c.fill();
  c.beginPath();c.moveTo(1.48,0);c.lineTo(-1.05,1.08);c.lineTo(-.7,0);
  c.fillStyle='#67d7d6';c.fill();
  c.restore();
}

// A broken line leads along the planned walk. The jewel points at the
// actual destination, which can lie in a different direction at a bend.
export function compassTrail(c,x,z,route,manual){
  if(!route||route.length<2)return;
  c.save();c.beginPath();c.moveTo(0,0);
  for(let i=1;i<route.length;i++){
    const dx=route[i][0]-x,dz=route[i][1]-z;
    c.lineTo(dx,dz);
    if(dx*dx+dz*dz>121)break;
  }
  c.lineCap=c.lineJoin='round';
  c.lineWidth=.98;c.strokeStyle='#151626c9';c.stroke();
  c.setLineDash([.77,.94]);c.lineWidth=.54;c.strokeStyle=manual?mint:gold;c.stroke();
  c.restore();
}

// Keep the north badge, arrow and destination distinct, even at arrival.
// Collocated waypoints share a bearing instead of painting over each other.
export function compassPins(c,x,z,target,travel,chosen){
  const taken=[];
  let halo=false;
  function place(dx,dz,manual){
    const d=Math.hypot(dx,dz);
    if(!Number.isFinite(d))return;
    const color=manual?mint:gold;
    if(d<2.2){
      if(!halo){
        c.beginPath();c.arc(0,0,2.58,0,7);c.lineWidth=.85;c.strokeStyle=ink;c.stroke();
        c.lineWidth=.42;c.strokeStyle=color;c.stroke();halo=true;
      }
      return;
    }
    // Reserve the top of the glass for N.
    const rim=dz<0?8.03-.82*Math.max(0,1-3*Math.abs(dx)/d):8.03;
    const k=Math.min(rim,Math.max(d,3.98))/d;
    const u=dx*k,v=dz*k;
    for(let i=0;i<taken.length;i+=2){
      if((u-taken[i])**2+(v-taken[i+1])**2<9){
        if(manual)disk(c,taken[i],taken[i+1],.52,mint);
        return;
      }
    }
    taken.push(u,v);
    if(d>radius){
      // A short matching arc distinguishes a distant bearing from a nearby pin.
      const a=Math.atan2(dz,dx);
      c.beginPath();c.arc(0,0,9.48,a-.22,a+.22);
      c.lineWidth=.85;c.strokeStyle=ink;c.stroke();
      c.lineWidth=.45;c.strokeStyle=color;c.stroke();
    }
    if(manual){
      disk(c,u,v,1.57,ink);disk(c,u,v,1.12,mint);disk(c,u,v,.53,ink);
    }else{
      c.beginPath();c.moveTo(u,v-1.62);c.lineTo(u+1.35,v);c.lineTo(u,v+1.62);c.lineTo(u-1.35,v);c.closePath();
      c.lineJoin='round';c.lineWidth=.81;c.strokeStyle=ink;c.stroke();c.fillStyle=gold;c.fill();
      c.lineWidth=.2;c.strokeStyle=bone;c.stroke();disk(c,u,v,.54,ink);
    }
  }
  if(target)place(target.x/16-x,target.y/16-z,false);
  if(travel)place(travel.x-x,(travel.z??travel.y)-z,true);
  if(chosen)place(chosen.x-x,chosen.z-z,true);
}
