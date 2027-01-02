import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {conversation} from '../js/eclipse/conversations.js';
import {CHILD} from '../js/eclipse/childhood.js';
import {confidences} from '../js/eclipse/confidences.js';
import {createVoice} from '../js/eclipse/voice.js';
import {roadGreeting,roadTraders} from '../js/eclipse/road-trade.js';
import {replyLine,spokenReply} from '../js/eclipse/hero-reply.js';
import {roadTalk} from '../js/eclipse/road-stories.js';
import {familiarGreeting,greetings} from '../js/eclipse/trail-life.js';
import {honours,standing,saluteLine,hearsThreat,rumor,remember} from '../js/eclipse/standing.js';
import * as charter from '../js/eclipse/charters.js';
import * as watch from '../js/eclipse/road-watch.js';
import {demeanor,attend,spoke,familiarity} from '../js/eclipse/demeanor.js';

// Enter through the same handle-to-name mapping used for a tap on a travelling companion.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const company=Function('return ({'+game.split('const roadCompany={')[1].split('\n};')[0]+'})')();
const orders=Object.values(roadTraders).map(t=>t.order.id);
const rows=new Map();
let hero=1,chapter,url;
globalThis.document={hidden:false,addEventListener(){}};globalThis.requestAnimationFrame=()=>{};
let muted=false,asked=0;
const player=()=>createVoice(()=>muted?null:{ctx:{state:'running',currentTime:0},bus:{}},async path=>{
  asked++;
  url=path; return {ok:false};
},{hero:()=>hero});
const regular=['Elias','Old Bram','Kaji','Pell','Nettle','Mei','Ilsa','Reed cutter','Net mender','Pass courier','Kiln porter'];
const roaming=['Tobin','Mira','Duun','Ash','Kestrel'];
const walkers=['Reed cutter','Net mender','Pass courier','Kiln porter'];
const speakers=[...regular,...roaming];
// Run the game's own walking-remark dispatcher, so its order of precedence holds.
let said,chatter=true;
// The game's own chapter gates, evaluated for the save being walked.
const gates=Function('P','FLOOR',game.match(/^function inForestChapter\(\)\{[^]*?^\}/m)[0]+'\n'+
  game.match(/^const childActive=.*$/m)[0]+'\nreturn{inForestChapter,childActive}');
const greetSource=game.slice(game.indexOf('  greetTraveler(name,line,turn=0){'),game.indexOf('  homeCall(age){'));
assert(greetSource.length>500);
const greet=(stats,day,name,line,n)=>{
  said=null;
  const P={x:0,y:0,lvl:1,stats};
  Function('env','with(env){return({'+greetSource+'}).greetTraveler}')({
    P,paused:false,talkNpc:null,cine:null,SET:{chatter},clock:{day},...gates(P,1),
    $:id=>id==='#toast'?{classList:{contains:()=>false}}:{childElementCount:0},
    document:{getElementById:()=>null},
    standing,familiarGreeting,roadGreeting,charter,hearsThreat,rumor,watch,saluteLine,
    chat:(_,text)=>said=text,subtitles:{lastElementChild:null}
  })(name,line,n);
  return said;
};
const walk=(stats,{name,n})=>{
  assert(greet(stats,5,name,greetings[name][n%greetings[name].length],n),name);
  record(name,said,'remark');
};
// The renderer's trigger: attention, line counter and cooldown. Only position is supplied.
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const from=world.indexOf('const known=distance<=6?familiarity(route[0]');
const to=world.indexOf('const turned=mind.hold',from);
assert(from>0&&to>from);
const trigger=Function('entry','route','distance','still','hauling','heroBusy','G','P','t','dt',
  'familiarity','attend','demeanor','spoke','greetings',world.slice(from,to));
function passer(name){
  const entry={line:0},G={time:0,gentle:false,streetPaused:false};
  const run=(stats,day,distance,seconds)=>{
    let line=null;
    G.clock={day};G.greetTraveler=(who,text,n)=>line=greet(stats,day,who,text,n);
    for(let i=0;i<seconds*10;i++){
      G.time+=.1;
      trigger(entry,[name],distance,true,false,()=>false,G,{stats},G.time,.1,familiarity,attend,demeanor,spoke,greetings);
    }
    return line;
  };
  return{entry,visit:(stats,day)=>run(stats,day,1,3),away:(stats,day,seconds=121)=>run(stats,day,8,seconds)};
}
function record(speaker,text,kind){
  const walking=kind==='remark'||kind==='third visit';
  const id=[chapter,walking,speaker,text,speaker==='You'?hero:''].join('|');
  if(rows.has(id))return;
  url=null;
  const row={isConnected:true,querySelector:()=>null,classList:{add(){},remove(){}}};
  const clip=walking?player().subtitle(speaker,text,row):player().play(speaker,text);
  if(clip){
    clip.stop();assert(statSync(url).size>1000);
    if(speaker==='You')assert(url.pathname.includes('reply-'+hero+'-')||url.pathname.includes('-h'+hero+'-'),url.pathname);
  }
  rows.set(id,{chapter,speaker,kind,text,portrait:speaker==='You'?hero:null,file:url?.pathname.split('/voice/').pop()||null});
}
for(chapter of [1,2]){
 for(const [handle,[name,line]] of Object.entries(company)){
  assert(roaming.includes(name));
  for(const id of [null,...orders])for(const clock of [{},{night:true},{rain:true}])for(const turn of [0,1,2]){
    const stats=id?{nq:{done:{[id]:1}}}:{};
    record(name,roadGreeting(handle,stats,clock,line,turn),'greeting');
  }
 }
 const beat=CHILD.findIndex(b=>b.kind==='card'&&b.n===chapter)+1;
 assert(beat>0);
 for(const name of [...regular,...roaming]){
  const role=regular.includes(name)?'trail':'companion';
  const fresh=()=>({campaign:true,child:{beat}});
  const chat=f=>conversation(f,name);
  const check=view=>{
    const {text,options}=view();
    record(name,text,role);
    for(const {label} of options){
      const reply=replyLine(label);
      if(!reply)continue;
      for(hero=1;hero<=6;hero++)record('You',spokenReply(reply,hero),'hero');
      hero=1;
    }
    return options;
  };
  const pick=(view,key)=>{
    const list=check(view);
    const item=typeof key==='number'?list[key]:list.find(o=>o.label===key);
    assert(item,name+' '+key);item.select();check(view);
  };
  const meet=chat(fresh());pick(meet,'How are you?');
  for(let topic=0;topic<5;topic++)for(let response=0;response<5;response++)for(let end=0;end<8;end++){
    const ask=(topic+response)%5;
    const f=fresh(),view=chat(f);
    pick(view,topic+1);
    for(const step of [ask,response,end>>2,end%4]){
      if(end%4===0){
        const saved=chat(structuredClone(f));
        pick(saved,'Go on');
        assert.equal(saved().text,view().text,name+' resumed on the wrong line');
        assert.deepEqual(saved().options.map(o=>o.label),view().options.map(o=>o.label));
      }
      pick(view,step);
    }
    if(end!==4)continue;
    const saved=chat(structuredClone(f));check(saved);
    pick(saved,'How are you?');
    if(saved().options.some(o=>o.label==='How are you, really?'))pick(saved,'How are you, really?');
  }
  for(const i of [0,1])for(const j of [0,1]){
    const f=fresh(),view=chat(f);
    pick(view,confidences.get(name).title);pick(view,i);
    const next=chat(f);pick(next,'About my advice');pick(next,j);
    const final=chat(f);check(final);
    if(j)pick(final,'Can we start over?');
  }
  // Saves from before branching advice, and interrupted choices that no longer fit.
  for(const old of [{advice:{resolved:true}},{advice:{resolved:true,favor:true}},{advice:{choice:0},tales:undefined},
    {pending:{topic:2,ask:1,reply:9}},{pending:{topic:9}}]){
    const f={...fresh(),conversations:{[name]:structuredClone(old)}},view=chat(f);
    check(view);
    for(const label of ['I owe you an apology.','Can we start over?','Remember our talk?','Go on','About my advice']){
      const next=chat(structuredClone(f));
      if(next().options.some(o=>o.label===label))pick(next,label);
    }
  }
 }
 // Carry every shareable tale to every other speaker, then take the answer home.
 for(const teller of speakers)for(let topic=0;topic<5;topic++)for(let end=0;end<4;end++){
  const told={campaign:true,child:{beat}},first=conversation(told,teller);
  for(const step of [topic+1,0,0,1])first().options[step].select();
  first().options[end].select();
  record(teller,first().text,'shared');
  const hint=first().options.find(o=>o.label==='Who might know more?');
  if(hint){hint.select();record(teller,first().text,'shared')}
  assert(told.sharedTale,teller+' did not offer the tale');
  for(const listener of speakers.filter(s=>s!==teller)){
    const f=structuredClone(told);
    const open=who=>conversation(f,who);
    const choose=(view,test,who)=>{
      const option=view().options.find(o=>test(o.label));
      assert(option,teller+' to '+listener+' '+who);
      option.select();record(who,view().text,'shared');
    };
    // One trusted friend only accepts somebody who already knows two stories.
    if(end===1)f.conversations[listener]={tales:[{ask:0,reply:0,end:0},{ask:0,reply:0,end:0}]};
    const view=open(listener);
    choose(view,label=>label.startsWith('Tell '+listener+' about '),listener);
    const again=open(listener);
    choose(again,label=>label==='Remember '+teller+'?',listener);
    choose(open(teller),label=>label==='What '+listener+' said',teller);
  }
 }
 // Road errands run on an early detour, and their speakers remember them in Chat.
 const errands=[
  ...['kit','lamp','knots','warm','wool'].map(mile=>({mile})),
  ...['list','public','private','shielded','exposed'].map(ledger=>({ledger})),
  ...['house','pass','home','pair'].map(bell=>({bell})),
  ...['float','note','keep','tied','release','cup','shared','kept','rested'].map(thread=>({thread}))
 ];
 const heard=new Set();
 for(const token of errands)for(const step of [0,3])for(const corvinFled of [false,true])for(const name of speakers){
  const f={campaign:true,edition:1,mode:'standard',away:true,step,child:{beat},errands:token,woods:{corvinFled}};
  const memory=roadTalk(f,name,1);
  if(!memory)continue;
  const view=conversation(f,name);
  view().options.find(o=>o.label===memory[0]).select();
  assert.equal(view().text,memory[1]);
  record(name,view().text,'errand');
  heard.add(name);
 }
 assert.deepEqual([...heard].sort(),['Elias','Kiln porter','Net mender','Pass courier','Reed cutter']);
 // Walking remarks that remember the trail, on a detour from either chapter.
 const early=extra=>({campaign:true,edition:1,mode:'standard',away:true,step:0,child:{beat},...extra});
 for(const name of walkers){
  assert(greetings[name]?.length,name);
  for(const trailBonds of [{},{deer:{known:true}},{dog:{signal:'tap'}},{dog:{signal:'hand'}},{dog:{signal:'tap',returns:true}},
    {cat:{signal:'blink'}},{cat:{signal:'hand'}},{cat:{signal:'blink',returns:true}}])
  for(const extra of [{},{cutterCrossed:true},{cutterCrossed:true,trapMended:true},{meadow:{comb:'left',paid:true}},{child:{beat,brickTrack:true}}])
  for(const n of [0,1,2,3])walk({trailBonds,lostForest:early(extra)},{name,n});
  for(const honour of honours)record(name,saluteLine(honour,name),'remark');
  const district=charter.districtFor(name),seats=charter.marches[district].seats;
  // Coin taken, repaid or given on the same day or the day before.
  for(const id of seats)for(const act of ['take','repay','give'])for(const day of [4,5])for(const seen of [[],[name],['mei']]){
    const p={inv:{coin:50},stats:{lostForest:early(district==='iron'?{cutterCrossed:true}:{}),roadVoices:{ilsa:5}}};
    if(act==='repay')assert(remember(p,id,'take',day));
    assert(remember(p,id,act,day));
    charter.testimony(p.stats,id,act,day,seen);
    for(const n of [0,1,2])walk(p.stats,{name,n});
  }
  // Both houses in a march can hold a complaint at once.
  const p={inv:{coin:0},stats:{lostForest:early(district==='iron'?{cutterCrossed:true}:{}),roadVoices:{ilsa:5}}};
  for(const id of seats){assert(remember(p,id,'take',5));charter.testimony(p.stats,id,'take',5,['mei'])}
  for(const n of [0,1,2])walk(p.stats,{name,n});
  // An existing charter can also unlock reports during a detour.
  // Two earlier visits, then coin taken with a witness, then a third visit that day.
  for(const ids of [[seats[0]],[seats[1]],seats]){
    const q={inv:{coin:0},stats:{lostForest:early(district==='iron'?{cutterCrossed:true}:{}),roadVoices:{ilsa:1}}};
    if(district==='tide')q.stats.charters={tide:{guild:'care',day:1}};
    const road=passer(name);
    for(const day of [2,3]){assert(road.visit(q.stats,day));road.away(q.stats,day)}
    for(const id of ids){assert(remember(q,id,'take',5));charter.testimony(q.stats,id,'take',5,['mei'])}
    const line=road.visit(q.stats,5);
    assert.equal(road.entry.line,3);
    assert.equal(line,charter.marches[district].lord+' has a complaint against you. Make amends with '+ids.map(charter.witnessName).join(' and ')+'.');
    record(name,line,'third visit');
    // A day later the house warning takes the complaint's place.
    const later=passer(name);later.entry.line=2;
    assert.match(later.visit(q.stats,6),/warned me about you/);
  }
 }
 // Returning within the cooldown says nothing, and walking remarks can be turned off.
 const calm={lostForest:early({})},road=passer('Pass courier');
 assert(road.visit(calm,5));road.away(calm,5,10);assert.equal(road.visit(calm,5),null);
 chatter=false;assert.equal(greet(calm,5,'Pass courier','x',0),null);chatter=true;
}
// Muted play asks for no recording and leaves page and walking captions as written.
muted=true;
const before=asked;
for(const row of rows.values()){
  hero=row.portrait||1;
  const marks=[],classList={add:c=>marks.push(c),remove(){},toggle:(c,on)=>on&&marks.push(c),contains:()=>false};
  const page={textContent:row.text,classList},words={textContent:row.text,classList};
  const line={isConnected:true,classList,querySelector:tag=>tag==='span'?words:null};
  const voice=player();
  assert.equal(voice.play(row.speaker,row.text,page),null);
  assert.equal(voice.subtitle(row.speaker,row.text,line),undefined);
  assert.deepEqual([page.textContent,words.textContent,marks],[row.text,row.text,[]]);
}
assert.equal(asked,before);
const out=[...rows.values()];
if(process.env.REPORT)writeFileSync(process.env.REPORT,JSON.stringify(out));
const missing=out.filter(row=>!row.file);
assert.deepEqual([...new Set(missing.map(row=>row.speaker+' | '+row.text+(row.portrait?' | portrait '+row.portrait:'')))].sort(),[],
  'reachable lines without a recording');
console.log('chapter-chats: '+out.length+' checks, '+new Set(out.filter(r=>r.file).map(r=>r.file)).size+' files, '+missing.length+' unvoiced cases');
