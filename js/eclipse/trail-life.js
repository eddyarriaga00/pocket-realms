import {word as villainWord} from './villains.js';
// Routes follow the open trail and the centre lanes between outpost houses.
// Distances are tiles, speeds are tiles per second.
export const trailLife=[
  ['Reed cutter','person',440.05,204.2,440.08,214.7,.78,3,2],
  ['Pass courier','person',408,128,408,140,1.08,4,5],
  ['Net mender','person',383,221,383,231,.72,5,3],
  ['Kiln porter','person',443,340,443,349,.83,3,6],
  ['Forest stag','deer',445.75,211.7,446,215.8,.62,6],
  ['Trail hound','dog',441.18,208.65,441.38,211.65,1.04,3],
  ['Boathouse cat','cat',381.4,223,381.4,229,.57,6],
  ['Kiln dove','pigeon',441.35,343,441.9,345,.42,4],
  ['Pass dove','pigeon',409.2,133,409.8,136,.47,3]
];

// Leave the post, lamp, cottage threshold and Kasumi's rail open even
// when a companion is called over from the far side of the clearing.
export function animalFooting(x,z){
  if(x<437||x>448||z<200||z>211)return true;
  return (x-441.5)**2+(z-206.7)**2>1.55**2 &&
    (x-439.9)**2+(z-209.2)**2>1.14**2 &&
    (x-440.5)**2+(z-201.9)**2>1.1**2 &&
    (x-443.9)**2+(z-205.6)**2>1.25**2;
}

// Bound the actual position, including flight and greeting offsets.
const ranges={
  'Trail hound':[438.8,208.3,442.1,212.3],
  'Boathouse cat':[380.6,222.4,382.35,229.6],
  'Forest stag':[445.42,210,450,216],
  'Kiln dove':[440.3,342,442.35,346.8],
  'Pass dove':[408.8,132.3,410.7,137]
};
export function inRange(route,x,z){
  const box=ranges[route[0]];
  return !box||(x>=box[0]&&z>=box[1]&&x<=box[2]&&z<=box[3]);
}

export function patrol(route,time,pose){
  const [, ,x,z,endX,endZ,speed,pause]=route;
  const dx=endX-x,dz=endZ-z,travel=Math.hypot(dx,dz)/speed;
  const leg=travel+pause,phase=time%(2*leg),back=phase>=leg;
  const elapsed=back?phase-leg:phase;
  const progress=Math.min(1,elapsed/travel);
  const u=back?1-progress:progress;
  pose.x=x+dx*u;
  pose.z=z+dz*u;
  pose.resting=elapsed>=travel;
  pose.back=back;
  pose.wait=Math.max(0,elapsed-travel);
  pose.yaw=Math.atan2(back?-dx:dx,back?-dz:dz);
}

// Walkers who take a basket out along their route and leave it at the far end.
export const deliveries={'Pass courier':'groceries','Net mender':'supplies'};
// The carrier stops short of the stand. Use the same centres for footing,
// old-save recovery, the route planner and the rendered boards.
export const deliverySpots=Object.fromEntries(trailLife.filter(r=>deliveries[r[0]]).map(([name,,x,z,ex,ez])=>{
  const far=Math.hypot(ex-x,ez-z),dx=(ex-x)/far,dz=(ez-z)/far;
  return [name,[{x:x-dx*.3,z:z-dz*.3,yaw:Math.atan2(-dx,-dz)},
    {x:ex+dx*.3,z:ez+dz*.3,yaw:Math.atan2(dx,dz)}]];
}));
export const quietRoad=f=>!f.away&&!f.done&&!!(f.dawn?.road&&f.step<=1||
  f.step===2&&(f.household?.escape||f.dialogueStop==='farewell')&&!f.seen?.farewell||
  f.step===3||f.step===4&&f.line!=null);
const ease=t=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)};
// One basket: waiting at the start, in the walker's hands, or set down at the
// far end. It only returns to the start while neither spot is being watched.
// `held` runs from 0 on the stand to 1 in both hands.
export function deliver(load,pose,unseen){
  if(!load.at)load.at=pose.back?'done':'carried';
  if(load.at==='done'&&unseen)load.at='start';
  if(load.at==='start'){
    // Lift during the last second of the wait, just before setting out.
    if(pose.resting&&pose.back)load.lift=ease(pose.wait-load.pause+1);
    else if(!pose.back){load.at=load.lift>.5?'carried':'start';load.lift=0}
  }
  if(load.at==='carried'&&(pose.back||pose.resting&&pose.wait>1))load.at='done';
  load.held=load.at==='carried'?pose.resting&&!pose.back?1-ease(pose.wait):1:
    load.at==='start'?load.lift||0:0;
  return load;
}

export const greetings={
  'Reed cutter': ['Hear that whistle? Wind through the cut reeds. Scared me silly my first morning.', 'Mind the wet end of this bundle. I just hauled it out.'],
  'Pass courier': ['Would you look at that. Dry boots. Which way did you come?', 'I carry the letters under my shirt when it rains. The ink runs before I do.'],
  'Net mender': ['Hold still a moment. There’s a kingfisher on the far post.', 'See this knot? My daughter tied it. Best one in the whole net.'],
  'Kiln porter': ['Warm your hands a minute. These bricks hold their heat all the way down the lane.', 'That grey on my sleeves washes out. The red clay never does.']
};

// Keep a fleeing animal in its home clearing and walk it back after the danger passes.
export function shyAnimal(entry,px,pz,dt,clear,familiar=false){
  const {pose,route}=entry, bird=route[1]==='pigeon';
  const x=pose.x+entry.ox,z=pose.z+entry.oz;
  const distance=Math.hypot(x-px,z-pz);
  if(distance<(bird?1.6:familiar?2.4:3))entry.alarm=1.8;
  else entry.alarm=Math.max(0,entry.alarm-dt);
  const fleeing=entry.alarm>0;
  const speed=fleeing?(bird?2.6:3.6):.65;
  const heading=fleeing?Math.atan2(x-px,z-pz):Math.atan2(-entry.ox,-entry.oz);
  const step=Math.min(dt,.08)*speed;
  const length=fleeing?step:Math.min(step,Math.hypot(entry.ox,entry.oz));
  if(length>.00001){
    for(const turn of [0,.8,-.8,1.5,-1.5]){
      const yaw=heading+turn;
      const ox=entry.ox+Math.sin(yaw)*length,oz=entry.oz+Math.cos(yaw)*length;
      if(Math.hypot(ox,oz)>9||!inRange(route,pose.x+ox,pose.z+oz)||!clear(pose.x+ox,pose.z+oz))continue;
      entry.ox=ox;entry.oz=oz;pose.yaw=yaw;break;
    }
  }
  pose.x+=entry.ox;pose.z+=entry.oz;
  return fleeing;
}

// Two brick deliveries. Position comes from civil time, including after a reload.
export function kilnShift(clock,pose){
  const hour=((clock+.25)%1)*24;
  const elapsed=hour-(hour>=13?13:7);
  const active=elapsed>=0&&elapsed<3;
  const leg=active?elapsed:0;
  const progress=Math.max(0,Math.min(1,(leg-.5)/.75));
  const returning=Math.max(0,Math.min(1,(leg-1.75)/.75));
  pose.x=443;
  pose.z=340+9*(progress-returning);
  pose.yaw=leg<1.25?0:leg<1.75?Math.PI*(leg-1.25)*2:leg<2.5?Math.PI:Math.PI*(3-leg)*2;
  pose.loaded=active&&leg>=.3&&leg<1.45;
  pose.resting=!active||leg<.5||(leg>=1.25&&leg<1.75)||leg>=2.5;
  return active;
}

// Tiles between the two centres where a kneeling arm meets the animal, and
// how far the animal may be turned from the hero, in radians.
export const careRange={near:.45,far:.68,turn:.4};

export function companion(entry,kind,px,pz,still,dt,bonds,day,corner){
  if(entry.owner!==bonds){
    entry.atX=null;entry.reaction=null;entry.stuck=0;entry.heading=null;entry.owner=bonds;entry.greeted=false;entry.patience=entry.response=entry.ox=entry.oz=0;
  }
  const pose=entry.pose,x=pose.x+entry.ox,z=pose.z+entry.oz;
  const d=Math.hypot(px-x,pz-z);
  if(d>6)entry.greeted=false;
  entry.response=Math.max(0,entry.response-dt);
  const record=bonds[kind];
  if(record?.adopted&&entry.patience>=3&&record.day!==day&&record.level<3){
    record.level++;record.day=day;
  }
  if(record?.adopted&&(record.order==='follow'||record.order==='stay'&&record.waitAt))
    return travelPet(entry,record,px,pz,dt,still,corner);
  // A pet visiting its old trail can still approach a hand. Keep the
  // displacement relative to its patrol so it walks back after the gesture.
  if(record?.adopted&&entry.response>0&&(entry.reaction==='pet'||entry.reaction==='trick')){
    const bx=pose.x,bz=pose.z;
    pose.x=x;pose.z=z;
    travelPet(entry,record,px,pz,dt,still,null);
    entry.ox=pose.x-bx;entry.oz=pose.z-bz;
    entry.atX=null;
    return entry;
  }
  entry.atX=null;
  const level=record?.level||0;
  const patient=still&&d<(kind==='cat'?2.8:2.3);
  entry.patience=patient?(entry.patience||0)+dt:0;
  if(entry.patience>=3&&level<3&&record?.day!==day)bonds[kind]={...record,level:level+1,day};
  const friendly=(bonds[kind]?.level||0)>0;
  const reach=record?.signal?(kind==='cat'?4.5:6):(kind==='cat'?3:5);
  const follow=friendly&&d<Math.max(5,reach)&&Math.hypot(px-pose.x,pz-pose.z)<reach;
  const close=record?.signal==='hand'||record?.signal==='palm';
  const rest=close?.83:(kind==='cat'?1.5:1.35)-.15*(bonds[kind]?.level-1||0);
  const retreat=kind==='cat'&&!friendly&&!still&&d<1.8;
  // Give the player room to turn. Back out even on an exact overlap.
  const crowded=d<.76;
  const angle=crowded||retreat?Math.atan2(x-px,z-pz):follow?Math.atan2(px-x,pz-z):Math.atan2(-entry.ox,-entry.oz);
  const gap=crowded?.76-d:follow?Math.max(0,d-rest):retreat?Math.max(0,2-Math.hypot(entry.ox,entry.oz)):patient?0:Math.hypot(entry.ox,entry.oz);
  const step=Math.min(gap,Math.min(dt,.08)*(retreat?1.6:kind==='cat'?.65:1.2));
  if(step>.001&&inRange(entry.route,x+Math.sin(angle)*step,z+Math.cos(angle)*step)&&entry.clear(x+Math.sin(angle)*step,z+Math.cos(angle)*step)){
    entry.ox+=Math.sin(angle)*step;entry.oz+=Math.cos(angle)*step;pose.yaw=angle;
  }
  pose.x+=entry.ox;pose.z+=entry.oz;
  entry.waiting=crowded||patient||follow||retreat;
  entry.sitting=(patient||follow)&&gap<.1;
  entry.friendly=friendly;
  return entry;
}

// Store the first greeting and a bounded reunion count with the existing bond.
// The latch belongs to the visit. Moving a foot or opening Pause isn't a visit.
export function greetAnimal(entry,record,low,age){
  if(!record?.level||entry.greeted)return;
  const cat=entry.route[1]==='cat';
  const first=!record.signal;
  if(first){
    record.signal=cat?(low?'palm':'blink'):(low?'hand':'tap');
    record.metAt=age;
  }else record.returns=Math.min(9,(record.returns||0)+1);
  entry.greeted=true;
  entry.response=2.4;
  switch(record.signal){
    case 'palm':return first?'You turn your palm up. The cat leans in to smell your sleeve.':'The cat knows that open palm. This time she presses her cheek into it.';
    case 'blink':return first?'You blink slowly. The cat dips her head and waits.':'She dips her head before you finish your slow blink.';
    case 'hand':return first?'You hold out a fist. A cold nose finds your knuckles.':'He knows that fist. He ducks under it for a scratch.';
    case 'tap':return first?'You tap your knee twice. One ear lifts. The hound tips his head.':'Two taps on your knee. He remembers which side to come to.';
  }
}
export const signals={
  tap:['Tap twice','He knows two taps on the knee.'],
  hand:['Offer hand','He looks for my knuckles.'],
  palm:['Open palm','She comes to an open palm.'],
  blink:['Slow blink','She answers a slow blink.']
};

export function supperMemory(child,bonds){
  const dog=bonds?.dog,cat=bonds?.cat;
  if(dog?.adopted&&dog.order==='follow')
    return 'A scrape at the door. Elias lifts the latch and finds a stick on the step. “I threw that into the woodpile this morning.” He puts it beside your boots. “Your turn tomorrow.”';
  if(cat?.adopted&&cat.order==='follow')
    return 'Elias tips his boot upside down. A pine cone falls out. “She brings you presents, I see.” He checks the other boot before putting it on.';
  if(dog?.metAt===7&&dog.signal==='tap')
    return 'Two taps on your knee under the table. A tail thumps against the step. Elias lifts an eyebrow. “Have we got a third for supper?”';
  if(dog?.metAt===7&&dog.signal==='hand')
    return 'Elias picks a stiff brown hair off your cuff. “He let you touch him?” You nod. “Took me a whole winter.”';
  if(cat?.metAt===7&&cat.signal)
    return cat.signal==='blink'?'You show Elias how the boathouse cat blinks. He tries it. “I think I’ve just told her I’m asleep.”':
      'You tell Elias about the little head in your palm. “The boathouse cat? She still makes me leave my fish on the step.”';
  if(child.waved)
    return 'Elias lifts three fingers above his cup. “That’s how much of you I could see over the grass. Then up came that hand.” You raise yours. He raises his.';
  if(child.said?.mark==='why')
    return '“I told you I never knew the hour.” He slides the lantern between the bowls. “But I remember the light. Just like this.”';
  if(child.said?.mark==='tall')
    return 'You reach for the high shelf. Elias quietly nudges the stool across with his boot. “Three fingers taller. Still one stool short.”';
  return '';
}

export function familiarGreeting(name,stats,turn){
  const {dog,cat}=stats.trailBonds||{};
  if(turn%3===2)return;
  const talk=villainWord(stats.lostForest,turn);
  if(talk)return talk;
  if(name==='Reed cutter'&&turn%3===0&&stats.lostForest?.cutterCrossed&&stats.lostForest.rescue!=='bridge')
    return stats.lostForest.trapMended?'That willow hoop held. I saw a flash of silver in the reeds.':'I used to walk the long bank. Now I get home before the kettle boils.';
  if(name==='Reed cutter'&&stats.trailBonds?.deer?.known&&(!dog?.signal||turn%3===1))
    return 'He went on grazing with you there. Last time I tried it, I sneezed.';
  if(name==='Reed cutter'&&dog?.signal)
    return dog.returns?'I know when you’re coming. His tail sweeps the road clean.':
      dog.signal==='tap'?'Two taps, was it? Tried it myself. He just looked at me.':'He used to shy from a hand. You gave him time.';
  if(name==='Net mender'&&cat?.signal)
    return cat.returns?'There she goes. I used to think it was the fish she came down for.':
      cat.signal==='blink'?'Been trading sleepy looks with my best mouser, have you?':'She’ll put her head in your hand, but mind the belly.';
  // The porter knows what was on the shelf, but never saw who left it.
  const honey=stats.lostForest?.meadow;
  if(name==='Kiln porter'&&honey?.comb==='left'&&honey.paid&&turn%3===1)
    return 'Was that your honey under the slate roof? Got me up the hill on an empty stomach. Hope you found the berries.';
  if(name==='Kiln porter'&&stats.lostForest?.cutterCrossed&&stats.lostForest.rescue!=='bridge')
    return 'The reed cutter came in with dry boots. First time all spring. Who taught you that knot?';
  if(name==='Kiln porter'&&stats.lostForest?.child?.brickTrack&&!stats.lostForest.boardBound)
    return 'Red chips in the meadow? Lost a corner off the bottom course. Listen for the loose board.';
}

// A wild animal accepts a quiet observer, never follows or becomes a pet.
// Keep the dwell timer local to this encounter. Only the result is saved.
export function observeStag(entry,stats,distance,quiet,dt){
  if(entry.observer!==stats){
    entry.observer=stats;entry.watchTime=0;
  }
  entry.watching=quiet&&entry.alarm<=0&&distance>=2.4&&distance<=5.5;
  entry.watchTime=entry.watching?Math.min(4,entry.watchTime+dt):0;
  if(entry.watchTime<4||stats.trailBonds?.deer?.known)return false;
  (stats.trailBonds??={}).deer={known:true};
  return true;
}

// Restore once per slot, before the trail actors or the pet book see the data.
// JSON arrays lose named keys on save. Numeric strings break daily comparisons.
export function restoreTrailBonds(stats,worldSize=Infinity){
  if(stats.trailBonds==null)return;
  const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const number=v=>{
    const n=typeof v==='string'&&/^\d+$/.test(v)?Number(v):v;
    return Number.isSafeInteger(n)&&n>=0?n:0;
  };
  const bonds=stats.trailBonds=record(stats.trailBonds)?stats.trailBonds:{};
  for(const kind of houseKinds){
    const pet=bonds[kind];
    if(!record(pet)){delete bonds[kind];continue}
    for(const key of ['level','affection','returns','day','fed','found','metAt']){
      if(pet[key]!=null)pet[key]=number(pet[key]);
    }
    if(pet.care!=null){
      const care=pet.care=record(pet.care)?pet.care:{};
      for(const key of ['pet','play','brush','feed']){
        if(care[key]!=null)care[key]=number(care[key]);
      }
      if(care.feed||pet.fed)pet.fed=care.feed=Math.max(care.feed||0,pet.fed||0);
    }
    if(pet.affection>12)pet.affection=12;
    if(pet.adopted)pet.level=Math.max(1,Math.min(3,pet.level||1));
    if(!pet.adopted)delete pet.order;
    else if(pet.order==='stay'){
      const at=pet.waitAt;
      if(!Array.isArray(at)||at.length!==2||!at.every(v=>Number.isFinite(v)&&v>=0&&v<worldSize))pet.order='home';
    }else if(pet.order!=='follow')pet.order='home';
    if(pet.order!=='stay')delete pet.waitAt;
  }
  // A partial swap can leave two followers. Honour the companion that
  // activeTrailPet opens in the book and send the other to its usual path.
  if(bonds.cat?.order==='follow'&&bonds.dog?.order==='follow')bonds.dog.order='home';
}

// Only orders belong to the save. The current stride and play arc live on the
// existing trail actor so calling a companion never creates a duplicate.
export function petOrder(bonds,kind,order,pose){
  const pet=bonds[kind];
  if(!pet?.adopted&&!(order==='adopt'&&pet?.signal))return false;
  if(order==='adopt'){
    if(pet.adopted)return false;
    pet.adopted=true;
    order='follow';
  }
  if(order==='stay'){
    if(!pose)return false;
    pet.waitAt=[pose.x,pose.z];
  }else if(order==='follow'||order==='home')delete pet.waitAt;
  else return false;
  if(order==='follow'){
    const other=bonds[kind==='dog'?'cat':'dog'];
    if(other?.order==='follow')other.order='home';
  }
  pet.order=order;
  return true;
}
export function petCare(pet,action,inv,day){
  if(!pet?.adopted)return false;
  if(action==='trick')return pet.affection>=4;
  if(action==='find'){
    if(!(pet.affection>=8)||pet.found===day)return false;
    pet.found=day;return true;
  }
  if(!['feed','pet','play','brush'].includes(action))return false;
  if(action==='feed'){
    const food=inv.cfish>0?'cfish':inv.cooked>0?'cooked':null;
    if(!food||pet.fed===day)return false;
    inv[food]--;pet.fed=day;
  }
  // Each kind of attention counts once per game day, even across reloads.
  const care=pet.care??={};
  if(care[action]!==day){
    care[action]=day;
    pet.affection=Math.min(12,(pet.affection||0)+1);
  }
  return true;
}
const detours=[0,.65,-.65,1.25,-1.25];
function travelPet(e,pet,px,pz,dt,still,corner){
  const p=e.pose,cat=e.route[1]==='cat';
  if(pet.order==='stay'){
    p.x=pet.waitAt[0];p.z=pet.waitAt[1];
  }else{
    if(e.atX!=null){p.x=e.atX;p.z=e.atZ}
    const distance=Math.hypot(px-p.x,pz-p.z);
    if(distance>12||e.stuck>1.6){
      // Recover after fast travel or an impassable corner on clear ground.
      for(let i=0;i<8;i++){
        const x=px+1.35*Math.sin(i*Math.PI/4),z=pz+1.35*Math.cos(i*Math.PI/4);
        if(e.clear(x,z)){p.x=x;p.z=z;e.stuck=0;break}
      }
    }
  }
  if(corner&&pet.order==='follow'&&e.clear(corner.x,corner.z)){
    // Use the regular collision-aware steps below. Return to the owner's
    // heel after a win, withdrawal or interruption without saving a stay.
    e.patience=e.response=0;
    e.reaction=null;
  }else corner=null;
  const d=Math.hypot(px-p.x,pz-p.z);
  e.patience=!corner&&still&&d<2.2?e.patience+dt:0;
  const play=e.reaction==='play'&&e.response>.55&&d<3.2;
  const meet=!play&&e.response>0&&e.sideAngle!=null&&still;
  // Bring the smaller hound within reach of a child.
  const arm=.56;
  const turn=play?(2.4-e.response)*3.4:0;
  const dx=(corner?.x??px)-p.x+(play?1.65*Math.sin(turn):meet?arm*Math.sin(e.sideAngle):0),dz=(corner?.z??pz)-p.z+(play?1.65*Math.cos(turn):meet?arm*Math.cos(e.sideAngle):0);
  const gap=Math.hypot(dx,dz);
  const back=!corner&&!play&&!meet&&gap<.75;
  const yaw=Math.atan2(dx,dz)+(back?Math.PI:0);
  const step=pet.order==='stay'&&!play?0:Math.min(Math.max(0,back?.85-gap:gap-(corner||play||meet?0:cat?1:1.18)),Math.min(dt,.08)*(play?5.6:meet?3.4:Math.min(8,1.6+d)));
  e.sitting=step<.001&&!play;
  e.waiting=e.friendly=true;
  p.yaw=corner&&e.sitting?Math.atan2(px-p.x,pz-p.z):e.heading??yaw;
  if(step>.001){
    e.stuck=(e.stuck||0)+dt;
    for(const a of detours){
      const x=p.x+Math.sin(yaw+a)*step,z=p.z+Math.cos(yaw+a)*step;
      // Don't let a detour around a prop turn play into a run out of reach.
      const next=Math.hypot(px-x,pz-z);
      if((play&&next>Math.max(1.8,d))||(meet&&next<.55)||!e.clear(x,z))continue;
      p.x=x;p.z=z;e.heading=p.yaw=yaw+a;e.stuck=0;break;
    }
  }else e.stuck=0;
  // If the last step toward the preferred side is obstructed, a pet
  // already in reach can sit and face the hand from this side instead.
  if(meet&&e.stuck>0&&d>=careRange.near&&d<=careRange.far){
    e.sitting=true;e.stuck=0;p.yaw=Math.atan2(px-p.x,pz-p.z);
  }
  e.atX=p.x;e.atZ=p.z;
  return e;
}

// Local floor positions for a single cottage visit. The table ends at x=5.85,
// so both arrival paths stay in the aisle until they reach the north rug.
export function cottagePets(h,bonds,dt,child,px,pz){
  if(!h||h.alarm||h.escape||h.departure||h.climb||h.windowLesson)return null;
  const dog=bonds?.dog?.adopted&&bonds.dog.order!=='stay';
  const cat=bonds?.cat?.adopted&&bonds.cat.order!=='stay';
  if(!dog&&!cat)return null;
  const room=h.pets??={time:0};
  room.time+=Math.min(.08,dt);
  const phase=room.time%54;
  // After the breach the player can pause right between the two pets.
  // Keep their greeting on hold until the middle of the rug is clear.
  const sharedRug=h.quietRug&&Math.abs(px-7.17)<1&&Math.abs(pz-3.66)<.78;
  const keeper=h.people[0];
  const warm=!child&&keeper?.name==='Elias'&&keeper.work==='warm'&&(!keeper.talking||room.lineUntil>h.time)&&!h.drill&&!h.focus;
  room.greeting=null;
  for(const kind of houseKinds){
    const feline=kind==='cat';
    if(!(feline?cat:dog)){room[kind]=null;continue}
    const lane=feline?7.97:6.42;
    const e=room[kind]??={owner:bonds,pose:{},x:lane,z:child?3.55:8.62,yaw:Math.PI,response:0,rest:false};
    e.response=Math.max(0,e.response-dt);
    const bed=feline?8.03:h.recovery?7.07:6.25;
    let x=bed,z=h.recovery?3.53:2.92,yaw=feline?-1.2:1.2,task='By the fire';
    const waiting=room.time<5&&!child;
    const partner=room[feline?'dog':'cat'];
    const pair=dog&&cat&&!sharedRug&&!partner?.rest&&!(partner?.response>0)&&phase>=5&&phase<10;
    const visit=child&&phase<5&&(dog?!feline:feline);
    const care=e.response>0;
    if(care){
      x=e.x;z=e.z;yaw=Math.atan2(px-x,pz-z);task='With you';
    }else if(!e.rest&&waiting){
      x=lane;z=3.66;task=feline?'Checking the room':'Coming inside';
    }else if(!e.rest&&visit){
      x=5.17;z=3.63;yaw=-1.27;task='With Elias';
    }else if(!e.rest&&pair){
      x=feline?7.5:6.84;z=3.66;yaw=feline?-1.57:1.57;task='Nose to nose';
    }else if(!e.rest&&warm&&(!room.spoken||room.lineUntil>h.time)&&(cat?feline:!feline)){
      x=feline?7.65:6.78;z=2.86;yaw=feline?-2.55:2.55;task='With Elias';
    }else if(!e.rest&&phase>=40&&phase<51){
      x=feline?8.65:6.1;z=feline?3.56:4.23;yaw=feline?1.38:-1.36;
      task=feline?'Watching the window':'Sniffing for crumbs';
    }
    // A scratch or a trick needs the animal within arm's length before the
    // breach too. Feeding and brushing there stay where they are.
    const close=care&&(e.reaction==='pet'||e.reaction==='trick');
    if(h.quietRug||close){
      // Pick the open side once. Don't chase the player around the room
      // if they walk away during a scratch, and stay in the clear aisle.
      if(care&&e.reaction){
        if(e.sideAngle!=null){
          const reach=.63;
          const dx=Math.sin(e.sideAngle)*reach,dz=Math.cos(e.sideAngle)*reach;
          const sign=px+dx<6||px+dx>8.84||pz+dz<2.1||pz+dz>8.82?-1:1;
          e.meetX=Math.min(8.72,Math.max(6.12,px+dx*sign));
          e.meetZ=Math.min(8.7,Math.max(2.22,pz+dz*sign));
          e.sideAngle=null;
        }
        x=e.meetX??x;z=e.meetZ??z;
      }
      if((x-px)**2+(z-pz)**2<.58**2){
        // Step to the outside of the player, or down the aisle if the
        // table or the apothecary blocks that side. Never move the player.
        const side=px+(feline?.73:-.78);
        x=side>6.1&&side<8.7?side:lane;
        if(Math.abs(x-px)<.64)z=pz+(pz<4?.76:-.76);
        yaw=Math.atan2(px-x,pz-z);
      }
    }
    if(e.z>3.8&&x<6){x=lane;z=3.6}
    const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);
    const step=Math.min(d,Math.min(dt,.08)*(feline?1.12:1.31));
    const moving=d>.04;
    if(moving){
      e.x+=dx*step/d;e.z+=dz*step/d;e.yaw=Math.atan2(dx,dz);
    }else e.yaw=yaw;
    e.sleep=!care&&!moving&&(e.rest||phase>=18&&phase<40)&&Math.hypot(px-e.x,pz-e.z)>.86;
    e.nuzzle=!moving&&task==='Nose to nose'&&partner&&Math.hypot(e.x-partner.x,e.z-partner.z)<.75;
    e.sitting=!moving&&!e.sleep;
    e.task=e.sleep?'Asleep':task;
    if(!moving&&task==='With Elias')room.greeting=e;
    if(!moving&&task==='Sniffing for crumbs')e.sitting=false;
  }
  return room;
}
const houseKinds=['dog','cat'];
