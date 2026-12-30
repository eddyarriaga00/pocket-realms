// Exercise the same exact-text index as pages, inserts and the trail.
import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {INTRO_LINES} from '../js/eclipse/intro.js';
import {chronicle} from '../js/eclipse/prologue.js';
import {createVoice,narrated} from '../js/eclipse/voice.js';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';

const found=new Set(), cast=new Set(Object.values(CAST_CUES).map(c=>c.text));
const folder='sounds/voice/narrator/';
const cues=Object.entries(NARRATOR_CUES);
assert.deepEqual(readdirSync(folder).filter(f=>f.endsWith('.mp3')).sort(),cues.map(([key])=>key+'.mp3').sort());
const routes=['story-page','subtitle','prop-shot','chronicle'];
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
console.log(cues.length,'narrator clips, both chronicles, route isolation, cancellation, mute and retry passed');
