// node tools/road-voice.mjs [--require-all] — Road Story line inventory, readers and playback.
// Every new line requires a recording. --require-all also rejects known gaps.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {roadInventory,tradeInventory,encounterInventory} from './road-lines.mjs';
import {readStory,listenToStory,stopRoadReading} from '../js/eclipse/road-reader.js';
import {createVoice,setSceneVoice,pageReader} from '../js/eclipse/voice.js';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {fakeFrames,pass} from './read-time.mjs';

/* ---------- inventory ---------- */
// Any save field the story code reads must be one the walk varies.
const reads=new Set();
const spy=(o,path='')=>new Proxy(o,{get(target,key){
  if(typeof key!=='string')return target[key];
  const name=path+key,value=target[key];
  reads.add(name);
  return value&&typeof value==='object'?spy(value,name+'.'):value;
}});
const {lines,pages,journal,unplayed,tokens,axes}=roadInventory(spy);
const walked=new Set(['campaign','done','mode','away','line','interlude','errands','errands.posted',
  ...Object.keys(tokens).map(id=>'errands.'+id),...Object.keys(axes),
  'hollow.seen','woods.paid','woods.corvinFled','meadow.comb','meadow.paid','meadow.day']);
assert.deepEqual([...reads].filter(name=>!walked.has(name)),[],'a branch reads a field the walk never varies');

// Every authored sentence in the sources is a line, a journal entry or a control.
const known=[...lines.map(l=>l.text),...journal,...unplayed];
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
for(const path of ['js/eclipse/road-stories.js','js/eclipse/watchers-thread.js']){
  const code=source(path).replace(/^\s*\/\/.*$/gm,'');
  for(const [,,text] of code.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g))
    if(text.includes(' ')&&/[.?!”]\s*$/.test(text))
      assert.ok(known.some(line=>line.includes(text)),path+' has a sentence no save reaches: '+text);
}
const nell=source('js/eclipse/woodland.js').match(/export function nellReply[\s\S]*?\n}/)[0];
const notes=[...nell.matchAll(/return '([^']+)'/g)].map(m=>m[1]);
assert.equal(notes.length,2);
for(const note of notes)assert.ok(lines.some(l=>l.text===note&&l.speaker==='Narrator'),note);

const people=new Set(['Narrator','Pass courier','Reed cutter','Kiln porter','Net mender','Elias']);
for(const l of lines){
  assert.ok(people.has(l.speaker),l.speaker);
  assert.ok(l.route==='story-page'||l.route==='talk'&&l.speaker!=='Narrator');
}
assert.deepEqual([...new Set(lines.map(l=>l.story))].sort(),['bell','ledger','mile','thread']);

/* ---------- recordings ---------- */
// Only these exact lines remain text-only. Fail on stale exceptions too.
const missing=new Set(),recordings=[];
const knownGaps=new Set([
  "“My brother made that answering bell out of river clay. I used to hear it on the road home. Now the wind rings it for an empty house. I can’t decide where it belongs.”",
  "The bell gives a soft knock. Inside the blue cup is a packet from the porter. “For carrying him home.”",
  "Hold it by the string. If you carry it in your palm it can’t sing.",
  "I took the long way home. Made tea for one. When I put my cup back, I heard him. Just once.",
  "I stop the cart under them now. Even with my eyes closed I know which one he made. His always comes in a little late.",
]);
assert.equal(pages.length,27,'journal hints and endings outside the scene list');
const orders=tradeInventory();
assert.equal(orders.length,42);
const encounters=encounterInventory();
assert.equal(encounters.length,39);
const silent=new Set(['meet','child','reason','fight','taunt','mended','after','bargain','tomorrow']);
for(const key of silent)knownGaps.add('quack/'+key);
for(const l of lines.concat(pages,orders,encounters)){
  const narrator=l.speaker==='Narrator';
  const found=Object.entries(narrator?NARRATOR_CUES:CAST_CUES).find(([,c])=>
    c.text===l.text&&(narrator?c.route===l.route:c.speaker===l.speaker));
  if(!found){
    if(l.story==='quack'&&silent.has(l.branch)){
      missing.add('quack/'+l.branch);continue;
    }
    assert.ok(l.story==='bell'&&knownGaps.has(l.text),'no cue: '+l.speaker+' | '+l.text);
    missing.add(l.text);continue;
  }
  const cue=found[1];
  assert.equal(cue.route,l.route);
  if(l.branch==='done'){
    assert.equal(cue.first,'Narrator');
    if(l.text.includes('“'))assert.equal(cue.breaks[0][2],l.speaker);
  }
  if(cue.heading)assert.equal(pageReader(cue.heading,l.text),l.speaker);
  if(narrator&&l.route==='story-page')assert.equal(pageReader('You',l.text),'Narrator');
  const file=new URL('../sounds/voice/'+(narrator?'narrator/':'cast/')+found[0]+'.mp3',import.meta.url);
  assert.ok(statSync(file).size>1024,found[0]);
  recordings.push([l,file.pathname.split('/sounds/voice/')[1]]);
}

assert.deepEqual(missing,knownGaps);
if(process.argv.includes('--require-all'))assert.equal(missing.size,0,'text-only lines remain');

/* ---------- the reader ---------- */
fakeFrames();
const element=()=>({children:[],textContent:'',dataset:{},disabled:false,
  setAttribute(){},focus(){},addEventListener(type,fn){this['on'+type]??=fn},
  contains(child){return this.children.includes(child)},append(child){this.children.push(child)},replaceChildren(){this.children=[]}});
let dialog;
globalThis.document={hidden:false,body:{append(){}},createElement(tag){
  const node=element();
  if(tag!=='dialog')return node;
  const parts={};
  for(const q of ['small','strong','#roadLine','.roadAnswers p','section','.roadWords'])parts[q]=element();
  Object.assign(node,{parts,open:false,isConnected:false,querySelector:q=>parts[q],
    showModal(){this.open=this.isConnected=true},close(){this.open=false},remove(){this.isConnected=false}});
  return dialog=node;
}};
let said=[],muted=false;
setSceneVoice({play(speaker,text){
  if(muted)return null;
  const take={speaker,text,live:true,stopped:false,held:()=>take.live&&!take.stopped,stop(){take.stopped=true}};
  said.push(take);return take;
}});
const page={at:'leanto',speaker:'Pass courier',line:'First line.',actions:[{label:'Yes',next:'kit'}]};
let commits=0,finished=0;
function open(offer={roadStory:'mile'},s=page){
  said=[];commits=finished=0;
  readStory(offer,s,()=>{commits++;return {next:{done:false,hint:'Go.'},reply:'Second line.',reward:''}},
    ()=>{},()=>finished++);
  return {buttons:()=>dialog.parts.section.children,heading:dialog.parts.strong,d:dialog};
}
const click=button=>button.onclick({stopPropagation(){}});
const allHeld=r=>r.buttons().every(b=>b.disabled);
const escape=r=>r.d.oncancel({preventDefault(){}});

let r=open();
assert.deepEqual([said[0].speaker,said[0].text],['Pass courier','First line.']);
pass(30);
assert.ok(allHeld(r),'no answer while the take is playing');
for(const b of r.buttons())click(b);
escape(r);
assert.equal(commits+finished,0);
said[0].live=false;pass(.1);
assert.ok(r.buttons().every(b=>!b.disabled));
click(r.buttons()[0]);
assert.equal(commits,1);
assert.ok(said[0].stopped);
assert.deepEqual([said[1].speaker,said[1].text],['Narrator','Second line.'],'never a heading as the reader');
assert.ok(allHeld(r),'the reply is heard out too');
pass(30);assert.ok(allHeld(r));
said[1].live=false;pass(.1);
click(r.buttons()[0]);
assert.equal(finished,1);assert.ok(said[1].stopped);
click(r.buttons()[0]);
assert.equal(commits+finished,2,'no second reward or finish');

// Muted or missing recordings still give the words time to be read.
muted=true;r=open();
assert.ok(allHeld(r));pass(30);
assert.ok(r.buttons().every(b=>!b.disabled));
muted=false;

// A forced close, or a page torn down around the reader, leaves nothing talking.
r=open();r.d.onclose();assert.ok(said[0].stopped);assert.equal(finished,1);
r=open();r.d.isConnected=false;pass(.1);assert.ok(said[0].stopped);

// An actual encounter waits through the reply even when playback is unavailable.
const hob={title:'Wire under the leaves',villain:'snare'};
r=open(hob,{...page,speaker:'Hob Tallis'});
assert.ok(allHeld(r));
said[0].live=false;pass(30);click(r.buttons()[0]);
assert.equal(said[1].speaker,'Hob Tallis');
assert.ok(allHeld(r));
said[1].live=false;pass(30);click(r.buttons()[0]);assert.equal(finished,1);
muted=true;r=open(hob);assert.ok(allHeld(r));pass(30);
click(r.buttons()[0]);pass(30);click(r.buttons()[0]);assert.equal(finished,1);
muted=false;

// Unrelated callers can still use the immediate reader.
for(const roadStory of [undefined,null,false,'']){
  r=open({title:'Villain',roadStory});
  assert.equal(said.length,0);assert.ok(r.buttons().every(b=>!b.disabled));
  click(r.buttons()[0]);assert.equal(commits,1);assert.equal(said.length,0);
}

/* ---------- the real player ---------- */
const sources=[],asked=[];
const ctx={state:'running',get currentTime(){return performance.now()/1000},
  decodeAudioData:async()=>({duration:60}),
  createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
const settle=async()=>{for(let i=0;i<30;i++)await null;pass(.2)};
let available=true;
setSceneVoice(createVoice(()=>({ctx,bus:{}}),
  async url=>{asked.push(url.pathname.split('/sounds/voice/')[1]);return {ok:available,arrayBuffer:async()=>null}},
  {cues:{courier:{speaker:'Pass courier',text:'First line.'}}}).scope());
r=open();await settle();
assert.deepEqual(asked,['cast/courier.mp3']);
assert.equal(sources.length,1);assert.ok(allHeld(r));
r.d.onclose();assert.ok(sources[0].stopped);
available=false;
setSceneVoice(createVoice(()=>({ctx,bus:{}}),async()=>({ok:false}),
  {cues:{courier:{speaker:'Pass courier',text:'First line.'}}}).scope());
r=open();await settle();pass(30);
assert.ok(r.buttons().every(b=>!b.disabled),'a missing file never traps the player');

// Test the same cast and narrator indexes that the reader and talk panels
// actually call. A valid file is not sufficient if another cue shadows it.
const paths=[];
const player=createVoice(()=>({ctx,bus:{}}),async url=>{
  paths.push(url.pathname.split('/sounds/voice/')[1]);
  return {ok:true,arrayBuffer:async()=>null};
});
for(const [l,path] of recordings){
  const before=sources.length;
  const clip=player.play(l.speaker,l.text);
  assert.ok(clip,path);
  await settle();
  assert.equal(paths.at(-1),path);
  assert.ok(clip.held(),path);
  assert.equal(sources.length,before+1,path);
  clip.stop();
}

// Replay is optional, cannot stack and ends when leaving or folding the card.
const text=pages[0].text;
const card={isConnected:true,closest:q=>q==='article'?{querySelector:()=>({textContent:text})}:null};
let stopped=0;
setSceneVoice({play(name,t){
  assert.equal(name,'Narrator');assert.equal(t,text);
  return {stop(){stopped++},held:()=>true};
}});
listenToStory(card);
assert.equal(card.textContent,'Stop');
listenToStory(card);pass(.1);
assert.equal(card.textContent,'Listen');assert.equal(stopped,1);
listenToStory(card);card.isConnected=false;pass(.1);stopRoadReading();
assert.equal(stopped,2);

console.log('road-voice ok:',lines.length,'scene and follow-up lines,',pages.length,
  'additional journal readings,',orders.length,'shop lines,',encounters.length,'encounter lines,',missing.size,'text-only gaps');
