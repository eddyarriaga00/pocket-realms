// node tools/speech-taps.mjs — mashed taps never bank, overlap or leave a line behind.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createVoice} from '../js/eclipse/voice.js';
import {pressGuard,readingGate} from '../js/eclipse/reading.js';

const source=path=>readFileSync(new URL('../js/'+path,import.meta.url),'utf8');
const cut=(text,from,to)=>{const a=text.indexOf(from),b=text.indexOf(to,a);assert(a>=0&&b>a,from);return text.slice(a,b)};
const tick=async()=>{for(let i=0;i<30;i++)await null};
globalThis.document={hidden:false};

// A press begun on a held page is swallowed on release, once.
const heard={};let open=false;
pressGuard({addEventListener:(type,fn)=>heard[type]=fn},()=>open);
const click=(detail=1)=>{let blocked=false;heard.click({detail,preventDefault(){},stopImmediatePropagation(){blocked=true}});return blocked};
heard.pointerdown({});open=true;assert(click());heard.pointerdown({});assert(!click(),'the next press is fresh');
heard.pointerdown({});assert(!click());
open=false;heard.pointerdown({});assert(!click(0),'keyboard and assistive clicks keep their own gate');
// A second finger, before or after it lifts or cancels, cannot clear the first one's block.
open=false;heard.pointerdown({pointerId:1,isPrimary:true});open=true;
heard.pointerdown({pointerId:2,isPrimary:false});heard.pointercancel?.({pointerId:2});
assert(click());assert(click(),'whichever click lands first');
// Nor can a fresh first finger launder a second one pressed during speech.
heard.pointerdown({pointerId:3,isPrimary:true});open=false;heard.pointerdown({pointerId:4,isPrimary:false});open=true;assert(click());

// The chronicle: a press during the reveal may finish the words, never turn the page.
let shown=1,turned=false;const page={};
new Function('pressGuard','d','ready','shown','words',
  'return '+cut(source('eclipse/intro.js'),'pressGuard(d,','back.onclick').replace('shown<words.length','shown()<words.length'))
  (pressGuard,{addEventListener:(type,fn)=>page[type]=fn},()=>turned,()=>shown,{length:3});
const tap=(hit='')=>{let blocked=false;page.click({detail:1,target:{closest:s=>s===hit},
  preventDefault(){},stopImmediatePropagation(){blocked=true}});return blocked};
page.pointerdown({});assert(!tap(),'reveals the words');assert(tap('.ch-back'));assert(!tap('.ch-skip'));
shown=3;turned=true;assert(tap(),'released after reveal and playback');
page.pointerdown({});assert(!tap());
for(const path of ['eclipse/conversations.js','eclipse/road-reader.js','eclipse/intro.js'])assert.match(source(path),/pressGuard\(d,/,path);

// Mashing a loading or playing page starts nothing more. A late load never follows a transition.
const sources=[],loads=[];let on=true;
const ctx={state:'running',currentTime:0,decodeAudioData:async()=>({duration:5}),
  createBufferSource(){const s={connect(){},disconnect(){},start(){s.started=true},stop(){s.stopped=true}};sources.push(s);return s}};
const cues={a:{speaker:'Elias',text:'First.'},b:{speaker:'Elias',text:'Second.'}};
const voice=createVoice(()=>on?{ctx,bus:{}}:null,()=>new Promise(done=>loads.push(()=>done({ok:true,arrayBuffer:async()=>null}))),{cues});
let text='First.';
const gate=readingGate(()=>text,()=>true,()=>{});
const first=voice.play('Elias',text);gate.hold=first.held;
for(let i=0;i<40;i++)assert.equal(gate.check(.1),false);
assert.equal(loads.length,1);assert.equal(sources.length,0);
text='Second.';gate.restart();const second=voice.play('Elias',text);gate.hold=second.held;
loads[0]();await tick();first.held();second.held();assert.equal(sources.length,0,'the stale line stays silent');
loads[1]();await tick();for(let i=0;i<40;i++)assert.equal(gate.check(.1),false);
assert.equal(sources.length,1);assert(sources[0].started&&!sources[0].stopped);
sources[0].onended();assert(gate.check(9));
// Muted pages and missing takes still move on.
on=false;assert.equal(voice.play('Elias','First.'),null);on=true;assert.equal(voice.play('Elias','Unrecorded.'),null);

// A mixed take hands over by speaker, survives leaving the app, and stops cleanly on a transition.
const mixed={m:{speaker:'Elias',text:'Quiet falls. “Home.”',first:'Narrator',breaks:[[2,'“Home','Elias']]},b:cues.b};
const before=sources.length,mark={},heading={textContent:'The porch',firstChild:mark};
let now=0;const real=globalThis.performance;globalThis.performance={now:()=>now+=50};
const handoff=createVoice(()=>({ctx,bus:{}}),async()=>({ok:true,arrayBuffer:async()=>null}),{cues:mixed});
const take=handoff.play('Elias',mixed.m.text);
const line=handoff.scope().play('Elias',mixed.m.text,null,heading);assert(!take.live);
await tick();line.held();assert.equal(heading.textContent,'Narrator');
document.hidden=true;ctx.state='suspended';
for(let i=0;i<100;i++)assert(line.held(),'held while away');
document.hidden=false;ctx.state='running';ctx.currentTime+=3;assert(line.held());
assert.equal(heading.textContent,'Elias');assert.equal(sources.length,before+1,'resumes the same take');
const next=handoff.scope().play('Elias','Second.',null,heading);
assert(!line.live&&sources.at(-1).stopped);assert.equal(heading.textContent,'The porch');
next.stop();globalThis.performance=real;

// The childhood table: a new or silent caption ends the old take and frees the buttons.
const clips=[],classes=new Set(),foot={inert:false,append(){},replaceChildren(){}};
const part={textContent:''},node={classList:{add:n=>classes.add(n),remove:n=>classes.delete(n)},isConnected:true,
  querySelector:s=>s==='.cg-foot'?foot:part,remove(){}};
let silent=false;
const sheet=new Function('document','sceneVoice','requestAnimationFrame','addEventListener','removeEventListener',
  cut(source('eclipse/childhood.js'),'function sheet(title,who){','// Only used if the full outdoor post')+'return sheet')(
  {getElementById:()=>null,createElement:()=>node,body:{appendChild(){}}},
  ()=>({play:()=>{if(silent)return null;const c={live:true,held:()=>c.live,stop(){c.live=false}};clips.push(c);return c}}),()=>{},()=>{},()=>{});
const table=sheet('Table','Elias');
table.say('First.');assert(foot.inert&&table.reading());
silent=true;table.say('Second.');
assert(!clips[0].live&&!foot.inert&&!table.reading()&&!classes.has('reading'));
silent=false;table.say('Third.');table.say('','');assert(!clips[1].live&&!foot.inert);

// A resident's line is not cut by another tap. Alarms and silence never wait.
const guard=new Function('ROOM','a','hearthClip','renderUsePrompt','renderQuest',
  'let useMoreT;'+cut(source('game.js'),'if(ROOM.chapter&&(a.resident||a.job)){','if(a.act?.find){'));
for(const [clip,alarm,spoken] of [[{live:true},false,0],[{live:true},true,1],[{live:false},false,1],[undefined,false,1]]){
  let said=0;
  guard({chapter:true,house:{alarm},speak:()=>said++},{resident:true},clip,()=>{},()=>{});
  assert.equal(said,spoken);
}
console.log('speech-taps ok');
