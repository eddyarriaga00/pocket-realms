import assert from 'node:assert/strict';
import {birds,birdAt,birdNotes,turnBird} from '../js/eclipse/forest-secrets.js';
import {inStream} from '../js/eclipse/ford.js';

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
