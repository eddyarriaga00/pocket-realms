import {houses,opinion,hearsThreat} from './standing.js';
import {witnessedThreat} from './charters.js';
import {complicit} from './villains.js';

// Manners for people near the hero. All of it is transient: nothing is saved.
// Distances are tiles and times are simulation seconds.
const NOTICE=3.6, CLOSE=2.2, LEAVE=2.7, FORGET=6, WAVE=1.5, NOD=.9;

export function demeanor(){
  return {near:false,engaged:false,since:0,seen:0,linger:0,work:null,at:0,
    nodAt:-Infinity,waveAt:-Infinity,byeAt:-Infinity,saidAt:-Infinity,tryAt:-Infinity,
    sayUntil:-Infinity,heard:false,parting:false,saying:false,
    heading:null,rest:null,lines:0,gaze:false,hold:false,bow:0,speak:false,
    gesture:null,pose:{work:'greet',beat:0}};
}

function start(m,work,now,parting=false){m.work=work;m.at=now;m.parting=parting}

export function attend(m,now,dt,distance,slow,familiar=0,busy=false,gentle=false,talking=false){
  m.gaze=m.hold=m.speak=m.saying=false;m.bow=0;m.gesture=null;
  // Quests, scenes and fights own the body. No farewell is owed afterwards.
  if(busy){m.engaged=false;m.linger=0;m.work=null;m.sayUntil=-Infinity;return m}
  // One line a visit. Walking away ends the visit, a pause in a scene doesn't.
  if(distance>LEAVE&&!talking)m.heard=false;
  if(distance>FORGET){m.near=m.engaged=false;m.linger=0;m.work=null;m.sayUntil=-Infinity;return m}
  if(distance>4.5)m.near=false;
  if(!m.near&&distance<NOTICE){
    m.near=true;m.seen=now;
    if(familiar>=0&&!slow&&now-m.nodAt>30){start(m,'nod',now);m.nodAt=now}
  }
  m.linger=!talking&&slow&&distance<CLOSE?m.linger+dt:0;
  if(talking){
    if(!m.engaged){m.engaged=true;m.since=now}
    m.work=null;m.sayUntil=-Infinity;
    // A conversation is the greeting.
    m.heard=true;m.tryAt=now+120;
  }else if(!m.engaged&&m.linger>.7){
    m.engaged=true;m.since=now;
    if(familiar>0&&now-m.waveAt>45){start(m,'wave',now);m.waveAt=now}
    else if(familiar>=0&&now-m.nodAt>8){start(m,'nod',now);m.nodAt=now}
  }else if(m.engaged&&distance>LEAVE){
    m.engaged=false;
    if(familiar>=0&&now-m.since>1.5&&now-m.byeAt>45){
      start(m,familiar>0?'wave':'nod',now,true);m.byeAt=now;
    }
  }
  const beat=now-m.at,length=m.work==='wave'?WAVE:NOD;
  if(m.work&&(familiar<0||beat>=length||beat<0))m.work=null;
  if(m.work&&!gentle){
    const swell=Math.sin(Math.PI*beat/length);
    if(m.work==='wave'){
      m.pose.beat=beat;m.gesture=m.pose;
      if(familiar>1)m.bow=.12*swell;
    }else m.bow=.24*swell;
  }
  // Look, then look away. A held gaze reads as a stare.
  m.gaze=talking||!!m.work||(m.engaged?(now-m.since)%6<3.8+familiar*.4:
    m.near&&distance<4.2&&now-m.seen<1.6+familiar*.5);
  // A passing nod never stops anyone. Only a visit or its goodbye does.
  m.hold=m.engaged||!!m.work&&m.parting&&distance<4;
  m.saying=now<m.sayUntil;
  m.speak=m.engaged&&!talking&&!m.heard&&m.linger>1&&now-m.saidAt>120&&now>=m.tryAt;
  return m;
}

// A rejected line waits a moment before asking for the floor again.
export function spoke(m,now,accepted){
  if(accepted){m.saying=true;m.saidAt=now;m.sayUntil=now+2.2;m.heard=true;m.lines++}
  else m.tryAt=now+4;
}

// Once a visit, eyes drop from the hero's face to the sword or armour they
// really have on, then come back up. A wary neighbour watches the blade longer.
export function regard(m,now,gear,familiar=0){
  if(!m.near){m.sized=null;return ''}
  if(!m.sized){
    // A wary first glance is over at once. Wait until they stop to watch.
    if(!m.gaze||m.saying||familiar<0&&!m.engaged||!(gear?.blade||gear?.garb))return '';
    const garb=gear.garb&&(!gear.blade||familiar>=0&&m.sizedLast==='blade');
    m.sized={item:garb?'garb':'blade',at:now};m.sizedLast=m.sized.item;
  }
  const t=now-m.sized.at;
  return m.gaze&&gear?.[m.sized.item]&&t>=.45&&t<(familiar<0?2:1.35)?m.sized.item:'';
}

// A look for people at their work who keep no manners of their own: glance,
// go back to the job, and only now and then glance again.
export function passingGlance(s,now,distance){
  if(distance>4.5){s.at=null;return false}
  if(s.at==null&&distance<4.2)s.at=now;
  return s.at!=null&&(now-s.at)%9<1.6;
}

// Hold one heading until the hero has clearly moved round it.
export function faceToward(m,target){
  const off=m.heading===null?Math.PI:Math.atan2(Math.sin(target-m.heading),Math.cos(target-m.heading));
  if(Math.abs(off)>.35)m.heading=target;
  return m.heading;
}

// Work and local memory matter more than a high bond. A carpenter who saw
// you rob someone keeps his distance even if you repaired the bridge.
export function familiarity(id,stats,day=1){
  const f=stats.lostForest,pets=stats.trailBonds;
  if(witnessedThreat(stats,id)||hearsThreat(stats,id,day))return -2;
  if(['Reed cutter','Net mender','Kiln porter'].includes(id)&&complicit(f))return -1;
  if(id==='Reed cutter')return f?.cutterCrossed&&f.rescue!=='bridge'?2:pets?.deer?.known||pets?.dog?.signal?1:0;
  if(id==='Net mender')return pets?.cat?.returns?2:pets?.cat?.signal?1:0;
  if(id==='Kiln porter')return f?.meadow?.comb==='left'&&f.meadow.paid?2:0;
  const bond=stats.bonds?.[id]?.p||0;
  const state=Object.hasOwn(houses,id)?opinion(stats,id,day):'';
  if(state==='afraid'||state==='warned')return -2;
  if(state==='wary'||bond<0)return -1;
  return state==='trusted'||state==='grateful'||bond>=30?2:state==='friendly'||bond>=10?1:0;
}

// Each column is a different relationship. Don't greet a returning friend
// as a stranger on the next visit.
const hellos={
  ilsa:['Stand clear of the ladder. Oil burns and I’m out of patience.','Keep the book well away from this oil.','See how the flame leans?','I walked the dark bit myself last night.','I’ll turn the lamp up a notch. Better?'],
  bram:['That’s close enough. Put your hands where I can see them.','We can talk. I’m keeping my tools here.','Step on the nail heads. There’s a beam underneath.','Hear that creak? I’ve got my eye on that plank.','Come listen. You can tell a sound plank by the knock.'],
  mei:['The dogs can hear us. I won’t have them remembering your voice like this.','Leave a path to the door for anything that startles.','Watch the ear furthest from you.','You smell familiar to them now.','You’ve got company waiting under the chair.'],
  nettle:['You can stay on that side of the fire.','A bowl, if you like. Let’s leave it at that.','Mind the grate. It’s hot.','Hungry? You’ve the look.','Sit if you like. I saved you the warm side.'],
  kaji:['Keep back. I’m working.','What do you need mended?','Check your straps before the climb.','That pack’s riding better.','You pack like someone I’d travel with.'],
  pell:['Keep your hands off the packs.','What’ll it be today?','Dry wood and blankets, if you need them.','Good to see you on your feet.','Come in off the road whenever you like.']
};
const returning={
  ilsa:'Quiet enough to hear the glass cool.',
  bram:'If a board gives under you, tell me which one.',
  mei:'Try letting her come to you today.',
  nettle:'Smell that? Toasted barley.',
  kaji:'Feel for a loose stitch before the thread goes.',
  pell:'A dry pair of socks is worth the space.'
};
export function neighborLine(id,familiar,turn=0){
  if(!Object.hasOwn(hellos,id))return '';
  return familiar>=0&&turn%2?returning[id]:hellos[id][familiar+2];
}

// Only the gear visible on the rendered hero counts. Each neighbour remembers
// what they have commented on for this outing, even after the player walks away.
export const gearLines={
  kaji:{
    reedwhistle:'Reedwhistle. Hear it sing when you swing?',
    lampwake:'Lampwake. The old riders carried those.',
    bellows:'Bellows Edge. Let the weight do the work.',
    bannerwarden:'Bannerwarden. I’d know that guard anywhere.',
    glassfang:'Glassfang. Mind that edge when you oil it.',
    stillwater:'Stillwater. All that time underwater, and no rust.',
    heron:'Heron’s Reach. Give yourself room to swing.',
    hearthkeeper:'Hearthkeeper. A healer’s blade, that one.',
    barkVest:'Birchguard, eh? Keep those strips dry.',
    ironCoat:'River iron. How’s it sitting on your shoulders?',
    nightMantle:'Shadeweave. Watch how it changes at dusk.',
  },
  bram:{
    barkVest:'Birchguard, is it? I use the same bark on my roof.',
    ironCoat:'I can hear that iron coat halfway across the bridge.',
    heron:'Mind the railing with that long blade, will you?',
    stillwater:'Is that Stillwater? Let me see if there’s a speck of rust.',
  },
  pell:{
    lampwake:'Lampwake? Haven’t seen one since the last rider came through.',
    nightMantle:'That mantle gets darker every time I look at it.',
    glassfang:'Glassfang. I’d trade half my stock for that.',
  },
};
export function gearRemark(id,familiar,mind,hero){
  if(familiar<0||!hero||!Object.hasOwn(gearLines,id))return;
  const lines=gearLines[id];
  for(const item of [hero.shownSword,hero.ch.mesh?.material.userData.wornPiece]){
    if(item&&Object.hasOwn(lines,item)&&!mind.remarked?.has(item))return {item,line:lines[item]};
  }
}
