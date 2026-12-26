import assert from 'node:assert/strict';
import {birds,birdAt,birdNotes,turnBird} from '../js/eclipse/forest-secrets.js';
import {ford,inStream,deckLift,stoneTop,crossingHint} from '../js/eclipse/ford.js';

for(const first of birds){
  const road=[first,...birds.filter(b=>b!==first)];
  let f={campaign:true,step:0,mode:'hardcore',child:{beat:2,i:0}};
  assert.deepEqual(birdNotes(f),[]);
  for(const phase of [1,2]){
    f.step=phase===1?0:3;
    for(const [i,b] of road.entries()){
      f.away=i===1;
      assert.equal(inStream(b.x,b.z,true),false);
      assert.equal(birdAt(f,b.x+2,b.z),undefined);
      assert.equal(birdAt(f,b.x,b.z),b);
      assert.equal(turnBird(f,b).complete,i===2);
      f=JSON.parse(JSON.stringify(f));
      assert.equal(turnBird(f,b),undefined);
      assert.equal(birdAt(f,b.x,b.z),undefined);
      assert.equal(birdNotes(f).at(-1)[0],i===2?'The way home':'Another perch');
      assert.equal(f.mode,'hardcore');
      assert.deepEqual(f.child,{beat:2,i:0});
    }
  }
}
console.log('Bird trail, saved discoveries and post-breach repairs passed');

import {plankAction} from '../js/eclipse/forest-secrets.js';
const crossing={campaign:true,step:0};
const plank=()=>plankAction(crossing,440.9,225.7);
assert.equal(plank().plank,'look');
crossing.boardSeen=true;
assert.equal(plank(),undefined);
crossing.birds={fisher:1};
crossing.away=true;
assert.equal(plank().plank,'bind');
assert.equal(plankAction(crossing,440.9,223),undefined);
crossing.rescue='bridge';
assert.equal(plank(),undefined);
crossing.rescue='clinic';
crossing.boardBound=true;
assert.equal(plank(),undefined);

// Both outcomes stay walkable. A cart or horse still needs the intact deck.
assert.equal(inStream(ford.x,ford.z,true),true);
assert.equal(inStream(ford.x,ford.z,false),false);
for(const x of [0,.73,1.08,1.25,1.32]){
  for(const broken of [false,true]){
    let prev=0;
    for(let i=-320;i<=320;i++){
      const z=i*.01,k=deckLift(x,z,broken);
      assert.ok(k>=0&&k<=1&&Math.abs(k-prev)<.025);
      assert.equal(k,deckLift(-x,-z,broken));
      if(!broken&&x<=1.08&&Math.abs(z)<2.17)assert.equal(k,1);
      if(broken&&x<=.73&&Math.abs(z)<=.84)assert.ok(Math.abs(k*.425-stoneTop(z))<1e-8);
      prev=k;
    }
  }
}
const escort={step:8,dawn:{road:1},seen:{}};
const cue=(change,riding=false)=>crossingHint({...escort,...change},ford.x,226,riding);
assert.equal(cue({}),undefined);
assert.match(cue({rescue:'bridge'}),/stones/);
assert.match(cue({rescue:'straps'}),/bridge/);
assert.match(cue({rescue:'bridge'},true),/Dismount/);
assert.equal(cue({rescue:'bridge',seen:{rest:'song'}}),undefined);
assert.equal(cue({rescue:'bridge',step:7}),undefined);
console.log('Escort deck heights, horse restrictions and local instructions passed');
