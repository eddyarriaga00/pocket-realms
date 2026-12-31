// node tools/chapter-one-voice.mjs — overlapping Chapter One subtitles take turns.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createVoice,pageReader} from '../js/eclipse/voice.js';
import {CHILD} from '../js/eclipse/childhood.js';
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

// Outside Chapter One the earlier behaviour is unchanged.
r=rig(false);r.say(coach);await r.run();assert.equal(r.say(arrive),undefined);
assert.match(game,/waits:\(\)=>childActive\(\)&&P\.stats\.lostForest\.child\.beat<CH2_AT/);

// The Kasumi lesson holds its last words before the next page opens.
let ended=0,talking=true;
const run=new Function('CH','P','T','readKeys','input','workDrop','renderQuest','renderUsePrompt',
  'workTick','sfx','handStep','buzz','workCue','workEnd','workOmen',
  cut('function workRun(dt)','function workDrop(')+'return workRun');
const w={id:'kasumi',spot:{stand:[0,0]}};
const workRun=run({work:w,voice:{busy:()=>talking}},{},16,null,null,null,null,null,
  ()=>'done',null,null,null,null,()=>ended++,()=>{});
workRun(.1);assert.equal(ended,0);talking=false;workRun(.1);assert.equal(ended,1);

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

console.log('chapter-one-voice ok');
