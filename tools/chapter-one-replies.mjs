// node tools/chapter-one-replies.mjs — every Chapter One answer for all six heroes, and the ferry tap.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createVoice} from '../js/eclipse/voice.js';
import {replyLine} from '../js/eclipse/hero-reply.js';
import {CHILD} from '../js/eclipse/childhood.js';

globalThis.document={hidden:false};
const frames=[];globalThis.requestAnimationFrame=fn=>frames.push(fn);
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert(a>=0&&b>a,from);return game.slice(a,b)};

const chapter=CHILD.slice(0,CHILD.findIndex(b=>b.kind==='card'&&b.n===2));
const branches=chapter.flatMap(b=>[...(b.choices||[]),...(b.shore?.choices||[])]).map(([,label])=>label);
const cricket=[...cut('function nameCricket(c){','// Only save milestones').matchAll(/\['(?:Pip|Thimble)','([^']+)'\]/g)].map(m=>m[1]);
assert.equal(branches.length,10);assert.equal(cricket.length,2);

// Ten story answers are still caption-only. A recording should change this audit.
const captionOnly=new Map(branches.map(label=>[label,[1,2,3,4,5,6]]));
let hero=1,recorded=0,asked=[];
const player=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
  async url=>{assert(statSync(url).size>1000,url.pathname);asked.push(url.pathname.split('/').pop());return {ok:false}},{hero:()=>hero});
for(const label of [...branches,...cricket]){
  const line=replyLine(label),silent=[];
  assert(line,label);
  for(hero=1;hero<=6;hero++){
    asked=[];
    const clip=player.play('You',line),take=cricket.indexOf(label);
    if(clip){
      clip.stop();recorded++;
      assert.deepEqual(asked,['reply-'+hero+'-'+(119+take)+'.mp3'],label);
    }else{silent.push(hero);assert.deepEqual(asked,[],label)}
  }
  assert.deepEqual(silent,captionOnly.get(label)??[],label);
}
assert.equal(recorded,12);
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
  cut('function childUse(handsDone){','// A repair counts once')+'return childUse')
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

console.log('chapter-one-replies ok: '+recorded+' takes, '+[...captionOnly.values()].flat().length+' caption-only');
