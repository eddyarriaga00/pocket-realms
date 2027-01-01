// Three people who prey on the Lost Forest road. Only the outcome of each is
// saved, in lostForest.villains. A fight in progress is never written down.
import {heroAge} from './growth.js';

export const reach=1.9;
export const fightAge=15;
// The voices at Ansel’s stall recall actual traveler reports.
const water={
  rumor:'A man in a plum coat sells fever water north of the stream. Ansel Reave. It smells like the stream, too.',
  mended:'Ansel Reave sells willow bark now. Real stuff. Somebody shamed him into it.',
  bargain:'I bought Reave’s water because you nodded. My boy’s fever never shifted.'
};
export const villains=[
  {id:'snare',name:'Hob Tallis',x:444,z:240,yaw:-1.6,ty:'snare',role:'Trapper',title:'Wire under the leaves',
    look:{hair:'ember',style:'short'},
    garb:{shirt:'#4b4a2c',coat:'#4b4a2c',trim:'#b08a4a',legs:'#33281d',boots:'#241a12',scarf:'#8a5a2a',cap:'#2f2b1a',face:2,avatar:6},
    meet:'“Sold a boy his own hound back yesterday. Charged him double. Forty more mon and I’m clear of my debt to the cook at Heron.”',
    child:'“See that wire under the leaves? Keep your dog close. I owe forty mon and I get paid by the pelt.”',
    rumor:'There’s a man laying wire east of the old logging road, between the bridge and the fallen cedar. Hob Tallis. Watch your ankles.',
    reason:{label:'Pay his debt · 40 mon',cost:['coin',40],
      reply:'“All forty? I’ll be damned.” The wire comes down. “Come by tomorrow. I’ll have something for you.”'},
    report:'I tell him I’ll show the whole village where he hides his snares. He cuts them himself and takes the north path out.',
    cut:{label:'Keep quiet · take 30 mon',coin:30,reply:'He drops coins in my palm. “Then you never saw me.” Something small cries further in.'},
    fight:{label:'Cut his wire and face him',reply:'Hob wraps a strip of hide around his knuckles. “Your choice, then.”',
      won:'Hob limps off the road without his wire. I roll it up with the pelts he left.',gift:['hide',4]},
    taunt:'Should’ve walked on!',
    mended:'“No wire. Check if you like.” He holds out a bundle. “These were dead before you paid me out. Better you have them.”',
    thanks:['hide',3],
    after:'“Mending fences for the orchard now. Pays worse. I sleep.”',
    bargain:'“Partner. Trapping’s good since you stopped looking.”',
    news:{mended:'Hob Tallis is mending orchard fences. Said a stranger bought him out of his debt.',
      beaten:'No fresh wire on the south road since someone ran Hob Tallis off.',
      reported:'Hob Tallis packed up the night the watch heard his name.',
      bargain:'My neighbour’s cat came home with wire round a paw. Folk say you knew where Hob sets it.'}},
  {id:'lantern',name:'Maren Sool',x:440.5,z:262,yaw:1.5,ty:'lamp',role:'Lamp bearer',title:'The wrong light',
    look:{hair:'silver',style:'pony'},
    garb:{shirt:'#2b2333',coat:'#2b2333',trim:'#c9a24b',legs:'#1d1824',boots:'#17131c',cape:'#3a2d48',face:4,avatar:3},
    meet:'“The wardens left my husband to die in that ditch. Now I hang my lamp over it. By the time a traveller climbs out, I’m gone with their pack.”',
    child:'“Mind the ditch, child. The light leads straight into it.” She watches the road. “Three lengths of wood would set it right.”',
    rumor:'Somebody is showing a lamp where there’s no path, down the south road. Maren Sool, I think. Don’t follow it.',
    reason:{label:'Set a true lamp · 3 wood',cost:['wood',3],
      reply:'The lamp burns gold over the bend. “For him, then. Come back tomorrow. I’ll tell you how many made it through.”'},
    report:'I tell her the next person I see will hear about the lamp. She stares a long while, smothers the flame and leaves.',
    cut:{label:'Share the packs · 45 mon',coin:45,reply:'She counts out my share without looking up. The lamp stays where it is.'},
    fight:{label:'Take the lamp from her',reply:'Maren reaches for her club. “You’re wardens, all of you!”',
      won:'The lamp goes dark. Maren runs, leaving two red tonics beside her post.',gift:['tonic',2]},
    taunt:'Where were you that night?',
    mended:'“Three people passed last night. All stayed on the road.” She presses a vial into my hand. “He kept this for strangers.”',
    thanks:['tonic',1],
    after:'She trims the wick without looking round. “It burns true. I check.”',
    bargain:'“You took your share. Keep walking.”',
    news:{mended:'The lamp on the south bend burns where it ought to. Maren Sool tends it.',
      beaten:'The false light’s gone from the south road. They say Maren Sool ran.',
      reported:'Maren Sool left before the wardens came. The bend’s dark, but honest.',
      bargain:'A carter broke an axle following that lamp. Funny how you walk past it and never say.'}},
  {id:'quack',name:'Ansel Reave',x:437,z:213.5,yaw:1.6,ty:'quack',role:'Hawker',title:'Fever water',
    look:{hair:'ink',style:'short'},
    garb:{shirt:'#6b2440',coat:'#6b2440',trim:'#f0d27a',legs:'#2b2430',boots:'#1c151a',scarf:'#e6c25a',cap:'#44172a',face:6,avatar:5},
    // A warning remembered at the stall. Ansel shows his wares, the player
    // tests his claim, and the buyer gets the last word on an endorsement.
    meet:water.rumor,
    child:water.rumor,
    rumor:water.rumor,
    reason:{label:'Test his cure · 1 tonic',cost:['tonic',1],reply:'There is more to you than that.'},
    report:'I copy his label so I can show it to someone at the infirmary. He packs his bottles before the ink is dry.',
    cut:{label:'Vouch for him · 35 mon',coin:35,reply:'I nod along while he sells. He slides my cut under a bottle.'},
    fight:{label:'Smash his stock',reply:'I have doubts.',
      won:'He flees without the strongbox. He’d saved the good gel for himself.',gift:['gel',5]},
    taunt:'I should have listened.',
    tomorrow:'Remember our talk?',
    mended:water.mended,
    thanks:['tonic',2],
    after:'I’m glad I listened.',
    bargain:water.bargain,
    signs:{meet:'Fever cure · 12 mon',child:'Fever cure · 12 mon',reason:'Your tonic stains red · His dries clear',
      tomorrow:'Willow bark due tomorrow',mended:'Two tonics set aside for you',after:'Willow bark · 3 mon',
      bargain:'Your endorsement · 35 mon',fight:'Fever cure · 12 mon'},
    voices:{meet:'Reed cutter',child:'Net mender',mended:'Reed cutter',bargain:'Pass courier',
      tomorrow:'You',after:'You',fight:'You',taunt:'You',reason:'You'},
    news:{mended:water.mended,
      beaten:'No more fever water up the road. Someone broke the lot.',
      reported:'The infirmary put Ansel Reave’s label on their door. He hasn’t been back.',
      bargain:water.bargain}}
];
export const byId=id=>villains.find(v=>v.id===id)||null;
const ends=['mended','beaten','reported','bargain'],gone=['beaten','reported'];

// Standard story journeys only, once the road is open to wander.
export function eligible(f){
  if(!f?.campaign||f.mode!==undefined&&f.mode!=='standard')return false;
  if(f.done)return true;
  return !!f.away&&(f.step??0)>=4&&!(f.child&&!f.child.done);
}
export function record(f,id){
  const r=f?.villains?.[id];
  return r&&typeof r==='object'&&ends.includes(r.end)?r:null;
}
export const present=(f,id)=>!gone.includes(record(f,id)?.end);
// One layout for rendering, collision and framing. The hanging fixtures
// reach back towards the speaker, while the hawker has a full counter.
export const propX=.8,propZ=-.18;
function hasProp(f,id){
  const end=record(f,id)?.end;
  return !gone.includes(end)&&!(id==='snare'&&end==='mended');
}
// Route caches must change when the rack comes down or a trader leaves.
export function propMask(f){
  if(!eligible(f))return 0;
  let mask=0;
  for(let i=0;i<villains.length;i++)if(hasProp(f,villains[i].id))mask|=1<<i;
  return mask;
}
export function solid(f,x,z,r=0){
  if(x<437-r||x>446+r||z<212-r||z>263+r||!eligible(f))return false;
  for(const v of villains){
    const dx=x-v.x-propX,dz=z-v.z-propZ;
    if(Math.abs(dx)>.53+r||Math.abs(dz)>.26+r||!hasProp(f,v.id))continue;
    if(v.id==='quack')return Math.abs(dx)<=.375+r;
    if(v.id==='snare')return Math.abs(dx+.14)<=.28+r&&Math.abs(dz-.02)<=.065+r;
    return dx*dx+dz*dz<=(.05+r)**2||(dx+.31)**2+dz*dz<=(.21+r)**2;
  }
  return false;
}

// Two over-the-shoulder angles a quarter turn apart. Keep the post and
// hanging lamp to the side, even when approached from behind the stall.
export function encounterYaw(dx,dz){
  const yaw=Math.atan2(dx,dz);
  const side=yaw+Math.PI/4;
  // Project the center of the roadside props (+.6, -.18) onto both views.
  const x=Math.cos(side),z=Math.sin(side),mid=propX-.2;
  return Math.abs(mid*x-propZ*z)>Math.abs(mid*z+propZ*x)?side:yaw-Math.PI/4;
}

export const standing=f=>eligible(f)?villains.filter(v=>present(f,v.id)):[];
export function nearby(f,x,z){
  if(!eligible(f))return null;
  for(const v of villains)if((v.x-x)**2+(v.z-z)**2<=reach*reach&&present(f,v.id))return v;
  return null;
}
function write(f,id,patch){
  if(!f.villains||typeof f.villains!=='object'||Array.isArray(f.villains))f.villains={};
  return f.villains[id]={...record(f,id),...patch};
}
export function scene(f,id,day){
  const v=byId(id);
  if(!v||!eligible(f))return null;
  const r=record(f,id),grown=heroAge(f)>=fightAge;
  const view=(part,actions=[],back='Walk away')=>({
    at:'villain',part,speaker:v.voices?.[part]||v.name,
    line:part==='tomorrow'&&!v.tomorrow?'“Give me until tomorrow. I owe you something.”':v[part],actions,back,close:'Move on'
  });
  const fight={label:v.fight.label,next:'fight'};
  const warning=id==='lantern'?'Threaten to report her':'Threaten to report him';
  if(!r)return view(grown?'meet':'child',[
    ...grown?[fight]:[],
    {label:v.reason.label,next:'reason'},
    {label:grown?warning:'Say you’ll tell a grown-up',next:'report'},
    ...grown?[{label:v.cut.label,next:'cut'}]:[]
  ]);
  if(r.end==='mended'){
    if(r.thanked)return view('after');
    if(day<=r.day)return view('tomorrow');
    return view('mended',[{label:id==='quack'?'Accept both tonics':'Accept it',next:'thanks'}],'Not now');
  }
  if(r.end==='bargain')return view('bargain',[
    ...grown?[fight]:[],
    {label:'Return the money · '+v.cut.coin+' mon',next:'repay'}
  ]);
  return null;
}
// Returns what the hero pays and receives. Nothing is recorded if they can't pay.
export function choose(f,id,key,day,inv={},standing=0){
  const v=byId(id),s=scene(f,id,day);
  if(!v||!s?.actions.some(a=>a.next===key))return null;
  const short=([item,n])=>(inv[item]||0)<n;
  switch(key){
    case 'fight':return {fight:true,reply:v.fight.reply};
    case 'reason':
      if(short(v.reason.cost))return {short:v.reason.cost,reply:'I haven’t enough with me. I can come back.'};
      write(f,id,{end:'mended',day});
      return {cost:v.reason.cost,rep:10,xp:30,reply:v.reason.reply};
    case 'report':
      write(f,id,{end:'reported',day});
      return {rep:4,xp:20,reply:v.report};
    case 'cut':{
      const lost=Math.min(8,Math.max(0,standing));
      write(f,id,{end:'bargain',day,lost});
      return {gift:['coin',v.cut.coin],rep:-lost,reply:v.cut.reply};
    }
    case 'repay':{
      const cost=['coin',v.cut.coin];
      if(short(cost))return {short:cost,reply:'I’ve already spent some. I’ll need the whole sum.'};
      const lost=record(f,id).lost;
      const rep=Number.isFinite(lost)?Math.max(0,Math.min(6,Math.floor(lost*.75))):0;
      write(f,id,{end:'reported',day});
      return {cost,rep,reply:'I call off the deal and set every coin down in plain sight. By the time I turn round, the spot is being cleared.'};
    }
    case 'thanks':
      write(f,id,{thanked:true});
      return {gift:v.thanks,reply:v.after};
  }
  return null;
}
export function win(f,id,day){
  const v=byId(id),r=record(f,id);
  if(!v||!eligible(f)||heroAge(f)<fightAge||(r&&r.end!=='bargain'))return null;
  write(f,id,{end:'beaten',day});
  return {gift:v.fight.gift,rep:6,xp:60,reply:v.fight.won};
}
// Passing travelers point people out, then remember what was done about them.
export function word(f,turn){
  // Every other first line, so travelers keep their own memories too.
  if(!eligible(f)||!Number.isInteger(turn)||turn<0||turn%6!==0)return '';
  const v=villains[turn/6%villains.length],r=record(f,v.id);
  return r?v.news[r.end]:v.rumor;
}
export const complicit=f=>villains.some(v=>record(f,v.id)?.end==='bargain');
