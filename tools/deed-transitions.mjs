// Skip, held input, reload, shots and choices around the player's story
// actions, running the shipped dialogue and game functions. node tools/deed-transitions.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forestScene,sceneDialog} from '../js/eclipse/forest.js';
import {CHILD,homecoming} from '../js/eclipse/childhood.js';
import {DEEDS,shoreDeeds} from '../js/eclipse/deeds.js';
import {passage} from '../js/eclipse/passage.js';
import {fakeFrames,read} from './read-time.mjs';

let dialog=null;
function node(){
  const found={},kids=[],listeners=[];
  const classes=new Set();
  return {dataset:{},style:{setProperty(){},removeProperty(){}},
    classList:{add:(...c)=>c.forEach(x=>classes.add(x)),remove:(...c)=>c.forEach(x=>classes.delete(x)),
      toggle(c,on=!classes.has(c)){on?classes.add(c):classes.delete(c)},contains:c=>classes.has(c)},
    kids,listeners,open:false,isConnected:true,hidden:false,textContent:'',
    get childElementCount(){return kids.length},get firstChild(){return kids[0]??=node()},
    querySelector(q){return q==='footer button'?kids[0]||found.footer?.kids[0]||null:found[q]??=node()},
    querySelectorAll:()=>[],contains:()=>true,append(...x){kids.push(...x)},after(){},prepend(){},replaceWith(){},before(){},
    replaceChildren(){kids.length=0},remove(){this.isConnected=false},setAttribute(){},getAttribute:()=>null,removeAttribute(){},
    addEventListener(type,fn,capture){listeners.push({type,fn,capture})},focus(){},
    showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({width:0,height:0,top:0,left:0})};
}
globalThis.document={hidden:false,body:{...node(),append:x=>dialog=x},createElement:node,
  getElementById:()=>dialog?.open?dialog:null,querySelector:()=>null,addEventListener(){},removeEventListener(){}};
globalThis.window=globalThis;
globalThis.Image=function(){return node()};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
fakeFrames();
globalThis.cancelAnimationFrame=()=>{};

const buttons=()=>dialog.querySelector('footer').kids;
const labels=()=>buttons().map(b=>b.textContent);
const press=label=>{const b=buttons().find(b=>b.textContent===label);assert.ok(b,label+' in '+labels());read();b.onclick({stopPropagation(){}})};

const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const shipped=name=>{const i=game.indexOf('function '+name+'(');assert.ok(i>=0,name);return game.slice(i,game.indexOf('\n}',i)+2)};

/* The arrival night, through the shipped conversation and scene. */
const beat=CHILD.findIndex(b=>b.cast&&b.deeds),crossing=CHILD[beat];
function night(saved){
  const c={beat,...(saved&&{dialogue:{...saved}})},CH={par:[{who:'mother',x:447.55,y:293.6},{who:'father',x:448.4,y:293.4}],given:null};
  const P={x:447.9*16,y:292.1*16,angle:0,look:{},stats:{lostForest:{child:c}}},log={saves:0,sounds:[],next:0};
  const talk=new Function('world',`
    const {P,CH,CHILD,DEEDS,shoreDeeds,forestScene,crossing}=world,T=16,SET={};let paused=false;
    const childBeat=()=>crossing,childActive=()=>true,earlyTrail=()=>true,releaseControls=()=>{},resetTiming=()=>{},overlayOpen=()=>false;
    const save=()=>world.log.saves++,sfx=id=>world.log.sounds.push(id),buzz=()=>{},faceAngle=()=>'',childNext=()=>world.log.next++;
    ${shipped('childScene')}
    ${shipped('childConversation')}
    return part=>childConversation(crossing,P.stats.lostForest.child,part);
  `)({P,CH,CHILD,DEEDS,shoreDeeds,forestScene,crossing,log});
  dialog=null;talk(saved?.part||'');
  return {c,CH,P,log};
}
const line=rows=>crossing.lines.findIndex(row=>row[0]===rows);
// Press each action, then Continue.
let n=night();
press('Continue');
assert.deepEqual(labels(),['Take the bell','Skip']);
assert.equal(dialog.pending,'bell');
press('Take the bell');
assert.deepEqual(labels(),['Continue']);
assert.equal(dialog.deed.id,'bell');
assert(buttons()[0].disabled);
buttons()[0].onclick({stopPropagation(){}});
assert.equal(dialog.deed.id,'bell','a double tap cannot cut the exchange short');
assert.equal(n.c.dialogue.line,line('dad'),'the action does not turn the page');
press('Continue');
assert.deepEqual(labels(),['Open your coat for him','Skip']);
assert.equal(dialog.deed,null,'the last pose is let go');
assert.equal(n.CH.given,null,'his mother still holds him');
press('Open your coat for him');
assert.equal(n.CH.given,beat);
assert(buttons()[0].disabled);
assert.equal(dialog.querySelector('p').textContent,'Elias folds his coat around you.');
assert.ok(Math.abs(n.P.angle-Math.atan2(293.6-292.1,447.55-447.9))<1e-9,'faces his mother');
press('Continue');
assert.match(dialog.querySelector('p').textContent,/Stay where the light reaches\./);
press('Continue');
assert.match(dialog.querySelector('p').textContent,/Leave the light on/);
assert.equal(n.log.next,0);
press('Continue');
assert.equal(n.log.next,1);assert.equal(dialog.open,false);
// Skip both: same pages, same single finish, and he still carries the baby.
n=night();press('Continue');press('Skip');assert.equal(n.CH.given,null);press('Skip');
assert.equal(n.CH.given,beat);press('Continue');assert.equal(n.log.next,0);press('Continue');assert.equal(n.log.next,1);
// Reload on either action page offers it again with nothing half done.
for(const [at,label] of [['dad','Take the bell'],['handover','Open your coat for him']]){
  n=night({beat,part:'walk',line:line(at)});
  assert.deepEqual(labels(),[label,'Skip'],at);assert.equal(n.CH.given,null,at);assert.equal(n.log.next,0);
}
n=night({beat,part:'walk',line:line('handover')+1});
assert.equal(n.CH.given,beat,'after the handover he has the baby');
assert.match(dialog.querySelector('p').textContent,/Stay where the light reaches\./);
n=night({beat,part:'walk',line:line('handover')+2});
assert.equal(n.CH.given,beat);
assert.match(dialog.querySelector('p').textContent,/Leave the light on/);
press('Continue');assert.equal(n.log.next,1);
// A held key cannot repeat through the pages, and the lifting finger of the
// tap that opened a page cannot answer it.
n=night({beat,part:'walk',line:line('dad')});
let stopped=0;const held={key:'Enter',repeat:true,preventDefault(){stopped++},stopPropagation(){}};
dialog.onkeydown(held);assert.equal(stopped,1);
const [down,guard]=['pointerdown','click'].map(type=>dialog.listeners.find(l=>l.type===type&&l.capture===true).fn);
const click=()=>{let blocked=false;guard({isTrusted:true,detail:1,preventDefault(){blocked=true},stopImmediatePropagation(){}});return blocked};
assert.equal(click(),true);down();read();assert.equal(click(),true,"a press begun while speaking stays blocked");
down();assert.equal(click(),false);
dialog.close();

// Pressing a thread option commits it immediately. The following shot
// has its own page and cannot advance the decision twice.
for(const [value,label] of passage({edition:1,step:2,household:{escape:'outside'},seen:{},dawn:{}}).choices){
  const part=passage({edition:1,step:2,household:{escape:'outside'},seen:{},dawn:{}});
  const page={step:-1,line:2,age:12},done=[];
  dialog=null;forestScene(page,()=>done.push(page.result),()=>{},part);
  assert.equal(sceneDialog(),dialog);
  press(label);assert.deepEqual(done,[value]);
  assert.equal(sceneDialog(),null);
  dialog=null;forestScene({step:-1,line:0,age:12},()=>{},()=>{},
    {id:'threadTied',performed:part.choiceDeeds[value],lines:[['cairn','At the birches','The thread.']],action:'Continue'});
  assert.equal(sceneDialog(),dialog);
  assert.equal(dialog.deed.id,value);
  press('Continue');assert.deepEqual(done,[value]);
  assert.equal(sceneDialog(),null);
}

/* Third morning repairs, through the shipped walk and clock. */
const {narrated}=await import('../js/eclipse/voice.js');
const repairs=CHILD.find(b=>b.repairs);
function yard(i=0,from=repairs.pts[0]){
  const c={i},P={x:(from[0]-1.2)*16,y:(from[1]+.9)*16,angle:0,atkT:0,dashT:0,jT:0,moving:false,stats:{lostForest:{child:c}}};
  const world={P,CH:{deed:null},input:{x:0,y:0},keys:[0,0],DEEDS,saves:0,next:0,camera:0,walls:()=>false,said:[]};
  const api=new Function('world','narrated',`
    const {P,CH,input,DEEDS}=world,T=16;
    const readKeys=()=>world.keys,releaseControls=()=>{},blocked=(x,y)=>world.walls(x/T,y/T),faceAngle=()=>'',sfx=()=>{};
    const chat=(who,text,cls,voice,reading)=>{world.reading=reading;world.said.push(text)},renderUsePrompt=()=>{},renderQuest=()=>{},camRecentre=()=>world.camera++;
    const save=()=>world.saves++,childNext=()=>world.next++;
    const toast=()=>{},staging={arm(){}},workStart=(id,done)=>world.work={id,done};
    ${shipped('trailReading')}
    ${shipped('repairPath')}
    ${game.slice(game.indexOf('const repairPoints='),game.indexOf('function repairStart('))}
    ${shipped('repairStart')}
    ${shipped('repairTick')}
    ${shipped('repairDone')}
    return {start:b=>repairStart(b,P.stats.lostForest.child),tick:b=>repairTick(b,1/30)};
  `)(world,narrated);
  const run=(seconds=4)=>{for(let t=0;t<seconds&&world.CH.deed;t+=1/30)api.tick(repairs)};
  return {world,c,P,run,start:()=>api.start(repairs),tick:()=>api.tick(repairs)};
}
for(const [i,target] of repairs.pts.entries()){
  const y=yard(i,target);y.start();
  const point=[[441.6,206.6],[439.96,210.5],target.slice(0,2)][i];
  assert.deepEqual(y.world.CH.deed.at.slice(0,2),point,'hand reaches the fitting');
  assert.equal(y.world.CH.deed.walking,true);assert.equal(y.c.i,i,'nothing counted on the press');
  y.run(1.1);assert.equal(y.c.i,i);assert.equal(y.world.saves,0);
  y.run();
  if(i===2){
    // The plank is knocked by hand, so arriving alone earns nothing.
    assert.equal(y.world.work.id,'knock');assert.deepEqual([y.c.i,y.world.next],[2,0]);
    y.world.work.done();assert.equal(y.world.said.at(-1),target[2]);
  }
  assert.equal(y.world.reading,true,'repair earns its narrator line');
  assert.deepEqual([y.P.x/16,y.P.y/16],repairs.stands[i]);
  assert.equal(y.c.i,i+1);assert.equal(y.world.camera,0,'the view stays the player’s');
  assert.deepEqual([y.world.saves,y.world.next],i===2?[0,1]:[1,0]);
}
// Stick, keys or a strike before the end leave it unmended, walking or working.
for(const at of [.2,.6])for(const interrupt of [y=>y.world.input.x=1,y=>y.world.keys=[0,-1],y=>y.P.atkT=.2]){
  const y=yard(2,repairs.pts[2]);y.start();y.run(at);interrupt(y);y.tick();
  assert.equal(y.world.CH.deed,null);assert.deepEqual([y.c.i,y.world.saves,y.world.next],[2,0,0]);
}
// Pressing again while he works does not restart it.
const twice=yard();twice.start();twice.run(1);const first=twice.world.CH.deed;twice.start();assert.equal(twice.world.CH.deed,first);
// A completely blocked approach never teleports or earns credit.
const walled=yard(),initial=[walled.P.x,walled.P.y];
walled.world.walls=()=>true;walled.start();
assert.deepEqual([walled.P.x,walled.P.y],initial);assert.equal(walled.world.CH.deed,null);
const around=yard(1,[439.9,209.6]);
around.world.walls=(x,y)=>Math.abs(x-439.5)<.7&&Math.abs(y-210.5)<.7;
around.start();assert.ok(around.world.CH.deed.path.length>1);
for(let n=0;n<225&&around.world.CH.deed;n++){
  const x=around.P.x,y=around.P.y;around.tick();
  assert.ok(Math.hypot(around.P.x-x,around.P.y-y)<1);
  assert.ok(!around.world.walls(around.P.x/16,around.P.y/16));
}
assert.equal(around.c.i,2);
assert.match(shipped('childReady'),/CH\.deed\)return false/,'no prompt while he works');
assert.match(shipped('childEnter'),/CH\.deed=null;CH\.given=null;/,'a reload starts clean');

/* Story shots frame the pair only on the action pages, and change nothing. */
const from=game.indexOf('globalThis.__chapterShot=');
const shots=new Function('world',`
  const {P,CH}=world,T=16,innerWidth=390,gameHeight=800,r3=null,ROOM={},globalThis={};
  const childBeat=()=>world.beat,childActive=()=>true,onForestPath=()=>false;
  ${game.slice(from,game.indexOf('\n};',from)+3)}
  return globalThis.__chapterShot;
`);
const stage={beat:crossing,P:{x:447.9*16,y:292.1*16,angle:1,stats:{lostForest:{}}},CH:{par:[{x:447.55,y:293.6},{x:448.4,y:293.4}]}};
const before=JSON.stringify([stage.P,stage.CH]),shot=shots(stage);
for(const index of [0,3])assert.equal(shot('mum','',index),null,'the usual shot returns');
for(const index of [1,2]){
  const view=shot('dad','',index);
  assert.ok(Math.hypot(view.at.x-447.9,view.at.y-292.1)<.3&&view.dist<3,'both in frame');
}
assert.equal(JSON.stringify([stage.P,stage.CH]),before);

/* Shino's ferry answer: hurried taps cannot pass it, a resume returns to it, and its marks stay. */
const answers=homecoming(CHILD.find(b=>b.returnHome),{said:{shore:'boat'}},2);
let page,turned,done=0;
const answer=line=>{
  dialog?.close();dialog=null;turned=[];page={step:-1,line,age:7};
  forestScene(page,()=>done++,()=>turned.push(page.line),{id:'homecoming',lines:answers,choices:null,action:'Continue'},2);
};
const tapNow=()=>buttons()[0].onclick({stopPropagation(){}});
answer(1);
assert.equal(dialog.homeAct,'dotsPoint');
for(let i=0;i<5;i++)tapNow();
assert.deepEqual([page.line,turned,done],[1,[],0],'a hurried tap cannot skip the answer');
answer(1);
assert.equal(dialog.homeAct,'dotsPoint','a resume returns to the point');
press('Continue');
assert.equal(page.line,2);assert.equal(dialog.flourMarks,true,'the two marks stay on the board');
tapNow();tapNow();
assert.equal(page.line,2,'the tap that turned the page cannot answer the next');

console.log('Story action transitions hold.');
