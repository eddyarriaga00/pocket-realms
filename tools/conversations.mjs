import assert from 'node:assert/strict';
import {voices} from '../js/eclipse/voices.js';
import {conversation} from '../js/eclipse/conversations.js';
import {confidences} from '../js/eclipse/confidences.js';
import {personalTerms} from '../js/eclipse/personal-history.js';
import {examLine,examStop} from '../js/eclipse/exam.js';
const written=new Set();
function pick(view,i){view().options[i].select()}
assert.equal(voices.size,29);
for(const [name,v] of voices){
  assert.equal(v.stories.length,5,name);
  const c=confidences.get(name);
  assert.equal(c.choices.length,2);
  assert.equal(c.partings.length,8);
  assert.equal(c.callbacks.length,5);
  const lines=[...c.callbacks,...c.partings,v.hello,v.again,v.day,v.confidence,...v.stories.flatMap(s=>s.slice(1)),c.question,...c.reactions,c.boundary,...c.choices.flatMap(b=>[b.answer,b.after,b.secret])];
  for(const line of lines){
    assert(line?.length>8,name);
    const normalized=line.toLowerCase().replace(/[^a-z]/g,'');
    assert(!written.has(normalized),line);
    written.add(normalized);
  }
  for(const story of v.stories)assert.equal(story.length,3);
  for(let topic=0;topic<5;topic++)for(let ask=0;ask<5;ask++)for(let reply=0;reply<5;reply++)for(let end=0;end<8;end++){
    const f={step:1}, view=conversation(f,name);
    for(const i of [topic+1,ask,reply,end>>2,end%4])pick(view,i);
    const text=view().text;
    assert(text.startsWith(c.partings[end]));
    assert.equal(conversation(f,name)().text,c.callbacks[reply]);

    assert.equal(f.step,1);
    assert.deepEqual(f.conversations[name].tales[topic],{ask,reply,end});
    assert.equal(!!f.sharedTale,end>=4);
  }

}
let f={},view=conversation(f,'Elias');
for(const i of [4,1,2,1]){
  pick(view,i);
  const line=view().text;
  f=JSON.parse(JSON.stringify(f));view=conversation(f,'Elias');pick(view,0);
  assert.equal(view().text,line);
}
pick(view,0);
view=conversation(f,'Sable');pick(view,0);
assert.match(view().text,/wet ring/);
assert.equal(f.sharedTale,undefined);
assert(!conversation(f,'Pell')().options.some(o=>o.label.startsWith('Tell ')));
console.log(voices.size,'speakers,',written.size,'distinct script entries. Resume and sharing passed.');
for(const [name,v] of voices){
  const save={};
  for(const topic of [0,0,1,2]){
    const chat=conversation(save,name);
    for(const i of [topic+1,0,0,0,0])pick(chat,i);
    assert(!save.sharedTale);
    const next=conversation(save,name);
    pick(next,0);
    assert.equal(next().text,v.day);
    assert.equal(next().options.length,topic===2||confidences.get(name).value===0?3:2);
    if(topic===2){pick(next,0);assert.equal(next().text,v.confidence)}
  }
}
view=conversation(JSON.parse(JSON.stringify(f)),'Elias');
assert.equal(view().options[0].label,'What Sable said');
pick(view,0);
assert.match(view().text,/Sable/);
const trusted={};
for(const [name,topic,end] of [['Pell',0,0],['Pell',1,0],['Mira',4,5]]){
  const chat=conversation(trusted,name);
  for(const i of [topic+1,0,0,end>>2,end%4])pick(chat,i);
}
assert.equal(conversation(trusted,'Ash')().options[0].label,'How are you?');
assert.match(conversation(trusted,'Pell')().options[0].label,/Tell Pell/);
function choose(chat,label){
  const o=chat().options.find(o=>o.label===label);
  assert(o,label);o.select();
}
for(const [name,c] of confidences){
  for(const [i,branch] of c.choices.entries())for(const response of [0,1]){
    let save={step:19,publicExam:true,seen:{cart:'wait',watch:i?'lamp':'rope',snag:true}};
    const chat=conversation(save,name);
    choose(chat,c.title);pick(chat,i);assert.equal(chat().text,branch.answer);
    save=JSON.parse(JSON.stringify(save));
    const next=conversation(save,name);
    choose(next,'About my advice');assert.equal(next().text,branch.after);
    pick(next,response);
    assert.equal(next().text,response?c.boundary:branch.secret);
    assert.equal(personalTerms(save,name,0),1-response);
    assert.equal(personalTerms(save,name,-1),-1);
    assert.equal(save.step,19);
    if(name==='Elias'){
      assert.match(examStop(save).lines[1][2],i?/weight together/:/answer twice/);
      assert.match(examLine({...save,step:21,line:2})[2],i?/lamp/:/two small pulls/);
    }
    if(response){
      const repair=conversation(save,name);
      choose(repair,'How are you?');
      pick(repair,0);
      for(const x of [0,c.value,0,0])pick(repair,x);
      choose(conversation(save,name),'I owe you an apology.');
      assert.equal(personalTerms(save,name,0),1);
    }
  }
}

// An incomplete older record must not manufacture an answer, discard
// unrelated memories, or strand a player in an empty reply menu.
for(const [name,v] of voices){
  const saved={conversations:{[name]:{tales:{0:{reply:2}},pending:{topic:91},
    advice:{choice:22},heard:{from:'Missing speaker',topic:1}}}};
  const home=conversation(saved,name);
  const m=saved.conversations[name];
  assert.equal(m.tales[0].reply,2);
  assert(!home().options.some(o=>/Go on|About my advice|Missing speaker/.test(o.label)));
  m.pending={topic:0,ask:2,reply:45,share:1};
  const chat=conversation(saved,name);
  choose(chat,'Go on');
  assert(chat().text.includes(v.stories[0][2]));
  assert.deepEqual(m.pending,{topic:0,ask:2});
  pick(chat,0);
  assert.equal(chat().options[0].label,'Keep it private');
  delete m.pending;
  m.advice={resolved:true,favor:true};
  const legacy=conversation(saved,name);
  assert(!legacy().options.some(o=>o.label==='Remember our talk?'));
  assert.equal(m.advice.favor,true);
}

const byFire=conversation({},'Elias',null,{family:true});
assert.match(byFire().text,/warm your hands/);
const fever=conversation({},'Leo',null,{ill:true});
assert.match(fever().text,/asleep/);
choose(fever,'How are you?');assert.match(fever().text,/throat/);
const resumed=conversation({conversations:{Leo:{pending:{topic:1}}}},'Leo',null,{ill:true});
assert.match(resumed().text,/pick up there/);
