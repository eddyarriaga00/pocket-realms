import {heroAge} from './growth.js';

// Stable selector values are also stored in interrupted creation drafts.
export const openings = [
  ['child',7,'Cottage','Play ages 7–11 with Elias, then face the storm.'],
  ['canon',12,'Storm','Wake in the rain. Find your way back to Elias.'],
  ['age13',13,'Repairs','Mend a bucket with Daniel and Leo Arlen.'],
  ['age14',14,'Shadow','Follow a strange shadow at the well.'],
  ['age15',15,'Family','Decide what to tell your foster family.'],
  ['age16',16,'School','Study ward magic with Amelia.'],
  ['age17',17,'Fever','Care for Leo and earn your exam fee.'],
  ['age18',18,'Exam','Compete for a place at Aetheris.']
];

export function wardStart(key) {
  const age = openings.find(([value])=>value===key)?.[1];
  if (!age || age < 13) return null;
  // Place each year on the approach to the first conversation, outside its
  // interaction radius. Keep the central lane clear for the walk to the door.
  const [x,z]={
    13:[417.45,200.55], // step out of the lane toward Daniel's workbench
    14:[416.5,201.5],   // look south to Amelia and the well
    15:[416.5,203.15], // walk home from the well for the family meeting
    16:[416.65,204.4],  // straight up the line of ward posts
    17:[416.15,201.65],   // hurry north from the infirmary lane
    18:[416.96,200.25]   // cross the court for the exam fee
  }[age];
  // Only the loading screen uses this bearing. Gameplay follows the active route.
  const yaw={13:-.18,14:2.78,15:-.03,16:0,17:.31,18:.58}[age];
  return {age,stage:{age:heroAge({campaign:true,age}),x,z,yaw}};
}

// Milestones open the next scene. A boolean never means the player picked
// a particular answer. The values here identify the old shortcut defaults.
const priorYears=[
  [12,{safeRoad:true,boundary:true,shelter:'raise',linen:'bridge',cuffs:'green'}],
  [13,{handle:'pair'}],
  [14,{shadowMark:'chalk'}],
  [15,{place:true,bench:'ask',brace:true,shaving:true,thaw:true}],
  [16,{homework:'seven',span:'28',marks:true}],
  [17,{fever:'watch',remedy:'third',vigil:true,shift:true}]
];
export function wardHistory(age) {
  const seen={};
  for(const [year,defaults] of priorYears)if(year<age)
    for(const key in defaults)seen[key]=true;
  return {
    age, beganAt:age, step:age>=18?17:age>=17?16:age>=16?14:13,
    dawn:{intro:1,road:1}, seen, awakened:true, awakeLevel:1,
    defeated:true, keepsake:'bell', study:'bridge', rescue:'bridge', cuts:0,
    ...(age>=16?{seasons:true}:{})
  };
}

// Only known presets in skipped years are ambiguous. Keep conflicting
// evidence, actual choices at the starting age, and unmarked saves intact.
export function restoreOpening(f){
  if(!firstPlayedStep(f)||!f.seen)return;
  for(const [year,defaults] of priorYears)if(year<f.beganAt)
    for(const key in defaults)if(f.seen[key]===defaults[key])f.seen[key]=true;
  if(f.beganAt>=16&&f.family==='elias')delete f.family;
}

// A false reply in older journeys does not tell us how many knocks
// the child made. Keep that uncertainty in the notebook and at the sill.
export function bridgeMemory(dawn){
  if(dawn?.bridgeReply===true)return 'I knocked twice on the bridge. Elias heard me over the rain. So did the Hunter.';
  if(dawn?.bridgeReply!==false)return '';
  if(dawn.bridgeKnocks===1)return 'I knocked once on the bridge. The bell rang before I could knock again.';
  if(dawn.bridgeKnocks===0)return 'Elias called for two knocks on the bridge. The bell rang without an answer from me.';
  return 'Elias called for two knocks on the bridge. The bell rang before I could give him both.';
}

export function sillPrompt(dawn){
  if(dawn?.bridgeReply===true)return 'Just like the bridge. Two knocks.';
  if(dawn?.bridgeReply===false){
    if(dawn.bridgeKnocks===1)return 'I heard one on the bridge. Give me two now.';
    if(dawn.bridgeKnocks===0)return 'I couldn’t hear you out there. Knock twice for me.';
  }
  return 'Twice on the sill. So I know you’re there.';
}

// At the cottage, the wrist and wick choices leave different thread to pack.
// A partial slot proves the spool was kept, but may not say which one it was.
export function spoolMemory(f){
  if(!f.campaign||f.edition!==1||!f.dawn||f.step==null||f.step<5||f.mode==='hardcore'||f.keepsake!=='thread')return '';
  if(f.seen?.farewell==='wick')return 'I kept the spare spool. The thread that joined us is in the lamp wick.';
  if(f.seen?.farewell==='wrist')return 'I kept the rest of the thread from my wrist, wound on Elias’s spool.';
  return 'I kept Elias’s measuring spool.';
}

// Background events still determine the map and starting equipment. They
// aren't entries in the player's notebook. Only build a copy on journal open.
export function livedHistory(f){
  if(!firstPlayedStep(f))return f;
  const seen={...f.seen};
  for(const [year,defaults] of priorYears)if(year<f.beganAt)
    for(const key in defaults)if(seen[key]===true||seen[key]===defaults[key])delete seen[key];
  return {...f,seen,study:undefined,keepsake:undefined,rescue:undefined,awakened:false};
}

// A later opening supplies a past, not a checklist of quests the player did.
// Older slots have no marker. Their choices alone cannot prove where they began.
export function firstPlayedStep(f){
  switch(f.beganAt){
    case 13:case 14:case 15:return 13;
    case 16:return 14;
    case 17:return 16;
    case 18:return 17;
    default:return 0;
  }
}

// Written in the player's voice. Only recall things already known at this
// checkpoint, including when the journal previews a paused story in free roam.
export function yearMemory(f){
  if(!f.campaign||f.done)return '';
  const c=f.child, m=f.seen||{};
  if(c&&!c.done){
    if(c.el)return 'Seven years earlier. I’m seeing the night I came to the cottage through Elias’s eyes.';
    return ({
      7:'Elias raised me here. He locks the door at night and leaves the lamp burning outside.',
      8:'Last year Elias told me how he carried me home. Today I get to lead the way.',
      9:'Elias says you can learn a lot from a track. Today we’re looking under the skin.',
      10:'I can find the meadow by its trees. Elias wants me to learn it in paces.',
      11:'That little brass bell used to hang from my blanket. Elias has a new job for it.',
      12:'I could walk this road in the dark. I know which plank will knock under my heel.'
    })[c.ageNow]||'';
  }
  if(!f.dawn)return '';
  if(f.age===12){
    if(f.step<2)return f.step===1?'I found the lamp. Elias taught me the way out of that house. The north window, then the birches.':
      m.waking&&f.dawn.road?'His voice came from both ends of the trail. I need to find the lamp.':'Elias raised me in the cottage. I need to get home.';
    if(f.step===2)return '';
    if(f.step<6)return (f.household?.escape==='safe'?'I sent two pulls down the thread. I waited for two back.':'The breach took Elias. I keep listening for his boots on the step.') +
      (f.awakened?' The cut that freed me from the shade has a name. Eclipse.':'');
    if(f.step<9)return 'Elias kept a light burning for strangers. Now it’s my turn to bring someone home.';
    return 'I helped Daniel back from the bridge. He and Elena have made room for me above the washhouse.';
  }
  if(!m.safeRoad)return '';
  if(f.beganAt===13&&f.age===13)return 'It’s been a year since the breach. Daniel keeps a place for me at his bench. Leo has to stand on a box to see over it.';
  if(f.age===13)return 'I was twelve when the breach took Elias. I helped Daniel off the logging road. A year later I still sleep by the Arlens’ window.';
  if(f.age===14)return 'The ward around the well keeps us safe. ' +
    (m.handle==='pair'?'Leo still takes the little grip I carved for him.':m.handle==='wrap'?'Daniel and I bound that bucket handle together last winter.':'Leo and I draw water here.');
  if(f.age===15&&!f.family&&f.step===13)return 'Three winters ago Elena promised me a bed until I was old enough to sign for myself. Today I get to answer.';
  if(f.seasons&&(f.age===15||f.age===16))return (f.family==='time'?'The form is still in the drawer. I still have my chair. ':f.family==='elias'?'We wrote Elias’s name beside Daniel’s and Elena’s. ':f.family==='accept'?'Daniel and I left two thumbprints on the register. ':'')+
    (f.age===15?'Daniel wants to see how far I can trust my blade.':'Amelia and I share a desk. Now I’m learning to draw the wards that protect our street.');
  if(f.age===17&&f.seasons)return 'My marks earned me an invitation to the Aetheris exam. I still need the fee. '+
    (m.vigil?'Leo’s eating again. I can take a shift at the infirmary.':'The exam can wait. Leo is ill.');
  if(f.age===18&&f.seasons&&!f.hall)return m.award?'The scholarship is mine. I’ll have a desk at Aetheris and half of one at home.':
    m.fee?'My wages cover the exam. Only a scholarship will cover the tuition.':
    'I worked nights at the infirmary to pay for this exam. Daniel kept my wages safe.';
  return '';
}
