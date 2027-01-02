// node tools/chapter-story-triggers.mjs — Chapter One and Two triggers, run from the game's own code.
// Walking call, roadside look, ferry stop, added conversation page, last knock and
// chapter card. Subtitles and the card are also run in the three dialogue settings.
// Audio decoding is stood in for, so this proves which file starts, not what it says.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createVoice} from '../js/eclipse/voice.js';
import {CHILD,postCall,bannerChoices} from '../js/eclipse/childhood.js';
import {createChapterCard} from '../js/eclipse/chapter-card.js';
import {chapterReading} from '../js/eclipse/chapter-readings.js';
import {storyChat,element,cut} from './story-chat.mjs';

const frames=[];
globalThis.requestAnimationFrame=fn=>frames.push(fn);
globalThis.document={hidden:false,addEventListener(){}};
const settle=async()=>{for(let i=0;i<20;i++)await null;for(const fn of frames.splice(0))fn(performance.now())};

// mode is the Dialogue setting: 'both', 'voice' (Voices only) or 'text' (Subtitles only).
function rig(mode='both'){
  const started=[],asked=[];
  const ctx={state:'running',currentTime:0,decodeAudioData:async bytes=>({duration:60,bytes}),
    createBufferSource(){const s={connect(){},disconnect(){},stop(){},start(){started.push(s.buffer.bytes)}};return s}};
  const voice=createVoice(()=>mode==='text'?null:{ctx,bus:{}},async url=>{
    const name=url.pathname.split('/sounds/voice/')[1],bytes=readFileSync(url);
    asked.push(name);
    return {ok:true,arrayBuffer:async()=>bytes};
  },{hero:()=>1});
  return {voice,started,asked,...storyChat(()=>voice.scope())};
}
// Run one of game.js's functions. Anything a fixture doesn't name does nothing.
function run(source,name,env){
  const quiet=()=>{};
  const scope=new Proxy(env,{has:(_,key)=>typeof key==='string'&&key!=='__source'&&(key in env||!(key in globalThis)),
    get:(target,key)=>typeof key==='symbol'?undefined:key in target?target[key]:quiet});
  return new Function('__scope','with(__scope){'+source+'return '+name+'}')(scope);
}
const T=16,at=([x,y])=>({x:x*T,y:y*T,stats:{lostForest:{child:{said:{},seen:{}}}}});
const beat=title=>{const b=CHILD.find(b=>b.title===title);assert(b,title);return b};

// A subtitle in each setting: both voiced settings start the take and mark the words
// for css/options.css to hide; Subtitles only loads nothing and leaves them alone.
async function subtitle(label,fire,speaker,text,take){
  for(const mode of ['both','voice','text']){
    const r=rig(mode);
    fire(r);
    const row=r.rows.at(-1),where=label+' · '+mode;
    assert(row,where);
    assert.equal(row.querySelector('b').textContent,speaker,where);
    const words=row.querySelector('span');
    assert.equal(words.textContent,text,where);
    await settle();await settle();
    assert.deepEqual(r.asked,mode==='text'?[]:[take],where);
    assert.equal(r.started.length,mode==='text'?0:1,where);
    assert.equal(words.names.has('voiceSpoken'),mode!=='text',where);
  }
}
const css=readFileSync(new URL('../css/options.css',import.meta.url),'utf8');
assert.match(css,/body\.voicesOnly \.voiceSpoken/);

/* ---------- walking: the timed call on the road ---------- */
const meadow=beat('Home from the meadow');
const sayBlock='function walk(){'+cut('  if(b.say){','  if(CH.par)for(const q of CH.par)')+'}';
await subtitle('walking call',r=>{
  const c={said:{},seen:{}};
  const P={x:455*T,y:207*T,stats:{lostForest:{child:c}}};
  const CH={t:meadow.say[0][0],sayI:0,voice:r.voice.scope(meadow)};
  run(sayBlock,'walk',{b:meadow,CH,P,T,dt:0,Math,postCall,chat:r.chat})();
},'Elias',meadow.say[0][1],'cast/road-trail-7.mp3');

/* ---------- optional look ---------- */
const lantern=beat('Follow Elias to the lamp');
const look=(b,index,r,env={})=>{
  const L=b.look[index],P=at(L),CH={look:index,atGoal:0};
  run(cut('function childUse(handsDone){','function turnHome('),'childUse',{
    CH,P,T,document:{getElementById:()=>null},childBeat:()=>b,childHold:()=>null,lacing:()=>false,childReady:()=>true,
    trailReading:r.trailReading,chat:r.chat,bannerChoices,...env})();
};
await subtitle('woodpile',r=>look(lantern,0,r),'Narrator',lantern.look[0][3],'narrator/split-logs.mp3');

/* ---------- the ferry stop never reads its own road line ---------- */
const ride=beat('Kasumi · Water at the sea');
function rein(index){
  const said=[],shore=[];
  const P={...at(ride.pts[index]),riding:true};
  P.stats.lostForest.child.i=index;
  run(cut('function childUse(handsDone){','function turnHome('),'childUse',{
    CH:{},P,T,Math,document:{getElementById:()=>null},childBeat:()=>ride,childHold:()=>null,lacing:()=>false,childReady:()=>true,
    childReady:()=>true,earlyTrail:()=>false,shoreScene:()=>shore.push(index),
    trailReading:(who,text)=>said.push(text),childScene:()=>{},childNext:()=>{}})();
  return {said,shore};
}
assert.deepEqual(rein(1),{said:[ride.pts[1][2]],shore:[]});
assert.deepEqual(rein(ride.shore.at),{said:[],shore:[ride.shore.at]});

/* ---------- pages: which heading and words each trigger hands to the scene ---------- */
const morning=beat('The fourth morning · One real voice');
function conversation(said){
  let pages;
  run(cut('function childConversation(','/* Actions the player times by hand'),'childConversation',{
    CH:{},P:{stats:{lostForest:{}}},T,Math,earlyTrail:()=>false,foundBird:()=>false,
    childScene:lines=>{pages=lines}})(morning,{said});
  return pages.map(row=>row.slice(1));
}
const STILL='The baby has gone quiet. His eyes follow the toe of your boot.';
assert.deepEqual(conversation({}),morning.lines.map(row=>row.slice(1)));
assert.deepEqual(conversation({stillHand:true}).at(-1),['Narrator',STILL]);
const knock=[];
run(cut('function lastKnock(','function lostAtNight'),'lastKnock',{
  CH:{},P:{stats:{lostForest:{}}},T,Math,earlyTrail:()=>false,
  childScene:(lines,choices,done)=>{knock.push(...lines);if(choices)done('still')}})({said:{}});
assert.deepEqual(knock.map(row=>row[1]),['The second bolt','At the door','Behind the door','Elias']);

/* ---------- chapter card ---------- */
for(const mode of ['both','voice','text'])for(const n of [1,2]){
  const r=rig(mode),words=chapterReading(n,{child:{said:{}}});
  const parts={},body=element();
  const page=Object.assign(element(),{scrollHeight:0,clientHeight:0});
  const node=Object.assign(element(),{remove(){},setAttribute(){},querySelector:s=>s==='p'?page:parts[s]??=element()});
  createChapterCard({reading:chapterReading,voice:()=>r.voice.scope(),visible:()=>true,gentle:()=>true,
    doc:{createElement:()=>node,body:Object.assign(body,{appendChild(){}})},
    frame:fn=>frames.push(fn)}).show(n,{child:{said:{}}},()=>{});
  await settle();await settle();await settle();
  assert.equal(page.textContent,words.text);
  assert.deepEqual(r.asked,mode==='text'?[]:['narrator/chapter-'+n+'.mp3'],mode);
  assert.equal(r.started.length,mode==='text'?0:1,mode);
  assert.equal(page.names.has('voiceSpoken'),mode!=='text',mode);
}
console.log('chapter-story-triggers ok');
