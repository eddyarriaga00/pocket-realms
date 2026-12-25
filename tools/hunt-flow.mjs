// Walk all combinations of evidence, routes and frame rates using the real hunt.
import assert from 'node:assert/strict';
import {ROAD,createHunt,huntStop} from '../js/eclipse/hunt.js';
import {memories} from '../js/eclipse/passage.js';
globalThis.document={body:{classList:{add(){},remove(){},toggle(){}}}};
const stops=['waking','lantern','berries','tags','trunk','reach','banners'].map(id=>({id,quick:true}));
function run(hz,mask){
  const seen={waking:true},f={seen,step:0,dawn:{road:true}};
  const P={stats:{lostForest:f},x:444,y:284,food:0,hp:50,maxHp:100};
  const saved=[],silent=()=>{};
  const g={P,T:1,makeHunter:()=>({}),save:()=>saved.push({...seen,y:P.y}),
    removeEnemy:silent,release:silent,pick:silent,sfx:silent,shake:silent,
    refresh:silent,dread:silent,say:silent,farStep:silent,camera:silent};
  let h=createHunt(g);
  const tick=n=>{for(let i=0;i<n;i++)h.tick(1/hz)};
  tick(1);
  for(let i=1;i<=4;i++){
    const stop=stops[i];
    P.y=ROAD[stop.id][1]+.5;tick(1);
    assert.equal(huntStop(f,stops),stop);
    if(mask&(1<<(i-1))){
      assert.ok(h.use(stop));
      if(i===4){
        tick(Math.floor(hz/2));
        assert.ok(h.climbing());
        assert.ok(!seen.trunk&&!saved.some(s=>s.trunk),'cedar counted before landing');
        tick(hz);
        assert.ok(!h.climbing()&&saved.at(-1).y<244);
      }
    }
  }
  P.y=243;tick(6*hz);
  assert.equal(huntStop(f,stops).id,'reach');
  assert.equal(P.food,mask&2?34:0);
  assert.equal(h.state.ph,'');
  assert.ok(!h.state.glanceAt,'late berry scene after the cedar');
  // Recreate from a checkpoint taken by an older build just before the vault.
  seen.trunk=true;P.y=246.4;P.x=441.6;
  h=createHunt(g);tick(1);
  assert.equal(huntStop(f,stops).id,'trunk');
  h.use(stops[4]);tick(3);f.away=true;tick(1);
  assert.ok(!h.climbing());
}
for(const hz of [20,30,60,120])for(let mask=0;mask<16;mask++)run(hz,mask);
console.log('64 Hunter road combinations, interrupted climbs and legacy saves passed');

// A resolved bridge call must behave like the same chase's retry, even after
// the hunt object is rebuilt or discarded during a detour.
assert.doesNotMatch(memories({seen:{},dawn:{road:1}}),/on the bridge/);
for(const bridgeReply of [false,true]){
  const f={step:0,dawn:{road:1,bridgeReply},seen:{waking:true,lantern:true,berries:true,tags:true,trunk:true,reach:true}};
  const P={stats:{lostForest:f},x:0,y:0},noop=()=>{};
  const hunt=createHunt({P,T:1,makeHunter:()=>({}),removeEnemy:noop,place(x,y){Object.assign(P,{x,y})},
    save:noop,refresh:noop,camera:noop,tip:noop,say:noop,dread:noop,sfx:noop,buzz:noop,
    release(){assert.fail('Completed bridge stopped the player again')}});
  for(let attempt=0;attempt<2;attempt++){
    hunt.tick(.02);
    assert.equal(hunt.state.ph,'run');
    assert.equal(P.y,ROAD.again[1]);
    P.y=225.8;
    for(let i=0;i<80;i++)hunt.tick(.02);
    assert.equal(hunt.state.ph,'run');
    assert.ok(hunt.state.bridge);
    assert.equal(f.dawn.bridgeReply,bridgeReply);
    assert.match(memories(f),bridgeReply?/I knocked twice/:/before I could give him both/);
    f.away=true;hunt.tick(.02);f.away=false;
  }
}
