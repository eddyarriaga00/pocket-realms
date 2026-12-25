import assert from 'node:assert/strict';
import {voices} from '../js/eclipse/voices.js';
import {conversation} from '../js/eclipse/conversations.js';
const endings=new Set();
function pick(view,i){view().options[i].select()}
assert.equal(voices.size,29);
for(const [name,v] of voices){
  assert.equal(v.stories.length,5,name);
  const before=endings.size;
  for(const story of v.stories)assert.equal(story.length,3);
  for(let topic=0;topic<5;topic++)for(let ask=0;ask<5;ask++)for(let reply=0;reply<5;reply++)for(let end=0;end<8;end++){
    const f={step:1}, view=conversation(f,name);
    for(const i of [topic+1,ask,reply,end>>2,end%4])pick(view,i);
    const text=view().text;
    assert(!text.includes('undefined'));
    endings.add(text.toLowerCase().replace(/[^a-z ]/g,''));
    assert.equal(f.step,1);
    assert.deepEqual(f.conversations[name].tales[topic],{ask,reply,end});
    assert.equal(!!f.sharedTale,end>=4);
  }
  assert.equal(endings.size-before,1000,name);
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
console.log(voices.size,'speakers,',endings.size,'distinct composed endings. Resume and sharing passed.');
for(const [name,v] of voices){
  const save={};
  for(const topic of [0,0,1,2]){
    const chat=conversation(save,name);
    for(const i of [topic+1,0,0,0,0])pick(chat,i);
    assert(!save.sharedTale);
    const next=conversation(save,name);
    pick(next,0);
    assert.equal(next().text,v.day);
    assert.equal(next().options.length,topic===2?3:2);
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
