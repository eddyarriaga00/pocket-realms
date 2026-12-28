// Trail name tags stay clear of captions, speech and prompts as they come and go.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {placeCue} from '../js/eclipse/rivalries.js';

const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const source=name=>game.match(new RegExp('function '+name+'\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'))[0];
let reads=0,queries=0;
const node=(rect,extra={})=>({offsetWidth:rect?.[2]||0,offsetHeight:rect?.[3]||0,children:[],parentNode:{},
  getBoundingClientRect(){reads++;const [left=0,top=0,width=0,height=0]=this.rect||[];return {left,top,width,height,right:left+width,bottom:top+height}},
  rect,...extra});
const nodes=Object.fromEntries(['#btns','#toast','#banner','#bUse','#subs','#useMore','#hud','#hud .tl'].map(k=>[k,node()]));
const quest=node(null,{id:"quest"});
let banner=null,toasts=[],lines=[],sizes,changes,settled;
const document={
  getElementById:id=>{assert.equal(id,'siteBanner');queries++;return banner},
  querySelectorAll:q=>{queries++;const all=q.split(',');return [...(all.includes('#quest')?[quest]:[]),...(all.includes('#toast.on')?toasts:[]),...(all.includes('#subs .line')?lines:[])]},
  addEventListener:(type,fn)=>{settled=fn},removeEventListener:()=>{settled=null}
};
class ResizeObserver{
  constructor(fn){this.fn=fn;this.seen=new Set;this.due=false;sizes=this}
  observe(el){if(!this.seen.has(el)){this.seen.add(el);this.due=true}}
  unobserve(el){this.seen.delete(el)}
  disconnect(){this.seen.clear();this.due=false}
  flush(){if(this.due){this.due=false;this.fn()}}
}
class MutationObserver{
  constructor(fn){this.fn=fn;this.targets=new Map;changes=this}
  observe(el,options){this.targets.set(el,options)}
  disconnect(){this.targets.clear()}
}
const voice=node([60,220,260,40],{parentNode:null,remove(){this.parentNode=null}});
voice.getBoundingClientRect=()=>{reads++;const [left,top,width,height]=voice.parentNode?voice.rect:[0,0,0,0];return {left,top,width,height,right:left+width,bottom:top+height}};
const hud={appendChild:el=>el.parentNode=hud};
const ui={width:382,height:580},SET={lefty:true,ui:1.3},P={stats:{lostForest:{campaign:true,edition:1,step:2}}};
const world=new Function('document','window','ResizeObserver','MutationObserver','ui','SET','P','$','hearthVoice','hudRoot',
  'const DPR=1,touchUI=true,hearthName={},hearthLine={},ROOM={},hudText=()=>{},occupiedTags=[],trailControls=[],trailStatus=[],cueBoxes=[],cueEdge=[];'+
  'let hudFocused=false,trailObserver,trailNotices,tagLeft,tagScale,tagFocus,tagColumn;const hudZone=()=>false;'+
  ['earlyTrail','duoColumn','watchTrailControls','watchTrailNotices','tagBlocked','overlapsTag','renderHearthVoice'].map(source).join('\n')+
  'return {watch:watchTrailControls,cues:cueBoxes,blocked:tagBlocked,focus:v=>hudFocused=v,speak:renderHearthVoice}')
  (document,{ResizeObserver,MutationObserver},ResizeObserver,MutationObserver,ui,SET,P,k=>nodes[k],voice,hud);

const tag=()=>world.blocked(120,230,230,260);
const frame=()=>{world.watch();sizes.flush()};
const change=()=>{changes.fn();sizes.flush()};
const resize=el=>{assert.ok(sizes.seen.has(el),'size is watched');sizes.fn()};
frame();
assert.equal(tag(),false);
quest.rect=[10,20,175,65];
lines=[node([180,360,100,40],{classList:{contains:key=>key==='line'}})];
change();
const aboveHint=()=>placeCue(110,104,30,18,3,382,580,[world.cues]).y;
assert.equal(aboveHint(),147,'room for the hint on the frame speech ends');
lines=[];change();assert.equal(aboveHint(),107,'ordinary bounds once settled');
quest.rect=null;change();
for(const el of [nodes['#hud'],nodes['#hud .tl'],nodes['#hud'].parentNode,nodes['#subs'],nodes['#useMore']])
  assert.deepEqual(changes.targets.get(el),{childList:true});

banner=node([10,192,190,80]);change();assert.equal(tag(),true,'delayed caption');
banner=node([10,400,190,80]);change();assert.equal(tag(),false,'replaced caption');
banner=node([10,192,190,80]);change();banner=null;change();assert.equal(tag(),false,'removed early');
toasts=[node([60,220,260,40])];change();assert.equal(tag(),true,'toast');
toasts=[];change();assert.equal(tag(),false,'toast dismissed mid-transition');
lines=[node([60,220,260,40])];change();assert.equal(tag(),true,'subtitle');
lines=[];change();assert.equal(tag(),false,'subtitle dismissed');
world.speak({text:'Six.',speaker:'Lily'});change();assert.equal(tag(),true,'hearth speech');
world.speak(null);assert.equal(voice.parentNode,null);change();assert.equal(tag(),false,'hearth speech dismissed');
banner=node([10,100,190,80]);change();assert.equal(tag(),false);
banner.rect=[10,192,190,80];resize(nodes['#hud .tl']);assert.equal(tag(),true,'caption pushed down');
banner.rect=[10,100,190,80];resize(nodes['#hud .tl']);assert.equal(tag(),false,'caption moved back');
banner=null;change();
banner=node([10,400,190,80]);change();Object.assign(ui,{width:580,height:382});banner.rect=[10,192,190,80];
resize(ui);assert.equal(tag(),true,'rotation');
Object.assign(ui,{width:382,height:580});banner=null;change();
lines=[node([60,220,260,40])];settled({target:{matches:()=>true}});sizes.flush();assert.equal(tag(),true,'settled');
lines=[];settled({target:{matches:()=>false}});sizes.flush();assert.equal(tag(),true,'unrelated transition');
change();
nodes['#useMore'].children=[node([100,240,100,44])];change();assert.equal(tag(),true,'Talk prompt');
nodes['#useMore'].children=[];change();assert.equal(tag(),false);

const before=[reads,queries];
for(let i=0;i<300;i++){frame();tag()}
assert.deepEqual([reads,queries],before,'idle frames never touch the DOM');

for(const [key,value] of [['ui',1],['lefty',false]]){
  const before=changes;SET[key]=value;frame();
  assert.equal(before.targets.size,0,key);assert.notEqual(changes,before,key);
}
P.stats.lostForest.away=true;banner=node([10,192,190,80]);change();assert.equal(tag(),true,'detour');
banner=null;change();assert.equal(tag(),false);
const old=changes;world.focus(true);banner=node([10,192,190,80]);frame();
assert.equal(old.targets.size,0);assert.equal(tag(),true,'hidden HUD');
banner=null;change();
Object.assign(P.stats.lostForest,{step:9,age:12});frame();assert.equal(tag(),false);
banner=node([10,192,190,80]);change();assert.equal(tag(),true,'age 12 Aozora');
for(const off of [{age:13},{age:12,mode:'hardcore'}]){
  Object.assign(P.stats.lostForest,off);world.watch();
  assert.equal(changes.targets.size,0);assert.equal(settled,null);assert.equal(tag(),false,JSON.stringify(off));
  Object.assign(P.stats.lostForest,{age:12,mode:'standard'});frame();
}
Object.assign(P.stats.lostForest,{age:15});banner=node([10,192,190,80]);world.watch(true);
assert.equal(world.cues.length,0,'no bounds before the first delivery');sizes.flush();
assert.ok(world.cues.length,'bout bounds outside the column');assert.equal(tag(),false,'bout leaves name tags alone');
P.stats.lostForest.age=12;world.watch(true);sizes.flush();assert.equal(tag(),true,'column entered mid-bout');
P.stats.lostForest.age=15;world.watch(true);sizes.flush();assert.equal(tag(),false,'column left mid-bout');
world.watch(false);assert.equal(world.cues.length,0,'bout bounds released');banner=null;
delete P.stats.lostForest;world.watch();assert.equal(changes.targets.size,0);assert.equal(tag(),false,'Classic');
// The real float loop: a bout cue older than a full queue still draws, once bounds exist or not.
const loop=game.match(/  for\(let i=texts\.length-1,drawn=0;[\s\S]*?\n  \}\n/)[0];
const paint=new Function('texts','cueBoxes','placeCue',
  'const DPR=1,ui={width:594,height:368},occupiedTags=[],ux={},seen=[],hudZone=()=>false,overlapsTag=()=>false,'+
  'toS=(x,y)=>[x,y],ink=(x,y,text)=>seen.push(text),label=ink;'+loop+'return seen');
const float=(text,bout)=>({x:300,y:200,text,bout,life:1,pop:0,big:true,col:'#fff'});
const queue=[float('Watch…',true),...Array.from({length:30},(_,i)=>float('hit '+i))];
const shown=paint(queue,[0,594,0,40],placeCue);
assert.ok(shown.includes('Watch…'),'crowded queue keeps the bout cue');
assert.equal(shown.length,25,'ordinary floats stay capped');
assert.deepEqual(paint(queue,[],placeCue),shown,'cue stays visible during observer startup');
assert.ok(paint([float('Touch!',true)],[],placeCue).includes('Touch!'),'cue draws before bounds arrive');
console.log('trail tags ok');
