import assert from 'node:assert/strict';
import {trap,bankAction,workBank,braid,bridgeMemory,cutterStep,catchReady} from '../js/eclipse/reedbank.js';
import {plankAction} from '../js/eclipse/forest-secrets.js';
import {familiarGreeting} from '../js/eclipse/trail-life.js';
import {forestHit} from '../js/eclipse/forest.js';
import {inStream} from '../js/eclipse/ford.js';

const job=(f,name,day=1)=>workBank(f,trap.x,trap.z,day,name);
const board=f=>plankAction(f,440.95,226.15)?.plank;
const road=()=>({campaign:true,thread:true});
for(const f of [{}, {...road(),done:true}])assert.equal(job(f,'inspect'),undefined);
const f=road();
assert.equal(workBank(f,440,220,1,'inspect'),undefined);
assert.equal(job(f,'cut'),undefined);
job(f,'inspect');
job(f,'cut');
assert.ok(braid(f));
assert.equal(braid(f),undefined);
assert.equal(board(f),'reed');
assert.equal(job(f,'mend').xp,8);
assert.equal(job(f,'mend'),undefined);
assert.equal(board(f),'look');
assert.equal(job(f,'fish').fish,1);
const restored=JSON.parse(JSON.stringify(f));
assert.equal(job(restored,'fish'),undefined);
assert.equal(catchReady(restored,0),false);
assert.equal(job(restored,'fish',2).fish,1);
job(restored,'cut',2);
assert.ok(job(restored,'braid',2).craft);
assert.equal(board(restored),'reed');
assert.equal(board({...restored,birds:{fisher:1}}),'bind');
assert.equal(restored.thread,true);
assert.equal(bankAction(restored,trap.x,trap.z,2),null);
assert.match(bridgeMemory({boardBound:true,boundAge:7}),/seven/);
assert.doesNotMatch(bridgeMemory({boardBound:true}),/seven/);
for(const hz of [20,60,120]){
  const e={pose:{}},r=road();
  function walk(seconds){
    for(let i=0;i<hz*seconds;i++){
      if(cutterStep(e,r,1/hz))r.cutterCrossed=true;
      const {x,z}=e.pose;
      assert.ok(!forestHit(x,z,.23,false,r)&&!inStream(x,z,r.rescue==='bridge'));
      if(!r.boardBound||r.rescue==='bridge')assert.ok(z<222);
    }
  }
  walk(66);
  assert.deepEqual(r,road());
  assert.equal(bridgeMemory(r,'knock'),'knock');
  assert.equal(familiarGreeting('Kiln porter',{lostForest:r},0),undefined);
  r.boardBound=true;
  const before={...e.pose};
  cutterStep(e,r,0);
  assert.equal(e.pose.x,before.x);
  assert.equal(e.pose.z,before.z);
  walk(60);
  assert.equal(r.cutterCrossed,true);
  assert.match(bridgeMemory(r),/reed cutter/);
  assert.match(familiarGreeting('Reed cutter',{lostForest:r},0),/long bank/);
  r.rescue='bridge';
  walk(60);
  assert.equal(bridgeMemory(r,'gone'),'gone');
  walk(1);
  cutterStep(e,road(),0);
  assert.equal(e.from,null);
}
console.log('Reed cord, daily catch, skipped and repaired routes, broken bridge and memories passed');
