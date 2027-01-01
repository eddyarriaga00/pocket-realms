// node tools/road-voice.mjs [--require-all] — Road Story line inventory, readers and playback.
// Always strict, including every selectable hero.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {roadInventory,tradeInventory,encounterInventory} from './road-lines.mjs';
import {readStory,listenToStory,stopRoadReading} from '../js/eclipse/road-reader.js';
import {createVoice,setSceneVoice,pageReader} from '../js/eclipse/voice.js';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {byId,choose,scene} from '../js/eclipse/villains.js';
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

const people=new Set(['You','Narrator','Pass courier','Reed cutter','Kiln porter','Net mender','Elias']);
for(const l of lines){
  assert.ok(people.has(l.speaker),l.speaker);
  assert.ok(l.route==='story-page'||l.route==='talk'&&l.speaker!=='Narrator');
}
assert.deepEqual([...new Set(lines.map(l=>l.story))].sort(),['bell','ledger','mile','thread']);

/* ---------- recordings ---------- */
const recordings=[];
assert.equal(pages.length,26,'journal readings outside the scenes (the home ending also plays at the cups)');
const orders=tradeInventory();
assert.equal(orders.length,42);
const encounters=encounterInventory();
assert.equal(encounters.length,39);
for(const l of lines.concat(pages,orders,encounters)){
  const narrator=l.speaker==='Narrator';
  // These are complete, verbatim performances reprised in a new setting.
  const recalled=
    l.story==='quack'&&['meet','child','mended','bargain'].includes(l.branch)||
    l.story==='bell'&&l.speaker==='Kiln porter'&&l.text.includes('foundry');
  const reprise=l.speaker==='You'?'hero-reply':recalled?'subtitle':l.route;
  for(const avatar of l.speaker==='You'?[1,2,3,4,5,6]:[undefined]){
    const found=Object.entries(narrator?NARRATOR_CUES:CAST_CUES).find(([,c])=>
      c.text===l.text&&(narrator?c.route===l.route:c.speaker===l.speaker&&c.avatar===avatar));
    assert.ok(found,'no cue: '+l.speaker+' '+(avatar||'')+' | '+l.text);
    const cue=found[1];
    assert.equal(cue.route,reprise);
    if(l.branch==='done'){
      assert.equal(cue.first,'Narrator');
      if(l.text.includes('“'))assert.equal(cue.breaks[0][2],l.speaker);
    }
    if(cue.heading)assert.equal(pageReader(cue.heading,l.text),l.speaker);
    if(narrator&&l.route==='story-page')assert.equal(pageReader('You',l.text),'Narrator');
    const file=new URL('../sounds/voice/'+(narrator?'narrator/':'cast/')+found[0]+'.mp3',import.meta.url);
    assert.ok(statSync(file).size>1024,found[0]);
    recordings.push([{...l,avatar},file.pathname.split('/sounds/voice/')[1]]);
  }
}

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

// Check the actual page and commit path. A journal caption must never borrow
// the warning voice, and a traveler must never speak for Ansel or the hero.
const v=byId('quack'),offer={title:v.title,villain:v.id,signs:v.signs};
const start=()=>({campaign:true,age:18,done:true,step:20});
function encounter(save,day,who,key,reply,inv={}){
  said=[];
  const s=scene(save,v.id,day);
  let done=0;
  readStory(offer,s,k=>{
    const answer=choose(save,v.id,k,day,inv);
    done++;
    return {...answer,next:{done:true},reward:'',heading:answer.short?v.name:v.voices[k==='thanks'?'after':k]||v.name};
  },()=>{},()=>{});
  const buttons=dialog.parts.section.children;
  assert.equal(said[0].speaker,who);
  assert.equal(said[0].text,s.line);
  if(key){
    const b=buttons[s.actions.findIndex(a=>a.next===key)];
    click(b);assert.equal(done,0);
    said[0].live=false;pass(30);click(b);click(b);
    assert.equal(done,1);
    assert.equal(said[1].speaker,reply);
    assert.equal(said[1].text,dialog.parts['#roadLine'].textContent);
    assert.ok(dialog.parts.section.children.every(b=>b.disabled));
  }
  dialog.onclose();assert.ok(said.at(-1).stopped);
}
const tested=start(),endorsed=start();
encounter({campaign:true,away:true,age:12,step:5},5,'Net mender','report','Narrator');
encounter(start(),5,'Reed cutter','reason','Narrator');
encounter(start(),5,'Reed cutter','fight','You');
encounter(tested,5,'Reed cutter','reason','You',{tonic:1});
encounter(structuredClone(tested),5,'You');
encounter(tested,6,'Reed cutter','thanks','You');
encounter(structuredClone(tested),7,'You');
assert.equal(choose(tested,v.id,'thanks',7),null);
encounter(endorsed,5,'Reed cutter','cut','Narrator');
encounter(structuredClone(endorsed),6,'Pass courier','repay','Narrator',{coin:35});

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
let hero;
const player=createVoice(()=>({ctx,bus:{}}),async url=>{
  paths.push(url.pathname.split('/sounds/voice/')[1]);
  return {ok:true,arrayBuffer:async()=>null};
},{hero:()=>hero});
for(const [l,path] of recordings){
  hero=l.avatar;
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
  'additional journal readings,',orders.length,'shop lines,',encounters.length,'encounter lines,',recordings.length,'playback checks, no gaps');
