// node tools/chapter-one-replies.mjs — Chapter One choices and cricket replies for all six heroes, and the ferry tap.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createVoice} from '../js/eclipse/voice.js';
import {replyLine} from '../js/eclipse/hero-reply.js';
import {CHILD,choiceAct} from '../js/eclipse/childhood.js';

globalThis.document={hidden:false};
const frames=[];globalThis.requestAnimationFrame=fn=>frames.push(fn);
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert(a>=0&&b>a,from);return game.slice(a,b)};

const chapter=CHILD.slice(0,CHILD.findIndex(b=>b.kind==='card'&&b.n===2));
const branches=chapter.flatMap(b=>[...(b.choices||[]),...(b.shore?.choices||[])]).map(([,label])=>label);
const cricket=[...cut('function nameCricket(c){','// Only save milestones').matchAll(/\['(?:Pip|Thimble)','([^']+)'\]/g)].map(m=>m[1]);
assert.equal(branches.length,10);assert.equal(cricket.length,2);

// The ten story choices are things the child does or wants to know, not lines to
// voice: no quotes, no hero page, and each leads straight to its recorded answer.
for(const label of branches)assert(replyLine(label)===null&&!/[“”"]/.test(label),label);
const scenes=chapter.filter(b=>b.key||b.shore).map(b=>b.shore?{...b.shore,key:'shore'}:b);
assert.deepEqual(scenes.map(b=>[b.key,...b.choices.map(c=>c[0])].join(' ')),
  ['mark tall why','mare fast mine','shore boat ears','lamp far why','tin tin mother']);
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
for(const {key,choices,reply} of scenes)for(const [choice] of choices){
  const id=key+'.'+choice;
  assert(reply[choice],id);
  assert(world.includes("'"+id+"'"),'no action beat: '+id);
  assert.equal(choiceAct(key,choice,0),null,id);
  assert.equal(choiceAct(key,choice,2).w,1,id);
  assert.equal(choiceAct(key,choice,9),null,id+' settles');
  assert.deepEqual(choiceAct(key,choice,0,true),{id,w:1,t:0},id+' holds still');
}
assert.equal(choiceAct('evening','hand',2),null);
assert.equal(choiceAct('mark',undefined,2),null);
let hero=1,recorded=0,asked=[];
const player=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
  async url=>{assert(statSync(url).size>1000,url.pathname);asked.push(url.pathname.split('/').pop());return {ok:false}},{hero:()=>hero});
for(const [take,label] of cricket.entries()){
  const line=replyLine(label);
  assert(line,label);
  for(hero=1;hero<=6;hero++){
    asked=[];
    const clip=player.play('You',line);
    assert(clip,label);clip.stop();recorded++;
    assert.deepEqual(asked,['reply-'+hero+'-'+(119+take)+'.mp3'],label);
  }
}
assert.equal(recorded,12);

// The full answer, including narration, must resolve to the correct recording
// on every portrait. A missing clip must not quietly become a text-only page.
const answers={mark:['elias/tall','elias/why'],mare:['elias/fast','elias/mine'],
  shore:['cast/shore-map','elias/ferrychain'],lamp:['elias/someone','elias/inside'],tin:['cast/tin','cast/hearth-46']};
for(hero=1;hero<=6;hero++){
  const urls=[];
  const audio=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),async url=>{
    urls.push(url.pathname.split('/voice/').pop());
    return {ok:false};
  },{hero:()=>hero});
  for(const {key,choices,reply} of scenes)for(const [i,[choice]] of choices.entries()){
    const [,speaker,text]=reply[choice];
    assert.equal(speaker,'Elias');
    const clip=audio.play(speaker,text);
    assert(clip,key+'.'+choice);
    clip.stop();
    assert.equal(urls.at(-1),answers[key][i]+'.mp3');
  }
  assert.equal(urls.length,10);
}
for(const file of Object.values(answers).flat()){
  assert(statSync(new URL('../sounds/voice/'+file+'.mp3',import.meta.url)).size>1000,file);
}
// The beat follows the saved reply page, so a reload replays it and leaving drops it.
let page=null,beat,saved;
const replyAct=new Function('P','sceneDialog','childBeat','choiceAct','sceneSeconds','SET',
  cut('function replyAct(){','function eveningScene(c){')+'return replyAct')
  ({get stats(){return {lostForest:{child:saved}}}},()=>page,()=>beat,choiceAct,d=>d.visibleTime,{});
for(const b of chapter.filter(b=>b.shore||['mark','mare','lamp','tin'].includes(b.key))){
  const key=b.shore?'shore':b.key,part=b.shore?'shoreReply':'answerReply';
  for(const [choice] of (b.shore||b).choices){
    beat=b;page={pageStart:0,visibleTime:2};
    saved={beat:7,said:{[key]:choice},dialogue:{beat:7,part,line:0}};
    assert.equal(replyAct().id,key+'.'+choice);
    saved=JSON.parse(JSON.stringify(saved));assert.equal(replyAct().id,key+'.'+choice,'after reload');
    saved.dialogue.part=b.shore?'shore':'question';assert.equal(replyAct(),null,'before the answer');
    saved.dialogue.part=part;page=null;assert.equal(replyAct(),null,'page closed');
    page={pageStart:0,visibleTime:2};delete saved.dialogue;assert.equal(replyAct(),null,'moved on');
  }
}

// The ferry guard sits ahead of the Hunter's counter, so no beat may have both.
assert(!CHILD.some(b=>b.shore&&(b.hunter||b.repel)));

// A tap at the ferry waits out the coaching line and its queue, without being saved up.
const sources=[];
const ctx={state:'running',currentTime:0,decodeAudioData:async()=>({duration:60}),
  createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
let on=true;
const voice=createVoice(()=>on?{ctx,bus:{}}:null,async()=>({ok:true,arrayBuffer:async()=>null}),
  {waits:()=>true,cues:{a:{speaker:'Elias',text:'First.'},b:{speaker:'Elias',text:'Second.'}}});
const row=()=>({isConnected:true,querySelector:()=>null,classList:{add(){},remove(){}}});
const run=async()=>{for(let n=0;n<3;n++){for(let i=0;i<30;i++)await null;frames.splice(0).forEach(fn=>fn())}};
const ride=chapter.find(b=>b.shore),c={i:ride.shore.at},CH={voice};
let opened=0,ready=true;
const use=new Function('CH','P','document','childBeat','lacing','childReady','earlyTrail','shoreScene',
  cut('function childHold(){','// A repair counts once')+'return childUse')
  (CH,{stats:{lostForest:{child:c}},riding:true},{getElementById:()=>null},()=>ride,()=>false,()=>ready,()=>true,
    ()=>{opened++;voice.play('Elias','Unrecorded page.')});
const first=voice.subtitle('Elias','First.',row()),second=voice.subtitle('Elias','Second.',row());
await run();use();use();
assert.equal(opened,0,'a tap over the coaching line opens nothing');assert(!sources[0].stopped);
sources[0].onended();await run();use();
assert.equal(opened,0);assert(second.live&&sources.length===2&&!sources[1].stopped);
sources[1].onended();await run();
assert(first.live===false&&second.live===false&&opened===0,'no tap was saved');
use();assert.equal(opened,1);
// Muted sound and an unready rider keep their earlier behaviour.
on=false;voice.subtitle('Elias','First.',row());use();assert.equal(opened,2);
ready=false;use();assert.equal(opened,2);
// Walking beats wait for story speech and arrivals, never for ambient chatter.
{
  let spoken=false,can=true;
  const P={stats:{lostForest:{child:c}}},walk=CHILD.find(b=>b.leadHome),par=[];
  const hold=new Function('CH','P','childBeat','childReady',
    cut('function childHold(){','function childUse(')+'return childHold')
    ({voice:{busy:()=>spoken},par},P,()=>walk,()=>can);
  assert.equal(hold(),null);spoken=true;assert.equal(hold(),'line');
  can=false;assert.equal(hold(),null,'no wait where no tap would act');
  can=true;spoken=false;par.push({run:0});assert.equal(hold(),'arrival');
  par[0].run=null;assert.equal(hold(),null);
  const bark=createVoice(()=>({ctx,bus:{}}),()=>new Promise(()=>{}),{cues:{a:{speaker:'Elias',text:'First.'}}});
  bark.subtitle('Elias','First.',row(),true);assert(bark.speaking()&&!bark.busy(),'a bark never gates');
}
// Overlapping and cancelled fingers on a scrolling action never launder an early press.
{
  const on={},used=[],m={};
  let waiting=true;
  const button={dataset:{um:'0'},_early:false};
  new Function('moreActions','useMoreL','waitNote','useDisplayed','useKey',
    cut("moreActions.addEventListener('pointerdown'",'function holdButton('))
    ({addEventListener:(t,f)=>on[t]=f,classList:{contains:()=>true}},[m],()=>waiting&&'wait',()=>used.push(1),()=>'k');
  const target={closest:()=>button},down=isPrimary=>on.pointerdown({target,isPrimary});
  const click=(detail=1)=>on.click({target,detail,stopPropagation(){}});
  down(true);waiting=false;down(false);click();assert.equal(used.length,0,'second finger after readiness');
  down(true);click();assert.equal(used.length,1,'a fresh press acts');
  down(true);waiting=true;down(false);waiting=false;click();assert.equal(used.length,1,'second finger over a new line');
  waiting=true;down(true);waiting=false;click(0);assert.equal(used.length,2,'keyboard and assistive click after a cancel');
  waiting=true;down(true);waiting=false;down(true);click();assert.equal(used.length,3,'a cancelled early press is forgotten');
}
// The wait follows the recording's owner through interruption, a hidden tab and a reload.
{
  const made=[],audio={state:'running',currentTime:0,decodeAudioData:async()=>({duration:60}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){}};made.push(s);return s}};
  const make=()=>createVoice(()=>({ctx:audio,bus:{}}),async()=>({ok:true,arrayBuffer:async()=>null}),
    {cues:{a:{speaker:'Elias',text:'First.'}}});
  const settle=async()=>{for(let n=0;n<3;n++){for(let i=0;i<30;i++)await null;frames.splice(0).forEach(fn=>fn())}};
  let owner=make(),line=row();
  owner.subtitle('Elias','First.',line);await settle();assert(owner.busy());
  line.isConnected=false;await settle();assert(!owner.busy(),'a removed walking line releases the button');
  owner.subtitle('Elias','First.',row());await settle();
  owner.play('Elias','An unrecorded page.');assert(!owner.busy(),'a story page takes the floor');
  const held=globalThis.document;
  owner.subtitle('Elias','First.',row());await settle();
  globalThis.document={...held,hidden:true};await settle();assert(owner.busy(),'a hidden tab keeps the line');
  globalThis.document=held;await settle();made.at(-1).onended();await settle();
  assert(!owner.busy(),'ready after the return');
  owner.subtitle('Elias','First.',row());assert(owner.busy());assert(!make().busy(),'a reload starts ready');
}
// A new voice never inherits the old queue.
on=true;ready=true;
voice.subtitle('Elias','First.',row());use();assert.equal(opened,2);
CH.voice=createVoice(()=>({ctx,bus:{}}),()=>new Promise(()=>{}));
use();assert.equal(opened,3);

// Save the real riding state during a hint, then resume inside its approach.
const legTick=new Function('CH','b','P','T','chat','childGoalPx','dist','dt',
  cut('  if(b.legs && P.riding && !CH.sat){','  if(CH.waveHome>0){'));
const hint={live:true};
let heard=0;
const coach=(state,child)=>legTick(state,ride,{riding:true,stats:{lostForest:{child}}},16,
  (who,line)=>{assert.equal(line,ride.legs[child.i][1]);heard++;return hint},()=>({}),()=>4*16,.1);
const before={leg:2,legTime:5},child={i:2};
coach(before,child);coach(before,child);
assert.equal(heard,1);
const restored=JSON.parse(JSON.stringify(child));
assert(!restored.coached?.[2]);
const resumed={};
for(let n=0;n<50;n++)coach(resumed,restored);
assert.equal(heard,2);
hint.live=false;
coach(resumed,restored);
assert(restored.coached[2]);
const after={};
for(let n=0;n<50;n++)coach(after,restored);
assert.equal(heard,2);

console.log('chapter-one-replies ok: '+recorded+' takes, '+branches.length+' acted choices');
