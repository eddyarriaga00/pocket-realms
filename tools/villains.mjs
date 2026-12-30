// Named forest villains: who can meet them, what each choice costs and leaves behind.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {genWorld,FLOORS,solidTile} from '../js/world.js';
import * as rogues from '../js/eclipse/villains.js';
import {initBrawl} from '../js/brawl.js';
import {forestHit} from '../js/eclipse/forest.js';
import {woodSites,woodActions} from '../js/eclipse/woodland.js';
import {hollow} from '../js/eclipse/hollow.js';
import {woodSolid} from '../js/eclipse/woodland-layout.js';
import {meadowSolid} from '../js/eclipse/meadow-layout.js';
import {familiarGreeting} from '../js/eclipse/trail-life.js';
import {familiarity} from '../js/eclipse/demeanor.js';

const reload=v=>JSON.parse(JSON.stringify(v));
const child={campaign:true,away:true,step:5,age:12,dawn:{}},grown={campaign:true,done:true,step:20,age:18};
assert.deepEqual(rogues.villains.map(v=>v.id),['snare','lantern','quack']);

// Every approach keeps both post and lamp off the speaker's centre line.
for(let degree=0;degree<360;degree++){
  const a=degree*Math.PI/180,yaw=rogues.encounterYaw(Math.sin(a),Math.cos(a));
  assert.ok(Math.abs(Math.cos(yaw-a)-Math.SQRT1_2)<1e-9);
  for(const x of [rogues.propX,rogues.propX-.31])
    assert.ok(Math.abs(x*Math.cos(yaw)-rogues.propZ*Math.sin(yaw))>.32);
}
for(const v of rogues.villains){
  const x=v.x+rogues.propX,z=v.z+rogues.propZ;
  const withEnd=end=>({...grown,villains:{[v.id]:{end}}});
  assert.ok(rogues.solid(child,x,z,.25));
  assert.ok(!rogues.solid(child,v.x,v.z,.25));
  assert.ok(!rogues.solid(child,x,z+.6,.25));
  for(const f of [{...child,away:false},{...child,mode:'hardcore'},withEnd('reported'),withEnd('beaten')]){
    assert.ok(!rogues.solid(f,x,z,.25));
    assert.notEqual(rogues.propMask(f),rogues.propMask(grown));
  }
  assert.equal(rogues.solid(withEnd('mended'),x,z,.25),v.id!=='snare');
  assert.equal(rogues.propMask(withEnd('mended'))===rogues.propMask(grown),v.id!=='snare');
}

for(const patch of [{campaign:false},{mode:'hardcore'},{away:false},{step:2},{child:{beat:2}}]){
  const f={...child,...patch};
  assert.equal(rogues.eligible(f),false,JSON.stringify(patch));
  for(const v of rogues.villains){
    assert.equal(rogues.scene(f,v.id,1),null);
    assert.equal(rogues.win(f,v.id,1),null);
    assert.equal(rogues.nearby(f,v.x,v.z),null);
  }
  assert.equal(f.villains,undefined);
}
assert.equal(rogues.eligible(undefined),false);
assert.equal(rogues.eligible(grown),true);

const rich={coin:200,wood:9,tonic:3};
for(const v of rogues.villains){
  assert.equal(rogues.nearby(child,v.x+1,v.z),v);
  assert.equal(rogues.nearby(child,v.x+3,v.z),null);
  const young=rogues.scene(child,v.id,3).actions.map(a=>a.next);
  assert.deepEqual(young,['reason','report'],'no fight or bribe for a child');
  assert.equal(rogues.choose(reload(child),v.id,'fight',3,rich),null);
  assert.deepEqual(rogues.scene(grown,v.id,3).actions.map(a=>a.next),['fight','reason','report','cut']);

  const fighter=reload(grown);
  assert.equal(rogues.choose(fighter,v.id,'fight',3,rich).fight,true);
  assert.equal(fighter.villains,undefined,'an unfinished fight leaves no record');
  assert.ok(rogues.win(fighter,v.id,3).gift);
  assert.equal(rogues.win(fighter,v.id,3),null,'one reward');
  assert.equal(rogues.scene(reload(fighter),v.id,9),null);
  assert.equal(rogues.nearby(fighter,v.x,v.z),null);

  // A stale victory can't overwrite a peaceful ending or pay a child.
  for(const end of ['mended','reported'])
    assert.equal(rogues.win({...grown,villains:{[v.id]:{end,day:1}}},v.id,4),null);
  assert.equal(rogues.win(reload(child),v.id,4),null);
  assert.ok(rogues.win({...grown,villains:{[v.id]:{end:'bargain',day:1}}},v.id,4));

  const broke=reload(grown);
  assert.ok(rogues.choose(broke,v.id,'reason',3,{}).short);
  assert.equal(broke.villains,undefined);

  const kind=reload(grown);
  assert.deepEqual(rogues.choose(kind,v.id,'reason',3,rich).cost,v.reason.cost);
  assert.equal(rogues.choose(kind,v.id,'reason',3,rich),null);
  assert.equal(rogues.scene(kind,v.id,3).actions.length,0,'gift waits for another day');
  assert.deepEqual(rogues.choose(reload(kind),v.id,'thanks',4,rich).gift,v.thanks);
  rogues.choose(kind,v.id,'thanks',4,rich);
  assert.equal(rogues.choose(reload(kind),v.id,'thanks',5,rich),null);
  assert.equal(rogues.nearby(kind,v.x,v.z),v,'a reformed neighbor stays');

  const told=reload(child);
  assert.ok(rogues.choose(told,v.id,'report',3,{}));
  assert.equal(rogues.nearby(told,v.x,v.z),null);

  for(const standing of [0,3,8,23]){
    const tmp=reload(grown);
    const cut=rogues.choose(tmp,v.id,'cut',3,rich,standing);
    const repay=rogues.choose(reload(tmp),v.id,'repay',4,rich);
    assert.equal(standing+cut.rep,Math.max(0,standing-8));
    assert.equal(repay.rep,Math.floor(Math.min(8,standing)*.75));
  }
  const paid=reload(grown);
  assert.deepEqual(rogues.choose(paid,v.id,'cut',3,rich).gift,['coin',v.cut.coin]);
  assert.equal(rogues.complicit(paid),true);
  assert.equal(familiarity('Reed cutter',{lostForest:paid}),-1);
  assert.deepEqual(rogues.scene(paid,v.id,4).actions.map(a=>a.next),['fight','repay']);
  assert.ok(rogues.choose(reload(paid),v.id,'repay',4,{}).short);
  assert.doesNotMatch(rogues.choose(paid,v.id,'repay',4,rich).reply,/\b(he|she)\b/i);
  assert.equal(rogues.complicit(paid),false);
}

assert.equal(rogues.word(child,1),'');
assert.equal(rogues.word({...child,mode:'hardcore'},0),'');
assert.equal(rogues.word(child,3),'');
assert.equal(rogues.word(child,6),rogues.villains[1].rumor);
const past={...grown,villains:{snare:{end:'mended',day:1}}};
assert.equal(familiarGreeting('Reed cutter',{lostForest:past},0),rogues.villains[0].news.mended);
assert.equal(rogues.record({villains:{snare:{end:'nonsense'}}},'snare'),null);

// Each stands on open ground, away from the toll, stores and camp.
const world=genWorld(FLOORS[1].seed,1);
assert.equal(world.town.city,null);
for(const v of rogues.villains){
  assert.ok(!solidTile(world.tileAt(v.x*16,v.z*16)),v.name+' on water or rock');
  assert.ok(!world.wards.at(v.x,v.z),v.name+' inside a ward');
  assert.ok(!forestHit(v.x,v.z,.4,false),v.name+' inside scenery');
  assert.ok(!woodSolid(v.x,v.z,.4)&&!meadowSolid(v.x,v.z,.4),v.name+' inside a fixture');
  for(const s of Object.values(woodSites))assert.ok(Math.hypot(s.x-v.x,s.z-v.z)>4);
}

// The fight itself: blows land, a win reports once, death or leaving calls it off.
const noop=()=>{};
for(const v of rogues.villains){
  const list=[],won=[];let live=true,scene=false;
  const P={x:v.x*16+14,y:v.z*16,stats:{},dead:false};
  const B=initBrawl({P,T:16,enemies:()=>list,floor:()=>1,city:()=>world.town.city,lvl:()=>3,busy:()=>false,sfx:noop,toast:noop,float:noop,burst:noop,shake:noop,save:noop,banner:noop,gainXP:noop,give:noop,
    dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),move:noop,hurt:()=>P.hits=(P.hits||0)+1,onVillain:id=>won.push(id),villainLive:()=>live,villainHold:()=>scene,fx:{}});
  assert.ok(B.villain(v.x*16,v.z*16,v));
  const e=list[0];assert.equal(e.gname,v.name);assert.equal(B.view()[0].garb,v.garb);assert.ok(B.active);
  for(let i=0;i<600;i++){e.t=i/60;B.tick(1/60);B.ai(e,1/60)}
  assert.ok(B.gang,'the story world has no city and the fight must survive it');
  assert.ok(P.hits>0,'villain lands blows');
  const run=seconds=>{for(let i=0;i<seconds*60;i++){e.t+=1/60;B.tick(1/60);if(!e.dead)B.ai(e,1/60)}};
  scene=true;const hits=P.hits;run(10);assert.equal(P.hits,hits,'no blows during a scene');assert.ok(B.gang);
  scene=false;run(5);assert.ok(P.hits>hits,'the fight picks up afterwards');
  e.dead=true;assert.equal(B.onDown(e),true);assert.deepEqual(won,[v.id]);assert.equal(B.gang,null);
  // Real retreat distance, with the villain still live.
  const start=()=>{list.length=0;P.x=v.x*16+14;assert.ok(B.villain(v.x*16,v.z*16,v));return list[0]};
  const step=(a,seconds)=>{for(let i=0;i<seconds*60;i++){B.tick(1/60);if(!a.dead)B.ai(a,1/60)}};
  let a=start();P.x=v.x*16+10*16;step(a,2);assert.ok(B.gang,'still near the encounter');
  P.x=v.x*16+13*16;a.x=P.x-18;step(a,.1);assert.ok(B.gang,'contact is not retreat');
  P.x+=6*16;step(a,.1);assert.equal(B.gang,null);assert.ok(a.dead);assert.equal(won.length,1);
  start();list.length=0;B.tick(1/60);assert.equal(B.gang,null,'a swept actor closes the fight');
  P.x=v.x*16+14;
  list.length=0;assert.ok(B.villain(v.x*16,v.z*16,v));P.dead=true;B.ai(list[0],.016);assert.equal(B.gang,null);assert.ok(list[0].dead);assert.equal(won.length,1);P.dead=false;
  list.length=0;B.villain(v.x*16,v.z*16,v);live=false;B.ai(list[0],.016);assert.equal(B.gang,null);
  // Returning to the story calls the fight off on the next tick, even mid-scene.
  live=true;a=start();live=false;scene=true;B.tick(1/60);
  assert.equal(B.gang,null);assert.ok(a.dead);assert.equal(won.length,1);scene=false;
}

// An interrupted fight saves nothing; after a reload it can be taken up and paid once.
for(const v of rogues.villains){
  const f=reload(grown);
  assert.equal(rogues.choose(f,v.id,'fight',3,rich).fight,true);
  const back=reload(f);
  assert.deepEqual(back,grown);
  assert.equal(rogues.choose(back,v.id,'fight',3,rich).fight,true);
  assert.ok(rogues.win(back,v.id,3));
  assert.equal(rogues.win(reload(back),v.id,4),null);
  for(const key of ['reason','report']){
    const done=reload(grown);rogues.choose(done,v.id,key,3,rich);
    assert.equal(rogues.choose(reload(done),v.id,key,3,rich),null);
    assert.equal(rogues.choose(reload(done),v.id,'thanks',3,rich),null,'no thanks the same day');
  }
  // Damaged records read as unmet or finish safely.
  for(const villains of [null,'x',[],{[v.id]:null},{[v.id]:'beaten'},{[v.id]:{end:'gone'}}]){
    const bad={...grown,villains:reload(villains)};
    assert.equal(rogues.record(bad,v.id),null);
    assert.ok(rogues.choose(bad,v.id,'report',3,{}));
    assert.equal(rogues.record(reload(bad),v.id).end,'reported');
  }
  const owed={...grown,villains:{[v.id]:{end:'bargain',lost:'x'}}};
  assert.equal(rogues.choose(owed,v.id,'repay',3,rich).rep,0);
  const undated={...grown,villains:{[v.id]:{end:'mended'}}};
  assert.ok(rogues.choose(undated,v.id,'thanks',3,rich).gift);
  assert.equal(rogues.choose(reload(undated),v.id,'thanks',4,rich),null);
  // No earlier roadside prompt reaches into a villain's talking distance.
  const walking={campaign:true,away:true,step:20,age:18};
  for(let dx=-rogues.reach;dx<=rogues.reach;dx+=.1)for(let dz=-rogues.reach;dz<=rogues.reach;dz+=.1){
    if(dx*dx+dz*dz>rogues.reach**2)continue;
    assert.equal(woodActions(walking,v.x+dx,v.z+dz,3,9).length,0,v.name+' beside a woodland stop');
    assert.ok(Math.abs(v.x+dx-hollow.x)>1.5||Math.abs(v.z+dz-hollow.z)>1.5);
  }
}

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
assert.match(read('js/brawl.js'),/if \(gang\.villain && \(P\.dead \|\| !api\.villainLive\?\.\(\)\)\)/);
assert.match(read('js/game.js'),/if\(a\.villain\)\{confront\(a\.villain\);return\}/);
console.log('Villain choices, ages, saves and placement passed.');
