import assert from 'node:assert/strict';
import {T,N,FLOORS,genWorld,openingWorld} from '../js/world.js';
import {settleOutpost} from '../js/eclipse/cinderfall.js';
import {objectHit,buildingDoor} from '../js/footprints.js';
import {arriveAtGate} from '../js/simulation.js';
for(const [floor,name] of [[2,'Cinderfall'],[3,'Tidewood landing'],[4,'Glassreach'],[5,'The Spire Garden']]){
  const seed=FLOORS[floor].seed;
  const old=genWorld(seed,floor);
  const live={campaign:true,mode:'standard',done:true,college:true};
  const ids=w=>w.objects.map(o=>o.lootId||o.type==='cache'&&[o.id,o.x,o.y]);
  const ledger=ids(old);
  const classic=old.town.city;
  for(const f of [undefined,{}]){
    assert.equal(settleOutpost(old,f),old);
    assert.equal(old.town.city,classic);
    assert.ok(old.objects.some(o=>o.type==='car'));
  }
  const stage=await openingWorld(seed,floor,()=>{});
  const hard=genWorld(seed,floor);
  for(const w of [old,stage,hard]){
    const zone=w.wards.at(w.spawn.x/T,w.spawn.y/T);
    const before=w.objects.slice();
    settleOutpost(w,w===hard?{...live,mode:'hardcore'}:live);
    assert.equal(w.town.city,null);
    assert.equal(w.wards.at(w.spawn.x/T,w.spawn.y/T),zone);
    assert.equal(zone.name,name);
    assert.equal(!!w.town.garden,floor===5);
    assert.equal(!!w.town.prism,floor===4);
    assert.equal(!!w.town.harbour,floor===3);
    assert.equal(!!w.town.kiln,floor===2);
    assert.equal(w.objects.length,before.length);
    assert.deepEqual(ids(w),ledger);
    for(const [k,o] of w.objects.entries()){
      assert.equal(before[k],o);
      if(o.type==='retired')assert.ok(o.gone&&!o.solid);
      if(o.gone)continue;
      assert.ok(!['car','tlight'].includes(o.type)&&!o.truck&&!o.car);
      if(o.type==='house'||o.type==='bldg')assert.ok(o.kiln&&!o.model&&!o.shop);
      if(o.kiln){
        const ix=Math.floor(o.x/T)+Math.floor(o.y/T)*N;
        assert.ok(w.grid[ix].includes(o),o.type);
      }
    }
    const clear=({x,y})=>{
      const hit=w.objects.find(o=>o.solid&&!o.gone&&objectHit(o,x,y,5,T));
      assert.equal(hit,undefined,JSON.stringify({x,y,hit}));
    };
    const player={};
    arriveAtGate(player,w);
    clear(player);
    for(const h of w.town.houses)clear(buildingDoor(h,T));
    for(const type of ['gate','bell','shrine','qboard']){
      const o=w.objects.find(o=>o.type===type);
      clear({x:o.x,y:o.y+16});
    }
    const snapshot=w.objects.map(o=>[o.type,o.x,o.y]);
    settleOutpost(w,w===hard?{...live,mode:'hardcore'}:live);
    assert.deepEqual(w.objects.map(o=>[o.type,o.x,o.y]),snapshot);
  }
  assert.deepEqual(old.road,stage.road);
  console.log(name,'streamed and instant builds, doors, ward, save IDs, classic and Hardcore passed');
}

for(const f of ['standard','hardcore']){
  const w=await openingWorld(FLOORS[1].seed,1,()=>{});
  const ids=w.objects.slice();
  settleOutpost(w,{campaign:true,mode:f,age:7});
  assert.ok(w.town.trails&&!w.town.city);
  assert.ok(!w.road.includes(3)&&!w.road.includes(4));
  assert.ok(w.objects.every((o,i)=>ids[i]===o&&!o.truck&&(o.type!=='furn'||o.kind==='bench')));
}
