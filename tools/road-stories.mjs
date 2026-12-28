import assert from 'node:assert/strict';
import {stories,sites,roadOffers,inspectStep,chooseStep,location,roadTalk,roadShot} from '../js/eclipse/road-stories.js';
import {storyPages} from '../js/eclipse/road-reader.js';
import {conversation} from '../js/eclipse/conversations.js';
import {workWoods,nellReply} from '../js/eclipse/woodland.js';
import {workHollow,hollowNote} from '../js/eclipse/hollow.js';
import {tendLamp,lampAction,lampNotes} from '../js/eclipse/road-lamps.js';

const base={campaign:true,age:7,away:true,step:1,child:{beat:2,said:{mark:'why'}},
  storyPlace:{x:7056,y:3656},hollow:{seen:1},errands:{future:'preserve'}};
const copy=f=>JSON.parse(JSON.stringify(f));
const day=5;
let paths=0,decisions=0;
function walk(q,f,ends,depth=0){
  assert.ok(depth<9);
  const s=q.step(f,day);
  const {errands,...chapter}=f;
  const pages=storyPages(f,day,null,true,String);
  if(s.done){
    assert.equal(location(q,f,day),undefined);
    assert.ok(pages.includes(s.line));
    assert.ok(!pages.includes('data-road-mark="'+q.id+'"'));
    ends.add(errands[q.id]);paths++;return;
  }
  const place=location(q,f,day);
  assert.equal(place,sites[s.at]);
  const {x,z}=place;
  assert.ok(pages.includes(s.hint));
  const a=roadOffers(f,x,z,day);
  assert.equal(a.roadStory,q.id);
  assert.deepEqual(inspectStep(f,x,z,day,a),s);
  assert.equal(roadOffers(f,x,z,day,()=>false),undefined);
  const snapshot=copy(f);
  for(const patch of [{mode:'classic'},{mode:'hardcore'},{done:true},{step:11},{away:false},{campaign:false}]){
    const inactive={...f,...patch};
    assert.equal(roadOffers(inactive,x,z,day),undefined);
    assert.equal(chooseStep(inactive,x,z,day,a,s.actions[0].next),undefined);
  }
  for(const wide of [true,false]){
    const shot=t=>roadShot({dataset:{place:s.at}},t,wide,true);
    assert.deepEqual(shot(0),shot(5));
    assert.ok(Number.isFinite(shot(3).at.x+shot(3).at.y+shot(3).dist));
  }
  assert.equal(chooseStep(f,x+4,z,day,a,s.actions[0].next),undefined);
  assert.equal(chooseStep(f,x,z,day,a,'constructor'),undefined);
  assert.deepEqual(f,snapshot);
  for(const option of s.actions){
    const next=copy(f);
    const r=chooseStep(next,x,z,day,a,option.next);
    assert.ok(r.reply);
    assert.equal(r.xp,r.next.done?24:0);
    assert.equal(!!r.gift,!!r.next.done);
    assert.deepEqual(next,{...chapter,errands:next.errands});
    assert.equal(next.errands.future,'preserve');
    assert.equal(next.errands[q.id],option.next);
    // Stale prompts and replays never grant a second reward.
    const checkpoint=copy(next);
    assert.equal(chooseStep(next,x,z,day,a,option.next),undefined);
    assert.deepEqual(next,checkpoint);
    decisions++;
    walk(q,checkpoint,ends,depth+1);
  }
}
for(const f of [base,{...base,age:12,step:4,mode:'standard',rescue:'bridge',hollow:{seen:2},woods:{paid:true}}]){
  for(const q of stories){
    const ends=new Set();
    walk(q,copy(f),ends);
    assert.equal(ends.size,2,q.id);
    for(const bad of ['__proto__','toString','start',{},false]){
      const invalid={...f,errands:{[q.id]:bad}};
      assert.equal(q.step(invalid,day),null);
      assert.doesNotThrow(()=>storyPages(invalid,day,null,true,String));
    }
  }
}
const field=(errands,changes={})=>({...copy(base),errands,...changes});
const reply=(f,name,d=day)=>{
  const [label,answer]=roadTalk(f,name,d);
  const view=conversation(f,name,'Good morning',null,d);
  const action=view().options.find(o=>o.label===label);
  assert.ok(action,label);
  action.select();
  assert.equal(view().text,answer);
  return answer;
};
for(const mile of ['warm','wool']){
  const f=field({mile,posted:day});
  assert.ok(!nellReply(f,day));
  assert.equal(workWoods(f,435.6,206.55,day,'nell'),undefined);
  const tomorrow=workWoods(f,435.6,206.55,day+1,'nell');
  assert.match(tomorrow.line,mile==='warm'?/flame/:/wool/);
  assert.ok(storyPages(f,day+1,null,true,String).includes(tomorrow.line));
  assert.notEqual(reply(f,'Pass courier'),reply(f,'Pass courier',day+1));
  reply(f,'Elias');
  assert.equal(roadTalk({...f,step:4},'Elias'),undefined);
}
for(const ledger of ['exposed','shielded']){
  const f=field({ledger});
  const act=job=>workWoods(f,436,219.87,day,job,4);
  assert.equal(act('bluff'),undefined);
  assert.match(act('demand').line,/seal/);
  const before=reply(f,'Reed cutter');
  assert.equal(act('bluff').xp,8);
  assert.equal(act('bluff'),undefined);
  assert.notEqual(reply(f,'Reed cutter'),before);
}
for(const thread of ['kept','rested']){
  const f=field({thread},{step:4});
  const relight=workHollow(f,421,233,'light');
  assert.ok(relight);
  assert.equal(hollowNote(f).includes('Two cups'),thread==='kept');
  reply(f,'Net mender');
}
for(const bell of ['home','pair']){
  const f=field({bell});
  reply(f,'Kiln porter');
  const {x,z}=sites.bell;
  const memory=tendLamp(f,x,z,lampAction(f,x,z));
  assert.match(memory.line,bell==='home'?/alone/:/right beside/);
  delete f.errands;
  assert.equal(lampNotes(copy(f))[0][1],memory.line);
}
// A shared location offers both tasks. Finishing one keeps the other.
const overlap=field({mile:'kit',thread:'keep'});
const first=roadOffers(overlap,440.65,226.55,day);
const second=roadOffers(overlap,440.65,226.55,day,a=>a.roadStory!==first.roadStory);
assert.equal(second.roadStory,'thread');
assert.ok(chooseStep(overlap,440.65,226.55,day,second,'tied'));
assert.ok(chooseStep(overlap,440.65,226.55,day,first,'lamp'));
Object.assign(overlap,{age:12,step:4,away:false});
assert.ok(!roadOffers(overlap,435.6,206.55,day));
overlap.away=true;
const after=roadOffers(overlap,435.6,206.55,day);
assert.match(inspectStep(overlap,435.6,206.55,day,after).line,/almost draw Elias/);
assert.equal(roadOffers(overlap,421,233.65,day).token,'tied');
console.log(paths,'complete forest paths and',decisions,'saved decisions, return visits, proof, shared stops and NPC reactions passed');
