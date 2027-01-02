import assert from 'node:assert/strict';
import {wardHistory,restoreOpening} from '../js/eclipse/starts.js';
import {greeting,invitation,bond,helpFrom,finishBond} from '../js/eclipse/arlen-bonds.js';
import {conversation} from '../js/eclipse/conversations.js';
import {nearbyVisits,visitNotes} from '../js/eclipse/evenings.js';
import {restoreStoryCursor} from '../js/eclipse/forest.js';
import {memories,passage} from '../js/eclipse/passage.js';
import {restoreSettlement,settle} from '../js/eclipse/settlement.js';
import {seasonStop} from '../js/eclipse/seasons.js';
import {examStop} from '../js/eclipse/exam.js';
import {termChapters} from '../js/eclipse/term.js';
const reload=f=>{
  const saved=JSON.parse(JSON.stringify(f));
  restoreStoryCursor(saved);restoreOpening(saved);restoreSettlement(saved);
  return saved;
};
const start=age=>({campaign:true,edition:1,mode:'hardcore',runId:'original',...wardHistory(age)});
const stops=f=>[[418.2,196.5],[415,205.5],[414.5,196.5]].flatMap(([x,z])=>nearbyVisits(f,x,z));
const paths={
  Daniel:[['teach',/small rasp/],['bind',/tool roll/]],
  Amelia:[['study',/beaded string/],['race',/hardest one/]],
  Leo:[['answer',/under the table/],['lead',/east bell/]],
  Elena:[['pocket',/soup on the stove/],['share',/four people/]],
  Lily:[['sleeve',/elbow/],['flag',/star from the bend/]]
};
const old=start(18);
Object.assign(old.seen,{cuffs:'green',handle:'pair',shadowMark:'chalk',bench:'ask',homework:'seven',fever:'watch'});
old.family='elias';
const fresh=reload(old);
assert.deepEqual(fresh,reload(start(18)));
assert.doesNotMatch(memories(fresh),/handle|well|thumbprints|three names|stitches/);
assert.doesNotMatch(greeting(fresh,'Daniel'),/cut that little grip/);
assert.doesNotMatch(greeting(fresh,'Amelia'),/chalk/);
assert.doesNotMatch(greeting(fresh,'Leo'),/snore/);
assert.doesNotMatch(greeting(fresh,'Elena'),/Elias/);
delete old.beganAt;
const continuous=reload(old);
assert.equal(continuous.family,'elias');
assert.match(greeting(continuous,'Daniel'),/grip/);
assert.match(greeting(continuous,'Amelia'),/chalk/);
assert.match(greeting(continuous,'Leo'),/snore/);
assert.match(greeting(continuous,'Elena'),/Elias/);
for(const answer of ['pair','wrap']){
  const f=start(13);
  const stop=passage(f);assert.equal(stop.id,'handle');
  const mid=reload({...f,interlude:true,line:1,dialogueStop:'handle'});
  assert.equal(passage(mid).lines[1][1],'Daniel');
  settle(f,'handle',answer);f.seen.handle=answer;
  const saved=reload(f);
  assert.equal(saved.seen.handle,answer);
  assert.match(invitation(saved,'Daniel').options[answer==='pair'?0:1].label,answer==='pair'?/his grip/:/old knot/);
  assert.match(seasonStop({...saved,step:14,seasons:true}).lines[0][2],answer==='pair'?/place for his hands/:/Same knot/);
}
for(const [name,options] of Object.entries(paths))for(const [i,[path,callback]] of options.entries()){
  let f=reload({...start(16),step:15,cuts:2});
  f.seen.homework='six';
  const view=conversation(f,name);
  const title=invitation(f,name).title;
  const offer=view().options.find(o=>o.label===title);
  offer.select();view().options.at(-1).select();
  assert.equal(f.dawn.bonds,undefined);
  offer.select();const buttons=view().options;
  buttons[i].select();buttons[1-i].select();
  assert.deepEqual(f.dawn.bonds[name],{path});
  assert.equal(bond(f,name),null);
  assert.equal(invitation(f,name),undefined);
  for(const lock of [{away:true},{line:0},{winter:{active:true}},{step:16},{hall:{}},{done:true}]){
    const waiting=reload({...f,...lock});
    assert.equal(finishBond(waiting,name,path),undefined);
    assert.ok(!stops(waiting).some(v=>v.owner));
  }
  f=reload(f);
  assert.match(visitNotes(f),/Return/);
  const at=stops(f).filter(v=>v.owner===name);
  assert.equal(at.length,1);
  assert.equal(at[0].path,path);
  assert.equal(finishBond(f,name,options[1-i][0]),undefined);
  assert.ok(finishBond(f,name,path));
  f=reload(f);
  assert.equal(finishBond(f,name,path),undefined);
  assert.deepEqual(f.dawn.trust,{[name]:1});
  assert.equal(f.runId,'original');assert.equal(f.step,15);assert.equal(f.seen.homework,'six');
  assert.ok(!stops(f).some(v=>v.owner===name));
  assert.ok(memories(f).includes(name+' · '));
  assert.equal(conversation(f,name)().text,greeting(f,name));
  if(name==='Amelia'){
    const [,speaker,text]=seasonStop(f).lines[0];
    assert.equal(speaker,'Amelia');
    // Her reaction remembers the choice, then she asks the same recorded question.
    assert.match(text,path==='race'?/covers her answer.*clear winner/:/slides a bead.*each gap/);
    assert.match(text,/“We’ve got eight posts, four paces apart.*last one\?”$/);
  }
  Object.assign(f,{age:18,step:20,publicExam:true});
  Object.assign(f.seen,{award:true,debate:true,promiseHome:'letters'});
  if(name==='Daniel')assert.match(termChapters(f).s7.beat,i?/old knot/:/grip/);
  const meal=examStop(f);f.seen.lastMeal='draw';
  const walk=examStop(reload(f));
  assert.match([...meal.lines,...walk.lines].flat().join(' '),callback);
}
const f=start(16);
f.conversations={Daniel:{tales:[],advice:{choice:0,resolved:true,favor:false,distance:0}}};
assert.equal(invitation(f,'Daniel'),undefined);
assert.ok(!stops(f).some(v=>v.owner==='Daniel'));
f.conversations.Daniel.tales[0]={reply:1};
conversation(f,'Daniel')().options.find(o=>o.label.includes('apology')).select();
assert.ok(invitation(f,'Daniel'));
invitation(f,'Daniel').options[1].select();
finishBond(f,'Daniel','bind');
f.conversations.Daniel.advice.favor=false;
assert.equal(helpFrom(reload(f),'Daniel'),null);
assert.equal(bond(reload(f),'Daniel'),'bind');
assert.match(greeting(f,'Daniel'),/other side/);
conversation(f,'Daniel')().options.find(o=>o.label.includes('apology')).select();
assert.equal(helpFrom(reload(f),'Daniel'),'bind');
assert.equal(f.dawn.trust.Daniel,1);
f.dawn.bonds='broken';
assert.ok(invitation(reload(f),'Daniel'));
console.log('Arlen memories, ten paths, interrupted promises, one-time trust and later callbacks passed');
