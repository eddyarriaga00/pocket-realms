// node tools/chapter-one-voice.mjs — overlapping Chapter One subtitles take turns.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {createVoice,pageReader,narrated,VOICE_LINES} from '../js/eclipse/voice.js';
import {CHILD,supperPages,lastEvening,bannerReply,heelLine,cricketGreeting,postCall} from '../js/eclipse/childhood.js';
import {jarLine} from '../js/eclipse/cricket-jar.js';
import {supperMemory} from '../js/eclipse/trail-life.js';
import {WORK} from '../js/eclipse/handwork.js';
import {fakeFrames,pass} from './read-time.mjs';

fakeFrames();
globalThis.document={hidden:false};
const tick=async()=>{for(let i=0;i<30;i++)await null};
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{const at=game.indexOf(from);assert(at>=0,from);const end=game.indexOf(to,at);assert(end>at,to);return game.slice(at,end)};

const coach='Let her stop on her own. Pull, and she will only argue with you.';
const arrive='The ferry lies just offshore.';
const third='Slowly. Let her come down to you.';
const cues={coach:{speaker:'Elias',text:coach},arrive:{speaker:'Elias',text:arrive},
  third:{speaker:'Elias',text:'“'+third+'”'},bark:{speaker:'Elias',text:'Back to the path.'},
  page:{speaker:'Elias',text:'A page.'}};
function rig(waits=true){
  const sources=[],urls=[],rows=[],timers=[];
  const ctx={state:'running',resume:()=>Promise.resolve(),get currentTime(){return performance.now()/1000},
    decodeAudioData:async()=>({duration:60,sampleRate:1000,getChannelData:()=>new Float32Array(1000)}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
  const r={sources,urls,rows,timers,on:true};
  r.voice=createVoice(()=>r.on?{ctx,bus:{}}:null,async url=>{
    urls.push(url.pathname.split('/').pop());return {ok:true,arrayBuffer:async()=>null};
  },{cues,waits:()=>waits});
  const element=()=>{
    const parts={},names=new Set(),row={dataset:{},isConnected:false,set innerHTML(html){},
      querySelector:s=>parts[s]??={textContent:''},
      classList:{add:n=>names.add(n),remove:n=>names.delete(n),contains:n=>names.has(n)},
      remove(){const i=rows.indexOf(row);if(i>=0)rows.splice(i,1);row.isConnected=false}};
    return row;
  };
  const subs={style:{},get children(){return rows},get lastChild(){return rows.at(-1)},get firstChild(){return rows[0]},
    appendChild(row){rows.push(row);row.isConnected=true},querySelector:()=>null};
  const document={createElement:element,getElementById:()=>null,body:{classList:{contains:()=>false}}};
  const chat=new Function('P','exploringEclipse','document','$','sceneVoice','SET','requestAnimationFrame',
    'afterTrailDelay','setTimeout','chatLog','renderHist','gameHeight','UIZ',
    cut('function chat(name, msg','// chat history')+'return chat')
    ({stats:{}},()=>false,document,s=>s==='#subs'?subs:s==='#chatbar'?{classList:{contains:()=>false}}:null,
      ()=>r.voice.scope(),{},()=>{},fn=>timers.push(fn),()=>{},[],()=>{},800,1);
  r.say=(text,cls)=>chat('Elias',text,cls);
  r.run=async(seconds=.2)=>{await tick();pass(seconds);await tick();pass(seconds)};
  r.end=async()=>{sources.at(-1).onended();await r.run()};
  return r;
}

// An arrival during a coaching line is heard after it, and both rows survive.
let r=rig();
r.say(coach);await r.run();
const second=r.say(arrive),last=r.say('“'+third+'”');
assert(second.live&&last.live&&r.voice.scope().busy());
assert.equal(r.rows.length,3,'a waiting line keeps its text');
await r.run();assert.equal(r.sources.length,1);assert(!r.sources[0].stopped);
await r.end();assert.deepEqual(r.urls,['coach.mp3','arrive.mp3']);
assert(second.live&&last.live);
await r.end();assert.deepEqual(r.urls,['coach.mp3','arrive.mp3','third.mp3']);
await r.end();assert(!last.live&&!r.voice.scope().speaking());

// A burst shows only the line being spoken until the next recording starts, in either HUD.
const css=readFileSync(new URL('../css/eclipse.css',import.meta.url),'utf8');
assert.match(css,/\nbody #subs \.line\.waiting\.waiting\{display:none\}/);
const shown=rows=>rows.filter((row,i)=>!row.classList.contains('waiting'));
r=rig();r.say(coach);await r.run();
for(const text of [arrive,'“'+third+'”','A page.','Unrecorded one.','Unrecorded two.']){
  r.say(text);assert(shown(r.rows).length<=2,text);
}
await r.end();assert.equal(r.rows.find(row=>row.classList.contains('speaking')).classList.contains('waiting'),false);

// A story page takes the floor, recorded or not. Nothing queued talks over its text.
for(const text of ['A page.','An unrecorded page.']){
  r=rig();r.say(coach);await r.run();const held=r.say(arrive);
  const page=r.voice.scope().play('Elias',text);assert(!held.live);assert(r.sources[0].stopped);
  await r.run();
  if(page){page.held();await r.end();assert(!page.live)}
  assert.deepEqual(r.urls,text==='A page.'?['coach.mp3','page.mp3']:['coach.mp3']);
  assert(!r.voice.scope().speaking());
}

// A removed row or muted sound drops the wait. Barks never queue.
r=rig();r.say(coach);await r.run();
assert.equal(r.say('Back to the path.','bark'),undefined);
let gone=r.say(arrive);r.rows.at(-1).remove();await r.run();assert(!gone.live);
gone=r.say('“'+third+'”');r.on=false;await r.run();assert(!gone.live&&!r.voice.scope().speaking());

// After Chapter Two the earlier behaviour is unchanged.
r=rig(false);r.say(coach);await r.run();assert.equal(r.say(arrive),undefined);
assert.match(game,/waits:\(\)=>childActive\(\)&&P\.stats\.lostForest\.child\.beat<CH3_AT/);

// The Kasumi lesson holds its last words before the next page opens.
let ended=0,talking=true;
const run=new Function('CH','P','T','readKeys','input','workDrop','renderQuest','renderUsePrompt',
  'workTick','sfx','handStep','buzz','workCue','workEnd','workOmen',
  cut('function workRun(dt)','function workDrop(')+'return workRun');
const holds=[];
const w={id:'kasumi',spot:{stand:[0,0]},ui:{hold:()=>holds.push(talking)}};
const workRun=run({work:w,voice:{busy:()=>talking}},{},16,null,null,null,null,null,
  ()=>'done',null,null,null,null,()=>ended++,()=>{});
workRun(.1);assert.equal(ended,0);talking=false;workRun(.1);assert.equal(ended,1);
assert.deepEqual(holds,[true,false],'the Skip wait repaints every frame');

// Every authored Chapter One line, on every branch, finds a take under its own speaker.
const full=createVoice(()=>({ctx:{state:'running',currentTime:0,decodeAudioData:async()=>({duration:1})},bus:{}}),
  ()=>new Promise(()=>{}),{hero:()=>1});
const chapter=CHILD.slice(0,CHILD.findIndex(b=>b.kind==='card'&&b.n===2));
const lines=[];
for(const b of chapter){
  for(const [,heading,text] of [...(b.lines||[]),...(b.pre||[]),...Object.values(b.reply||{}),
    ...(b.shore?.lines||[]),...Object.values(b.shore?.reply||{})])lines.push([pageReader(heading,text),text]);
  for(const say of b.say||[])lines.push([say[2]||'Elias',say[1]]);
  for(const leg of b.legs||[])lines.push(['Elias',leg[1]]);
  b.pts?.forEach((p,i)=>lines.push([b.who!=='You'?'Elias':i?'Narrator':'You',p[2]]));
}
for(const work of [WORK.kasumi,WORK.banner])for(const step of work)for(const say of [step.say,step.early])if(say)lines.push(say);
assert.deepEqual([...new Set(lines.map(line=>line[0]))].sort(),['Elias','Narrator','You']);
for(const [speaker,text] of lines){const clip=full.play(speaker,text);assert(clip,speaker+': '+text);clip.stop()}

// Lines put together during play, and the hero's own pages, for all six portraits.
const built=[];
// The expected reader comes from the authored page, not from pageReader.
const page=row=>{
  // A quoted supper page is one take: narrator first, then Elias, indexed under Elias.
  // In this chapter only Elias and the hero are quoted. A quoted page under a place name is
  // Elias's take (narrator included). Unquoted pages are narration.
  const quoted=row[2].includes('“');
  const speaker=row[1]==='Elias'||quoted&&row[1]!=='You'?'Elias':quoted?'You':'Narrator';
  assert.equal(pageReader(row[1],row[2]),speaker,row[2]);
  built.push([speaker,row[2]]);
};
const tea=chapter.find(b=>b.mid==='tea');
for(const said of [{turnedCup:true},{sharedDaikon:true},{turnedCup:true,sharedDaikon:true}])page(supperPages(tea.lines,7,said)[0]);
for(const tin of ['tin','mother',undefined]){
  const evening=lastEvening({said:{tin}});
  for(const row of [...evening.lines,...Object.values(evening.reply),evening.last])page(row);
}
for(const name of ['Pip','Thimble']){page(cricketGreeting({said:{cricket:name}}));built.push(['Narrator',heelLine(name)])}
for(const answer of ['tuck','loose'])built.push(['Narrator',bannerReply(answer)]);
for(const k of [{},{rel:true,injured:true},{rel:true}])built.push(['Narrator',jarLine(k)]);
for(const [x,z] of [[442.5,204],[442.5,207]])built.push(['Elias',postCall({},x,z)]);
const bonds=[{dog:{adopted:true,order:'follow'}},{cat:{adopted:true,order:'follow'}},{dog:{metAt:7,signal:'tap'}},
  {dog:{metAt:7,signal:'hand'}},{cat:{metAt:7,signal:'blink'}},{cat:{metAt:7,signal:'palm'}}].map(b=>supperMemory({},b));
for(const text of [...bonds,supperMemory({waved:true}),...['why','tall'].map(mark=>supperMemory({said:{mark}}))])built.push(['Elias',text]);
for(const b of chapter){
  if(b.bugs)b.pts.forEach((p,i)=>built.push([i?'Narrator':'You',p[2]]));
  for(const row of [...(b.lines||[]),...(b.pre||[]),...Object.values(b.reply||{}),
    ...(b.shore?.lines||[]),...Object.values(b.shore?.reply||{})])page(row);
  for(const look of b.look||[]){
    if(look[5]==='banner')page(['','You',look[3]]);
    else if(look[4])page(['',look[2],look[3]]);
    // A caption, not a page: same rule as the game's trailReading().
    else built.push([narrated('subtitle',look[3])?'Narrator':'You',look[3]]);
  }
}
// Pages the walk into the house and the mark add from saved finds.
const added=[...cut('function childConversation','const HANDS=').matchAll(/\['(kitchen|measure)','(Elias)','((?:[^'\\]|\\.)*)'\]/g)];
assert.equal(added.length,3);
for(const [,...row] of added)page(row);
// Each request must be a real file indexed to these words, this speaker and this portrait.
for(let hero=1;hero<=6;hero++)for(const [speaker,text] of built){
  let url;
  const clip=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
    asked=>{url=asked;return new Promise(()=>{})},{hero:()=>hero}).play(speaker,text);
  assert(clip,hero+' '+speaker+': '+text);clip.stop();
  assert(statSync(url).size>1000,url.pathname);
  const [bank,stem]=url.pathname.split('/sounds/voice/')[1].replace('.mp3','').split('/');
  assert((speaker==='Narrator'?['narrator']:speaker==='Elias'?['cast','elias']:['cast']).includes(bank),bank+' '+text);
  const cue=bank==='elias'?{text:VOICE_LINES[stem]}:(bank==='cast'?CAST_CUES:NARRATOR_CUES)[stem];
  assert.equal(cue.text,text,stem);
  if(bank==='cast')assert.deepEqual([cue.speaker,cue.avatar],[speaker,speaker==='You'?hero:undefined],stem);
}

// Lesson captions are assembled inside functions the line inventory never runs.
const source=readFileSync(new URL('../js/eclipse/childhood.js',import.meta.url),'utf8');
const part=(from,to)=>{const at=source.indexOf(from),end=source.indexOf(to,at);assert(at>=0&&end>at,from);return source.slice(at,end)};
const rule=readFileSync(new URL('../js/eclipse/insert.js',import.meta.url),'utf8').match(/const speaker=(narrated\('prop-shot'.*?);\n/);
assert(rule);
const reader=new Function('narrated','lines','n','options','return '+rule[1]);
const captions=new Map();
const lessons=new Function('insert',part('function flint(api,done){','// Shared two-shot')+
  part('function lessonShot(','function anatomy(')+part('function mark(api,done){','// Two cups: the child')+
  'return {map,flint,mark}')((id,title,text,next,options={})=>{
    text.forEach((line,n)=>{const speaker=reader(narrated,text,n,options);captions.set(speaker+'\n'+line,[speaker,line])});
    for(const [,value] of options.answers||[[]])next(value);
  });
for(const shore of ['ears','boat',undefined])lessons.map({said:{shore}},()=>{});
lessons.flint({},()=>{});lessons.mark({},()=>{});
assert.equal(captions.size,21);
// Request, load and start each take, and hold it until the source ends. The audio context is a stand-in.
for(let hero=1;hero<=6;hero++)for(const [speaker,text] of captions.values()){
  let url,source;
  const ctx={state:'running',get currentTime(){return performance.now()/1000},
    decodeAudioData:async()=>({duration:60,sampleRate:1000,getChannelData:()=>new Float32Array(1000)}),
    createBufferSource:()=>source={connect(){},disconnect(){},start(){source.started=true},stop(){source.stopped=true}}};
  const clip=createVoice(()=>({ctx,bus:{}}),async asked=>{url=asked;return {ok:true,arrayBuffer:async()=>null}},
    {hero:()=>hero}).play(speaker,text);
  assert(clip,hero+' '+speaker+': '+text);
  await tick();assert(clip.held()&&source.started&&!source.stopped,text);
  source.onended();assert(!clip.live&&clip.time!==null,text);
  assert(statSync(url).size>1000,url.pathname);
  const [bank,stem]=url.pathname.split('/sounds/voice/')[1].replace('.mp3','').split('/');
  assert.equal(bank,speaker==='Narrator'?'narrator':'cast',text);
  const cue=(bank==='cast'?CAST_CUES:NARRATOR_CUES)[stem];
  assert.equal(cue.text,text,stem);
  if(bank==='cast')assert.deepEqual([cue.speaker,cue.avatar],[speaker,speaker==='You'?hero:undefined],stem);
}

// Reaching the door during a chase call: the call finishes, then the real fade runs and cleans up.
for(const [when,newer] of [['never'],['waiting'],['fading'],['waiting',true],['never',true]]){
  r=rig();r.say(coach);await r.run();
  const c={beat:11},P={stats:{lostForest:{child:c}}},CH={voice:r.voice.scope()},later=[];
  const seen={arrived:0,cut:false,paused:false,other:0};
  const node={querySelector:()=>({}),classList:{add(){},remove(){}},remove(){}};
  const run=new Function('P','CH','c','seen','afterTrailDelay','document','requestAnimationFrame','setTimeout',
    `let paused=false;const earlyTrail=()=>false,childActive=()=>true,childBeat=()=>({}),overlayOpen=()=>false,
    save=()=>{},releaseControls=()=>{},dreadSet=()=>{},sfx=()=>{},resetTiming=()=>{seen.paused=paused};
    const hunterCut=on=>{seen.cut=on};
    ${cut('function storyFade(caption,fn){','function childNext(){')}
    ${cut('function lastKnock','  dropHunter();CH.par=null;')}seen.arrived++}
    return {knock:()=>{lastKnock(c,true);seen.paused=paused},fade:storyFade,paused:()=>paused}`)
    (P,CH,c,seen,fn=>later.push(fn),{getElementById:()=>node,body:{classList:{toggle(){},remove(){}}}},()=>{},()=>{});
  const drain=()=>{for(let i=0;later.length;i++){assert(i<20);later.shift()()}};
  run.knock();
  assert(CH.fade&&seen.cut&&run.paused(),'the run stays frozen behind the latch');
  later.shift()();assert.equal(later.length,1);assert(!r.sources[0].stopped);
  if(when==='waiting')c.beat++;
  if(newer)run.fade('',()=>seen.other++);
  await r.end();
  if(when==='fading'){later.shift()();c.beat++}
  drain();
  assert.equal(seen.arrived,when==='never'&&!newer?1:0,when);
  assert.equal(seen.other,newer?1:0,'the newer fade keeps its callback');
  assert(!CH.fade&&!seen.cut,when);
  if(!newer)assert(!run.paused(),when);
}

// Skip on a hands-on lesson cannot open the next page over Elias, from loading through the queue.
r=rig();
let skip,finished=0;
const begin=new Function('CH','HANDS','P','T','SET','document','releaseControls','faceAngle','startWork','workControls',
  'workCue','resetTiming','renderUsePrompt','workEnd',cut('function workStart(id,done){','/* What answers from up the road')+'return workStart');
begin({voice:r.voice.scope()},{kasumi:{stand:[0,0],face:[1,0]}},{},16,{},{body:{classList:{add(){}}}},()=>{},()=>0,
  ()=>({}),controls=>{skip=controls.skip},()=>{},()=>{},()=>{},()=>finished++)('kasumi',()=>{});
const refused=stage=>{skip();assert.equal(finished,0,stage)};
r.say(coach);assert.equal(r.sources.length,0);refused('loading');
await r.run();assert.equal(r.sources.length,1);refused('playing');
r.say(arrive);refused('queued');
await r.end();assert.equal(r.sources.length,2);refused('next line playing');
await r.end();skip();assert.equal(finished,1);
r.on=false;r.say(coach);skip();assert.equal(finished,2,'muted text never blocks Skip');

// A line that loses its turn to a page, mute or Subtitles only must not stay hidden.
for(const lose of [r=>r.voice.scope().play('Elias','An unrecorded page.'),r=>{r.on=false}]){
  r=rig();r.say(coach);await r.run();const held=r.say(arrive),row=r.rows.at(-1);
  assert(row.classList.contains('waiting'));
  lose(r);await r.run();
  assert(!held.live&&row.isConnected&&!row.classList.contains('waiting'),'dropped turn shows its words');
  // Its reading time starts when it appears, then it leaves as usual.
  const dismiss=r.timers.at(-1),count=r.timers.length;
  dismiss();assert.equal(r.timers.length,count+1);assert(!row.unread);
}
// A resident's answer waits for the line in progress, even after Chapter Two.
r=rig(false);r.say(coach);await r.run();
const hearth={isConnected:true,querySelector:()=>null,classList:{add(){},remove(){}}};
const answer=r.voice.scope().subtitle('Elias',arrive,hearth,false,false,true);
assert(answer?.live);await r.run();assert.equal(r.sources.length,1,'no overlap');
await r.end();assert.deepEqual(r.urls,['coach.mp3','arrive.mp3']);
assert.match(game,/subtitle\(voice\.speaker,voice\.text,hearthVoice,false,false,true\)/);

console.log('chapter-one-voice ok');
