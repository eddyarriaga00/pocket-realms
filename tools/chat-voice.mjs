// node tools/chat-voice.mjs — HUD subtitles through the game's own chat() and lantern walk.
// Synthetic clips only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createVoice} from '../js/eclipse/voice.js';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {CHILD,postCall,heelLine} from '../js/eclipse/childhood.js';
import {fakeFrames,pass} from './read-time.mjs';

fakeFrames();
globalThis.document={hidden:false};
const tick=async()=>{for(let i=0;i<8;i++)await null};
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{const at=game.indexOf(from);assert(at>=0,from);const end=game.indexOf(to,at);assert(end>at,to);return game.slice(at,end)};
const list=name=>new Function('return '+game.match(new RegExp('const '+name+'=(\\[.*\\]);'))[1])();
const WAIT=list('LANTERN_WAIT'),FAR=list('LANTERN_FAR'),AHEAD=list('LANTERN_AHEAD');
const HOME='Mind the roots. Come up beside me.';
assert(WAIT.includes(HOME));

const cues={};
[...WAIT,...FAR,...AHEAD].forEach((text,i)=>cues['bark_'+i]={speaker:'Elias',text});
Object.assign(cues,{story:{speaker:'Elias',text:'Listen.'},other:{speaker:'Elias',text:'Now run.'},
  hunt:{speaker:'Elias',text:'This way.'}});

function rig({starting,bank=cues,avatar=1,load}={}){
  const sources=[],urls=[],timers=[],rows=[];
  const ctx={state:'running',resume:()=>Promise.resolve(),get currentTime(){return performance.now()/1000},
    decodeAudioData:async()=>({duration:60,sampleRate:1000,getChannelData:()=>new Float32Array(1000)}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
  const r={sources,urls,rows,timers,on:true,scene:false};
  r.voice=createVoice(()=>r.on?{ctx,bus:{}}:null,async url=>{
    urls.push(url.pathname.split('/').pop());return load?load():{ok:true,arrayBuffer:async()=>null};
  },{cues:bank,starting,hero:()=>avatar});
  const element=()=>{
    const parts={},row={className:'',dataset:{},isConnected:false,
      set innerHTML(html){},querySelector:s=>parts[s]??={textContent:''},
      classList:{add(c){if(!row.classList.contains(c))row.className+=' '+c},
        remove(c){row.className=row.className.split(' ').filter(x=>x!==c).join(' ')},
        contains:c=>row.className.split(' ').includes(c)},
      remove(){const i=rows.indexOf(row);if(i>=0)rows.splice(i,1);row.isConnected=false}};
    return row;
  };
  const subs={style:{},get childElementCount(){return rows.length},get lastElementChild(){return rows.at(-1)},get children(){return rows},get lastChild(){return rows.at(-1)},get firstChild(){return rows[0]},
    appendChild(row){rows.push(row);row.isConnected=true},
    querySelector:s=>rows.find(row=>row.classList.contains(s.slice(1)))||null};
  const document={createElement:element,getElementById:()=>null,body:{classList:{contains:()=>r.scene}}};
  const chat=new Function('cls','P','exploringEclipse','document','$','sceneVoice','SET','requestAnimationFrame',
    'afterTrailDelay','setTimeout','chatLog','renderHist','gameHeight','UIZ',
    cut('function chat(name, msg','// chat history')+'return chat')
    (null,{stats:{}},()=>false,document,s=>s==='#subs'?subs:s==='#chatbar'?{classList:{contains:()=>false}}:null,
      ()=>r.voice.scope(),{},()=>{},fn=>timers.push(fn),()=>{},[],()=>{},800,1);
  r.chat=chat;r.subs=subs;r.document=document;
  r.run=async(seconds=.2)=>{await tick();pass(seconds)};
  r.dismiss=()=>{for(const fn of timers.splice(0))fn()};
  r.end=async()=>{sources.at(-1).onended();await r.run()};
  return r;
}

// Every lantern line plays from the plain chat() call, once per line shown.
for(const text of [...WAIT,...FAR,...AHEAD]){
  const r=rig();r.chat('Elias',text,'bark');await r.run();
  assert.equal(r.sources.length,1,text);
}
// Notices, social chat, typed words, unnamed narration, scenes and unrecorded lines stay silent.
let r=rig();
for(const [who,cls,voice] of [['Elias','sys'],['Elias','wh'],['Elias','party me'],['Elias','crew'],['Elias','me',false],['','']])
  r.chat(who,HOME,cls,voice);
r.scene=true;r.chat('Elias',HOME);r.scene=false;
r.chat('Elias','Only written.');r.chat('Leo',HOME);
await r.run();assert.equal(r.sources.length,0);assert.deepEqual(r.urls,[]);
r.chat('Elias','This way.','sys huntLine');await r.run();assert.equal(r.sources.length,1);

// The row outlives its timer and later notices until the recording ends; repeats do nothing.
r=rig();r.chat('Elias',HOME,'bark');await r.run();
const row=r.rows[0];
r.chat('Elias',HOME,'bark');r.chat('','Found a stick.','sys');r.chat('','Found a stone.','sys');r.chat('Elias',HOME,'bark');
await r.run();
assert(row.isConnected&&!r.sources[0].stopped);assert.equal(r.sources.length,1);assert.equal(r.rows.length,2);
r.dismiss();assert(row.isConnected);
await r.end();r.dismiss();assert(!r.voice.scope().speaking());

// A recorded line takes over from a bark; a bark never takes over from anything.
r=rig();r.chat('Elias',HOME,'bark');await r.run();
r.chat('Elias','Listen.');await r.run();
assert(r.sources[0].stopped&&!r.sources[1].stopped);assert(r.voice.busy());
r.chat('Elias',FAR[0],'bark');r.chat('Elias','Now run.');await r.run();
assert.equal(r.sources.length,2);assert(!r.sources[1].stopped);
// An unrecorded line does not cut a bark off.
r=rig();r.chat('Elias',HOME,'bark');await r.run();
r.chat('Elias','Only written.');await r.run();assert(!r.sources[0].stopped);
// A removed row frees the voice at once, before its next frame.
r.rows.find(x=>x.clip?.live).remove();
r.chat('Elias',FAR[0],'bark');await r.run();
assert(r.sources[0].stopped);assert.equal(r.sources.length,2);
// A scene page takes the voice, and the old subtitle's frame cannot stop it.
r=rig();r.chat('Elias',HOME,'bark');await r.run();
const page=r.voice.play('Elias','Listen.');await r.run();page.held();r.rows[0].remove();await r.run();
assert(r.sources[0].stopped&&!r.sources[1].stopped);
// Mute leaves the text on its normal timer.
r=rig();r.on=false;r.chat('Elias',HOME,'bark');await r.run();
assert.equal(r.sources.length,0);assert.equal(r.rows.length,1);r.dismiss();

// The walk home holds its next bark while a line is being said.
const walk=new Function('CH','P','T','b','dt','chat','lanternPace','lanternDark','LANTERN_WAIT','LANTERN_FAR','LANTERN_AHEAD',
  'let elHold,catchingUp;'+cut('  if(b.lantern&&CH.el&&CH.elTo&&!CH.sat){','  /* Elias walks to a mark'));
let speaking=true;
const said=[],CH={el:{x:0,y:0},elTo:{x:20,y:0},voice:{speaking:()=>speaking},barkI:2};
const step=()=>walk(CH,{x:5,y:0},1,{lantern:true,to:[20,0],r:2},.1,(...a)=>said.push(a),()=>'wait',()=>{},WAIT,FAR,AHEAD);
step();assert.deepEqual(said,[]);
speaking=false;step();step();
// A directed warning keeps the floor if the player taps Go in mid-line.
assert.deepEqual(said,[['Elias',HOME]]);
// The return trip never asks for a light that is already burning.
const homeCalls=new Set();
for(let i=0;i<WAIT.length*2;i++){
  CH.barkT=0;
  walk(CH,{x:5,y:0},1,{lantern:true,watcher:[1,1],to:[20,0],r:2},.1,(name,line)=>{
    homeCalls.add(line);
  },()=>'wait',()=>{},WAIT,FAR,AHEAD);
}
assert.deepEqual(homeCalls,new Set(WAIT.slice(1)));
// A notice leaves a speaking passer alone; a story line takes its place.
r=rig();r.chat('Elias',HOME,'passer');await r.run();
r.chat('','Found a stick.','sys');await r.run();assert(!r.sources[0].stopped);
r.rows.pop().remove();
r.chat('Elias','Listen.');await r.run();
assert(r.sources[0].stopped&&!r.sources[1].stopped);assert.equal(r.rows.length,1);
// A repeated sill call keeps its row and recording.
r=rig();r.chat('Elias','Now run.','sillCall');await r.run();
const sill=r.rows[0];
r.chat('Elias','Now run.','sillCall');await r.run();
assert.equal(r.rows[0],sill);assert.equal(r.sources.length,1);assert(!r.sources[0].stopped);

// Hush lines, job chatter and patrol contacts never hold up a story line.
const HUSH=list('HUSH_LINES');
HUSH.forEach((text,i)=>cues['hush_'+i]={speaker:'Elias',text});
r=rig();
new Function('chat','CH','HUSH_LINES',game.match(/chat\('Elias',CH\.earlyHush.*?;/)[0])(r.chat,{hushN:0},HUSH);
await r.run();assert.equal(r.sources.length,1);
r.chat('Elias','Listen.');await r.run();assert(r.sources[0].stopped&&!r.sources[1].stopped);
const work=readFileSync(new URL('../js/work.js',import.meta.url),'utf8');
r=rig();
new Function('api',work.match(/const chat = .*;/)[0]+'return chat')({chat:r.chat})('Elias',HOME);
await r.run();r.chat('Elias','Listen.');await r.run();assert(r.sources[0].stopped&&!r.sources[1].stopped);
const watch=readFileSync(new URL('../js/watch.js',import.meta.url),'utf8');
assert.equal(watch.match(/chat\(contact\.name,.*?,'bark'\);/g).length,2);

// Typing and cutscene blips stay quiet over a recording.
r=rig();let blips=0;
const cutBlip=new Function('sceneVoice','babble','return '+game.match(/babble: (v => sceneVoice.*?),\n/)[1])(()=>r.voice.scope(),()=>blips++);
const typing=new Function('said','was','c','sceneVoice','babble','VOICE',game.match(/if \(said && was%9===0.*;/)[0]);
const blip=()=>{cutBlip(1);typing(true,9,{n:{}},()=>r.voice.scope(),()=>blips++,{})};
r.chat('Elias',HOME,'bark');await r.run();blip();assert.equal(blips,0);
await r.end();blip();assert.equal(blips,2);

// Talk and reply blips stay quiet over a recording, and return after it.
r=rig();let talked=0;
const talkBlips=new Function('sceneVoice','babble',game.match(/^function talkBlips.*$/m)[0]+'return talkBlips')(()=>r.voice.scope(),()=>talked++);
r.chat('Elias','Listen.');await r.run();talkBlips(300);assert.equal(talked,0);
await r.end();talkBlips(300);assert.equal(talked,1);
assert.equal(game.match(/talkBlips\(VOICE/g).length,3);
assert.equal(game.match(/babble\(VOICE/g).length,1,'only the guarded cinematic typing blip is direct');

// A recording still loading already blocks blips. Starting it drops any scheduled ones.
const audio=readFileSync(new URL('../js/audio.js',import.meta.url),'utf8');
const buses=[],tones=[];
const blipper=new Function('ctx','muted','sfxBus','tone',
  audio.match(/^let blips = null;[\s\S]*?^export function babble[\s\S]*?^}/m)[0].replaceAll('export ','')+'return {babble,hushBabble}')
  ({state:'running',createGain(){const g={connect(){},disconnect(){g.cut=true}};buses.push(g);return g}},false,{},o=>tones.push(o));
r=rig({starting:blipper.hushBabble});talked=0;
blipper.babble(300,6);
assert(tones.every(t=>t.bus===buses[0]));
r.chat('Elias','Listen.');talkBlips(300);
assert.equal(talked,0);assert(!buses[0].cut);
await r.run();assert.equal(r.sources.length,1);assert(buses[0].cut);
blipper.babble(300,1);assert.equal(buses.length,2);assert(!buses[1].cut);
assert.match(game,/starting:hushBabble\}/);
// An interrupted line that never started leaves no voice behind.
r=rig();r.chat('Elias',HOME,'bark');r.rows[0].remove();await r.run();talked=0;
const interrupted=new Function('sceneVoice','babble',game.match(/^function talkBlips.*$/m)[0]+'return talkBlips')(()=>r.voice.scope(),()=>talked++);
interrupted(300);assert.equal(talked,1);assert.equal(r.sources.length,0);

// The spoken row is marked so compact layouts keep it under later notices.
r=rig();r.chat('Elias',HOME,'bark');await r.run();
const spoken=r.rows[0];
r.chat('','Found a stick.','sys');
assert(spoken.classList.contains('speaking')&&!r.rows[1].classList.contains('speaking'));
await r.end();assert(!spoken.classList.contains('speaking'));
r=rig();r.chat('Elias',HOME,'bark');await r.run();
const barked=r.rows[0];r.voice.play('Elias','Listen.');assert(!barked.classList.contains('speaking'));
const css=readFileSync(new URL('../css/eclipse.css',import.meta.url),'utf8');
assert.match(css,/body #subs \.line\.speaking\.speaking:not\(:last-child\)\{display:block\}/);

// A timed line waits for a story recording, not for a bark, and is said once.
const timed=new Function('CH','b','chat','P','T','postCall',cut('    const n=b.say[CH.sayI];','\n  }\n  if(CH.par)'));
r=rig();
const timedState={t:10,sayI:0,voice:r.voice.scope()},beat={say:[[1,'Now run.']]};
const advance=()=>timed(timedState,beat,r.chat);
r.chat('Elias','Listen.');await r.run();advance();assert.equal(timedState.sayI,0);
await r.end();advance();await r.run();assert.equal(timedState.sayI,1);assert.equal(r.sources.length,2);
advance();assert.equal(r.rows.filter(row=>row.dataset.k==='Elias|Now run.').length,1);
r=rig();r.chat('Elias',HOME,'bark');await r.run();
Object.assign(timedState,{sayI:0,voice:r.voice.scope()});advance();await r.run();
assert.equal(timedState.sayI,1);assert(r.sources[0].stopped&&!r.sources[1].stopped);
// A slow final line finishes before opening the rail scene or naming screen.
// Muting mid-line releases the same gate, and earlier catches allow movement.
const ride=new Function('CH','b','dt','finishRideScene',cut('  if(CH.rideEnding&&b.ride){','  if(CH.sat&&b.sit)'));
const jar=new Function('k','c','b','dropJar','sfx','nameCricket','renderQuest','renderUsePrompt',
  cut('      if(k.t>=k.dur&&c.i>=b.pts.length','\n    }else'));
for(const mute of [true,false]){
  const a=rig();
  const clip=a.chat('Elias','Listen.','rideHome');
  await a.run();
  const ch={rideEnding:.01,rideClip:clip},k={t:5.2,dur:5.1,clip};
  let named=0,finished=0,dropped=0;
  const step=(i=3)=>{
    ride(ch,{ride:true},.02,()=>finished++);
    jar(k,{i},{pts:[1,2,3]},()=>dropped++,()=>{},()=>named++,()=>{},()=>{});
  };
  step();
  assert.deepEqual([named,finished,dropped],[0,0,0]);
  step(1);
  assert.deepEqual([named,finished,dropped],[0,0,1]);
  if(mute){a.on=false;await a.run()}else await a.end();
  step();
  assert.deepEqual([named,finished,dropped],[1,1,2]);
}
// One-time finds on the way home must not fall silent behind the call.
{
  const a=rig({bank:CAST_CUES});
  const walk=CHILD.find(b=>b.mid==='mark');
  const CH={voice:a.voice.scope(),homeNotes:[0,1]};
  const child={beat:2},P={stats:{lostForest:{child}}};
  const read=(name,line,cls)=>a.chat(name,line,cls,null,walk.look.slice(0,2).some(l=>l[3]===line));
  const step=new Function('CH','b','P','trailReading','save',
    cut('function readHomeNote','function childUse(')+cut('    if(CH.homeNotes){','    const hint=homeHint'))
    .bind(null,CH,walk,P,read,()=>{});
  a.chat('Elias',walk.say[0][1]);await a.run();
  step();assert.equal(CH.homeNotes.length,2);assert(!child.seen&&!child.brickTrack);
  await a.end();step();await a.run();step();
  assert.equal(CH.homeNotes.length,1);assert(child.brickTrack);assert.deepEqual(child.seen,{'2.0':1});
  await a.end();step();await a.run();step();
  assert.equal(CH.homeNotes,null);assert.equal(P.stats.looked,2);assert(child.seen['2.1']);
  assert.deepEqual(a.urls,['road-trail-7.mp3','story-1.mp3','path-stone.mp3']);
}
// A delayed recording holds the foot still. Losing audio during the
// downswing finishes the tap in game time without repeating the impact.
{
  const heel=new Function('CH','P','dt','DEEDS','sfx',cut('  if(CH.heel){','  if(CH.deed){repairTick'));
  const clip={time:0},state={heel:{t:0,clip}},events=[];
  const tick=()=>heel(state,{},.1,{stamp:{seconds:.62}},k=>events.push(k));
  for(let i=0;i<12;i++)tick();
  assert.equal(state.heel.t,0);assert.deepEqual(events,[]);
  clip.time=.35;tick();assert.equal(state.heel.t,.35);
  clip.time=null;tick();tick();tick();
  assert.deepEqual(events,['step']);assert.equal(state.heel,null);
}
// The age-seven stamp: heel and remark start together, once, after any story recording.
{
  const walk=CHILD.find(b=>b.mid==='mark'),at=walk.look.findIndex(l=>l[5]==='listen'),L=walk.look[at],T=32;
  const step=new Function('CH','b','P','T','trailReading','save','sfx','rings','heelLine',
    cut('function readHomeNote','function childUse(')+cut('    if(CH.homeNotes){','    const hint=homeHint'));
  const tap=new Function('CH','b','c','P','T','trailReading','save','sfx','rings','heelLine','renderUsePrompt',
    cut('function readHomeNote','function childUse(')+
    cut('  if(CH.look!=null&&!CH.atGoal&&b.look){',"  if(b.kind==='seq'&&b.bugs)"));
  for(const [cricket,avatar] of [['Pip',1],['Thimble',6],[null,1]]){
    const text=cricket?heelLine(cricket):L[3],bank={story:cues.story};
    function start(load){
      const a=rig({bank,avatar,load}),child={beat:2,said:{cricket}},P={x:L[0]*T,y:L[1]*T,stats:{lostForest:{child}}};
      const CH={voice:a.voice.scope(),look:at},sounds=[];
      const say=(name,line,cls)=>a.chat(name,line,cls);
      const args=[say,()=>{},k=>sounds.push(k),[],heelLine];
      return {a,child,P,CH,sounds,heard:()=>a.urls.filter(u=>u===(cricket?'bridge-'+cricket.toLowerCase()+'.mp3':'story-3.mp3')).length,
        press:()=>{CH.look=at;tap(CH,walk,child,P,T,...args,()=>{})},
        tick:()=>step(CH,walk,P,T,...args),
        said:()=>a.rows.filter(row=>row.dataset.k==='Narrator|'+text).length};
    }
    // Quiet trail: the tap acts at once.
    let r=start();r.press();await r.a.run();
    assert.equal(r.CH.heel.id,'stamp');assert.equal(r.said(),1);assert(r.child.heardStream);
    if(cricket)assert(text.includes(cricket));
    assert.equal(r.heard(),1);assert.equal(r.a.sources.length,1);
    await r.a.end();r.tick();r.tick();await r.a.run();assert.equal(r.a.sources.length,1);
    // A story recording holds the whole action. Waiting ticks add nothing.
    r=start();r.a.chat('Elias','Listen.');await r.a.run();
    r.press();r.tick();r.tick();
    assert(!r.CH.heel&&!r.child.heardStream&&!r.child.seen);assert.equal(r.said(),0);assert.deepEqual(r.CH.homeNotes,[at]);
    await r.a.end();r.P.moving=true;r.tick();assert.equal(r.said(),0,'waits for still feet');
    r.P.moving=false;r.tick();await r.a.run();r.tick();
    assert.equal(r.CH.heel.id,'stamp');assert.equal(r.said(),1);assert.equal(r.CH.homeNotes,null);
    assert.equal(r.P.stats.looked,1);assert.equal(r.sounds.filter(k=>k==='brook').length,1);
    assert.equal(r.heard(),1);assert.equal(r.a.sources.length,2,'story, then the stamp');
    await r.a.end();r.tick();await r.a.run();assert.equal(r.a.sources.length,2);
    // Leaving during the recording cancels at once. Coming back needs another tap.
    r=start();r.a.chat('Elias','Listen.');await r.a.run();r.press();
    r.P.x+=3*T;r.tick();assert.equal(r.CH.homeNotes,null);
    r.P.x-=3*T;await r.a.end();r.tick();await r.a.run();
    assert(!r.CH.heel&&!r.child.seen);assert.equal(r.said(),0);assert.equal(r.heard(),0);
    r.press();await r.a.run();
    assert.equal(r.said(),1);assert.equal(r.heard(),1);assert.equal(r.a.sources.length,2);
    // A take that fails to load, or is cut off, leaves one caption and action and never replays.
    for(const failed of [true,false]){
      r=start(failed?async()=>({ok:false}):undefined);r.press();await r.a.run();
      if(!failed){r.a.on=false;await r.a.run();r.a.on=true}
      r.tick();await r.a.run();
      assert.equal(r.said(),1);assert.equal(r.P.stats.looked,1);
      assert.equal(r.sounds.filter(k=>k==='brook').length,1);
      assert.equal(r.a.sources.length,failed?0:1);
      if(!failed)assert(r.a.sources[0].stopped);
    }
    // Mute keeps the caption and the action.
    r=start();r.a.on=false;r.press();await r.a.run();
    assert.equal(r.said(),1);assert.equal(r.CH.heel.id,'stamp');assert.equal(r.a.sources.length,0);
  }
}
// One-time remarks on the trail stay unspent while another recording plays.
{
  const gate=(from,to)=>new Function('CH','b','P','T','chat','railHare','walkBack','childGoalPx','dist','dt',cut(from,to));
  const halfway=gate('  if(b.leadHome){','  if(b.look){');
  const legs=gate('  if(b.legs && P.riding && !CH.sat){','  if(CH.waveHome>0){');
  const ride=CHILD.find(b=>b.legs);
  for(const [run,beat] of [[halfway,{leadHome:1}],[legs,ride]]){
    const child={said:{}},P={x:0,y:0,riding:true,stats:{lostForest:{child}}};
    let busy=true,calls=0;
    const CH={voice:{busy:()=>busy},leg:0,legTime:5};
    const tick=()=>run(CH,beat,P,32,()=>calls++,{x:0,z:0},()=>'Half way.',()=>({x:5*32,y:0}),
      (a,b)=>Math.hypot(a.x-b.x,a.y-b.y),.1);
    tick();assert.equal(calls,0);assert(!child.said.halfwayHome&&!child.coached?.[0]);
    busy=false;tick();tick();assert.equal(calls,1,run===legs?"legs":"halfway");
  }
}
// A wave at the red post waits out a story recording, then is answered once.
// These cases use the shipped cue list and the walk home's own lines.
const waveHome=new Function('CH','b','chat','P','dt',cut('  if(CH.waveHome>0){','  if(b.say){'));
const meet=new Function('CH','b',cut("  if(b.mid==='mark')CH.waveHome=0;",'\n'));
const post=CHILD.find(b=>b.mid==='mark'),CALL=post.say[0][1];
const BOOTS='There you are! I was about to fetch my boots.',JAR='I see you! Mind the jar!';
const real=()=>rig({bank:CAST_CUES});
for(const [key,...near] of [['past',440,204],['heels',441.5,206.7],['grown',440,212]]){
  const a=real(),line=postCall({},...near,CALL);assert.notEqual(line,CALL);
  a.chat('Elias',line);await a.run();assert.deepEqual(a.urls,['post-'+key+'.mp3']);
  assert.equal(a.voice.motion().speaker,'Elias');
}
assert.match(readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8'),/c\.waveHome>0&&c\.waveHome<=1\.8\?\{work:'greet'/);
for(const [keptJar,answer,file] of [[true,BOOTS,'road-boots.mp3'],[false,JAR,'road-jar.mp3']])for(const dt of [1/60,.1]){
  const P={stats:{lostForest:{child:{keptJar}}}};
  const start=()=>{const a=real();return [a,{waveHome:3,voice:a.voice.scope()}]};
  const tick=(a,ch,seconds)=>{for(let t=0;t<seconds;t+=dt)waveHome(ch,post,a.chat,P,dt)};
  const said=a=>a.rows.filter(row=>row.dataset.k==='Elias|'+answer).length;
  // Ordinary wave: the answer and Elias's gesture start 1.2 seconds in.
  let [a,ch]=start();
  tick(a,ch,1);assert.equal(a.rows.length,0);
  tick(a,ch,.3);await a.run();
  assert(ch.waveHome>0&&ch.waveHome<=1.8);assert.equal(said(a),1);
  assert.deepEqual(a.urls,[file]);assert.equal(a.voice.motion().speaker,'Elias');
  tick(a,ch,3);assert.equal(ch.waveHome,0);assert.equal(a.sources.length,1);
  // While a story line is said, hold the gesture.
  for(const mute of [false,true]){
    [a,ch]=start();a.chat('Elias',CALL);await a.run();
    tick(a,ch,5);
    assert(ch.waveHome>1.8);assert.equal(said(a),0);assert(!a.sources[0].stopped);
    if(mute){a.on=false;await a.run()}else await a.end();
    tick(a,ch,.3);await a.run();
    assert(ch.waveHome<=1.8);assert.equal(said(a),1);
    assert.deepEqual(a.urls,mute?['road-trail-7.mp3']:['road-trail-7.mp3',file]);
    tick(a,ch,3);assert.equal(said(a),1);
  }
  // Reaching the post drops the answer, both before it is due and while it waits.
  for(const busy of [false,true]){
    [a,ch]=start();if(busy){a.chat('Elias',CALL);await a.run()}
    tick(a,ch,busy?2:.5);meet(ch,post);if(busy)await a.end();tick(a,ch,3);
    assert.equal(said(a),0);assert.equal(a.sources.length,busy?1:0);
  }
}
// Leaving the meadow or the walk home stops the recording being said.
const hush=new Function('CH','childActive','childBeat','document',cut('function hushChildTrail(){','function keepToForest')+'hushChildTrail()');
for(const [beat,stops] of [[post,true],[CHILD.find(b=>b.bugs),true],[{},false]]){
  const a=real();a.chat('Elias',CALL);await a.run();
  const state={homeNotes:[0],pendingUse:{beat:2}};
  hush(state,()=>true,()=>beat,{querySelectorAll:s=>a.subs.children.filter(row=>
    s.split(',').some(selector=>row.classList.contains(selector.split('.')[1])))});
  assert.equal(state.pendingUse,null);
  await a.run();
  assert.equal(state.homeNotes,null);
  assert.equal(!!a.sources[0].stopped,stops);assert.equal(a.voice.scope().speaking(),!stops);
}
// Both ways off the trail hush before marking the story as left.
assert.equal(game.match(/hushChildTrail\(\);\n.*f\.away=true;/g).length,1);
assert.match(game,/hushChildTrail\(\);\n    f\.storyPlace=storyReturn/);
// The game's own greetTraveler through chat(): one remark at a time, and every gate.
function traveler(r){
  const env={paused:false,talkNpc:null,cine:null,SET:{chatter:true},toast:false,card:null,P:{x:0,y:0,stats:{lostForest:{}}},
    clock:{day:1},standing:()=>null,familiarGreeting:()=>'',roadGreeting:(n,s,c,line)=>line,
    charter:{districtFor:()=>null,witnessRecall:()=>null},watch:{},hearsThreat:()=>false,rumor:()=>'',
    inForestChapter:()=>false,childActive:()=>false,chat:r.chat,subtitles:r.subs};
  env.$=s=>s==='#subs'?r.subs:{classList:{contains:()=>env.toast}};
  env.document={getElementById:id=>env.card===id?{}:null};
  const greet=new Function('env','with(env){return ({'+cut('  greetTraveler(name,line,turn=0){','  homeCall(age){')+'}).greetTraveler}')(env);
  return {env,greet};
}
const BRAM='Step on the nail heads. There’s a beam underneath.',ILSA='Stay where the lamplight reaches.';
Object.assign(cues,{bram:{speaker:'Old Bram',text:BRAM},ilsa:{speaker:'Ilsa',text:ILSA},
  sen:{speaker:'Sen',text:'Sit down.'},me:{speaker:'You',avatar:1,text:'I hear it.'}});
r=rig();let {env,greet}=traveler(r);
for(const [key,value] of [['paused',true],['talkNpc',{}],['cine',{}],['toast',true],['card','chapCard'],['card','siteBanner'],['SET',{chatter:false}]]){
  const before=env[key];env[key]=value;assert.equal(greet('Old Bram',BRAM,1),false,key);env[key]=before;
}
assert.equal(r.rows.length,0);
assert(greet('Old Bram',BRAM,1));await r.run();
assert.equal(greet('Ilsa',ILSA,1),false);await r.run();
assert.equal(r.sources.length,1);assert(!r.sources[0].stopped);

// The speaker's gesture lasts exactly as long as the recording, through world3d's own role match.
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const match=new Function('voiceFrame','hero','frameChild','st','e',world.slice(
  world.indexOf('    let voiceLevel,speaking=false;'),world.indexOf('    animate(c.ch,'))+'return speaking');
const speaks=(e={},hero=false,child=null)=>match(r.voice.motion(),hero,child,{},e);
assert(speaks({voiceRole:'Old Bram'}));assert(!speaks({voiceRole:'Ilsa'}));
r.dismiss();assert.equal(r.rows.length,1,'the row stays while the line is said');
await r.end();assert(!speaks({voiceRole:'Old Bram'}));

// Walking off, going indoors or dying clears a remark even under a later notice.
const tidy=new Function('npcs','dist','clock','subtitles','G3','P','T','talkNpc',
  cut('function npcTick() {','/* ---------- the job board')+'npcTick()');
for(const [name,away,indoor,dead] of [['walked off',200,false,false],['indoors',0,true,false],['died',0,false,true]]){
  const a=rig(),t=traveler(a);
  t.greet('Old Bram',BRAM,1);await a.run();
  a.chat('','Found a stick.','sys');
  assert.equal(a.rows.length,2);
  const tick=(x,inside,gone)=>tidy([],()=>0,{},a.subs,{indoor:inside},{x,y:0,dead:gone},16,null);
  tick(0,false,false);assert.equal(a.rows.length,2,'a nearby remark stays');
  tick(away,indoor,dead);await a.run();
  assert.equal(a.rows.length,1,name);assert(a.sources[0].stopped,name);
  assert(!a.voice.scope().speaking(),name);
}

// A story line takes over from a passer, and no passer talks over it.
r=rig();({greet}=traveler(r));
greet('Old Bram',BRAM,1);await r.run();r.chat('Elias','Listen.');await r.run();
assert(r.sources[0].stopped&&!r.sources[1].stopped);
assert.equal(greet('Ilsa',ILSA,1),false);assert(speaks({voiceRole:'Elias'}));assert(!speaks({voiceRole:'Old Bram'}));

// The hero's lines move the hero; playing as Elias, Elias's lines do instead.
r=rig();
const hero=createVoice(()=>({ctx:{state:'running',currentTime:0,decodeAudioData:async()=>({duration:60,sampleRate:1000}),
  createBufferSource:()=>({connect(){},disconnect(){},start(){},stop(){}})},bus:{}}),
  async()=>({ok:true,arrayBuffer:async()=>null}),{cues,hero:()=>1});
const say=async(who,text)=>{
  const clip=hero.play(who,text);
  assert.equal(hero.motion().speaker,null,'no gestures while waiting on a download');
  await tick();clip.held();return hero.motion();
};
let frame=await say('You','I hear it.');
assert(match(frame,true,null,{},{}));assert(!match(frame,true,{asElias:true},{},{}));
frame=await say('Elias','Listen.');
assert(match(frame,true,{asElias:true},{},{}));assert(!match(frame,true,null,{},{}));
assert.equal((await say('Sen','Sit down.')).speaker,'Examiner Sen');

// Only the companion who was tapped takes the recording's name.
const open=new Function('onForestPath','exploringEclipse','roadCompany','paused','P','dist','toast','roadGreeting','clock','chatWith',
  game.match(/^function openSocial\(w\) \{[\s\S]*?w\.roadTurn=turn\+1;/m)[0]+'}}return openSocial')
  (()=>true,()=>true,{tobi_77:['Tobin','Step where the nails are.']},false,{stats:{lostForest:{campaign:true}}},()=>0,()=>{},
    (n,s,c,line)=>line,{},()=>{});
const tapped={name:'tobi_77',bot:true},other={name:'Duun',bot:true};
open(tapped);assert.equal(tapped.voiceRole,'Tobin');assert.equal(other.voiceRole,undefined);
console.log('HUD subtitles play exact recordings, keep their row, and give way to story lines');
