// A missed roll or cut: visible contact, a knee brace and a rise before the retry.
import assert from 'node:assert/strict';
import {ROAD,MISS,missPose,createHunt} from '../js/eclipse/hunt.js';
globalThis.document={body:{classList:{add(){},remove(){},toggle(){}},append(){}},
  createElement:()=>({dataset:{},style:{setProperty(){}},setAttribute(){},hasAttribute:()=>false,addEventListener(){},remove(){},classList:{add(){}}})};
for(const hz of [20,30,60,120])for(const beat of ['roll','cut'])for(const gentle of [false,true]){
  const f={step:0,dawn:{road:true,...beat==='cut'&&{huntBeat:'cut'}},seen:{waking:true,lantern:true,berries:true,tags:true,trunk:true}};
  const P={stats:{lostForest:f},x:ROAD.reach[0],y:ROAD.reach[1]-.2,hp:100,maxHp:100},noop=()=>{};
  let hits=0,hitAt=0;
  const hunt=createHunt({P,T:1,makeHunter:()=>({}),removeEnemy:noop,save:noop,refresh:noop,say:noop,sfx:noop,dread:noop,
    release:noop,shake:noop,buzz:noop,roll:noop,cut:noop,available:()=>true,gentle:()=>gentle,hit(){hits++;hitAt=hunt.state.t}});
  const S=hunt.state,tick=()=>hunt.tick(1/hz),until=ph=>{for(let i=0;S.ph!==ph;i++){assert.ok(i<hz*12,ph);tick()}};
  until(beat);until('down');
  // Damage and impact share one frame: at once for a held ankle, else on arrival.
  assert.equal(f.dawn.huntMiss,1);assert.equal(hits,beat==='cut'?1:0);assert.equal(P.hp,beat==='cut'?88:100);
  const at=[P.x,P.y];let far=0,last=S.arm.k;
  while(S.ph==='down'){
    P.x+=1;tick();
    assert.equal(P.hp,hits?88:100,'damage and impact parted');
    if(S.ph!=='down')break;
    const {miss}=hunt.view();if(gentle)assert.equal(miss.jolt,0);
    assert.deepEqual([P.x,P.y],at,'moved during recovery');
    assert.equal(hunt.press(beat),false);assert.ok(hunt.busy());
    if(S.arm){assert.ok(Math.abs(S.arm.k-last)<.4,'arm snapped');last=S.arm.k;far=Math.max(far,last)}
  }
  assert.equal(far,1);assert.equal(S.arm,null);assert.equal(hits,1);
  assert.ok(beat==='cut'?hitAt<=1/hz:hitAt>=MISS.strike&&hitAt<MISS.strike+1/hz+1e-9);
  assert.equal(S.ph,beat);assert.equal(P.hp,88);
}
assert.equal(missPose(0).kneel,0);assert.equal(missPose(1.3).kneel,1);assert.equal(missPose(MISS.end).kneel,0);
for(let t=0;t<MISS.end;t+=1/60)for(const k of ['kneel','jolt'])assert.ok(Math.abs(missPose(t+1/60)[k]-missPose(t)[k])<.1,k+' snaps');
console.log('16 missed roll and cut recoveries passed');

// Early presses, a second miss, a checkpoint reload and a successful retry.
for(const beat of ['roll','cut']){
  const f={step:0,dawn:{road:true,...beat==='cut'&&{huntBeat:'cut'}},seen:{waking:true,lantern:true,berries:true,tags:true,trunk:true}};
  const P={stats:{lostForest:f},x:ROAD.reach[0],y:ROAD.reach[1]-.2,hp:100,maxHp:100},noop=()=>{};
  const g={P,T:1,makeHunter:()=>({}),removeEnemy:noop,save:noop,refresh:noop,say:noop,sfx:noop,dread:noop,hit:noop,
    release:noop,shake:noop,buzz:noop,roll:noop,cut:noop,camera:noop,available:()=>true,gentle:()=>false};
  let hunt=createHunt(g);
  const tick=()=>hunt.tick(1/60),until=ph=>{for(let i=0;hunt.state.ph!==ph;i++){assert.ok(i<900,ph);tick()}};
  const wait=s=>{for(let i=0;i<s*60;i++)tick()};
  until(beat);
  wait(.1);hunt.press(beat);assert.equal(hunt.state.answered,'','a stray tap counted');
  wait(.4);hunt.press(beat);assert.equal(hunt.state.answered,'miss');
  until('down');until(beat);until('down');
  assert.equal(f.dawn.huntMiss,2);wait(.5);assert.equal(P.hp,76);
  hunt.reset();hunt=createHunt(g);
  until(beat);assert.equal(hunt.state.miss,2);assert.equal(P.hp,76);assert.equal(hunt.view().miss,null);
  wait(1.2);hunt.press(beat);assert.equal(hunt.state.answered,'good');
  assert.equal(f.dawn.huntBeat,beat==='roll'?'cut':'sever');
  until(beat==='roll'?'cut':'run');assert.equal(P.hp,76);
}
console.log('early presses, repeated misses, reloads and retries passed');
