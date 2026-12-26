import assert from 'node:assert/strict';
import * as watch from '../js/eclipse/road-watch.js';
import {region,terms,loyalty,storeBonus,realmOf,stopRealm} from '../js/eclipse/charters.js';
import {termChapters} from '../js/eclipse/term.js';
import {yearStop} from '../js/eclipse/years.js';
import {posts} from '../js/eclipse/workplaces.js';

const reload=value=>JSON.parse(JSON.stringify(value));
const old={campaign:true,away:true,age:13,dawn:{},step:13,seen:{safeRoad:true,cuffs:'blue'}};
const original=termChapters(old);
assert.equal(old.roadWatch,undefined);
for(const change of [{campaign:false},{mode:'hardcore'},{away:false},{done:true},{child:{beat:2}},{age:7}]){
  const f={...old,...change};
  assert.equal(watch.begin(f,1,'bram'),undefined);
  assert.equal(f.roadWatch,undefined);
}
assert.equal(watch.canWatch({...old,age:undefined},2),true);
assert.match(watch.warning({rescue:'bridge'},'bram'),/ford/);
assert.match(watch.warning({rescue:'straps'},'bram'),/bridge you saved/);
assert.doesNotMatch(watch.warning(old,'bram'),/ford|you saved/);
const sites=Object.values(posts).map(([id])=>({id,door:{x:id*100,y:0}}));
assert.equal(watch.pickPost(old,sites,{x:201,y:0}),'bram');
assert.equal(watch.pickPost({roadWatch:{last:'bram'}},sites,{x:201,y:0}),'kaji');
const partial=watch.begin(reload(old),2,'mei');
assert.ok(watch.validOpen(partial));
for(const patch of [{elapsed:-1},{elapsed:151},{wave:4},{down:1},{hit:'yes'},{id:'constructor'},{wave:1,down:16}]){
  assert.ok(!watch.validOpen({...partial,...patch}));
}
assert.deepEqual([0,1,2,3].map(watch.waveMask),[0,15,31,31]);

for(const id of Object.keys(posts)){
  const key=watch.realm(id),chapter={iron:'s2',lantern:'s3',tide:'s4'}[key];
  assert.equal(key,realmOf(id));
  assert.equal(key,stopRealm(watch.post(id)));
  for(const [hit,warned,win,outcome] of [
    [false,false,false,'missed'],[false,false,true,'missed'],[true,false,false,'tried'],
    [false,true,false,'warned'],[true,true,false,'warned'],[true,false,true,'held'],[true,true,true,'held']
  ]){
    const f=reload(old),s={lostForest:f};
    const o=watch.begin(f,4,id);
    Object.assign(o,{hit,warned});
    assert.equal(watch.begin(f,4,id),undefined);
    assert.equal(watch.finish(f,o,win).result,outcome);
    assert.equal(watch.finish(f,o,true),undefined);
    assert.equal(watch.canWatch(reload(f),4),false);
    assert.equal(watch.canWatch(reload(f),5),true);
    assert.equal(region(s,key,5).respect-region({lostForest:old},key,5).respect,win&&hit?2:warned?1:0);
    assert.equal(yearStop(f).lines.length,yearStop(old).lines.length);
    const aid=outcome==='held'||outcome==='warned';
    assert.equal(yearStop(f).lines[1][2].includes('clinic cart'),aid&&id==='bram');
    if(!aid){
      assert.equal(watch.back(f,key,'work'),false);
      assert.deepEqual(termChapters(f)[chapter],original[chapter]);
      continue;
    }
    const before=reload(f);
    for(const side of ['work','care']){
      const state=reload(before);
      assert.ok(watch.back(state,key,side));
      assert.ok(!watch.back(state,key,side==='work'?'care':'work'));
      const stats={lostForest:reload(state)};
      assert.equal(loyalty(stats,side),1);
      assert.equal(storeBonus(stats,watch.post(id),5),Number(side==='work'));
      assert.equal(terms(stats,{iron:'bram',lantern:'pell',tide:'mei'}[key],5,0),Number(side==='care'));
      assert.ok(termChapters(state)[chapter].offer.endsWith(original[chapter].offer));
      assert.notEqual(termChapters(state)[chapter].offer,original[chapter].offer);
      assert.deepEqual(termChapters(state).s9,original.s9);
      const missed=watch.begin(state,5,id);
      assert.equal(missed.aid,side);
      assert.equal(watch.duration(missed),side==='work'?180:150);
      assert.equal(watch.validOpen(reload(missed)),true);
      assert.ok(watch.response(state,id));
      watch.finish(state,missed,false);
      assert.equal(watch.begin(state,6,id,true).aid,null);
      assert.equal(state.roadWatch[key].vote,side);
      assert.equal(state.roadWatch[key].aid.day,4);
      assert.equal(state.roadWatch[key].last.day,5);
      assert.doesNotMatch(watch.recollect(state.roadWatch[key],id),/you left|your fault/i);
      stats.houseWord={[id]:{took:4}};
      assert.equal(storeBonus(stats,watch.post(id),5),0);
      assert.equal(terms(stats,id,5,0),-1);
    }
  }
}
console.log('Road watch · six posts, missed alarms, aid, court decisions, shop terms and family and term memories passed');
