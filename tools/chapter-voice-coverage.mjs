// node tools/chapter-voice-coverage.mjs — indexed Chapter One and Two lines against all six heroes.
// MISSING is exact: a new gap fails, and so does a recorded line that is still listed.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createVoice,pageReader,narrated} from '../js/eclipse/voice.js';
import {CHILD,postCall} from '../js/eclipse/childhood.js';
import {WORK,startWork,workPress,workRelease,workTick} from '../js/eclipse/handwork.js';
import {fakeFrames,pass} from './read-time.mjs';

const MISSING=[
  // Story pages.
  'Elias Veyr | “And when will I see you again?”',
  'You (hero 2) | “Did she draw people on the ferry?” Elias makes two dots in the flour. “There. That’s us.”',
  'Elias | You hiccup once more. Elias waits. “There you are,” he whispers. This time nothing answers.',
  // The Hunter runs.
  'Your father | (running east, shouting) HERE! This way, you blind thing! HERE!',
  'Elias | Wait. It’s listening.',
  'Elias | One more. Watch the other hand.',
  'Elias | Now. Through the gap.',
  'Elias | Don’t look back. It hunts by sound.',
  'Elias | The bridge. The water will cover my steps.',
  'Your father | (from just behind you) Elias. Give him back.',
  'Elias | Two hands. One strike for each.',
  'Elias | One last sound to draw it in. Then strike.'
];

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const game=read('js/game.js');
const between=(from,to)=>{const at=game.indexOf(from),end=game.indexOf(to,at+from.length);assert(at>=0&&end>at,from);return game.slice(at,end)};

const rows=[];
const dir=mkdtempSync(join(tmpdir(),'chapter-voice-'));
try{
  const out=join(dir,'lines.json');
  execFileSync(process.execPath,[fileURLToPath(new URL('./cast-lines.mjs',import.meta.url)),out],{stdio:'ignore'});
  for(const r of JSON.parse(readFileSync(out,'utf8')).lines)
    if(r.segment==='childhood'&&(r.chapter===1||r.chapter===2)||r.segment==='optional talk'&&r.speaker==='Elias')
      rows.push([r.speaker,r.text,r.route]);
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
  if(!clip)return false;
  clip.stop();
  recordings.add(url.pathname);
  assert(statSync(url).size>1000,url.pathname);
  const portrait=url.pathname.split('/').pop().match(/(?:^|-)(?:h|hero)([1-6])(?=[-.])/);
  if(portrait)assert.equal(Number(portrait[1]),hero,url.pathname);
  return true;
}
const gaps=new Map();
for(const [speaker,text,route] of rows)for(hero=1;hero<=6;hero++){
  const reader=route==='story-page'?pageReader(speaker,text):narrated('subtitle',text)?'Narrator':speaker;
  if(recording(reader,text,route))continue;
  const key=speaker+' | '+text;
  gaps.set(key,(gaps.get(key)||new Set).add(hero));
}
const found=[...gaps].map(([key,heroes])=>heroes.size===6?key:key.replace(' | ',' (hero '+[...heroes]+') | '));
assert.deepEqual(found.sort(),[...MISSING].sort());

// Real hand timing: every action holds for its last words, then finishes once.
let talking=true,ended=0;
const workRun=new Function('CH','P','T','readKeys','input','workDrop','renderQuest','renderUsePrompt',
  'workTick','sfx','handStep','buzz','workCue','workEnd','workOmen',between('function workRun(dt)','function workDrop(')+'return workRun');
for(const id of Object.keys(WORK)){
  const w={...startWork(id),spot:{stand:[0,0]}},CH={work:w,voice:{busy:()=>talking}};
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

// A Chapter Two tap waits for the walking line, and is dropped if anything changes.
const walks=CHILD.map((b,i)=>[b,i]).filter(([b,i])=>i>ch2&&i<ch3&&b.kind==='walk');
assert.equal(walks.length,2);
const tap=new Function('CH','P','c','b','handsDone','CH3_AT','childReady','used',
  between("if(c.beat<CH3_AT&&b.kind==='walk'","if((b.hunter||b.key==='lamp'")+'used()');
const tick=new Function('CH','P','T','childReady','childUse',
  between('if(CH.pendingUse){','if(CH.heel){'));
for(const [b,beat] of walks){
  const scene=()=>{
    const r={used:0,talking:true,ready:true,P:{x:100,y:100,stats:{lostForest:{child:{beat}}}}};
    r.CH={atGoal:1,voice:{busy:()=>r.talking}};
    r.tap=()=>tap(r.CH,r.P,r.P.stats.lostForest.child,b,undefined,ch3,()=>r.ready,()=>r.used++);
    r.tick=()=>tick(r.CH,r.P,16,()=>r.ready,()=>r.used++);
    r.tap();assert.equal(r.used,0);assert(r.CH.pendingUse);
    return r;
  };
  let r=scene();r.tap();r.tick();assert.equal(r.used,0);
  r.talking=false;r.tick();r.tick();assert.equal(r.used,1);
  for(const change of [r=>r.P.x+=16,r=>r.ready=false,r=>r.P.stats.lostForest.child.beat++,r=>r.CH.atGoal=0]){
    r=scene();change(r);r.talking=false;r.tick();assert.equal(r.used,0);assert.equal(r.CH.pendingUse,null);
  }
}
// The tap is never saved, and entering a beat (a reload or retry) forgets it.
assert.match(between('function childEnter(','function chapterCard('),/CH\.pendingUse=null/);

// Capture during playback: the call being said finishes, the waiting one never starts.
fakeFrames();
const settle=async()=>{for(let i=0;i<30;i++)await null;pass(.2)};
const sources=[],loaded=[];
const ctx={state:'running',get currentTime(){return performance.now()/1000},
  decodeAudioData:async()=>({duration:60}),
  createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
const live=createVoice(()=>({ctx,bus:{}}),async url=>{loaded.push(url.pathname.split('/').pop());return {ok:true,arrayBuffer:async()=>null}},
  {waits:()=>true,cues:{a:{speaker:'Elias',text:'First.'},b:{speaker:'Elias',text:'Second.'}}});
const row=()=>({isConnected:true,querySelector:()=>null,classList:{add(){},remove(){}}});
const first=live.subtitle('Elias','First.',row()),second=live.subtitle('Elias','Second.',row());
await settle();assert.equal(sources.length,1);
const caught=new Function('P','childBeat','CH','dropHunter','releaseControls','die',
  between('function lostAtNight','function childTick')+'return lostAtNight');
caught({stats:{lostForest:{mode:'hardcore',child:{}}}},()=>({}),{voice:live,cpI:0},()=>{},()=>{},()=>{})();
assert(first.live&&!second.live&&!sources[0].stopped);
sources[0].onended();await settle();
assert.equal(sources.length,1);assert.deepEqual(loaded,['a.mp3']);assert(!live.speaking());

console.log('chapter-voice-coverage ok: '+recordings.size+' files, '+MISSING.length+' known gaps');
