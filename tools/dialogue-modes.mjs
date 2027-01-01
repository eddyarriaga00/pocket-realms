// Dialogue modes: the stored choice, and words clearing only while heard. node tools/dialogue-modes.mjs
import assert from 'node:assert/strict';
import {fakeFrames,pass} from './read-time.mjs';

const classes=()=>{const set=new Set();return{set,contains:c=>set.has(c),add:c=>set.add(c),remove:c=>set.delete(c),
  toggle:(c,on=!set.has(c))=>on?set.add(c):set.delete(c)}};
const store=new Map([['pocketrealms.dialogue','voice']]);
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
const body={classList:classes()};
globalThis.document={hidden:false,body,addEventListener(){}};
globalThis.window=globalThis;
const watchers=new Set();
globalThis.MutationObserver=class{
  constructor(fn){this.fn=fn}
  observe(node){this.node=node;watchers.add(this)}
  disconnect(){watchers.delete(this)}
};
const write=(node,text)=>{node.textContent=text;for(const w of [...watchers])if(w.node===node)w.fn()};
fakeFrames();

const audio=await import('../js/audio.js');
const {createVoice}=await import('../js/eclipse/voice.js');

// The saved choice returns, bad values are ignored and master Sound wins.
assert.equal(audio.getDialogue(),'voice');
assert(body.classList.contains('voicesOnly'));
audio.setDialogue('nonsense');assert.equal(audio.getDialogue(),'voice');
audio.setVolume('sfx',0);assert(!body.classList.contains('voicesOnly'),'no audible voice, so text shows');
audio.setVolume('sfx',1);assert(body.classList.contains('voicesOnly'));
audio.setMuted(true);assert(!body.classList.contains('voicesOnly'),'muted keeps text');
audio.setMuted(false);
audio.setDialogue('text');
assert.equal(store.get('pocketrealms.dialogue'),'text');
assert(!body.classList.contains('voicesOnly'));
assert.equal(audio.voiceOutput(),null,'subtitles only plays no voice');

const tick=async()=>{for(let i=0;i<8;i++)await null};
const LINE='Stay behind the lantern.';
function rig({load}={}){
  const r={on:true,sources:[],now:0,frozen:false};
  const ctx={state:'running',resume:()=>Promise.resolve(),
    get currentTime(){if(!r.frozen)r.now=performance.now()/1000;return r.now},
    decodeAudioData:async()=>({duration:60}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){}};r.sources.push(s);return s}};
  r.ctx=ctx;
  r.voice=createVoice(()=>r.on?{ctx,bus:{}}:null,load||(async()=>({ok:true,arrayBuffer:async()=>null})),
    {cues:{line:{speaker:'Elias',text:LINE}}}).scope();
  r.node={textContent:LINE,classList:classes()};
  r.hidden=()=>r.node.classList.contains('voiceSpoken');
  r.play=async()=>{
    const clip=r.voice.play('Elias',LINE);clip?.cover(r.node);
    await tick();clip?.held();pass(.2);return clip;
  };
  return r;
}

// Words clear while heard, stay clear afterwards, and the next words show.
let r=rig(),clip=await r.play();
assert(r.hidden());
r.sources[0].onended();assert(r.hidden(),'a finished line was spoken');
write(r.node,'An unrecorded answer.');assert(!r.hidden());
assert.equal(watchers.size,0);

// A typed page hides each partial write, never unrelated text.
r=rig();clip=await r.play();
write(r.node,LINE.slice(0,6));assert(r.hidden());
write(r.node,'Choose a road.');assert(!r.hidden());
clip.stop();

// Muted, cut off, loading, failed, stalled and interrupted lines keep their words.
r=rig();clip=await r.play();r.on=false;clip.held();assert(!r.hidden());
r=rig();clip=await r.play();clip.stop();assert(!r.hidden());
r=rig();r.on=false;await r.play();assert(!r.hidden());
let finishLoading;
r=rig({load:()=>new Promise(resolve=>{finishLoading=resolve})});
clip=await r.play();assert(!r.hidden());clip.stop();
finishLoading({ok:false});await tick();assert(!r.hidden());
r=rig({load:async()=>({ok:false})});await r.play();assert(!r.hidden());
r=rig();r.frozen=true;clip=await r.play();assert(!r.hidden(),'a blocked clock');clip.stop();
r=rig();clip=await r.play();r.frozen=true;pass(1);assert(!r.hidden(),'a stalled clock');clip.stop();
r=rig();clip=await r.play();r.ctx.state='interrupted';pass(.1);assert(!r.hidden(),'an unpolled interruption');clip.stop();

// Muting mid-line, even unpolled, keeps the words after sound returns and the line ends.
for(const endsMuted of [false,true]){
  r=rig();clip=await r.play();assert(r.hidden());
  r.on=false;pass(.1);assert(!r.hidden());
  if(endsMuted)r.sources[0].onended();
  r.on=true;pass(.1);assert(!r.hidden(),'partly heard');
  if(!endsMuted)r.sources[0].onended();
  assert(!r.hidden());
}
// A recording can end before any frame notices the mute.
r=rig();clip=await r.play();r.on=false;r.sources[0].onended();r.on=true;assert(!r.hidden());

// With the real switches: changing mode, Sound or Effects mid-line.
audio.setDialogue('voice');
for(const [off,on] of [[()=>audio.setMuted(true),()=>audio.setMuted(false)],
  [()=>audio.setVolume('sfx',0),()=>audio.setVolume('sfx',1)],
  [()=>audio.setDialogue('text'),()=>audio.setDialogue('voice')]]){
  r=rig();clip=await r.play();
  const output=()=>!audio.isMuted()&&audio.getVolume('sfx')>0&&audio.getDialogue()!=='text';
  Object.defineProperty(r,'on',{get:output});
  off();pass(.1);on();pass(.1);r.sources[0].onended();
  assert(body.classList.contains('voicesOnly')&&!r.hidden());
}
// Switching between the two voiced modes keeps the marker. CSS alone shows or clears it.
r=rig();clip=await r.play();
audio.setDialogue('both');assert(!body.classList.contains('voicesOnly'));
audio.setDialogue('voice');pass(.1);assert(r.hidden());clip.stop();

// A box that also holds a prompt or choices is never cleared.
r=rig();r.node.textContent=LINE+' Continue';clip=await r.play();assert(!r.hidden());clip.stop();

// With nothing saved, both voices and subtitles are on.
store.clear();
assert.equal((await import('../js/audio.js?fresh')).getDialogue(),'both');

console.log('dialogue modes ok');
