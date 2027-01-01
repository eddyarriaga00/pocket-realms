// The long way home: the age-twelve opening, played. The child wakes deep in
// the south forest and walks the old logging road to the lamp while something
// walks behind. It moves only while they move. Coordinates are in tiles.
// Only store earned beats and retry assistance in dawn, never a running
// timer, animation pose, or a reference to a live Hunter.
export const ROAD={wake:[444.6,284.4],lantern:[442.6,275.4],berries:[442.4,265.2],tags:[441.2,254.4],
  trunk:[441.6,245.9],reach:[440.9,237.4],again:[440.8,232.6],bridge:[440.5,225.8],banners:[440.5,216.3],line:218.6};
/* The old logging road, south to north. Trees are kept off it. */
export const PATH=[[444.9,286.4],ROAD.wake,ROAD.lantern,[441.6,270.4],ROAD.berries,[442,260],ROAD.tags,[441.6,250],ROAD.trunk,[441.4,241.5],ROAD.reach,ROAD.again,[440.5,227.6]];
// Only project onto segments whose padded bounds contain the sample.
// Keep the original projection and strict distance test at bends and endpoints.
const roadSegments=PATH.slice(1).map(([bx,by],i)=>{
  const [ax,ay]=PATH[i], dx=bx-ax, dy=by-ay;
  return {ax,ay,dx,dy,length2:dx*dx+dy*dy,
    left:Math.min(ax,bx),right:Math.max(ax,bx),top:Math.min(ay,by),bottom:Math.max(ay,by)};
});
const roadLeft=Math.min(...roadSegments.map(s=>s.left));
const roadRight=Math.max(...roadSegments.map(s=>s.right));
export const onRoad=(x,y,w)=>{
  if(y<227||y>288||x<roadLeft-w||x>roadRight+w)return false;
  for(let i=0;i<roadSegments.length;i++){
    const s=roadSegments[i];
    if(x<s.left-w||x>s.right+w||y<s.top-w||y>s.bottom+w)continue;
    const u=x-s.ax,v=y-s.ay;
    const k=Math.max(0,Math.min(1,(u*s.dx+v*s.dy)/s.length2));
    if(Math.hypot(u-s.dx*k,v-s.dy*k)<w)return true;
  }
  return false;
};

const at=(stop,k,id,verb,title,hint,lines,action,choices)=>stop(id,ROAD[k][0],ROAD[k][1],verb,title,hint,lines,action,choices);
export function longRoad(stop){
  return [
    {...at(stop,'wake','waking','Look','Under the cedars','Look at what you’re holding.',[
      ['bank','Under the cedars','Elias raised you in the cottage up the road. At dusk you heard his voice calling from both ends of the trail at once. You’ve stopped running. The footsteps haven’t.'],
      ['knot','A little wooden fish','You open your fist. A little wooden fish. Even in the dark, your thumb finds the chip in its fin.']
    ],'Get up')},
    {...at(stop,'lantern','lantern','Look','Find the old road','Follow the road north. Look for something pale beside the trail.'),quick:1},
    {...at(stop,'berries','berries','Pick','Something to eat','You have not eaten since yesterday. Look for red berries beside the road.'),quick:1},
    {...at(stop,'tags','tags','Listen','The prayer cord','Paper is moving in the rain ahead. Follow the road north to it.'),quick:1},
    {...at(stop,'trunk','trunk','Climb','A fallen cedar','A cedar has come down across the road. Climb over it.'),quick:1},
    {...at(stop,'reach','reach','Wait','The footsteps have stopped','Keep to the road. The bridge is ahead, and then the red banners.'),quick:1,auto:1},
    {...at(stop,'banners','banners','Run','Run for the red banners','Cross the wooden bridge. Keep running north between the red banners.'),quick:1,auto:1}
  ];
}
export const huntStop=(f,list)=>list.find(s=>!f.seen?.[s.id])||null;
/* True from the moment they wake until the lamp is lit. */
export const onLongRoad=f=>!!(f?.dawn?.road&&f.step===0&&!f.done&&!f.away);
/* Kasumi belongs to the settlement. Nobody rides her out of a nightmare. */
export const mareEarned=f=>!f?.dawn||f.step>5||!!(f.seen?.mareWater||f.seen?.mareCare||f.seen?.eastTrack||f.seen?.wreck||f.seen?.railHome);

/* How far behind it walks, and how it closes in as the road goes by. */
export const gapFor=seen=>seen?.tags?6.6:seen?.berries?8.2:seen?.lantern?10.5:13;
/* It hears feet. Running opens the distance a little; stopping hands it over. */
export function chasePace(gap,speed,misses=0){
  const ease=Math.min(.9,misses*.3);
  const want=speed<.6?4.6:speed*.93+(gap-4.4)*.55;
  return Math.max(2.3,Math.min(7.4,want))-ease;
}
/* The ring closes on 1. A press counts inside the window; each miss widens it. */
export function judge(k,misses=0,gentle=false){
  const open=Math.max(.3,.66-misses*.1-(gentle?.16:0));
  return k<open?'early':k<=1.02?'good':'late';
}

/* A missed roll or cut: the reach lands, they give onto one knee, then push up. */
export const MISS={strike:.3,held:.45,let:.9,end:2.3};
const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
export const missPose=(t,gentle=false)=>({
  kneel:ease(.36,1.1,t)*(1-ease(1.45,2.2,t)),
  jolt:gentle?0:Math.sin(Math.PI*Math.max(0,Math.min(1,(t-MISS.strike)/.6))),
});

/* Caught on the run: the touch lands at once, then it gives the road back. */
export const CATCH={end:MISS.end-MISS.strike,gap:6.4};

const LINES={
  lantern:[['','A travelling lantern, trodden flat. The glass is still warm.'],
    ['','Two sets of footprints lead away from it. You recognize your own. The other tracks have toes but no heels.']],
  berries:[['','Sour enough to close one eye. You eat every one of them.'],['','You stop chewing. Behind you, one more footstep. Then nothing.']],
  tags:[['','Old prayer slips on a cord. Someone has mended the knots, and not long ago.'],
    ['','A bell rings far up the road. You’d know that sound anywhere. It hangs over your front door.']],
  trunk:[['','Your knee opens again on the bark. You do not make a sound.']],
};

// Only the quoted words are recorded. The captions carry where they come from.
export const CALL='Come here.';
const CALLS=[[2.3,'Behind you: “'+CALL+'”',{gain:.6,lowpass:2600}],
  [3.86,'Ahead, too close: “'+CALL+'”',{gain:1.15}]];

// Optional responses use simulation time. Pausing or hiding the tab never eats a cue.
export function sceneCue(label,answer,enabled,kind){
  const button=document.createElement('button');
  button.type='button';button.id='sceneCue';
  if(kind)button.className=kind;
  const text=document.createElement('b');
  text.textContent=label;
  button.append(text);
  let closed=false,last=-1;
  function close(){
    if(closed)return;
    closed=true;button.remove();document.removeEventListener('keydown',key,true);
  }
  function press(e){
    e.preventDefault();e.stopPropagation();
    if(closed||!enabled())return;
    const next=answer();
    if(next)text.textContent=next;
    else close();
  }
  function key(e){
    if(e.code==='KeyE'&&enabled()){if(e.repeat){e.preventDefault();e.stopPropagation()}else press(e)}
  }
  // Holding Enter on the focused button is one knock, never two.
  button.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.stopPropagation();if(e.repeat)e.preventDefault()}
  };
  button.onclick=press;
  document.addEventListener('keydown',key,true);
  document.body.append(button);
  return {close,progress(k){
    const n=Math.round(Math.min(1,k)*48);
    if(!closed&&n!==last){last=n;button.style.setProperty('--remaining',1-n/48)}
  }};
}

export function createHunt(g){
  const {P,T}=g,S={ph:'',t:0,miss:0,still:0,echo:0,h:null,arm:null,spd:0,lx:0,ly:0,glance:0,seenIt:false,lock:null,beat:0};
  const f=()=>P.stats.lostForest,seen=()=>(f().seen??={});
  let ui=null,flightCue=null,queue=[];
  const say=(list,gap=2.6)=>list.forEach(([who,text],i)=>queue.push({at:S.clock+i*gap+.15,who,text}));
  S.clock=0;
  // Reuse one reach description while the fingers close, including during hit stop.
  const arm={from:[0,0],to:[0,0],k:0,cut:0};
  function extend(x,y,k){
    arm.from[0]=S.h.x/T;arm.from[1]=S.h.y/T;
    arm.to[0]=x;arm.to[1]=y;arm.k=k;arm.cut=0;
    S.arm=arm;
  }
  function drop(){if(S.h)g.removeEnemy(S.h);S.h=null}
  function spawn(x,y){
    drop();const h=g.makeHunter(x*T,y*T);h.fade=0;S.h=h;return h;
  }
  function lock(){S.lock=[P.x,P.y];g.release()}
  function prompt(kind){
    hide();
    ui=document.createElement('button');ui.id='huntCue';ui.type='button';ui.dataset.kind=kind;
    ui.innerHTML='<i></i><b>'+(kind==='roll'?'Roll':'Cut')+'</b>';
    ui.setAttribute('aria-label',kind==='roll'?'Roll when the ring closes':'Cut when the ring closes');
    const go=e=>{
      e.preventDefault();e.stopPropagation();
      if(ui===e.currentTarget&&S.ph===kind)press(kind);
    };
    ui.addEventListener('pointerdown',go);
    // Keyboard and assistive activation have no preceding pointerdown.
    ui.onclick=e=>{if(e.detail===0)go(e)};
    ui.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.stopPropagation();if(e.repeat)e.preventDefault()}
    };
    document.body.append(ui);
  }
  function ring(){
    const k=S.t/windup();
    if(ui){
      ui.style.setProperty('--k',Math.min(1,k));
      if(!S.answered&&judge(k,S.miss,g.gentle())==='good'&&!ui.hasAttribute('data-ready'))
        ui.setAttribute('data-ready','');
    }
    return k;
  }
  function hide(){ui?.remove();ui=null}
  function phase(ph){S.ph=ph;S.t=0;document.body.classList.toggle('huntCine',['rise','roll','cut','sever','glance','down','bridge','flight','caught'].includes(ph))}
  function reset(){
    flightCue?.close();flightCue=null;endCalls();
    bridgeCue?.close();bridgeCue=null;S.firstKnock=false;S.bridge=0;
    hide();drop();g.dread(null);S.arm=null;S.lock=null;queue=[];S.ph='';S.miss=0;
    S.glanceAt=0;S.climb=null;S.recoil=null;S.lift=S.vault=0;
    S.rolledOnce=S.rolled=S.cry=S.runMiss=S.echo=S.still=0;S.answered='';
    if(S.lying){S.lying=0;g.lie(false)}
    document.body.classList.remove('huntCine','huntRoad');S.on=false;
  }
  const windup=()=>(S.ph==='roll'?1.5:1.35)*(g.gentle()?1.7:1)*(1+.12*S.miss);

  function press(kind){
    if(!onLongRoad(f())||S.ph!=='roll'&&S.ph!=='cut')return false;
    if(!g.available())return true;
    /* Either button counts as an answer, but only the one asked for works. */
    if(S.answered)return true;
    const k=S.t/windup(),r=kind===S.ph?judge(k,S.miss,g.gentle()):'early';
    if(r!=='good'){
      if(k<.22)return true; /* a stray tap from the walk is not a mistake */
      S.answered='miss';ui?.classList.add('bad');g.sfx('deny');return true;
    }
    S.answered='good';ui?.classList.add('good');
    if(S.ph==='roll'){
      S.evadeX=P.x/T;S.evadeY=P.y/T;
      S.lock=null;g.roll(S.evadeX>ROAD.reach[0]?-1:1);g.sfx('hunterMiss');
      S.rolled=.75;hide();
      f().dawn.huntBeat='cut';
    }else{
      f().dawn.huntBeat='sever';
      delete f().dawn.huntMiss;
      sever();
    }
    g.save();
    return true;
  }
  function cutReady(){
    S.arm=null;phase('cut');S.answered='';S.rolledOnce=1;lock();
    const h=S.h;
    h.x=P.x;h.y=P.y-3.7*T;h.listen=0;
    P.angle=-Math.PI/2;P.face='up';
    prompt('cut');g.sfx('hunterWind');
    queue=[];say([['','Your heel is against a root. There is nowhere left to go.']],0);
  }
  function sever(){
    hide();phase('sever');S.miss=0;
    if(S.arm){S.arm.cut=.001;S.arm.k=1}
    g.cut();
    say([['','Your hands are empty. A blade of shadow made the cut.']],0);
  }
  function hurt(text){
    hide();S.miss++;S.struck=0;
    S.reachFrom=S.arm?S.arm.k:.12;extend(P.x/T,P.y/T,S.reachFrom);lock();g.sfx('hunterLunge');
    f().dawn.huntMiss=S.miss;
    phase('down');queue=[];
    // A hand already on them lands now; skip the reach in the recovery clock.
    S.lead=S.reachFrom>.9?MISS.strike:0;
    if(S.lead)strike();
    say([['',text]],0);
  }
  function strike(){
    S.struck=1;P.hp=Math.max(P.maxHp*.25,P.hp-P.maxHp*.12);g.hit();
  }
  function rise(){
    const {huntBeat,huntMiss}=f().dawn;
    phase('rise');
    S.miss=Number.isSafeInteger(huntMiss)&&huntMiss>0?Math.min(8,huntMiss):0;
    S.rolledOnce=huntBeat==='cut';
    /* wherever they left the road, it happens on the road */
    P.x=Math.max(439.4*T,Math.min(442.4*T,P.x));lock();
    /* it is already in front of them */
    const h=S.h||spawn(P.x/T,P.y/T-4.4);
    h.x=P.x;h.y=P.y-4.4*T;h.near=0;h.listen=1;h.fade=0;
    P.angle=-Math.PI/2;P.face='up';
    queue=[];
    if(huntBeat==='sever'){
      // Return on the impact shot with the joint already cut. No second
      // timing test and no attack on a new enemy or award of combat XP.
      h.fade=1;h.y=P.y-3.7*T;extend(P.x/T,P.y/T,1);sever();return;
    }
    say([['',S.rolledOnce?'You rolled clear. Watch its hand.':'The footsteps behind you have stopped.']],0);
    g.sfx('hunterStalk');
  }
  // Come out of the previous evening's supper already running down the
  // logging road. The storm bookmark owns the whole shot, never a pose.
  const flightLength=6.9;
  function arrive(){
    flightCue?.close();flightCue=null;queue=[];endCalls();
    document.querySelector('#subs .huntLine')?.remove();
    const [x,y]=ROAD.wake;
    P.x=x*T;P.y=y*T;P.moving=false;P.vx=P.vy=0;
    S.lx=P.x;S.ly=P.y;S.spd=0;
    phase('');g.release();
    if(!S.lying){S.lying=1;g.lie(true)}
    delete f().dawn.flight;
    g.save();g.refresh();
  }
  function startFlight(){
    g.release();g.lie(false);phase('flight');
    P.angle=Math.atan2(ROAD.wake[1]-ROAD.lantern[1],ROAD.wake[0]-ROAD.lantern[0]);
    P.face='down';P.dashT=P.rollT=P.jT=P.jz=P.vx=P.vy=0;
    S.foot=S.held=0;S.buckled=false;S.landed=false;S.lying=0;
    queue=[{at:S.clock+.72,who:'',text:'The next evening · South of the cottage'}];
    S.calls=CALLS.map(([at,text,tone])=>({at,text,tone}));
    g.warm(CALL);
  }
  function endCalls(){S.calls?.forEach(c=>c.clip?.stop());S.calls=null}
  // Save the audible cursor separately from the pose. A pause during the fall
  // must never put the runner back on their feet or repeat a landing.
  function hush(){
    const c=S.calls?.find(c=>c.clip?.live);
    if(!c)return;
    c.resume=c.clip.time||c.resume||0;
    c.waitAt=S.t;
    c.clip.stop();c.clip=null;c.given=false;
    document.querySelector('#subs .huntLine')?.remove();
  }
  function watch(){
    if(!S.calls?.some(c=>c.clip?.live))return;
    if(g.available())requestAnimationFrame(watch);else hush();
  }
  globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)hush()});
  // One voice at a time, in order. Each reaction starts when its line is heard.
  function calls(){
    const i=S.calls.findIndex(c=>!c.done),c=S.calls[i];
    if(!c)return;
    if(!c.given){
      if(S.t<c.at||i&&S.clock<S.calls[i-1].end+.4||g.speaking())return;
      c.given=true;c.clip=g.call(c.text,c.resume?{...c.tone,resume:c.resume}:c.tone);
      if(c.clip)requestAnimationFrame(watch);
    }
    const clip=c.clip,started=clip?.time>(c.resume||0);
    if(started||!clip?.live)c.waitAt=null;
    if(c.heard==null&&(started||!clip?.live))c.heard=S.t-(started?clip.time:0);
    if(!clip?.live){c.done=true;c.end=S.clock}
  }
  function heed(){
    const [a,b]=S.calls.map(c=>c.heard==null?-1:S.t-c.heard);
    return {glance:ease(0,.34,a)*(1-ease(.95,1.45,a)),flinch:ease(0,.14,b)*(1-ease(.34,.9,b))};
  }
  function flight(){
    calls();
    // The run waits on the path for a line that cannot be heard yet.
    const waiting=S.calls.find(c=>c.waitAt!=null||c.heard==null&&S.t>c.at);
    const hold=waiting?.waitAt??waiting?.at??S.t,over=Math.max(0,S.t-hold);
    if(over)S.t=hold;
    S.held=over?(S.held||0)+over:0;
    // Skip is offered once both lines are over, so it never cuts one off.
    if(!flightCue&&S.calls.every(c=>c.done))
      flightCue=sceneCue('Skip',()=>{arrive()},()=>S.ph==='flight'&&g.available(),'flightSkip');
    const t=S.t,tail=Math.min(1,Math.max(0,(t-4.1)/.74));
    // Brake over one last stride. Plant the hands before the body settles.
    const u=(Math.min(t,4.1)+.74*tail*(1-.5*tail))/4.47;
    const [x,y]=ROAD.lantern;
    P.x=(x+(ROAD.wake[0]-x)*u)*T;
    P.y=(y+(ROAD.wake[1]-y)*u)*T;
    P.moving=tail<1&&S.held<.15; // a frame or two of audio start is no halt
    if(t<4.25&&t>=S.foot){S.foot=t+.34;g.sfx('step')}
    if(!S.buckled&&t>=3.98){S.buckled=true;g.buckle()}
    if(!S.lying&&t>=4.34){S.lying=1;g.lie(true)}
    if(!S.landed&&t>=4.56){S.landed=true;g.sfx('rustle');g.buzz(15)}
    if(t>=flightLength&&S.calls.every(c=>c.done&&t-c.heard>1))arrive();
  }
  function startRun(){
    phase('run');S.lock=null;S.arm=null;
    const dawn=f().dawn;
    const atBridge=dawn.huntBeat==='bridge'&&typeof dawn.bridgeReply==='boolean';
    if(!atBridge)delete dawn.huntBeat;
    delete dawn.huntMiss;
    seen().reach=true;g.save();g.refresh();
    const h=S.h||spawn(P.x/T,P.y/T+6);
    h.x=P.x;h.y=P.y+5.6*T;h.fade=0;h.near=0;h.listen=0;S.grace=1.5;S.lx=P.x;S.ly=P.y;S.spd=4;
    if(atBridge){
      S.bridge=1;
      S.grace=dawn.bridgeReply?3:1.6;
    }
    g.camera(-Math.PI/2);
    queue=[];say([['',atBridge?'Run north to the red banners!':'The Hunter’s right behind you. Run!']],0);
  }

  function use(stop){
    if(!stop?.quick||stop.auto)return false;
    const id=stop.id;
    if(S.climb||seen()[id])return false;
    // Do not pull the camera back to the berry patch after a later discovery.
    S.glanceAt=0;
    if(id==='berries'){g.pick();P.food=Math.min(100,(P.food||0)+34);P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.15)}
    if(id==='lantern'){g.pick();g.sfx('crockery')}
    if(id==='tags'){g.sfx('bellFar');setTimeout(()=>g.sfx('bellFar'),2300)}
    if(id==='trunk'){
      S.climb={t:0,x:P.x,y:P.y,to:ROAD.trunk[1]-2.5};
      document.body.classList.add('huntCine');
      g.release();g.sfx('rustle');
    }
    queue=[];say(LINES[id]);
    // The far side becomes the checkpoint only after both feet have landed.
    if(id==='trunk'){g.refresh();return true}
    seen()[id]=true;
    if(id==='berries')S.glanceAt=S.clock+4.4;
    if(id!=='trunk')g.sfx('ui');
    g.save();g.refresh();
    return true;
  }

  function stalk(dt,moving){
    const s=seen(),gap=gapFor(s);
    if(!s.waking)return;
    // Once the footsteps die away, stay absent until rise(). Otherwise a
    // complete enemy is created and immediately discarded every simulation step.
    if(s.trunk&&!S.h)return;
    if(!S.h){const h=spawn(P.x/T-.4,Math.min(309,P.y/T+gap+3));h.listen=0}
    const h=S.h,dx=P.x-h.x,dy=P.y-h.y,d=Math.hypot(dx,dy)||1,far=d/T;
    const gone=s.trunk; /* past the fallen cedar the footsteps stop, and that is worse */
    h.fade+=((gone||far<gap-2.6?0:.96)-h.fade)*Math.min(1,dt*(gone?1.4:1.1));
    if(gone&&h.fade<.05){drop();g.dread(null);return}
    h.stun=1;h.hp=h.maxHp;h.near=0;h.listen=moving?0:1;
    /* it never gets there first: walk at it and it is simply further back in the rain */
    if(far<gap-2.6&&h.fade<.12){h.x=P.x+(Math.random()-.5)*3*T;h.y=Math.min(309*T,P.y+(gap+1.5)*T)}
    if(moving&&far>gap){const sp=Math.min(d,Math.max(2,S.spd*1.04)*T*dt*(far>gap+3?1.8:1));h.x+=dx/d*sp;h.y+=dy/d*sp}
    h.face=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    if(moving){S.still=0;S.echo=1}
    else if(S.echo&&(S.still+=dt)>.42){
      g.farStep(1-Math.min(.75,far/18));if(S.echo++>=(s.tags?2:1))S.echo=0;S.still=.02;
    }
    g.dread(Math.max(0,.34-far*.025));
  }

  let bridgeCue;
  function bridge(){
    S.bridge=1;g.sfx('bell');
    // Undefined means the player has not finished the call. A single knock
    // interrupted by a reload can still be retried. Silence is a valid outcome.
    if(typeof f().dawn.bridgeReply==='boolean'||P.y<=ROAD.banners[1]*T+8)return;
    S.firstKnock=false;S.knockAt=-1;S.answeredAt=null;
    phase('bridge');lock();S.h.listen=1;
    queue=[];g.say('Elias','Knock twice if you can hear me!');
    const duration=g.gentle()?5:3.2;
    S.end=duration;
    bridgeCue=sceneCue('Knock',()=>{
      S.knockAt=S.t;g.sfx('cord');g.buzz(14);
      if(!S.firstKnock){S.firstKnock=true;return 'Again'}
      f().dawn.bridgeReply=true;f().dawn.huntBeat='bridge';g.save();
      S.answeredAt=S.t;S.end=S.t+1.65;
      S.h.echoYaw=Math.PI*.64;
      g.say('Elias','I hear you! Run past the red banners!');
      g.sfx('bellFar');
    },()=>S.ph==='bridge'&&g.available());
  }
  function bridgeTick(){
    bridgeCue.progress(S.t/S.end);
    if(S.t<S.end)return;
    bridgeCue.close();bridgeCue=null;
    const answered=S.answeredAt!=null;
    S.h.listen=answered?1:0;
    S.lock=null;S.grace=answered?3:1.6;
    phase('run');g.camera(-Math.PI/2);
    if(!answered){
      // Save a partial signal only when the bell closes the window.
      // Before then a reload can still retry both knocks.
      f().dawn.bridgeKnocks=S.firstKnock?1:0;
      f().dawn.bridgeReply=false;f().dawn.huntBeat='bridge';g.save();
      g.say('',S.firstKnock?'One knock, then the bell. Run for the red banners!':'The bell rings again. Run for the red banners.');
    }
  }
  function caught(){
    const h=S.h,dx=h.x-P.x,dy=h.y-P.y,a=Math.atan2(dy,dx);
    S.runMiss=(S.runMiss||0)+1;P.hp=Math.max(P.maxHp*.25,P.hp-P.maxHp*.1);g.hit();
    // No release: a held stick or key carries straight on after the rise.
    g.lie(false);S.lock=[P.x,P.y];P.moving=false;P.dashT=P.dashBuf=P.rollT=P.vx=P.vy=0;
    // Swing round to the south while still close, then back straight away.
    S.recoil={a,turn:Math.atan2(Math.cos(a),Math.sin(a)),r:Math.hypot(dx,dy)};
    g.sfx('hunterLunge');phase('caught');h.listen=0;h.near=1;h.openArm=1;extend(P.x/T,P.y/T,1);recoil();
    queue=[];g.say('','Get up. Get up. Run.');
  }
  function recoil(){
    const h=S.h,{a,turn,r}=S.recoil,angle=a+turn*ease(.15,.5,S.t),d=r+(CATCH.gap*T-r)*ease(.5,1.6,S.t);
    P.jT=P.jz=0; // a jump pressed mid-catch must not carry them off
    h.x=P.x+Math.cos(angle)*d;h.y=P.y+Math.sin(angle)*d;h.near=1-ease(.3,1.2,S.t);
    const yaw=Math.atan2(P.x-h.x,P.y-h.y);h.echoYaw=yaw;
    h.face=Math.abs(h.x-P.x)>Math.abs(h.y-P.y)?(h.x<P.x?'right':'left'):(h.y<P.y?'down':'up');
    // The rig's struck-arm flinch: fingers open on the touch, then jerk away.
    if(S.t<1.1){h.counterTime=S.t<.3?S.t/1.2:.25+.75*Math.min(1,(S.t-.3)/.8);h.counterYaw=yaw-Math.PI}
    else unflinch(h);
    if(S.t<.6)extend(P.x/T,P.y/T,1-ease(.25,.6,S.t));else S.arm=null;
    g.dread(Math.max(.25,1-d/T/8));
    if(S.t<CATCH.end)return;
    unflinch(h);S.lock=null;S.recoil=null;S.grace=1.6;S.lx=P.x;S.ly=P.y;S.spd=4;
    phase('run');g.camera(-Math.PI/2);
  }
  function unflinch(h){delete h.openArm;delete h.counterTime;delete h.counterYaw}
  function run(dt){
    const h=S.h;if(!h){startRun();return}
    h.stun=1;h.hp=h.maxHp;h.fade=Math.min(1,h.fade+dt*1.4);
    // Grace holds the Hunter, never the bridge call or the banners.
    const grace=S.grace>0;
    if(grace){S.grace-=dt;h.near=.5}
    else if(h.echoYaw!=null){delete h.echoYaw;h.listen=0}
    const dx=P.x-h.x,dy=P.y-h.y,d=Math.hypot(dx,dy)||1,gap=d/T;
    if(!grace){
      const v=chasePace(gap,S.spd,S.runMiss||0),step=Math.min(d,v*T*dt);
      h.x+=dx/d*step;h.y+=dy/d*step;h.near=Math.max(0,Math.min(1,1-(gap-1.4)/3));
      h.face=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
      g.dread(Math.max(.25,1-gap/8));
      if((S.beat-=dt)<=0){S.beat=Math.max(.34,gap*.12);g.sfx('heart');if(gap<3)g.buzz(12)}
    }
    if(!S.bridge&&P.y<226*T&&(grace||gap>=1.2)){bridge();if(S.ph==='bridge')return}
    if(!grace&&gap<1.2&&!(P.jT>0)){caught();return} // a hop may be over something solid
    if(P.y<ROAD.banners[1]*T+8){
      delete f().dawn.huntBeat;
      seen().banners=true;phase('watch');h.near=0;delete h.echoYaw;h.x=Math.max(438.8*T,Math.min(442.2*T,h.x));h.y=Math.max(h.y,ROAD.line*T);
      g.dread(null);g.sfx('hunterRetreat');S.runMiss=0;
      g.say('','The Hunter stops at the red banners.');
      queue=[{who:'',text:'It stands in the rain, waiting for you to come back out.',at:S.clock+3.2}];
      g.save();g.refresh();
    }
  }

  function tick(dt){
    const F=f();
    if(!onLongRoad(F)){if(S.on)reset();return}
    if(!S.on){
      g.prepareHunterAudio?.();
      S.on=true;document.body.classList.add('huntRoad');S.lx=P.x;S.ly=P.y;
      const s=seen();
      // A later checkpoint proves the route, not which optional clues
      // were collected. Never wake up under the cedars after the chase.
      if(s.reach||s.banners){
        const incomplete=!s.waking||!s.lantern||!s.berries||!s.tags||!s.trunk||!s.reach;
        if(incomplete){
          s.waking=true;
          for(const id of ['lantern','berries','tags','trunk'])s[id]||='passed';
          s.reach=true;g.refresh();
        }
      }
      // Older saves recorded the climb from the approach side of the solid log.
      if(s.trunk===true&&!s.reach&&!s.banners&&P.y>=ROAD.trunk[1]*T&&Math.abs(P.x/T-ROAD.trunk[0])<4.7){
        delete s.trunk;g.refresh();
      }
      if(!s.waking&&F.child?.done&&F.dawn.flight===1&&F.line==null&&!g.gentle())startFlight();
      else if(!s.waking){delete F.dawn.flight;S.lying=1;g.lie(true)}
      else if(s.banners){const h=spawn(440.4,ROAD.line+.3);h.fade=1;phase('watch')}
      else if(s.reach){
        // Resume on the bridge only after a completed signal. A single
        // knock may be retried. The old approach remains the fallback.
        if(F.dawn.huntBeat==='bridge'&&typeof F.dawn.bridgeReply==='boolean')
          g.place(...ROAD.bridge);
        else g.place(...ROAD.again);
        phase('');
      }
    }
    S.clock+=dt;S.t+=dt;
    while(queue.length&&queue[0].at<=S.clock){const q=queue.shift();g.say(q.who,q.text)}
    if(S.ph==='flight'){flight();return}
    const inst=Math.min(9,Math.hypot(P.x-S.lx,P.y-S.ly)/Math.max(dt,1e-3)/T);S.lx=P.x;S.ly=P.y;
    S.spd+=(inst-S.spd)*Math.min(1,dt*5);
    if(S.rolled>0)S.rolled-=dt;
    if(S.lock){P.x=S.lock[0];P.y=S.lock[1];P.vx=P.vy=0;P.moving=false}
    const s=seen();
    if(S.lying&&s.waking){S.lying=0;g.lie(false)}
    if(s.waking&&!S.ph&&!S.climb){
      /* whatever they walk past, they walk past: the road never sends them back */
      const order=['lantern','berries','tags'];
      for(let i=0;i<3;i++){const id=order[i],next=i<2?ROAD[order[i+1]][1]+3:ROAD.trunk[1]+2.4;
        if(!s[id]&&P.y<next*T){s[id]='passed';g.refresh()}}
      if(!s.trunk&&P.y<(ROAD.trunk[1]-.35)*T){
        if(P.y<(ROAD.trunk[1]-2)*T){s.trunk='passed';S.glanceAt=0;g.refresh()}}
    }
    if(S.climb){
      // Finish the approach before pushing off. A tap at the edge of
      // interaction range must clear the same bark as one against the log.
      const c=S.climb;c.t+=dt;
      const u=Math.min(1,c.t/1.25),a=Math.min(1,u/.32),step=a*a*(3-2*a);
      const v=Math.max(0,(u-.24)/.76),over=v*v*(3-2*v);
      const toe=Math.min(c.y,(ROAD.trunk[1]-.41)*T);
      S.lock=null;P.x=c.x+(ROAD.trunk[0]*T-c.x)*step;
      P.y=c.y+(toe-c.y)*step+(c.to*T-toe)*over;
      P.vx=P.vy=0;P.angle=-Math.PI/2;P.face='up';P.moving=false;
      if(S.vault<.28&&u>=.28)g.sfx('step');
      S.lift=.88*Math.sin(Math.PI*v);S.vault=u;
      if(u>=1){S.climb=null;S.lift=0;S.vault=0;document.body.classList.remove('huntCine');s.trunk=true;g.save();g.refresh();g.sfx('step');g.shake(.1)}
      return;
    }
    if(S.ph==='glance'){
      if(S.t>2.1){phase('');S.lock=null;g.camera(-Math.PI/2)}
      else if(S.h){S.h.fade=1;S.h.stun=1;S.h.listen=1}
      return;
    }
    if(!S.ph&&S.glanceAt&&S.h&&S.clock>S.glanceAt+(P.moving?2.5:0)){
      S.glanceAt=0;const h=S.h;h.x=P.x+.5*T;h.y=P.y+6.6*T;h.fade=1;phase('glance');lock();g.sfx('hunterStalk');g.sfx('heart');
      queue=[];say([['','Stay still. The Hunter’s listening.']],0);return;
    }
    if(!S.ph){
      if(s.reach&&!s.banners){startRun();return}
      if(s.trunk&&!s.reach&&P.y<ROAD.reach[1]*T){rise();return}
      if(!s.banners)stalk(dt,inst>.35);
      return;
    }
    const h=S.h;if(h){h.stun=1;h.hp=h.maxHp}
    if(S.ph==='rise'){
      h.fade=Math.min(1,S.t/1.1);h.near=Math.max(0,(S.t-1.2)*1.2);g.dread(Math.min(.8,S.t*.4));
      if(S.t>2.1){
        if(S.rolledOnce)cutReady();
        else {phase('roll');S.answered='';prompt('roll');g.sfx('hunterWind')}
      }
    }else if(S.ph==='roll'){
      const k=ring();
      h.near=Math.min(1,.35+k);h.listen=0;
      if(S.answered==='good'){
        const u=Math.min(1,(.75-S.rolled)/.4);extend(S.evadeX,S.evadeY,u);
        if(S.rolled<=0)cutReady();
      }else{
        if(k>1.02||S.answered==='miss'&&k>.9)hurt('Its hand blocks the road. Roll under it when the ring closes.');
      }
    }else if(S.ph==='cut'){
      const k=ring();
      h.near=1;extend(P.x/T,P.y/T,Math.min(1,.12+k*.88));g.dread(1);
      if(k>1.02||S.answered==='miss'&&k>.9)hurt('It’s got your ankle! Cut at the white joint.');
    }else if(S.ph==='down'){
      const t=S.t+S.lead,out=Math.min(1,t/MISS.strike);
      h.near=t<MISS.held?1:Math.max(.4,1-(t-MISS.held));
      if(!S.struck&&t>=MISS.strike)strike();
      if(t<MISS.let)extend(P.x/T,P.y/T,t<MISS.held?S.reachFrom+(1-S.reachFrom)*out*out:1-ease(MISS.held,MISS.let,t));
      else S.arm=null;
      if(t>MISS.end){
        phase(S.rolledOnce?'cut':'roll');S.answered='';h.x=P.x;h.y=P.y-(S.rolledOnce?3.7:4.4)*T;prompt(S.ph);g.sfx('hunterWind');
      }
    }else if(S.ph==='sever'){
      if(S.arm)S.arm.cut=S.t;
      h.near=Math.max(0,1-S.t);h.listen=S.t>.5?1:0;h.y-=Math.max(0,1.2-S.t)*1.6*T*dt;h.fade=Math.max(0,1-Math.max(0,S.t-1.5));
      if(S.t>.9&&!S.cry){S.cry=1;g.sfx('hunterRetreat');g.shake(.4)}
      if(S.t>2.9){S.cry=0;startRun()}
    }else if(S.ph==='bridge')bridgeTick();
    else if(S.ph==='caught')recoil();
    else if(S.ph==='run')run(dt);
    else if(S.ph==='watch'){
      h.near=0;h.listen=1;h.face='up';h.y+=(ROAD.line*T-h.y)*Math.min(1,dt*2);
    }
    if(S.ph==='run')S.rolledOnce=0;
  }

  function cam(){
    if(!S.on)return null;
    const h=S.h,px=P.x/T,py=P.y/T;
    if(S.ph==='flight'){
      const u=Math.min(1,Math.max(0,(S.t-3.98)/1.68)),settle=u*u*(3-2*u);
      return {id:'wake',at:{x:px,y:py},yaw:.5+.4*(1-settle),dist:4.1-settle,
        pitch:.13+.17*settle,y:1.06-.71*settle,low:1,rim:2.8,snap:1};
    }
    if(S.climb){
      if(g.gentle())return {id:'climb',at:{x:px,y:py},yaw:.95,dist:4.1,pitch:.16,y:1.39,low:1};
      const u=S.vault;
      return {id:'climb',at:{x:px,y:py*.68+(ROAD.trunk[1]-1.15)*.32},snap:1,
        yaw:1.28+.39*u,dist:3.45-.4*u,pitch:.22,y:.89+.88*S.lift,low:1,rim:4.5,lift:S.lift};
    }
    if(!seen().waking&&!document.getElementById('forestScene'))return {id:'wake',at:{x:px,y:py},yaw:.5,orbit:.03,dist:3.1,pitch:.3,y:.35,low:1,rim:2.8};
    if(!h)return null;
    if(S.ph==='glance')return {id:'huntGlance',at:{x:(px*.55+h.x/T*.45),y:(py*.55+h.y/T*.45)},yaw:Math.PI+.28,dist:5.2,pitch:.06,y:1.4,low:1};
    if(S.ph==='rise')return {id:'huntRise',at:{x:h.x/T,y:h.y/T+1.4},yaw:.22,dist:6.35-Math.min(1,S.t*.5),pitch:-.04,y:1.8,low:1,gnd:1,rim:2.7};
    // Move in with the falling shoulder, then return before the next ring.
    if(S.ph==='down'&&!g.gentle()){
      const t=S.t+S.lead,w=ease(MISS.strike,1.14,t)*(1-ease(1.52,MISS.end,t));
      const cut=S.rolledOnce;
      return {id:cut?'huntCut':'huntRoll',at:{x:px+(cut ? .15:.1)*(1-w),y:py-(cut ? .75:1.3)*(1-w)},
        yaw:(cut ? .42:.3)+.7*w,dist:(cut?5.25:5.5)-2.46*w,pitch:(cut ? .04:.07)+.09*w,
        y:(cut?1.49:1.55)-.93*w,low:1,rim:(cut?3.8:1.85)+3.6*w,snap:1};
    }
    if(S.ph==='roll'||S.ph==='down'&&!S.rolledOnce)return {id:'huntRoll',at:{x:px+.1,y:py-1.3},yaw:.3,dist:5.5,pitch:.07,y:1.55,low:1,rim:1.85};
    if(S.ph==='cut'||S.ph==='down')return {id:'huntCut',at:{x:px+.15,y:py-.75},yaw:.42,dist:5.25,pitch:.04,y:1.49,low:1,rim:3.8};
    if(S.ph==='sever'&&!g.gentle()){
      // Cut only after the player's strike lands. Return to the chase on its existing beat.
      // Stay on the child's side of the axis. Frame the struck joint in
      // its original position, even as the Hunter recoils away from it.
      const dz=h.y/T-py;
      if(S.t<.8)return {id:'severJoint',at:{x:px,y:py-.79},yaw:1.12,dist:3.9+.38*S.t,pitch:.1,y:1.42,low:1,gnd:1,rim:5.1};
      const reveal=Math.min(1,(S.t-.8)/1.6);
      return {id:'severRain',at:{x:px,y:py+dz*.38},yaw:.38-.16*reveal,dist:5.36+reveal,pitch:.055,y:1.64,low:1,gnd:1,rim:1.96};
    }
    if(S.ph==='sever')return {id:'huntSever',at:{x:px-.1,y:py-.8},yaw:-.45-S.t*.06,dist:5.2+S.t*.2,pitch:.1,y:.95,low:1};
    if(S.ph==='bridge'&&!g.gentle()){
      const reply=S.answeredAt!=null&&S.t>S.answeredAt+.32;
      return reply?{id:'hunterHears',at:{x:h.x/T,y:h.y/T},yaw:Math.PI-.54,dist:5.35,pitch:.09,y:1.87,low:1}:
        {id:'bridgeCall',at:{x:px,y:py},yaw:Math.PI+.45,dist:3.1,pitch:.13,y:.92,low:1,rim:2.25};
    }
    // Look back down the road. Hold the child in the foreground and
    // let the Hunter recede in depth, clear of the side rails on phones.
    if(S.ph==='caught'&&!g.gentle()){
      const u=ease(.28,1.37,S.t),dx=h.x/T-px,dy=h.y/T-py;
      const wide=globalThis.innerWidth>globalThis.innerHeight;
      return {id:'huntCaught',at:{x:px+dx*.17,y:py+dy*.17},yaw:2.54+.17*u,
        dist:(wide?5.44:4.45)-.75*u,pitch:(wide?.016:.09)+.04*u,y:1.74-.4*u,low:1,rim:4.4,snap:1};
    }
    if(S.ph==='run'||S.ph==='caught')return {id:'huntRun',dist:3.6,pitch:.2,y:1.05,k:.8};
    return null;
  }
  const held=()=>!!(S.on&&(S.climb||S.ph&&S.ph!=='watch'));
  return {tick,use,press,cam,reset,state:S,held,
    onRoad:()=>S.on&&S.ph!=='watch',
    busy:()=>held()&&S.ph!=='run',
    climbing:()=>!!S.climb,
    /* the knee: they limp until there is something to run from */
    pace:()=>S.on&&!S.ph?.7:1,
    view(){const F=f();return onLongRoad(F)?{held:held(),seen:F.seen||{},arm:S.arm,cutNext:!!S.rolledOnce,miss:S.ph==='down'?missPose(S.t+S.lead,g.gentle()):S.ph==='caught'?missPose(S.t+MISS.strike,g.gentle()):null,heed:S.ph==='flight'&&!g.gentle()?heed():null,lift:S.lift||0,vault:S.vault||0,ph:S.ph,t:S.ph==='down'?S.t+S.lead:S.t}:null}};
}

/* The fallen cedar is solid for good. The gap past its crown is not. */
export const cedarHit=(f,x,y,r)=>!!f?.dawn?.road&&Math.abs(y-ROAD.trunk[1]+1.15)<.46+r&&Math.abs(x-ROAD.trunk[0]-.4)<4.3+r;
