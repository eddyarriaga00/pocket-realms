// Marks in tiles. Only the live approach has a clock. Restored dialogue
// opens directly on its own page, with no journey or spoken line repeated.
export function meeting(b,lace){
  if(b.key==='lamp'&&lace)return {id:'lamp',x:lace.child.x,y:lace.child.y,face:Math.PI,
    ex:lace.post.x,ey:lace.post.y+.02,post:{x:lace.post.x-.69,y:lace.post.y-.28}};
  if(b.eastBank)return {id:'shore',x:471.75,y:208.7,face:Math.PI/2,ex:471.75,ey:209.17};
  if(b.leadHome){
    const x=b.to[0]-.53,y=b.to[1]+.15;
    return {id:'home',x,y,face:.08,ex:x+1.25,ey:y+.18};
  }
}

// Approach the lantern from its open side. The keeper takes the inside
// line, leaving a wider arc for the child to pass his shoulder.
function route(x,y,tx,ty,post,inner,path){
  const points=[{x,y,d:0}];
  function add(x,y){
    const a=points.at(-1),d=Math.hypot(x-a.x,y-a.y);
    if(d>1e-7)points.push({x,y,d:a.d+d});
  }
  if(path)for(const corner of path)add(corner.x,corner.z);
  else if(post){
    const dx=x-post.x,dy=y-post.y,r=inner?.67:1.05;
    const angle=Math.atan2(dy,dx),end=Math.atan2(ty-post.y,tx-post.x);
    const delta=Math.atan2(Math.sin(end-angle),Math.cos(end-angle));
    const n=Math.ceil(Math.abs(delta)/.32);
    if(Math.abs(delta)>.75){
      const radius=Math.max(.58,Math.min(r,Math.hypot(dx,dy)));
      for(let i=1;i<n;i++){
        const a=angle+delta*i/n;
        add(post.x+radius*Math.cos(a),post.y+radius*Math.sin(a));
      }
    }
  }
  add(tx,ty);
  const length=points.at(-1).d;
  const pace=inner?Math.min(3.7,1.65+length*.22):1.95;
  const ramp=Math.min(.26,Math.sqrt(length/7)),seconds=length/pace+ramp;
  return {points,length,ramp,seconds,x,y,i:1};
}

export function approach(mark,x,y,angle,el){
  const child=route(x,y,mark.x,mark.y,mark.post,false,mark.path);
  const keeper=el?route(el.x,el.y,mark.ex,mark.ey,mark.post,true,mark.guidePath):null;
  return {mark,child,keeper,angle,t:0,foot:0,duration:Math.max(child.seconds+.44,(keeper?.seconds||0)+.21)};
}

// Integrate a trapezoidal speed profile in absolute time, so a slow
// frame can cross multiple corners without adding a stop at each one.
function travel(p,t){
  if(!p.length)return;
  const {seconds:s,ramp:r,points}=p;
  const u=t<r?t*t/(2*r):t<s-r?t-r/2:s-r-Math.max(0,s-t)**2/(2*r);
  const d=p.length*u/(s-r);
  while(p.i<points.length-1&&points[p.i].d<d)p.i++;
  const a=points[p.i-1],b=points[p.i],k=(d-a.d)/(b.d-a.d);
  p.x=a.x+(b.x-a.x)*k;p.y=a.y+(b.y-a.y)*k;
}
export function advanceMeeting(w,dt){
  const {child:c,keeper,mark}=w,x=c.x,y=c.y;
  w.t=Math.min(w.duration,w.t+dt);
  travel(c,w.t);if(keeper)travel(keeper,w.t);
  const step=Math.hypot(c.x-x,c.y-y);
  w.foot+=step;
  w.moving=step>.0001;
  const target=w.t>=c.seconds-.08?mark.face:Math.atan2(c.y-y,c.x-x);
  const delta=target-w.angle,limit=dt*8;
  w.angle+=Math.max(-limit,Math.min(limit,Math.atan2(Math.sin(delta),Math.cos(delta))));
  return w.t>=w.duration;
}

// Start with the whole approach, then pick up the first line on its axis.
export function walkInShot(w,wide){
  const {mark:m,child:c,keeper:e}=w;
  const u=w.t/w.duration,k=1-u*u*(3-2*u);
  if(m.shot){
    // The final frame already matches the lens and aim of the first hand action.
    const end=wide?m.wide:m.shot;
    return {...end,id:'walk-in-'+m.id,walkIn:true,snap:true,
      at:{x:end.at.x+(c.x-end.at.x)*.64*k,y:end.at.y+(c.y-end.at.y)*.64*k},
      yaw:end.yaw+k*.14,pitch:end.pitch+k*.15,
      dist:end.dist+k*(1.28+Math.min(1.35,c.length*.48)),y:end.y+(.88-end.y)*k};
  }
  const lamp=m.id==='lamp',home=m.id==='home';
  const x=lamp?m.x-.25:home?m.x+.38:m.x,y=lamp?m.y+.04:home?m.y-.45:m.y+.26;
  return {id:'walk-in-'+m.id,walkIn:true,snap:true,at:{x:x+(c.x-x)*.55*k,y:y+(c.y-y)*.55*k},
    yaw:(lamp?.12:home?.5:-1.12)+k*.18,pitch:(lamp?.13:home?.3:.09)+k*.16,
    y:lamp?(wide?.98:.84):home?(wide?.6:.4):.79,low:1,
    dist:(lamp?(wide?2:2.2):home?(wide?3.1:3.7):3.33)+k*(.85+Math.min(2,Math.hypot(c.x-e.x,c.y-e.y)*.48))};
}

// The stone is east of the banners. The west lip has room both to draw
// steel and to step back into the road when the shade appears.
export const swordLip={x:442.15,z:216.94};
export function swordApproach(path){
  const {x,z:y}=swordLip;
  const shot={at:{x:x+.31,y:y-.3},yaw:-1.04,pitch:.22,dist:3.27,y:.86};
  return {id:'sword',x,y,face:-Math.PI/2,path,shot,wide:{...shot,dist:3.83}};
}

// Close the gap in one rush, checked by the taut thread. Presentation only.
// A cold resume starts with the grip established at the saved combat point.
export function shadeRush(t){
  if(t>=.64)return 0;
  const u=Math.max(0,Math.min(1,t/.46));
  return 1.17*(1-u*u*(3-2*u))-.085*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.40)/.24)));
}
