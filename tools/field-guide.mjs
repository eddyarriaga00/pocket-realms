import {wardHistory,restoreOpening,sillPrompt} from '../js/eclipse/starts.js';
import {fieldSignal,timeLeft} from '../js/eclipse/signals.js';
import assert from 'node:assert/strict';
import {fieldTip,saveAdvice,guideMemory} from '../js/eclipse/field-guide.js';
const child={age:12,child:{beat:1,i:2}};
const tip=(args,f=child)=>fieldTip(f,args)[1];
assert.match(tip({bugs:true}),/Listen/);
assert.match(tip({ridingLesson:true,riding:true}),/Stay on Kasumi.*Rein in/);
assert.match(tip({ridingLesson:true}),/Tap Horse.*Rein in/);
assert.match(tip({riding:true}),/Tap Horse to dismount/);
const morning={campaign:true,edition:1,step:5,age:12,dawn:{intro:1},cuts:1};
for(const [cuts,count] of [[undefined,'Three cuts'],[0,'Three cuts'],[1,'Two cuts left'],['2','One cut left']]){
  const text=tip({},{...morning,cuts});
  assert.match(text,/red post.*Tap Attack/);
  assert.ok(text.includes(count));
  assert.doesNotMatch(text,/draw your blade/);
}
assert.match(tip({},{...morning,step:4}),/Leave tea/);
assert.match(tip({quietHome:true},{...morning,cottagePage:'moon'}),/second page is marked/);
assert.match(tip({quietHome:true},morning),/Found indoors/);
for(const state of [{cuts:3},{away:true},{mode:'hardcore'},{edition:0},{line:1}]){
  assert.doesNotMatch(tip({},{...morning,...state}),/red post/);
}
assert.match(tip({near:true,riding:true},{...morning,away:true}),/Pause.*Dismount.*Resume story/);
const heldMorning={...morning,away:true};
assert.match(tip({returnGoal:{}},heldMorning),/red post between the lamp and the cottage/);
assert.match(tip({returnGoal:{id:'mareCare'}},heldMorning),/rail east/);
assert.match(tip({returnGoal:{site:'chimes'}},heldMorning),/chimes/);
assert.match(tip({returnGoal:{}},{...heldMorning,line:1,cuts:0}),/lamp by the birches/);
assert.doesNotMatch(tip({returnGoal:{}},{...heldMorning,mode:'hardcore'}),/red post/);
const away={...child,away:true,storyPlace:{label:'the meadow'}};
assert.match(tip({bugs:true,floor:2},away),/first floor.*meadow/);
assert.match(tip({near:true,riding:true},away),/dismount.*Resume story/);
assert.match(tip({hunter:true}),/Soothe.*Hush/);
for(const repel of [1,2]){
  const run={hunter:true,repel};
  assert.match(tip(run),/Strike echo/);
  assert.doesNotMatch(tip(run),/baby/);
  if(repel===2)assert.match(tip({...run,testing:true,counters:1}),/Hold still/);
  assert.match(tip({...run,counters:repel}),repel===1?/lamp/:/red post/);
}
assert.match(tip({},{age:17}),/Story/);
assert.match(tip({},{age:18,college:{}}),/assignment/);
assert.match(saveAdvice(true),/permanent/);
assert.doesNotMatch(saveAdvice(true),/restore/i);
assert.match(saveAdvice(false),/Backup & restore/);
console.log('Field guide chapter, return, Hunter and save advice passed');

{
  const bug={bugs:true},carry={hunter:true},hands={...carry,repel:2};
  const ch={hunter:{},alert:.7,decoy:{},cryT:1,warned:true};
  assert.equal(fieldSignal(bug,ch,'Listen').icon,'stillHand');
  assert.equal(fieldSignal(bug,ch,'Catch').icon,'fieldJar');
  assert.equal(fieldSignal(bug,{...ch,catch:1},'Catch'),null);
  assert.equal(timeLeft(fieldSignal(carry,ch),ch),12);
  ch.cry=1;ch.bellT=1.65;
  assert.equal(timeLeft(fieldSignal(carry,ch),ch),24);
  ch.heardCry=true;
  assert.equal(timeLeft(fieldSignal(carry,ch),ch),0);
  for(const state of ['glance','hush','caught'])assert.equal(fieldSignal(carry,{...ch,[state]:1}),null);
  const gate={hunter:{},counters:1,wind:0,testing:true};
  assert.equal(fieldSignal(hands,gate).icon,'stillHand');
  gate.testing=false;gate.wind=.625;
  assert.equal(timeLeft(fieldSignal(hands,gate),gate),12);
  gate.wind=0;
  assert.equal(fieldSignal(hands,gate),null);
  gate.counters++;
  assert.match(fieldSignal(hands,gate).text,/red post/);
  assert.equal(fieldSignal(hands,{...gate,hunter:null}),null);
}

// The guide is a projection of the active slot, including paused journeys.
// Opening it must not backfill missing answers or give trust/rewards.
const journey={campaign:true,edition:1,mode:'hardcore',age:12,step:0,dawn:{road:1}};
function recall(state,expected){
  const f={...journey,...state},old=structuredClone(f);
  const text=guideMemory(f);
  assert.match(text,expected);
  assert.ok(text.length<=110);
  assert.deepEqual(f,old);
  const reload=JSON.parse(JSON.stringify(f));
  assert.equal(guideMemory({...reload,away:true}),text);
  assert.deepEqual(f,old);
}
assert.equal(guideMemory({step:7,rescue:'bridge'}),'');
for(const carry of ['bell','quiet']){
  const told={mode:'standard',step:7,child:{done:true,said:{carry,toldNight:true}}};
  recall(told,carry==='bell'?/throw my voice/:/wolf searches/);
  assert.doesNotMatch(guideMemory({...journey,...told,mode:'hardcore'}),/throw my voice|wolf circle/);
}
assert.equal(guideMemory({...journey,step:NaN}),'');
recall({},/raised me/);
for(const [reply,knocks,entry,call] of [
  [true,undefined,/knocked twice/,/Just like the bridge/],
  [false,0,/without an answer/,/couldn’t hear/],
  [false,1,/knocked once/,/heard one/],
  [false,undefined,/give him both/,/Twice on the sill/],
  [false,'1',/give him both/,/Twice on the sill/],
  ['true',1,/raised me/,/Twice on the sill/],
  [undefined,0,/raised me/,/Twice on the sill/]
]){
  const dawn={road:1,bridgeReply:reply,bridgeKnocks:knocks};
  recall({dawn},entry);
  assert.match(sillPrompt(dawn),call);
}
recall({child:{ageNow:7,said:{mark:'tall'}}},/best biscuits/);
recall({child:{ageNow:7,said:{lamp:'far'}}},/nobody came this far/);
recall({child:{ageNow:7,said:{cricket:'Pip'}},rescue:'bridge'},/Pip/);
recall({child:{el:1,said:{door:'still',lamp:'why'}}},/held the bolt/);
for(const [hare,expect] of [['wait',/sat still/],['wide',/led Elias/]]){
  recall({child:{ageNow:8,said:{hare,firstTracks:'door',shore:'boat'}}},expect);
}
recall({child:{done:true,said:{lastSupper:'rag'}}},/cloth/);
recall({step:1,seen:{farewell:'wick'},household:{response:'warn'}},/alarm/);
recall({step:2,household:{response:'help',escape:'outside'},promise:'home'},/gave me a home/);
recall({step:3,promise:'home',seen:{farewell:'wick'}},/wick/);
for(const shore of ['ears','boat','older',true,undefined]){
  const f={mode:'standard',step:5,child:{done:true,said:{shore}},seen:{mareCare:'hum',eastTrack:true}};
  recall(f,shore==='ears'?/listen for the ferry chain/:shore==='boat'?/Our own men/:/hummed/);
  recall({...f,mode:'hardcore'},/hummed/);
  recall({...f,seen:{...f.seen,wreck:'steps'}},/copied the ferry steps/);
}
recall({step:5,seen:{mareCare:'palm',wreck:'tide'}},/waterline/);
recall({step:6,study:'bridge',keepsake:'bell'},/drawings/);
for(const [rescue,expected,route] of [['bridge',/long way/,/pale stones/],['straps',/still cross/,/red banners/]]){
  const f={...journey,step:8,rescue,seen:{railHome:true}};
  recall(f,expected);
  assert.match(fieldTip(f)[1],route);
  for(const [rest,memory] of [['song',/counted steps/],['shoulder',/over my shoulder/]]){
    recall({...f,seen:{rest,railHome:true}},memory);
    assert.match(fieldTip({...f,seen:{rest}})[1],/cart/);
  }
}
for(const rescue of [true,'__proto__','constructor',null,['bridge'],{choice:'straps'}])
  recall({step:8,line:1,dialogueStop:'rest',rescue,seen:{rest:true,dispatch:'sound'}},/hurt at the crossing/);
recall({step:9,seen:{shelter:'drip',boundary:'teach',rest:'shoulder'}},/rain/);
for(const [age,match] of [[13,/bench/],[14,/marks around/],[15,/decide/],[16,/share a desk/],[17,/keeping watch/],[18,/wages/]]){
  const slot=wardHistory(age);
  // Pre-migration shortcuts actually wrote some strings in skipped years.
  const presets={cuffs:'green',shelter:'raise',...(age>13&&{handle:'pair'}),...(age>14&&{shadowMark:'chalk'}),
    ...(age>15&&{bench:'ask'}),...(age>16&&{homework:'seven'}),...(age>17&&{remedy:'third'})};
  Object.assign(slot.seen,presets);
  if(age>15)slot.family='elias';
  recall(slot,match);
  restoreOpening(slot);
  recall(slot,match);
}
recall({step:13,age:14,beganAt:13,seen:{handle:'pair',cuffs:'blue'}},/second grip/);
recall({step:13,age:15,seen:{shadowMark:'leo',handle:'wrap'}},/called Leo/);
recall({step:14,age:15,family:'time',seen:{place:true}},/asked for time/);
recall({step:14,age:16,family:'time',seen:{bench:'rest'}},/hand shook/);
recall({step:15,age:16,seen:{correction:'rope',span:'32',homework:'seven'}},/lengths of cord/);
recall({step:16,age:17,seen:{remedy:'second',fever:'cover'}},/said the second bell when/);
recall({step:16,age:17,seen:{remedy:'second',vigil:true}},/stopped me/);
recall({step:19,age:18,seen:{watch:'lamp',board:'two'}},/signal lamp/);
recall({step:20,age:18,seen:{promiseHome:'visits',debate:'fear'}},/first snow/);
const hall={step:21,age:18,hall:{oath:'glass',register:'child'}};
recall({...hall,archiveCheckpoint:{choice:'paper'}},/test the glass/);
recall({...hall,seen:{archive:'cuff',wellTest:'shade'}},/sleeve/);
recall({...hall,seen:{dispatch:'sound',archive:'cuff'}},/two knocks/);
recall({...hall,done:true,college:true,signature:'moon',seen:{postReply:'silence'}},/crescent/);
console.log('Field guide choices, shortcut defaults, incomplete history and read-only reloads passed');
