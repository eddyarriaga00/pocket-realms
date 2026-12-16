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
export function drawWard(ctx,zones,project,z,D,mini=false) {
  ctx.save();
  for(const zone of zones){
    const [x,y]=project(zone.x-zone.rx,zone.y-zone.ry),w=2*zone.rx*z,h=2*zone.ry*z;
    if(x>ctx.canvas.width || y>ctx.canvas.height || x+w<0 || y+h<0 || w<12*D)continue;
    ctx.fillStyle='rgba(61,235,158,.065)';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='#123d40';ctx.lineWidth=(mini?2:3)*D;ctx.strokeRect(x,y,w,h);
    ctx.strokeStyle='#69f5a8';ctx.lineWidth=(mini?1:1.6)*D;ctx.strokeRect(x,y,w,h);
    if(!mini && w>85*D && y>10*D && y<ctx.canvas.height-10*D){
      ctx.fillStyle='#103936';ctx.beginPath();ctx.roundRect(x+w/2-35*D,y-9*D,70*D,18*D,8*D);ctx.fill();
      ctx.fillStyle='#99ffce';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+10*D+'px system-ui';ctx.fillText('◆ SAFE',x+w/2,y);
    }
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

// Redraw just the visible rooftops at screen resolution, keeping the mobile
// map texture small. Facing edges and entrances stay distinct at high zoom.
export function drawBlocks(ctx,world,project,z,D) {
  ctx.save();
  for(const o of world.buildings){
    const [i,j,w,h]=o.rect,[x,y]=project(i,j),a=w*z,b=h*z;
    if(x>ctx.canvas.width || y>ctx.canvas.height || x+a<0 || y+b<0)continue;
    const home=o.type==='house', inset=Math.min(2*D,z*.24);
    ctx.strokeStyle=home?'#fae7d8':'#243649';
    ctx.lineWidth=inset;ctx.strokeRect(x+inset/2,y+inset/2,a-inset,b-inset);
    if(!home){
      ctx.fillStyle=o.tint || (o.ham!==undefined?'#cc885c':'#97adc2');
      ctx.fillRect(x+inset,y+inset,a-inset*2,b-inset*2);
      ctx.fillStyle='#ffffff57';ctx.fillRect(x+inset,y+inset,a-inset*2,inset);
      ctx.fillStyle='#1623384d';ctx.fillRect(x+a*.22,y+b*.42,a*.56,b*.29);
      if(z>8*D){
        ctx.fillStyle='#ffffff77';
        for(let n=0;n<3;n++)ctx.fillRect(x+a*(.28+.16*n),y+b*.46,a*.1,b*.14);
      }
    }
    if(o.door || o.shop){
      const side=o.face||0,vert=side%2;
      const u=x+[a/2,inset,a/2,a-inset][side],v=y+[b-inset,b/2,inset,b/2][side];
      const width=vert?2*inset:z,height=vert?z:2*inset;
      ctx.fillStyle='#ffeca6';ctx.fillRect(u-width/2,v-height/2,width,height);
    }
  }
  ctx.restore();
}
