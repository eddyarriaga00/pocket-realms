// node tools/cast-voice.mjs — supplied cast recordings: choosing, fallback and the quest cinematic.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {createVoice,pageReader,validCast,voiceLevel,voiceName,VOICE_LINES} from '../js/eclipse/voice.js';
import {CHILD} from '../js/eclipse/childhood.js';
import {lineSeconds} from '../js/line-time.js';
import {fakeFrames,pass} from './read-time.mjs';

const latch=CHILD.find(b=>b.leadHome).lines[0][2];
for(let id=1;id<=6;id++){
  const take=CAST_CUES['h'+id+'-latch'];
  assert.equal(take.text,latch);
  assert.equal(take.first,'Narrator');
  assert.equal(take.breaks[0][1],CAST_CUES['h'+id+'-invite'].text.slice(0,7));
  assert.equal(take.breaks[0][2],'You');
}

// Every entry must be playable and unambiguous.
const taken=new Set();
for(const [stem,cue] of Object.entries(CAST_CUES)){
  assert(validCast(stem,cue),stem);
  assert(!voiceName(cue.speaker,cue.text),stem+' repeats an Elias recording');
  const key=JSON.stringify([cue.speaker,cue.avatar,cue.text]);
  assert(!taken.has(key),stem+' repeats another cue');taken.add(key);
  let last=0,when=0;
  for(const [seconds,words] of cue.breaks||[]){
    assert(Number.isFinite(seconds)&&seconds>when&&cue.text.indexOf(words)>last,stem+' breaks');last=cue.text.indexOf(words);when=seconds;
  }
  const file=new URL('../sounds/voice/cast/'+stem+'.mp3',import.meta.url);
  assert(existsSync(file)&&readFileSync(file).length>1024,stem+' has no audio');
}
for(const [stem,cue] of [['../x',{speaker:'Leo',text:'a'}],['Upper',{speaker:'Leo',text:'a'}],
  ['you',{speaker:'You',text:'a'}],['seven',{speaker:'You',text:'a',avatar:7}],['npc',{speaker:'Leo',text:'a',avatar:1}]])
  assert(!validCast(stem,cue),stem);

fakeFrames();
globalThis.document={hidden:false,createElement:()=>({classList:{add(){}},hidden:false})};
const tick=async()=>{for(let i=0;i<8;i++)await null};
const cues={};
for(let id=1;id<=6;id++)cues['hero_'+id]={speaker:'You',text:'I got in.',avatar:id};
cues.leo={speaker:'Leo',text:'“East!” “West!”',breaks:[[2,'“West!”','Lily']]};
cues.lily={speaker:'Lily',text:'“East!” “West!”'};
function rig({ok=true,full=false}={}){
  const sources=[],urls=[];
  const ctx={state:'running',resume:()=>Promise.resolve(),get currentTime(){return performance.now()/1000},
    decodeAudioData:async()=>({duration:60,sampleRate:1000,getChannelData:()=>new Float32Array(4000).fill(.15,2000)}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
  const r={sources,urls,ctx,on:true,avatar:1};
  r.voice=createVoice(()=>r.on?{ctx,bus:{}}:null,async url=>{
    urls.push(url.pathname.split('/sounds/voice/')[1]);return {ok,arrayBuffer:async()=>null};
  },{hero:()=>r.avatar,full:()=>full,cues});
  return r;
}

// The chosen portrait picks the file. A custom name never changes the 'You' heading.
let r=rig();
for(r.avatar=1;r.avatar<=6;r.avatar++){r.voice.play('You','I got in.');await tick()}
assert.deepEqual(r.urls,[1,2,3,4,5,6].map(id=>'cast/hero_'+id+'.mp3'));
for(const avatar of [undefined,0,7]){r.avatar=avatar;assert.equal(r.voice.play('You','I got in.'),null)}
// A scene hides only its quotation; the take's own line stays plain speech.
const scene='Lily points. “Check your boots.” A copper falls out.';
cues.boots={speaker:'Lily',text:'Check your boots.',scenes:[scene]};
r=rig();
for(const [words,quoted] of [[scene,true],['Check your boots.',false]]){
  const clip=r.voice.play('Lily',words);
  assert.equal(!!clip.quotesOnly,quoted,words);
  clip.stop();assert.equal(clip.live,false);
}
assert.equal(r.voice.play('Leo',scene),null);
await tick();assert.deepEqual(r.urls,['cast/boots.mp3']);
// A subtitle row veils only the speech, so its directions stay readable.
cues.boots={speaker:'Lily',text:'Check your boots.',scenes:[scene]};
{
  const plain=globalThis.document.createElement;
  const node=(textContent='')=>{
    const names=new Set();
    return {textContent,names,classList:{add:n=>names.add(n),remove:n=>names.delete(n),
      toggle:(n,on)=>on?names.add(n):names.delete(n)}};
  };
  globalThis.document.createElement=()=>node();
  const line=node(scene);
  line.replaceChildren=(...parts)=>line.parts=parts;
  const row={...node(),isConnected:true,querySelector:q=>q==='span'?line:null};
  const clip=rig().voice.subtitle('Lily',scene,row);
  assert.deepEqual(line.parts.map(part=>part.textContent??part),['Lily points. ','“Check your boots.”',' A copper falls out.']);
  assert(line.parts[1].names.has('voiceSpoken')&&!line.names.has('voiceSpoken'));
  clip.stop();assert(!line.parts[1].names.has('voiceSpoken'),'a cut line shows its words again');
  globalThis.document.createElement=plain;
}
delete cues.boots;
// Same words, different people. Narration, part of a page and other speakers stay silent.
r=rig();
r.voice.play('Lily','“East!” “West!”');r.voice.play('Leo','“East!” “West!”');await tick();
assert.deepEqual(r.urls,['cast/lily.mp3','cast/leo.mp3']);
for(const [who,words] of [['The school yard','“East!” “West!”'],['Elias','I got in.'],['Leo','“East!”'],['Leo','“East!” “West!” ']])
  assert.equal(r.voice.play(who,words),null);
// Nothing is fetched ahead: not another hero, not an untaken reply.
r=rig();for(const beat of CHILD)r.voice.preload({...beat,lines:[['a','Leo','“East!” “West!”']],reply:{a:['a','You','I got in.']}});
assert.deepEqual(r.urls,[]);
// Later beats never replay an Elias opening recording.
r=rig();assert.equal(r.voice.scope(CHILD.find(b=>b.age===8)).play('Elias',VOICE_LINES.mine),null);

// Phrase captions follow the cue; the long-message setting keeps the whole page.
for(const full of [false,true]){
  r=rig({full});
  const node={replaceChildren(...nodes){this.nodes=nodes;for(const n of nodes)if(typeof n!=='string')n.parentNode=this}};
  const heading={textContent:'Leo'};
  const clip=r.voice.play('Leo','“East!” “West!”',node,heading);
  await tick();clip.held();pass(.1);
  assert.equal(!!node.nodes,!full);
  assert.deepEqual(r.voice.motion(),{speaker:'Leo',level:0});
  // Two seconds into the studio take is just under 1.79 s in the game.
  pass(1.6);clip.held();
  assert.equal(r.voice.motion().speaker,'Leo');
  pass(.2);clip.held();
  assert.equal(r.voice.motion().speaker,'Lily');
  assert.equal(heading.textContent,'Lily');
  pass(1.2);clip.held();
  if(!full)assert.equal(node.nodes.filter(n=>n.hidden===false)[0].textContent,'“West!”');
  assert.equal(heading.textContent,'Lily');
  assert.equal(r.voice.motion().speaker,'Lily');
  assert(r.voice.motion().level>.5);
  r.ctx.state='suspended';
  assert.equal(r.voice.motion().level,0);
  clip.stop();
  assert.equal(heading.textContent,'Leo');
  assert.equal(r.voice.motion(),undefined);
}
// Narration and speech hand over the label, with split or whole captions.
{
  // Like the DOM, assigning textContent replaces the text node.
  const label=value=>{let node={value};return {get firstChild(){return node},
    get textContent(){return node.value},set textContent(v){node={value:v}}}};
  const text='I tap the lid. “What shall I call you?”';
  const mixed={jar:{speaker:'You',avatar:1,text,first:'Narrator',breaks:[[2,'“What','You']]},
    aside:{speaker:'Elias',text,breaks:[[2,'“What','Narrator']]}};
  for(const full of [false,true])for(const end of ['finish','stop','mute','rewrite']){
    const m=rig({full}),heading=label('One voice left');
    const v=createVoice(()=>m.on?{ctx:m.ctx,bus:{}}:null,async()=>({ok:true,arrayBuffer:async()=>null}),
      {cues:mixed,hero:()=>1,full:()=>full});
    const node={replaceChildren(...nodes){this.nodes=nodes;for(const n of nodes)if(typeof n!=='string')n.parentNode=this}};
    const clip=v.play('You',text,node,heading);
    assert.equal(heading.textContent,'One voice left','no handoff before the audio starts');
    await tick();clip.held();
    assert.equal(heading.textContent,'Narrator');
    assert.equal(v.motion().speaker,'Narrator');
    pass(1.9);
    // The animation frame can reach the handoff before the dialogue poll.
    assert.equal(v.motion().speaker,'You');
    assert.equal(heading.textContent,'You');
    if(!full)assert.equal(node.nodes.at(-1).hidden,false);
    clip.held();
    if(end==='finish'){
      m.sources[0].onended();
      assert.equal(heading.textContent,full?'One voice left':'You');
      clip.restore();assert.equal(heading.textContent,'One voice left');
    }else if(end==='stop'){clip.stop();assert.equal(heading.textContent,'One voice left')}
    else if(end==='mute'){m.on=false;clip.held();assert.equal(heading.textContent,'One voice left')}
    else{heading.textContent='You';clip.stop();assert.equal(heading.textContent,'You','a new page keeps its own title')}
  }
  // A cricket subtitle hands over from its own animation frames; nothing polls it here.
  const m=rig(),name=label('You');
  const v=createVoice(()=>({ctx:m.ctx,bus:{}}),async()=>({ok:true,arrayBuffer:async()=>null}),{cues:mixed,hero:()=>1});
  v.subtitle('You',text,{isConnected:true,querySelector:()=>name});
  await tick();pass(.1);assert.equal(name.textContent,'Narrator');
  pass(2);assert.equal(name.textContent,'You');
  m.sources[0].onended();pass(.1);assert.equal(name.textContent,'You');assert(!v.speaking());
  // An unmixed line never replaces a scene title.
  const s=rig(),title=label('The school yard');
  const plain=s.voice.play('Lily','“East!” “West!”',null,title);
  await tick();plain.held();assert.equal(title.textContent,'The school yard');plain.stop();
}
// The renderer's own expressions: narration shuts every mouth and listeners keep listening.
{
  const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
  const body=readFileSync(new URL('../js/r3d/character.js',import.meta.url),'utf8');
  const find=(source,pattern)=>{const hit=source.match(pattern);assert(hit,String(pattern));return hit[1]};
  const stage=new Function('voiceFrame','hero','frameChild','st','e',
    find(world,/(let voiceLevel,speaking=false;[\s\S]*?)\n    animate\(/)+
    '\nreturn {voiceLevel,speaking,listening:'+find(world,/listening:(st\.listening&&!speaking)/)+'};');
  const lips=new Function('st','ch',find(body,/(let speech=0;[\s\S]*?)\n    ch\.mantle\.w\+=/)+'\nreturn speech;');
  const heard=new Function('G','voiceFrame','n','return '+find(world,/const heard=(!G\.gentle&&voiceFrame\?\.speaker===n\.name);/));
  const resident=new Function('focused','talk','mind','saying','heard',
    'return '+find(world,/still:focused,listening:(.*?),testimony:/));
  const m=rig(),line={speaker:'Leo',text:'“East!” He points. “West!”',breaks:[[2,'He','Narrator'],[4,'“West!”','Leo']]};
  m.ctx.decodeAudioData=async()=>({duration:60,sampleRate:1000,getChannelData:()=>new Float32Array(60000).fill(.15)});
  const v=createVoice(()=>({ctx:m.ctx,bus:{}}),async()=>({ok:true,arrayBuffer:async()=>null}),{cues:{line}});
  const clip=v.play('Leo',line.text);await tick();clip.held();
  for(const [wait,who] of [[.1,'Leo'],[1.9,'Narrator'],[1.8,'Leo']]){
    pass(wait);clip.held();
    const frame=v.motion(),narrating=who==='Narrator';
    assert.equal(frame.speaker,who);
    for(const [role,scripted] of [['Leo',false],['Lily',true],[undefined,true]]){
      const st={voiceRole:role,talk:scripted,listening:true,gentle:false};
      const out=stage(frame,false,null,st,{});
      const mouth=lips({...st,voiceLevel:out.voiceLevel},{t:.3});
      if(narrating){assert.equal(mouth,0);assert(out.listening&&!out.speaking)}
      else if(role==='Leo'){assert(mouth>0);assert(!out.listening)}
      else assert(out.listening);
    }
    const hearing=heard({gentle:false},frame,{name:'Leo'});
    assert.equal(resident(false,false,{engaged:true},false,hearing),narrating);
  }
  clip.stop();
}
for(const rate of [22050,44100,48000]){
  const samples=new Float32Array(rate).fill(.35,rate/2);
  assert.equal(voiceLevel(samples,rate,.25),0);
  assert.equal(voiceLevel(samples,rate,.75),1);
  assert.equal(voiceLevel(samples,rate,1),0);
  assert.equal(voiceLevel(samples,rate,-.1),0);
}
// Missing audio, mute and a new line all release the page.
r=rig({ok:false});let clip=r.voice.play('Leo','“East!” “West!”');await tick();assert.equal(clip.held(),false);
r=rig();clip=r.voice.play('Leo','“East!” “West!”');await tick();clip.held();r.on=false;
assert.equal(clip.held(),false);assert(r.sources[0].stopped);
assert.equal(r.voice.play('Leo','“East!” “West!”'),null);
r=rig();clip=r.voice.play('Leo','“East!” “West!”');await tick();clip.held();
r.voice.play('Narrator','No recording.');assert(r.sources[0].stopped);assert.equal(clip.held(),false);

// Simulate a network rejection before the service worker runs. Restore
// only a matching cached take, or give the player the full text.
{
  const prior=globalThis.fetch,storage=globalThis.caches;
  try{
    const r=rig(),seen=[];
    globalThis.fetch=async()=>{throw new TypeError('offline')};
    globalThis.caches={match:async(key,{cacheName})=>{
      seen.push([key.split('/').pop(),cacheName]);
      if(key.endsWith('/leo.mp3'))return {ok:true,arrayBuffer:async()=>null};
    }};
    const v=createVoice(()=>({ctx:r.ctx,bus:{}}),undefined,{cues});
    let playing=v.play('Leo',cues.leo.text);
    await tick();await tick();
    assert(playing.held());assert.equal(r.sources.length,1);
    pass(.5);assert.equal(playing.actionTime,playing.time,'old cached take uses studio time');
    playing=v.play('Lily',cues.lily.text);await tick();await tick();
    assert(!playing.held());assert.equal(r.sources.length,1);
    assert.deepEqual(seen,['leo.mp3?speech=233','leo.mp3','lily.mp3?speech=233','lily.mp3'].map(k=>[k,'pocketrealms-assets-v1']));
    assert(readFileSync(new URL('../sw.js',import.meta.url),'utf8').includes("ASSETS = 'pocketrealms-assets-v1'"));
  }finally{
    globalThis.fetch=prior;
    if(storage===undefined)delete globalThis.caches;else globalThis.caches=storage;
  }
}

// Frames stop while the app is away. Only the visibility event can tell the
// player to retry a download that died there, or to restart its stall grace.
{
  let leave;
  document.addEventListener=(type,fn)=>{if(type==='visibilitychange')leave=fn};
  const away=()=>{document.hidden=true;leave();pass(30);document.hidden=false};
  const audio={ok:true,arrayBuffer:async()=>null};
  const r=rig();let calls=0,fail;
  const v=createVoice(()=>({ctx:r.ctx,bus:{}}),()=>++calls===2?Promise.resolve(audio):
    new Promise((_,reject)=>{fail=reject}),{cues});
  let playing=v.play('Leo',cues.leo.text);
  away();fail(Error('suspended'));await tick();pass(.1);playing.held();await tick();
  assert(playing.held());assert.equal(calls,2);assert.equal(r.sources.length,1);
  // One retry per absence. A failure with no new absence falls back to text.
  playing=v.play('Lily',cues.lily.text);away();fail(Error('suspended'));await tick();playing.held();
  fail(Error('offline'));await tick();
  assert(!playing.held());assert.equal(calls,4);
  // Leaving again during a retry, even twice, earns just one more request.
  playing=v.play('Lily',cues.lily.text);away();fail(Error('suspended'));await tick();playing.held();
  away();away();assert.equal(calls,6);fail(Error('suspended'));await tick();playing.held();
  assert(playing.live);assert.equal(calls,7);
  fail(Error('offline'));await tick();
  assert(!playing.held());assert.equal(calls,7);

  // A request can silently hang on a network change. The HTTP timeout
  // (9s) exceeds the caption's load grace. Recover before the grace runs out.
  const stalledRig=rig(),signals=[];
  const stuck=createVoice(()=>({ctx:stalledRig.ctx,bus:{}}),(_,options)=>{
    signals.push(options.signal);
    if(signals.length>1)return Promise.resolve(audio);
    return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(Error('gone'))));
  },{cues});
  playing=stuck.play('Leo',cues.leo.text);
  away();
  for(let n=0;n<32;n++){pass(.1);playing.held();await tick()}
  assert.equal(signals.length,2,'interrupted pending request should recover');
  assert(signals[0].aborted&&!signals[1].aborted);
  assert.equal(stalledRig.sources.length,1);
  playing.stop();

  // If the original file did arrive while hidden, use it just once.
  const readyRig=rig();let readyRequests=0;
  const ready=createVoice(()=>({ctx:readyRig.ctx,bus:{}}),async()=>{readyRequests++;return audio},{cues});
  playing=ready.play('Leo',cues.leo.text);
  away();await tick();playing.held();
  assert.equal(readyRequests,1);assert.equal(readyRig.sources.length,1);
  playing.stop();

  // A retried mixed line keeps the chosen hero's take and still hands over to Elias.
  const urls=[],m=rig();let drop;
  const mixed=createVoice(()=>({ctx:m.ctx,bus:{}}),url=>{
    urls.push(url.pathname.split('/').pop());
    return urls.length>1?Promise.resolve(audio):new Promise((_,reject)=>{drop=reject});
  },{hero:()=>3,cues:{mixed:{speaker:'You',avatar:3,text:'“Home?” “Home.”',breaks:[[2,'“Home.”','Elias']]}}});
  playing=mixed.play('You','“Home?” “Home.”');away();drop(Error('suspended'));await tick();
  playing.held();await tick();playing.held();
  assert.equal(mixed.motion().speaker,'You');
  pass(2);playing.held();
  assert.equal(mixed.motion().speaker,'Elias');assert.deepEqual(urls,['mixed.mp3','mixed.mp3']);

  const s=rig();
  const w=createVoice(()=>({ctx:s.ctx,bus:{}}),async()=>audio,{cues});
  playing=w.play('Leo',cues.leo.text);await tick();playing.held();pass(.1);playing.held();
  let resumes=0;s.ctx.resume=async()=>{resumes++};s.ctx.state='interrupted';
  const poll=seconds=>{for(let i=0;i<seconds*10;i++){pass(.1);playing.held()}};
  poll(1.8);away();playing.held();assert(playing.live,'the hidden interval is not stall time');
  poll(1);
  assert(playing.live,'time before leaving does not count against the return');
  assert.equal(resumes,2);
  s.ctx.state='running';poll(.2);assert(playing.live&&!s.sources[0].stopped);
  s.ctx.state='interrupted';poll(2.3);assert(!playing.live,'a lasting interruption still falls back');
  delete document.addEventListener;
}

// Only an attached subtitle can start a clip. The voice must yield to a
// scene, even if its old animation frame runs after the new source starts.
r=rig();
const sub={isConnected:false};
assert.equal(r.voice.subtitle('Lily',cues.lily.text,sub),undefined);
sub.isConnected=true;
const walking=r.voice.subtitle('Lily',cues.lily.text,sub);
await tick();pass(.2);
assert.equal(r.sources.length,1);
assert.equal(r.voice.subtitle('Leo',cues.leo.text,sub),undefined);
sub.isConnected=false;pass(.1);
assert(r.sources[0].stopped);assert.equal(walking.held(),false);
sub.isConnected=true;
r.voice.subtitle('Lily',cues.lily.text,sub);pass(.1);
const foreground=r.voice.play('Leo',cues.leo.text);await tick();sub.isConnected=false;pass(.2);
assert(foreground.held());assert(r.sources[1].stopped);assert.equal(r.sources[2].stopped,undefined);
foreground.stop();

// The hero comes from the chosen journey, whatever the player is called.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const line=start=>game.split('\n').find(row=>row.startsWith(start));
const hero=game.match(/createVoice\(voiceOutput,undefined,\{hero:(\(\)=>[^,]+),/)[1];
for(let id=1;id<=6;id++){
  const [P,avatar]=new Function('journey','PARTY',"const P={look:{avatar:1}};"+line('P.look = { ...P.look')+line('P.name = journey.name')+
    'return [P,'+hero+']')({avatar:id,name:'Leo'},{HEROES:{}});
  assert.equal(P.name,'Leo');
  r=rig();r.avatar=avatar();r.voice.play('You','I got in.');await tick();
  assert.deepEqual(r.urls,['cast/hero_'+id+'.mp3']);
}

// Chapters one through six, from the production list through the game's own quest cinematic.
{
  const folder=mkdtempSync(join(tmpdir(),'cast-'));
  const out=join(folder,'lines.json');
  assert.equal(spawnSync(process.execPath,['tools/cast-lines.mjs',out]).status,0);
  const inventory=JSON.parse(readFileSync(out,'utf8')).lines;
  for(const row of inventory)assert(Math.abs(row.readingSeconds-lineSeconds(row.text))<.006,row.scene);
  // The former inventory omitted the live kitchen UI and optional pages.
  // Check the actual delivery paths even if no new cue was registered.
  const opening=inventory.filter(row=>row.segment==='childhood'&&row.chapter===1);
  for(const scene of ['Two cups','Cricket meadow','The seventh mark'])
    assert(opening.some(row=>row.scene===scene),scene);
  for(const row of opening){
    const paths=row.speaker==='You'?[1,2,3,4,5,6].map(id=>row.heroFiles?.[id]):[row.recorded];
    assert(paths.every(path=>path&&existsSync(path)),row.scene+' / '+row.speaker+' / '+row.text);
    assert.equal(new Set(paths).size,paths.length,'shared hero take '+row.text);
  }
  for(const choice of ['accept','time','elias'])
    assert(inventory.some(r=>r.branch==='family · '+choice+' / page 2'),choice);
  assert(inventory.some(r=>r.scene==='The last paper'&&Object.keys(r.heroFiles||{}).length===6));
  // The hearth keeps a single row mounted through several conversations.
  const home=inventory.filter(row=>row.route==='resident');
  for(const speaker of ['Elias','Elena','Daniel','Lily','Leo','Amelia'])
    assert(home.some(row=>row.speaker===speaker&&row.text&&row.source.includes(':')),speaker);
  assert(home.some(row=>row.speaker==='Elena'&&row.branch.startsWith('remedy')&&row.text.includes('bell')));
  const hearth=game.match(/let hearthClip;[\s\S]*?function renderHearthVoice[\s\S]*?\n}/)[0];
  const row={remove(){this.isConnected=false;this.parentNode=null}};
  const hud={appendChild(n){n.parentNode=this;n.isConnected=true}};
  const driver=rig(),room={};
  const draw=new Function('CH','ROOM','hudRoot','hearthVoice','hearthName','hearthLine','hudText',
    'let sillWalk=null;'+hearth+';return Object.assign(renderHearthVoice,{hold:holdHearthReading,walk:w=>sillWalk=w})')({voice:driver.voice},room,hud,row,{},{},(e,t)=>e.textContent=t);
  draw(cues.lily);await tick();pass(.1);
  const greeting={...cues.lily,time:5.99,until:6,next:18};
  draw.hold(greeting,.05);assert.equal(greeting.until,6.05);assert.equal(greeting.next,18.05);
  greeting.time=6.04;greeting.alarm=true;
  draw.hold(greeting,.05);assert.equal(greeting.until,6.05);
  draw({...cues.lily});pass(.1);
  assert.equal(driver.sources.length,1);assert(!driver.sources[0].stopped);
  draw(cues.leo);await tick();pass(.1);assert(driver.sources[0].stopped);
  assert.equal(driver.sources.length,2);
  draw(null);assert(driver.sources[1].stopped);assert(!row.isConnected);
  draw(cues.lily);pass(.1);assert.equal(driver.sources.length,3);
  draw({speaker:'Lily',text:'Only written.'});pass(.1);
  assert(driver.sources[2].stopped);assert.equal(driver.sources.length,3);
  draw.walk({});
  draw(cues.lily);pass(.1);
  assert(!row.isConnected,'a quest redraw cannot reattach the old warning on the way to the sill');
  assert.equal(driver.sources.length,3,'the old voice cannot restart over the knock');
  draw.walk(null);
  for(const heading of ['The eastern shore','Two sets of boots','The way back']){
    const entry=CHILD.flatMap(b=>[...(b.lines||[]),...(b.look||[])]).find(r=>r.includes(heading));
    const text=entry[entry.indexOf(heading)+1];
    assert.equal(pageReader(heading,text),'Narrator');
    assert.equal(pageReader(heading,text+'…'),heading);
  }
  for(const heading of ['One voice left','Eleven winters']){
    const pages=Object.values(CAST_CUES).filter(c=>c.heading===heading);
    assert.deepEqual(pages.map(c=>c.avatar).sort(),[1,2,3,4,5,6]);
    for(const {text} of pages){
      assert.equal(pageReader(heading,text),'You');
      assert.equal(pageReader('Elias',text),'Elias');
      assert.equal(pageReader(heading,text+'…'),heading);
    }
  }
  const thoughts=inventory.filter(r=>r.scene==='Private System'&&r.chapter===6);
  assert.equal(thoughts.length,1);
  assert.equal(thoughts[0].recorded,'sounds/voice/narrator/veil-eyes.mp3');
  const assigned=new Set(inventory.flatMap(row=>[row.recorded,...Object.values(row.heroFiles||{})]));
  for(const stem of Object.keys(CAST_CUES))assert(assigned.has('sounds/voice/cast/'+stem+'.mp3'),stem+' is missing from the script');
  for(const name of Object.keys(VOICE_LINES))assert(assigned.has('sounds/voice/elias/'+name+'.mp3'),name+' is missing from the script');
  rmSync(folder,{recursive:true});
  // Exercise every distinct page with synthetic buffers, using real speaker
  // labels and the actual split points in the game. No audio is shipped here.
  const all=inventory.filter(row=>row.route==='quest-cinematic');
  for(const row of inventory.filter(row=>row.segment==='quest chapters')){
    if(row.speaker==='You')assert.equal(Object.keys(row.heroFiles||{}).length,6,row.text);
    else assert(row.recorded,row.text);
  }
  const meadow=inventory.filter(r=>['Narrator','You'].includes(r.speaker)&&r.route==='subtitle'&&
    ['landmark','repaired bridge','banner tuck','banner loose'].includes(r.branch));
  assert.equal(meadow.length,11);
  assert.equal(meadow.filter(r=>r.speaker==='You').length,1);
  for(const row of meadow)if(row.speaker==='You')assert.equal(Object.keys(row.heroFiles||{}).length,6,row.text);
  else assert.match(row.recorded,/^sounds\/voice\/narrator\/path-/);
  for(const branch of ['LANTERN_WAIT','LANTERN_FAR','LANTERN_AHEAD']){
    const calls=inventory.filter(r=>r.branch===branch);
    assert(calls.length>=3&&calls.every(r=>r.recorded),branch);
  }
  assert(!all.some(row=>/launch coat|city lights|undefined/.test(row.text)));
  const {termChapters}=await import('../js/eclipse/term.js');
  const cinePages=new Function('return '+game.match(/function cinePages\(t\) \{[\s\S]*?\n\}/)[0])();
  for(const seen of [{dispatch:'sound',archive:'paper',escort:true,postReply:'answer'},
    {dispatch:'line',archive:'cuff',farewell:'wick',postReply:'silence'},{}]){
    const term=termChapters({seen,entry:seen.escort?'well':'lamp',hall:{record:'copy'},signature:'moon'});
    for(let ch=1;ch<=6;ch++){
      const q=term['s'+ch];
      for(const text of [...cinePages(q.offer),...cinePages(q.done),q.sys])
        assert(all.some(r=>r.chapter===ch&&r.text===text),'Missing from the Eclipse script: '+text);
    }
  }
  const prop=inventory.filter(row=>row.segment==='quest chapters'&&row.route==='prop-shot');
  assert(prop.some(row=>row.speaker==='You'&&row.text.includes('“Open up.”')));
  assert.equal(prop.filter(row=>row.speaker==='Old Bram'&&['dispatch','bolt'].includes(row.branch)).length,2);
  const code=game.slice(game.indexOf('function cineEnd()'),game.indexOf('function cineNext()'));
  const node=()=>({textContent:'',hidden:false,disabled:false,classList:{toggle(){},remove(){},add(){}},setAttribute(){},contains:()=>false});
  for(const [i,[id,name]] of [['ilsa','Ilsa'],['bram','Old Bram'],['pell','Pell'],['nettle','Nettle'],['ilsa','Ilsa'],['bram','Old Bram']].entries()){
    const rows=all.filter(row=>row.chapter===i+1);
    assert.deepEqual([...new Set(rows.map(row=>row.branch.replace(/ page \d+$/,'')))],['offer','completion','violet reply']);
    const fixtures=Object.fromEntries(rows.map((row,i)=>['quest_'+i,{speaker:row.speaker,text:row.text}]));
    const nodes={},urls=[],r=rig();let babbles=0;
    const voice=createVoice(()=>r.on?{ctx:r.ctx,bus:{}}:null,async url=>{urls.push(url.pathname.split('/').pop());return {ok:true,arrayBuffer:async()=>null}},{cues:fixtures});
    const scene=new Function('$','sceneVoice','SET','lineSeconds','babble','VOICE','blurTalk','overlayOpen','document',
      'let cine=null,paused=false,speechLeft=0;'+code+'return {set(c){cine=c},get cine(){return cine},cineShow,cineTick,cineEnd}')
      (q=>nodes[q]??=node(),()=>voice,{},lineSeconds,()=>babbles++,{},()=>{},()=>false,{hidden:false,body:node(),activeElement:null});
    const run=async seconds=>{await tick();for(let i=0;i<seconds*10;i++){pass(.1);scene.cineTick(.1)}};
    const show=(text,margin=false)=>{
      scene.set({n:{id,name},q:{sys:margin?text:''},pages:[margin?'':text],i:0,k:0,margin});
      scene.cineShow();
    };
    for(const [n,row] of rows.entries()){
      show(row.text,row.branch==='violet reply');await run(20);
      assert.equal(urls.length,n+1,row.text);assert.equal(urls.at(-1),'quest_'+n+'.mp3');
      assert(!scene.cine.ready,'the page waits for the voice');
      r.sources.at(-1).onended();await run(.3);assert(scene.cine.ready);
    }
    assert.equal(babbles,0,'no blips over a recording');
    show('No recording for this page at all.');await run(20);assert(babbles>0&&scene.cine.ready);
    show(rows[0].text);await run(1);const playing=r.sources.at(-1);scene.cineEnd();assert(playing.stopped);
  }
}
// Outside a cinematic, an already accepted job uses the waiting reply.
// The text timer and the recording may finish in either order.
{
  const code=game.slice(game.indexOf('let cine = null, speechLeft'),game.indexOf('document.body.insertAdjacentHTML',game.indexOf('function clearReply()')))+
    game.slice(game.indexOf('function cineTick(dt)'),game.indexOf('function cineNext()'));
  const btn={},panel={classList:{toggle(){},remove(){}}},caption={textContent:cues.leo.text};
  const r=rig();
  const {beginReply,speakingNow,clearReply,cineTick}=new Function('$','talkNpc','sceneVoice','lineSeconds',
    'let paused=false,shopOn=false;'+code+'return {beginReply,speakingNow,clearReply,cineTick}')
    (id=>id==='#talkText'?caption:id==='#talkBtns'?btn:panel,{name:'Leo'},()=>r.voice,lineSeconds);
  const advance=async seconds=>{await tick();for(let i=0;i<seconds*10;i++){pass(.1);cineTick(.1)}};
  beginReply();await advance(10);assert(btn.inert&&speakingNow());
  r.sources[0].onended();await advance(.2);assert(!btn.inert&&!speakingNow());
  beginReply();await advance(.1);r.sources[1].onended();await advance(.1);assert(btn.inert&&speakingNow());
  await advance(10);assert(!btn.inert&&!speakingNow());
  beginReply();await advance(.1);clearReply();assert(r.sources[2].stopped&&!speakingNow());
  caption.textContent='Same speaker. Different wording.';
  beginReply();await advance(10);assert(!speakingNow());assert.equal(r.sources.length,3);
  beginReply(cues.leo.text);await advance(10);await advance(.1);
  assert.equal(caption.textContent,cues.leo.text);assert.equal(r.sources.length,4);
  assert(btn.inert&&speakingNow());clearReply();
  caption.textContent='Unrecorded greeting';
  beginReply(cues.leo.text);clearReply();await advance(10);
  assert.equal(r.sources.length,4,'leaving the trader cancels the order too');
}
// The greeting burst waits to see whether the first page has a recording.
assert.match(game,/renderTalk\(\); if\(!cine\?\.clip&&!replyClip\)talkBlips\(/);
console.log('Cast recordings match speaker, hero and page, fall back to text and hold the quest cinematic');
