import assert from 'node:assert/strict';
import {wardHistory,restoreOpening} from '../js/eclipse/starts.js';
import {restoreStoryCursor} from '../js/eclipse/forest.js';
import {restoreSettlement} from '../js/eclipse/settlement.js';
import {account,confidence,deliver,parcelOffer,parcelOwner,parcelMemory} from '../js/eclipse/ward-memory.js';
import {conversation} from '../js/eclipse/conversations.js';
import {memories} from '../js/eclipse/passage.js';
import {nearbyVisits,visitNotes} from '../js/eclipse/evenings.js';
import {examStop} from '../js/eclipse/exam.js';
import {voices} from '../js/eclipse/voices.js';

const restore=f=>{
  const copy=JSON.parse(JSON.stringify(f));
  restoreStoryCursor(copy);restoreOpening(copy);restoreSettlement(copy);
  return copy;
};
const slot=(rescue,trust)=>restore({campaign:true,edition:1,mode:'hardcore',age:16,step:15,seasons:true,rescue,
  dawn:{trust},family:'time',seen:{shelter:'raise',handle:'wrap',cuffs:'blue',shadowMark:'leo',place:true,homework:'six',thaw:true}});
const family=['Daniel','Lily','Elena','Leo','Amelia'];
const travelers=['Kiln porter','Pass courier','Reed cutter','Net mender','Old Bram','Ilsa'];
function pick(chat,label){
  const option=chat().options.find(o=>o.label===label);
  assert.ok(option,label);option.select();return chat().text;
}
const home=f=>nearbyVisits(f,414.5,196.5).find(v=>v.id==='clinic-start');
const well=f=>nearbyVisits(f,415,205.5).find(v=>v.id==='clinic-finish');

for(const f of [slot(),slot(true),{...slot('bridge'),step:7},{...slot('straps'),edition:0},
    ...[13,14,15,16,17,18].map(age=>restore({campaign:true,edition:1,...wardHistory(age)}))]){
  for(const name of [...family,...travelers])assert.equal(account(f,name),'');
  assert.equal(home(f),undefined);
}
const direct=restore({campaign:true,edition:1,...wardHistory(16)});
direct.dawn.trust={Lily:4,Daniel:3,Leo:3,Amelia:3,Elena:3};
for(const n of family)assert.equal(confidence(direct,n),'');
direct.seen.fever='cover';
assert.match(confidence(direct,'Lily'),/washing/);
assert.equal(confidence(direct,'Leo'),'');
for(const rescue of ['bridge','straps']){
  const f=slot(rescue);
  const reports=new Set();
  for(const name of voices.keys()){
    const chat=conversation(f,name);
    const witness=family.includes(name)||travelers.includes(name);
    assert.equal(chat().options.some(o=>o.label==='The old crossing'),witness);
    if(!witness)continue;
    const line=pick(chat,'The old crossing');
    assert.equal(line,account(f,name));
    assert.notEqual(line,account({...f,rescue:rescue==='bridge'?'straps':'bridge'},name));
    reports.add(line);
    if(name==='Lily')assert.match(line,/Mum says|Dad told/);
    if(travelers.includes(name)){
      assert.doesNotMatch(line,/Daniel|Elena|Lily|rent|you cut|you saved/i);
      assert.equal(f.conversations[name].crossing,undefined);
      const save=restore(f),tell=conversation(save,name);
      pick(tell,'The old crossing');
      pick(tell,rescue==='bridge'?'I cut the ropes to save two lives.':'I cut the pack loose to save two lives.');
      const after=restore(save);
      assert.equal(after.conversations[name].crossing,rescue);
      assert.match(conversation(after,name)().text,/I remember/);
      const other=travelers.find(n=>n!==name);
      assert.equal(conversation(after,other)().text,account(f,other));
      assert.equal(after.conversations[other].crossing,undefined);
      const cautious=pick(conversation(after,name),'The old crossing');
      after.conversations[name].advice={choice:0,resolved:true,favor:true};
      assert.notEqual(pick(conversation(after,name),'The old crossing'),cautious);
    }
  }
  assert.equal(reports.size,11);
  for(const name of family){
    let s=slot(rescue,{[name]:'2'});
    assert.ok(account(s,name).startsWith(account(f,name)));
    assert.notEqual(account(s,name),account(f,name));
    assert.ok(confidence(s,name));
    assert.equal(parcelOwner(s),name);
    assert.equal(home(s).person,name);
    const chat=conversation(s,name);pick(chat,'The clinic run');pick(chat,'Another time');
    assert.equal(s.dawn.parcel,undefined);
    const no=restore(s),refuse=conversation(no,name);
    pick(refuse,'The clinic run');pick(refuse,'I can’t do the run');
    const declined=restore(no);
    assert.match(conversation(declined,name)().text,/said no/);
    assert.equal(parcelMemory(declined,name==='Leo'?'Daniel':'Leo'),'');
    assert.equal(home(declined),undefined);
    assert.equal(well(declined),undefined);
    assert.equal(deliver(declined,name),undefined);
    assert.deepEqual(declined.dawn.trust,{[name]:2});
    const stale=parcelOffer(s,name);pick(chat,'The clinic run');pick(chat,'Take the sealed case');
    assert.equal(stale.options[1].select(),undefined);
    s=restore(s);
    assert.match(visitNotes(s),/Return · .*Well · The clinic run/);
    assert.match(memories(s),/Visit at the well/);
    const other=name==='Leo'?'Amelia':'Leo';
    s.dawn.trust[other]=8;
    assert.equal(home(s),undefined);assert.equal(well(s).person,name);
    assert.equal(deliver(s,other),undefined);
    for(const lock of [{away:true},{line:0},{interlude:true},{hall:{}},{winter:{active:true}},{step:16},{done:true}]){
      const waiting=restore({...s,...lock});
      assert.equal(well(waiting),undefined);
      assert.equal(deliver(waiting,name),undefined);
      assert.equal(waiting.dawn.parcel.state,'carried');
    }
    assert.ok(deliver(s,name));
    s=restore(s);
    assert.equal(deliver(s,name),undefined);
    assert.equal(well(s),undefined);assert.equal(home(s),undefined);
    assert.equal(s.dawn.trust[name],3);assert.equal(s.dawn.trust[other],8);
    assert.equal(s.step,15);assert.equal(s.family,'time');assert.equal(s.mode,'hardcore');
    assert.match(memories(s),/medicine/);
    assert.match(conversation(s,name)().text,/medicine to the well/);
    Object.assign(s,{age:18,step:20,publicExam:true});
    Object.assign(s.seen,{award:true,debate:true,promiseHome:'letters'});
    if(name==='Amelia')s.seen.lastMeal='draw';
    const ordinary=examStop({...s,dawn:{}}).lines;
    const goodbye=examStop(s).lines;
    assert.equal(goodbye.length,ordinary.length);
    assert.match(goodbye.find(([,who])=>who===name)[2],/clinic run/);
    assert.doesNotMatch(JSON.stringify(ordinary),/clinic run/);
  }
}
const low=slot('bridge',{Daniel:1});
assert.match(pick(conversation(low,'Old Bram'),'How are you?'),/old span/);
const guarded=conversation(low,'Daniel');
pick(guarded,'The clinic run');pick(guarded,'Carry the linen');
low.conversations.Daniel.advice={resolved:true,favor:false,choice:0};
assert.equal(account(low,'Daniel'),'');
assert.match(deliver(low,'Daniel'),/quiet nod/);
assert.equal(low.dawn.trust.Daniel,2);
assert.match(memories(low),/linen/);
const rift=slot('straps',{Lily:5,Leo:1});
rift.conversations={Lily:{tales:[],advice:{resolved:true,favor:false,choice:0,distance:0}}};
assert.equal(home(rift).person,'Leo');
rift.conversations.Lily.advice.favor=true;
assert.equal(home(rift).person,'Lily');
const pending={topic:2,ask:1,reply:3};
rift.conversations.Lily.pending=pending;
const next=conversation(restore(rift),'Lily');
assert.match(next().text,/pick up/);pick(next,'Go on');assert.match(next().text,/between us/);
for(const [result,re] of [['missed',/barred/],['tried',/bought us time/],['held',/held them off/],['warned',/signal/]]){
  const f=slot('bridge');f.roadWatch={iron:{last:{id:'bram',result,day:4}}};
  assert.match(pick(conversation(restore(f),'Old Bram'),'How are you?'),re);
}
for(const result of ['held','warned','tried','missed']){
  const f={...direct,roadWatch:{iron:{cart:{id:'bram',result}}}};
  assert.equal(!!home(f),result==='held'||result==='warned');
  assert.equal(account(f,'Lily'),'');
}
const privateTale=slot('bridge',{Lily:2});
privateTale.conversations={Leo:{tales:[{end:5}]},Daniel:{tales:[{end:0},{end:0}],advice:{choice:0,resolved:true,favor:false}}};
privateTale.sharedTale={from:'Leo',topic:0};
const canShare=name=>conversation(privateTale,name)().options.some(o=>o.label.startsWith('Tell '+name+' about '));
assert.equal(canShare('Daniel'),false);
assert.equal(canShare('Lily'),true);
assert.equal(canShare('Elena'),false);

const early=slot('straps');
early.conversations={Daniel:{advice:{choice:0,resolved:true,favor:true}},Lily:{tales:{3:{reply:1,end:0}}}};
assert.ok(conversation(early,'Daniel')().text);
assert.ok(conversation(early,'Lily')().text);
assert.deepEqual(restore(early).conversations.Lily.tales[3],{reply:1,end:0});
console.log('Arlen clinic run, two cuts, six private disclosures, trust, detours, reloads and farewell continuity passed');
