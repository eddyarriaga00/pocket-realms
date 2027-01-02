// node tools/cast-lines.mjs [out.json] — production list of dialogue from a new game
// through quest chapter 6, with the speaker, branch, source line and voice route.
import {readFileSync,writeFileSync} from 'node:fs';

globalThis.document??={hidden:false,addEventListener(){},getElementById:()=>null,querySelector:()=>null};
globalThis.window??=globalThis;
globalThis.matchMedia??=()=>({matches:false,addEventListener(){}});

const {lineSeconds}=await import('../js/line-time.js');
const {bridgeMemory}=await import('../js/eclipse/reedbank.js');
const {CHILD,bannerChoices,bannerReply,bannerMemory,homecoming,lastEvening,cricketGreeting,supperPages,heelLine}=await import('../js/eclipse/childhood.js');
const {trail}=await import('../js/eclipse/forest.js');
const {lampLines}=await import('../js/eclipse/prologue.js');
const {voices}=await import('../js/eclipse/voices.js');
const {COURSES}=await import('../js/eclipse/college.js');
const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
const {CALL}=await import('../js/eclipse/hunt.js');
const {NARRATOR_CUES}=await import('../js/eclipse/narrator-cues.js');
const {voiceName,pageReader}=await import('../js/eclipse/voice.js');
const {HEROES}=await import('../js/party.js');

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const sources=new Map();
function sourceOf(text,preferred){
  for(const path of preferred){
    if(!sources.has(path))sources.set(path,read(path));
    const code=sources.get(path);
    // A distinctive run without quoting characters survives either string style.
    const probe=text.split(/['"\\\n]/).sort((a,b)=>b.length-a.length)[0];
    const at=code.includes(text)?code.indexOf(text):code.indexOf(probe);
    if(probe&&at>=0)return path+':'+code.slice(0,at).split('\n').length;
  }
  // A saved answer can splice several source literals into a single page.
  // Use a complete sentence as a locator if the exact page is assembled.
  const fragments=text.split(/(?<=[.!?])\s+/).filter(t=>t.length>=26).sort((a,b)=>b.length-a.length);
  for(const phrase of fragments)for(const path of preferred){
    const code=sources.get(path),at=code.indexOf(phrase);
    if(at>=0)return path+':'+code.slice(0,at).split('\n').length;
  }
  return preferred.join(' / ');
}

const PEOPLE=new Set(['You','Elias','Elias Veyr','Elena','Elena Arlen','Daniel','Amelia','Leo','Lily','Examiner Sen',
  'Your mother','Your father','Mother','Father','Ilsa','Old Bram','Pell','Nettle','✦ Margin']);
const shown=name=>name==='Aetheris · Examiner Sen'?'Examiner Sen':name==='This morning · Elias'?'Elias':name;
function kindOf(speaker,text,speech){
  if(speech)return 'spoken';
  const quotes=text.match(/“[^”]*”/g)||[];
  if(!quotes.length)return 'narration';
  return PEOPLE.has(speaker)&&quotes.length===1&&quotes[0]===text?'spoken':'mixed';
}

const rows=[],seen=new Set();
// routed: a supplied recording with this exact speaker and text will play.
function add({segment,chapter,scene,branch='main',speaker,text,route,files,source,speech=false,dynamic=false,routed,note,heroes}){
  if(typeof text!=='string'||!text)return;
  speaker=shown(speaker);
  if(route==='story-page')speaker=pageReader(speaker,text);
  source??=sourceOf(text,files);
  const key=[segment,scene,branch,speaker,text,route,source].join('\n');
  if(seen.has(key))return;
  seen.add(key);
  routed??=(route==='subtitle'&&speech&&!!speaker)||['story-page','quest-cinematic','talk-panel','lecture','talk'].includes(route)||route==='prop-shot'&&!!speaker&&text.includes('“');
  const elias=voiceName(speaker,text);
  rows.push({segment,chapter,scene,branch,speaker,kind:kindOf(speaker,text,speech),dynamic,text,route,routed,readingSeconds:+lineSeconds(text).toFixed(2),
    ...(speaker==='You'||heroes?{avatars:heroes||[1,2,3,4,5,6]}:{}),
    ...(elias&&(segment==='childhood'||route==='talk')?{recorded:'sounds/voice/elias/'+elias+'.mp3'}:{}),
    source,...(note?{note}:{})});
}

/* ---------- childhood: the Chapter One to Three title cards ---------- */
const CH_FILES=['js/eclipse/childhood.js'];
let card=1;
CHILD.forEach((b,i)=>{
  if(b.kind==='card')card=b.n;
  const base={segment:'childhood',chapter:card,scene:i+' '+(b.title||b.cap||b.key||b.cue),files:CH_FILES};
  const page=(row,branch,extra)=>row&&add({...base,branch,speaker:row[1],text:row[2],route:'story-page',...extra});
  if (b.leadHome || b.hunter&&!b.repel) {
    const welcome=b.leadHome, speaker=welcome?'Elias':'At the door';
    for (const line of read('js/game.js').split('\n')) {
      const m=line.match(welcome?/['"](“Much obliged\..+?”)['"]/:/['"](“Open up, Elias\..+?back\.)['"]/);
      if(m)page(['',speaker,m[1]],welcome?'home after the hare':'copy of the father',{files:['js/game.js']});
    }
    if(welcome){
      const words=read('js/eclipse/forest.js').match(/if\(id==='invite'\)\{el\('p'\).textContent='([^']+)'/)[1];
      page(['','You',words],'after stepping aside',{files:['js/eclipse/forest.js']});
    }
  }
  b.pre?.forEach(r=>page(r,'on arrival'));
  b.lines?.forEach(r=>page(r,'main'));
  b.shore?.lines.forEach(r=>page(r,'shore'));
  for(const [k,r] of Object.entries(b.shore?.reply||{}))page(r,'shore choice: '+k);
  for(const [k,r] of Object.entries(b.reply||{}))page(r,'choice: '+k);
  for(const [at,text,who] of b.say||[])add({...base,branch:'walking at '+at+'s',speaker:who||'Elias',text,route:'subtitle',speech:true});
  for(const l of b.look||[])add({...base,branch:'optional look: '+l[2],speaker:l[4]?l[2]:b.asElias?'Elias':'You',speech:!l[4],text:l[3],route:l[4]||l[5]==='banner'?'story-page':'subtitle'});
  if(b.look?.some(l=>l[5]==='listen'))for(const cricket of ['Pip','Thimble'])
    add({...base,branch:'optional look: stamp, cricket named '+cricket,speaker:'Narrator',dynamic:true,text:heelLine(cricket),route:'subtitle'});
  // Tracking opens a question at either end and speaks only the middle two markers.
  if(!b.tracking)for(const [,,text] of b.pts||[])add({...base,branch:'landmark',speech:b.who==='Elias'||b.who==='You',speaker:b.graves?'First light':typeof b.who==='string'?b.who:'',text,route:b.graves?'story-page':'subtitle'});
  if(b.homeTrail){
    const landmark=(branch,text,files)=>add({...base,branch,speaker:'You',text,files,route:'subtitle',speech:true});
    for(const flags of [{cutterCrossed:true},{boundAge:7},{}])
      landmark('repaired bridge',bridgeMemory({boardBound:true,...flags},b.pts[1][2]),['js/eclipse/reedbank.js']);
    for(const banner of ['loose','tuck'])
      landmark('banner '+banner,bannerMemory({said:{banner}},b.pts[2][2]),CH_FILES);
  }
  for(const [,text] of b.legs||[])add({...base,branch:'ride leg',speaker:'Elias',text,route:'subtitle',speech:true});
  if(b.after)add({...base,branch:'after the task',speaker:'Elias',text:b.after,route:'subtitle',speech:true});
  if(b.call)add({...base,branch:'call',speaker:'Elias',text:b.call,route:'subtitle',speech:true});
  if(b.returnHome){
    for(const said of [{tin:'tin',door:'still',firstBridge:'mine',shore:'boat',evening:'hand',toldNight:true},
      {tin:'mother',door:'river',firstBridge:'home',shore:'ears',evening:'light'}]){
      const child={said,heardStream:true,seen:{[CHILD.findIndex(c=>c.mid==='mark')+'.0']:1}};
      for(const r of homecoming(b,child))
        page(r,'homecoming, depends on earlier choices',r[3]==='dots'?{heroes:[1,3,4,5,6]}:{});
      for(const r of homecoming(b,child,2))
        if(r[3]==='dotsPoint')page(r,'homecoming, Shino points',{heroes:[2]});
    }
  }
  if(b.mid==='tea'&&b.lines){
    for(const said of [{turnedCup:true},{sharedDaikon:true},{turnedCup:true,sharedDaikon:true}])
      page(supperPages(b.lines,b.age,said)[0],'supper: '+Object.keys(said).join(' + '),{dynamic:true,files:CH_FILES});
  }
});
// Supper has its own controls, and optional discoveries add pages to the script.
const {supperMemory}=await import('../js/eclipse/trail-life.js');
const {cricketCall}=await import('../js/eclipse/childhood.js');
const files=['js/eclipse/childhood.js','js/eclipse/trail-life.js','js/game.js'];
const table={segment:'childhood',chapter:1,scene:'Two cups',route:'subtitle',speech:true,speaker:'Elias',files};
for(const [branch,child,bonds] of [
  ['wave',{waved:true}],['height',{said:{mark:'tall'}}],['birthday',{said:{mark:'why'}}],
  ...['dog','cat'].map(id=>[id+' followed',{}, {[id]:{adopted:true,order:'follow'}}]),
  ...['tap','hand','blink','fish'].map(signal=>[signal,{}, {[['tap','hand'].includes(signal)?'dog':'cat']:{metAt:7,signal}}])
])add({...table,branch,route:'story-page',text:supperMemory(child,bonds)});
for(const [branch,needle] of [['rail detour','“You took the long way.”'],['bridge','“Which knot?”'],['birds','“You found my birds?”']]){
  const text=read('js/game.js').split("'"+needle)[1]?.split("'")[0];
  if(!text)throw Error(needle);
  add({...table,scene:branch==='rail detour'?'The seventh mark':table.scene,branch,route:'story-page',text:needle+text});
}
for(const text of ["Mine first. Stop at the blue line. Any less and I’ll think you want me gone.","You saw the chip? I’ve been catching my lip on that since before you had teeth.","The last slice? Well, pass me the knife. Fair’s fair.","Now yours. Just as much. Nobody at this table gets less.","Both cups level. On your first try!","There you go. A little tea won’t hurt the table."].concat(['Hold it steady.','Slow down.','Take your time.','Again.','Good.'])){
  if(!read(files[0]).includes(text))throw Error('Missing supper line '+text);
  add({...table,branch:'pour and answer',text});
}
add({...table,chapter:3,speaker:'Narrator',branch:'return',text:'He goes on kneading. Between turns of the dough he reaches for his cup, exactly where you set it.'});
const hints=[0,1,2].flatMap(i=>[1,5].map(x=>cricketCall(i,x,0).text));
for(const text of hints.concat(["It heard your feet. Stand still and watch the dots fade.","The cricket’s gone quiet. Crouch and move a little slower.","It jumped! Crouch and follow the lights.","It’s settled. Follow the glow and tap Catch."]))
  add({...table,scene:'Cricket meadow',branch:'listen',speaker:'Narrator',text});
// Walking calls outside the timed script depend on the gap to Elias.
const gameSource=read('js/game.js');
const walking={segment:'childhood',chapter:1,speaker:'Elias',route:'subtitle',files:['js/game.js'],speech:true};
for(const group of ['LANTERN_WAIT','LANTERN_FAR','LANTERN_AHEAD','HUSH_LINES']){
  const literal=gameSource.split('const '+group+'=[')[1]?.split('];')[0];
  if(!literal)throw Error('Missing call group '+group);
  for(const match of literal.matchAll(/'([^']+)'/g))
    add({...walking,scene:group==='HUSH_LINES'?'Hush':'Walk with Elias',branch:group,text:match[1]});
}
const wave=gameSource.match(/keptJar\?'([^']+)':'([^']+)'/);
if(!wave)throw Error('Missing call to the post');
for (const text of wave.slice(1))add({...walking,scene:'The red post',branch:'jar',text});
for(const tin of ['tin','mother',undefined]){
  const e=lastEvening({said:{tin}});
  for(const [branch,r] of [...e.lines.map(r=>['last evening',r]),...Object.entries(e.reply).map(([k,r])=>['choice: '+k,r]),['last page',e.last]])
    add({segment:'childhood',chapter:1,scene:'The map on the step',branch,speaker:r[1],text:r[2],route:'story-page',files:CH_FILES});
}
for(const cricket of ['Pip','Thimble']){
  const r=cricketGreeting({said:{cricket}});
  add({segment:'childhood',chapter:1,scene:'The seventh mark',branch:'cricket named '+cricket,speaker:r[1],text:r[2],route:'story-page',files:CH_FILES});
}

// Physical lessons use live HUD speech, outside the page/quest arrays.
// Keep their short reactions in the same missing-recording audit as the walks.
for(const [scene,branch,lines] of [
  ['The seventh mark','outdoor notch',['Heels down. Now look straight ahead.','He blows the dust out of the cut. “Seven.”',
    'How many fingers fit between those two marks?','Take your time.']],
  ['The wayside lamp','outdoor lamp',['Hold it steady.','Slow down.','Take your time.','Good.','Again.','You did it.',
    'Stay where the light reaches.',CHILD.find(b=>b.game==='flint').after]]
]){
  for(const text of lines){
    const files=['js/game.js','js/eclipse/seventh-mark.js','js/eclipse/childhood.js'];
    if(!files.some(f=>read(f).includes(text)))throw Error('Missing lesson line: '+text);
    add({...walking,scene,branch,text,files});
  }
}

const {jarLine}=await import('../js/eclipse/cricket-jar.js');
for(const [branch,jar] of [['tap',{}],['injured',{rel:true,injured:true}],['release',{rel:true}]])
  add({segment:'childhood',chapter:1,scene:'The jar',branch,speaker:'Narrator',text:jarLine(jar),route:'subtitle',files:['js/eclipse/cricket-jar.js']});

for(const [branch] of bannerChoices)
  add({segment:'childhood',chapter:1,scene:'The red banners',branch,speaker:'Narrator',text:bannerReply(branch),route:'subtitle',files:CH_FILES});

// Handwork includes distinct replies to missed inputs and the Hunter
// borrowing the parents' voices. Keep the on-screen attribution unchanged.
const {WORK}=await import('../js/eclipse/handwork.js');
for(const [task,steps] of Object.entries(WORK)){
  const chapter=task==='kasumi'?1:task==='banner'?3:2;
  for(const step of steps)for(const key of ['say','early'])if(step[key]){
    const [speaker,text]=step[key];
    add({segment:'childhood',chapter,scene:step.label,branch:key==='early'?'early release or miss':'action',
      speaker,text,route:'subtitle',speech:true,routed:true,files:['js/eclipse/handwork.js'],
      ...(speaker.startsWith('Your ')?{note:'The Hunter imitates this parent.'}:{})});
  }
}

// Complete dynamic pages and trail calls that the literal scan cannot assemble.
// Keep speaker, branch, and the whole subtitle for each actual performance.
const {walkBack}=await import('../js/eclipse/echoes.js');
const gameFile='js/game.js';
const gameCode=readFileSync(gameFile,'utf8');
const naming=gameCode.match(/childScene\(\[\['meadow','One voice left','([^']+)'/);
if(!naming)throw Error('Check the cricket naming page');
add({segment:'childhood',chapter:1,scene:'One voice left',branch:'before naming',
  speaker:'One voice left',text:naming[1],route:'story-page',files:[gameFile]});
function trailLine(chapter,scene,speaker,text,route='subtitle',file=gameFile){
  add({segment:'childhood',chapter,scene,speaker,text,route,files:[file],speech:route==='subtitle'});
}
// Retry calls are chosen from checkpoint state outside the authored beat arrays.
const retryAt=gameCode.indexOf('if(b.repel&&CH.counters)chat(');
const retry=gameCode.slice(retryAt,gameCode.indexOf('\n    else {',retryAt));
const calls=[...retry.matchAll(/'([^']*)'/g)].filter(([,text])=>/[.!?]$/.test(text));
if(calls.length!==7)throw Error('Check the Hunter retry lines');
for(const [,text] of calls)trailLine(2,'Hunter checkpoint','Elias',text);
const door=gameCode.slice(gameCode.indexOf('function lastKnock'),gameCode.indexOf('function lostAtNight'));
for(const [,heading,text] of door.matchAll(/\['(?:river|home|handover|bell)','([^']+)','([^']+)'\]/g))
  trailLine(2,'The last knock',heading,text,'story-page');
for(const hare of ['wait','wide','lead'])trailLine(3,'Walk home','Elias',walkBack({hare}),'subtitle','js/eclipse/echoes.js');
const tracks=CHILD.find(b=>b.tracking);
for(const idx of [1,2])trailLine(3,tracks.title,'Elias',tracks.pts[idx][2],'subtitle','js/eclipse/childhood.js');
const hareCode=gameCode.slice(gameCode.indexOf('const reply=first?'),gameCode.indexOf('function readHomeNote('));
for(const [,text] of hareCode.matchAll(/'([^'\n]{30,})'/g))trailLine(3,'The hare',text.startsWith('A grey ear')?'Narrator':'Elias',text,'story-page');
for(const text of ['“Here’s the river. Follow this bend to the last bridge.”','“Every road must carry a stranger home.”',
  '“The river, then the bridge. Every road must carry a stranger home.”'])trailLine(3,'A road on your palm','Elias',text,'story-page','js/eclipse/forest.js');
for(const detail of ['The rope was still tied to the post.','That chain you heard today? I used to pull the ferry in with it.',
  'You asked who burned the ferry. I was there.','That black hull we saw today was the last ferry.'])
  trailLine(1,'The last ferry','Elias','“We burned the mine bridge to stop them. '+detail+'”','prop-shot','js/eclipse/childhood.js');

/* ---------- ages twelve to eighteen ---------- */
const {awakeningThought}=await import('../js/eclipse/private-system.js');
add({segment:'ages 12-18',chapter:null,scene:'step 0 The next evening',speaker:'Elias',text:CALL,
  route:'subtitle',speech:true,files:['js/eclipse/hunt.js']});
add({segment:'ages 12-18',chapter:6,scene:'Private System',speaker:'You',text:awakeningThought,
  route:'story-page',files:['js/eclipse/private-system.js']});
trail.forEach((part,i)=>part.lines.forEach((r,n)=>add({segment:'ages 12-18',chapter:null,scene:'step '+i+' '+part.title,
  branch:i===4&&n===1?'Legacy page 2 (replaced by Private System in Eclipse)':'page '+(n+1)+' (base text; saves and choices can replace it)',speaker:r[1],text:r[2],route:'story-page',files:['js/eclipse/forest.js']})));
lampLines.forEach((r,n)=>add({segment:'ages 12-18',chapter:null,scene:'step 1 dark lamp (current opening)',branch:'page '+(n+1),
  speaker:r[1],text:r[2],route:'story-page',files:['js/eclipse/prologue.js']}));

// Collect authored alternatives through the same scene selectors used during
// play. A script search alone misses combined lines and mislabels narrators.
// These are independent fixtures, never changes to a player's checkpoint.
const {passage}=await import('../js/eclipse/passage.js');
const {familyLine,yearReply,replies}=await import('../js/eclipse/years.js');
const {roadLine,settle,springReply,bedrollLine}=await import('../js/eclipse/settlement.js');
const {seasonLine}=await import('../js/eclipse/seasons.js');
const {examLine}=await import('../js/eclipse/exam.js');
const {hallScene}=await import('../js/eclipse/first-class.js');
const storyFiles=['years','seasons','settlement','passage','exam','first-class','hunt','forest'].map(n=>'js/eclipse/'+n+'.js');
// The first frost echo has different words for two of the portraits.
for(const farewell of [undefined,'wick','wrist']){
  const groups=new Map();
  for(let avatar=1;avatar<=6;avatar++){
    const text=springReply({seen:{farewell}},avatar);
    if(!groups.has(text))groups.set(text,[]);
    groups.get(text).push(avatar);
  }
  for(const [text,heroes] of groups)add({segment:'ages 12-18',chapter:null,scene:'First frost',
    branch:farewell||'older save',speaker:'You',text,heroes,route:'story-page',files:['js/eclipse/settlement.js']});
}
for(const heroes of [[1,4,5],[2,3],[6]]){
  add({segment:'ages 12-18',chapter:null,scene:'The cart',branch:'bedroll',speaker:'You',
    text:bedrollLine(heroes[0]),heroes,route:'story-page',files:['js/eclipse/settlement.js']});
}
const readings=new Set();
for(const [step,line] of [[10,2],[12,0]])
  reading(trail[step].title,roadLine({dawn:{},age:12,step,line,seen:{safeRoad:true}}),'first week');
function reading(scene,row,branch){
  if(!row?.[2])return;
  const [,speaker,text]=row,key=JSON.stringify([scene,speaker,text]);
  if(readings.has(key))return;
  readings.add(key);
  add({segment:'ages 12-18',chapter:null,scene,branch,speaker,text,route:'story-page',files:storyFiles,note:'Branch fixture · check the quoted speaker in context'});
}
for(const [family] of replies)for(const index of [0,1]){
  const f={campaign:true,edition:1,seasons:true,cuts:2,publicExam:true,mode:'standard',
    family,score:index?96:100,dawn:{trust:index?{Daniel:1}:{}},seen:{},age:12,
    child:{done:true,said:{shore:index?'ears':'boat',turnedCup:!index,lastSupper:index?'stool':'rag'}}};
  for(let step=0;step<=20;step++){
    f.step=step;
    if(step===2)f.household={escape:'outside',response:index?'freeze':'help'};
    if(step===5){f.cuts=3;f.seen.farewell=index?'wick':'wrist'}
    if(step===9)f.age=13;
    if(step===13)f.seen.safeRoad??=true;
    if(step===14)f.seen.place=true;
    if(step>=14)f.age=Math.min(18,step+1);
    const visited=new Set();
    let branch=step<14?'arrival':'family · '+family;
    for(let n=0;n<12;n++){
      const stop=passage(f);
      if(!stop||visited.has(stop.id))break;
      visited.add(stop.id);
      const title=stop.title||stop.id;
      for(const row of stop.lines||[])if(stop.id!=='mareWater'||row[1]!=='You')reading(title,row,branch);
      for(const [answer,label] of stop.choices||[])reading(title,yearReply(stop.id,answer),label);
      const answer=stop.choices?.[index]?.[0]||true;
      settle(f,stop.id,answer);
      f.seen[stop.id]=answer;
      branch=stop.id+(answer===true?'':' · '+answer);
    }
    for(const [line] of trail[step].lines.entries()){
      if(step===9&&line===2&&f.seen.safeRoad)continue; // grouped by portrait above
      const page={...f,line};
      reading(trail[step].title,examLine(page)||seasonLine(page)||familyLine(page)||roadLine(page),
        (step<14?'farewell · '+(f.seen.farewell||'pending'):'family · '+family)+' / page '+(line+1));
    }
  }
  f.hall={};f.step=21;
  for(const key of ['shelf','study','orrery','altar']){
    const room=hallScene(f.hall,'starHall:'+key,f.seen);
    for(const row of room.lines)reading(room.title||key,row,'Aetheris · '+key);
    f.hall[room.id]=room.choices?.[index]?.[0]||true;
  }
  for(let n=0;n<5;n++){
    const stop=passage(f);
    if(!stop||f.seen[stop.id])break;
    for(const row of stop.lines)reading(stop.title||stop.id,row,'Aetheris · '+stop.id);
    f.seen[stop.id]=stop.choices?.[index]?.[0]||true;
  }
}

// The cottage, Arlen home and ward use resident replies, not scene pages.
// Ask the actual hosts in fresh, isolated states. Retain the first branch
// producing each reading, including answers that only happen on a return.
const {populate,interact}=await import('../js/eclipse/household.js');
const homeFiles=['household','arlen-bonds','cellar'].map(n=>'js/eclipse/'+n+'.js');
const heardAtHome=new Set();
function visit(chapter, step, branch, flags={}, jobs=[]){
  const age=step<=8?12:step<=9?13:step<=12?14:step<=14?15:step===15?16:step===16?17:18;
  const state={campaign:true,edition:1,mode:'standard',seasons:true,age,step,seen:{},...flags};
  const rooms={keeperHome:'Cottage',washHome:'Arlen home',herbHall:'Infirmary'};
  function enter(){
    const L={chapter},f=structuredClone(state);
    populate(L,f);
    return {L,f};
  }
  function collect({L,f},action,when){
    L.house.text=null;
    interact(L,f,action);
    const {speaker,text}=L.house;
    if(!text)return;
    const id=chapter+'\n'+speaker+'\n'+text;
    if(heardAtHome.has(id))return;
    heardAtHome.add(id);
    add({segment:'ages 12-18',chapter:null,scene:'step '+step+' '+rooms[chapter],branch:branch+' · '+when,
      speaker,text,route:'resident',speech:true,routed:true,files:homeFiles});
  }
  for(const {name} of enter().L.house.people){
    const state=enter();
    for(const when of ['greeting','ask again','return','second reply'])collect(state,{resident:name},when);
  }
  for(const job of jobs)collect(enter(),{job},job);
  if(step===1&&flags.household?.thread===0)
    for(const choice of ['warn','freeze','help','search'])collect(enter(),{job:'respond',choice},choice);
}
visit('keeperHome',1,'promise',{seen:{measure:1},dawn:{},household:{thread:3,held:true}},['light','home']);
visit('keeperHome',0,'supper');
visit('keeperHome',0,'supper with guests',{dawn:{}});
for(const seen of [{waymark:1},{larch:'pitch'}])visit('keeperHome',0,Object.keys(seen)[0],{seen});
for(const peel of [1,2,3])visit('keeperHome',0,'stew '+peel,{household:{peel}},peel<3?['peel']:[]);
visit('keeperHome',0,'good bowl',{household:{peel:3,goodBowl:1}});
for(const thread of [0,1,2,3])visit('keeperHome',1,'seal '+thread,{seen:{measure:1},dawn:{},household:{thread}});
for(const tea of [1,2,3])visit('keeperHome',8,'tea '+tea,{household:{tea}},tea<3?['tea']:[]);
visit('keeperHome',8,'remember the bowl',{household:{tea:2,goodBowl:1}},['tea']);
for(const spoon of [0,1,2,3])visit('washHome',9,'first supper '+spoon,{household:{spoon}},spoon===2?['spoon']:[]);
for(const linen of [1,2,3])visit('washHome',13,'sheets '+linen,{household:{linen}},linen<3?['linen']:[]);
for(const step of [10,11,12,13,14,15,16,17,18]){
  visit('washHome',step,'visit');
  visit('herbHall',step,'visit');
}
for(const family of ['time','accept','elias'])visit('washHome',15,family,{family,seen:{place:1}});
for(const seen of [{shelter:'raise'},{shelter:'drip'},{shelter:'tie'},{wreck:'tide'},{wreck:'steps'},{boundary:1}]){
  visit('washHome',15,Object.values(seen)[0]===1?'boundary':Object.values(seen)[0],{seen,dawn:{trust:{Daniel:2,Amelia:2,Leo:2}}});
}
const vigil={};
for(const mark of ['fever','remedy','vigil','shift']){
  vigil[mark]=1;
  for(const room of ['washHome','herbHall'])visit(room,16,mark,{seen:vigil});
}

// Unprompted talk at home comes from the room clock, not from a tap.
const {tickHouse}=await import('../js/eclipse/household.js');
const overheard=new Set();
for(const chapter of ['keeperHome','washHome','herbHall'])for(let step=0;step<=18;step++)
  for(const flags of [{},{ill:true},{visits:{stair:true,boots:true,broth:true}},{visits:{watch:true}},
    {family:true},{oldWave:true},{recovery:false,departure:false,alarm:false}]){
    const L={chapter},age=step<=8?12:step<=9?13:step<=12?14:step<=14?15:step+1;
    populate(L,{campaign:true,edition:1,mode:'standard',seasons:true,age,step,seen:{},dawn:{}});
    Object.assign(L.house,{alarm:false,drill:false},flags);
    for(let n=0;n<600;n++){
      tickHouse(L,.5,-99,-99);
      const {speaker,text}=L.house,id=chapter+'\n'+speaker+'\n'+text;
      if(!text||overheard.has(id))continue;
      overheard.add(id);
      add({segment:'passing remarks',chapter:null,scene:'At home · '+chapter,branch:'overheard',
        speaker,text,route:'resident',speech:true,routed:true,files:homeFiles});
    }
  }

// Rewrites, branches and prompts written inline. Read from the source so none
// is hidden; a joined or templated string is marked dynamic.
const inline=['forest','exam','seasons','years','settlement','winter-memories','winter','cellar','passage','household',
  'evenings','practicals','hunt','childhood','campus','first-class'].map(n=>'js/eclipse/'+n+'.js').concat('js/game.js');
const STRING=/'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\])*)`/g;
const unescape=s=>s.replace(/\\(['"`\\])/g,'$1');
// Calls during the hunt can choose words with a ternary. Capture the
// individual alternatives, excluding channel flags, on the actual call.
gameCode.split('\n').forEach((code,n)=>{
  const call=code.match(/chat\('(Elias|You)',(.+)\)/);
  if(!call)return;
  const [,speaker,words]=call;
  for(const m of words.matchAll(STRING)){
    const text=unescape(m[1]??m[2]??m[3]??'');
    if(!/[.!?]$/.test(text) || rows.some(r=>r.speaker===speaker&&r.text===text))continue;
    add({segment:'inline (assign chapter from source)',chapter:null,scene:'Trail calls',speaker,
      text,route:'subtitle',source:gameFile+':'+(n+1),speech:true});
  }
});
// A remembered childhood choice determines the line after the morning tea cutaway.
const tea=gameCode.match(/chat\('You',question==='why'\?\s*'([^']+)'\s*:\s*'([^']+)'/);
for(const [i,text] of (tea?.slice(1)||[]).entries())
  add({segment:'ages 12-18',chapter:6,scene:'Return to the lamp',branch:i?'far':'why',
    speaker:'You',text,route:'subtitle',files:[gameFile],speech:true});
for(const text of ['There you are. Warm paws first. Then you can have my lap.','Give me that paw. Another burr? You took the long way home.',
  'Smell that? The root’s starting to catch.','Hold still a moment. Did you hear the floor knock?',
  'I used to watch for that hand above the grass. Now I can see your whole head.']){
  if(read(homeFiles[0]).includes("'"+text+"'"))add({segment:'ages 12-18',chapter:null,scene:'step 0 Cottage',branch:'Cottage greetings',
    speaker:'Elias',text,route:'resident',speech:true,routed:true,files:homeFiles});
}
const known=new Set(rows.map(r=>r.source+'\n'+r.text));
// These return or assign replacement pages, so unquoted sentences count too.
const REWRITES=/\/(forest|exam|seasons|years|settlement|winter-memories|cellar|passage)\.js$/;
for(const path of inline){
  read(path).split('\n').forEach((code,n)=>{
    const rewrites=REWRITES.test(path);
    if(/^\s*(\/\/|\/\*|import )/.test(code))return;
    const found=[...code.matchAll(STRING)];
    for(const [j,m] of found.entries()){
      const raw=m[1]??m[2]??m[3],text=unescape(raw),before=code.slice(0,m.index),after=code.slice(m.index+m[0].length);
      // chat('Who','words') and the farewell shot's say('words','Who').
      const call=before.match(/(?:chat|trailReading|say)\('([^']*)',\s*$/)?.[1]??
        (/say\($/.test(before)?after.match(/^,\s*'([^']*)'\)/)?.[1]:undefined);
      const sentence=text.length>4&&/[.?!”]\s*$/.test(text)&&(text.includes(' ')||/\?$/.test(text));
      if(/[<>{}=]|querySelector/.test(text.replace(/\$\{[^}]*\}/g,''))||
        !(text.includes('“')||call!==undefined&&(text.includes(' ')||call&&/[.!?]$/.test(text))||(rewrites||call!==undefined)&&sentence))continue;
      const source=path+':'+(n+1);
      if(known.has(source+'\n'+text))continue;
      const prev=found[j-1];
      const row=prev&&code.slice(prev.index+prev[0].length,m.index).trim()===','?unescape(prev[1]??prev[2]??''):'';
      const speaker=call??(PEOPLE.has(shown(row))?row:'');
      const around=before.slice(-2)+after.slice(0,2);
      add({segment:'inline (assign chapter from source)',chapter:null,scene:path.split('/').pop(),
        branch:'conditional or interaction line',speaker,text,files:[path],source,
        route:/(?:chat|trailReading|g\.say)\('[^']*',\s*$/.test(before)?'subtitle':path.endsWith('game.js')&&!/childScene|lines:\[/.test(code)?'unverified':'story-page',
        routed:false,dynamic:/\+|\$\{/.test(around)||text.includes('${'),
        note:'Confirm the speaker and page shown before recording.'});
    }
  });
}

/* ---------- prop shots: cast and narrator recordings ---------- */
const HERO_LESSONS=new Set(['“Close your eyes.” You count the knots with your thumb. “Three.”','You know the words. “Every road must carry a stranger home.”']);
for(const [path,speakers] of [['js/eclipse/childhood.js',{notch:'Elias',tinder:'Elias',flour:'Elias',crossing:'Elias',ferry:'Elias',
  toll:'Elias',homeLight:'Elias',splint:'Elias',span:'Elias'}],['js/eclipse/evenings.js',{herbs:'Elena',bells:'Leo'}],
  ['js/eclipse/practicals.js',{board:'Examiner Sen',aligned:''}]]){
  const code=read(path).split('\n');
  let id,speaker;
  code.forEach((line,n)=>{
    const start=line.match(/(?:insert|tell)\('(\w+)'/);
    if(start&&start[1] in speakers){id=start[1];speaker=speakers[id]}
    for(const m of line.matchAll(STRING)){
      const text=unescape(m[1]??m[2]??m[3]);
      if(!id||text.length<20||!/[.?!”]$/.test(text))continue;
      // Replace the looser inline entry with the verified shot.
      const old=rows.findIndex(r=>r.text===text&&r.source===path+':'+(n+1)&&r.segment.startsWith('inline'));
      if(old>=0)rows.splice(old,1);
      // These four fragments are already inventoried in the full ferry lines.
      if(line.includes('const detail=api.memory')||line.includes("shore==='boat'")||id==='ferry'&&line.includes('exit:'))continue;
      add({segment:path.includes('childhood')?'childhood':'ages 12-18',chapter:null,scene:'prop shot '+id,
        speaker:HERO_LESSONS.has(text)?'You':speaker,text,route:'prop-shot',files:[path]});
    }
    if(/\{speaker:|sound:api\.sfx|\{exit:|answers:/.test(line))id=undefined;
  });
}

/* ---------- quest chapters 1 to 6 (Eclipse calls them Aetheris lessons) ---------- */
const game=read('js/game.js');
const cinePages=new Function('return '+game.match(/function cinePages\(t\) \{[\s\S]*?\n\}/)[0])();
// Pre-college campaign saves have their own version of Ilsa’s register.
const register={};
const arrival=new Function('questById','return '+game.match(/function applyForestArrival\(f\)\{[\s\S]*?\n\}/)[0])(new Map([['s1',register]]));
const returningPages=new Set();
for(const rescue of ['bridge','straps',undefined]){
  arrival({campaign:true,done:true,rescue});
  for(const part of ['offer','wait','done']){
    const pages=part==='wait'?[register.wait]:cinePages(register[part]);
    for(const [i,text] of pages.entries()){
      if(returningPages.has(text))continue;
      returningPages.add(text);
      add({segment:'quest chapters',chapter:1,scene:'Returning · '+register.title,
      branch:(part==='done'?'completion':part)+' page '+(i+1),speaker:'Ilsa',text,route:part==='wait'?'talk-panel':'quest-cinematic',
      files:['js/game.js'],speech:true});
    }
  }
}
const NAMES=Object.fromEntries([...game.matchAll(/^    \{ id: '(\w+)', (?:shop: \{[^}]+\}, )?name: '([^']+)', role:/gm)].map(([,id,name])=>[id,name]));
// The quest array supplies the contacts, but applyForestArrival replaces its
// dialogue. Read the same pages a returning student gets, including the
// letters from the three roads. Keep one entry for each distinct spoken page.
const {termChapters}=await import('../js/eclipse/term.js');
const {realm}=await import('../js/eclipse/road-watch.js');
const fieldNotes=[{}, {rescue:'bridge'}, {rescue:'straps'}, {dawn:{lessons:{seal:1}}}, {dawn:{lessons:{seal:2}}}];
const entries=[{}, ...['wick','wrist',undefined].map(farewell=>({entry:'lamp',seen:{farewell}})),
  ...[{escort:true},{straggler:true},{cart:'wait'},{}].map(seen=>({entry:'well',seen}))];
const ledger=[];
for(const archive of [undefined,'paper','cuff']){
  for(const dispatch of ['sound','line',true])fieldNotes.push({seen:{dispatch,archive}});
  for(const record of [undefined,'copy','seal'])for(const entry of [undefined,'lamp','well'])
    ledger.push({hall:{record},seen:{archive},entry});
}
function withLetters(states,contacts){
  const key=realm(contacts[0]);
  const logs=[undefined,...contacts.flatMap(id=>['held','warned'].map(result=>({aid:{id,result}}))),
    ...['work','care'].map(vote=>({aid:{id:contacts[0],result:'held'},vote}))];
  return states.flatMap(s=>logs.map(log=>({...s,roadWatch:{[key]:log}})));
}
const paths=[fieldNotes.concat([{entry:'well'},{entry:'lamp'}]),withLetters(entries,['bram','kaji']),
  withLetters(ledger,['pell','ilsa']),withLetters([{}],['nettle','mei']),[{}],
  [{},{signature:'name'},{signature:'moon'},{seen:{postReply:'answer'}},{seen:{postReply:'silence'}}]];
const tutorial=new Function('insert',read('js/eclipse/tutorials.js').replace(/^import .*$/m,'').replace('export function','function')+';return tutorial');
for(let ch=1;ch<=6;ch++){
  const id='s'+ch;
  const block=game.slice(game.indexOf("{ id: '"+id+"', ch:"),game.indexOf("{ id: 's"+(ch+1)+"', ch:"));
  const from=NAMES[block.match(/from: '(\w+)'/)[1]];
  if(!from)throw Error('Missing quest contact in chapter '+ch);
  const base={segment:'quest chapters',chapter:ch,files:['js/eclipse/term.js'],speech:true};
  const pages=new Set();
  for(const state of paths[ch-1]){
    const quest=termChapters(state)[id],scene=id+' '+quest.title;
    function addOnce(branch,speaker,text,route){
      const key=JSON.stringify([speaker,text]);
      if(pages.has(key))return;
      pages.add(key);
      add({...base,scene,branch,speaker,text,route});
    }
    for(const [key,branch] of [['offer','offer'],['done','completion']])
      cinePages(quest[key]).forEach((text,n)=>addOnce(branch+' page '+(n+1),from,text,'quest-cinematic'));
    addOnce('violet reply','✦ Margin',quest.sys,'quest-cinematic');
    addOnce('while the task is open',from,quest.wait,'talk-panel');
  }
  // When accepting an assignment there is also a prop close-up. The sixth
  // can answer in the player's own voice, then Bram reacts to their choice.
  const show=tutorial((key,title,lines,finish,options)=>{
    for(const text of lines)if(text.includes('“'))add({...base,scene:title,branch:key,speaker:options.speaker,
      files:['js/eclipse/tutorials.js'],text,route:'prop-shot',speech:false});
    if(options.answers)for(const [,answer] of options.answers)finish(answer);
  });
  for(const entry of [undefined,'lamp','well'])for(const door of ['still','river',undefined])
    show(id,{entry,seen:{dispatch:'sound'},child:{said:{door}}},entry,()=>{},'');
}

/* ---------- passing remarks: ask the game for the words it would show ---------- */
const {neighborLine,gearLines}=await import('../js/eclipse/demeanor.js');
const {trailLife,greetings,familiarGreeting}=await import('../js/eclipse/trail-life.js');
const {roadGreeting,roadTraders}=await import('../js/eclipse/road-trade.js');
const standingBook=await import('../js/eclipse/standing.js');
const charter=await import('../js/eclipse/charters.js');
const watch=await import('../js/eclipse/road-watch.js');
const {villains}=await import('../js/eclipse/villains.js');
const {postCall}=await import('../js/eclipse/childhood.js');
function passing(branch,speaker,text,extra){
  add({segment:'passing remarks',chapter:null,scene:'While walking',branch,speaker,text,route:'subtitle',
    speech:true,files:['js/eclipse/demeanor.js','js/eclipse/trail-life.js','js/eclipse/road-trade.js',
      'js/eclipse/villains.js','js/eclipse/road-watch.js','js/eclipse/charters.js','js/eclipse/standing.js','js/game.js'],...extra});
}
function method(name,next){
  const from=game.indexOf('  '+name+'('),to=game.indexOf('  '+next,from+1);
  if(from<0||to<0)throw Error('Missing '+name);
  return game.slice(from,to).trim().replace(/,$/,'');
}
const heard=[];
let walker={},title=null,roadClock={day:1};
const env={paused:false,talkNpc:null,cine:null,SET:{chatter:true},
  $:()=>({classList:{contains:()=>false},childElementCount:0}),document:{getElementById:()=>null},
  P:{x:0,y:0,get stats(){return walker}},get clock(){return roadClock},standing:()=>title,
  inForestChapter:()=>false,childActive:()=>false,familiarGreeting,roadGreeting,charter,watch,
  hearsThreat:standingBook.hearsThreat,rumor:standingBook.rumor,saluteLine:standingBook.saluteLine,
  chat:(speaker,text)=>heard.push([speaker,text]),subtitles:{lastElementChild:null}};
const speakers=new Function('env','with(env){return ({'+method('greetTraveler','homeCall(')+'}).greetTraveler}')(env);
function greet(branch,name,line,turn,extra){
  heard.length=0;
  speakers(name,line,turn);
  for(const [speaker,text] of heard)passing(branch,speaker,text,extra);
}

for(const [id,items] of Object.entries(gearLines))
  for(const line of Object.values(items))greet('recognises equipment',NAMES[id],line,1);

// Camp neighbours: any contact with a greeting is listed without naming them here.
for(const [id,name] of Object.entries(NAMES))for(const familiar of [-2,-1,0,1,2])for(const visit of [0,1]){
  const line=neighborLine(id,familiar,visit);
  if(line)greet('neighbour greeting',name,line,1);
}

const travelers=trailLife.filter(route=>route[1]==='person').map(route=>route[0]);
const orders=Object.values(roadTraders).map(t=>t.order.id);
const done=ids=>({nq:{done:Object.fromEntries(ids.map(id=>[id,1]))}});
const news=[done(orders),...orders.map(id=>done([id]))];
const forest=f=>({lostForest:{campaign:true,done:true,...f}});
const remembered=[forest({cutterCrossed:true}),forest({cutterCrossed:true,trapMended:true}),
  forest({meadow:{comb:'left',paid:true}}),forest({child:{brickTrack:true}}),{trailBonds:{deer:{known:true}}},
  ...[{},{returns:true},{signal:'tap'}].map(dog=>({trailBonds:{dog:{signal:'hand',...dog}}})),
  ...[{},{returns:true},{signal:'blink'}].map(cat=>({trailBonds:{cat:{signal:'palm',...cat}}})),
  ...villains.flatMap(v=>['mended','jailed','spared','bargain','fought','warned'].map(end=>forest({villains:{[v.id]:{end}}}))),
  forest({})];
const houseIds=Object.keys(standingBook.houses);
const debts=houseIds.flatMap(id=>[{took:0},{took:0,paid:0},{gift:0}].map(mark=>({houseWord:{[id]:mark}})));
for(const name of travelers){
  if(!greetings[name])throw Error('No greeting for trail traveler '+name);
  const district=charter.districtFor(name);
  // A public taking reaches a chartered traveller on the same day, before
  // tomorrow's rumour takes precedence. Exercise both houses together too.
  const seats=charter.marches[district].seats;
  const complaints=[[seats[0]],[seats[1]],seats].map(ids=>{
    const stats={charters:{[district]:{guild:'care',day:1}},houseWord:{}};
    for(const id of ids){
      stats.houseWord[id]={took:1};
      charter.testimony(stats,id,'take',1,['mei']);
    }
    return stats;
  });
  const witnessed=houseIds.flatMap(id=>['take','repay','give','order'].map(act=>({testimony:{[id]:{[act]:{seen:[name]}}}})));
  const chartered=[{},{lostForest:{cutterCrossed:true}},{roadVoices:{ilsa:true}},
    ...['green','blue'].map(cuffs=>({lostForest:{seen:{cuffs}}})),
    ...['work','care'].map(guild=>({charters:{[district]:{guild,day:1}}})),
    {charters:{[district]:true}},...debts];
  // A march only logs its own two posts.
  const alarms=['bram','kaji','pell','ilsa','mei','nettle'].filter(id=>watch.realm(id)===district).flatMap(id=>['missed','tried','held','warned']
    .map(result=>forest({roadWatch:{[district]:{last:{id,result}}}})));
  for(const [branch,states] of [['traveler greeting',[{},...news]],['traveler memory',remembered],
    ['traveler warning or report',[...debts,...witnessed,...complaints,...chartered,...alarms]]]){
    for(walker of states)for(const clock of [{day:1},{day:1,rain:true},{day:1,night:true}]){
      roadClock=clock;
      const turns=branch==='traveler memory'?6*villains.length:6;
      for(let turn=0;turn<turns;turn++)greet(branch,name,greetings[name][turn%greetings[name].length],turn);
    }
  }
  walker={};roadClock={day:1};
  for(title of standingBook.honours)greet('traveler salute to a title',name,greetings[name][0],0,{dynamic:true});
  title=null;
}

// Companions answer a tap on the trail. The same words open their conversation.
const company=new Function('return ({'+game.split('const roadCompany={')[1].split('\n};')[0]+'})')();
for(const [handle,[speaker,line]] of Object.entries(company))for(const stats of [{},...news])
  for(const clock of [{},{rain:true},{night:true}])for(let turn=0;turn<3;turn++)
    passing('companion greeting',speaker,roadGreeting(handle,stats,clock,line,turn),{route:'talk'});

const walkHomeCall=new Function('env','with(env){return ({'+method('homeCall','get visitPanel')+'}).homeCall}')(env);
for(const age of [12,13]){heard.length=0;walkHomeCall(age);for(const [speaker,text] of heard)passing('walking home',speaker,text)}
for(const [x,z] of [[442.5,200],[442.5,206.6],[442.5,213]])
  passing('red post',  'Elias',postCall({},x,z,''),{segment:'childhood',chapter:1,files:['js/eclipse/childhood.js']});

/* ---------- optional, but reachable while these chapters are open ---------- */
const {confidences}=await import('../js/eclipse/confidences.js');
for(const [speaker,v] of voices){
  const personal=confidences.get(speaker);
  const advice=(branch,text)=>add({segment:'optional talk',chapter:null,scene:speaker,branch:'advice / '+branch,
    speaker,text,route:'talk',speech:true,files:['js/eclipse/confidences.js']});
  advice('question',personal.question);
  advice('boundary',personal.boundary);
  personal.choices.forEach((option,i)=>{
    for(const key of ['answer','after','secret'])advice(i+' / '+key,option[key]);
  });
  const walk=(x,branch)=>{
    if(typeof x==='string')add({segment:'optional talk',chapter:null,scene:speaker,branch,speaker,text:x,route:'talk',speech:true,files:['js/eclipse/voices.js']});
    else if(x&&typeof x==='object')for(const [k,y] of Object.entries(x))walk(y,branch+' '+k);
  };
  // The subject is a menu label, never a spoken line.
  const {stories,...greetings}=v;
  walk(greetings,'');
  stories.forEach(([title,start,end])=>{walk(start,title+' / start');walk(end,title+' / end')});
}
// Follow the conversation itself. Many of these lines are assembled at runtime
// and a recording for one fragment cannot cover the caption that actually plays.
{
  const {conversation}=await import('../js/eclipse/conversations.js');
  const visit=(memory={},house)=>conversation({campaign:true,child:{beat:1},conversations:{Elias:{tales:[],...memory}}},'Elias',null,house,1);
  const log=(view,branch)=>add({segment:'fireside',chapter:1,scene:'Elias',speaker:'Elias',branch,
    text:view().text,route:'talk',speech:true,files:['js/eclipse/conversations.js','js/eclipse/confidences.js']});
  const next=(view,index)=>view().options[index].select();
  const again=pending=>{
    const view=visit({pending});
    next(view,0); // Go on
    return view;
  };
  voices.get('Elias').stories.forEach(([title],topic)=>{
    log(visit({pending:{topic}}),'resume / '+title);
    log(again({topic,ask:0}),'answer / '+title);
  });
  for(let reply=0;reply<5;reply++){
    log(again({topic:0,ask:0,reply}),'reaction / '+reply);
    log(visit({last:reply,tales:[{ask:0,reply,end:0}]}),'return / '+reply);
  }
  for(const share of [0,1]){
    const pending={topic:3,ask:0,reply:0,share};
    log(again({...pending}),'share / '+share);
    for(let index=0;index<4;index++){
      const view=again({...pending});
      next(view,index);
      log(view,'farewell / '+(4*share+index));
      if(share&&index===0){next(view,0);log(view,'witness')}
    }
  }
  const cottage=visit({},{family:true});
  log(cottage,'cottage');next(cottage,0);log(cottage,'warm');
  const repair=visit({advice:{choice:0,resolved:true,favor:false,distance:0}});
  repair().options.find(o=>o.label==='Can we start over?').select();
  log(repair,'repair');
}
// Walk the actual Chapter One roadside menus. Check composed replies too,
// including the original teller's response after saving on the way back.
{
  const {conversation}=await import('../js/eclipse/conversations.js');
  const visit=(f,name)=>conversation(f,name,null,null,1);
  const pick=(view,key)=>{
    const choices=view().options;
    const option=typeof key==='number'?choices[key]:choices.find(o=>o.label.startsWith(key));
    if(!option)throw Error('Missing conversation choice '+key);
    option.select();
  };
  for(const speaker of ['Net mender','Reed cutter','Pass courier','Kiln porter','Elias','Mira','Tobin','Kestrel','Ash','Duun','Ilsa','Mei','Pell','Old Bram','Kaji','Nettle']){
    const log=(view,branch)=>add({segment:'trail talk',chapter:1,scene:speaker,speaker,branch,
      text:view().text,route:'talk',speech:true,files:['js/eclipse/conversations.js','js/eclipse/confidences.js','js/eclipse/voices.js']});
    const fresh=m=>({campaign:true,child:{beat:2},conversations:{[speaker]:{tales:[],...m}}});
    const trader={'Old Bram':'bram',Kaji:'kaji',Pell:'pell',Nettle:'nettle',Mei:'mei',Ilsa:'ilsa'}[speaker];
    if(trader){
      const cases=['missed','tried','held','warned'].map(result=>({last:{id:trader,result}}));
      for(const vote of ['care','work'])cases.push({vote,aid:{id:trader}});
      for(const result of cases){
        const f=fresh({});
        f.roadWatch={[watch.realm(trader)]:result};
        const view=visit(f,speaker);
        pick(view,'How are you?');log(view,'road watch');
      }
    }
    const other=speaker==='Reed cutter'?'Net mender':speaker==='Kiln porter'?'Nettle':'Reed cutter';
    for(let end=0;end<8;end++){
      // Cover all subjects, including the fourth story's named witness.
      const topic=[0,1,2,3,3,0,1,4][end],reply=end%5,share=end>>2;
      const f=fresh({});
      const view=visit(f,speaker);
      pick(view,topic+1);
      log(visit(structuredClone(f),speaker),'resume '+topic);
      pick(view,reply);
      log(view,'answer '+topic);
      pick(view,reply);
      log(view,'reaction '+reply);
      pick(view,share);
      log(view,'share '+share);
      pick(view,end%4);
      log(view,'parting '+end);
      if(view().options.some(o=>o.label==='Who might know more?')){
        pick(view,'Who might know more?');log(view,'witness');
      }
      pick(view,'Keep talking');log(view,'return '+reply);
      if(!share)continue;
      f.conversations[other]={tales:[{end:0},{end:0}]};
      const hear=visit(f,other);
      pick(hear,'Tell '+other+' about ');
      const back=visit(structuredClone(f),speaker);
      pick(back,'What '+other+' said');log(back,'report '+end);
    }
    const witness={Kestrel:'Ilsa',Duun:'Daniel',Mira:'Pell','Old Bram':'Wren',Ilsa:'Kestrel',Nettle:'Kiln porter',Pell:'Mira'}[speaker];
    const visits=[[0,other],[3,other]];
    if(witness)visits.push([speaker==='Mira'||speaker==='Pell'?4:3,witness]);
    for(const [topic,other] of visits){
      const f=fresh({});
      f.sharedTale={from:other,topic};
      f.conversations[other]={tales:[]};
      f.conversations[other].tales[topic]={end:4};
      const hear=visit(f,speaker);
      pick(hear,'Tell '+speaker+' about ');log(hear,'heard '+topic);
      const again=visit(structuredClone(f),speaker);
      pick(again,'Remember '+other+'?');log(again,'reminder');
    }
    const repair=visit(fresh({advice:{choice:0,resolved:true,favor:false,distance:0}}),speaker);
    pick(repair,'Can we start over?');log(repair,'repair');
  }
}
for(const c of COURSES)c.lessons.forEach((l,i)=>{
  const page=(branch,text)=>add({segment:'optional college lectures',chapter:null,scene:c.name+' lecture '+(i+1),
    branch,speaker:c.who,text,route:'lecture',speech:true,files:['js/eclipse/college.js']});
  l.say.forEach((text,n)=>page('page '+(n+1),text));
  page('question',l.q);
  page('correct',l.why);
  page('correction','Not quite. '+l.a[l.ok]+'. '+l.why);
});

// Chronicle pages are a separate delivery path. Match the actual printed
// words, never the recording manifest, when listing what can be heard.
const {INTRO_LINES}=await import('../js/eclipse/intro.js');
const {chronicle}=await import('../js/eclipse/prologue.js');
for(const [scene,pages,file] of [
  ['Before Chapter One',INTRO_LINES,'js/eclipse/intro.js'],
  ['Before the storm',chronicle.map(page=>page[3]),'js/eclipse/prologue.js']
]) pages.forEach((text,i)=>add({segment:'chronicle',chapter:null,scene,branch:'page '+(i+1),
  speaker:'Narrator',text,route:'chronicle',routed:true,files:[file]}));
const {readings:chapterLines,chapterReading}=await import('../js/eclipse/chapter-readings.js');
for(const [key,text] of Object.entries(chapterLines)){
  const [n,branch='main']=key.split('-'),chapter=Number(n);
  add({segment:'chapter',chapter,scene:chapterReading(chapter).title,branch,
    speaker:'Narrator',text,route:'chapter',routed:true,files:['js/eclipse/chapter-readings.js']});
}
const {roadInventory,tradeInventory,encounterInventory}=await import('./road-lines.mjs');
for(const {story:scene,speaker,branch,text,route} of tradeInventory())
  add({segment:'road orders',chapter:null,scene,speaker,branch,text,route,speech:true,
    files:['js/eclipse/road-trade.js']});
for(const {story:scene,speaker,branch,text,route} of encounterInventory())
  add({segment:'road encounters',chapter:null,scene,speaker,branch,text,route,speech:speaker!=='Narrator',
    files:['js/eclipse/villains.js','js/eclipse/road-reader.js','js/game.js']});
const road=roadInventory();
for(const {story:scene,speaker,text,route} of road.lines.concat(road.pages)){
  add({segment:'road stories',chapter:null,scene,speaker,text,route,speech:speaker!=='Narrator',
    files:['js/eclipse/road-stories.js','js/eclipse/watchers-thread.js','js/eclipse/woodland.js','js/eclipse/road-reader.js']});
}
const {HERO_LINES,spokenReply}=await import('../js/eclipse/hero-reply.js');
for(const [scene,lines] of Object.entries(HERO_LINES))for(const text of lines)
  add({segment:'hero replies',chapter:null,scene,speaker:'You',route:'hero-reply',text,routed:true,speech:true,files:['js/eclipse/hero-reply.js']});

const narrator=new Map(Object.entries(NARRATOR_CUES).map(([stem,cue])=>[cue.text,{stem,route:cue.route}]));
for(const row of rows){
  const take=narrator.get(row.text);
  if(!take||take.route!==row.route)continue;
  if(row.speaker==='You'){row.speaker='Narrator';delete row.avatars}
  row.kind='narration';
  row.reader='Narrator';
  row.routed=true;
  row.recorded='sounds/voice/narrator/'+take.stem+'.mp3';
}

// Playback support and completed audio are different. List the portraits
// that actually have files so a single take cannot count as all six.
for (const [stem, cue] of Object.entries(CAST_CUES)) {
  for (const row of rows) {
    if (row.speaker!==cue.speaker) continue;
    const words=row.segment==='hero replies'?spokenReply(row.text,cue.avatar):row.text;
    if (words!==cue.text && !cue.variants?.includes(row.text) && !cue.scenes?.includes(row.text)) continue;
    // Direct spoken calls in the collapse and at the banners are outside the page tables.
    if (row.segment.startsWith('inline') && !row.dynamic && (row.speaker==='Elias'||row.speaker==='You') && cue.route===row.route &&
        (row.scene==='forest.js' && row.route==='story-page' || row.scene==='hunt.js' && row.route==='subtitle'))
      row.routed=true;
    // The Arlen page selectors are exercised by the voice gap fixtures.
    if ((cue.quotesOnly || cue.scenes?.includes(row.text)) && row.route==='story-page' && !row.dynamic && row.segment.startsWith('inline'))
      row.routed=true;
    if (!row.routed) continue;
    const file='sounds/voice/cast/'+stem+'.mp3';
    if(words!==row.text)(row.heroWords??={})[cue.avatar]=words;
    if(cue.avatar)(row.heroFiles??={})[cue.avatar]=file;
    else row.recorded=file;
  }
}
const count=key=>rows.reduce((o,r)=>(o[r[key]]=(o[r[key]]||0)+1,o),{});
const out={
  heroes:Object.fromEntries(Object.entries(HEROES).map(([id,h])=>[id,h.name])),
  cues:'js/eclipse/cast-cues.js',audio:'sounds/voice/cast/<stem>.mp3',
  boundaries:{'childhood':'Title cards Chapter One, Two and Three',
    'ages 12-18':'Story steps 0-21 include the storm, daybreak and red banners. See chapter rows for cards 4-6.',
    'quest chapters':'Chapters 1-6 (shown as Aetheris lessons in Eclipse). Chapter 7 starts at quest s7 and is excluded.'},
  routed:'Supported path for matching text. Only recorded and heroFiles identify available audio. Inline candidates need manual checks.',
  otherPaths:['Unlisted incidental dialogue beyond the lantern, post and hush calls','Cup and jar prompts (game sheets)','Trade offers',
    'Keeper, road, visit and lodging books','Classic city passer-by remarks',
      'Star Hall and campus resident hints','Chapter 7 onward quests and The Long Dive prologue cutscenes'],
  counts:{segment:count('segment'),kind:count('kind'),route:count('route')},
  lines:rows
};
const target=process.argv[2]||'voice-inventory.json';
writeFileSync(target,JSON.stringify(out,null,1));
console.log(rows.length+' lines → '+target,JSON.stringify(out.counts));
