// Trail is deliberately session-only. Don't connect lifts, fast travel or respawns.
export class Footprints {
  points = [];
  record(floor,x,y) {
    const last = this.points.at(-1), d = last ? Math.hypot(last[0]-x,last[1]-y) : Infinity;
    if (floor !== this.floor || d > 8) this.points.length = 0;
    else if (d < 1.2) return;
    this.floor = floor;
    this.points.push([x,y]);
    if (this.points.length > 180) this.points.shift();
  }
}
export function fitPath(points, width, height) {
  let l=Infinity, r=-Infinity, t=Infinity, b=-Infinity;
  for (const [x,y] of points) {
    l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=Math.max(b,y);
  }
  const z=Math.max(.01,Math.min(16,(width-116)/(r-l || 1),(height-260)/(b-t || 1)));
  return {x:(l+r)/2+18/z,y:(t+b)/2-18/z,z};
}
export function drawWard(ctx, city, project, z, D) {
  if (!city) return;
  const radius = city.EXT + 2;
  const [x,y] = project(city.si+.5-radius,city.sj+.5-radius), side=2*radius*z;
  ctx.save();
  ctx.fillStyle='rgba(23,241,195,.085)';
  ctx.fillRect(x,y,side,side);
  ctx.strokeStyle='#083a4b'; ctx.lineWidth=4*D; ctx.strokeRect(x,y,side,side);
  ctx.strokeStyle='#68ffdc'; ctx.lineWidth=2*D; ctx.strokeRect(x,y,side,side);
  if(side > 90*D) {
    ctx.fillStyle='#083a4b'; ctx.fillRect(x+side/2-43*D,y-10*D,86*D,20*D);
    ctx.fillStyle='#8dffdf';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+10*D+'px system-ui';ctx.fillText('CITY WARD',x+side/2,y);
  }
  ctx.restore();
}
export function directions(ctx,points,project,z,D) {
  if (!points) return;
  let gap=28*D;
  ctx.save();
  ctx.lineWidth=2*D;ctx.strokeStyle='#fff';ctx.shadowColor='#081533';ctx.shadowBlur=2*D;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],dx=points[i][0]-a,dy=points[i][1]-b,len=Math.hypot(dx,dy)*z;
    for(;gap<len;gap+=48*D){
      const [x,y]=project(a+dx*gap/len,b+dy*gap/len);
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
      ctx.beginPath();ctx.moveTo(-3*D,-4*D);ctx.lineTo(2*D,0);ctx.lineTo(-3*D,4*D);ctx.stroke();ctx.restore();
    }
    gap-=len;
  }
  ctx.restore();
}

export function streetLabels(ctx, city, project, zoom, D, street) {
  if (!city || zoom < 6) return;
  ctx.save();
  ctx.font = '600 '+Math.round(Math.min(12,zoom*1.45)*D)+'px system-ui';
  ctx.lineWidth=3*D;ctx.lineJoin='round';ctx.strokeStyle='#203047';ctx.fillStyle='#ebf5ff';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const S=city.streets;
  for(const v of S) for(let j=1;j<S.length;j++) {
    const mid=(S[j]+S[j-1])/2;
    for(const vertical of [true,false]) {
      const u=city.si+(vertical?v:mid), w=city.sj+(vertical?mid:v);
      const [x,y]=project(u,w), label=street(u,w);
      if(!label || x<0 || y<0 || x>ctx.canvas.width || y>ctx.canvas.height) continue;
      if(zoom < 9 && (vertical ? j === 2 : j !== 2)) continue;
      ctx.save();ctx.translate(x,y);if(vertical)ctx.rotate(-Math.PI/2);
      ctx.strokeText(label,0,0);ctx.fillText(label,0,0);ctx.restore();
    }
  }
  ctx.restore();
}
