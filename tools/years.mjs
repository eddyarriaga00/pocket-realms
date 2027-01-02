import {wardStart,wardHistory,yearMemory,firstPlayedStep} from '../js/eclipse/starts.js';
import {heroAge,ageLabel,chapterFor} from '../js/eclipse/growth.js';
import assert from 'node:assert/strict';
import {passage,memories} from '../js/eclipse/passage.js';
import {settle,restoreSettlement,roadLine} from '../js/eclipse/settlement.js';
import {familyLine,replies,familyMemory} from '../js/eclipse/years.js';

for(const shadowMark of ['chalk','leo',undefined]){
  const line=familyLine({step:15,line:0,seen:{place:true,shadowMark}})[2];
  assert.match(line,shadowMark==='chalk'?/chalk/:shadowMark==='leo'?/called out/:/asks you to watch/);
}
const reload=f=>JSON.parse(JSON.stringify(f));
const start={edition:1,step:13,age:12,seen:{safeRoad:true},dawn:{}};
assert.equal(passage({...start,seen:{}}),null);
assert.equal(passage({...start,line:0}),null);
for(const choice of [0,1]){
  let f=reload(start);
  for(const [id,age] of [['cuffs',12],['handle',13],['shadowMark',14],['place',15]]){
    const stop=passage(f);
    assert.equal(stop.id,id);
    assert.equal(f.age,age);
    for(const line of stop.lines.keys()){
      assert.deepEqual(passage(reload({...f,line,interlude:true})).lines[line],stop.lines[line]);
    }
    const answer=stop.choices?.[choice][0];
    settle(f,id,answer);
    f.seen[id]=answer||true;
    f=reload(f);
    const before=reload(f);
    settle(f,id,answer);
    assert.deepEqual(f,before);
  }
  assert.equal(f.age,15);
  assert.equal(passage(f),null);
  assert.equal(Object.values(f.dawn.trust).reduce((a,b)=>a+b,0),3);
  for(const [family] of replies){
    const saved=reload({...f,step:14,line:1,family});
    assert.ok(familyLine(saved)[2]);
    assert.ok(memories(saved).includes(familyMemory[family]));
    saved.line=2;
    assert.equal(familyLine(saved)[2].includes('drawer'),family==='time');
    assert.equal(passage({...saved,line:null,age:16}).id,'homework');
  }
}
console.log('Ages, restored fragments, trust, three foster responses and school handoff passed');

// New journeys arrive before their first decision. A reload must not replay the
// storm, skip that decision or award an exam result.
const positions=new Set();
for(const [age,id] of [[13,'handle'],[14,'shadowMark'],[15,'place'],[16,'homework'],[17,'fever'],[18,'fee']]){
  const start=wardStart('age'+age);
  const f={campaign:true,edition:1,...wardHistory(start.age)};
  assert.equal(start.stage.age,heroAge(f));
  const {x,z,yaw}=start.stage,stop=passage(f);
  const dx=stop.x/16-x,dz=stop.y/16-z;
  assert.ok(!positions.has(x+','+z));
  positions.add(x+','+z);
  assert.ok(Math.hypot(dx,dz)>2&&Math.hypot(dx,dz)<7,'start a short walk from '+id);
  assert.ok(Math.cos(yaw-Math.atan2(-dx,-dz))>.99,'warm the correct view for '+id);
  assert.equal(firstPlayedStep(reload(f)),f.step);
  assert.ok(yearMemory(f));
  assert.equal(yearMemory({...f,away:true}),yearMemory(f));
  assert.equal(firstPlayedStep({...f,beganAt:undefined}),0);
  assert.equal(f.age,age);
  assert.equal(passage(reload(f)).id,id);
  assert.ok(f.dawn.intro && !f.child && !f.done && !f.score && !f.college);
  f.seen[id]=true;
  assert.equal(wardHistory(age).seen[id],undefined);
}
for(const key of ['canon','child','age19',undefined])assert.equal(wardStart(key),null);
console.log('Six later story starts, portraits and independent histories passed');

// Some saves kept completion flags without the original choice identifiers.
{
  const partial=reload({...start,seen:{safeRoad:true,cuffs:true,handle:true,wreck:true}});
  assert.doesNotMatch(passage(partial).lines[0][2],/wrapping|grip/);
  partial.seen.shadowMark=true;
  assert.doesNotMatch(passage(partial).lines[0][2],/green|blue/);
  assert.doesNotMatch(memories(partial),/blue|green|bind split wood|marked the tide/);
  partial.seen.place=true;
  assert.doesNotMatch(familyLine({...partial,step:15,line:0})[2],/called out|chalk/);
  for(const [family] of replies){
    const interrupted=reload({...start,step:14,line:1,family});
    assert.deepEqual(familyLine(interrupted),familyLine({...interrupted,seen:{place:true}}));
    if(family==='time')assert.match(familyLine(interrupted)[2],/form away/);
  }
}

// A saved birthday is enough to rule out earlier tasks, even without answers.
for(const [age,id] of [[13,'handle'],[14,'shadowMark'],[15,'place']]){
  const f=reload({...start,age});
  const s=passage(f);
  assert.equal(s.id,id);
  assert.equal(passage(reload({...f,line:1,interlude:true,dialogueStop:id})).id,id);
  settle(f,id,s.choices?.[1][0]);
  assert.equal(f.age,Math.min(15,age+1));
  assert.equal(f.seen.cuffs,undefined);
}


// A save can land on either side of the family response, or on a separate
// school errand that uses the same step and page numbers.
for(const family of ['accept','time','elias','both','arlen']){
  const current=['accept','time','elias'].includes(family);
  for(const line of [0,1,2,99,undefined]){
    const saved=reload({...start,step:14,age:15,family,line});
    restoreSettlement(saved);
    assert.equal(saved.line,line===0||line===99?1:line);
    assert.equal(!!saved.seasons,current);
    assert.equal(saved.family,family);
    if(line===undefined)assert.equal(passage(saved).id,current?'bench':'homework');
    const restored=reload(saved);
    restoreSettlement(restored);
    assert.deepEqual(restored,saved);
  }
}
for(const line of [0,1]){
  const errand=reload({...start,step:14,line,interlude:true,age:15,family:'time',seasons:true,dialogueStop:'shaving',seen:{brace:true}});
  const before=reload(errand);
  restoreSettlement(errand);
  assert.deepEqual(errand,before);
  assert.equal(passage(errand).id,'shaving');
}
for(const line of [1,2,99]){
  const partial=reload({...start,step:14,age:15,line,seen:{place:true}});
  restoreSettlement(partial);
  assert.equal(partial.line,0);
  assert.equal(partial.family,undefined);
  assert.equal(partial.dawn.trust,undefined);
}
for(const key of ['thaw','homework']){
  const f=reload({...start,step:14,age:15,seasons:true,seen:{[key]:true}});
  restoreSettlement(f);
  assert.equal(f.age,16);
  assert.equal(passage(f)?.id,key==='thaw'?'homework':undefined);
  assert.deepEqual(f.seen,{[key]:true});
}
{
  const seen={mareCare:true,linen:true,rest:true,span:true,correction:true};
  for(const f of [{seen},{...start,seen}]){
    const notes=memories(f);
    assert.doesNotMatch(notes,/my palm|my sums|leaned on me|stood in for the first post/);
    assert.match(notes,/burr/);
    assert.match(notes,/blue stitches/);
  }
  const atLamp=rest=>roadLine({...start,step:9,line:0,seen:{safeRoad:true,rest}})[2];
  assert.match(atLamp('song'),/still counting/);
  assert.match(atLamp('shoulder'),/give you a hand/);
  assert.doesNotMatch(atLamp(true),/still counting|give you a hand/);
}
console.log('Interrupted family replies, separate lesson cursors, first spring and older memories passed');

for(const [id,age] of [['cuffs',12],['handle',13],['shadowMark',14],['place',15]]){
  const f={...start,seen:{},dawn:{trust:{Leo:2}},dialogueStop:id,line:'1'};
  restoreSettlement(f);
  assert.deepEqual([f.age,f.line,f.interlude,passage(f).id],[age,1,true,id]);
  assert.deepEqual(f.seen,{safeRoad:true});
  const restored=reload(f);
  restoreSettlement(restored);
  assert.deepEqual(restored,f);
  f.seen[id]=true;
  restoreSettlement(f);
  assert.deepEqual([f.age,f.interlude,f.dialogueStop,f.line],[Math.min(15,age+1),undefined,undefined,undefined]);
  assert.deepEqual(f.dawn.trust,{Leo:2});
}
{
  const f={...start,seen:{handle:'wrap'},dialogueStop:'cuffs',interlude:true,line:1};
  restoreSettlement(f);
  assert.deepEqual([f.age,passage(f).id,f.line,f.seen.cuffs],[14,'shadowMark',undefined,undefined]);
}

// Walk through both versions of the childhood return, with no invented
// milestones on older saves, then check the delayed family callbacks.
for(const ageNow of [7,8,9,10,11,12]){
  const f={campaign:true,age:12,step:0,child:{ageNow},edition:1};
  assert.ok(yearMemory(f));
  assert.doesNotMatch(yearMemory(f),/breach took|Arlens|exam fee/);
  assert.match(yearMemory({...f,child:{ageNow:7,el:1}}),/earlier/);
}
for(const child of [undefined,{done:true}]){
  const f={campaign:true,edition:1,step:0,age:12,dawn:{road:1},child};
  const scene=passage(f);
  assert.equal(scene.id,'waking');
  assert.match(scene.lines[0][2],/both ends/);
  assert.equal(scene.lines[0][2].includes('tea'),!!child);
}
for(const [family,echo] of [['accept',/thumbprint/],['time',/drawer/],['elias',/his light/],[undefined,/room for yours/]]){
  const f={...wardHistory(18),edition:1,campaign:true,family,publicExam:true,step:20};
  f.seen.award=true;
  const before=reload(f);
  const meal=passage(f);
  assert.equal(meal.id,'lastMeal');
  assert.match(meal.lines[1][2],echo);
  assert.deepEqual(meal.choices.map(c=>c[0]),['name','draw']);
  assert.deepEqual(passage(reload({...f,line:1,interlude:true,dialogueStop:'lastMeal'})).lines,meal.lines);
  assert.deepEqual(reload(f),before);
}
console.log('Age notes, shortcut history, storm handoff and supper callbacks passed');

// A trip away from the objective doesn't turn Eclipse into the coast campaign.
assert.equal(chapterFor(null),'forest');
assert.equal(chapterFor({stats:{}}),'coast');
for(const [f,chapter] of [
  [{away:true},'coast'],[{done:true},'coast'],
  [{campaign:true,step:5,away:true},'forest'],
  [{campaign:true,step:9,line:1},'forest'],
  [{campaign:true,step:9,line:1,interlude:true},'ward'],
  [{campaign:true,step:9},'ward'],
  [{campaign:true,step:13,away:true},'ward'],
  [{campaign:true,step:21,done:true},'academy']
]){
  for(const floor of [1,2])assert.equal(chapterFor({floor,stats:{lostForest:Object.freeze(f)}}),chapter);
}
assert.equal(ageLabel({age:12,child:{beat:0}}),'Age 7');
assert.equal(ageLabel({age:12,child:{beat:2,el:1}}),'Seven years earlier');
assert.equal(ageLabel({age:12,child:{done:true,beat:0}}),'Age 12');

for(const family of ['time','accept','elias',undefined]){
  const f=reload({...start,step:14,age:15,family,line:2,seen:{place:true,bench:'ask'}});
  restoreSettlement(f);
  assert.equal(f.line,undefined);
  assert.equal(f.family,family);
  assert.equal(passage(f).id,'brace');
}
