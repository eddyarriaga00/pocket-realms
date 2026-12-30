// node tools/child-voice.mjs — recorded Age 7 lines match their subtitles and hold the page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHILD,cricketGreeting} from '../js/eclipse/childhood.js';
import {voices} from '../js/eclipse/voices.js';
import {VOICE_LINES,voiceName,createVoice} from '../js/eclipse/voice.js';
import {readingGate} from '../js/eclipse/reading.js';
import {lineSeconds} from '../js/line-time.js';
import {fakeFrames,pass} from './read-time.mjs';

const rows=CHILD.filter(b=>b.age===7&&!b.asElias).flatMap(b=>[...(b.lines||[]),...Object.values(b.reply||{})]);
rows.push(cricketGreeting({said:{cricket:'Pip'}}),cricketGreeting({said:{cricket:'Thimble'}}),
  CHILD.find(b=>b.shore).shore.reply.ears,['chat','Elias',voices.get('Elias').confidence]);
assert.deepEqual(Object.keys(VOICE_LINES),['tall','why','flat','trough','fast','mine','squeak','whistle','lace','lock','someone','inside','ferrychain','ed2608f1d','e1946590c','e30e151ad']);
for(const [name,text] of Object.entries(VOICE_LINES)){
  assert.equal(rows.filter(r=>r[1]==='Elias'&&r[2]===text).length,1,name+' no longer matches the script');
  assert.equal(voiceName('Elias',text),name);
  assert.equal(voiceName('You',text),null);
  assert.equal(voiceName('Elias',text+' '),null);
}
const at=flag=>CHILD.find(b=>b.age===7&&b[flag]);
assert.equal(voiceName('Elias',at('mare').reply.fast[2]),'fast');
assert.equal(CHILD.find(b=>b.key==='lamp').reply.why[2],VOICE_LINES.inside);
assert.equal(CHILD.find(b=>b.key==='mark').reply.why[2],VOICE_LINES.why);

fakeFrames();
globalThis.document={hidden:false};
const tick=async()=>{for(let i=0;i<8;i++)await null};
function rig({ok=true,hang=false}={}){
  const sources=[],urls=[];let finish;
  const ctx={state:'running',resume:()=>Promise.resolve(),decodeAudioData:async()=>({duration:60}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){s.started=true},stop(){s.stopped=true}};sources.push(s);return s}};
  const r={sources,urls,ctx,on:true,frozen:false,arrive:()=>finish()};
  let held=0,base=performance.now();
  Object.defineProperty(ctx,'currentTime',{get(){
    const now=performance.now();
    if(!r.frozen&&ctx.state==='running')held+=(now-base)/1000;
    base=now;return held;
  }});
  r.voice=createVoice(()=>r.on?{ctx,bus:{}}:null,async url=>{
    urls.push(url.pathname.split('/').slice(-3).join('/'));
    if(hang)await new Promise(done=>finish=done);
    return {ok,arrayBuffer:async()=>new ArrayBuffer(1)};
  });
  return r;
}
function gated(line){
  let open=false;
  const gate=readingGate(()=>'Short.',()=>!gate.stop,ready=>open=ready);
  gate.restart();if(line)gate.hold=line.held;gate.check();gate.start();
  return {gate,get open(){return open}};
}
const say=(r,name)=>r.voice.play('Elias',VOICE_LINES[name]);

// The buttons wait for the recording to finish, after the reading time too.
let r=rig(),page=gated(say(r,'tall'));
await tick();pass(.1);
assert.deepEqual(r.urls,['voice/elias/tall.mp3']);
assert(r.sources[0].started);
pass(20);assert(!page.open);
r.sources[0].onended();pass(.1);assert(page.open);
page.gate.stop=true;pass(.1);

// Text still waits its reading time when the recording is shorter or missing.
r=rig({ok:false});page=gated(say(r,'why'));
assert(!page.open);await tick();pass(.1);assert(!page.open);
pass(lineSeconds('Short.'));assert(page.open);assert.equal(r.sources.length,0);
page.gate.stop=true;pass(.1);

// A slow file plays if it lands in time, and never after the page gave up.
r=rig({hang:true});page=gated(say(r,'lace'));
pass(1);assert(!page.open);r.arrive();await tick();pass(.1);assert(r.sources[0].started);
page.gate.stop=true;pass(.1);
r=rig({hang:true});page=gated(say(r,'lock'));
pass(4);assert(page.open);r.arrive();await tick();pass(1);assert.equal(r.sources.length,0);
page.gate.stop=true;pass(.1);

// Hidden time neither starts a line nor counts against it.
r=rig({hang:true});document.hidden=true;page=gated(say(r,'mine'));
pass(30);r.arrive();await tick();pass(30);assert.equal(r.sources.length,0);assert(!page.open);
document.hidden=false;pass(.1);assert(r.sources[0].started);
page.gate.stop=true;pass(.1);

// Interruption: a new line or a close stops the old one. Sound off releases it.
r=rig();let line=say(r,'fast');await tick();line.held();
const next=say(r,'mine');assert(r.sources[0].stopped);assert.equal(line.held(),false);
await tick();next.held();next.stop();assert(r.sources[1].stopped);
line=say(r,'someone');await tick();line.held();r.on=false;
assert.equal(line.held(),false);assert(r.sources[2].stopped);
r=rig();r.on=false;assert.equal(say(r,'tall'),null);r.voice.preload(at('mare'));assert.equal(r.urls.length,0);

// A context that cannot resume must not lock the choices.
r=rig();page=gated(say(r,'squeak'));await tick();pass(.1);
r.ctx.state='interrupted';pass(3);assert(page.open);assert(r.sources[0].stopped);
page.gate.stop=true;pass(.1);

// Preload asks only for the beat's own lines, once.
r=rig();const mare=at('mare');
r.voice.preload(mare);await tick();
assert.deepEqual(r.urls.map(u=>u.split('/').pop()),['flat.mp3','trough.mp3','fast.mp3','mine.mp3']);
say(r,'flat');assert.equal(r.urls.length,4);
// A briefly frozen audio clock never truncates speech, however long the wall time.
r=rig();r.ctx.decodeAudioData=async()=>({duration:4});page=gated(say(r,'trough'));await tick();pass(1);
for(let i=0;i<4;i++){r.frozen=true;pass(1.5);r.frozen=false;pass(.2)}
assert(!r.sources[0].stopped,'cut off while the audio clock was behind');assert(!page.open);
r.sources[0].onended();pass(.1);assert(page.open);page.gate.stop=true;pass(.1);
// One that never moves again, or never reports the end, still releases.
for(const frozen of [true,false]){
  r=rig();r.ctx.decodeAudioData=async()=>({duration:4});page=gated(say(r,'trough'));await tick();pass(.1);
  r.frozen=frozen;pass(frozen?2.5:6.5);assert(page.open&&r.sources[0].stopped);page.gate.stop=true;pass(.1);
}

// Hiding mid-speech: the game's own listener suspends the context, so the same source resumes.
r=rig();page=gated(say(r,'whistle'));await tick();pass(5);
const listener=readFileSync(new URL('../js/audio.js',import.meta.url),'utf8').match(/^document\.addEventListener\('visibilitychange'.*$/m)[0];
let visibility;
r.ctx.suspend=()=>r.ctx.state='suspended';r.ctx.resume=async()=>{r.ctx.state='running'};
new Function('ctx','muted','document',listener)(r.ctx,false,{get hidden(){return document.hidden},addEventListener:(_,fn)=>visibility=fn});
const offset=r.ctx.currentTime;
document.hidden=true;visibility();pass(120);
assert.equal(r.ctx.state,'suspended');assert.equal(r.ctx.currentTime,offset);
document.hidden=false;visibility();pass(1);
assert.equal(r.sources.length,1);assert(!r.sources[0].stopped&&!page.open);
assert(Math.abs(r.ctx.currentTime-offset-1)<.1);
page.gate.stop=true;pass(.1);

// Only the opening at seven gets the original Elias bank, even when a later line repeats.
r=rig();
for(const beat of CHILD){
  const on=beat.age===7&&!beat.asElias;
  assert.equal(r.voice.scope(beat)===r.voice,on);
  r.voice.preload({...beat,lines:[['bank','Elias',VOICE_LINES.tall]],reply:{}});
  if(!on)assert.equal(r.urls.length,0);
  r.urls.length=0;r.voice.preload(null);
}
assert.notEqual(r.voice.scope(undefined),r.voice);

console.log('Recorded lines match their subtitles, hold the page and fall back to text');

// Every packaged file must have a matching caption. Moving between phrases
// changes only what is visible, not the page text or its reading clock.
document.createElement=()=>({classList:{add(){}},hidden:false});
for(const [name,text] of Object.entries(VOICE_LINES)){
  const bytes=readFileSync(new URL('../sounds/voice/elias/'+name+'.mp3',import.meta.url));
  assert.ok(bytes.length>1024 && ((bytes[0]===255 && bytes[1]>=224)||bytes.toString('ascii',0,3)==='ID3'),name);
  const node={replaceChildren(...nodes){this.nodes=nodes;for(const n of nodes)if(typeof n!=='string')n.parentNode=this}};
  const visible=()=>node.nodes.filter(n=>typeof n!=='string'&&!n.hidden).map(n=>n.textContent);
  r=rig();
  const clip=r.voice.play('Elias',text,node);
  assert.equal(node.nodes.map(n=>n.textContent??n).join(''),text);
  assert.equal(visible().length,1);
  const first=visible()[0];
  await tick();clip.held();
  r.frozen=true;pass(1);clip.held();
  assert.equal(visible()[0],first);
  assert.equal(clip.time,0);
  r.frozen=false;
  const seen=new Set([first]);
  const seconds=bytes.length*8/96000; // All takes are 96 kbps mono.
  for(let i=0;i<seconds-.2;i+=.1){
    pass(.1);clip.held();
    assert.equal(visible().length,1);
    seen.add(visible()[0]);
  }
  assert.equal([...seen].join(' '),text,name);
  assert.ok(seen.size>=2);
  r.on=false;assert(!clip.held());assert.equal(node.textContent,text);
}
console.log('Age 7 voice files, phrase order, interruption and full text fallback passed');
