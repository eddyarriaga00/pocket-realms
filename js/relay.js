import {district} from './relay-sites.js';

const shifts=[
  ['Sorting parts','Testing the bell','Packing the last order'],
  ['Picking leaves','Serving iced tea','Folding paper birds'],
  ['Setting type','Drying the charts','Counting copies'],
  ['Checking tyres','Polishing trim','Tuning the radio'],
  ['Changing sheets','Air drying towels','Checking in guests'],
  ['Testing speakers','Sorting vinyl','Taking requests'],
  ['Cutting noodles','Serving lunch','Skimming broth'],
  ['Sorting letters','Weighing parcels','Watching for boats'],
  ['Opening the bay','Signing out keys','Checking the fleet'],
  ['Grinding beans','Stacking cups','Closing the till']
];
const incidents=[
  ['Flat battery','Can you hold the starter lead?','Help','That purr! I can make the last ferry.',28],
  ['Lost envelope','Did you see an envelope on the ground?','Return','My rent money! Please take a little for finding it.',34],
  ['Busker’s first set','Nobody wants to be the first to clap.','Cheer','A stranger in the front row. I will remember this.',16],
  ['Market spill','The bag split. Help me gather the oranges?','Gather','Counted all twelve. Thank you!',21],
  ['Late connection','My phone died. Which way to the station?','Guide','Just enough time for the last train.',24],
  ['Rain check','Can I borrow your umbrella to move these boxes?','Shelter','The paper stayed dry. That saved my whole shift.',32]
];
const faces=['bob','short','pony','spiky'];
const resident=(name,id,x,y)=>({name,x,y,relay:true,look:{hair:['ink','chestnut','silver'][id%3],style:faces[id%4],coat:['mint','rose','amber','night'][id%4]}});
const next=id=>(id+1)%district.length;
const button=(key,text,cls='')=>'<button class="'+cls+'" data-relay="'+key+'">'+text+'</button>';
export function initRelay(api){
  const {P,T,N,world,toast,save,sfx,mark,blocked,clock,award}=api;
  const state=()=>P.stats.relay ||= {done:[],log:[],calls:0,helps:0};
  let order=null, runner=null, event=null, wait=18, tab='auto', w, pulse=0, nearby=[], locals=[], signs=[], courtesy;
  let passenger=null,handoff=null;
  const dist=o=>Math.hypot(o.x-P.x,o.y-P.y)/T;
  const site=id=>world().sites.find(o=>o.id===id);
  const shops=()=>world().sites.filter(o=>o.shop==='smith');
  const hour=()=>((clock.t+.25)%1)*24;
  function log(text){
    const s=state();
    s.log.unshift('D'+clock.day+' · '+api.time()+'  '+text);
    s.log.length=Math.min(s.log.length,12);
    toast(text,3300);save();
  }
  function target(o,bay=false){
    if(!o)return;
    const pt=bay?o.bay:{x:o.door.x/T,y:o.door.y/T};
    mark({...pt,label:o.name});
  }
  function routeJob(){
    const job=state().job;
    if(job)target(site(job.loaded?next(job.id):job.id));
  }
  function arrive(o){
    const s=state(),j=s.job;
    if(!j)return;
    const d=district[j.id];
    if(!j.loaded && j.id===o.id){
      j.loaded=true; j.clean=true;
      routeJob();log(d[2]+' · '+d[6]);
    }else if(j.loaded && next(j.id)===o.id){
      const bonus=j.clean?30:0, pay=90+bonus+(s.done.length===9?200:0);
      s.done.push(j.id);delete s.job;
      if(api.marker()?.label===o.name)mark(null);
      award(pay,50);log(o.name+' · '+d[7]+' +$'+pay);
      api.banner('RELAY  ·  '+s.done.length+'/10',d[5],'+$'+pay+' · 50 XP'+(bonus?' · Clean delivery':''),'level',3800);
    }
  }
  // Look outward from the caller, testing both ends of the parked car.
  function curb(){
    const v=world(),i=Math.floor(P.x/T),j=Math.floor(P.y/T);
    for(let r=4;r<=19;r++){
      for(let n=-r;n<=r;n++) for(let side=0;side<4;side++){
        const a=i+(side<2?n:side===2?r:-r),b=j+(side>=2?n:side===0?r:-r);
        if(a<2||b<2||a>=N-2||b>=N-2)continue;
        const k=b*N+a,t=v.road[k];
        if(t!==3 && t!==1)continue;
        const x=a+.5,y=b+.5;
        for(const stride of [N,1]){
          if(v.road[k+stride]!==t || v.road[k-stride]!==t)continue;
          const dx=stride===1?1:0,dy=1-dx;
          if([-1,0,1].some(f=>blocked((x+dx*f)*T,(y+dy*f)*T,10)))continue;
          if(blocked((x+dy*1.4)*T,(y+dx*1.4)*T,5))continue;
          return {x,y,yaw:dx?Math.PI/2:0};
        }
      }
    }
    return null;
  }
  function request(index){
    if(order)return toast('A driver is already on the way.');
    if(!api.available() || P.car || P.riding || P.swim || P.pk)return toast('Call on foot outdoors in Aozora or along the coast.');
    const vehicle=index===-1?{model:'sedan',hue:3.2}:api.cars()[index];
    if(!vehicle || !curb())return toast('Walk closer to a road and try again.');
    order={index,vehicle,left:7};
    log('Rin · Seven seconds. Stay near the road.');return true;
  }
  function approach(){
    const spot=curb();
    if(!spot)return;
    const dx=Math.sin(spot.yaw),dy=Math.cos(spot.yaw);
    let span=0;
    for(let i=2;i<=7;i++){
      const x=spot.x-dx*i,y=spot.y-dy*i;
      if(![1,3].includes(w.road[Math.floor(y)*N+Math.floor(x)]) || blocked(x*T,y*T,10) ||
        Math.hypot(x-P.x/T,y-P.y/T)<2)break;
      span=i-1;
    }
    if(!span)return;
    const {model,hue,mods}=order.vehicle;
    order.preview={type:'car',model,hue,mods,yaw:spot.yaw,span,dx,dy,spot};
  }
  function dispatch(dt){
    if(!order)return;
    if(!api.available() || P.car || P.riding || P.swim || P.pk){
      order=null;log('Rin · Trip cancelled. Call me when you’re on foot.');return;
    }
    order.left-=dt;
    if(order.left>0){
      if(order.left<2){
        if(!order.checked){order.checked=true;approach();}
        const a=order.preview;
        if(a){
          const f=(order.left/2)**2*a.span;
          a.x=(a.spot.x-a.dx*f)*T;a.y=(a.spot.y-a.dy*f)*T;
          if(dist(a)<1.6 || blocked(a.x,a.y,9))order.preview=null;
        }
      }
      return;
    }
    const {index,vehicle,preview}=order;order=null;
    const pos=preview && dist(preview)>2 && dist(preview)<19 && !blocked(preview.spot.x*T,preview.spot.y*T,10)?preview.spot:curb();
    if(!pos || (index>=0 && vehicle!==api.cars()[index]))return log('Rin · No safe parking spot. Please call again.');
    if(index>=0){P.stats.carSel=index;P.stats.myCar=vehicle;}
    if(courtesy && !courtesy.gone)api.remove(courtesy);
    const previous=api.marker();
    const car=api.deliver(pos,index<0?vehicle:null);
    if(!car || typeof car==='string')return log('Rin · No space left on this block.');
    handoff={car,previous};
    if(index<0)courtesy=car;
    runner=resident('Rin',1,car.x+Math.cos(car.yaw)*1.4*T,car.y+Math.sin(car.yaw)*1.4*T);
    runner.life=14;runner.yaw=car.yaw;runner.line='Keys are in. Drive safe!';
    state().calls++;sfx('door');log('Rin · '+api.carName(vehicle.model)+' parked. Follow the mint route.');
  }
  const eligible=()=>P.car&&!P.car.loan&&!P.car.bike&&!P.car.boat&&!P.car.air;
  const quote=()=>Math.ceil((100-(P.car?.hp??100))*.38);
  function repair(shop,patch){
    if(!eligible() || Math.abs(P.car.v)>8 || !shops().some(o=>o===shop && atBay(o)))return toast('Stop inside the marked bay.');
    const c=P.car,cost=patch?0:quote();
    if(c.hp>=(patch?45:100))return toast('No work needed.');
    if((P.inv.coin||0)<cost)return toast('Need $'+cost+'. Emergency patches below 45% are free.');
    P.inv.coin-=cost;c.hp=patch?45:100;c.burn=c.warned=0;c.shine=patch?0:40;
    if(c.mine && P.stats.myCar)P.stats.myCar.hp=c.hp;
    sfx('spray');log(shop.name+' · '+(patch?'Emergency patch · 45%':'Full service · $'+cost+' · 100%'));
  }
  function atBay(o){return Math.hypot(o.bay.x-P.x/T,o.bay.y-P.y/T)<2.55}
  function schedule(o){
    const start=[5,6,4,12,14,13,7,6,8,5][o.id],elapsed=(hour()-start+24)%24;
    const phase=elapsed>=12?-1:Math.floor(elapsed/4);
    return {start,phase,text:phase<0?'Off shift':shifts[o.id][phase]};
  }
  function rebuild(){
    w=world();nearby=[];locals=[];runner=null;event=null;courtesy=null;handoff=null;
    for(const o of w.sites){
      const d=district[o.id],p=resident(d[2],o.id,o.door.x,o.door.y);
      p.site=o;locals.push(p);
    }
    if(!w.sites.length)return;
    const c=w.town.city; if(!c)return;
    // Find short, walkable stretches of pavement on the central blocks once per world.
    for(const [id,name] of ['Miki','Renji','Tess','Otto','Ena','Joss'].entries()){
      const x=c.si+[-10,10,-17,17,0,0][id],y=c.sj+[-5,5,10,-10,-10,10][id];
      let path=null;
      for(let r=0;r<=10&&!path;r++)for(let z=-r;z<=r&&!path;z++)for(const [a,b] of [[x+z,y+r],[x+z,y-r],[x+r,y+z],[x-r,y+z]]){
        for(const [dx,dy] of [[1,0],[0,1]]){
          const points=[];
          for(let f=-4;f<=4;f++){
            const i=a+dx*f,j=b+dy*f;
            if(w.road[j*N+i]!==4 || blocked((i+.5)*T,(j+.5)*T,4))break;
            points.push([(i+.5)*T,(j+.5)*T]);
          }
          if(points.length>=5){path=points;break;}
        }
        if(path)break;
      }
      if(path)locals.push({...resident(name,id,...path[0]),path,id});
    }
  }
  const errands=[
    ['Unloading flowers','Selling bouquets','Collecting the vases'],
    ['Walking to class','Sketching the skyline','Waiting for my ride'],
    ['Opening the kiosk','Making change','Counting today’s tips'],
    ['Morning jog','Training for a race','Cooling down'],
    ['Dropping off flyers','Meeting a friend','Catching the night bus'],
    ['Tuning my guitar','Busking','Packing up the amp']
  ];
  function routine(p){
    const o=p.site,near=dist(p)<2;
    let x,y;
    if(o){
      const s=schedule(o);
      if(s.phase<0)return false;
      p.line=clock.rain?'Under the awning until it clears.':s.text;
      x=o.door.x+(clock.rain?-1.45:[-2,2,-1][s.phase])*T;
      y=o.door.y+(clock.rain?0:.45)*T;
    }else{
      const elapsed=(hour()+24-5-p.id*1.6)%24;
      if(elapsed>=13)return false;
      const phase=Math.min(2,Math.floor(elapsed/4.5));
      const step=(1-Math.cos(elapsed*5+p.id))*.5;
      [x,y]=p.path[Math.round(step*(p.path.length-1))];
      p.line=errands[p.id][phase];
    }
    if(!p.active){p.x=x;p.y=y;}
    p.talk=near;
    p.goalX=x;p.goalY=y;
    return true;
  }
  function roll(){
    const shop=w.sites.find(o=>dist(o)<17);
    const pos=shop?{x:shop.bay.x+2.2,y:shop.bay.y}:api.city()?api.spot(4,9):null;
    if(!pos || blocked(pos.x*T,pos.y*T,4))return;
    const kind=clock.rain?5:Math.floor(Math.random()*5),d=incidents[kind];
    const p=resident(['Bea','Emi','Fox','Leo','Nell','Tao'][kind],kind,pos.x*T,pos.y*T);
    p.line=d[1];p.talk=true;event={p,kind,left:65};
    toast(d[0]+' nearby · Relay → Local',2600);
  }
  // A passenger stays with a specific car. A late trip still earns the fare.
  function shuttle(){
    if(!eligible() || passenger || !api.available())return toast('Start in a car outside a mission, with no wanted stars.');
    const origin=shops().concat(w.sites.filter(o=>o.shop!=='smith')).sort((a,b)=>dist(a)-dist(b))[0];
    const options=w.sites.filter(o=>o!==origin && Math.hypot(o.x-origin.x,o.y-origin.y)<T*155);
    const dest=options[Math.floor(Math.random()*options.length)]||site(next(origin.id));
    const d=Math.hypot(dest.x-origin.x,dest.y-origin.y)/T;
    const name=['Oli','Zia','Sam','Niko'][(state().rides||0)%4];
    passenger={origin,dest,car:P.car,on:false,limit:Math.ceil(d/3)+32,fare:Math.round(d*.5+25),
      p:resident(name,2,origin.door.x+1.9*T,origin.door.y)};
    passenger.p.line='Over here!';target(origin,true);log(name+' · Pick me up at '+origin.name+'.');return true;
  }
  function endRide(text){
    const trip=passenger;if(!trip)return;
    passenger=null;
    if(api.marker()?.label===(trip.on?trip.dest:trip.origin).name)mark(null);
    log(text);
  }
  function rideAction(trip){
    const stop=trip.on?trip.dest:trip.origin;
    if(!atBay(stop)||Math.abs(P.car.v)>8)return;
    return {k:trip.on?'Drop off':'Pick up',sub:trip.p.name+' · '+stop.name,relay:()=>{
      if(passenger!==trip || P.car!==trip.car || Math.abs(P.car.v)>8 || !atBay(stop))return;
      if(!trip.on){
        trip.on=true;target(trip.dest,true);sfx('door');
        log(trip.p.name+' · '+trip.dest.name+', please. $25 tip if we make it in '+trip.limit+'s.');
      }else{
        const s=state(),pay=trip.fare+(trip.limit>0?25:0)+(trip.bump?0:20);
        s.rides=(s.rides||0)+1;award(pay,30);
        endRide(trip.p.name+' · '+(trip.bump?'A bumpy ride!':'Smooth driving!')+' +$'+pay);
      }
    }};
  }
  function tick(dt){
    if(w!==world())rebuild();
    dispatch(dt);
    if(passenger){
      if(passenger.car!==P.car || !api.outside())endRide('Passenger trip ended. No fare charged.');
      else if(passenger.on)passenger.limit=Math.max(0,passenger.limit-dt);
    }
    if(!w.sites.length || !api.outside()){nearby.length=signs.length=0;return;}
    if(runner){
      runner.life-=dt;
      if(runner.life<10)api.move(runner,Math.sin(runner.yaw)*dt*22,Math.cos(runner.yaw)*dt*22);
      if(runner.life<=0)runner=null;
    }
    if(event && (event.left-=dt)<=0)event=null;
    if(!event && (wait-=dt)<=0 && api.available()){
      roll();wait=event?55+Math.random()*70:8;
    }
    for(const p of nearby)if(p.active&&!p.talk){
      const dx=p.goalX-p.x,dy=p.goalY-p.y,d=Math.hypot(dx,dy);
      if(d>.1){const f=Math.min(1,dt*20/d);api.move(p,dx*f,dy*f);}
    }
    if((pulse-=dt)>0)return;
    pulse=.125;nearby.length=signs.length=0;
    for(const o of w.sites)if(dist(o)<16)signs.push({x:o.x,y:o.y,h:62,text:o.name+(o.shop==='smith'?' · REPAIR':''),col:o.tint});
    if(passenger && !passenger.on && dist(passenger.p)<18)nearby.push(passenger.p);
    if(runner && dist(runner)<18)nearby.push(runner);
    if(event && dist(event.p)<18)nearby.push(event.p);
    for(const p of locals){
      p.active=nearby.length<5 && dist(p)<20 && routine(p);
      if(p.active)nearby.push(p);
    }
    for(const p of nearby)if(dist(p)<9)signs.push({x:p.x,y:p.y,h:37,text:(p===event?.p?'! ':'')+p.name+' · '+p.line,col:p===event?.p?'#ffcf62':'#b8fff3'});
  }
  function action(){
    if(!api.outside())return;
    if(passenger && P.car===passenger.car){
      const ride=rideAction(passenger);if(ride)return ride;
    }
    if(eligible() && Math.abs(P.car.v)<=8){
      const o=quote()>0 && w?.sites.find(v=>v.shop==='smith'&&atBay(v));
      if(o){
        const patch=P.car.hp<45 && (P.inv.coin||0)<quote();
        return {k:patch?'Patch':'Repair',sub:patch?'Free · to 45%':'$'+quote()+' · full service',relay:()=>repair(o,patch)};
      }
    }
    if(P.car)return;
    if(event && dist(event.p)<2.3){
      const e=event,d=incidents[e.kind];
      return {k:d[2],sub:e.p.name+' · '+d[0],relay:()=>{
        if(event!==e || dist(e.p)>=2.3)return;
        event=null;state().helps++;award(d[4],15);log(e.p.name+' · '+d[3]+' +$'+d[4]);
      }};
    }
    const p=nearby.find(a=>a!==event?.p&&dist(a)<1.8);
    if(p)return {k:'Chat',sub:p.name,relay:()=>{
      if(p.site){tab='runs';api.open(p.site.id);}
      else toast(p.name+' · '+(p===runner?p.line:clock.rain?'Wish I’d brought a coat.':p.line+'. '+['Want a sunflower?','That tower needs one more window.','No more coins today.','The coast road is my next run.','I left my pass at home.','Name a song!'][p.id]),2900);
    }};
  }
  let focus=8;
  function view(){
    const s=state(),j=s.job;
    const card=(title,sub,actions='',accent='#65eddb')=>'<article style="--ink:'+accent+'"><b>'+title+'</b><p>'+sub+'</p>'+actions+'</article>';
    const start='<div class="relay"><header><strong>RELAY</strong><small>'+api.time()+' · $'+(P.inv.coin||0)+'</small></header><nav>'+
      [['auto','Roadside'],['runs','Routes'],['town','Local']].map(([k,n])=>button(k,n,tab===k?'sel':'')).join('')+'</nav>';
    if(!world().sites.length)return start+card('Aozora only','Return to Floor 1 for roadside service and local routes.')+'</div>';
    const meters=o=>Math.round(dist(o)*1.6)+' m';
    const sorted=list=>list.slice().sort((a,b)=>dist(a)-dist(b));
    let html='';
    if(tab==='auto'){
      if(order)html+=card('Rin is on the way',Math.ceil(order.left)+' sec of play left · Close the phone to resume.',button('cancel','Cancel dispatch'));
      else if(!P.car){
        html+=card('Bring me a car','Rin delivers to a nearby road in 7 seconds. Free courtesy sedan, no purchase needed.',button('call:-1','Call courtesy car'));
        api.cars().forEach((v,i)=>html+=card(api.carName(v.model),'Owned · '+Math.ceil(v.hp??100)+'% condition',button('call:'+i,'Send my car')));
      }else if(eligible()){
        html+=card(api.carName(P.car.model)+' · '+Math.ceil(P.car.hp??100)+'%',quote()?'Stop between the bay stripes. Full repair $'+quote()+'. Free patch below 45% if short on cash.':'All clear. Your car is in good shape.',button('savecar','Remember parking spot'));
      }else html+=card('Car service','Step out of your current ride to request a car.');
      if(passenger){
        const a=passenger;
        html+=card(a.p.name+' · $'+a.fare+' base',a.on?a.dest.name+' · '+Math.ceil(a.limit)+'s left for tip'+(a.bump?'':' · Smooth +$20'):'Pick up at '+a.origin.name,button('ridegps','Track')+button('endride','Cancel','dim'));
      }else if(eligible())html+=card('Last bus home','Pick up a passenger at the nearest stop. Park in the painted bay at each end. Stay in this car. '+(s.rides||0)+' rides completed.',button('ride','Take a fare'),'#ffc37a');
      if(s.park)html+=card('Parking pin',s.park.label,button('park','Track parking pin'));
      html+='<h4>24-hour repair bays</h4>';
      for(const o of sorted(shops()))html+=card(o.name,meters(o)+' · Drive in and stop',button('bay:'+o.id,'GPS'),o.tint);
      html+=card('Downtown','The Tune Shop also fixes cars for free.',button('tune','Track Tune Shop'));
    }else if(tab==='runs'){
      html+='<h4>Night mail · '+s.done.length+'/10</h4>';
      if(j)html+=card(district[j.id][5],(j.loaded?'Deliver inside ':'Pick up inside ')+district[j.loaded?next(j.id):j.id][0]+(j.loaded?j.clean?' · Clean +$30':' · Cargo scuffed':''),button('track','Track')+button('drop','Abandon','dim'));
      else html+=card('Between the lanterns','Enter both shops. Earn $90 and 50 XP per job, $30 for avoiding car damage and $200 for finishing all ten.');
      const list=world().sites.slice().sort((a,b)=>(b.id===focus)-(a.id===focus)||dist(a)-dist(b));
      for(const o of list){
        const d=district[o.id];
        html+=card(d[5],d[2]+' · '+d[6]+'<br>'+o.name+' → '+district[next(o.id)][0],
          s.done.includes(o.id)?'<small>✓ Delivered</small>':j?'':button('job:'+o.id,'Accept · '+meters(o)),o.tint);
      }
    }else{
      if(event)html+=card(incidents[event.kind][0],event.p.name+' · '+event.p.line+' · '+Math.ceil(event.left)+'s',button('event','Find nearby'),'#ffcb79');
      html+='<h4>'+s.helps+' neighbours helped · '+s.calls+' deliveries</h4>';
      if(s.log.length)html+='<details><summary>Dispatch history</summary>'+s.log.map(t=>'<p>'+t+'</p>').join('')+'</details>';
      for(const o of sorted(world().sites)){
        const d=district[o.id],r=schedule(o);
        html+=card(o.name+' · '+meters(o),d[2]+' · '+d[3]+'<br>'+r.text+' · '+r.start+':00–'+((r.start+12)%24)+':00<br>“'+d[4]+'”',button('door:'+o.id,'Find door')+button('story:'+o.id,'Job','dim'),o.tint);
      }
    }
    return start+html+'</div>';
  }
  function click(key){
    const [k,v]=key.split(':'),i=Number(v),o=site(i),s=state();
    if(['auto','runs','town'].includes(k)){tab=k;return;}
    if(k==='cancel'){order=null;log('Dispatch cancelled.');return;}
    if(k==='ride')return shuttle();
    if(k==='endride'){endRide('Trip cancelled.');return;}
    if(k==='ridegps'&&passenger){target(passenger.on?passenger.dest:passenger.origin,true);return true;}
    if(k==='call')return request(i);
    if(k==='story'){tab='runs';focus=i;return;}
    if(k==='drop' && s.job){
      const old=site(s.job.loaded?next(s.job.id):s.job.id);
      delete s.job;if(api.marker()?.label===old?.name)mark(null);save();return;
    }
    if(k==='savecar' && eligible() && api.outside()){
      s.park={x:P.x/T,y:P.y/T,label:api.carName(P.car.model)+' · '+api.time()};save();return;
    }
    if(k==='park'&&s.park)mark(s.park);
    else if(k==='event'&&event)mark({x:event.p.x/T,y:event.p.y/T,label:event.p.name});
    else if(k==='tune')api.tune();
    else if(k==='bay'&&o)target(o,true);
    else if(k==='door'&&o)target(o);
    else if(k==='track')routeJob();
    else if(k==='job'&&o&&!s.job&&!s.done.includes(i)){
      s.job={id:i,loaded:false};routeJob();log(district[i][2]+' · Meet me inside '+o.name+'.');
    }else return;
    return true;
  }
  return {tick,action,arrive,view,click,request,park(o){courtesy=o.courtesy?o:null;},
    host:o=>schedule(o).phase<0
      ? {name:'Relief clerk',lines:[district[o.id][2]+' is off. I’m covering the counter.',district[o.id][4]]}
      : {name:district[o.id][2],lines:[district[o.id][4],district[o.id][6]]},
    focus(id){focus=id;tab='runs';},
    board(o){
      if(handoff?.car!==o)return;
      const m=api.marker(),old=handoff.previous;
      handoff=null;
      if(!m || (m.x===o.x/T && m.y===o.y/T))mark(old||null);
    },
    get preview(){return order?.preview;},
    damage(){if(passenger?.on && !passenger.bump){passenger.bump=true;toast(passenger.p.name+' · Easy on the corners!');}const j=P.stats.relay?.job;if(j?.loaded)j.clean=false;},
    get people(){return nearby},get signs(){return signs},
    status:()=>({ride:passenger?.on?passenger.dest.name:passenger?.origin.name,dispatch:order?Math.ceil(order.left):null,event:event?incidents[event.kind][0]:null,locals:nearby.length,job:P.stats.relay?.job})
  };
}
