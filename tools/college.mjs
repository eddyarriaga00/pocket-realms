import assert from 'node:assert/strict';
import {landmarkNote} from "../js/eclipse/atlas.js";
import {restoreCollege,hallScene,hallHint,turn,dialText,hallStation,fieldLeg,fieldPaths,fieldStop,counterfoil} from '../js/eclipse/first-class.js';
import {chapterLayout} from '../js/eclipse/interiors.js';
import {populate,tickHouse,houseHint,houseTarget,interact} from '../js/eclipse/household.js';
import {passage,memories} from '../js/eclipse/passage.js';
import {thought} from '../js/echo.js';
import {restoreTerm,termChapters,prepareFieldRequests} from '../js/eclipse/term.js';
import {standing,attend,COURSES,restoreLectures,lessonsLeft,courseMarks} from '../js/eclipse/college.js';

import {campusLayout,campusScene,wings} from '../js/eclipse/campus.js';

// A completed drive still counts even if the player has never gone fishing.
// Reloading from negative, transferred baselines must not erase the credit.
{
  const stats={lostForest:{campaign:true},echoTracking:true,drives:3,fish:0,
    nq:{on:{k3:{base:'2',heard:{ilsa:1}}}}};
  const quests=new Map('k1 k2 k3 k4 k5 i1 i3 p4 m4 n4 n5 s16 s30 s43 s47 s50'.split(' ').map(id=>[id,{}]));
  Object.assign(quests.get('k3'),{counter:'drives',qty:1});
  prepareFieldRequests(quests,stats);
  const saved=JSON.parse(JSON.stringify(stats));
  restoreTerm(saved,quests);
  prepareFieldRequests(quests,saved);
  assert.deepEqual(saved.nq.on.k3,{base:-1,heard:{ilsa:1},counter:'fish'});
  assert.equal(quests.get('k3').counter,'fish');
  assert.doesNotMatch(thought('pell',0,0,false,0,saved),/Scan|Echo/);
  assert.match(thought('pell',0,0,false,0,{echoTracking:true}),/Scan/);
}

// Both orders must work without repeating the offer or claiming the opposite choice.
for(const key of Object.keys(wings)){
  const notes=new Set(),after=new Set();
  for(const answer of ['help','listen']){
    const college={},room={x:0,y:0,L:{...campusLayout(key),house:{college,people:[{x:4,z:3}]}}};
    assert.deepEqual(houseTarget(room.L,{},2,3.6),{x:7,y:4.7,label:'Bench'});
    const talk=()=>campusScene(room,true);
    const initial=talk();
    college[initial.id]=answer;
    assert.equal(talk().choices,undefined);
    assert.notEqual(talk().lines[0][2],initial.reply(answer)[2]);
    assert.equal(college[key],undefined);
    const note=memories({seen:{},hall:college});
    assert.ok(note.includes(wings[key].student));
    notes.add(note);
    college[key]=true;
    assert.equal(houseTarget(room.L,{}),undefined);
    const followup=talk().lines[0][2];
    after.add(followup);
    college[initial.id]=true;
    assert.ok(talk().lines[0][2]);
    assert.notEqual(talk().lines[0][2],followup);
    assert.ok(!notes.has(memories({seen:{},hall:college})));
    delete college[initial.id];
    assert.notEqual(talk().lines[0][2],initial.lines[0][2]);
    assert.deepEqual(talk().choices,initial.choices);
    college[initial.id]=answer;
    assert.equal(talk().lines[0][2],followup);
  }
  assert.equal(notes.size,2);
  assert.equal(after.size,2);
}

const clone=f=>JSON.parse(JSON.stringify(f));
for(const index of [0,1]){
  let f={campaign:true,edition:1,step:21,age:18,publicExam:true,dawn:{lessons:{seal:1}},seen:{},hall:{}};
  assert.equal(passage(f),null);
  assert.equal(hallScene(f.hall,'starHall:altar'),undefined);
  for(const key of ['shelf','study','orrery','altar']){
    const room=chapterLayout('starHall',f);
    populate(room,f);
    for(let j=0;j<400;j++)tickHouse(room,.05,7,9);
    assert.equal(room.house.people[0].name,'Sen');
    assert.deepEqual(houseHint(room),hallHint(f.hall));
    for(const item of room.pieces.filter(o=>o[0]===key)){
      const [,x,y]=item;
      const label={shelf:'Roll',study:'Desk',orrery:'Rings',altar:'Oath'}[key];
      assert.deepEqual(houseTarget(room,{},x,y+.65),{x,y,label});
    }
    const act=room.pieces.find(o=>o[0]===key)[5].act;
    const lesson=hallScene(f.hall,act.find);
    if(key==='orrery'){
      turn(f.hall,0);
      assert.match(dialText(f.hall),/slipped/);
      for(const delta of [1,0,-1,0,1,1,0]){
        turn(f.hall,delta);
        f=clone(f);
      }
      assert.equal(f.hall.pins,3);
      const locked=clone(f.hall);
      turn(f.hall,-1);
      assert.deepEqual(f.hall,locked);
    }
    f.hall[lesson.id]=lesson.choices?.[index][0]||true;
    assert.equal(hallScene(f.hall,act.find),undefined);
    f=clone(f);
  }
  for(const id of ['soundPost','wellTest','echo','dispatch']){
    const stop=passage(f);
    assert.equal(stop.id,id);
    for(const line of stop.lines.keys()){
      assert.deepEqual(passage(clone({...f,line,interlude:true})).lines[line],stop.lines[line]);
    }
    f.seen[id]=stop.choices?.[index][0]||true;
  }
  assert.match(termChapters(f).s1.offer,index?/shadow/:/knocks/);
  assert.match(memories(f),index?/shadow without/:/knocks beneath/);
  assert.equal(passage({...f,done:true}),null);
  assert.equal(standing(f).n,0);
  attend(f,'ward',true,1);
  assert.equal(standing(f).m,10);
}
const old={campaign:true,step:21,edition:1,age:18};
const hall=chapterLayout('starHall',old);
populate(hall,old);
assert.equal(hall.house.people.length,0);
console.log('College choices, saved dials, field report, legacy hall and first-term marks passed');

for(const [watch,word] of [['lamp','lamp'],['rope','rope']]){
  assert.ok(hallScene({},'starHall:shelf',{watch}).lines[1][2].includes(word));
}
assert.match(dialText({pins:2,dial:2}),/line up/);
for(const [promiseHome,detail] of [['letters',/market day/],['visits',/first snow/]]){
  const lesson=termChapters({seen:{promiseHome}}).s7;
  assert.match(lesson.beat,detail);
  assert.match(lesson.sys,detail);
}

const {chapterShot}=await import('../js/eclipse/director.js');
for(const archive of ['cuff','paper']){
  for(const register of ['child','guard']){
    const f={campaign:true,edition:1,publicExam:true,interlude:true,step:21,age:18,
      hall:{oath:'glass',register},seen:{soundPost:true,wellTest:'slack',echo:true,archive}};
    const report=passage(f);
    assert.equal(report.evidence,archive);
    assert.equal(report.register,register);
    assert.equal(report.lines.length,3);
    for(let line=0;line<3;line++){
      const restored=clone({...f,line});
      assert.deepEqual(passage(restored),report);
      const [,title]=report.lines[line];
      const shot=chapterShot(restored,report.lines[line][0],title,line,416.5,193,[[{name:'Sen'},415.65,193]]);
      if(line===1){
        assert.equal(shot.speaker,'Sen');
        assert.equal(shot.at.x,415.65);
      }
    }
  }
}
console.log('Both archive reports, saved pages and witness framing passed');

for(const order of [['washHome:wash','herbHall:brew'],['herbHall:brew','washHome:wash']]){
  let f={step:21,hall:{},seen:{},roomNotes:{'washHome:wash':true,'herbHall:brew':true}};
  assert.equal(counterfoil(f,order[0]),undefined);
  for(const [station,flag] of [['shelf','register'],['study','notes'],['orrery','aligned'],['altar','oath']]){
    assert.equal(hallStation(f.hall),station);
    f.hall[flag]=true;
  }
  assert.equal(hallStation(f.hall),'exit');
  const first=counterfoil(f,order[0]);
  assert.equal(first.choices,null);
  f.hall[first.evidence]=true;
  f=clone(f);
  assert.equal(counterfoil(f,order[0]).choices,null);
  const second=counterfoil(f,order[1]);
  assert.equal(second.choices.length,2);
  f.hall[second.evidence]=true;
  assert.equal(fieldLeg(f),0);
  for(const flag of ['soundPost','wellTest','echo']){
    f.seen[flag]=true;
    const leg=fieldLeg(f),stop=fieldStop(f);
    const room=chapterLayout('starHall',f);
    populate(room,clone(f));
    assert.equal(houseHint(room)[0],stop.title);
    assert.equal(houseTarget(room,{}),undefined);
    interact(room,f,{resident:'Sen'});
    assert.ok(houseHint(room)[1].endsWith(stop.hint));
    assert.deepEqual(fieldPaths[leg].at(-1),[stop.x/16,stop.y/16]);
  }
  for(const [record] of second.choices){
    f.hall.record=record;
    assert.match(termChapters(f).s3.offer,record==='copy'?/stitch/:/under seal/);
    assert.equal(counterfoil(f,order[0]).choices,null);
    for(const archive of ['paper','cuff']){
      f.seen.archive=archive;
      assert.match(fieldStop(clone(f)).lines.at(-1)[2],record==='seal'?/slips/:/names/);
    }
  }
  f.seen.dispatch='sound';
  assert.equal(fieldLeg(f),0);
  assert.equal(counterfoil(f,order[1]),undefined);
}
console.log('Hall navigation, three chalk legs, both evidence orders and report branches passed');

// Practicals affect field observations without signing the register or granting marks.
{
  const f=clone({step:21,seen:{},hall:{wardLab:true,nightRoom:true,inkRoom:true}});
  assert.equal(hallStation(f.hall),'shelf');
  f.hall.oath='people';
  assert.match(fieldStop(f).lines[0][2],/Yui/);
  f.seen.soundPost=true;
  assert.match(fieldStop(f).lines[0][2],/Hana/);
  assert.match(counterfoil(f,'herbHall:brew').lines[0][2],/Kei/);
}

// Later milestones on a partially restored slot should not lead back to the roll.
for(const [h,station,phrase] of [
  [{notes:true},'orrery',/orrery/],
  [{aligned:true},'altar',/inscription/],
  [{oath:'glass'},'exit',/Leave/]
]){
  assert.equal(hallStation(h),station);
  assert.match(hallHint(h)[1],phrase);
  assert.equal(hallScene(h,'starHall:shelf'),undefined);
}
for(const [seen,id,leg] of [[{wellTest:'shade'},'echo',2],[{echo:true},'dispatch',3],[{archive:'paper'},'dispatch',3]]){
  const f={step:21,hall:{oath:'people'},seen};
  assert.equal(fieldLeg(f),leg);
  assert.equal(fieldStop(f).id,id);
  assert.doesNotMatch(fieldStop(f).lines.at(-1)[2],/empty post/);
}

const partialTerm=termChapters({entry:'lamp',seen:{}});
assert.doesNotMatch(partialTerm.s1.offer,/saved the crossing/);
assert.doesNotMatch(partialTerm.s2.offer,/wrist|double twist/);
assert.doesNotMatch(partialTerm.s6.beat,/crescent/);
assert.match(partialTerm.s7.offer,/party.*duel/);
assert.match(termChapters({entry:'lamp',seen:{farewell:'wrist'}}).s2.offer,/wrist/);
assert.match(termChapters({entry:'lamp',seen:{farewell:'wick'}}).s2.offer,/double twist/);

// A return to the arch can be a farewell, a lesson, a field conversation
// or the handoff. Reloading twice must never advance a player another step.
const restoredCollege=state=>{
  const f=clone({edition:1,step:21,seen:{},...state});
  restoreCollege(f);
  const once=clone(f);
  restoreCollege(f);
  assert.deepEqual(f,once);
  return f;
};
for(const state of [{publicExam:true,line:0},{step:20,publicExam:true},{done:true,seen:{dispatch:'line'}},{roomNotes:{'washHome:wash':true}}]){
  assert.deepEqual(restoredCollege(state),{edition:1,step:21,seen:{},...state});
}
assert.deepEqual(restoredCollege({publicExam:true}).hall,{});
for(const pins of [1,'2',3,true,-2,8]){
  const h=restoredCollege({hall:{pins}}).hall;
  assert.equal(hallStation(h),[1,'2',3].includes(pins)?'orrery':'shelf');
  assert.equal(h.oath,undefined);
}
const held=restoredCollege({seen:{wellTest:'shade'},away:true});
assert.equal(held.seen.soundPost,true);
assert.equal(fieldStop(held).id,'echo');
assert.equal(passage(held),null);
const descent=restoredCollege({line:1,dialogueStop:'dispatch',archiveCheckpoint:{stage:'gate',choice:'cuff'}});
assert.equal(descent.line,0);
assert.equal(passage(descent).id,'dispatch');
assert.equal(descent.seen.archive,undefined);
for(const choice of ['paper','cuff']){
  const f=restoredCollege({hall:{record:'seal',oath:'people'},seen:{archive:true},archiveCheckpoint:{stage:'gate',choice}});
  assert.equal(f.archiveCheckpoint,undefined);
  assert.equal(fieldStop(f).evidence,choice);
  assert.deepEqual([f.hall.record,f.hall.oath,f.hall.intake,f.hall.laundry],['seal','people',true,true]);
}
const filed=restoredCollege({seen:{dispatch:true},hall:{register:true,record:true}});
assert.equal(passage(filed).id,'receipt');
assert.equal(passage(filed).choices,null);
assert.match(landmarkNote('college',filed)[1],/Collect/);
assert.doesNotMatch(landmarkNote('font',filed)[1],/Compare/);
assert.doesNotMatch(memories(filed),/empty guard post|promised to count|shadow without a body|rope go slack|copied the stitch/);
assert.doesNotMatch(termChapters(filed).s1.offer,/shadow crossed|Two knocks/);
console.log('Recovered hall, arch, unfinished report and ambiguous register records passed');

// Only the sequential Aetheris chain can prove a missing handoff. Never
// re-award a quest, reset a valid hunt, or drop unrelated side contracts.
for(const [id,kind] of [['s1','slime'],['s5','wolf']]){
  for(const [record,expected] of [[true,12],[{},12],[{base:18},12],[{base:null},12],[{base:'10'},10],[{base:9},9],[{base:0},0]]){
    const stats={lostForest:{campaign:true,college:true,done:true},k:{[kind]:12},
      trackedQuest:id,nq:{on:{[id]:record,errand:{base:3}}},npcDone:9};
    restoreTerm(stats);
    const once=clone(stats);
    restoreTerm(stats);
    assert.deepEqual(stats,once);
    assert.equal(stats.nq.on[id].base,expected);
    assert.equal(stats.nq.on.errand.base,3);
    assert.equal(stats.trackedQuest,id);
    assert.equal(stats.npcDone,9);
    assert.equal(Object.keys(stats.nq.done).length,id==='s5'?4:0);
    assert.equal(stats.lostForest.entry,undefined);
  }
}
const proof={lostForest:{campaign:true,done:true,college:true},trackedQuest:'s1',
  nq:{on:{s1:true,s7:{base:0}},done:{s2:1,errand:1}}};
restoreTerm(proof);
assert.equal(proof.trackedQuest,undefined);
assert.deepEqual(proof.nq.on,{s7:{base:0}});
assert.equal(proof.nq.done.errand,1);
assert.equal(proof.lostForest.signature,undefined);
assert.doesNotMatch(termChapters(proof.lostForest).s6.beat,/asked Bram/);
for(const lostForest of [undefined,{campaign:true,done:true},{campaign:true,college:true,done:false}]){
  const stats=clone({lostForest,nq:{on:{s7:true,s1:{}},done:{}}});
  const before=clone(stats);
  restoreTerm(stats);
  assert.deepEqual(stats,before);
}
console.log('First-term handoffs, hunt baselines and pre-college saves passed');

// An interrupted survey should never reopen the farewell at the arch.
for(const dialogueStop of ['soundPost','wellTest','echo','dispatch','receipt']){
  const f=restoredCollege({dialogueStop,line:'0'});
  assert.deepEqual([passage(f)?.id,f.line,f.interlude,f.hall.oath],[dialogueStop,0,true,true]);
  for(const value of Object.values(f.seen))assert.equal(value,true);
}
const savedWell=restoredCollege({dialogueStop:'wellTest',line:1,seen:{wellTest:'slack'}});
assert.equal(savedWell.line,undefined);
assert.equal(passage(savedWell).id,'echo');
assert.match(passage(savedWell).lines[0][2],/rope went slack/);
const savedReport=restoredCollege({dialogueStop:'dispatch',line:1,interlude:true,seen:{dispatch:'line'}});
assert.equal(savedReport.line,undefined);
assert.equal(passage(savedReport).id,'receipt');
assert.equal(savedReport.seen.dispatch,'line');
const heldLane=restoredCollege({away:true,dialogueStop:'echo',interlude:true,line:1});
assert.equal(heldLane.line,undefined);
assert.equal(fieldStop(heldLane).id,'echo');
assert.equal(passage(heldLane),null);
const emptyArchive=restoredCollege({hall:{oath:'people'},archiveCheckpoint:{},dialogueStop:'wellTest',line:1});
assert.equal(passage(emptyArchive).id,'wellTest');
assert.equal(emptyArchive.line,1);
assert.equal(emptyArchive.seen.archive,undefined);

// The next chapter proves Nettle's handoff, but never her reward amount
// or the player's signature. Don't duplicate gifts or erase an active errand.
for(const ledger of ['on','done']){
  const stats={lostForest:{campaign:true,done:true,college:true},npcDone:9,
    trackedQuest:'s7',nq:{on:{s7:{},other:{base:7}},done:{s5:1}}};
  stats.nq[ledger].s8=ledger==='on'?{base:0}:1;
  restoreTerm(stats);
  assert.equal(stats.nq.done.s7,1);
  assert.equal(stats.nq.on.s7,undefined);
  assert.equal(stats.trackedQuest,undefined);
  assert.equal(stats.npcDone,9);
  assert.equal(stats.lostForest.signature,undefined);
  assert.deepEqual(stats.nq.on.other,{base:7});
  const saved=clone(stats);
  restoreTerm(stats);
  assert.deepEqual(stats,saved);
}
// A later lesson proves the whole chain. Only known story IDs count.
const fieldBook=new Map(Array.from({length:50},(_,i)=>['s'+(i+1),{ch:i+1}]));
for(const [id,expected] of [['s10',9],['s50',49],['s51',0],['k4',0]]){
  const stats={lostForest:{campaign:true,done:true,college:true},npcDone:7,
    nq:{on:{[id]:{base:3}},done:{}}};
  restoreTerm(stats,fieldBook);
  assert.equal(Object.keys(stats.nq.done).length,expected);
  assert.deepEqual(stats.nq.on,{[id]:{base:3}});
  assert.equal(stats.lostForest.signature,undefined);
  assert.equal(stats.lostForest.entry,undefined);
  assert.equal(stats.npcDone,7);
  const saved=clone(stats);
  restoreTerm(stats,fieldBook);
  assert.deepEqual(stats,saved);
}
assert.match(termChapters({seen:{postReply:'answer'}}).s6.done,/pages tapping/);
assert.match(termChapters({seen:{postReply:'silence'}}).s6.done,/cupboard outside/);
assert.doesNotMatch(termChapters({}).s6.done,/pages tapping|cupboard outside/);
assert.match(termChapters({signature:'moon'}).s7.done,/One crescent/);
assert.match(termChapters({signature:'name'}).s7.done,/Every letter/);
const oldLedger={lostForest:{campaign:true,done:true,college:true},k:{wolf:'5',slime:'12'},nq:{on:[],done:[]}};
restoreTerm(oldLedger);
oldLedger.nq.on.s5={base:'4'};
restoreTerm(oldLedger);
oldLedger.k.wolf+=1;
assert.equal(oldLedger.k.wolf-oldLedger.nq.on.s5.base,2);
assert.deepEqual(clone(oldLedger),oldLedger);
assert.equal(oldLedger.k.slime,12);
const unmarked=termChapters(oldLedger.lostForest);
for(const line of [unmarked.s1.done,unmarked.s1.beat,unmarked.s3.offer])
  assert.doesNotMatch(line,/entrance exam|ward well|forest lamp|null|undefined/i);

// An abandoned local errand still receives off-floor offsets. A primitive
// flag or a JSON array must never interrupt a different quest's payout.
const localQuests=new Map([
  ['s5',{t:'hunt',local:'wolf'}],['i2',{t:'hunt',local:'wolf'}],
  ['w2',{t:'hunt',local:'wolf'}],['s9',{local:'raids'}],
  ['s21',{local:'nights'}],['s26',{local:'fish'}]
]);
for(const k of [[],true,'old',null,{wolf:'bad'},{wolf:-2}]){
  const stats={lostForest:{campaign:true,done:true,college:true},k,
    nq:{on:{s5:{base:0},i2:true,w2:[],unused:null},done:{}},searched:'2'};
  restoreTerm(stats,localQuests);
  (stats.k??={}).wolf=(stats.k.wolf||0)+1;
  stats.nq.on.w2.base++;
  stats.searched++;
  const saved=clone(stats);
  restoreTerm(saved,localQuests);
  assert.deepEqual(saved,stats);
  assert.deepEqual(saved.nq.on,{s5:{base:0},i2:{base:0},w2:{base:1}});
  assert.equal(saved.k.wolf,1);
  assert.equal(saved.searched,3);
}
const journey={k:{wolf:'8'},fish:'6',nights:'7',raids:4,
  nq:{on:{i2:true,w2:{base:'6'},s9:true,s21:{base:'5'},s26:{base:7},other:{heard:{a:1}}},done:{}}};
restoreTerm(journey,localQuests);
assert.deepEqual(journey.nq.on,{i2:{base:8},w2:{base:6},s9:{base:4},s21:{base:5},
  s26:{base:6},other:{heard:{a:1}}});
assert.deepEqual(journey.nq.done,{});
assert.equal(journey.nights,7);
assert.equal(journey.fish,6);
console.log('Local hunt, raid, fishing and overnight counters survive interrupted ledgers');

// A malformed chest list used to interrupt rendering on the way to Nettle.
// Mixed ID types reopened claimed chests and inflated multi-cache quests.
{
  const stats={lostForest:{campaign:true,done:true,college:true},nq:{on:{s4:true}},
    caches:{1:true,2:['101',101,'0',0,102,null],3:['cache1'],4:[],5:false}};
  restoreTerm(stats);
  assert.deepEqual(stats.caches,{1:[],2:[101,0,102],3:['cache1'],4:[],5:[]});
  stats.caches[1].push(101);
  const saved=JSON.parse(JSON.stringify(stats));
  restoreTerm(saved);
  assert.deepEqual(saved,stats);
  assert.ok(saved.nq.on.s4&&!saved.nq.done.s4);
}

// Admission predates some edition markers. Preserve a surviving diary, but
// don't invent the child's first-cut level, reply or later engraving.
for(const log of [true,[null,{t:'Wait here.',k:'me'}]]){
  const slot={lostForest:{campaign:true,done:true,college:true},log,gp:'28',rep:'25',npcDone:'5'};
  restoreTerm(slot);
  assert.deepEqual(slot.lostForest,{campaign:true,done:true,college:true,awakened:true});
  assert.deepEqual(slot.log,log===true?[]:[log[1]]);
  assert.deepEqual([slot.gp,slot.rep,slot.npcDone],[28,25,5]);
  const reloaded=JSON.parse(JSON.stringify(slot));
  restoreTerm(reloaded);
  assert.deepEqual(reloaded,slot);
}

{
  const f={college:true,term:{les:{ward:['10','6'],rune:true},day:'4',used:'1',pages:{ward:{i:2,step:3},rune:{i:1,step:2}}}};
  const stats={lostForest:f};
  restoreLectures(stats);
  assert.equal(courseMarks(f,'ward'),16);
  assert.deepEqual(f.term.pages,{ward:{i:2,step:3}});
  assert.equal(lessonsLeft(f,4),1);
  assert.equal(attend(f,'ward',true,4).perk,'ward');
  assert.deepEqual(f.term.pages,{});
  attend(f,'rune',true,4);
  assert.deepEqual(standing(f),{n:3,m:26,of:15});
}
for(const right of [false,true]){
  let stats={lostForest:{college:true,term:{}},civic:{perks:{other:1}}};
  let day=1;
  for(const c of COURSES){
    for(let i=0;i<c.lessons.length;i++){
      restoreLectures(stats);
      const f=stats.lostForest;
      if(!lessonsLeft(f,day))day++;
      assert.equal(attend(f,c.id,right,day)?.perk,i===2?c.perk:undefined);
      stats=JSON.parse(JSON.stringify(stats));
    }
    restoreLectures(stats);
    assert.equal(stats.civic.perks[c.perk],1);
    assert.equal(attend(stats.lostForest,c.id,true,day+1),null);
  }
  assert.equal(day,8);
  assert.equal(stats.civic.perks.other,1);
  assert.deepEqual(standing(stats.lostForest),{n:15,m:right?150:90,of:15});
}

// Every saved subset of a wave can resume in any kill order. Retrying a
// defeated slot, a despawn or an invalid slot must never finish the wave.
import {watchRoster,restoreWatch,recordDefeat} from '../js/eclipse/west-watch.js';
assert.deepEqual(watchRoster('s18',2),['boar','boar','boar','shade','shade']);
for(const id of ['s8','s9','s18','s38','glassEcho']){
  for(let round=0;round<3;round++){
    const n=watchRoster(id,round).length,complete=(1<<n)-1;
    for(let mask=0;mask<complete;mask++){
      const wave=restoreWatch(id,{watch:{round,mask}});
      assert.deepEqual(wave,{round,mask});
      assert.equal(recordDefeat(id,wave,n),false);
      for(let slot=n-1;slot>=0;slot--){
        const advanced=recordDefeat(id,wave,slot);
        if(advanced)break;
        assert.equal(recordDefeat(id,wave,slot),false);
        assert.equal(wave.round,round);
      }
      assert.deepEqual(wave,{round:round+1,mask:0});
    }
    assert.deepEqual(restoreWatch(id,{watch:{round,mask:complete}}),{round,mask:0});
  }
}
for(const value of [1,'1',0,-1,'bad']){
  const old={lostForest:{campaign:true,done:true,college:true},nq:{on:{s8:true}},riftEnc:value};
  restoreTerm(old,fieldBook);
  assert.equal(old.riftEnc,Number(value)===1?1:0);
  assert.deepEqual(old.nq.on.s8,{base:0});
  assert.equal(old.nq.done.s7,1);
}
const legacy={nq:{on:{s8:true}},riftEnc:2};
restoreTerm(legacy,fieldBook);
assert.equal(legacy.nq.on.s8,true);
assert.equal(legacy.riftEnc,2);
console.log('West gate interrupted waves, duplicate defeats, previous clears and classic flags passed');

for(const id of ['s16','s19','s20']){
  const f={campaign:true,done:true,college:true,signature:'name',entry:'well'};
  const slot={lostForest:{...f},pet:'wisp',pets:{cat:true,owl:false},trials:'3',stags:'0',
    trialBest:{1:22.5,2:'27'},trialDay:true,bossBest:'broken',nq:{on:{[id]:id==='s20'?{heard:true}:true}}};
  restoreTerm(slot,fieldBook);
  assert.deepEqual(slot.lostForest,{...f,awakened:true});
  assert.deepEqual(slot.pets,['cat','wisp']);
  assert.deepEqual([slot.trials,slot.stags,slot.trialBest,slot.trialDay,slot.bossBest],[3,0,{1:22.5,2:27},{},{}]);
  assert.deepEqual(slot.nq.on[id],id==='s20'?{heard:{}}:{base:0});
  assert.equal(slot.nq.done['s'+(Number(id.slice(1))-1)],1);
  if(id==='s20')slot.nq.on.s20.heard.ilsa=1;
  const copy=JSON.parse(JSON.stringify(slot));
  restoreTerm(copy,fieldBook);
  assert.deepEqual(copy,slot);
}
console.log('Ash gate, companion, scoreboards and register saves passed');

for(const [entry,base] of [[true,7],[{base:'6'},6],[{base:45},7],[{base:'bad'},7]]){
  const slot={lostForest:{campaign:true,done:true,college:true,signature:'moon'},
    rares:'7',nq:{on:{s24:entry}}};
  restoreTerm(slot,fieldBook);
  assert.equal(slot.nq.done.s23,1);
  assert.equal(slot.nq.on.s24.base,base);
  assert.equal(slot.rares,7);
  const saved=JSON.parse(JSON.stringify(slot));
  saved.rares++;
  restoreTerm(saved,fieldBook);
  assert.equal(saved.rares-saved.nq.on.s24.base,8-base);
  assert.equal(saved.lostForest.signature,'moon');
}
console.log('Tidewood rare totals, partial records and restored progress passed');

const tideBook=new Map(fieldBook);
tideBook.set('s26',{ch:26,local:'fish',floor:3});
for(const [i,entry,key,total,base] of [
  [26,{base:'4'},'fish','6',4],[26,true,'fish','19',19],
  [27,true,'trials','2',0],[28,true,'walls','35',35],
  [28,{base:'8'},'walls','14',8],[28,{base:99},'walls','14',14],
  [28,{base:-1},'walls','14',14],[29,true,'tides','1',0]
]){
  const id='s'+i;
  const slot={lostForest:{campaign:true,done:true,college:true,signature:'moon'},
    [key]:total,nq:{on:{[id]:entry,custom:{extra:'keep'}}},rep:'159'};
  restoreTerm(slot,tideBook);
  assert.equal(slot.nq.on[id].base,base);
  assert.equal(slot[key],Number(total));
  assert.equal(slot.nq.done['s'+(i-1)],1);
  assert.equal(slot.nq.done[id],undefined);
  assert.equal(slot.rep,159);
  assert.equal(slot.nq.on.custom.extra,'keep');
  if(i===27)slot.nq.on[id].kiln={round:1,elapsed:12.5,mask:15};
  if(i===29)slot.nq.on[id].called=true;
  const again=JSON.parse(JSON.stringify(slot));
  restoreTerm(again,tideBook);
  assert.deepEqual(again,slot);
}
const returns=termChapters({mode:'standard'});
for(let i=25;i<=30;i++){
  const q=returns['s'+i];
  assert.ok(q.offer&&q.wait&&q.done);
  assert.doesNotMatch(JSON.stringify(q),/Aozora|agency|phone/i);
  assert.equal(termChapters({mode:'hardcore'})['s'+i],undefined);
}
console.log('Tidewood catches, trial saves, hall boards, bell and standings passed');

const glassBook=new Map(fieldBook);
glassBook.set('s31',{ch:31,t:'hunt',local:'shade',floor:4});
glassBook.set('s32',{ch:32,local:'nights',floor:4});
for(const [ch,entry,base] of [[31,{base:'7'},7],[31,true,12],[32,{base:90},4],[32,{base:'2'},2],[33,true,0],[34,true,0],[35,true,0]]){
  const id='s'+ch;
  const slot={lostForest:{campaign:true,done:true,college:true,signature:'moon'},
    nights:'4',k:{shade:'12'},sk:{build:'124',wood:-2,mine:0,extra:77},caches:{4:[0,1,'1','2',3,4]},
    nq:{on:{[id]:entry}}};
  restoreTerm(slot,glassBook);
  assert.equal(slot.nq.on[id].base,base);
  assert.equal(slot.nq.done['s'+(ch-1)],1);
  assert.equal(slot.nq.done[id],undefined);
  assert.deepEqual(slot.sk,{build:124,wood:0,mine:0,extra:77});
  assert.deepEqual(slot.caches[4],[0,1,2,3,4]);
  const again=JSON.parse(JSON.stringify(slot));
  restoreTerm(again,glassBook);
  assert.deepEqual(again,slot);
  assert.ok(returns[id].offer&&returns[id].wait&&returns[id].done);
  assert.equal(termChapters({mode:'hardcore'})[id],undefined);
}
assert.match(termChapters({signature:'moon'}).s32.done,/crescent/);
assert.match(termChapters({signature:'name'}).s32.done,/first letter/);
assert.doesNotMatch(returns.s32.done,/crescent|first letter/);
console.log('Glassreach tags, dawn, torn skill ledgers, signatures and cache counts passed');

for(const [ch,key,entry,total,base] of [
  [36,'sentinels',{base:'9'},'15',9],[36,'sentinels',{base:17},12,12],
  [37,'mirrors',true,'0',0],[38,'raids',true,'12',12],
  [38,'raids',{base:'10',watch:{alarm:2,round:1,mask:5}},'11',10],
  [38,'raids',{base:-1},8,8],[39,'mirrors',true,'1',0],
  [40,'mirrors',true,1,0],[41,'mirrors',true,1,0]
]){
  const id='s'+ch;
  const slot={lostForest:{campaign:true,done:true,college:true,signature:'moon'},
    [key]:total,nq:{on:{[id]:entry,odd:{keep:true}}}};
  restoreTerm(slot,fieldBook);
  assert.equal(slot.nq.on[id].base,base);
  assert.equal(slot[key],+total);
  assert.equal(slot.nq.done[id],undefined);
  assert.equal(slot.nq.done['s'+(ch-1)],1);
  assert.equal(slot.nq.on.odd.keep,true);
  if(ch===40)assert.equal(slot.nq.on.s40.heard,undefined);
  if(ch===38&&base===10)assert.deepEqual(slot.nq.on.s38.watch,{alarm:2,round:1,mask:5});
  const again=JSON.parse(JSON.stringify(slot));
  restoreTerm(again,fieldBook);
  assert.deepEqual(again,slot);
  assert.ok(returns[id].offer&&returns[id].wait&&returns[id].done);
  assert.equal(termChapters({mode:'hardcore'})[id],undefined);
}
console.log('Restored tag hunts, half-cleared alarms, bell and stair records passed');
