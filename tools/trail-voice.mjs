// node tools/trail-voice.mjs — each hero's trail takes, and replacing them on installed clients.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {NARRATOR_CUES} from '../js/eclipse/narrator-cues.js';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {createVoice,pageReader} from '../js/eclipse/voice.js';
import {CHILD} from '../js/eclipse/childhood.js';
import {heroIcon} from '../js/eclipse/growth.js';
import {HEROES,initParty} from '../js/party.js';
import {fakeFrames,pass} from './read-time.mjs';

fakeFrames();
globalThis.document={hidden:false};
const tick=async()=>{for(let i=0;i<30;i++)await null};
const row=()=>{const set=new Set();return {set,isConnected:true,classList:{add:n=>set.add(n),remove:n=>set.delete(n)}}};
function rig(load){
  const r={avatar:1,on:true,urls:[],sources:[]};
  const ctx={state:'running',resume:()=>Promise.resolve(),get currentTime(){return performance.now()/1000},
    decodeAudioData:async()=>({duration:8,sampleRate:1000,getChannelData:()=>new Float32Array(8000)}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};r.sources.push(s);return s}};
  r.voice=createVoice(()=>r.on?{ctx,bus:{}}:null,load||(async url=>{
    r.urls.push(url.pathname.split('/sounds/voice/')[1]);return {ok:true,arrayBuffer:async()=>null};
  }),{hero:()=>r.avatar});
  return r;
}

// Only the promise to the cricket needs a portrait. Descriptions are shared.
const trail=Object.entries(CAST_CUES).filter(([stem])=>/^trail[1-6]-/.test(stem));
assert.equal(trail.length,6);
for(const [stem,cue] of trail){
  const id=Number(stem[5]);
  assert.equal(cue.avatar,id,stem);
  for(const avatar of [id,String(id)]){
    const r=rig();r.avatar=avatar;
    const clip=r.voice.subtitle(cue.speaker,cue.text,row());
    assert(clip,stem);
    assert.deepEqual(r.urls,['cast/'+stem+'.mp3']);
    clip.stop();
  }
}

// A missing performance must stay silent, even when another portrait has one.
// Exercise every playable hero against every hero line across all scene routes.
const byText=new Map();
for(const [stem,cue] of Object.entries(CAST_CUES)){
  if(cue.speaker!=='You')continue;
  if(!byText.has(cue.text))byText.set(cue.text,new Map());
  byText.get(cue.text).set(cue.avatar,'cast/'+stem+'.mp3');
}
for(const [text,files] of byText){
  const r=rig();
  for(let id=1;id<=6;id++){
    r.avatar=String(id);
    r.urls.length=0;
    const take=r.voice.play('You',text);
    assert.equal(!!take,files.has(id),text);
    assert.deepEqual(r.urls,files.has(id)?[files.get(id)]:[],text);
    take?.stop();
  }
}

// The scene title stays on screen while the selected hero names the cricket.
const naming=readFileSync(new URL('../js/game.js',import.meta.url),'utf8')
  .match(/childScene\(\[\['meadow','One voice left','([^']+)'/)[1];
assert.equal(pageReader('One voice left',naming),'You');
for(let id=1;id<=6;id++){
  const v=rig();v.avatar=String(id);
  const clip=v.voice.play('You',naming);
  assert.deepEqual(v.urls,['cast/jar-'+HEROES[id].name.toLowerCase()+'.mp3']);
  clip.stop();
}

// The meadow's three cricket lines are takes 0 to 2.
const take=(id,i)=>'trail'+id+'-'+i+([1,6].includes(id)?'-v2':'');
const lines=CHILD.find(b=>b.bugs).pts.map(p=>p[2]);
for(let id=1;id<=6;id++){
  const cue=CAST_CUES[take(id,0)];
  assert.equal(cue.text,lines[0]);assert.equal(cue.first,'Narrator');
  assert.equal(cue.breaks[0][2],'You');
  for(const [i,key] of [[1,'path-stem'],[2,'path-leap']]){
    assert.equal(NARRATOR_CUES[key].text,lines[i]);
    const r=rig();r.avatar=id;
    assert.equal(r.voice.play('You',lines[i]),null);
    assert(r.voice.play('Narrator',lines[i]));assert.deepEqual(r.urls,['narrator/'+key+'.mp3']);
  }
}

// The row follows the clip's own clock, past the text timer and no longer than the take.
let r=rig(),line=row();
let clip=r.voice.subtitle('You',lines[0],line);
await tick();pass(.1);
assert(line.set.has('speaking'));assert.equal(clip.duration,8);
pass(3);assert(clip.held());assert(Math.abs(clip.time-3)<.2);assert.equal(clip.actionTime,clip.time*1.12);
pass(5.1);r.sources[0].onended();
assert(!clip.held());assert.equal(clip.time,8);assert(!line.set.has('speaking'));

// A scene page cuts the subtitle. So does removing its row.
r=rig();r.voice.subtitle('You',lines[0],row());await tick();pass(.1);
const page=r.voice.play('Narrator',lines[1]);await tick();page.held();
assert(r.sources[0].stopped);assert.equal(r.sources.length,2);
r=rig();line=row();r.voice.subtitle('You',lines[0],line);await tick();pass(.1);
line.isConnected=false;pass(.1);assert(r.sources[0].stopped);

// Another journey's hero never reuses the previous hero's decoded take.
r=rig();
for(const id of [1,2,6,1]){
  r.avatar=id;line=row();clip=r.voice.subtitle('You',lines[0],line);await tick();pass(.1);clip.stop();
}
assert.deepEqual(r.urls,[1,2,6].map(id=>'cast/'+take(id,0)+'.mp3'));

// A hero change while a take is loading, or playing, silences it.
for(const loaded of [false,true]){
  let finish;
  r=rig(()=>new Promise(resolve=>finish=()=>resolve({ok:true,arrayBuffer:async()=>null})));
  line=row();clip=r.voice.subtitle('You',lines[0],line);
  if(loaded){finish();await tick();pass(.1);assert.equal(r.sources.length,1)}
  r.avatar=2;
  if(!loaded){finish();await tick()}
  pass(.1);
  assert(!clip.live);assert(!line.set.has('speaking'));
  assert.equal(r.sources.length,loaded?1:0);
  if(loaded)assert(r.sources[0].stopped);
}

// A synthetic save goes through the game's own title, load and boot lines to portrait and take.
const source=name=>readFileSync(new URL('../js/'+name,import.meta.url),'utf8');
const game=source('game.js'),pick=(text,start)=>{
  const found=text.split('\n').find(row=>row.trim().startsWith(start));assert(found,start);return found;
};
const restore=new Function('HEROES','s',pick(source('title.js'),'const hero = d =>')+
  'const journey={avatar:hero(s)},P={look:{avatar:4}};'+
  'Object.assign(P,{'+pick(game,'Object.assign(P, { name: s.name').split('name: s.name, ')[1].replace(/,\s*$/,'')+'});'+
  pick(game,'P.look = { ...P.look, avatar: journey.avatar')+'return P');
const names=['Shibu','Shino','Vivi','Vita','Seren','Fumiriya'];
const blocked=new Function('return {'+pick(game,'onSwap: () =>').trim().replace(/\s*}\);$/,'')+'}')().blocked;
for(let id=1;id<=6;id++){
  assert.equal(HEROES[id].name,names[id-1]);
  assert.equal(heroIcon(id,7),'icons/eclipse/age-7-'+id+'.webp');
  for(const avatar of [id,String(id)]){
    const P=restore(HEROES,{look:{avatar}});
    r=rig();r.avatar=P.look.avatar;
    r.voice.subtitle('You',lines[0],row()).stop();
    assert.deepEqual(r.urls,['cast/'+take(id,0)+'.mp3']);
    // The story party cannot swap this hero out.
    const other=id%6+1;
    assert.equal(initParty({P,blocked,toast(){},sfx(){}}).swap(other),false);
    assert.equal(Number(P.look.avatar),id);
  }
}
assert.equal(restore(HEROES,{}).look.avatar,1);

// A very fast catch still owes the third line while the second is sounding.
{
  const start=game.indexOf('      if(k.remark){'),end=game.indexOf('      // Let the last catch',start);
  assert(start>0&&end>start);
  const dispatch=new Function('k','CH','chat','c',game.slice(start,end));
  const r=rig(),k={remark:lines[2],t:5.2,dur:5.1};
  const step=()=>dispatch(k,{voice:r.voice},(speaker,text)=>r.voice.subtitle(speaker,text,row()),{i:3});
  r.voice.subtitle('Narrator',lines[1],row());await tick();pass(.1);
  step();assert.equal(k.t,k.dur);assert.equal(k.remark,lines[2]);assert(!k.clip);
  r.sources[0].onended();step();await tick();pass(.1);step();
  assert(k.clip.live);assert.equal(k.remark,null);
  assert.deepEqual(r.urls,['narrator/path-stem.mp3','narrator/path-leap.mp3']);
  k.clip.stop();
}

// Missing, unreadable or muted takes leave the text alone. No other hero stands in.
for(const id of [1,2,6]){
  const asked=[];
  r=rig(async url=>{asked.push(url.pathname.split('/').pop());return {ok:false}});r.avatar=id;
  line=row();clip=r.voice.subtitle('You',lines[0],line);await tick();pass(.1);
  assert(!clip.held());assert.equal(clip.time,null);assert.equal(r.sources.length,0);
  assert.deepEqual(asked,[take(id,0)+'.mp3']);assert(!line.set.has('speaking'));
}
r=rig();r.on=false;assert.equal(r.voice.subtitle('You',lines[0],row()),undefined);
for(const avatar of [undefined,0,7]){r=rig();r.avatar=avatar;assert.equal(r.voice.subtitle('You',lines[0],row()),undefined)}

// Run the real service worker against a warm cache holding the old takes.
const origin='https://game.test',root=origin+'/play/sounds/voice/cast/';
const store=new Map(),net={offline:false,status:200,seen:[],body:'new'};
const href=key=>typeof key==='string'?key:key.url;
const bare=key=>href(key).split('?')[0];
const find=(key,o)=>[...store.keys()].filter(k=>o?.ignoreSearch?bare(k)===bare(key):k===href(key));
const cache={
  match:async(key,o)=>store.get(find(key,o)[0])?.clone(),
  keys:async(key,o)=>(key?find(key,o):[...store.keys()]).map(k=>new Request(k)),
  put:async(key,response)=>{store.set(href(key),response)},
  delete:async key=>store.delete(href(key))
};
const handlers={};
const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const run=code=>vm.runInNewContext(code,{
  self:{location:{origin},clients:{claim(){}},addEventListener:(type,fn)=>handlers[type]=fn},
  caches:{keys:async()=>[],open:async()=>cache,match:cache.match},URL,Response,setTimeout,
  fetch:async(req,options)=>{
    if(net.offline)throw new TypeError('offline');
    net.seen.push([req.url,options?.cache]);
    return new Response(net.body,{status:net.status});
  }
});
run(worker);
async function get(stem){
  let answer;const writes=[];
  handlers.fetch({request:new Request(root+stem+'.mp3'),respondWith:p=>answer=p,waitUntil:p=>writes.push(p)});
  const response=await answer;await Promise.all(writes);
  return response.ok?response.text():response.status;
}
const replaced=[1,6].map(id=>take(id,0));
const kept=['hero1-34','hero2-34'];
for(const stem of replaced){
  assert(CAST_CUES[stem],stem);
  const stale=stem.slice(0,-3);
  assert(!CAST_CUES[stale]);
  store.set(root+stale+'.mp3',new Response('old'));
}
for(const stem of kept)store.set(root+stem+'.mp3',new Response('old'));

// The same URL used to contain a hero reading stage directions.
store.set(root+take(1,0)+'.mp3?speech=233',new Response('wrong speaker'));
// Even before activation, a stale recording cannot stand in for a new one.
net.offline=true;
await assert.rejects(get(take(1,0)),/offline/);
net.offline=false;
net.status=503;assert.equal(await get(take(1,0)),503);
net.status=200;net.seen.length=0;
for(const stem of replaced)assert.equal(await get(stem),'new');
assert.equal(net.seen.length,replaced.length);
let activated;
handlers.activate({waitUntil:p=>activated=p});
await activated;
assert.equal(store.size,replaced.length+kept.length);
net.offline=true;
for(const stem of replaced)assert.equal(await get(stem),'new',stem);
for(const stem of kept)assert.equal(await get(stem),'old',stem);

// Old speech stays available offline. Replace just the played take on reconnect.
net.offline=false;
assert.equal(await get(kept[0]),'new');
assert.equal(net.seen.at(-1)[1],'no-cache');
assert(!store.has(root+kept[0]+'.mp3'));
net.offline=true;
assert.equal(await get(kept[0]),'new');
assert.equal(await get(kept[1]),'old');

// A fetch refused before the worker sees it still finds the new take.
const prior=globalThis.fetch;
globalThis.fetch=async()=>{throw new TypeError('offline')};
globalThis.caches={match:(key,o)=>cache.match(origin+'/play'+key.slice(key.indexOf('/sounds/')),o)};
try{
  const played=[];
  const ctx={state:'running',currentTime:0,decodeAudioData:async bytes=>{played.push(Buffer.from(bytes).toString());return {duration:1,sampleRate:1000}},
    createBufferSource:()=>({connect(){},disconnect(){},start(){},stop(){}})};
  const voice=createVoice(()=>({ctx,bus:{}}),undefined,{hero:()=>6});
  voice.play('You',lines[0]);await new Promise(setImmediate);
  assert.deepEqual(played,['new']);
}finally{globalThis.fetch=prior;delete globalThis.caches}
console.log('trail-voice ok');
