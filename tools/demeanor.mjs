import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {demeanor,attend,spoke,faceToward,familiarity,neighborLine} from '../js/eclipse/demeanor.js';
import {patrol,greetings} from '../js/eclipse/trail-life.js';

const DT=1/30;
function run(m,clock,seconds,distance,slow,o={}){
  const seen=[];
  for(let i=0;i<seconds*30;i++){
    clock.t+=DT;
    attend(m,clock.t,DT,distance,slow,o.familiar||0,o.busy,o.gentle,o.talking);
    seen.push({work:m.gesture?.work,saying:m.saying,bow:m.bow,gaze:m.gaze,hold:m.hold,speak:m.speak});
    if(m.speak)spoke(m,clock.t,o.accept!==false);
  }
  return seen;
}
const waves=s=>s.filter((q,i)=>q.work&&!s[i-1]?.work).length;
const speaks=s=>s.filter(q=>q.speak).length;

// Running past earns a nod and a short look, never a halt or a line.
{
  const m=demeanor(),clock={t:0},s=run(m,clock,4,3,false);
  assert.ok(s.some(q=>q.bow>0));
  assert.ok(s.every(q=>!q.work&&!q.speak&&!q.hold),'a passing nod never halts');
  assert.equal(s.at(-1).gaze,false,'no staring at a passer');
}
// Lingering: one wave, one line, broken eye contact, then one farewell.
{
  const m=demeanor(),clock={t:0},o={familiar:1};
  const stay=run(m,clock,20,1.5,true,o);
  assert.equal(waves(stay),1);
  assert.equal(speaks(stay),1);
  assert.ok(stay.some(q=>q.hold&&q.gaze)&&stay.some(q=>q.hold&&!q.gaze));
  const leave=run(m,clock,3,3.2,false,o);
  assert.equal(waves(leave),1);
  assert.equal(leave.at(-1).hold,false);
  // Coming straight back does not repeat the wave or the line.
  const again=[...run(m,clock,6,1.5,true,o),...run(m,clock,3,3.2,false,o)];
  assert.equal(waves(again),0);
  assert.equal(speaks(again),0);
}
// A long visit gets one line. A new visit after the cooldown gets another.
{
  const m=demeanor(),clock={t:0};
  assert.equal(speaks(run(m,clock,400,1.5,true)),1);
  run(m,clock,3,3.2,false);
  assert.equal(speaks(run(m,clock,5,1.5,true)),1);
}
// Ending a conversation never prompts a greeting.
{
  const m=demeanor(),clock={t:0};
  run(m,clock,10,1.5,true,{talking:true});
  assert.equal(speaks(run(m,clock,300,1.5,true)),0);
}
// A scene cuts off the spoken line at once, and it does not resume.
{
  const m=demeanor(),clock={t:0};
  assert.ok(run(m,clock,2,1.5,true).at(-1).saying);
  assert.ok(run(m,clock,.1,1.5,true,{busy:true}).every(q=>!q.saying));
  assert.ok(run(m,clock,2,1.5,true).every(q=>!q.saying&&!q.speak));
}
// Hovering on the boundary cannot flicker the engagement.
{
  const m=demeanor(),clock={t:0};
  run(m,clock,3,2,true);
  for(let i=0;i<40;i++)assert.equal(run(m,clock,.1,i%2?2.15:2.3,true).at(-1).hold,true);
}
// Scenes, fights and conversations take priority; Reduce Motion stays still.
{
  const clock={t:0};
  const busy=run(demeanor(),clock,5,1.5,true,{busy:true});
  assert.ok(busy.every(q=>!q.gaze&&!q.work&&!q.speak&&!q.hold&&!q.bow));
  const gentle=run(demeanor(),clock,8,1.5,true,{gentle:true,familiar:2});
  assert.ok(gentle.every(q=>!q.work&&!q.bow));
  const talk=run(demeanor(),clock,4,1.5,true,{talking:true,familiar:2});
  assert.ok(talk.every(q=>!q.work&&!q.speak));
}
// A refused line waits before asking again.
assert.ok(speaks(run(demeanor(),{t:0},9,1.5,true,{accept:false}))<=3);
{
  const m=demeanor();
  assert.equal(faceToward(m,1),1);
  assert.equal(faceToward(m,1.2),1);
  assert.equal(faceToward(m,2),2);
  m.heading=3.1;
  assert.equal(faceToward(m,-3.1),3.1,'no spin across the wrap');
}
// Old saves have none of these records and read as strangers. Nothing is written.
{
  const stats={};
  for(const id of ['ilsa','Reed cutter','Net mender','Kiln porter'])assert.equal(familiarity(id,stats),0);
  assert.deepEqual(stats,{});
  assert.equal(familiarity('bram',{bonds:{bram:{p:12}}}),1);
  assert.equal(familiarity('bram',{nq:{done:{'road-planks':1}}}),2);
  for(const id of ['ilsa','bram','mei','nettle','kaji','pell'])
    assert.equal(new Set([0,1,2].map(level=>neighborLine(id,level))).size,3);
  assert.equal(neighborLine('ada',2),'');
}

// Run the renderer's own traveler and camp loops against stub actors.
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
function slice(from,to){
  const a=world.indexOf(from),b=world.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return world.slice(a,b);
}
const manners={demeanor,attend,spoke,faceToward,familiarity,neighborLine};
function build(env,body){
  return Function(...Object.keys(env),body)(...Object.values(env));
}
function road(name){
  const drawn={},lines=[];
  const route=[name,'person',10,10,30,10,.6,2];
  const voice={speaker:null,level:0},greeted=[];
  const entry={route,actor:{},pose:{},time:1,ox:0,oz:0,line:0};
  const G={started:true,time:0,P:{x:0,y:0,stats:{lostForest:{campaign:true,done:true}}},clock:{t:0},
    greetTraveler:(who,line)=>{greeted.push(who);lines.push(line);return true},npcs:[]};
  const api={};
  const tick=build({...manners,G,TS:16,FL:1,T:null,wildlife:{root:{},tick(){}},petTags:{},nearbyPets:{},
    api,minds:new WeakMap(),voiceFrame:voice,brickCart:null,quietAnimals:false,passers:[entry],frameChild:null,collegeShot:null,
    inWard:()=>false,woodWorld:()=>false,world:null,NIGHT:{},frost:{},patrol,greetings,
    kilnShift:(t,pose)=>{patrol(route,entry.time,pose);return true},drawBrickCart(){},
    cutterStep:()=>false,person:(a,look,x,y,yaw,dt,st)=>Object.assign(drawn,st,{yaw}),
    keeperPet:null,touchingPet:null,lastTrailX:0,lastTrailZ:0,frame:1},
    slice('  api.spokeToTraveler=','  const visits={')+'return trailTraffic');
  // Stand (or run by) a set distance to one side of the traveler.
  // A redraw while a panel holds game time still.
  const redraw=()=>{patrol(route,entry.time,entry.pose);tick(G.P,0,G.time)};
  return {G,entry,drawn,lines,voice,greeted,api,redraw,step(seconds,off,moving=false){
    let halted=0;
    for(let i=0;i<seconds*30;i++){
      patrol(route,entry.time,entry.pose);
      const jitter=moving?(i%2)*.1:0,before=entry.time;
      // Running past follows the traveler. Standing keeps the hero planted.
      if(moving||!i){G.P.x=(entry.pose.x+jitter)*16;G.P.y=(entry.pose.z+off)*16;}
      G.time+=DT;tick(G.P,DT,G.time);
      if(entry.time===before)halted++;
    }
    return halted;
  }};
}
{
  const r=road('Net mender');
  assert.equal(r.step(2,3,true),0,'a passing nod keeps the traveler walking');
  assert.equal(r.step(.5,1.5,true),0,'so does running close by');
  assert.ok(r.step(3,1.5)>60);
  assert.equal(r.lines.length,1);
  assert.equal(r.drawn.talk,true);
  r.G.talkNpc={};r.step(.1,1.5);
  assert.equal(r.drawn.talk,false,'a conversation closes the mouth');
  assert.equal(r.drawn.chore,null);
}
{
  const r=road('Kiln porter');
  r.entry.time=1;patrol(r.entry.route,1,r.entry.pose);
  assert.equal(r.entry.pose.resting,false);
  r.entry.mind=demeanor();r.entry.mind.engaged=true;r.entry.mind.hold=true;
  assert.equal(r.step(1,1.5),0,'a hauling porter keeps the cart moving');
  assert.equal(r.drawn.chore.work,'pullCart');
}
function camp({classic=false,...npc}={}){
  const api={},passers=[],minds=new WeakMap();
  const drawn={},lines=[],voice={speaker:null,level:0};
  const n={id:'bram',name:'Old Bram',x:0,y:0,face:'down',...npc};
  const speakers=[];
  const G={time:0,clock:{day:1},npcs:[n],bots:[],greetTraveler:(who,line)=>{speakers.push(who);lines.push(line);return true}};
  const P={x:24,y:0,moving:false,stats:{}};
  const loop=build({...manners,G,P,t:0,dt:DT,TS:16,DIRS:{down:0},h2:()=>.5,classicWorld:classic,voiceFrame:voice,
    minds,heroBusy:()=>!!(G.cine||G.talkNpc),swing(){},residentLook:()=>({}),
    person:(a,look,x,y,yaw,dt,st)=>{Object.assign(drawn,st);return null}},
    'return ()=>{'+slice('    // in the city the other players','    let shades=0;')+'}');
  build({api,G,minds,passers,attend,demeanor},slice('  api.spokeToTraveler=','  const heroBusy='));
  return {G,P,n,drawn,lines,speakers,voice,api,redraw:loop,step(seconds){for(let i=0;i<seconds*30;i++){G.time+=DT;loop()}}};
}
{
  const c=camp();
  c.step(2);
  assert.equal(c.lines.length,1);
  assert.equal(c.drawn.talk,true);
  c.G.cine={};c.step(.1);
  assert.equal(c.drawn.talk,false);
}
{
  const c=camp();
  c.G.talkNpc=c.n;c.step(5);
  c.G.talkNpc=null;c.step(200);
  assert.equal(c.lines.length,0,'no greeting after dialogue');
}
for(const mode of [{classic:true},{party:true}]){
  const c=camp(mode);
  c.step(5);
  assert.equal(c.lines.length,0);
  assert.equal(c.drawn.chore,undefined);
  assert.equal(c.drawn.gaze,undefined);
  assert.equal(c.n.waving,false);
}

// A recording that outlasts the remark still moves its own speaker's mouth.
for(const r of [road('Net mender'),camp()]){
  r.step(3,1.5);assert.equal(r.lines.length,1);
  const name=r.greeted?r.greeted[0]:r.n.name;
  r.step(3,1.5);
  assert.equal(r.drawn.talk,false,'the remark itself is over');
  r.voice.speaker=name;r.step(.1,1.5);
  assert.equal(r.drawn.talk,true);assert.equal(r.drawn.voiceRole,name);
  r.voice.speaker='Elias';r.step(.1,1.5);
  assert.equal(r.drawn.talk,false);assert.equal(r.drawn.voiceRole,null);
  r.voice.speaker=name;r.G.gentle=true;r.step(.1,1.5);
  assert.equal(r.drawn.talk,false);
}

// Opening Chat freezes game time, and another speaker can take the floor.
// Either ends the remark for good, whatever the saved choice or mode.
const WARY='That’s close enough. Put your hands where I can see them.';
const STRANGER='Step on the nail heads. There’s a beam underneath.';
for(const [stats,line] of [
  [{},STRANGER],
  [{lostForest:{mode:'hardcore'}},STRANGER],
  [{bonds:{bram:{p:12}}},'Hear that creak? I’ve got my eye on that plank.'],
  [{nq:{done:{'road-planks':1}}},'Come listen. You can tell a sound plank by the knock.'],
  [{houseWord:{bram:{took:1}}},WARY]
]){
  for(const chat of [true,false]){
    const c=camp();c.P.stats=structuredClone(stats);c.step(2);
    assert.deepEqual(c.speakers,['Old Bram']);assert.deepEqual(c.lines,[line]);
    assert.equal(c.drawn.talk,true);
    const now=c.G.time;
    if(chat)c.api.spokeToTraveler('Elena');else c.voice.speaker='Elias';
    c.redraw();
    assert.equal(c.G.time,now);assert.equal(c.drawn.talk,false);
    c.voice.speaker=null;c.redraw();
    assert.equal(c.drawn.talk,false,'no silent restart');
    c.step(.1);
    assert.equal(c.drawn.talk,false);assert.equal(c.lines.length,1);
  }
}
for(const name of ['Reed cutter','Net mender','Pass courier'])for(const chat of [true,false]){
  const r=road(name);r.step(1.5,1.5);
  assert.deepEqual(r.greeted,[name]);assert.deepEqual(r.lines,[greetings[name][0]]);
  assert.equal(r.drawn.talk,true,name);
  const now=r.G.time;
  if(chat)r.api.spokeToTraveler('Elena');else r.voice.speaker='Elias';
  r.redraw();
  assert.equal(r.G.time,now);assert.equal(r.drawn.talk,false,name);
  r.voice.speaker=null;r.redraw();
  assert.equal(r.drawn.talk,false,name+' restarted silently');
  r.step(.1,1.5);assert.equal(r.drawn.talk,false,name);
}
{
  const r=road('Net mender');r.G.gentle=true;r.step(1.5,1.5);
  assert.equal(r.lines.length,1,'Reduce Motion keeps the words');
  assert.equal(r.drawn.talk,false);
  r.api.spokeToTraveler('Net mender');r.voice.speaker='Elias';r.step(.1,1.5);
  assert.equal(r.drawn.talk,false);
}
{
  const c=camp({classic:true});c.step(2);c.api.spokeToTraveler('Elena');c.step(.1);
  assert.equal(c.lines.length,0);
}

// Replay a saved favor, a taking, news reaching the carpenter next morning,
// and repayment. The witness sees it immediately. Nobody else is omniscient.
{
  const stats=JSON.parse(JSON.stringify({
    nq:{done:{'road-planks':1,'road-splints':1}},
    houseWord:{kaji:{took:2},mei:{gift:1}},
    testimony:{kaji:{take:{seen:['ilsa']}}},
    trailBonds:{dog:{signal:'tap'}}
  }));
  const old=JSON.stringify(stats);
  assert.equal(familiarity('kaji',stats,2),-2);
  assert.equal(familiarity('bram',stats,2),2);
  assert.equal(familiarity('bram',stats,3),-2);
  assert.equal(familiarity('Reed cutter',stats,2),1);
  assert.equal(familiarity('Reed cutter',stats,3),-2);
  assert.equal(familiarity('ilsa',stats,2),-2);
  assert.equal(familiarity('mei',stats,2),2);
  assert.equal(familiarity('nettle',stats,2),1);
  assert.equal(familiarity('pell',stats,2),0);
  assert.equal(JSON.stringify(stats),old);
  stats.houseWord.kaji.paid=3;
  assert.equal(familiarity('kaji',stats,3),-1);
  assert.equal(familiarity('bram',stats,3),-2);
  assert.equal(familiarity('bram',stats,4),2);
  for(const id of ['ilsa','bram','mei','nettle','kaji','pell']){
    assert.equal(new Set([-2,-1,0,1,2].map(level=>neighborLine(id,level))).size,5);
    for(const level of [0,1,2])assert.notEqual(neighborLine(id,level),neighborLine(id,level,1));
  }
  const m=demeanor(),clock={t:0};
  assert.equal(waves(run(m,clock,1,1.5,true,{familiar:2})),1);
  const alarm=run(m,clock,3,1.5,true,{familiar:-2});
  assert.ok(alarm.every(q=>!q.work&&!q.bow),'a threat cancels the welcome');
  assert.ok(run(m,clock,2,3,false,{familiar:-2}).every(q=>!q.work&&!q.bow));
}
console.log('Passing, lingering, leaving, cooldowns, scenes, Reduce Motion and old saves passed');
