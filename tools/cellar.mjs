import {restoreStoryCursor} from '../js/eclipse/forest.js';
import assert from 'node:assert/strict';
import {populate,tickHouse,houseActions,interact,houseHint} from '../js/eclipse/household.js';
import {chapterLayout,chapterDoor} from '../js/eclipse/interiors.js';

import {landmarkNote} from '../js/eclipse/atlas.js';

function room(f){
  const L=chapterLayout('keeperHome',f);
  populate(L,f);
  return L;
}
function patrol(L){
  const errors=new Set();
  for(let i=0;i<3600;i++){
    tickHouse(L,.05,7,9.2);
    for(const a of L.house.people){
      for(const [id,x,z,w,d] of L.pieces){
        if(Math.hypot(Math.max(0,Math.abs(x-a.x)-w/2),Math.max(0,Math.abs(z-a.z)-d/2))<.3)
          errors.add(a.name+' clips '+id);
      }
      for(const b of L.house.people)if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<.65)
        errors.add(a.name+' walks through '+b.name);
    }
  }
  assert.deepEqual([...errors],[]);
}
const create=()=>({campaign:true,dawn:{},step:1,edition:1,seen:{measure:true}});
for(const measure of [false,true]){
  const f=create();f.seen.measure=measure;
  const L=room(f);
  assert.equal(L.house.people.length,6);
  patrol(L);
}
{
  const f=create();
  f.seen.measure=false;
  const before=room(f);
  assert.doesNotMatch(landmarkNote('post',f)[1],/twelfth/);
  for(const name of ['Lily','Amelia','Daniel','Leo','Elena']){
    interact(before,f,{resident:name});
    assert.doesNotMatch(before.house.text,/knee|wet coat|knock|cellar|twice/i);
  }
  f.seen.measure=true;
  const storm=room(f);
  interact(storm,f,{resident:'Lily'});
  assert.match(storm.house.text,/knee/);
  f.step=2;
  assert.match(landmarkNote('cottage',f)[1],/north window/);
  f.step=8;
  assert.doesNotMatch(landmarkNote('cottage',f)[1],/still your shelter/);
}
// Vary the start relative to the side-to-side ward repair.
for(const delay of [4,6,7,9,12,14,17,21,30]){
  const f=create(),L=room(f);
  for(let i=0;i<delay*20;i++)tickHouse(L,.05,7,9.2);
  interact(L,f,{job:'respond',choice:'help'});
  patrol(L);
}
const place={x:440.5*16,y:201.9*16,stats:{lostForest:{...create(),step:0}}};
assert.equal(chapterDoor(place,16,false),undefined);
delete place.stats.lostForest.dawn;
assert.equal(chapterDoor(place,16,false).k,'Inside');
const legacy=create();delete legacy.dawn;
assert.equal(room(legacy).house.people.length,1);
for(const [choice,x,z,person] of [['help',7.4,3.6,'Daniel'],['warn',2.42,6.7,'Elena'],['search',10,7,'Amelia'],['freeze',7,8.6,'Lily']]){
  let f=create(),L=room(f);
  const study={find:'keeperHome:study'};
  const doAction=(x,z,key,prop)=>{
    const options=houseActions(L,x,z,prop);
    const a=options.find(a=>a.k===key);
    assert.ok(a,JSON.stringify({key,options}));
    interact(L,f,a);
  };
  doAction(x,z,choice[0].toUpperCase()+choice.slice(1),choice==='search'?study:null);
  assert.equal(f.dawn.trust[person],1);
  assert.equal(f.household.response,choice);
  patrol(L);
  assert.equal(L.house.people.length,1);
  f=JSON.parse(JSON.stringify(f));L=room(f);
  if(choice!=='help')doAction(7,3,'Talk');
  doAction(10,7,'Take cord',study);
  assert.match(houseHint(L,false)[1],/Carry the thread/);
  doAction(7,3,'Bind');
  assert.match(houseHint(L,false)[1],/Choose Hold/);
  doAction(7,3,'Hold');
  assert.match(houseHint(L)[1],/./);
  doAction(7,3,'Answer');
  doAction(7,3,'Thank him');
  L=room(f);
  assert.match(houseHint(L,false)[1],/latch/);
  doAction(10,1,'Unlatch');
  assert.match(houseHint(L,false)[1],/Climb/);
  assert.equal(houseActions(L,10,1)[0].story,1);
  assert.deepEqual(Object.values(f.dawn.trust),[1]);
}
console.log('Cottage routines, legacy access, four responses, saved escapes passed');

// Play every response with each promise, including returning to the split
// boards after leaving a choice unanswered. Reload between each completed job.
for(const choice of ['help','search','warn','freeze'])
for(const promise of ['Keep lit','Thank him'])
for(const practice of [false,true])
for(const leave of [false,true]){
  let f=create();
  if(practice)f.household={practiced:true,peel:3,goodBowl:true,talked:{'supper:Elias':true}};
  let L=room(f);
  const study={find:'keeperHome:study'};
  const use=(label,x=7,z=3,fixture)=>{
    const option=houseActions(L,x,z,fixture).find(a=>a.k===label);
    assert.ok(option,choice+' missing '+label);
    interact(L,f,option);
    if(leave&&label!=='Answer'){
      f=JSON.parse(JSON.stringify(f));L=room(f);
    }
  };
  const [x,z]=({help:[7,3],search:[10,7],warn:[2.42,6.7],freeze:[7,8.6]})[choice];
  use(choice[0].toUpperCase()+choice.slice(1),x,z,choice==='search'?study:null);
  if(choice!=='help')use('Talk');
  use('Take cord',10,7,study);use('Bind');use('Hold');use('Answer');
  for(let i=0;i<425;i++)tickHouse(L,.05,7,3);
  assert.match(L.house.text,/leave a light/);
  assert.equal(L.house.speaker,'Elias');
  assert.equal(L.house.people[0].talking,false);
  if(leave){
    tickHouse(L,.05,10,7);
    assert.equal(L.house.text,null);
    assert.equal(L.house.focus,null);
    assert.ok(!f.promise);
    use('Answer');
  }
  use(promise);
  if(!leave)assert.match(L.house.text,promise==='Keep lit'?/know the way/:/home, too/);
  use('Unlatch',10,1);
  assert.equal(f.promise,promise==='Keep lit'?'light':'home');
  assert.equal(f.household.response,choice);
  assert.equal(f.household.escape,'open');
  assert.equal(!!f.household.practiced,practice);
  assert.deepEqual(Object.values(f.dawn.trust),[1]);
}
console.log('32 combinations of decisions, promises, prior practice and room restores passed');

// A restored room has no volatile speech state. Only the next relevant
// instruction should be voiced, with no change to the saved choices.
for(const [progress,cue] of [
  [{},/feet below/],[{response:'warn'},/split boards/],
  [{thread:1},/desk/],[{thread:2},/wrist/],
  [{thread:3,response:'help'},/cellar door/],
  [{thread:3,held:true},/face/],[{thread:3,held:true,practiced:true},/practised/],
  [{thread:3,escape:'latched'},/latch/],[{thread:3,escape:'open'},/Feet first/]
]){
  const f={...create(),household:progress},saved=JSON.stringify(f),L=room(f);
  for(let i=0;i<30;i++)tickHouse(L,.05,7,4);
  assert.equal(L.house.speaker,'Elias');
  assert.match(L.house.text,cue);
  for(let i=0;i<550;i++)tickHouse(L,.05,7,4);
  assert.equal(L.house.text,null);
  assert.equal(JSON.stringify(f),saved);
}
for(const rested of [true,false]){
  const L=room({edition:1,step:8,seen:rested?{rest:'song'}:{},household:{tea:3}});
  L.house.text='A passing comment.';
  assert.equal(houseHint(L)[1],L.house.text);
  assert.match(houseHint(L,false)[1],rested?/Choose Stay/:/south mat/);
}

{
  const f={...create(),line:1,seen:{},household:{response:'warn',thread:'2'}};
  restoreStoryCursor(f);
  assert.equal(f.line,undefined);
  assert.equal(f.seen.measure,true);
  const L=room(f);
  const bind=houseActions(L,7,3).find(a=>a.k==='Bind');
  assert.ok(bind);
  interact(L,f,bind);
  const hold=houseActions(L,7,3)[0];
  assert.equal(hold.k,'Hold');
  interact(L,f,hold);
  assert.match(L.house.text,/scarf/);
}
{
  const f=create();
  f.dawn.trust={Elena:'2'};
  const L=room(f);
  interact(L,f,houseActions(L,2.42,6.7).find(a=>a.k==='Warn'));
  assert.equal(f.dawn.trust.Elena,3);
}
