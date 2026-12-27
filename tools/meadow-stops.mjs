import assert from 'node:assert/strict';
import {meadowLane,meadowSolid,meadowWalks,walkPoint} from '../js/eclipse/meadow-layout.js';
import {quietMeadow,underMeadowEaves,meadowStops,meadowState,meadowActions,workMeadow,meadowNote} from '../js/eclipse/meadow-stops.js';
import {familiarGreeting} from '../js/eclipse/trail-life.js';
import {birdNotes} from '../js/eclipse/forest-secrets.js';
import {CHILD} from '../js/eclipse/childhood.js';

const {hollow,leanto}=meadowStops;
const acts=(f,s,day=1)=>meadowActions(f,s.x,s.z,day).map(a=>a.meadow);
const work=(f,s,job,day=1,age=7)=>workMeadow(f,s.x,s.z,day,age,job);
const fresh=()=>({campaign:true});

const away={campaign:true,away:true,mode:'standard'};
assert.equal(underMeadowEaves(away,leanto.x,leanto.z+1),true);
assert.equal(underMeadowEaves(away,leanto.x,leanto.z-1),false);
assert.equal(underMeadowEaves({...away,mode:'hardcore'},leanto.x,leanto.z+1),false);
assert.equal(underMeadowEaves({...away,away:false},leanto.x,leanto.z+1),false);
assert.equal(underMeadowEaves(away,hollow.x,hollow.z),false);
assert.ok(!quietMeadow(away,432,276));
assert.ok(!quietMeadow({...away,mode:'hardcore'},437.5,258.5));
assert.ok(quietMeadow(away,437.5,258.5));
for(const s of [hollow,leanto]){
  assert.ok(quietMeadow(away,s.x,s.z));
  assert.ok(meadowSolid(s.x,s.z,.25));
  assert.ok(!meadowSolid(s.x,s.z+1.25,.25));
}
for(const walk of meadowWalks)for(let j=0;j<=128;j++){
  const [x,z]=walkPoint(walk,j/128);
  assert.ok(meadowLane(x,z));
  assert.ok(!meadowSolid(x,z,.32),'Keep the paths open at '+x+', '+z);
}
// Stops never sit on top of a cricket.
for(const [x,z] of CHILD.find(b=>b.bugs).pts)for(const s of [hollow,leanto])
  assert.ok(Math.hypot(x-s.x,z-s.z)>s.r+1.4);
assert.deepEqual(acts({},hollow),[]);
assert.deepEqual(acts({campaign:true,done:true},hollow),[]);

for(const choice of ['leave','eat']){
  const f=fresh();
  assert.deepEqual(acts(f,leanto),['search']);
  work(f,leanto,'search');
  assert.deepEqual(acts(f,leanto),[]);
  assert.equal(work(f,hollow,'right').xp,6);
  assert.equal(work(f,hollow,'right'),undefined);
  assert.deepEqual(acts(f,leanto),['leave','eat']);
  assert.equal(work(f,hollow,choice),undefined,'choice only at the lean-to');
  assert.ok(work(f,leanto,choice));
  const saved=JSON.parse(JSON.stringify(f));
  assert.equal(work(saved,leanto,'leave'),undefined);
  assert.equal(work(saved,leanto,'eat'),undefined);
  assert.deepEqual(acts(saved,leanto),[]);
  const porter=()=>familiarGreeting('Kiln porter',{lostForest:saved},1);
  assert.equal(porter(),undefined);
  if(choice==='leave'){
    assert.equal(meadowState(saved,1).shelf,'comb');
    assert.equal(meadowState(saved,2).shelf,'bundle');
    assert.equal(work(saved,leanto,'bundle',2).berries,3);
    assert.equal(work(saved,leanto,'bundle',3),undefined);
    assert.match(porter(),/berries/);
    assert.equal(familiarGreeting('Reed cutter',{lostForest:saved},1),undefined);
    assert.equal(meadowState(saved,9).shelf,'bare');
    const paid=JSON.parse(JSON.stringify(saved));
    assert.deepEqual(acts(paid,leanto,9),[]);
    assert.equal(work(paid,leanto,'bundle',9),undefined);
  }else assert.deepEqual(acts(saved,leanto,9),[]);
  assert.ok(work(saved,hollow,'recall'));
  assert.deepEqual(acts(saved,hollow),[]);
  assert.match(meadowNote(saved),/At seven/);
  assert.ok(birdNotes(saved).some(([name])=>name==='The meadow bees'));
}
assert.deepEqual(meadowState({},1),{skep:'tipped',comb:null,shelf:'bare'});
assert.equal(meadowState({meadow:{comb:'junk'}},1).comb,null);
assert.equal(birdNotes({}).length,0);
// Older saves can visit either stop. Classic has no campaign.
for(const save of [{campaign:true,edition:1,step:4},{campaign:true,mode:'hardcore',away:true}])
  assert.deepEqual(acts(save,hollow),['right']);
assert.deepEqual(acts(undefined,hollow),[]);
assert.deepEqual(acts({mode:'standard'},leanto),[]);
console.log('Meadow stops logic passed');
