import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {objective,restoreStoryCursor,trail} from '../js/eclipse/forest.js';
import {passage,memories,sealReady,restoreAwakening} from '../js/eclipse/passage.js';
import {cartOutside} from '../js/eclipse/exam.js';
import {carryingPail,waitingMare} from '../js/eclipse/settlement.js';
import {mareEarned} from '../js/eclipse/hunt.js';

// Check the entry points too. Pure story tests don't import the DOM or WebGL renderer.
for(const file of ['js/game.js','js/r3d/world3d.js']){
  const parsed=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  assert.equal(parsed.status,0,parsed.stderr);
}
function state(step,seen){
  return {step,seen,campaign:true,edition:1,dawn:{intro:1,road:1},cuts:3,
    age:step<13?12:step<17?16:18,seasons:step>=14,publicExam:step>=18};
}
// A live water delivery needs the horse at the hitch. A detour or
// a later milestone must preserve whistle access and any real trail stop.
{
  const f=state(5,{mareWater:true});
  const trailStop=f.dawn.mareAt={x:453.8,y:207.5};
  assert.ok(carryingPail(f)&&mareEarned(f));
  assert.deepEqual(waitingMare(f),{x:444.7,y:205.1});
  assert.equal(carryingPail({...f,away:true}),false);
  assert.equal(carryingPail({...f,dawn:undefined}),false);
  assert.equal(carryingPail({...f,winter:{active:true}}),false);
  for(const id of ['mareCare','eastTrack','wreck','railHome']){
    const later={...f,seen:{mareWater:true,[id]:true}};
    assert.equal(carryingPail(later),false);
    assert.equal(waitingMare(later),trailStop);
  }
}
for(const step of [3,4,5]){
  const f={...state(step,{farewell:true}),cuts:'2',defeated:true,line:1};
  restoreAwakening(f,7);
  restoreAwakening(f,12);
  assert.equal(f.awakeLevel,7);
  assert.equal(f.awakened,true);
  assert.equal(f.line,step===3?undefined:1);
  if(step===5)assert.equal(f.cuts,2);
  assert.doesNotMatch(memories(f),/burns in the lamp|held us together/);
}
for(const step of [6,9,13,15,17,19,21]){
  const f=state(step,{});
  restoreAwakening(f,42);
  assert.equal(f.awakened,true);
  assert.equal(f.awakeLevel,undefined);
  f.awakeLevel=8;
  restoreAwakening(f,45);
  assert.equal(f.awakeLevel,8);
}
for(const [saved,expected] of [['1',1],['11',2],['bad',0],[-2,0],[1.5,1]]){
  const f={...state(15,{}),cuts:saved};
  restoreAwakening(f,9);
  assert.equal(f.cuts,expected);
  assert.equal(passage(f)?.id,expected===2?'span':undefined);
}
const pinned={...state(3,{farewell:'wick'}),line:1};
restoreAwakening(pinned,9);
assert.equal(pinned.line,1);
assert.ok(!pinned.awakened);
assert.match(memories(pinned),/burns in the lamp/);
for(const [step,seen,id] of [
  [5,{mareCare:'hum'},'eastTrack'],[5,{wreck:'steps'},'railHome'],[5,{railHome:true},'winterChoice'],
  [9,{safeRoad:true,guyRope:true},'shelter'],[9,{safeRoad:true,shelter:'drip'},undefined],
  [13,{safeRoad:true,handle:'wrap'},'shadowMark'],[13,{safeRoad:true,place:true},undefined],
  [14,{shaving:true},'thaw'],[14,{homework:'six'},undefined],
  [15,{correction:'rope'},'marks'],[15,{span:'32',marks:true},undefined],
  [16,{remedy:'third'},'vigil'],[16,{shift:true},undefined],
  [18,{revise:true},undefined],[19,{watch:'lamp'},'snag'],[19,{snag:true},'escort'],
  [19,{escort:true},undefined],[20,{lastMeal:'draw'},'walk']
]){
  const f=state(step,seen);
  const held=JSON.parse(JSON.stringify({...f,away:true}));
  assert.equal(passage(held),null);
  const resumed={...held,away:false};
  assert.equal(passage(resumed)?.id,id,JSON.stringify(f));
  assert.deepEqual(objective(resumed),objective(f));
  if(step===5)assert.ok(mareEarned(resumed));
  if(step===19){
    assert.equal(cartOutside(resumed),!seen.escort);
    assert.equal(!!sealReady(resumed),!!seen.escort);
  }
  assert.deepEqual(resumed.seen,seen);
}
for(let step=0;step<=20;step++){
  const goal=objective(state(step));
  assert.ok(goal.title&&Number.isFinite(goal.x+goal.y),String(step));
}
assert.doesNotMatch(memories(state(15,{span:'32',marks:true})),/wants me to check/);
assert.doesNotMatch(passage(state(20,{})).lines[0][2],/rope|lamp/);

for(let step=0;step<trail.length;step++){
  const slot=state(step,{rest:'song',archive:'cuff'});
  const snapshot=structuredClone(slot);
  restoreStoryCursor(slot);
  assert.deepEqual(slot,snapshot);
}
for(const college of [false,true]){
  const slot={...state(trail.length,{archive:'paper'}),age:'18',college,household:[],hall:[],winter:[],line:'2'};
  restoreStoryCursor(slot);
  assert.equal(slot.step,trail.length-1);
  assert.equal(!!slot.done,college);
  assert.equal(slot.age,18);
  assert.equal(slot.line,college?undefined:2);
  assert.equal(slot.seen.archive,'paper');
  slot.hall.field='carry';
  const replay=JSON.parse(JSON.stringify(slot));
  restoreStoryCursor(replay);
  assert.deepEqual(replay,slot);
}

// Keep the optional red-post memory separate from the bell on the same step.
for(const [cursor,line,interlude] of [
  [{line:0,bell:'read'},1,undefined],
  [{line:'2',bell:'remember'},2,undefined],
  [{line:'1'},0,undefined],
  [{line:0,dialogueStop:'measure',bell:'read'},0,true],
  [{line:'2',dialogueStop:'measure',seen:{measure:true}},undefined,undefined]
]){
  const f={...state(1,{}),...cursor};
  for(let i=0;i<2;i++){
    restoreStoryCursor(f);
    assert.equal(f.line,line);
    assert.equal(f.interlude,interlude);
    assert.equal(f.bell,cursor.bell);
    if(interlude)assert.equal(passage(f).id,'measure');
  }
}

// Rebuild a missing latch, but never fabricate a choice or grant trust.
for(const promise of ['light','home']){
  const f={...state(1,{}),supperWalk:'going',promise,household:{response:'warn',thread:'3'}};
  for(let i=0;i<2;i++){
    restoreStoryCursor(f);
    assert.equal(f.seen.measure,true);
    assert.equal(f.household.escape,'latched');
    assert.equal(f.household.held,true);
    assert.equal(f.household.escapeItem,'scarf');
    assert.equal(f.promise,promise);
    assert.equal(f.dawn.trust,undefined);
    assert.equal(f.supperWalk,undefined);
  }
  f.household.escape='open';
  restoreStoryCursor(f);
  assert.equal(f.household.escape,'open');
}
{
  const f={...state(1,{}),household:{escape:'corrupt',thread:1}};
  f.dawn.sillReply='false';
  restoreStoryCursor(f);
  assert.equal(f.household.escape,undefined);
  assert.equal(f.dawn.sillReply,undefined);
  assert.equal(f.household.thread,1);
  assert.equal(f.promise,undefined);
}
for(const first of ['mine','home','invalid']){
  const f=state(1,{measure:true});
  const shot={clip:'ferry',first,ended:true};
  f.dawn.mapStage=shot;
  restoreStoryCursor(f);
  assert.deepEqual(f.dawn.mapStage,first==='invalid'?undefined:shot);
  assert.equal(f.dawn.firstBridge,undefined);
  f.household={thread:1};
  restoreStoryCursor(f);
  assert.equal(f.dawn.mapStage,undefined);
}
{
  const f={...state(2,{measure:true}),household:{response:'freeze',escape:'outside',tug:true},
    dialogueStop:'farewell',line:'1'};
  for(let i=0;i<2;i++){
    restoreStoryCursor(f);
    assert.equal(f.household.escape,'safe');
    assert.equal(f.household.slack,true);
    assert.equal(f.household.escapeItem,'mitten');
    assert.equal(f.line,1);
    assert.equal(f.interlude,true);
    assert.equal(f.seen.farewell,undefined);
  }
}

// The second pull, the cutaway and the witness are different checkpoints.
// Restoring repeatedly must not convert any one into another or choose a reply.
for(const [household,cursor,expected] of [
  [{escape:'outside',tug:true},{line:1},'Tug once more'],
  [{tug:true},{line:1},'Tug once more'],
  [{slack:true},{},'At the birches'],
  [{slack:true},{line:'2',dialogueStop:'farewell'},'witness'],
  [{escape:'safe'},{},'At the birches'],
  [{escape:'outside',slack:true},{},'At the birches'],
  [{escape:'safe',slack:true},{line:'2',dialogueStop:'farewell'},'witness'],
]){
  const f={...state(2,{measure:true}),household:{response:'warn',...household},...cursor};
  f.dawn.trust={Elena:1};
  for(let i=0;i<2;i++){
    restoreStoryCursor(f);
    assert.equal(f.household.tug,true);
    assert.equal(f.seen.farewell,undefined);
    assert.equal(f.dawn.trust.Elena,1);
    if(expected==='witness'){
      assert.equal(f.interlude,true);
      assert.equal(f.line,2);
      assert.equal(passage(f).id,'farewell');
    }else{
      assert.equal(f.line,undefined);
      assert.equal(objective(f).title,expected);
    }
  }
}
// Losing the household record does not erase a named checkpoint or
// authorize assigning a witness, a promise or a thread choice.
for(const line of [0,1,2]){
  const f={...state(2,{measure:true}),dialogueStop:'farewell',line};
  for(let i=0;i<2;i++){
    restoreStoryCursor(f);
    assert.equal(passage(f).id,'farewell');
    assert.equal(f.line,line);
    assert.equal(f.household,undefined);
    assert.equal(f.promise,undefined);
    assert.equal(f.seen.farewell,undefined);
    assert.equal(f.dawn.trust,undefined);
  }
}
for(const farewell of ['wick','wrist']){
  const f={...state(2,{measure:true,farewell}),household:{escape:'outside'},line:2,interlude:true};
  restoreStoryCursor(f);
  assert.equal(f.line,undefined);
  assert.equal(f.interlude,undefined);
  assert.equal(f.seen.farewell,farewell);
  assert.equal(f.household.escape,'safe');
  assert.equal(passage(f),null);
}
{
  const f=state(9,{safeRoad:true,boundary:'promise'});
  f.dawn.trust={Daniel:'0',Elena:'2'};
  f.dawn.visits='yes';
  restoreStoryCursor(f);
  assert.deepEqual(f.dawn.trust,{Elena:2});
  assert.deepEqual(f.dawn.visits,{});
  assert.equal(passage(f).id,'guyRope');
}
console.log('Held checkpoints, partial campaign records and entry point syntax passed');
