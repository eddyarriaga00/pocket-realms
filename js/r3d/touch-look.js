// Assign roles on contact. Drifting over the centre line must never turn
// the movement finger into a zoom finger, even when another button is down.
export function bindTouchLook(cam,canvas,onMoveSide,look,zoom,recentre){
  function find(list,id){
    for(const t of list)if(t.identifier===id)return t;
  }
  const gap=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  function start(t,time,canTap){
    cam.tid=t.identifier;
    cam.drag={x:t.clientX,y:t.clientY};
    cam.tapAt=canTap?performance.now():-Infinity;
    cam.moved=cam.spin=cam.vY=0;
    cam.lt=time;
  }
  function reset(){
    cam.tid=cam.drag=cam.pinch=null;
    cam.pY=cam.pP=cam.spin=cam.vY=cam.lastTap=0;
  }
  function down(e){
    if(e.touches.length>1){cam.tapAt=-Infinity;cam.lastTap=0}
    for(const t of e.changedTouches){
      if(cam.pinch||t.target!==canvas||onMoveSide(t.clientX,t.clientY))continue;
      if(cam.tid===null){
        start(t,e.timeStamp,e.touches.length===1);
      }else{
        const a=find(e.touches,cam.tid);
        if(!a||a.identifier===t.identifier)continue;
        cam.pinch={a:a.identifier,b:t.identifier,d:Math.max(1,gap(a,t)),dist:cam.distT};
        cam.tid=cam.drag=null;
        cam.spin=cam.vY=cam.pY=cam.pP=0;
      }
    }
  }
  function move(e){
    const p=cam.pinch;
    if(p){
      if(!find(e.changedTouches,p.a)&&!find(e.changedTouches,p.b))return;
      const a=find(e.touches,p.a),b=find(e.touches,p.b);
      if(a&&b)zoom(p.dist*p.d/Math.max(1,gap(a,b)));
      return;
    }
    if(cam.tid===null||!cam.drag)return;
    const t=find(e.changedTouches,cam.tid);
    if(!t)return;
    const dx=t.clientX-cam.drag.x,dy=t.clientY-cam.drag.y;
    cam.moved+=Math.abs(dx)+Math.abs(dy);
    cam.drag.x=t.clientX;cam.drag.y=t.clientY;
    const yy=look(dx,dy,.0075),ms=Math.max(8,e.timeStamp-cam.lt)/1000;
    cam.lt=e.timeStamp;
    cam.vY=.5*(cam.vY+yy/ms);
  }
  function end(e){
    const cancelled=e.type==='touchcancel';
    const p=cam.pinch;
    if(p){
      const a=find(e.touches,p.a),b=find(e.touches,p.b);
      if(a&&b)return;
      reset();
      // Rebase at the surviving finger. The zoom must not count as a tap.
      if(a||b)start(a||b,e.timeStamp,false);
      return;
    }
    if(cancelled&&(!e.touches.length||find(e.changedTouches,cam.tid)))return reset();
    const t=find(e.changedTouches,cam.tid);
    if(!t)return;
    const now=performance.now();
    if(!e.defaultPrevented&&cam.moved<10&&now-cam.tapAt<260){
      if(cam.lastTap&&now-cam.lastTap<340&&Math.hypot(t.clientX-cam.tapX,t.clientY-cam.tapY)<48){
        recentre();cam.lastTap=0;
      }else{
        cam.tapX=t.clientX;cam.tapY=t.clientY;cam.lastTap=now;
      }
    }else{
      cam.lastTap=0;
      if(e.timeStamp-cam.lt<70&&Math.abs(cam.vY)>1.5)cam.spin=Math.max(-4,Math.min(4,cam.vY*.5));
    }
    cam.tid=cam.drag=null;
  }
  // Even a belt swipe that stops bubbling interrupts a double tap.
  addEventListener('touchstart',down,{passive:true,capture:true});
  addEventListener('touchmove',move,{passive:true});
  addEventListener('touchend',end);
  addEventListener('touchcancel',end);
  return reset;
}
