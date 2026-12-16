// Vehicle preferences stay in the save slot. Active aids live only on the current car.
const horns = ['Classic','Twin','Chime'];
const lights = ['Auto','On','Off'];
const limits = [0,30,50,70];
const fmt = n => n < 1000 ? Math.floor(n)+' m' : (n/1000).toFixed(1)+' km';
export function dashboard({P,T,sfx,toast,save,blocked,traffic,walkers,settings}) {
  const prefs = () => P.stats.dashboard ||= {horn:0,lights:0,limit:0,sensors:true,total:0,best:0};
  const auto = () => P.car && !P.car.boat && !P.car.bike;
  function honk() {
    const c=P.car;
    if (!auto() || c.hornTime>0) return;
    c.hornTime=.85;
    sfx('honk'+prefs().horn);
    for (const w of walkers() || []) {
      if (w.hide || w.cross || w.panic>0 || Math.hypot(w.x-P.x/T,w.z-P.y/T)>7) continue;
      w.pause=Math.max(w.pause||0,.8);
      w.honkUntil=performance.now()+2300;
    }
  }
  function action(k) {
    const c=P.car, d=prefs();
    if (!auto()) return;
    if (k==='horn') {d.horn=(d.horn+1)%horns.length;c.hornTime=0;honk();}
    if (k==='lights') d.lights=(d.lights+1)%lights.length;
    if (k==='sensors') d.sensors=!d.sensors;
    if (k==='limit') {d.limit=(d.limit+1)%limits.length;c.cruise=0;}
    if (k==='hazard') c.hazard=!c.hazard;
    if (k==='reset') c.trip=0;
    if (k==='cruise') {
      if (c.cruise) c.cruise=0;
      else if (c.v>=30 && !c.air) c.cruise=Math.min(c.v,c.max,(limits[d.limit]||999)/.33);
      else toast('Drive forward at 10 km/h or faster.');
    }
    save();
  }
  function view(name) {
    if (!auto()) return '';
    const c=P.car,d=prefs();
    const btn=(id,title,value,on=false)=>'<button data-dash="'+id+'" class="'+(on?'lit':'')+'"><small>'+title+'</small><strong>'+value+'</strong></button>';
    return `<section class="carDesk"><div class="vin">◆ &nbsp; DRIVER CONTROLS</div>
      <h3>${name}</h3><div class="odo"><span>Trip <b>${fmt(c.trip||0)}</b></span><span>All cars <b>${fmt(d.total)}</b></span><span>Best <b>${d.best} km/h</b></span></div>
      <div class="switches">
      ${btn('cruise','Cruise',c.cruise?Math.round(c.cruise*.33)+' km/h':'Set speed',!!c.cruise)}
      ${btn('limit','Speed limit',d.limit?limits[d.limit]+' km/h':'Off',!!d.limit)}
      ${btn('lights','Headlights',lights[d.lights],d.lights===1)}
      ${btn('hazard','Hazards',c.hazard?'On':'Off',c.hazard)}
      ${btn('horn','Horn tone',horns[d.horn])}
      ${btn('sensors','Parking aid',d.sensors?'On':'Off',d.sensors)}
      </div><p>Tap the speedometer to honk. Brake to cancel cruise. Hold Boost to override the speed limit.</p>
      <div class="tripRow"><span>Condition · ${Math.round(c.hp??100)}%</span><button data-dash="reset">Reset trip</button></div></section>`;
  }
  function control(c,thr,boost,dt,racing,rain) {
    const d=prefs();
    c.hornTime=Math.max(0,(c.hornTime||0)-dt);
    c.lights=d.lights;
    c.rainLights=rain;
    c.calm=settings.calm || settings.reduceMotion;
    c.braking=thr<0 && c.v>=0 || thr>0 && c.v<0;
    if (thr<0 || racing || c.crashT>0 || c.v<0) c.cruise=0;
    if (!racing && !boost && d.limit) c.cap=limits[d.limit]/.33;
    else c.cap=0;
    if (!d.sensors || Math.abs(c.v)>75 || (!thr && !c.v)) {c.proximity=0;return;}
    c.scan=(c.scan||0)-dt;
    if (c.scan>0) return;
    c.scan=.12;
    const dir=Math.sign(c.v||thr), x=dir*Math.sin(c.a), y=dir*Math.cos(c.a);
    c.proximity=0;
    for (const n of [1.4,2.2,3.1]) {
      const px=P.x+x*n*T,py=P.y+y*n*T;
      if (blocked(px,py,8)||traffic(px/T,py/T)) {
        c.proximity=n<2?3:n<3?2:1;
        break;
      }
    }
    if (c.proximity && performance.now()>(c.ping||0)) {
      c.ping=performance.now()+[0,940,610,350][c.proximity];
      sfx('parkPing');
    }
  }
  function record(c,distance) {
    const d=prefs(), m=distance*.33/3.6;
    c.trip=(c.trip||0)+m; d.total+=m;
    d.best=Math.max(d.best,Math.round(Math.abs(c.v)*.33));
  }
  return {view,action,control,record,honk,auto};
}
