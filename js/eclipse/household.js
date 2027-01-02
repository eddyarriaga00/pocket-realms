import {helpFrom,greeting} from './arlen-bonds.js';
import {signal} from './personal-history.js';
import {lineSeconds} from '../line-time.js';
import {replyStart,replyGap} from './thread.js';
import {hallHint,hallStation,fieldStop} from './first-class.js';
import {stations, familyLines, chooseResponse, decisionHint, escapeLine} from './cellar.js';
import {breachWarning} from './night-carry.js';
import {walkToSeal,sealMark,sealYaw} from './breach-walk.js';
// Station coordinates are local to chapterLayout. Zero dwell points take
// walkers around furniture. Only story memories are serialized.
const routes={
  peer:[[4.28,3.6,-1.57,7,'write'],[4.28,7.3,-1.57,6,'sort']],
  breach:[[7.42,3.6,-.55,6,'brace'],[6.43,4.1,1.16,4,'brace']],
  Elias:[[6.37,5.3,-1.57,6,'ladle'],[7.2,2.23,3.14,7,'warm'],[8.68,4.92,1.57,5,'inspectVial']],
  Elena:[[4.62,6.3,-.64,5,'fold'],[4.56,7.87,-1.57,8,'fold'],[4.55,4.2,0,0],[4.1,2.55,-1.57,6,'smooth'],[4.55,4.2,0,0]],
  Daniel:[[5.85,3.56,0,9,'sort'],[6.61,2.21,3.14,8,'warm']],
  Lily:[[6.1,6.38,3.14,6,'count'],[5.42,6.57,-.96,3,'count'],[5.33,8.15,-1.57,5,'fold']],
  sick:[[3.6,2.28,-1.57,8,'warm'],[3.6,2.28,-1.57,6,'smooth']],
  bedside:[[4.26,2.96,-2.3,6,'smooth'],[5.83,2.64,3.14,5,'warm']],
  Leo:[[7.87,3.58,0,4,'stir'],[9.51,3.48,1.57,3,'count'],[9.63,2.18,1.57,6,'smooth']],
  Amelia:[[8.17,6.47,3.14,7,'sort'],[9.63,6.54,0,9,'write'],[10.82,6.54,0,4,'sort']],
  tutor:[[5,3.1,1.2,6,'sort'],[5,5.34,1.58,5,'warm'],[5,7.29,1.6,4,'sort']],
  ward:[[7.43,2.56,3.14,7,'sort'],[9.35,3.2,0,0],[9.91,4.33,1.57,8,'smooth'],[9.35,3.2,0,0]],
  latch:[[6.25,2.67,0,8,'sort'],[6.25,2.67,0,5,'warm']],
  tea:[[6.52,5.12,-1.57,6,'stir'],[8.56,5,1.57,6,'sort']]
};
export function populate(L,f,lastSeal=false,morning=false){
  const h=L.house={people:[],close:0,time:0,until:0,next:3,mem:f.household||{}};
  function add(name,key=name){
    const route=key==='guest'?stations[name]:routes[key], [x,z,yaw,wait,work]=route[0];
    h.people.push({name,route,x,z,yaw,wait,work,index:0,beat:h.people.length*1.79,lines:0});
  }
  if(L.chapter==='keeperHome'){
    if(morning){
      add('Lily');
      Object.assign(h.people[0],{x:4.45,z:3.83,yaw:0,work:null,facing:true});
      return;
    }
    if(lastSeal){
      add('Elias','breach');
      Object.assign(h.people[0],{x:6.94,z:4.26,yaw:.14});
      h.alarm=true;h.lastSeal=true;h.mem={thread:3};
      return;
    }
    if(f.campaign&&f.edition===1&&!f.done&&f.mode!=='hardcore'&&(f.step===4||f.step===5))h.quietRug=true;
    if(f.child?.done&&f.child.waved){h.oldWave=true;f.household=h.mem}
    h.alarm=f.step===1&&f.edition===1&&!!f.seen?.measure;
    if(f.step<2&&!f.seen?.farewell)add('Elias',h.alarm?'breach':'Elias');
    h.family=!!(f.dawn&&f.step<2&&h.people.length);
    if(h.family&&!h.mem.response&&!h.mem.thread){
      for(const name of Object.keys(stations))add(name,'guest');
    }
    if(h.alarm){
      if(h.mem.escape)h.escape=h.mem.escape;
      h.next=1.1;
      // A resumed vigil is already in place; only the live binding walks there.
      if(h.mem.thread===3&&h.people[0]?.name==='Elias')Object.assign(h.people[0],{...sealMark,yaw:sealYaw,work:'brace'});
    }
    if(f.step===8){
      h.recovery=true;h.rested=!!f.seen?.rest||f.edition!==1;add('Daniel','latch');h.people[0].seated=true;
      add('Elena','tea');
    }
  }
  if(L.campus){h.college=f.hall;add(L.campus.student,'peer');return}
  if(L.chapter==='starHall'&&f.hall){
    h.college=f.hall;
    // The survey advances outdoors. Capture its current destination once
    // on re-entry, while the indoor lessons still update in place.
    const field=f.seen?.soundPost&&fieldStop(f);
    if(field)h.fieldBrief=[field.title,'Leave by the south mat. '+field.hint];
    add('Sen','tutor');return;
  }
  const duty=[10,11,12,16,17].includes(f.step);
  h.supper=L.chapter==='washHome'&&f.step===9;
  if(L.chapter==='washHome'){
    if(!duty)add('Elena');
    h.visits=f.dawn?.visits;
    h.feverVisit=!!(f.seasons&&f.step===16);
    h.ill=h.feverVisit&&!f.seen?.vigil&&!f.seen?.shift;
    add('Daniel');
    // The mended axe frees Daniel to work at the stove between tool checks.
    if(f.dawn?.visits?.mend&&!h.ill)h.people.at(-1).route=[...routes.Daniel,[6.61,2.21,3.14,5,'stir']];
    if(!h.ill&&helpFrom(f,'Daniel')==='bind'){
      const a=h.people.at(-1);
      a.route=[[5.85,3.56,0,12,'sort'],...a.route.slice(1)];
    }
    add('Lily',h.ill?'bedside':'Lily');
    add('Leo',h.ill?'sick':'Leo');
    add('Amelia');
    if(f.dawn?.visits?.class||helpFrom(f,'Amelia')==='study')h.people.at(-1).route=[...routes.Amelia,[10.82,6.54,0,6,'write']];
  }
  if(L.chapter==='herbHall'&&duty)add('Elena','ward');
  // The quest actions live on the street. Visiting the actual rooms during
  // the vigil should tell the player which door to use when they leave.
  if(f.seasons&&f.step===16&&(L.chapter==='herbHall'||h.feverVisit)){
    const m=f.seen||{};
    h.wardTask=m.shift?['The night shift','Outside the infirmary, choose Help to start your shift.']:
      m.vigil?['The winter rota','Choose Fill at the well. Amelia will help you carry the kettle.']:
      m.remedy?['The third bell','Choose Sit at the washhouse door to wait with Lily.']:
      m.fever?['A measured dose','Choose Fetch outside the infirmary to collect the medicine.']:
      ['The quiet room','Choose Check outside the washhouse to stay with Leo.'];
  }
}
function say(h,a,text,seconds=6){
  h.speaker=a.name;h.text=text;h.until=h.time+seconds;h.next=h.until+12;
  a.talking=true;
}
// Yesterday's supper predates the wet coat, the scraped knee and the knocks.
const supperLines={
  Elena:'Two blue stitches, see? That way even in the dark I can sort the clinic linen from our own.',
  Daniel:'Put your heel on that loose board. There. Now I can drive the nail straight.',
  Lily:'I saved the chair by the fire. Sit down before Leo decides he was here first.',
  Leo:'It wasn’t me. The table wobbles. Here, push down on your end.',
  Amelia:'Hold the page still for me. I’m trying to draw that knot Elias ties with one hand.'
};
const chatter={
  Elias:['Smell that? The root’s starting to catch.','Hold still a moment. Did you hear the floor knock?'],
  Daniel:['That leg’s a bit short. Pass me a scrap of wood.','There. Try leaning on the table now.'],
  Elena:['Blue stitch out, Lily. That one goes upstairs.','Mind your fingers on the wringer.'],
  Lily:['One, two, three… Leo, stop moving them!','I saved the chair by the fire.'],
  Leo:['It wasn’t me. The table wobbles.','Try the bottom of the pot. That’s the good bit.'],
  Amelia:['I need my ruler back before the bell.','Who left flour in my ink?']
};
// The practice line belongs to this room visit. Only a completed
// exchange becomes a memory, never a real escape or a consumed spool.
const byLatch=(x,z)=>Math.hypot(x-10,z-.52)<1.48;
// Reconstruct the next spoken cue from the actual checkpoint. No timers
// or dialogue cursors go into the save, including on a return to the sill.
function cellarCue(h){
  const m=h.mem;
  if(h.escape==='open')return 'Feet first. I’ve got the thread. Run for the lamp by the birches.';
  if(h.escape)return 'The window’s to the right of the fire. Lift the latch. I’ll feel it when you tug.';
  if(m.thread===3){
    if(m.response&&!m.held)return 'Put your weight here. Hold the cellar door with me!';
    return m.practiced?'Can you feel that? Just like we practised. Look at me a moment.':
      'There. I can hold it now. Let me see your face.';
  }
  if(m.thread===2)return 'Tie one end around my wrist and one around yours. Leave enough to reach the trees.';
  if(m.thread===1)return 'Bring me the red thread from the desk on your right.';
  if(h.family&&!m.response)return 'Hear those feet below us? We stopped walking. They didn’t.';
  return 'Stay off the split boards! Come here, quickly.';
}

const clear=(L,x,z)=>L.pieces.every(([,u,v,w,d,o])=>o.walk||o.wall||
  Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))>=.3);
function crowds(a,x,z,u,v,r){
  const next=(u-x)**2+(v-z)**2;
  return next<r*r&&next<(u-a.x)**2+(v-a.z)**2;
}
function blockingGuest(h,a,x,z){
  for(const b of h.people)if(b!==a&&crowds(a,x,z,b.x,b.z,.68))return b;
}
const turns=[0,.55,1.1,1.57,-.55,-1.1,-1.57];
// Bend a departing step around anyone standing in it. A boxed-in walker
// eventually squeezes past, so nobody is stranded in the cottage.
function stepPast(L,a,vx,vz,len,x,z,dt){
  const heading=Math.atan2(vx,vz);
  // If progress along the aisle stalls, wait briefly, then squeeze by.
  // Do not reverse the sidestep on alternate frames in a narrow gap.
  const progress=a.inAisle?a.z:-Math.abs(vx);
  if(a.progress==null||progress>a.progress+.09){
    a.progress=progress;a.stuck=0;
  }else a.stuck+=dt;
  if(a.stuck>1.5)a.squeezeUntil=L.house.time+.65;
  const nx=a.x+Math.sin(heading)*.1,nz=a.z+Math.cos(heading)*.1;
  const guest=blockingGuest(L.house,a,nx,nz);
  if(!a.detour&&(guest||crowds(a,nx,nz,x,z,.6))){
    a.side=vx*((guest?.z??z)-a.z)-vz*((guest?.x??x)-a.x)>0?1:-1;
  }
  // Leave room on the furniture side before turning the corner.
  if(a.inAisle&&a.z<6.3&&a.x<6.35)a.side=1;
  if(a.inAisle&&a.z<8.5&&a.x>8.26)a.side=-1;
  for(const turn of turns){
    const yaw=heading+turn*(a.side||1),nx=a.x+Math.sin(yaw)*len,nz=a.z+Math.cos(yaw)*len;
    // Squeezing past a person never means walking through furniture.
    if(turn&&a.detour&&Math.cos(yaw-a.yaw)<-.25&&L.house.time<a.turnAfter)continue;
    if(!clear(L,nx,nz))continue;
    if(L.house.time>=(a.squeezeUntil??0)&&(crowds(a,nx,nz,x,z,a.stuck>.75?.5:.6)||blockingGuest(L.house,a,nx,nz)))continue;
    if(turn<0)a.side=-(a.side||1);
    if(turn)a.turnAfter=L.house.time+.4;
    a.detour=!!turn;
    a.x=nx;a.z=nz;a.yaw=yaw;return;
  }
}
// The person who answered stays long enough to turn to the child and offer
// their help. Only room time: another line or walking off releases them.
function acknowledge(h,L,dt,x,z){
  const {person:a}=h.ack;
  const d=Math.hypot(x-a.x,z-a.z);
  h.ack.range=Math.min(h.ack.range??Infinity,Math.max(2.4,d+1.15));
  if(h.speaker!==a.name||!h.text||h.text!==h.offerLine||d>h.ack.range){
    h.ack=null;a.goAt=h.time;a.talking=false;return;
  }
  a.facing=true;a.talking=true;
  if(h.ack.at==null){
    // A touch can land while we occupy the same spot. Back into
    // the aisle first, even when the two positions coincide exactly.
    // Elena can hear a warning given to either child across the supper
    // table. Use the open end of the table before crossing to the hearth.
    let u=x,v=z;
    if(a.name==='Elena'&&d>1.16&&z<6.1){
      if(a.x<6.38&&a.z>=6.12){u=6.5;v=6.34}
      else if(a.z>3.78&&x<6.18){u=6.45;v=3.55}
      else if(a.z>3.78&&x>8.68&&z<4.25){u=8.33;v=3.54}
    }
    if(a.name==='Daniel'&&d>1.16&&a.x<6.2&&z>3.9&&x>6.2){u=6.36;v=3.57}
    const direct=u===x&&v===z;
    const distance=direct?d:Math.hypot(u-a.x,v-a.z);
    const gap=direct?d-1.15:distance;
    const speed=a.name==='Elena'&&d>2?2.42:1.6;
    const len=Math.sign(gap)*Math.min(Math.abs(gap),dt*speed);
    const nx=a.x+(distance>.001?(u-a.x)/distance:-.96)*len;
    const nz=a.z+(distance>.001?(v-a.z)/distance:.28)*len;
    if(Math.abs(len)>.001&&h.time-h.ack.from<4.1&&clear(L,nx,nz)){
      if(!blockingGuest(h,a,nx,nz)){
        a.x=nx;a.z=nz;a.facing=direct;a.yaw=Math.atan2(u-a.x,v-a.z);return;
      }
      h.ack.blocked=(h.ack.blocked||0)+dt;
      if(h.ack.blocked<1.35)return;
    }
    h.ack.at=h.time;a.work='handOver';
  }
  a.yaw=Math.atan2(x-a.x,z-a.z);
  a.beat=h.time-h.ack.at;
  if(a.beat>=2.6){h.ack=null;a.goAt=h.time;a.talking=false}
}

const takenAt=1.6,giveSeconds=2.6,glideSeconds=.45,placeSeconds=1.8;
function offerSpoon(h,L,dt,x,z){
  const give=h.spoonGive,a=give.person;
  if(give.left!=null){if(h.time-give.left>=glideSeconds)h.spoonGive=null;return}
  const age=h.time-give.at,d=Math.hypot(x-a.x,z-a.z);
  if(age>=giveSeconds||d>2.2){
    a.work=null;a.wait=Math.max(a.wait,1);
    // Saved as Aster's already: leaving before contact sends it after them.
    h.spoonGive=age<takenAt?{left:h.time}:null;return;
  }
  a.talking=!!h.text&&h.speaker===a.name;a.facing=true;
  a.yaw=Math.atan2(x-a.x,z-a.z);
  // Close the last step to arm's length before the hand comes up.
  const len=Math.min(d-.9,dt*1.4);
  if(age<.7&&len>.001){
    const nx=a.x+(x-a.x)*len/d,nz=a.z+(z-a.z)*len/d;
    if(clear(L,nx,nz)&&!blockingGuest(h,a,nx,nz)){a.x=nx;a.z=nz;a.work=null;return}
  }
  a.work='handOver';a.gift='spoon';a.beat=age;
}
export function tickHouse(L,dt,x,z){
  const h=L.house;
  h.time+=dt;
  if(h.drill||h.frameLine){
    h.frameLine=(h.frameLine||0)+(Number(!!h.drill)-(h.frameLine||0))*(1-Math.exp(-dt*5));
    if(!h.drill&&h.frameLine<.001)h.frameLine=0;
  }
  if(h.drill&&(!byLatch(x,z)||(h.drill===3&&h.time-h.pullAt>h.replyAt+1.25))){
    h.drill=0;
    if(!h.mem.practiced)h.until=h.time;
  }
  if(h.drill===3){
    const age=h.time-h.pullAt-h.replyAt;
    if(h.answered<2&&age>=h.answered*replyGap){
      h.answered++;
      if(h.answered===2)say(h,h.people[0],h.repeat?'You waited. I wondered if you would.':'Two back. That’s me saying I heard you.',3.8);
    }
  }
  if(h.choosing&&Math.hypot(x-h.people[0].x,z-h.people[0].z)>=1.85){
    h.choosing=false;h.people[0].askAt=null;h.until=h.time;h.next=h.time+3;
  }
  if(h.focus&&((!h.choosing&&h.time>=h.until)||Math.hypot(x-h.focus.x,z-h.focus.z)>1.95))h.focus=null;
  // Let the last person cross the rug before bringing the lens down to
  // the child's height. A fast player can bind before Daniel is clear.
  const crossing=h.focus&&h.departure&&h.people.some(a=>a.goAt!=null&&a.z<6.7);
  h.close+=(Number(!!h.focus&&!crossing)-h.close)*(1-Math.exp(-dt*5));
  if(h.focus){h.cx=h.focus.x;h.cz=h.focus.z}
  if(!h.choosing&&h.time>=h.until)h.text=null;
  if(h.ack)acknowledge(h,L,dt,x,z);
  if(h.departure){
    // Everyone moves to a clear aisle first, then through the south door.
    for(let i=h.people.length-1;i>0;i--){
      const a=h.people[i];
      if(h.time<a.goAt)continue;
      a.work=null;a.facing=false;a.talking=false;
      // Avoid the supper table, the desk and the person bracing the seal.
      const right=a.name==='Leo'||a.name==='Amelia';
      const across=right?8.33:6.26;
      // Give Lily space to count with the child on the mat.
      const lane=h.ack?.person.name==='Lily'&&a.name==='Daniel'?7.94:right?7.48:6.56;
      const turning=!a.inAisle&&Math.abs(across-a.x)>.08;
      if(!turning)a.inAisle=true;
      const vx=turning||a.z<6.2?across-a.x:lane-a.x;
      const vz=turning?0:9.95-a.z;
      const dist=Math.hypot(vx,vz);
      if(dist<.08||h.evacuation&&(a.z>9.7&&Math.abs(a.x-7)<1.4||a.z>9.4&&Math.hypot(x-lane,z-9.95)<.8)){
        h.people.splice(i,1);continue;
      }
      if(h.evacuation)stepPast(L,a,vx,vz,Math.min(dist,dt*2.5),x,z,dt);
      else{
        const speed=Math.min(1,dt*2.5/dist);
        a.x+=vx*speed;a.z+=vz*speed;a.yaw=Math.atan2(vx,vz);
      }
    }
    if(h.people.length===1)h.departure=false;
  }
  if(h.spoonGive)offerSpoon(h,L,dt,x,z);
  if(h.spoonPlace?.reach!=null&&h.time-h.spoonPlace.reach>=placeSeconds)h.spoonPlace=null;
  for(const a of h.people){
    if(a.goAt!=null||a===h.spoonGive?.person)continue;
    a.talking=!!h.text&&h.time<h.until&&a.name===h.speaker;
    a.facing=(a.talking||h.choosing&&a===h.focus)&&Math.hypot(x-a.x,z-a.z)<2.6;
    if(h.drill){
      a.facing=true;a.beat+=dt;continue;
    }
    if(a.seated){a.beat+=dt;continue}
    if(h.alarm&&h.mem.thread===3){
      if(a.name==='Elias'&&walkToSeal(a,dt,x,z)){
        a.work=null;a.facing=false;a.beat+=dt;continue;
      }
      a.work='brace';
    }
    if(a.talking&&!(h.departure&&a.name==='Elias')){
      if(h.alarm)a.beat+=dt;
      continue;
    }
    if(h.alarm&&h.mem.thread===3){
      if(a.name!=='Elias')a.yaw=Math.atan2(6.91-a.x,4.38-a.z);
      a.beat+=dt;continue;
    }
    if(a.wait>0){
      a.wait-=dt;
      a.beat+=dt;
      if(a.wait>0)continue;
      a.index=(a.index+1)%a.route.length;
      a.work=null;
    }
    const [u,v,yaw,wait,work]=a.route[a.index];
    const dx=u-a.x,dz=v-a.z,d=Math.hypot(dx,dz);
    const step=Math.min(d,dt*(a.name==='Daniel'?.68:a.name==='Leo'?1.39:1.08));
    const nx=a.x+dx*step/(d||1),nz=a.z+dz*step/(d||1);
    const near=Math.hypot(nx-x,nz-z);
    if((!h.departure||h.evacuation)&&near<.65&&near<Math.hypot(a.x-x,a.z-z)){a.facing=true;continue}
    a.x=nx;a.z=nz;
    if(d>step){a.yaw=Math.atan2(dx,dz);continue}
    a.yaw=yaw;a.wait=wait;a.work=work;
    if(!wait)a.index=(a.index+1)%a.route.length;
  }
  if(h.alarm){
    if(!h.lastSeal&&!h.climb&&!h.choosing&&h.time>=h.next&&h.people[0]?.name==='Elias'){
      say(h,h.people[0],cellarCue(h));
      h.next=Infinity; // One reminder per action, never a looping bark.
    }
    return;
  }
  if(h.drill||h.college)return;
  const pets=h.pets;
  if(pets?.greeting&&!pets.spoken&&!h.text&&!h.focus&&!request(L)&&h.people[0]?.name==='Elias'){
    pets.spoken=true;
    pets.lineUntil=h.time+3.6;
    say(h,h.people[0],pets.greeting===pets.cat?
      'There you are. Warm paws first. Then you can have my lap.':
      'Give me that paw. Another burr? You took the long way home.',3.6);
    return;
  }
  if(h.time>=h.next&&h.people.length&&!request(L)){
    // Let the other child answer before the next worker takes a turn.
    if(h.reply){
      const {person,text}=h.reply;
      h.reply=null;say(h,person,text,4);return;
    }
    const i=h.exchange||0,a=h.people[i%h.people.length];
    const lines=h.ill&&a.name==='Lily'?['I changed the cloth. Is that cooler?','Try another sip. Just a little.']:
      h.ill&&a.name==='Leo'?['Could you shut the curtains?','What time is it?']:
      h.visits?.stair&&a.name==='Daniel'?['Try the third step on your way out.','Still quiet. I went up in my boots last night.']:
      h.visits?.boots&&a.name==='Lily'?['My key? It’s on a string now.','Check your boots before you put them on. Trust me.']:
      h.visits?.watch&&a.name==='Lily'?['How many bells tonight, Leo?','You can leave your boots by the door. I’ll take first watch.']:
      h.visits?.broth&&a.name==='Elena'?['Leave two stems for seed, please.','I can smell the broth from the stairs.']:
      h.family&&a.name!=='Elias'?[supperLines[a.name]]:L.chapter==='washHome'||a.name==='Elias'?chatter[a.name]:
      L.chapter==='herbHall'?['Two knots for the red bottles.','Another clean sheet, please.']:
      a.name==='Daniel'?['North window shuts properly now.']:['I put the kettle on.'];
    if(a.wait>0){
      if(a.name==='Elias'&&h.oldWave&&!h.alarm&&!h.mem.waveRecalled){
        h.mem.waveRecalled=true;
        say(h,a,'I used to watch for that hand above the grass. Now I can see your whole head.',5);
      }else say(h,a,lines[Math.floor(i/h.people.length)%lines.length],4);
      h.exchange=i+1;
      if(a.name==='Lily'){
        h.reply={person:h.people.find(p=>p.name==='Leo'),text:h.family?'I was here first. I only got up for a spoon.':h.ill?'Will you stay a bit?':h.visits?.watch?['Five. I rang the last one myself.','Wake me when it’s my turn. Promise?'][Math.floor(i/h.people.length)%2]:chatter.Leo[Math.floor(i/h.people.length)%2]};
        h.next=h.until+.45;h.exchange++;
      }
    }
  }
}

const bindingTitles=['Red thread','Bind the thread','Answer Elias'];
const binding=[
  ['thread','study','Take cord','Red thread','Find the red thread on the writing desk to the right.'],
  ['thread',null,null,null,'Carry the thread to Elias beside the split boards.'],
  ['thread',null,null,null,'Stay by Elias. Answer him when you’re ready.']
];
const errands={
  keeperHome:[
    ['peel','brew','Take peel','Orange','Take orange peel from the apothecary on the right.'],
    ['peel','supper','Season','Stew','Stir the peel into the stew at the table.']
  ],
  washHome:[
    ['spoon',null,null,null,'Ask Leo for a sixth spoon.'],
    ['spoon','supper','Set spoon','Your bowl','Set the bent spoon beside your bowl.'],
    ['linen','wash','Fold','Linen','Fold a clean sheet at the tubs on the left.'],
    ['linen','quilt','Tuck in','Sheet','Tuck the clean sheet into the bed on the right.']
  ]
};
function request(L){
  const m=L.house.mem;
  if(L.house.recovery){
    if(m.tea===1)return ['tea','shelf','Take cups','Two cups','Fetch two spare cups from the shelf on the left.'];
    if(m.tea===2)return ['tea','supper','Pour tea','Three cups','Set the cups on the supper table.'];
    return;
  }
  if(L.house.alarm)return binding[m.thread-1];
  if(L.chapter==='keeperHome'&&L.house.people[0]?.name==='Elias')return errands.keeperHome[m.peel-1];
  if(L.chapter==='washHome'){
    // The first supper scene resolves the spoon even on the outdoor
    // shortcut. Preserve partial saves without restarting it years later.
    if(L.house.feverVisit)return;
    if(L.house.supper&&(m.spoon===1||m.spoon===2))return errands.washHome[m.spoon-1];
    if(m.linen===1||m.linen===2)return errands.washHome[m.linen+1];
  }
}
// Give the compass the same errand as the room prompt. Resolve moving
// residents from their live route and reuse the fixture's actual position.
const hallLabels={shelf:'Roll',study:'Desk',orrery:'Rings',altar:'Oath'};
export function houseTarget(L,point,x=7,z=9.2){
  const h=L.house,m=h.mem;
  if(h.college){
    const station=L.campus?(h.college[L.chapter]?'exit':'class'):hallStation(h.college);
    if(h.fieldBrief||station==='exit')return;
    // Either register and all four desks work. Match the nearest usable
    // fixture, including the one bench that actually starts a wing lesson.
    let best=Infinity;
    for(const piece of L.pieces){
      if(L.campus?piece[5].act?.course!==L.chapter:piece[0]!==station)continue;
      const d=(piece[1]-x)**2+(piece[2]-z)**2;
      if(d>=best)continue;
      best=d;point.x=piece[1];point.y=piece[2];
    }
    if(best===Infinity)return;
    point.label=L.campus?'Bench':hallLabels[station];
    return point;
  }
  if(h.feverVisit||h.alarm||h.drill)return;
  const job=request(L);
  let name,fixture=job?.[1];
  if(h.supper&&!m.spoon)name='Lily';
  else if(h.supper&&m.spoon===1)name='Leo';
  else if(h.supper&&!fixture)fixture='supper';
  else if(h.recovery&&!job)name=m.tea===3?'Daniel':'Elena';
  if(name){
    const resident=h.people.find(a=>a.name===name);
    if(!resident)return;
    point.x=resident.x;point.y=resident.z;point.label=name;
  }else if(fixture){
    const piece=L.pieces.find(p=>p[0]===fixture&&p[5].act?.find);
    if(!piece)return;
    point.x=piece[1];point.y=piece[2];
    point.label=fixture==='supper'?'Table':fixture==='quilt'?'Bed':fixture==='wash'?'Tubs':fixture==='brew'?'Peel':'Shelf';
  }else return;
  return point;
}
export function houseHint(L,includeSpeech=true){
  const h=L.house;
  if(L.campus){
    const c=L.campus;
    if(h.college[L.chapter])return [c.name,'✓ '+c.course+' complete. Leave south or practise again at the centre table.'];
    return [c.name,c.course+' at the centre table. '+c.student+' is to the west. South to the hall.'];
  }
  if(h.college)return includeSpeech&&h.text?[h.speaker,h.text]:h.fieldBrief||hallHint(h.college);
  if(h.choosing)return ['Your promise','“I’ll keep the lamp lit.”  /  “You gave me a home.”'];
  if(includeSpeech&&h.text)return [h.speaker,h.text];
  if(h.wardTask)return h.wardTask;
  if(h.family&&h.alarm&&!h.mem.response&&!h.mem.thread)return ['Footsteps below',decisionHint];
  if(h.mem.response&&h.mem.thread===3&&!h.mem.held&&!h.escape)return ['Hold the cellar door','Go to the split boards beside Elias. Choose Hold.'];
  if(h.drill===3)return ['Red cord','The line rests across your palm.'];
  if(h.drill)return ['Window practice',h.drill===1?'Give the cord a tug. Walk away to let go.':'Tug again to signal you’re safe.'];
  if(h.escape)return h.escape==='open'?['Beyond the sill','Climb through the open window. Run to the birches by the lamp.']:
    ['The north window','Lift the latch on the window to the right of the fire.'];
  const task=request(L);
  if(h.recovery&&!task)return h.mem.tea===3?['Three cups',h.rested?
    'Speak to Daniel beside the fire. Choose Stay beside him when you’re ready.':
    'Speak to Daniel beside the fire, then leave by the south mat.']:
    ['Two guests','Elena is making tea. Ask her what she needs.'];
  if(h.supper&&!h.mem.spoon)return [L.name,'Speak to Lily by the supper table. She’s counting spoons.'];
  if(h.alarm&&task)return [bindingTitles[h.mem.thread-1],task[4]];
  if(h.alarm&&!task)return ['Under the cottage','Speak to Elias before the boards give way.'];
  if(h.supper&&h.mem.spoon===3)return [L.name,task?
    task[4]+' Or choose Share meal at the table.':
    (h.mem.desk?'Choose Share meal at the table.':'Talk to Amelia, or choose Share meal at the table.')];
  if(L.chapter==='keeperHome'&&!task&&h.people.length&&h.people.every(a=>h.mem.talked?.[cottageTalk(h,a.name)]))
    return [L.name,'Leave by the south mat when you’re ready.'];
  return [L.name,task?.[4]||(h.people.length?'Walk up to someone to talk. Leave at the south mat.':'Walk up to furnishings. Leave at the south mat.')];
}
// A new story phase can give the same person a new conversation.
function cottageTalk(h,name){
  if(h.recovery)return 'tea:'+name+':'+(name==='Daniel'&&h.mem.tea===3?'after':'before');
  if(h.alarm)return 'cellar:'+name;
  return 'supper:'+name+(name==='Elias'&&h.mem.goodBowl?':bowl':'');
}
export function houseActions(L,x,z,act){
  const out=[],job=request(L),h=L.house;
  // The rehearsal has its own latch. Never offer the breach actions here.
  if(h.climb||h.windowLesson)return [];
  if(h.escape){
    if(byLatch(x,z))return [h.escape==='open'?
      {k:'Climb out',sub:'Birches',story:1}:{k:'Unlatch',sub:'Window',job:'latch'}];
    return [];
  }
  if(h.family&&h.alarm&&!h.mem.thread&&!h.mem.response){
    if(act?.find==='keeperHome:study')return [{k:'Search',sub:'Desk',job:'respond',choice:'search'}];
    if(z>=8&&Math.abs(x-7)<1.45)return [{k:'Freeze',sub:'By the door',job:'respond',choice:'freeze'}];
    const near=h.people.filter(a=>Math.hypot(x-a.x,z-a.z)<1.85);
    return near.map(a=>({k:a.name==='Elias'?'Help':'Warn',sub:a.name,job:'respond',choice:a.name==='Elias'?'help':'warn'}));
  }
  if(!h.alarm&&h.people[0]?.name==='Elias'&&h.drill!==3&&byLatch(x,z))
    out.push(h.drill?{k:'Tug',sub:h.drill===1?'First pull':'Once more',job:h.drill===1?'firstPull':'replyPull'}:
      h.mem.practiced?{k:'Signal',sub:'Red cord',job:'repeatPull'}:{k:'Practice',sub:'Red cord',job:'practice'});
  if(act?.find==='keeperHome:supper'&&!h.alarm&&h.people[0]?.name==='Elias'&&h.mem.peel===3&&!h.mem.goodBowl)
    out.push({k:'Swap bowls',sub:'For Elias',job:'goodBowl'});
  if(h.supper&&h.mem.spoon===3&&act?.find==='washHome:supper')
    out.push({k:'Share meal',sub:'Continue',story:9});
  if(job?.[1]&&act?.find===L.chapter+':'+job[1])out.push({k:job[2],sub:job[3],job:job[0]});
  for(const a of L.house.people){
    const distance=Math.hypot(x-a.x,z-a.z);
    if(distance>=1.85||a.goAt!=null)continue;
    if(h.recovery&&h.rested&&a.name==='Daniel'&&h.mem.tea===3&&(a.lines||h.mem.talked?.['tea:Daniel:after']))
      out.push({k:'Stay',sub:'Third day',story:8});
    if(h.alarm&&h.mem.thread===2)out.push({k:'Bind',sub:'Elias',job:'thread'});
    if(h.alarm&&h.mem.thread===3){
      if(h.mem.response&&!h.mem.held)return [{k:'Hold',sub:'Cellar door',job:'hold'}];
      if(h.choosing)return [{k:'Keep lit',sub:'The lamp',job:'light'},{k:'Thank him',sub:'For home',job:'home'}];
      out.push({k:'Answer',sub:'Elias',job:'answer'});
    }
    if(L.chapter==='keeperHome'&&h.mem.talked?.[cottageTalk(h,a.name)])continue;
    out.push({k:'Talk',sub:a.name,resident:a.name,distance});
  }
  return out.sort((a,b)=>(a.distance||0)-(b.distance||0));
}
export function interact(L,f,action){
  const h=L.house,m=h.mem;
  f.household=m;h.reply=null;
  function line(name,text){
    const a=h.people.find(p=>p.name===name);
    say(h,a,text,7);
    a.facing=true;
    // An answer without a recording still gets its reading time.
    h.asked={text,until:h.time+Math.min(7,lineSeconds(text))};
  }
  h.focus=null;
  if(action.job==='respond'){
    const reply=chooseResponse(h,f,action.choice);
    if(!reply)return;
    line(...reply);
    h.departure=true;h.next=h.until+.35;
    h.evacuation=f.edition===1&&f.mode!=='hardcore';
    // Move Elias back to the east edge of the split before Daniel crosses.
    const keeper=h.people[0];
    keeper.index=0;keeper.wait=0;keeper.work=null;
    for(let i=1;i<h.people.length;i++){
      const a=h.people[i];
      a.goAt=h.time+({Elena:.1,Daniel:1.1,Lily:.65,Leo:1.4,Amelia:.3})[a.name];
      if(!h.evacuation)continue;
      a.talking=a.facing=false;a.stuck=0;
      if(a.name!==reply[0])continue;
      a.goAt=Infinity;a.talking=a.facing=true;a.work=null;a.gift=m.escapeItem;
      h.offerLine=h.text;h.ack={person:a,from:h.time};
    }
    return;
  }
  if(action.job==='hold'){
    m.held=true;h.focus=h.people[0];
    line('Elias',escapeLine[m.escapeItem]);
    h.speaker='At the cellar';h.next=h.until+.35;
    return;
  }
  if(action.job==='repeatPull'){
    h.drill=2;h.pullAt=h.time;h.repeat=true;
    line('Elias','One for wait. I remember.');return;
  }
  if(action.job==='practice'){
    h.repeat=false;
    h.drill=1;h.pullAt=null;
    line('Elias','Say the river’s too loud for us to hear each other. How do we talk? Here, tug your end of the thread.');return;
  }
  if(action.job==='firstPull'){
    h.drill=2;h.pullAt=h.time;
    line('Elias','One pull means wait. Two means safe. Give it one more tug. “I waxed the thread so it won’t swell in the wet. Here, pull against my hand.”');return;
  }
  if(action.job==='replyPull'){
    h.drill=3;h.pullAt=h.time;m.practiced=true;
    h.answered=0;h.replyAt=replyStart(h.repeat);
    h.text=null;h.until=h.time;return;
  }
  if(action.job==='answer'){
    h.choosing=true;h.focus=h.people[0];h.focus.askAt=h.focus.beat;
    line('Elias','If I’m late coming home… will you leave a light for me?');return;
  }
  if(action.job==='light'||action.job==='home'){
    h.choosing=false;f.promise=action.job;
    h.escape=m.escape='latched';
    h.focus=h.people[0];h.focus.askAt=null;
    line('Elias',(f.promise==='light'?'Then I’ll know the way.':'You gave me a home, too.')+' Climb out the window to the right of the fire. At the birches, tug twice so I know you’re safe.');
    return;
  }
  if(action.job==='latch'){
    h.escape=m.escape='open';
    const plan=signal(f),warning=breachWarning(f);
    if(warning){
      const cue=plan==='rope'?'Two tugs at the birches. ':plan==='lamp'?'Follow the light I held up for you. ':'';
      line('Elias',cue+warning);
      return;
    }
    if(plan){
      line('Elias',plan==='rope'?'Keep the thread loose enough to tug twice. I remember our signal. If you hear me calling, keep running.':'See the light? I held it high like you asked. Follow it out. Even if you hear me calling, keep running.');
      return;
    }
    line('Elias',f.dawn?'If the forest calls your name, keep moving. Even if it sounds like me.':m.practiced?'Just like we practiced. I’ll answer you. Go.':'Go. I’ll hold it until you reach the trees.');return;
  }
  if(action.job==='thread'){
    if(++m.thread===2)line('Elias','Bring the thread over here. I need both hands to hold the breach shut.');
    else{
      h.focus=h.people[0];
      line('Elias','My sword’s under the red banners. If that thing follows you, cut where its shadow meets the ground.');
      h.next=h.until+.45;
    }
    return;
  }
  if(action.job==='goodBowl'){
    m.goodBowl=true;
    line('Elias','You switched them. Here, turn the crack away from your lip. There. Now we can both eat.');
    return;
  }
  if(action.job==='tea'){
    if(++m.tea===2)line('Elena','The chipped one is fine. Turn the crack away from the lip.');
    else line('Elena',m.goodBowl?'You turned the crack away from your lip before I could show you. Elias taught you that, didn’t he?':'You set the cracked one by your own place. Who taught you that?');
    return;
  }
  if(action.job==='peel'){
    if(++m.peel===2)line('Elias','Just the rind. Bring it over to the stew.');
    else line('Elias','There. Your mother used to sneak that in when I wasn’t looking.');
    return;
  }
  if(action.job==='spoon'){
    m.spoon=3;h.spoonGive=null;
    if(f.mode!=='hardcore')h.spoonPlace={at:h.time};
    line('Lily','Six. Now you can’t leave before breakfast.');return;
  }
  if(action.job==='linen'){
    if(++m.linen===2)line('Lily','Clean edge in. Take it to the bed on the right.');
    else line('Lily','You found the little stitched star! I did that bit.');
    return;
  }
  const name=action.resident,a=h.people.find(p=>p.name===name);
  if(L.chapter==='keeperHome')(m.talked||={})[cottageTalk(h,name)]=true;
  const again=a.lines++%2,atHome=L.chapter==='washHome';
  if(h.college){h.focus=a;line(name,(h.fieldBrief||hallHint(h.college))[1]);return}
  if(h.family&&name!=='Elias'){
    h.focus=a;line(name,(h.alarm?familyLines:supperLines)[name]);return;
  }
  let text;
  switch(name){
    case 'Elias':
      if(h.alarm){
        m.thread||=1;
        text=['','It’s after your shadow. Get the red thread from my desk. I can only seal the breach from below.',
          'Tie the thread around my wrist. I can hold the breach shut a little longer.',
          'The sword is under the red banners. Whatever you hear, keep running.'][m.thread];break;
      }
      if(f.seen?.larch==='pitch'&&!m.peel){
        m.peel=1;
        text='Pitch in your hair again? A little oil will get it out. Then bring me orange peel from the shelf.';
        break;
      }
      if(f.seen?.waymark&&!m.peel){
        m.peel=1;
        text='My thumb healed. You should’ve seen your face when you hit it the second time. Pass me the orange peel by the bottles?';
        break;
      }
      m.peel||=1;
      text=['','Stew’s bitter. Find the orange peel by my bottles, will you?','Stir it into the pot. One turn, nice and slow.',
        m.goodBowl?'The last of the rye is yours. I’ve had the best bowl in the house.':again?'One day you’ll have to make this without me. Write it down.':'You take the good bowl. I know which way to hold the cracked one.'][m.peel];break;
    case 'Lily':
      if(h.feverVisit)break; // Bedside dialogue below takes priority over chores.
      if(h.supper)m.spoon||=1;
      if(!h.supper||m.spoon===3)m.linen||=1;
      text=h.supper&&m.spoon===1?'Five spoons. I counted twice. Can you ask Leo for one more?':
        h.supper&&m.spoon===2?'Put it by your bowl. You sit beside me.':
        m.linen===1?'Help with the beds? Fold one sheet at the wash tubs.':
        m.linen===2?'Right bed. Look for a star in the corner.':
        again?'I can stitch your initials next.':'You can have the window side.';break;
    case 'Leo':
      if(h.supper&&!m.spoon)text='Lily’s counting again. Ask her how many places we need.';
      else if(h.supper&&m.spoon===2)text='Put the bent one beside your bowl. I’ll sit across from you.';
      else if(h.supper&&m.spoon===1){
        m.spoon=2;
        if(f.mode!=='hardcore')h.spoonGive={at:h.time,person:a};
        text='Take mine. The bend gets the corners. Put it by your bowl.';
      }
      else text=again?'Lily counts everything. Even the stairs.':'Don’t straighten the spoon. Took me a week to get it right.';
      break;
    case 'Amelia':
      text=f.age>=18?'Leave me a margin in your lecture notes. I’ll check your sums.':
        again?'The line down the middle? Fine. You can have another inch.':'Pull up a stool. If we share the candle, we can both read.';
      m.desk=true;break;
    case 'Elena':
      if(h.recovery){
        m.tea||=1;
        text=['','The kettle’s singing. Can you find two more cups on the shelf?','Put them on the table. I’ll pour.',
          'You’ve been here alone all this time? I could hardly manage one winter.'][m.tea];break;
      }
      text=L.chapter==='herbHall'?(again?'Read the last column. Nobody walks home alone.':'Feel the knots on the bottle. Two means keep it off your tongue.'):
        atHome?(again?'We keep the key inside the flour tin. Now you know.':'If you wake before the bell, there’s bread under the cloth.'):
        'Three cups. You remembered us before you even sat down.';break;
    case 'Daniel':
      text=!atHome?(m.tea===3?'I keep counting the chairs at home. Give me until the third morning. There’s something I want to ask you.':
        'I can’t stand yet, but I can mend a latch. Give me a moment to fit the spring.'):f.age>=18?
        'I’ll walk you to the gate. You earned the rest of that walk yourself.':
        again?'I can mend a chair. Still working on this leg.':'I left a nail by the door for your coat. As long as you want it.';
  }
  if(atHome&&again&&f.dawn?.trust?.[name]){
    if(name==='Daniel'&&f.seen?.shelter)text=f.seen.shelter==='raise'?
      'I went back to check those crates. Dry blankets, wet boots. We’ll need another one for the boots.':
      f.seen.shelter!=='drip'?'I passed the shelter on my way home. Six pairs of boots lined up outside. Six, just like us.':
      'I kept the first bit of rope we used on that shelter. When the rain comes I still go out and check your knot.';
    if(name==='Daniel'&&f.seen?.wreck==='tide'&&(!f.seen.shelter||a.lines%4===0))
      text='See that stripe on the rain barrel? I got the idea from your ferry drawing. When the water falls below it, Leo knows it’s his turn at the well.';
    if(name==='Amelia'&&f.seen?.wreck==='steps')text='I tried your steps on paper. If I make each one a little wider, Dad could use them with his bad leg.';
    if(name==='Leo'&&f.seen?.boundary&&(!h.supper||m.spoon===3))text='I know where the note stops now. Tomorrow, will you come to the well with me anyway?';
  }
  if(atHome&&again&&name==='Elena'&&f.seen?.place){
    if(f.family==='time')text='That drawer sticks. Lift it a little if you ever want the paper. Now, will you taste this for salt?';
    if(f.family==='accept')text='Daniel tried to copy the thumbprints into my recipe book. Mine came out looking like a potato.';
    if(f.family==='elias')text='I put the names inside your collar, in the order you asked. Green thread for Elias.';
  }
  if(atHome&&again&&f.dawn?.visits&&!request(L)){
    const v=f.dawn.visits;
    if(name==='Leo'&&v.watch)text='I could hear the bells in my sleep. Then I heard you counting. That helped.';
    if(name==='Daniel'&&v.mend)text='I checked the axe after a week. Still tight. You can borrow it any time.';
    if(name==='Lily'&&v.tin)text='I put the tea tin by the stove. Sometimes I warm an extra cup for him too.';
    if(name==='Amelia'&&v.class)text=v.class.errors?'One more round before supper?':'Three right. Just wait till I get to set the questions.';
  }
  if(atHome&&!again&&!h.supper&&!request(L)){
    const familiar=greeting(f,name);
    if(familiar)text=familiar;
  }
  if(atHome&&h.feverVisit){
    if(name==='Leo')text=h.ill?'Can you tell Lily I’m sorry I woke her again?':
      f.seen?.vigil?'It was a perfectly good crust. I was saving it for you.':'I can eat again. Is there any more bread?';
    if(name==='Lily')text=!h.ill?'He asked for breakfast twice. I made it twice.':
      f.seen?.remedy?'I’ve marked the first bell. Come sit with us until the third.':
      f.seen?.fever?'Mum has the medicine. She’s waiting outside the infirmary.':'I’m keeping the bell times on the doorframe. I keep losing count.';
    if(name==='Amelia')text=h.ill?'I brought his sums. He looked so tired I hid them under my coat.':
      'I put my name next to yours on the rota. Somebody has to get you home before breakfast.';
    if(name==='Daniel'&&h.ill)text='He wants to know if he can miss his sums. I’d give him a whole year off to see him eat.';
  }
  if(L.chapter==='herbHall'&&h.wardTask){
    text=f.seen?.shift?'Bring the kettle round to the front. I’ll meet you there with the night book.':
      f.seen?.vigil?'Lily says he’s eating again. Fill the kettle at the well and we can get to work.':
      f.seen?.remedy?'Take it straight home. Lily knows which bell to listen for.':
      f.seen?.fever?'Wait for me at the front step. I’ll bring Leo’s bottle out to you.':
      'Lily sent word that Leo won’t eat. Go home and see how he is.';
  }
  if(atHome&&name==='Daniel'&&f.step===17&&!f.seen?.fee)
    text='Your wages are safe. Meet me at the front step with your boots. I’ve something to show you.';
  h.focus=a;line(name,text);
}

// Lily's first-morning entrance: door mat, round the east end of the table,
// then onto the flask mark. Page time only, so nothing here is saved.
const morningPath=(()=>{
  const marks=[[7,9.2],[6.35,6.4],[6.35,3.82],[4.45,4.104]],points=[marks[0]];
  for(let i=1;i<marks.length-1;i++){
    const corner=marks[i];
    const [from,to]=[marks[i-1],marks[i+1]].map(m=>{
      const k=.45/Math.hypot(m[0]-corner[0],m[1]-corner[1]);
      return [corner[0]+(m[0]-corner[0])*k,corner[1]+(m[1]-corner[1])*k];
    });
    for(let j=0;j<=8;j++){
      const u=j/8,v=1-u;
      points.push([0,1].map(n=>v*v*from[n]+2*u*v*corner[n]+u*u*to[n]));
    }
  }
  points.push(marks.at(-1));
  let length=0;
  return points.map(([x,z],i)=>({x,z,d:i?length+=Math.hypot(x-points[i-1][0],z-points[i-1][1]):0}));
})();
const PACE=1.35,RAMP=.4,ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
export const MORNING_WALK=morningPath.at(-1).d/PACE+RAMP;
function along(d,out){
  let i=1;
  while(i<morningPath.length-1&&morningPath[i].d<d)i++;
  const a=morningPath[i-1],b=morningPath[i],u=Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d)));
  out.x=a.x+(b.x-a.x)*u;out.z=a.z+(b.z-a.z)*u;
}
// The live walk reuses Lily’s pose. Other callers can take independent samples.
export function morningEntrance(t,out={}){
  if(t>=MORNING_WALK){
    const end=morningPath.at(-1);
    out.x=end.x;out.z=end.z;out.yaw=-.37;out.pace=0;out.arrived=true;
    return out;
  }
  const s=Math.max(0,Math.min(MORNING_WALK,t)),left=MORNING_WALK-s;
  const length=morningPath.at(-1).d;
  const d=s<RAMP?PACE*s*s/(2*RAMP):left<RAMP?length-PACE*left*left/(2*RAMP):PACE*(s-RAMP/2);
  // Read the heading over a short span so a corner turns evenly.
  along(d-.3,out);
  const x=out.x,z=out.z;
  along(d+.3,out);
  const heading=Math.atan2(out.x-x,out.z-z),turn=ease(1-(length-d)/.6);
  along(d,out);
  out.yaw=heading+Math.atan2(Math.sin(-.37-heading),Math.cos(-.37-heading))*turn;
  out.pace=PACE*Math.min(1,s/RAMP,left/RAMP);
  out.arrived=false;
  return out;
}
// The child's own few steps to the table, straight north up clear boards.
export const TABLE_WALK=1,TABLE_SETTLE=.35;
export function tableStep(t){
  const u=Math.max(0,Math.min(1,t/TABLE_WALK));
  return {z:6.85+(5.99-6.85)*ease(u),pace:(6.85-5.99)*6*u*(1-u)/TABLE_WALK};
}
// Hold both the walker and the cups, then ease into the authored close-up.
// Headroom raises only the walk, keeping her face below short-screen captions.
export function morningFraming(shot,walker,t,room,wide,headroom=0,short=0){
  const u=ease((t-MORNING_WALK+.78)/1.54),mix=(a,b)=>a+(b-a)*u;
  shot.at.x=room.x+mix(walker.x*.4+4.4*.6,4.4);
  shot.at.y=room.y+mix(walker.z*.4+5.4*.6,4.25);
  const around=wide?0:ease((t-.25)/3.1);
  shot.yaw=mix(wide?-1.94:-2.19-.21*around,-1.35);
  // Keep the long opening shot below the real cottage ceiling. Swing
  // north of the west wall furniture, then push in as Lily rounds the table.
  shot.pitch=mix(wide?.24-.06*short:.21,.38);
  shot.dist=mix(wide?4.6:5.15+1.05*around,1.43);
  shot.y=mix(.62+headroom*(shot.y-.32),shot.y);
}
