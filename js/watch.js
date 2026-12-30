import {flow} from './citylife.js';

export function cityWatch(api) {
  const {P,T,clock,wanted,chat,sfx,save,esc,notice}=api;
  const stats=()=>P.stats.trafficDesk ||= {warnings:0,fines:0,paid:0,history:[]};
  const officers=['Officer Aki','Officer Ren'].map((name,i)=>({
    name, x:0,y:0,s:i?22:4,look:{hair:i?'ink':'chestnut',style:'short',coat:'night',eye:'#3983bc'}
  }));
  const empty=[];
  let active=empty,stop=null,cooldown=0,contact=null,targets=[],message='',lastText='';
  function line(text) {
    if(text===lastText)return;
    notice.hidden=!text;
    notice.textContent=lastText=text;
  }
  function near() {
    if (P.car || P.pk || P.dead || wanted.stars || stop || !api.outdoors()) return;
    return active.find(o=>Math.hypot(P.x-o.x,P.y-o.y)<T*1.9);
  }
  function action() {
    const officer=near();
    if (officer) return {k:'Talk',sub:officer.name,watch:officer};
  }
  function record(result,amount=0) {
    const s=stats();
    s.history.unshift({day:clock.day,time:api.time(),street:stop.street,result,amount});
    s.history.length=Math.min(5,s.history.length);
    cooldown=30;stop=null;line('');save();
  }
  function red(cop,x,y) {
    if (!cop || !P.car || P.car.boat || P.car.air || !api.outdoors() || api.busy() || cooldown>0 || stop || wanted.stars) return false;
    const street=api.street(x,y);
    P.car.cruise=0;
    stop={left:18,hold:0,street,fee:stats().lastDay===clock.day?25:0};
    chat('Aozora Patrol','Red light on '+street+'. Pull over and stay still for three seconds.','sys');
    sfx('bell');
    return true;
  }
  function tick(dt) {
    cooldown=Math.max(0,cooldown-dt);
    const C=api.city();
    active=C && !wanted.stars && api.outdoors()?officers:empty;
    if(active.length) for (const [i,o] of active.entries()) {
      // Foot beats follow the same 11-tile pavements as civilian walkers.
      const by=i?1:0;
      if(Math.hypot(P.x-o.x,P.y-o.y)>1.55*T || P.car) o.s=(o.s+dt*(i ? .84 : 1.03))%44;
      const s=o.s;
      o.x=T*(C.si+.5+(s<11?s-5.5:s<22?5.5:s<33?27.5-s:-5.5));
      o.y=T*(C.sj+.5+by*C.PITCH+(s<11?-5.5:s<22?s-16.5:s<33?5.5:38.5-s));
    }
    if(!stop)return;
    if(!C || P.dead || wanted.stars || !api.outdoors() || api.busy()) {
      stop=null;line('');return;
    }
    const still=P.car?Math.abs(P.car.v)<5:!P.moving;
    stop.hold=still?stop.hold+dt:0;
    if (!still) stop.left-=dt;
    if(stop.hold>=3) {
      const s=stats(),fine=Math.min(P.inv.coin||0,stop.fee);
      if (stop.fee) { s.fines++;s.paid+=fine;P.inv.coin=(P.inv.coin||0)-fine; }
      else {s.lastDay=clock.day;s.warnings++;}
      const msg=stop.fee?'Citation · $'+fine+' paid':'Verbal warning · No fine';
      chat('Aozora Patrol',msg+'. You’re clear to go.','sys');
      api.toast(msg);sfx('ui');record(stop.fee?'Citation':'Warning',fine);
    } else if(stop.left<=0) {
      wanted.crime(1,'Patrol · Ignored stop request');
      record('Missed stop');
    } else line(still?'Patrol · Stay stopped '+Math.ceil(3-stop.hold)+'s':
      'Pull over · '+Math.ceil(stop.left)+'s · '+(stop.fee?'$25 max':'Warning'));
  }
  function view() {
    const s=stats(),f=flow(clock),r=api.report(),town=api.city();
    const o=contact && near()===contact?contact:null;
    const status=wanted.stars?'Wanted · '+wanted.stars+' ★':stop?'Stop requested':'Clear';
    targets=town?api.places().filter(p=>/Police|Hospital|Sakura Park|Motors|Garage/i.test(p.name)).slice(0,5):[];
    return `<section class="cityDesk">
      <div class="citySky"><small>AOZORA &nbsp; / &nbsp; ${api.time()}</small><h3>${f.name}</h3>
      <span>${f.wet?'Wet roads · Longer braking distances':clock.fog?'Fog · Slow traffic':'Normal road conditions'}</span>
      ${r&&town?`<div class="counts"><b>${r.moving}<small>Driving</small></b><b>${r.waiting}<small>Stopped</small></b><b>${r.walking+r.crossing}<small>On foot</small></b></div>`:''}</div>
      ${o?`<article><b>${o.name}</b><p>${esc(message||'Need a hand finding your way around?')}</p><button data-watch="hello">Say hello</button> <button data-watch="roads">Road advice</button></article>`:''}
      <article><small>TRAFFIC RECORD</small><h4>${status}</h4>
      <p>${stop?'Stop for three seconds to respond. Ignoring a stop can raise your wanted level.':'First stop each day is a warning. Further citations cost up to $25.'}</p>
      <div>${s.warnings} warnings · ${s.fines} fines · $${s.paid} paid</div>
      ${s.history.map(h=>`<p class="slip"><b>${esc(h.result)}${h.amount?' · $'+h.amount:''}</b><br>Day ${h.day} · ${esc(h.time)} · ${esc(h.street)}</p>`).join('')}</article>
      ${targets.length?`<article><small>${o?'ASK FOR DIRECTIONS':'CITY DIRECTIONS'}</small>${targets.map((p,i)=>`<button data-watch="${i}">${esc(p.name)} · ${p.m} m ›</button>`).join('')}</article>`:''}
      </section>`;
  }
  function click(key) {
    if(key==='hello' || key==='roads') {
      if(!contact || near()!==contact)return false;
      message=key==='hello'?(clock.night?'Evening! It’s quiet on the plaza beat.':clock.rain?'Keeping dry out there? My boots are soaked.':'Good to see you. Enjoy the coast!'):
        flow(clock).wet?'Watch the crossings. Drivers need more room in this weather.':'The lights change in sequence. Give the crosswalk a chance to clear.';
      chat(contact.name,message,'bark');return false;
    }
    const p=targets[Number(key)];
    if(!p)return false;
    api.mark({x:p.x,y:p.y,label:p.name});
    if(contact && near()===contact)chat(contact.name,'There. I marked '+p.name+' on your map.','bark');
    return true;
  }
  return {tick,red,action,view,click,open(o){contact=o;message='';},get officers(){return active;},get stop(){return stop;}};
}
