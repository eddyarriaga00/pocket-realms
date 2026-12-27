import assert from 'node:assert/strict';
import {passage,memories,schoolMark} from '../js/eclipse/passage.js';
import {restoreSettlement,settle} from '../js/eclipse/settlement.js';
import {schoolWinter,seasonLine} from '../js/eclipse/seasons.js';
import {storySeason} from '../js/eclipse/calendar.js';
import {available} from '../js/eclipse/evenings.js';
import {populate,interact,houseHint} from '../js/eclipse/household.js';

const clone=f=>JSON.parse(JSON.stringify(f));
const start={campaign:true,edition:1,step:14,age:15,dawn:{},seen:{safeRoad:true,place:true}};
assert.equal(passage(start).id,'homework');
assert.equal(passage({...start,step:16}).id,'shift');
for(const choice of [0,1]){
  const f={...clone(start),seasons:true};
  const play=id=>{
    const s=passage(f);
    assert.equal(s?.id,id);
    for(const line of s.lines.keys()){
      const restored=clone({...f,line,interlude:true});
      assert.deepEqual(passage(restored).lines[line],s.lines[line]);
    }
    const value=s.choices?.[choice][0];
    settle(f,id,value);
    f.seen[id]=value||true;
    const saved=clone(f);
    settle(f,id,value);
    assert.deepEqual(f,saved);
  };
  play('bench');
  assert.match(memories(clone(f)),choice?/brace the wood/:/hand was shaking/);
  play('brace');
  assert.ok(schoolWinter(f));
  play('shaving');play('thaw');
  assert.equal(f.age,16);
  assert.ok(!schoolWinter(f));
  play('homework');
  for(const pear of [undefined,1,2]){
    const line=seasonLine({...f,step:15,line:1,dawn:{lessons:{pear}}})[2];
    assert.match(line,pear===1?/pear skin/:pear===2?/Ease the edge/:/join you repaired/);
    assert.match(line,/Cut both red ribbons\. Leave the blue knot intact\./);
  }
  assert.equal(passage(f),null);
  f.step=15;f.cuts=1;
  assert.equal(passage(f),null);
  f.cuts=2;
  play('span');
  if(choice){
    assert.doesNotMatch(memories(clone(f)),/twenty-eight paces/);
    play('correction');
    assert.match(memories(clone(f)),/seven lengths/);
  }
  play('marks');
  assert.equal(schoolMark(f),choice?99:98);
  f.step=16;f.age=17;
  assert.ok(schoolWinter(f));
  assert.match(seasonLine({...f,line:1})[2],choice?/100/:/97/);
  const room={chapter:'washHome'};
  populate(room,f);
  assert.ok(room.house.ill);
  play('fever');play('remedy');
  const scene=passage(clone(f)).lines[0][2];
  assert.match(scene,/first spoon.*second bell.*third/);
  assert.match(scene,choice?/changing the sheets.*stops you/:/Leo wakes.*both wait/);
  play('vigil');
  populate(room,f);
  assert.ok(!room.house.ill);
  play('shift');
  assert.match(memories(f),/fever finally broke/);
  assert.doesNotMatch(memories(f),/worked the night shift/);
  f.step=17;
  assert.match(memories(f),/worked the night shift/);
  assert.ok(!schoolWinter(f));
  assert.match(seasonLine({...f,line:1})[2],/washhouse/);
  assert.doesNotMatch(memories(f),/exam money/);
  play('fee');
  assert.match(memories(f),/exam money/);
  assert.equal(passage(f),null);
}
console.log('Both school routes, restores, household recovery, snow and legacy saves passed');

{
  const partial={seasons:true,seen:{},step:14,line:2};
  assert.doesNotMatch(seasonLine(partial)[2],/ink|drawer/);
  assert.match(seasonLine({...partial,family:'time'})[2],/drawer/);
  assert.doesNotMatch(seasonLine({...partial,step:15,line:1})[2],/remembered|repaired/);
}

// A named school scene can survive both the loss of earlier answers and
// an interruption between saving its own answer and dismissing the page.
for(const [step,ids] of [[14,['bench','brace','shaving','thaw','homework']],
  [15,['span','correction','marks']],[16,['fever','remedy','vigil','shift']],[17,['fee']]]){
  for(const id of ids){
    const f={...clone(start),step,seen:{},age:15,family:'time',line:'0',dialogueStop:id,
      seasons:true,dawn:{trust:{Lily:1}},cuts:0};
    restoreSettlement(f);
    assert.equal(passage(f)?.id,id);
    assert.equal(f.age,id==='homework'?16:step+1);
    assert.equal(f.line,0);
    assert.deepEqual(f.seen,{});
    assert.equal(f.interlude,true);
    const again=clone(f);
    restoreSettlement(again);
    assert.deepEqual(again,f);
    f.seen[id]=true;
    restoreSettlement(f);
    assert.deepEqual([f.line,f.interlude,f.dialogueStop],[undefined,undefined,undefined]);
    assert.deepEqual(f.dawn.trust,{Lily:1});
    assert.notEqual(passage(f)?.id,id);
  }
}
{
  const winter={...clone(start),seasons:true,age:16,seen:{shaving:true}};
  restoreSettlement(winter);
  assert.equal(passage(winter).id,'thaw');
  assert.equal(storySeason(winter),'Winter');
  assert.equal(schoolWinter(winter),true);
  const spring={...winter,dialogueStop:'homework',line:0};
  restoreSettlement(spring);
  assert.equal(passage(spring).id,'homework');
  assert.equal(storySeason(spring),'Spring');
  assert.equal(schoolWinter(spring),false);
  const old={...clone(start),step:16,age:16,line:0};
  restoreSettlement(old);
  assert.equal(old.age,16);
  assert.equal(old.seasons,undefined);
  delete old.line;
  restoreSettlement(old);
  assert.equal(passage(old).id,'shift');
  assert.equal(old.age,17);
  const partial={...clone(start),step:15,line:0,dialogueStop:'correction',seen:{span:'28'}};
  restoreSettlement(partial);
  assert.equal(partial.line,undefined);
  assert.equal(passage(partial).id,'marks');
  assert.equal(partial.cuts,2);
  assert.match(memories({seen:{correction:'rope'}}),/seven lengths/);
  assert.doesNotMatch(seasonLine({...old,seasons:true,step:17,line:0})[2],/morning chores|waits up/);
}
for(const [seen,verb,ill] of [[{},'Check',true],[{fever:'cover'},'Fetch',true],
  [{remedy:'second'},'Sit',true],[{vigil:true},'Fill',false],[{shift:true},'Help',false]]){
  const f={...clone(start),seasons:true,step:16,age:17,seen:{shelter:true,...seen}};
  assert.equal(available(f,'watch'),!ill);
  for(const chapter of ['washHome','herbHall']){
    const L={chapter};
    populate(L,f);
    assert.ok(houseHint(L)[1].includes(verb));
    if(chapter==='washHome')assert.equal(L.house.ill,ill);
    for(const a of L.house.people){
      interact(L,f,{resident:a.name});
      assert.ok(L.house.text);
      if(!ill)assert.doesNotMatch(L.house.text,/bell times|woke her/);
    }
    assert.equal(f.household.linen,undefined);
  }
}
console.log('School page repairs, unknown choices, fever errands and post-vigil rooms passed');
