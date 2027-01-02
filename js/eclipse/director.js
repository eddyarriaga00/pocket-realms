import {springLip,springStep,shoreView} from './spring-walk.js';
import {signal,washhouseMemory} from './personal-history.js';
import {termMath} from './seasons.js';
import {cartOutside,atThorns,resultsStage,schoolGrade} from './exam.js';

// Derive the shot from the saved dialogue, even if the optional visit
// added a page between Leo's line and the final choice.
export function supperBeat(image,title){
  if(image==='boots')return 'boots';
  if(image==='siblings')return 'watch';
  if(title==='You')return 'sign';
  if(title==='Lily')return 'flip';
  return title.toLowerCase();
}

// Objectives advance before the dialogue opens. Keep the cast of the place
// the player actually reached until the conversation ends.
export function sceneVisit(f) {
  return f.dawn && f.line != null && !f.interlude && f.step >= 10 ? f.step - 1 : f.step;
}

// Keep the attack on the same side of the line as the approach. Open up
// the frame for the impact, then dissolve back to the player's own camera.
export function gripShot(x,z,hold,cut,wide=false) {
  const closing=1-Math.exp(-Math.max(0,hold)*1.35);
  const u=Math.max(0,Math.min(1,cut/.6));
  const spring=u*u*(3-2*u);
  const blend=Math.max(0,Math.min(1,(cut-.24)/.67));
  // From the lip of the sword stone the old reverse angle shoots
  // through the rock. Stay on the draw side for the whole struggle.
  const side=x>441.52&&z>215&&z<218.7?-1.15:1.22;
  return {id:'cine-bound',snap:true,gnd:true,at:{x,y:z-.72},
    yaw:side-.115*closing-.1*spring,dist:(wide?4.98:4.53)-.47*closing+.49*spring,
    y:(wide?1.02:1.16)+.11*closing,pitch:.16+.03*closing+.09*spring,
    k:1-blend*blend*(3-2*blend)};
}

// Evaluated once on page entry. Distances are in world tiles.
export function chapterShot(f, image, title, index, x, z, cast) {
  const key = [f.step, image, index, title].join('/');
  const reverse = index % 2 ? -1 : 1;
  const frame = (u, v, yaw, dist, pitch, y) => ({
    key, snap:!!(f.seasons&&f.step>=14&&f.step<=17||f.publicExam), at: {x:u,y:v}, yaw, dist, pitch, y,
    orbit: .012 * reverse, push: .024
  });
  if(f.edition===1&&!f.interlude&&f.step===3){
    // Cut from the guard to the taut strand between the two actors.
    return index ? gripShot(x,z,0,-1) : {...frame(x,z-.12,-1.98,1.91,.135,.81),snap:true};
  }
  if(f.edition===1&&!f.interlude&&f.step===4){
    return {...(index?frame(x,z,2.6,2.32,.12,.85):frame(x,z-.24,1.14,3.4,.51,.59)),snap:true};
  }
  if(f.seasons&&f.step===16&&f.interlude&&['fever','vigil'].includes(f.dialogueStop)){
    // Leave room for Leo on the other side of the player in portrait.
    return {...frame(414.6,196.48,Math.PI/2+.18*reverse,4.75,.23,.88),
      speaker:title==='Lily'||title==='Leo'?title:undefined};
  }
  // Keep the tabletop below Daniel’s sightline on narrow screens.
  if(f.seasons&&f.step===14&&f.interlude&&!f.seen.shaving&&x>417)
    return frame(417.38,195.74,index?-.44:-.22,index?3.45:4.3,.49,1.42);
  if(f.interlude&&cartOutside(f)){
    if(!atThorns(f)&&!f.seen.snag)return index?
      {...frame(417.06,208.48,-.54,3.48,.2,1.15),speaker:'Sen'}:
      frame(416,208.57,-.8,3.65,.32,1.16);
    if(f.seen.snag)return index?frame(415.88,208.56,-.7,3.24,.24,1.22):frame(x,z,.54,4.25,.42,.96);
  }
  if(f.publicExam&&f.step===19&&f.interlude&&atThorns(f))
    return frame(416.94,214.67,index?-.84:-.34,index?2.8:4.1,.37,.89);
  const result=f.publicExam&&f.step===20&&resultsStage(f);
  // A checkpoint can begin halfway through any exchange. Optional morning
  // visits add a line at the stairs, so identify the lane shots by subject.
  function admission(beat,cue,voice){
    return {key,action:'admission',beat,cue,voice,snap:true,at:{},signal:signal(f)};
  }
  if(result==='award'&&f.interlude)
    return index?admission('award',1.14,'rustle'):admission('marks',.36,'page');
  if(result==='lastMeal'){
    // Fallback for a caller without the washhouse cutaway.
    return {...frame(414.55,196.77,.28,3.32,.27,1.05),speaker:title};
  }
  if(result==='walk'&&f.interlude){
    if(image==='stairs')return admission('steps');
    if(image==='desk')return admission('desk',f.dawn?.visits?.class ? .96 : null,'rustle');
    if(image==='letter')return admission('note',.46,'page');
    return admission('walk');
  }
  if(f.publicExam&&f.step===21&&!f.hall&&!f.interlude){
    if(index===0)return admission('names',.36,'rustle');
    if(index===1)return admission('promise');
    if(index===2)return admission('light');
    return admission('seal',1.06,'coin');
  }
  if(f.hall&&f.interlude){
    if(!f.seen.soundPost)return frame(418.08,196.74,-.85,3.85,.58,.75);
    if(!f.seen.wellTest)return index?frame(415,205.32,.83,3.22,1.04,.78):frame(415,205.28,1.02,4.12,.7,.84);
    if(!f.seen.echo)return index?frame(416.5,199.9,.16,3.1,1.27,.24):frame(416.5,199.9,.25,4,.97,.45);
    if(f.seen.archive&&index===1){
      const [,u,v]=cast?.find(([actor])=>actor.name==='Sen')||[null,415.65,193];
      return {...frame(u,v,Math.atan2(x-u,z-v)-.58,2.42,.15,1.02),speaker:'Sen'};
    }
    if(f.seen.archive&&!index)return frame(416.5,193.36,-.48,2.95,.46,.89);
    return frame(416.3,193.1,.08,4.15,.24,1.06);
  }
  const speaking = title.includes('Examiner Sen') ? 'Sen' : title.split(' ')[0];
  const actor = cast?.find(([a]) => a.name === speaking);
  if (actor && !(actor[0].name === 'Elias' && (f.household?.escape || f.seen?.farewell))) {
    const [person, u, v] = actor;
    if (Math.hypot(x-u,z-v) < 5) {
      // At the washhouse the player can stand flush against the door. Keep
      // both sides of a conversation on the street side of the west wall.
      const atWash=u>=414&&u<415.2&&v>195&&v<198;
      const yaw=atWash?Math.PI/2+.38*reverse:Math.atan2(x-u,z-v)+.55*reverse;
      const shot = frame(u,v,yaw,2.55,.09,person.height*1.06);
      shot.speaker = person.name;
      return shot;
    }
  }
  if(f.step===13&&f.seen?.cuffs&&f.interlude&&!index){
    if(!f.seen.handle)return frame(418.43,196.85,-.77,2.6,.32,.58);
    if(!f.seen.shadowMark)return frame(415,205.2,1.35,3.6,.48,.62);
  }
  if (f.step===5 && image==='mare') {
    const mare=f.dawn?.mareAt||{x:444.7,y:205.1};
    return frame((mare.x+x)/2,(mare.y+z)/2,.88,4.25,.15,1.08);
  }
  if(f.step===5 && image==='bank' && f.dialogueStop==='eastTrack')
    return {...frame(462.02,209.62,.13,2.16,.17,1.32),snap:!springStep(f),action:'stitches',
      gesture:springStep(f)};
  if(f.step===5 && image==='shoreNote')
    return {...frame(473.12,217.63,.35,.69,1.02,.45),snap:true,action:'ferry',fitAspect:.61,note:f.seen?.wreck};
  if(f.step===5 && image==='river' && (f.dialogueStop==='wreck'||x>465)){
    // Establish the rope and hull, then cut along the treads from the
    // water side. Both angles stay clear of the crouching player's head.
    const shot=index?frame(473.54,217.455,-.34,2.82,.76,-.24):
      frame(shoreView.x,shoreView.z,shoreView.yaw,shoreView.dist,shoreView.pitch,shoreView.y);
    return {...shot,snap:true,action:'ferry',fitAspect:index?.85:shoreView.fitAspect};
  }
  if (f.step===9 && f.seen?.shelter && image==='desk')
    return frame(411.9,200.8,1.36,4.7,.23,1);
  if (image === 'academy' && f.step >= 18) return frame(416.5,191.6,.15,6.3,.12,2);
  if (image === 'breach' && f.step === 2) return frame(440.5,202,.25,5.7,.28,1.25);
  if (image === 'measure' && f.step === 1) return frame(441.9,206,-.35,3,.13,1);
  if(f.step===0&&f.dawn?.road&&f.dialogueStop==='waking'){
    // Stay down at the child's eye line between the fall and getting up.
    const shot=image==='bank'?frame(x,z,.54,2.37,.21,.29):frame(x,z,.98,1.74,.26,.27);
    return {...shot,rim:2.8};
  }
  if (image === 'bank' && f.step === 0) return frame(x,z,.25,4.2,.95,.48);
  if (image === 'breach' && f.step === 0) return frame(x,z,2.58,2.25,.16,.51);
  if (image === 'knot' || image === 'slash') return frame(x,z,-2.35,2.1,.22,.82);
  if (image === 'siblings' && f.step === 21) return frame(416.8,193,.13,5.4,.32,1);
  if (image === 'door' && f.step === 21) return frame(x,z,2.45,2.45,.1,1.22);
  const wide = index === 0 && title !== 'You';
  return wide ? frame(x,z,.44,4.75,.31,1) :
    frame(x,z,reverse*2.54,2.85,.14,f.age < 15 ? .92 : 1.17);
}

// The keeper and the floor seal share the foreground dialogue clock. No
// frame integration: resuming, jumping a frame or holding still stays in sync.
export function lastSealShot(x,z,t,wide,still){
  const rise=(a,b)=>{
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const sink=still?1:rise(.48,1.44);
  const impact=still?0:rise(1.26,1.52)-rise(1.52,1.99);
  const breath=rise(1.67,2.54)-rise(2.67,4.12);
  const gather=rise(1.62,2.48);
  const bow=rise(3.88,5.29);
  const pose={t:still?0:t,sink,impact,breath,gather,bow,
    // A shudder under the pull, spent before the glance.
    shiver:still?0:rise(.05,.3)-rise(1.72,2.3),
    brace:still?1:rise(.92,1.5),
    glance:rise(1.9,2.52)-rise(2.96,3.55),
    draw:rise(2.98,3.62),lay:rise(3.72,4.5),
    settle:rise(3.52,4.6),shut:rise(4.5,4.96),
    close:rise(2.98,4.51),still};
  if(t<1.83&&!still){
    // Keep the face below the top matte even in landscape.
    const focus=rise(0,1.83);
    return {id:'last-seal',pose,snap:true,at:{x:x+7.12,y:z+4.53},
      yaw:.96-.39*focus,dist:(wide?2.57:2.22)+.16*sink,pitch:.24,
      y:(wide?1.31:1.18)-.47*sink-.035*impact};
  }
  // Cross to his other shoulder as he turns toward the window. On the
  // last word come back to the floor, where he sets down the red thread.
  if(t<3.43&&!still){
    const look=rise(1.83,3.43);
    return {id:'last-seal',pose,snap:true,at:{x:x+6.88,y:z+4.4},
      yaw:-.74+.09*look,pitch:.087,dist:2.02-.18*look,y:.86+.04*breath};
  }
  const fall=still?0:rise(3.43,5.49);
  return {id:'last-seal',pose,snap:true,
    at:{x:x+6.9,y:z+4.28},
    yaw:still?-.24:-.18+.13*fall,pitch:.17+.14*fall,
    dist:still?1.99:(wide?1.81:1.64)-.23*fall,
    y:still?.8:.73-.17*fall};
}

// One tap, one answer. Two taps, still just one voice. Audio and hand
// contact use the same page clock, including after a suspended tab resumes.
export const jarRhythm=[.72,1.40,3.15,3.48,4.02];
export function jarSongShot(x,z,angle,seconds,wide,still){
  const t=Math.max(0,seconds);
  const rise=(a,b)=>{
    const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return f*f*(3-2*f);
  };
  const pulse=(i,before,after)=>rise(jarRhythm[i]-before,jarRhythm[i])*
    (1-rise(jarRhythm[i],jarRhythm[i]+after));
  const tap=pulse(0,.15,.14)+pulse(2,.13,.13)+pulse(3,.13,.15);
  const answer=pulse(1,.045,.34)+pulse(4,.045,.38);
  const drift=still?1:rise(.08,2.96);
  const forward=.092+.054*drift;
  return {action:'jarSong',elapsed:t,snap:true,
    at:{x:x+forward*Math.cos(angle),y:z+forward*Math.sin(angle)},
    yaw:Math.PI/2-angle-.51+.14*drift,pitch:.15+.04*drift,
    dist:(wide?1.10:1.17)-.26*drift,y:(wide?.718:.68)+.065*drift,
    lift:still?1:rise(.02,.56),tap,answer,
    reach:rise(.22,.56)*(1-rise(1.01,1.49))+rise(2.55,3.10)*(1-rise(3.65,4.25)),
    listen:rise(1.04,1.58)*(1-rise(2.35,2.83))+rise(3.77,4.24)*(1-rise(5.25,5.74))};
}

// The camera follows the seed off the cuff and settles on the two faces.
export function burrShot(x,z,keeper,seconds,wide,still){
  const t=Math.max(0,seconds);
  const ease=(a,b)=>{
    const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return f*f*(3-2*f);
  };
  const drift=still?0:ease(0,1.1)-ease(1.48,3.4);
  const angle=Math.atan2(x-keeper.x,z-keeper.y);
  return {action:'burr',post:6,elapsed:t,snap:true,
    at:{x:(x+keeper.x)/2,y:(z+keeper.y)/2},
    yaw:angle-1.26+.14*drift,pitch:.12+.13*drift,
    dist:(wide?1.35:1.46)-.29*drift,y:(wide?.806:.796)-.049*drift,
    offer:ease(0,.55)*(1-ease(1.44,2.12)),
    pick:ease(.26,.87)*(1-ease(1.65,2.31)),
    pull:ease(.99,1.42),drop:ease(1.6,1.87)};
}

// Reusable live coverage for dialogue, including long reads and choices.
// Ease into a composition, then hold it with bounded lateral movement.
export function movingShot(shot,seconds,still=false,interior=false){
  const t=still?0:seconds;
  const progress=1-Math.exp(-t/3.2);
  const drift=Math.sin(t*.49);
  const side=Math.sign(shot.orbit||1);
  const distance=shot.dist??3;
  const travel=interior ? .055 : .14;
  return {...shot,
    yaw:(shot.yaw??0)+side*travel*(progress+.32*drift),
    dist:distance*(1-(interior ? .045 : .105)*progress-.012*Math.sin(t*.68)),
    pitch:(shot.pitch??.25)+.018*Math.sin(t*.38),
    orbit:0
  };
}

// One clock for the tip, the line left on the paper and the sound.
// Negative progress is the approach. At one the hand starts to lift.
export function charcoalProgress(seconds,still){
  return still?2:(seconds-.23)/2.7;
}

export const springFace=farewell=>farewell==="wrist"?-.48:-1.8;
export function springShot(index,seconds,mare,still,child){
  // Hold the mare's reply for two seconds, then answer from the child's side.
  if(index===1&&child&&seconds>=2){
    const elapsed=seconds-2,wrist=child.farewell==='wrist';
    const rise=(delay,duration)=>{
      const t=Math.min(1,Math.max(0,(elapsed-delay)/duration));
      return t*t*(3-2*t);
    };
    return {
      key:'spring-answer',action:'answer',at:{x:child.x,y:child.y},dist:2.44,yaw:wrist?-.78:-1.87,pitch:.22,y:.79,
      snap:true,elapsed,gaze:wrist?'wrist':'birches',face:springFace(child.farewell),
      draw:wrist?(still?1:rise(0,.62)):0,touch:wrist?(still?1:rise(.31,.55)):0,
      mareYaw:Math.atan2(443.4-mare.x,213.2-mare.y)
    };
  }
  // No dip from a child who could not be placed at the lip. Stay on the mare.
  const away=index===0&&!!child&&Math.hypot(child.x-springLip.x,child.y-springLip.z)>.05;
  const cut=away||index===0&&!still&&seconds>=3.2;
  if(index===0&&!cut)return {
    key:'wash',at:{x:442.82,y:213.2},dist:2.65,yaw:.18,pitch:.31,y:.53,
    snap:true,action:'wash',elapsed:seconds,
    dip:still?1:Math.sin(Math.PI*Math.min(1,seconds/3))**2
  };
  return {key:cut?'rail-knocks':'rail-answer',at:{x:mare.x,y:mare.y},
    dist:cut?4.4:3.75,yaw:cut?-.84:.65,pitch:cut?.24:.15,y:cut?.86:1.02,
    mareYaw:Math.atan2(443.4-mare.x,213.2-mare.y),
    snap:true,action:cut?'knock':'listen',elapsed:cut&&!away?seconds-3.2:seconds};
}

// Forward offset, yaw, distance, pitch and target height at the rail.
const railFrames={
  drink:[.48,-1.28,2.98,.21,.61],
  burr:[.34,-1.13,2.79,.11,1.08],
  listen:[.72,-.89,2.61,.1,1.27],
  brush:[.83,-1.14,2.48,.19,.92],
  palm:[1,-1.28,1.79,.105,.91],
  hum:[1.064,-1.15,2.04,.14,1.016],
  hoof:[.473,-1.26,1.42,.12,.16]
};
// Stay on the open side of the handle, then pan with the child to the strap.
export function frameDrink(shot,at,still,wideCaptions){
  const u=still?1:Math.max(0,Math.min(1,(shot.elapsed-2.96)/2.56)),out=u*u*(3-2*u);
  shot.drinkAt={x:at.x,z:at.y};
  shot.yaw=-.38-.9*out;
  shot.at.y+=.32*(1-out);
  shot.at.x-=.11*(1-out);
  shot.dist-=(wideCaptions ? .12 : .36)*(1-out);
  shot.pitch=.28-.07*out;
  if(wideCaptions)shot.y+=.3;
}
// Continue each shot from the preceding page's resting pose. Reconstruct
// directly from the page and spoken time, including a reload on a reply.
function railEase(t,a,b){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
// The first ferry visit uses studio seconds from the current spoken page.
// Every gesture settles before the next answer, including after a reload.
export function ferryBeat(shot,part,t,still){
  shot.ferry=true;
  const salt=part==='salt',tar=part==='boat';
  shot.taste=salt?(railEase(t,.12,1.66)-railEase(t,2.15,2.74))*(still?.28:.96):0;
  shot.snort=salt&&!still?railEase(t,2.32,2.58)-railEase(t,2.58,3.22):0;
  // His hand is back on the reins by “That was the ferry.” The text-only
  // question can open at 11.07s, sooner than the end of the recording.
  shot.beams=salt?railEase(t,6.82,7.89)-railEase(t,9.23,10.33):0;
  shot.tar=tar?railEase(t,6.15,7.2)-railEase(t,9.62,10.63):0;
  shot.rub=shot.tar&&!still?shot.tar*Math.sin((t-7.2)*9):0;
}
export function firstRideShot(shot,returning,index,t,still,wide,[x,z]){
  const at=shot.at;
  shot.snap=true;
  if(returning){
    shot.action='rideEnd';
    const answer=index||still?1:railEase(t,1.88,4.84);
    shot.whistle=index||still?0:railEase(t,.58,1.53)-railEase(t,2.32,3.22);
    shot.attention=index||still?1:railEase(t,2.08,2.96);
    shot.invite=index&&!still?railEase(t,3.82,4.52)-railEase(t,5.12,6.08):0;
    at.x=x-.99+.92*answer;
    at.y=z+1.09-.12*answer;
    shot.yaw=.36-.56*answer;
    shot.pitch=.092+.08*answer;
    shot.y=1.02+.87*answer;
    shot.dist=(wide?1.43:1.74)+(wide?2.93:3.94)*answer;
    return shot;
  }
  shot.rail=true;
  shot.meeting=true;
  shot.action=index===1?'offer':'graze';
  const lift=index||still?1:railEase(t,.08,1.76);
  const open=index===1;
  shot.palm=open?(still?1:railEase(t,.12,1.39)):index===2&&!still?1-railEase(t,0,1.18):0;
  const settle=open?(still?1:railEase(t,1.58,3.47)):index===2&&!still?1-railEase(t,0,1.52):0;
  shot.muzzle=.47-.28*lift+.39*settle;
  // Elias steps out from between the horses to indicate the deer path.
  const step=index===2&&!still?Math.min(1,Math.max(0,(t-.4)/1.58)):index>=2?1:0;
  shot.step=step*step*(3-2*step);
  shot.pace=6*step*(1-step)*.98/1.58;
  shot.nuzzle=open&&!still?railEase(t,4.05,4.86)-railEase(t,5.36,6.18):0;
  shot.point=index===2&&!still?railEase(t,1.33,2.04)-railEase(t,3.37,4.42):0;
  shot.turn=index===2?(still?1:railEase(t,.91,2.23)):index===3?1:0;
  const detail=open?(still?1:railEase(t,0,2.76)):index===2&&!still?1-railEase(t,0,2.75):0;
  const group=index===2?(still?1:railEase(t,.4,3.46)):index===3?1:0;
  at.x=x-.64-.24*detail+.14*group;
  at.y=z+.52+.06*detail+.26*group;
  shot.yaw=.17+.12*detail-.56*group;
  shot.pitch=.12+.09*detail;
  shot.y=1.38-.32*detail+.06*group;
  shot.dist=(wide?2.69:2.92)-(wide?1.12:1.52)*detail+(wide?.1:.32)*group;
  return shot;
}
// Both riders start on foot where the last answer left them. Kasumi
// turns her head clear before the child takes the near stirrup.
export function firstMount(t,heading,wide,[x,z]){
  const step=railEase(t,.16,1.14),lift=railEase(t,1.23,2.29);
  const away=railEase(t,2.18,3.14),pivot=railEase(t,0,1.13);
  const keeper=railEase(t,.02,1.03),up=railEase(t,1,1.98);
  const move=railEase(t,0,3.14);
  return {id:'firstMount',snap:true,low:1,boarding:true,
    at:{x:x-.5+.82*move,y:z+.78-.29*move},
    yaw:-.39-.78*move-.53*away,pitch:.12+.25*move,y:1.44+.77*move,
    dist:(wide?2.79:3.24)+1.96*move,
    horseYaw:-1.03+1.49*pivot+(heading-.46)*away,
    rideYaw:1.55+.48*step-1.57*railEase(t,1.86,2.38)+(heading-.46)*away,
    move:Math.sin(Math.PI*step),lift,up,
    hx:(-1.06+.64*step)*(1-lift),hz:(.63-.41*step)*(1-lift),
    ex:(-.97+.78*keeper)*(1-up),ez:(-.82+.31*keeper)*(1-up),
    stride:Math.sin(Math.PI*keeper),
    face:-1.81+3.12*railEase(t,.02,.61)-1.01*railEase(t,.74,1.16)+.95*railEase(t,1.56,2.1),
    turn:Math.sin(Math.PI*pivot)+Math.sin(Math.PI*away),pivot};
}
export function railShot(part,index,seconds,mare,still=false,call=false){
  if(part==='railHome'&&call&&!still){
    // Follow the last strides from the road. Keep the trough behind the
    // approach, then cut to the normal grooming angle on the exhale.
    if(seconds<2.66){
      const u=Math.min(1,seconds/2.06),travel=u*u*(3-2*u);
      return {action:'comeHome',key:'comeHome',elapsed:seconds,snap:true,rail:true,
        at:{x:mare.x+.83-.47*travel,y:mare.y+.52},yaw:-.33,dist:4.78-1.18*travel,pitch:.18,y:.87,
        x:mare.x+2.86-2.12*travel,z:mare.y+.99-.49*travel,
        yawMare:-1.81+.31*travel,speed:6*u*(1-u)};
    }
    seconds-=2.66;
  }
  const action=part==='marePalm'?'palm':part==='mareHum'?'hum':
    part==='railHome' ? 'brush' : (index===0?'drink':'burr');
  const hoof=action==='hum'&&!still&&seconds>=1.12&&seconds<2.62;
  const key=hoof?'hoof':action==='burr'&&!still&&seconds>2.55?'listen':action;
  const [offset,yaw,dist,pitch,y]=railFrames[key];
  const hold=action==='palm'||action==='hum';
  const u=still||!hold||hoof?0:Math.min(1,seconds/3);
  return {action,key,elapsed:seconds,snap:true,rail:true,
    at:{x:mare.x-.16,y:mare.y+offset},yaw,dist:dist-.14*u*u*(3-2*u),pitch,y};
}

// A patch of cleared logging road, sheltered on the ford side of the wolf.
// Camera and rigs use the same mark even when the last hit landed off-road.
export const roadside={x:440.6,z:234.8};
export function splintShot(page,seconds,still,wide){
  const smooth=(start,end)=>{
    const t=Math.max(0,Math.min(1,(seconds-start)/(end-start)));
    return t*t*(3-2*t);
  };
  const lean=still?0:smooth(0,3);
  const frame=(dx,dz,yaw,dist,pitch,y)=>({at:{x:roadside.x+dx,y:roadside.z+dz},yaw,dist,pitch,y});
  const lens=page===0?frame(.24,.41,.17-.32*lean,(wide?1.59:1.77)-.22*lean,.39,.35-.08*lean):
    page===1?frame(-.19,.13,.53-.09*lean,(wide?1.76:2.3)-.17*lean,.14,.77):
    frame(.49,.55,-.84-.21*lean,(wide?1.07:1.31)-.16*lean,.09,.65-.04*lean);
  // On “Help Daniel to the lamp”, release the cuff and rise together.
  // Start widening before the heads move, keeping the knee and Elena in view.
  const open=page===2&&!still?smooth(1.04,3.92):0;
  const rise=page===2&&!still?smooth(2.29,3.48):0;
  const stand=page===2&&!still?Math.max(0,Math.min(1,(seconds-2.78)/1.28)):0;
  const assist=stand*stand*(3-2*stand);
  if(open){
    lens.at.x-=.45*open;lens.at.y-=.25*open;
    lens.yaw+=(-.27-lens.yaw)*open;
    lens.pitch+=.094*open;
    lens.dist+=((wide?2.76:3.21)-lens.dist)*open;
    lens.y+=.34*smooth(1.02,2.51);
  }
  return {...lens,id:'cine-splint/'+page,action:'splint',page,gnd:true,snap:true,low:1,rise,assist,stand,
    bind:page||still?1:smooth(.19,1.63),listen:page===0?0:still||page===2?1:smooth(0,.89),
    wrist:page===2?(still?1:smooth(.1,1.25)):0,release:page===2&&!still?smooth(1.7,2.65):0};
}

// Keep the trio on the paving, regardless of which side the player
// approached from. The lurch is answered by two slower, steadier breaths.
export const lampCatch={x:440.67,z:210.89};
export function steadyShot(seconds,still,wide){
  const ease=(a,b)=>{
    const u=Math.min(1,Math.max(0,(seconds-a)/(b-a)));
    return u*u*(3-2*u);
  };
  // Give him one short stride on the good leg before it folds. The
  // two helpers close from opposite sides, then take the weight.
  const speed=(start,duration)=>{
    const u=Math.min(1,Math.max(0,(seconds-start)/duration));
    return still?0:6*u*(1-u)/duration;
  };
  const stride=still?1:ease(0,.89),step=still?1:ease(.29,1.13);
  const reach=still?1:ease(.72,1.19);
  const settle=still?1:ease(1.29,2.24);
  const breath=still?0:ease(1.5,2.08)-ease(2.08,2.76)+.75*(ease(2.78,3.34)-ease(3.34,3.98));
  const dip=still?.46:ease(.67,1.16)-.54*settle;
  const lean=still?0:ease(.47,3.95);
  return {id:'cine-steady',action:'steady',gnd:true,snap:true,low:1,
    at:{x:lampCatch.x-.055-.08*lean,y:lampCatch.z-.17},
    yaw:Math.PI+.39+.21*lean,dist:(wide?2.12:2.43)-.32*lean+.48*(1-step),
    y:(wide?1.29:1.06)-.11*dip,pitch:.174+.064*lean,
    stride,step,pace:.64*speed(0,.89),close:.43*speed(.29,.84),dip,reach,settle,breath,speaking:!still&&seconds>2.21&&seconds<3.16};
}

// A short continuation of the catch while the controls are already live.
// Match the last frame, then turn toward the road with the chosen gesture.
export const lampReturnTime=2.58;
export function lampReplyShot(choice,t,wide){
  const shot=steadyShot(4,false,wide);
  const ease=(a,b)=>{
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const pivot=ease(.08,1.04);
  shot.dip-=.26*pivot;
  shot.shoulder=choice==='shoulder';
  shot.join=pivot;
  const u=Math.min(1,Math.max(0,(t-.08)/.96));
  shot.turnSpeed=6*u*(1-u)/.96;
  shot.transfer=ease(0,.5);
  shot.count=shot.shoulder?0:ease(.34,.55)-ease(.55,.8)+ease(.89,1.12)-ease(1.12,1.39);
  shot.k=1-ease(.26,lampReturnTime);
  return shot;
}

const roadCart={x:440.52,z:208.46},wardCart={x:416.5,z:206.76};
const replies=['','daniel','child','elena'];
// A preview only. The real position and collisions change on Continue.
export const arrivingByCart=(f,index=f?.line)=>!!(f?.campaign&&f.dawn&&!f.done&&!f.away&&
  f.age===12&&f.step===9&&f.seen?.safeRoad&&!f.interlude&&index>=1&&index<=4);
// A fresh shot on each existing page. The basket, the stitched corner and
// the pitcher all follow the same clock as the subtitle that introduces them.
export function laundryShot(f,part,image,index,t,still,wide,focus=false){
  if(!f?.campaign||!f.dawn||f.age!==12||f.done||f.away)return;
  let beat;
  if(f.step===10&&image==='stairs'){
    if(f.interlude&&part==='linen'&&f.dialogueStop===part&&index===0)beat='stitches';
    else if(!f.interlude&&!part&&index===2)beat='basket';
  }else if(!f.interlude&&!part){
    if(f.step===11){
      if(index===0&&image==='roots')beat='deliver';
      if(index===1&&image==='kitchen')beat='pitcher';
    }else if(f.step===13){
      if(index===0&&image==='tea')beat='pour';
      if(index===1&&image==='form')beat='watch';
    }else if(f.step===12){
      if(index===0&&image==='river')beat='pump';
      if(index===1&&image==='siblings')beat='share';
    }
  }
  if(!beat)return;
  const ease=(a,b)=>{
    if(still)return 1;
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  if(beat==='pour'||beat==='watch'){
    // Two independent pages. A cut to evening can be restored without
    // replaying the pour, even if the first page was skipped immediately.
    const watch=beat==='watch',track=ease(.12,watch?4.28:4.85);
    const tip=ease(.36,1.42)-ease(2.24,3.05);
    const sip=ease(2.78,3.85)-ease(4.66,5.53);
    const x=417.52,z=202.52;
    return {id:'cine-ward/'+beat,action:'arrival',beat,laundry:true,bedside:true,x,z,
      at:{x:x+(watch?.65-.93*track:.024+.135*track),y:z},
      y:(watch?.93+.108*track:.85+.12*track)+(focus?(wide?.21:.125):0),
      pitch:watch?.395-.162*track:.22-.137*track,yaw:watch?.05-.30*track:.22-.49*track,
      dist:(wide?1.62:1.84)+(watch?.51:.08)-(watch?-.08:.32)*track,
      snap:true,gnd:true,low:1,tip,sip,tilt:ease(3.84,4.24)-ease(4.37,4.67),
      pour:ease(1.09,1.36)-ease(2.18,2.47),fill:still?1:ease(1.21,2.41),
      breath:still||!watch?0:Math.sin(2*t),lower:ease(2.45,3.62),sit:ease(.18,1.65),turn:ease(1.41,2.76),
      talk:!still&&(watch?t>.68&&t<4.68:t>.12&&t<1.02),
      cue:watch?1.06:1.17,voice:watch?'rustle':'splash'};
  }
  const track=ease(.1,3.35),lift=ease(.59,1.59),settle=ease(1.62,2.62);
  const well=beat==='pump'||beat==='share';
  const x=well?414:beat==='basket'?414.9:beat==='stitches'?416.6:418.36;
  const z=well?206.885:beat==='basket'?196.6:beat==='stitches'?199.7:202.48;
  let yaw=-.38+.29*track,dist=(wide?1.86:2.03)-.22*track,pitch=.32-.12*track,y=.93+.16*lift;
  if(beat==='stitches'){
    yaw=-.32+.24*track;pitch=.27-.19*track;
    dist=(wide?1.77:1.93)-.46*track;
    y=.96+.15*lift;
  }else if(beat==='deliver'){
    dist+=.27;y=1.24-.11*track;pitch=.16+.14*track;
  }else if(beat==='pitcher'){
    yaw=.37-.34*track;y=1.14-.21*track;
  }else if(beat==='pump'){
    pitch=.42-.21*track;dist+=.3;y=1.02-.12*track;
  }else if(beat==='share'){
    yaw=-.24+.32*track;pitch=.24-.11*track;y=.84+.16*track;
  }
  const cue=beat==='pump'?1.14:beat==='pitcher'?1.62:beat==='share'?null:.81;
  return {id:'cine-ward/'+beat,action:'arrival',beat,laundry:true,well,x,z,
    at:{x,y:z},y:y+(focus?(wide?.27:.14):0),pitch,dist,yaw,snap:true,gnd:true,low:1,
    talk:!still&&t>.21&&t<3.52,reach:ease(.09,.66),lift,settle,
    accept:ease(.81,1.54),release:ease(1.69,2.31),weight:ease(1.36,1.63)-ease(1.63,2.06),
    withdraw:beat==='share'?ease(.51,1.04):0,stroke:ease(.24,1.13)-ease(1.44,2.42),flow:ease(1.1,1.32)-ease(2.3,2.74),
    cue,voice:beat==='pump'?'splash':beat==='pitcher'?'jarLid':'rustle'};
}

// One clock per page. The second angle starts in contact even if the
// player skipped the reach, or loaded directly into Leo's question.
export function wardArrivalShot(f,part,index,t,still,wide,focus=false){
  if(!f?.campaign||!f.dawn||f.age!==12||f.step!==9||!f.interlude||
    f.done||f.away||part!==f.dialogueStop)return;
  const ease=(a,b)=>{
    if(still)return 1;
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  // The actors approach in staggered steps. Derive gait from the same
  // distance curve as the roots, so a paused frame cannot keep walking.
  const rate=(a,b)=>{
    if(still||t<=a||t>=b)return 0;
    const u=(t-a)/(b-a);
    return 6*u*(1-u)/(b-a);
  };
  const move=ease(0,3.35);
  const shot=(beat,x,z,y,yaw,pitch,dist)=>({
    id:'cine-ward/'+beat,action:'arrival',beat,at:{x,y:z},gnd:true,low:1,snap:true,
    y:y+(focus?(wide?.25:.14):0),yaw,pitch,dist,talk:!still&&t>.22&&t<2.6
  });
  if(part==='boundary'&&(index===0||index===1)){
    const question=index===1;
    // Keep both hands on the same marks at the change of speaker.
    const approach=question?0:1-ease(0,.82);
    const close=question?1:ease(2.92,4.26);
    const pan=question?1:move;
    const frame=shot(question?'leo':'stone',
      414.01-.21*pan+.186*close,206.41+.21*pan+.10*close+.25*approach,
      .97+.16*pan-.28*close+(question?.18*move:0),
      .93-.65*pan+.26*close-(question?.33*move:0),.61-.39*pan-(question?.09*move:0)-.18*approach,
      (wide?1.95:2.08)+.14*pan-(wide?.51:.56)*close-(question?.31*move:0)+.67*approach);
    return {...frame,well:true,approach,pace:question?0:rate(0,.82),
      guide:question?0:1-ease(0,.95),guidePace:question?0:rate(0,.95),
      boy:question?0:1-ease(.77,2.17),boyPace:question?0:rate(.77,2.17),
      press:question?1:ease(.54,1.13),wave:question?1:ease(1.13,2.38),
      point:question?0:ease(1.31,1.96)-ease(2.82,3.54),
      join:question?1:ease(1.98,2.86),turn:question?1:ease(2.42,3.45),
      clasp:question?ease(.32,.94)-ease(1.52,2.54):0};
  }
  if(index!==0)return;
  const approach=1-ease(0,.84),pace=rate(0,.84);
  if(part==='guyRope')return {
    ...shot('cord',418.24-.19*approach,196.56+.108*approach,1.035-.17*move,-.49+.45*move,.32,
      (wide?1.52:1.63)-.26*move+.68*approach),
    approach,pace,reach:ease(.49,1.13),free:ease(1.18,1.64),draw:ease(1.6,2.72)
  };
  if(part==='shelter')return {
    ...shot('roof',413.18-.16*approach,202.16+.12*approach,1.04-.21*move,.54-.22*move,.26-.09*move,
      (wide?2.31:2.58)-.51*move+.54*approach),
    approach,pace,grasp:ease(.46,1.1),second:ease(.67,1.24),
    assisted:!f.seen?.guyRope,brace:ease(1.09,1.98),gust:ease(1.26,1.83)-ease(1.83,2.56),
    runoff:ease(2.03,3.2),wrap:ease(1.52,2.62),follow:ease(2.26,3.17),pull:ease(2.75,3.65)
  };
}

// The journey uses the existing stop and page cursors. Loading straight
// into a reply must not depend on a previous frame, prop or camera.
export function westRoadShot(f,image,index,seconds,still,wide,focus=false){
  if(!f?.campaign||!f.dawn||f.age!==12||f.done||f.away)return;
  let beat;
  if(f.step===8&&f.interlude&&f.dialogueStop==='safeRoad'){
    if(image==='lantern')beat='banner';
    else if(image==='home'){
      if(f.seen?.safeRoad)beat='ready';
      else if(index===2)beat=f.child?.said?.lastSupper==='rag'?'cloth':'chock';
      else beat='board';
    }
  }else if(f.step===9&&!f.interlude&&f.seen?.safeRoad){
    if(index===0&&image==='tea')beat='tea';
    if(image==='ticket')beat=replies[index];
    if(index===4&&image==='city')beat='gate';
  }
  if(!beat)return;
  const ease=(a,b)=>{
    const x=Math.max(0,Math.min(1,(seconds-a)/(b-a)));
    return still?1:x*x*(3-2*x);
  };
  const gate=beat==='gate',tea=beat==='tea';
  const memory=gate&&washhouseMemory(f);
  const holding=memory==='hand'&&!still&&seconds<7.51;
  const windowShot=memory==='light'&&(still||seconds>=4.12)||memory==='kettle'&&!still&&seconds<4.64;
  // Carry the last pose straight across the page turn. The child's hand
  // comes away first. Elena's follows before we cut to the whole family.
  const drift=holding?1:memory==='hand'?ease(7.51,10.94):memory==='kettle'?ease(4.64,8.9):ease(0,3.8);
  if(holding)beat='elena';
  const mark=arrivingByCart(f,index)?wardCart:roadCart;
  const at={x:mark.x,y:mark.z};
  let yaw=.48-.20*drift,dist=(wide?2.87:3.24)-.34*drift,pitch=.3,y=wide?.78:.82;
  if(beat==='board'){
    yaw=.28-.06*drift;dist=(wide?2.53:2.9)-.08*drift;
  }else if(beat==='chock'){
    yaw=1.55+.06*drift;dist=(wide?.74:.81)-.09*drift;
    at.x+=.356;at.y+=.086;y=.14;pitch=.73;
  }else if(tea||beat==='cloth'){
    yaw=-.39+.15*drift;dist=(wide?1.8:1.9)-.38*drift;
    at.x+=.315;at.y+=.135;y=1.19-.17*drift;pitch=.17+.11*drift;
  }else if(beat==='daniel'){
    yaw=.08;at.x+=.1;y=1.13;dist=(wide?1.46:1.78)-.24*drift;pitch=.18;
  }else if(beat==='child'){
    // Stay on Elena's side of the cart. The opposite lens shoots
    // straight through Amelia's head in a narrow viewport.
    yaw=2.2-.26*drift;at.x+=.5;at.y+=.24;y=1.04;pitch=.17;
    dist=(wide?1.38:1.64)-.22*drift;
  }else if(beat==='elena'){
    at.x+=.477;y=1.25-.26*(holding?1:ease(.55,2.18));pitch=.23+.12*drift;
    yaw=1.06+.28*drift;dist=(wide?1.55:1.87)-.24*drift;
    if(holding){
      const down=ease(0,4.2);
      y-=.055*down;dist-=.13*down;pitch+=.055*down;
    }
  }else if(windowShot){
    // The actual Arlen window on the west clothesline, beyond the well.
    const push=memory==='light'?ease(4.12,12.38):ease(0,4.64);
    at.x=412.8;at.y=197.65;
    pitch=.04;y=2.38;yaw=1.39+.17*push;dist=(wide?3.48:3.93)-.98*push;
  }else if(gate){
    yaw=-.25+.14*drift;dist=(wide?3.47:3.95)+.42*drift;pitch=.32-.09*drift;y=.74+.24*drift;
  }
  // Hold the eyelines below the top caption without altering the orbit.
  if(focus&&(tea||beat==='cloth'||beat==='elena'||beat==='child'||beat==='daniel'))
    y+=wide?.255:.139;
  const release=holding?ease(5.91,6.92):0;
  // Daniel sits back onto the footboard, then draws up his legs. At the
  // ward he reverses it, once the lens has finished with the memory.
  let sit=1,swing=1,help=0;
  if(beat==='banner'){sit=0;swing=0;}
  else if(beat==='board'){sit=ease(.45,1.55);swing=ease(1.55,2.6);}
  else if(gate){
    const from=memory==='hand'?7.51:memory==='kettle'?4.64:0;
    help=ease(from+.2,from+1.3);
    swing=1-ease(from+.35,from+1.35);
    sit=1-ease(from+1.35,from+2.6);
  }
  return {id:'cine-road/'+beat,action:'cart',beat,mark,at,yaw,dist,pitch,y,release,sit,swing,help,
    windowMoth:windowShot&&memory==='light'&&!still?seconds-4.12:null,
    // Her hand stays free across the cut. Check Lily, then Leo, before
    // taking the handle once Daniel is supported by the blankets.
    checkLily:beat==='board'?ease(.12,.66)-ease(.82,1.32):0,
    checkLeo:beat==='board'?ease(.82,1.32)-ease(1.48,1.98):0,
    gnd:true,low:1,snap:true,settle:beat==='banner'?0:beat==='board'?ease(1.52,2):1,
    give:ease(.28,1.36),grip:holding?1:ease(1.26,2.36),
    // Reach, take weight, then withdraw. Seeking to any frame gives
    // the same contact, even if earlier pages never ran.
    take:ease(.22,1.14),cup:holding?1-ease(6.29,7.36):ease(.52,1.28),letGo:ease(1.32,1.88),
    steady:ease(1.23,1.99),squeeze:holding?ease(3.86,4.7)-ease(5.4,6.12):ease(1.32,1.71)-ease(1.91,2.48),
    lift:ease(1.46,1.97)-ease(2.04,2.66),
    carry:f.seen?.rest==='shoulder',lostPack:f.rescue==='straps',
    startle:beat==='banner'?ease(.1,.85)-ease(1.07,1.72):0,
    talk:!gate&&!still&&seconds>.28&&seconds<2.9};
}

// Follow the actual arc of the feet. Keep the saved position on solid ground
// throughout, even if the player backgrounds the game halfway down.
export function sillFall(seconds){return Math.min(1,Math.max(0,seconds/windowImpact))}
// One clock for boot contact, sound and the lens. Ease the camera out
// of the fall over the last few inches instead of stopping it on a frame.
export const windowImpact=.47, windowRelease=2.07;
export function sillWeight(t){
  const rise=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
  return rise(windowImpact,windowImpact+.21)-rise(.81,1.52);
}
export function dropShot(ground,t,wide){
  const drop=sillFall(t),height=1.26*(1-drop*drop);
  const v=Math.max(0,Math.min(1,(t-windowImpact)/(windowRelease-windowImpact))),out=v*v*(3-2*v);
  const follow=drop*drop*(3-2*drop);
  // Begin the turn as the child pushes up, finishing on the free
  // camera before the stick unlocks. No second swing after release.
  const turn=Math.min(1,Math.max(0,(t-.62)/(windowRelease-.62)));
  return {id:'window-drop',snap:true,gnd:true,k:1-turn*turn*(3-2*turn),
    at:{x:ground.x,y:ground.z-.96*(1-drop)+.16*out},
    yaw:.86-.14*follow-.34*out,dist:(wide?2.83:2.59)+.38*out,
    pitch:.13+.075*follow+.145*out,y:1+1.18*(1-follow)/.64-.18*sillWeight(t)-.13*out,
    lift:height,rim:4.7-3.6*out};
}

// The first pull holds on the glove. Keep the camera on the same side of
// the cord through the second tug, then tilt up to the unanswered look.
export function signalShot(x,z,beat,wide,still){
  const second=!still&&beat?.second;
  const t=beat?.t??.55;
  const u=still?0:Math.min(1,Math.max(0,(t-.19)/.55));
  const lift=second?u*u*(3-2*u):0;
  const lean=still?0:Math.min(1,t/.55);
  return {id:'birch-wrist',snap:true,gnd:true,at:{x:x+.06,y:z-.1},
    yaw:2.32+.09*(second?1:lean)+.24*lift,
    dist:(wide?1.66:1.59)-(second?.09:.09*lean)-.35*lift,
    pitch:.17-.13*lift,y:(wide?1.02:1.04)+.24*lift,rim:1.22};
}

// The simulation resolves the echo immediately. The actor and camera travel
// together through the existing recovery cut, never moving the checkpoint.
export function echoCounter(hunter,player,unit,wide,gentle){
  const x=player.x/unit,z=player.y/unit;
  const depth=gentle&&Number.isFinite(hunter.counterY)?hunter.counterY:hunter.y-(hunter.returnOffset||0);
  const dx=hunter.x/unit-x,dz=depth/unit-z;
  const t=hunter.counterTime??(hunter.openArm?0:1);
  // The two reaches come from opposite shoulders. Keep the camera on the
  // road side of the axis so the Hunter never swaps sides mid-strike.
  const follow=gentle?.5:t*t*(3-2*t);
  const yaw=hunter.counterYaw??Math.atan2(dx,dz);
  return {id:'cine-counter',counterTime:t,arm:-(hunter.openArm||0),face:yaw,
    at:{x:x+dx*.42,y:z+dz*.42},yaw:yaw+Math.PI+(wide?.87:.46)+.05*follow,
    dist:(wide?4.82:5.14)+Math.hypot(dx,dz)*.31,
    pitch:-.07,y:wide?2.72:2.4,rim:5.3+1.45*(1-follow),low:1,gnd:1,snap:1};
}

// Both walks end at the washhouse. Project onto the paved lane instead of
// chasing the player's heading. A detour leaves Elena waiting at the bend.
export function walkHome(f,x,z,dt,walk){
  if(f.step!==13||!f.seen?.safeRoad||f.away||f.line!=null||f.interlude||
    !(f.age===12&&!f.seen.cuffs||f.age===15&&f.seen.place))return;
  const start=f.age===12?0:3.15;
  const progress=Math.max(start,Math.min(6.4,202.5-z));
  if(!walk||walk.owner!==f||walk.age!==f.age)
    walk={owner:f,age:f.age,d:Math.min(6.4,progress+.42),pace:0,said:false};
  const ahead=progress-walk.d,near=Math.abs(x-(418.3-.56*progress))<2.6;
  const desired=near?Math.max(0,Math.min(4.5,(ahead+.84)*4.6)):0;
  walk.pace+=(desired-walk.pace)*(-Math.expm1(-10*dt));
  walk.d=Math.min(6.4,walk.d+walk.pace*dt);
  const d=walk.d;
  // Cross the centre of the lane before turning toward the lit door.
  // Leave the step and Lily's place at the door clear.
  const lastX=walk.x,lastZ=walk.z;
  const lane=Math.max(415.56,417.78-.21*d-.033*d*d);
  const dx=x-lane,dz=z-(202.5-d);
  // A diagonal shortcut can cross both her mark and her sidestep.
  // Ease ahead before the crossing, then let the player catch up.
  const yieldBy=Math.max(0,1-Math.hypot(dx,dz)/.94);
  if(!walk.side||yieldBy===0)walk.side=dx>0?-1:1;
  walk.offset=(walk.offset||0)+(walk.side*.68*yieldBy-(walk.offset||0))*(-Math.expm1(-13*dt));
  walk.lead=(walk.lead||0)+(.62*yieldBy-(walk.lead||0))*(-Math.expm1(-12*dt));
  walk.x=Math.max(415.45,lane+walk.offset);
  walk.z=Math.min(walk.z??202.5,Math.max(196.1,202.5-d-walk.lead));
  // A short step or a sidestep shouldn't spin her back toward the player.
  // Track the lane until she has planted both feet, then turn to wait.
  const slope=Math.atan(.21+.066*d),laneYaw=slope-Math.PI;
  if(lastX==null)walk.yaw=laneYaw;
  else if(dt>0){
    const vx=(walk.x-lastX)/dt,vz=(walk.z-lastZ)/dt;
    const speed=Math.hypot(vx,vz);
    if(speed>.55)walk.rest=0;
    else if(speed<.21)walk.rest=(walk.rest||0)+dt;
    let target=walk.yaw;
    if(walk.rest>.42){
      if(Math.hypot(x-walk.x,z-walk.z)>.42)target=Math.atan2(x-walk.x,z-walk.z);
    }else if(speed>.42){
      // Face along the path through lateral avoidance, even at the step.
      target=laneYaw+Math.max(-.45,Math.min(.45,Math.atan2(-vx,-vz)-slope));
    }
    const delta=Math.atan2(Math.sin(target-walk.yaw),Math.cos(target-walk.yaw));
    const maxTurn=4.2*Math.min(dt,.05);
    walk.yaw+=Math.max(-maxTurn,Math.min(maxTurn,delta*(-Math.expm1(-9*dt))));
  }
  walk.speak=!walk.said&&near&&d>start+1.05&&d<6.22&&Math.hypot(dx,dz)<2.4;
  return walk;
}

// The same cuff is let out twice, three winters apart. Each page is a
// complete goal timeline; the rig eases there from whatever Continue left.
export function arlenShot(f,part,index,t,still,wide,focus){
  if(!f?.campaign||!f.dawn||f.done||f.away)return;
  if(f.seasons&&((f.step===15&&part)||f.step===16))return autumnShot(f,part,index,t,still,wide,focus);
  if((f.step===14&&part)||f.step===15)return schoolShot(f,part,index,t,still,wide,focus);
  if(f.step===13&&(part==='handle'||part==='shadowMark'||part==='handleReply'||part==='shadowMarkReply'))
    return wellYearsShot(f,part,index,t,still,wide,focus);
  let beat;
  if(f.step===13&&f.interlude&&part===f.dialogueStop){
    if(part==='cuffs'&&f.age===12)beat=['fit','seam'][index];
    if(part==='place'&&f.age===15)beat=['lastInch','offer','squeeze'][index];
  }else if(f.step===14&&f.age===15&&!part&&!f.interlude){
    if(index===0&&f.seen?.place)beat='ask';
    if(index===1&&['accept','time','elias'].includes(f.family))beat=f.family;
    if(index===2&&f.seasons)beat='call';
  }
  if(!beat)return;
  const ease=(a,b)=>{
    if(still)return 1;
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const track=ease(.1,3.9),table=f.step===14,call=beat==='call';
  const detail=beat==='accept'||beat==='elias'||beat==='time';
  const inset=detail?(ease(.58,2.46)-ease(4.04,5.32))*(beat==='time'?.4:1):0;
  const fit=beat==='fit'||beat==='lastInch'||beat==='seam';
  // Start wide enough to see the child approaching from the washhouse.
  // Ease in once the seam is in reach, then hold through the speaker change.
  const entering=beat==='fit'?1-ease(.29,2.02):0;
  const x=table?416.04:416.65,z=part==='place'?199.78:197.47;
  return {id:'cine-arlen/'+beat,action:'arrival',arlen:true,beat,x,z,table,fit,still,
    scene:table?'supper':part,owner:f,
    at:{x:x+(call?.18:table?.035:.052)*track-.57*entering,y:z+(table?-.038:.052)-.12*entering},
    yaw:call?-.21-.16*track:table?-.24+.38*track:.26-.45*track,
    y:(call?.949:table?.962-.142*inset:fit?.874-.043*track:.965)+(focus?(wide?.229:.11):beat==='ask'?-.1:-.038),
    pitch:call?.17:table?.25+.34*inset:fit?.22+.096*track:.125,
    dist:(call?1.63:table?(wide?1.93:2.18):(wide?1.64:1.68))-.18*track-.22*inset+entering*(wide?1.17:2.3),
    snap:true,gnd:true,low:1,cuff:f.seen?.cuffs,answer:f.family,flicker:still?0:.13*Math.sin(11*t)+.078*Math.sin(19*t),
    talk:!still&&t>.22&&t<(beat==='accept'?1.76:3.68),
    raise:beat==='fit'?ease(.14,1.12):1,reach:ease(.29,1.24),turn:ease(1.18,2.4),
    thread:ease(1.33,2.08)-ease(2.43,3.32),brush:ease(1.17,1.91)-ease(2.12,2.92),press:ease(.65,1.53)-ease(2.23,3.26),
    sign:ease(1.01,2.08),draw:ease(2.06,2.74),second:ease(2.83,3.44),
    listen:ease(2.39,3.85),cue:table?.92:1.31,voice:table?'page':'rustle'};
}

// Frame the old grip first, then follow it to the well a summer later.
// Sample the full pose from the current page, including direct resumes.
function wellYearsShot(f,part,index,t,still,wide,focus){
  const bench=part==='handle'||part==='handleReply',reply=part.endsWith('Reply');
  const age=bench?13:14;
  if(reply){
    if(f.interlude||f.age!==age+1||index!==0)return;
  }else if(!f.interlude||part!==f.dialogueStop||f.age!==age)return;
  const beat=reply?(bench?f.seen.handle:f.seen.shadowMark):
    (bench?['split','rasp']:['cross','trace'])[index];
  if(!beat)return;
  const ease=(a,b)=>{
    if(still)return 1;
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const pan=ease(.06,3.8),close=bench?ease(.33,2.04)-ease(3.09,4.45):0;
  const x=bench?418.03:415.32,z=bench?197.54:206.49;
  const call=beat==='leo';
  const reach=ease(.13,1.02),turn=ease(1.21,2.18),finish=ease(2.25,3.3);
  const rush=ease(.68,1.98),retreat=reply?ease(1.77,3.26):0;
  return {id:'cine-years/'+beat,action:'arrival',yearAge:age,beat,x,z,snap:true,gnd:true,low:1,
    at:{x:x+(call?.33:-.06+.10*pan),y:z+(call?-.062:bench?0:.035)},
    yaw:bench?.29-.44*pan:call?-1.05-.32*pan:.165-.34*pan,
    pitch:bench?.19+.29*close:call?.32-.08*pan:beat==='cross'?.42+.49*rush:.78-.22*finish,
    y:(bench?.793:call?.951:.512)+(focus?(wide?.192:.078):index===1?(wide?-.065:-.144):wide?.012:-.052),
    dist:bench?(wide?2.27:2.24)-.27*close:call?1.96-.24*pan:2.59-.24*pan,
    reach,turn,finish,pan,still,cuff:f.seen?.cuffs,handle:f.seen?.handle,
    wave:beat==='cross'?ease(1.51,2.76):0,
    reachShadow:(beat==='cross'?rush:1)*(1-retreat),
    fall:ease(1.46,1.87),draw:ease(.93,2.02),
    stroke:still?0:Math.sin(12*t)*(ease(.15,.49)-ease(1.44,1.82)),
    talk:!still&&t>.16&&t<3.12,cue:bench?(beat==='split'?1.01:.38):beat==='trace'?null:beat==='chalk'?1.07:1.74,
    voice:bench?(beat==='split'?'pailDown':beat==='wrap'?'rustle':'raspWood'):beat==='chalk'?'chalkLine':'wardStone'};
}

// The spring term uses two different Study prompts. The saved page, never
// the distance from the post, decides which lesson to stage on a reload.
function schoolShot(f,part,index,t,still,wide,focus){
  let beat;
  if(f.step===14){
    if(f.interlude&&part===f.dialogueStop){
      if(part==='thaw')beat=['rinse','roll'][index];
      if(part==='homework'&&index===0)beat='measure';
    }else if(!f.interlude&&part==='homeworkReply'&&index===0&&['six','seven'].includes(f.seen?.homework))beat=f.seen.homework;
  }else if(f.step===15&&!part&&!f.interlude&&f.line===index)beat=['tie','lesson'][index];
  if(!beat)return;
  const well=beat==='rinse'||beat==='roll',yard=beat==='tie'||beat==='lesson';
  const ease=(a,b)=>{
    if(still)return 1;
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const reach=ease(.16,1.03),draw=ease(.94,2.18),lift=ease(2.19,3.18),pan=ease(.12,4.14);
  const roll=beat==='roll',task=beat==='measure';
  const close=still?0:ease(.42,1.88)-ease(3.01,4.45);
  const x=yard?419:well?415.32:416.62,z=yard?196.5:well?206.49:199.78;
  return {id:'cine-school/'+beat,action:'arrival',school:true,beat,x,z,snap:true,gnd:true,low:1,
    at:{x:x+(yard?.026:well?-.048:.028),y:z+(yard?.354:0)},
    yaw:yard?(beat==='tie'?.24:-.25)+.16*pan:roll?-.06:.23-.41*pan,
    pitch:yard?.124+.09*pan:roll?.58+.45*close:well?.33+.15*close:.52+.38*close,
    y:(yard?1.016:well&&!roll?.85:.786)+(focus?(wide?.183:.084):task?(wide?-.079:-.13):-.042),
    dist:(yard?2.31:roll?1.88:well?2.32:2.08)-(yard?.41*pan:roll?.58*close:well?.22*close:.38*close),
    reach,draw,lift,still,pan,wave:still?0:ease(.67,1.72)-ease(1.72,2.21),
    talk:!still&&t>.24&&t<3.46,cue:well?(roll?.4:.72):yard?.86:task?.97:1.91,
    voice:well?(roll?'page':'splash'):yard?'cord':task?'chalkLine':'pailDown'};
}

// The answer is already durable during a reaction. Never infer a reaction
// from proximity, or from the mere presence of an old completion flag.
function autumnShot(f,part,index,t,still,wide,focus){
  const m=f.seen||{};
  let beat;
  if(f.step===15&&index===0){
    if(f.interlude&&part===f.dialogueStop&&(part==='span'||part==='correction'||part==='marks'))beat=part;
    if(!f.interlude&&part==='spanReply')beat=m.span==='28'?'exact':m.span==='32'?'long':null;
    if(!f.interlude&&part==='correctionReply'&&(m.correction==='seven'||m.correction==='rope'))beat=m.correction;
  }else if(f.step===16&&!part&&!f.interlude&&index===f.line)beat=['register','report','invite'][index];
  if(!beat)return;
  const leo=beat==='correction'||beat==='seven'||beat==='rope';
  const field=leo||beat==='span'||beat==='exact'||beat==='long';
  const choice=beat==='span'||beat==='correction',invite=beat==='invite',letter=beat==='report';
  const ease=(a,b)=>{
    if(still)return 1;
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const reach=ease(.14,1.05),draw=ease(.85,2.54),lift=ease(2.35,3.56),pan=ease(.1,4.5);
  const close=still?(letter||beat==='register'?1:0):ease(.31,1.96)-ease(3.41,4.94);
  const x=field?416.09:beat==='marks'?418:416.04,z=field?204.69:197.53;
  const zoom=invite?(still?0:1-ease(.69,2.96)):close;
  return {id:'cine-autumn/'+beat,action:'arrival',autumn:true,beat,field,leo,x,z,snap:true,gnd:true,low:1,
    resultAge:f.step===16?(index===0?16:17):undefined,
    math:termMath(f),grade:schoolGrade(f),answer:m.correction==='seven'||m.correction==='rope'?m.correction:m.span==='28'?'exact':'',
    at:{x:x+(field?-.081:0),y:z+(field?-.32*pan:invite?.41*(1-zoom):0)},
    yaw:field?(leo?.38-.18*pan:.285+.081*pan):invite?-.24*(1-zoom):.13*(1-zoom),
    pitch:field?.29+.19*pan:invite?.17+1.13*zoom:.52+.78*zoom,
    y:(field?.85:invite?.883-.113*zoom:.77)+(focus?(wide?.117+(invite?.072*(1-zoom):0):.068):choice?(wide?-.096:-.145):-.042),
    dist:field?(wide?3.23:3.04)-.18*pan:invite?1.76-(wide?.64:.78)*zoom:2.12-(wide?1.08:1.20)*zoom,
    reach,draw,lift,pan,still,talk:!still&&(field||invite)&&t>.22&&t<3.51,
    cue:field?.91:.51,voice:field?'cord':'page'};
}
