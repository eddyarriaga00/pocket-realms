// Exercise the same exact-text index as pages, inserts and the trail.
import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {INTRO_LINES} from '../js/eclipse/intro.js';
import {chronicle} from '../js/eclipse/prologue.js';
import {createVoice,narrated,pageReader} from '../js/eclipse/voice.js';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';

import {chapterReading,heardChapters} from '../js/eclipse/chapter-readings.js';
import {CHILD,supperPages} from '../js/eclipse/childhood.js';

const found=new Set(), cast=new Set(Object.values(CAST_CUES).map(c=>c.text));
const folder='sounds/voice/narrator/';
const cues=Object.entries(NARRATOR_CUES);
assert.deepEqual(readdirSync(folder).filter(f=>f.endsWith('.mp3')).sort(),cues.map(([key])=>key+'.mp3').sort());
const routes=['story-page','subtitle','prop-shot','chronicle','chapter'];
for(const [key,{route,text}] of cues){
  assert.match(key,/^[a-z0-9-]+$/);
  assert.ok(statSync(folder+key+'.mp3').size>4000,key);
  assert.ok(routes.includes(route)&&text.trim()&&!found.has(text),key);
  assert.ok(!cast.has(text),'A narrator take would replace a cast recording at '+key);
  found.add(text);
  for(const which of routes)assert.equal(narrated(which,text),which===route);
  assert.equal(narrated(route,text+'!'),false);
}
for(const route of routes)assert.ok(cues.some(([,c])=>c.route===route));
const pages=[...INTRO_LINES,...chronicle.map(row=>row[3])];
assert.equal(pages.length,12);
assert.deepEqual(cues.filter(([,cue])=>cue.route==='chronicle').map(([,cue])=>cue.text),pages);

// The two optional gestures can occur independently, in either slot.
const tea=CHILD.find(b=>b.age===7&&b.mid==='tea');
for(const turnedCup of [false,true])for(const sharedDaikon of [false,true]){
  const [,title,words]=supperPages(tea.lines,7,{turnedCup,sharedDaikon})[0];
  assert.equal(title,'At the table');
  if(!turnedCup){
    assert.equal(pageReader(title,words),'Narrator');
    assert.equal(words,NARRATOR_CUES[sharedDaikon?'shared-slice':'smooth-rim'].text);
  }else{
    const cue=CAST_CUES[sharedDaikon?'supper-both':'supper-chip'];
    assert.equal(pageReader(title,words),'Elias');
    assert.equal(words,cue.text);
    assert.deepEqual([cue.first,...cue.breaks.map(b=>b[2])],
      sharedDaikon?['Narrator','Elias','Narrator']:['Narrator','Elias']);
  }
}

// Select each take from the same old-save and new-choice fields the game reads.
const heard=new Set();
function opening(n,option,save){
  const page=chapterReading(n,JSON.parse(JSON.stringify(save)));
  const stem='chapter-'+n+(option?'-'+option:'');
  const key=NARRATOR_CUES[stem+'-v2']?stem+'-v2':stem;
  assert.equal(page.text,NARRATOR_CUES[key].text);
  assert.ok(narrated('chapter',page.text));
  assert.ok(page.title&&page.sub);
  heard.add(key);
}
for(let n=1;n<=6;n++)opening(n,null,{});
for(const {title,sub,n} of CHILD.filter(b=>b.kind==='card')){
  assert.deepEqual([chapterReading(n).title,chapterReading(n).sub],[title,sub]);
}
for(const [n,key,values] of [[2,'tin',['tin','mother']],[4,'lastSupper',['rag','stool']]])
  for(const v of values)opening(n,v,{child:{said:{[key]:v}}});
opening(3,'echo',{child:{said:{drewHunter:true,stillHand:true}}});
opening(3,'quiet',{child:{said:{stillHand:true}}});
for(const farewell of ['wick','wrist'])opening(5,farewell,{seen:{farewell}});
for(const response of ['help','warn','search','freeze'])opening(6,response,{household:{response}});
opening(5,null,{seen:{farewell:true}});
assert.equal(heard.size,cues.filter(([,c])=>c.route==='chapter').length);

const storm={campaign:true,edition:1,step:0,dawn:{intro:1}};
assert.deepEqual(heardChapters(storm,CHILD),[4]);
assert.deepEqual(heardChapters({...storm,child:{beat:1}},CHILD),[1]);
assert.deepEqual(heardChapters({...storm,step:2,child:{done:true},seen:{farewell:'wick'},chapterDue:5},CHILD),[1,2,3,4]);
assert.deepEqual(heardChapters({...storm,step:4,child:{done:true}},CHILD),[1,2,3,4,5,6]);
assert.deepEqual(heardChapters({...storm,step:4},CHILD),[4,5,6]);

// No download on a mute, a script change or an unrelated speaker.
// Finish, lose a page during loading, and retry after an offline miss.
globalThis.document={hidden:false};
let on=false,missing=false,urls=[],sources=[];
const ctx={state:'running',currentTime:0,decodeAudioData:async()=>({duration:14}),
  createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
const voice=createVoice(()=>on?{ctx,bus:{}}:null,async url=>{
  urls.push(url.pathname.split('/').pop());
  return {ok:!missing,arrayBuffer:async()=>null};
});
const tick=()=>new Promise(r=>setImmediate(r));
const play=i=>voice.scope().play('Narrator',pages[i]);
assert.equal(play(0),null);
on=true;
assert.equal(voice.play('Elias',pages[0]),null);
assert.equal(voice.play('Narrator',pages[0]+'!'),null);
assert.deepEqual(urls,[]);
const first=play(0);
await tick();assert.ok(first.held());
assert.equal(voice.motion().speaker,'Narrator');
assert.equal(voice.subtitle('Narrator',pages[1],{isConnected:true}),undefined);
sources[0].onended();assert.equal(first.held(),false);
assert.ok(!voice.busy());
const cancelled=play(1);cancelled.stop();await tick();
assert.equal(cancelled.held(),false);assert.equal(sources.length,1);
missing=true;
const failed=play(2);await tick();assert.equal(failed.held(),false);
missing=false;
const retry=play(2);await tick();assert.ok(retry.held());
on=false;assert.equal(retry.held(),false);assert.ok(sources[1].stopped);
assert.deepEqual(urls,['opening-1.mp3','opening-2.mp3','opening-3.mp3','opening-3.mp3']);
// The rail introduction: a new narrator take for page 1, then Elias speaks for himself.
const rail=CHILD.find(b=>b.mare&&b.title==='Kasumi');
const spoken=[];
const reader=createVoice(()=>({ctx:{decodeAudioData:async()=>null},bus:{}}),async url=>{
  spoken.push(url.pathname.split('/sounds/voice/')[1]);
  return {ok:false};
});
assert.equal(rail.lines.length,3);
for(const [,heading,text] of rail.lines)reader.play(pageReader(heading,text),text);
assert.deepEqual(spoken,['narrator/kasumi-rail.mp3','elias/flat.mp3','elias/trough.mp3']);

// On a slow connection the opening can start after the short-bark deadline.
// Never wait indefinitely, and never play a timed-out take over the next page.
const clock=globalThis.performance;
try{
  let now=0,resolve;
  globalThis.performance={now:()=>now};
  const slow=createVoice(()=>({ctx,bus:{}}),()=>new Promise(done=>{resolve=()=>done({ok:true,arrayBuffer:async()=>null})}));
  const clip=slow.play('Narrator',pages[0]);
  for(let i=0;i<45;i++){now+=100;assert.ok(clip.held())}
  const before=sources.length;
  resolve();await tick();assert.ok(clip.held());assert.equal(sources.length,before+1);
  clip.stop();
  const late=slow.play('Narrator',chapterReading(1).text);
  for(let i=0;i<80;i++){now+=100;late.held()}
  resolve();await tick();assert.equal(late.held(),false);assert.equal(sources.length,before+1);
}finally{globalThis.performance=clock}
console.log(cues.length,'narrator clips, both chronicles, route isolation, cancellation, mute and retry passed');
