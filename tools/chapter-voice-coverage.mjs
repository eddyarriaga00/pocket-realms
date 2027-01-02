// node tools/chapter-voice-coverage.mjs — indexed Chapter One and Two lines against all six heroes.
// Require every scripted line, including the optional fireside pages.
// The Chapter Two calls and story pages are also pinned to speaker and take.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createVoice,pageReader,narrated} from '../js/eclipse/voice.js';
import {CHILD,postCall,homecoming} from '../js/eclipse/childhood.js';
import {WORK,startWork,workPress,workRelease,workTick} from '../js/eclipse/handwork.js';
import {fakeFrames,pass} from './read-time.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const game=read('js/game.js');
const between=(from,to)=>{const at=game.indexOf(from),end=game.indexOf(to,at+from.length);assert(at>=0&&end>at,from);return game.slice(at,end)};

const rows=[],fireside=[];
// Optional village speech is checked against an explicit backlog. Never count
// an unrecorded line as voiced. Story pages and all original trail roles stay strict.
const outstanding=JSON.parse(readFileSync(new URL('./opening-gaps.json',import.meta.url),'utf8'));
const villages=['Mei','Old Bram','Ilsa','Pell','Nettle','Kaji'];
const villageGaps=new Set();
const firstWalk=new Set([...villages,'Mira','Duun','Tobin','Ash','Kestrel','Elias','Reed cutter','Net mender','Pass courier','Kiln porter']);
const dir=mkdtempSync(join(tmpdir(),'chapter-voice-'));
try{
  const out=join(dir,'lines.json');
  execFileSync(process.execPath,[fileURLToPath(new URL('./cast-lines.mjs',import.meta.url)),out],{stdio:'ignore'});
  for(const r of JSON.parse(readFileSync(out,'utf8')).lines)
    if(r.segment==='fireside')fireside.push(r);
    else if(r.segment==='trail talk'||r.segment==='passing remarks'&&firstWalk.has(r.speaker)||r.segment==='childhood'&&(r.chapter===1||r.chapter===2)||r.segment==='optional talk'&&firstWalk.has(r.speaker)){
      if(!r.recorded&&villages.includes(r.speaker)&&['passing remarks','trail talk'].includes(r.segment)){
        villageGaps.add(JSON.stringify([r.speaker,r.text]));
      }else rows.push([r.speaker,r.text,r.route,r.avatars]);
    }
  assert.deepEqual(villageGaps,new Set(outstanding.map(pair=>JSON.stringify(pair))),'Village recording backlog changed');
}finally{rmSync(dir,{recursive:true,force:true})}
assert(rows.length>150);

// The inventory cannot place these under a chapter, so read them from the game.
const ch2=CHILD.findIndex(b=>b.kind==='card'&&b.n===2),ch3=CHILD.findIndex(b=>b.kind==='card'&&b.n===3);
CHILD.forEach((b,i)=>{if(b.hunter)assert(i>ch2&&i<ch3,'a Hunter run left Chapter Two')});
const pages=[...between('function lastKnock','function lostAtNight').matchAll(/\['(?:river|home|handover|bell)','([^']+)','([^']+)'\]/g)];
assert.equal(pages.length,5);
for(const [,heading,text] of pages)rows.push([heading,text,'story-page']);

// Every literal the childhood code says outside the script, up to the Chapter Three drill.
const code=between('function askJar(','}else if(b.drill){')+between('// A closed jar survives','if(b.drill){');
const literals=text=>[...text.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1]);
const sentence=text=>/[.!?”)]$/.test(text);
for(const call of code.matchAll(/\b(?:chat|trailReading)\((?=')/g)){
  let end=call.index+call[0].length,depth=1,quote='';
  for(;depth&&end<code.length;end++){
    const c=code[end];
    if(quote){if(c==='\\')end++;else if(c===quote)quote=''}
    else if(c==="'")quote=c;else if(c==='(')depth++;else if(c===')')depth--;
  }
  const [speaker,...texts]=literals(code.slice(call.index,end));
  for(const text of texts)if(sentence(text)&&(speaker||narrated('subtitle',text)))rows.push([speaker,text,'subtitle']);
}
for(const name of ['HUSH_LINES','LANTERN_WAIT','LANTERN_FAR','LANTERN_AHEAD'])
  for(const text of new Function('return '+game.match(new RegExp('const '+name+'=(\\[.*?\\]);'))[1])())rows.push(['Elias',text,'subtitle']);
// The flint lesson and the held seventh mark keep their words in variables.
for(const [assigned] of between('function flintStart','function markTick').matchAll(/m\.line=[^;}]+/g))
  for(const text of literals(assigned))if(sentence(text))rows.push(['Elias',text,'subtitle']);
for(const [,speaker,text] of read('js/eclipse/seventh-mark.js').matchAll(/say\('([^']+)','([^']+)'\)/g))rows.push([speaker,text,'subtitle']);
for(const [z,dx] of [[204,8],[207,2],[207,8]])rows.push(['Elias',postCall({},441.5+dx,z,'unused'),'subtitle']);
assert(!rows.some(row=>row[1]==='unused'));

globalThis.document={hidden:false};
let hero=1;
// A match needs its recording on disk, and a portrait's file must be that portrait's.
globalThis.requestAnimationFrame=()=>{};
const subtitleRow={isConnected:true,querySelector:()=>null,classList:{add(){},remove(){}}};
const recordings=new Set();
function recording(speaker,text,route){
  let url;
  const voice=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
    async asked=>{url=asked;return {ok:false}},{hero:()=>hero});
  // Walking lines can only use subtitle recordings, never the page-only Elias fallback.
  const clip=route==='subtitle'?voice.subtitle(speaker,text,subtitleRow):voice.play(speaker,text);
  if(!clip)return null;
  clip.stop();
  recordings.add(url.pathname);
  assert(statSync(url).size>1000,url.pathname);
  const portrait=url.pathname.split('/').pop().match(/(?:^|-)(?:h|hero)([1-6])(?=[-.])/);
  if(portrait)assert.equal(Number(portrait[1]),hero,url.pathname);
  return url.pathname.split('/sounds/voice/')[1].replace('.mp3','');
}
const gaps=[];
for(const [speaker,text,route,heroes=[1,2,3,4,5,6]] of rows)for(hero of heroes){
  const reader=route==='story-page'?pageReader(speaker,text):narrated('subtitle',text)?'Narrator':speaker;
  if(!recording(reader,text,route))gaps.push(speaker+' (hero '+hero+') | '+text);
}
assert.deepEqual(gaps,[]);

// These optional conversations used to count a written fragment even when
// playback of the composed line failed. Pin each actual page by branch.
assert.equal(new Set(fireside.map(r=>r.branch)).size,34);
const missing=[];
for(const r of fireside){
  assert.equal(r.speaker,'Elias');
  const take=recording(r.speaker,r.text,r.route);
  if(take)assert.equal(r.recorded,'sounds/voice/'+take+'.mp3',r.branch);
  else missing.push(r.branch);
}
assert.deepEqual(missing,[]);

// The Chapter Two calls keep their place, their speaker and their take.
const chase=between('function childEnter','function keepsakeTick');
for(const [speaker,text,take] of [
  ['Elias','(low) Hush. Hush, little one. Not yet. Cry when we are home.','cast/meadow-136'],
  ['Elias','One hand left. Wait for it to open.','cast/night-run-3'],
  ['Elias','The echo is broken. Back to the lamp.','cast/night-run-1'],
  ['Elias','Both hands are open. To the red post.','cast/night-run-2'],
  ['Elias','(low) Softly. Softly, and it loses the thread.','cast/banner-4'],
  ['Elias','Slow down. The dark is not going anywhere.','cast/road-slow'],
  ['Elias','The bridge. I know where to stand.','cast/night-run-4'],
  ['Your father','Elias. Here. Bring no light.','cast/bring-no-light'],
  ['Elias','It heard my boot. Here it comes.','cast/banner-3']
]){
  assert(chase.includes("'"+text+"'"),'lost call: '+text);
  assert.equal(recording(speaker,text,'subtitle'),take,text);
}
// Each event still makes its call.
for(const call of [/chat\('Elias','\(low\) Hush\./,/chat\('Elias',CH\.counters<b\.repel\?'One hand left\./,/chat\('Elias',CH\.soft\?/,
  /if\(CH\.counters<b\.repel\)chat\('Elias','The bridge\./,/chat\('Your father','Elias\. Here\./,/chat\('Elias',b\.repel>1\?/])
  assert.match(chase,call);
assert.doesNotMatch(chase,/chat\('Your father','\(running/);

// The crossing keeps its page numbers, which saves and the two gestures rely on.
const crossing=CHILD.find(b=>b.deeds&&b.cast);
assert.deepEqual(crossing.lines.map(l=>l.slice(0,2)),
  [['mum','Your mother'],['dad','Your father'],['handover','Your mother'],['mum','Elias'],['mum','Your mother']]);
assert.deepEqual(crossing.deeds,{1:'bell',2:'child'});
hero=1;
assert.equal(recording('Elias',crossing.lines[3][2],'story-page'),'cast/road-stay');
assert.deepEqual(pages.map(p=>p[1]),['Downstream','Behind the door','Elias','The second bolt','At the door']);
assert.equal(recording('Elias',pages[2][2],'story-page'),'cast/meadow-137');

// Shino points and hears the answer. Everyone else still asks in their own voice.
const home=CHILD.find(b=>b.returnHome);
for(hero=1;hero<=6;hero++){
  const page=homecoming(home,{said:{shore:'boat'}},hero)[1];
  assert.equal(page[3],hero===2?'dotsPoint':'dots');
  assert.equal(recording(pageReader(page[1],page[2]),page[2],'story-page'),hero===2?'cast/ferry-dots':'cast/h'+hero+'-ferry');
}

// The short take is the whole one from the narrator on, and the gesture clock skips the same question.
const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
for(hero=1;hero<=6;hero++){
  const entry=CAST_CUES[hero===2?'ferry-dots':'h'+hero+'-ferry'];
  const v=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),async()=>({ok:false}),{hero:()=>hero});
  const take=v.play(entry.speaker,entry.text);
  assert.equal(take.narrationAt,hero===2?0:entry.breaks[0][0]);
  take.stop();
}
const short=CAST_CUES['ferry-dots'],whole=CAST_CUES['h1-ferry'];
assert.equal(short.first,'Narrator');
assert.equal(+game.match(/const FERRY_QUESTION=([\d.]+);/)[1],whole.breaks[0][0]);
assert.deepEqual(short.breaks.map(([at,...cue])=>[+(at+whole.breaks[0][0]).toFixed(3),...cue]),whole.breaks.slice(1));
assert.match(game,/homecoming\(b,c,P\.look\.avatar\)/);

// Real hand timing: every action holds for its last words, then finishes once.
let talking=true,ended=0;
const workRun=new Function('CH','P','T','readKeys','input','workDrop','renderQuest','renderUsePrompt',
  'workTick','sfx','handStep','buzz','workCue','workEnd','workOmen',between('function workRun(dt)','function workDrop(')+'return workRun');
for(const id of Object.keys(WORK)){
  const w={...startWork(id),spot:{stand:[0,0]},ui:{hold(){}}},CH={work:w,voice:{busy:()=>talking}};
  const run=workRun(CH,{},16,()=>[0,0],{x:0,y:0},null,null,null,workTick,()=>{},()=>({}),()=>{},()=>{},
    done=>{CH.work=null;ended++},()=>{});
  const frames=n=>{for(let i=0;i<n&&CH.work;i++){
    if(!w.done){workPress(w,true)}
    run(1/30);
    if(!w.done&&WORK[id][w.step].mode!=='hold')workRelease(w);
  }};
  talking=true;ended=0;
  frames(900);assert(w.done,id+' never finished');assert.equal(ended,0,id);
  talking=false;frames(1);assert.equal(ended,1,id);
}

// A walking tap over a walking line is dropped, not saved for later.
const walks=CHILD.map((b,i)=>[b,i]).filter(([b,i])=>i>ch2&&b.kind==='walk'&&!b.hunter&&!b.repel);
assert(walks.some(([,i])=>i<ch3)&&walks.some(([b,i])=>i>ch3&&b.look));
const tap=new Function('CH','P','childBeat','handsDone','childReady','used',
  between('function childHold(){','function childUse(')+between('if(!handsDone&&childHold())','if(CH.routed!=null)')+'used()');
for(const [b] of walks){
  let used=0,talking=true;
  const CH={voice:{busy:()=>talking}},use=()=>tap(CH,{stats:{lostForest:{child:{}}}},()=>b,undefined,()=>true,()=>used++);
  use();use();use();talking=false;
  assert.equal(used,0);use();assert.equal(used,1);
}
assert.doesNotMatch(game,/pendingUse/);

// Capture during playback: the call being said finishes, the waiting one never starts.
fakeFrames();
const settle=async()=>{for(let i=0;i<30;i++)await null;pass(.2)};
const sources=[],loaded=[];
const ctx={state:'running',get currentTime(){return performance.now()/1000},
  decodeAudioData:async()=>({duration:60}),
  createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
const live=createVoice(()=>({ctx,bus:{}}),async url=>{loaded.push(url.pathname.split('/').pop());return {ok:true,arrayBuffer:async()=>null}},
  {waits:()=>true,cues:{a:{speaker:'Elias',text:'First.'},b:{speaker:'Elias',text:'Second.'}}});
// Only chase calls are dropped. Other waiting lines, and the reused hearth row, survive.
const row=(...names)=>{const set=new Set(names);return {isConnected:true,querySelector:()=>null,
  classList:{add:n=>set.add(n),remove:n=>set.delete(n),contains:n=>set.has(n)},remove(){this.isConnected=false}}};
const chaseRow=row('chaseCall'),echoRow=row('hunterEcho'),other=row(),hearth=row();
const first=live.subtitle('Elias','First.',row('chaseCall'));
const waiting=[chaseRow,echoRow,other].map(r=>live.subtitle('Elias','Second.',r));
waiting.push(live.subtitle('Elias','Second.',hearth,false,false,true));
await settle();assert.equal(sources.length,1);
const caught=new Function('P','childBeat','CH','dropHunter','releaseControls','die',
  between('function lostAtNight','function childTick')+'return lostAtNight');
caught({stats:{lostForest:{mode:'hardcore',child:{}}}},()=>({}),{voice:live,cpI:0},()=>{},()=>{},()=>{})();
assert(first.live&&waiting.every(clip=>!clip.live)&&!sources[0].stopped);
assert(!chaseRow.isConnected&&!echoRow.isConnected,'stale calls are not revealed after capture');
for(const kept of [other,hearth])assert(kept.isConnected&&!kept.classList.contains('waiting'));
sources[0].onended();await settle();
assert.equal(sources.length,1);assert.deepEqual(loaded,['a.mp3']);assert(!live.speaking());
const again=live.subtitle('Elias','Second.',hearth,false,false,true);await settle();
assert(again.live&&sources.length===2,'the hearth speaks again after capture');
// Every Elias call made during a chase carries the mark that capture looks for.
const hunting=between('if(CH.grace>0){CH.grace=','if(n>CH.count&&n<=b.drill)');
for(const [call] of hunting.matchAll(/chat\('Elias',[^\n]*/g))assert.match(call,/'chaseCall'/,call);

console.log('chapter-voice-coverage ok: '+recordings.size+' files, '+fireside.length+' fireside pages, '+villageGaps.size+' village lines still unvoiced');
if(process.argv.includes('--strict'))assert.equal(villageGaps.size,0,'Unvoiced optional village lines');
