// Terrain, placement order and grid membership are part of the save contract.
// v3.6.3 fixtures after the city removal, forest changes and boulder clearance pass.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {FLOORS,genWorld,openingWorld} from '../js/world.js';

const expected={
  1:'b33aca567eedb2efa377aaf962043b677617363dab4ec43c991a6edc3268c3ba',
  2:'8e85a78a161995b0dbbf68412f7e8232227f16bffb49c50079a4af2f223dd0e2',
  3:'94457c726f694b206afa11e762915fa3cb91bd21908c1fc25664e45a90f81772',
  4:'c8ef051e4c91030b42ba06788cfcce4f92bd4afc62b0c5c515be5a606f742638',
  5:'a846e1dd86395821044aa99bf65eb77be547e1343097a4612f1a81af185612df',
};
function signature(w){
  const hash=createHash('sha256');
  const ids=new Map(w.objects.map((o,i)=>[o,i]));
  for(const key of ['tiles','biome','lot','road'])hash.update(w[key]);
  for(const key of ['objects','town','spawn','trial','coast','coastRoads','sites','wards','buildings'])
    hash.update(JSON.stringify(w[key]));
  hash.update(JSON.stringify(w.grid.map(cell=>cell.map(o=>ids.get(o)))));
  return hash.digest('hex');
}
for(const [id,digest] of Object.entries(expected)){
  const floor=Number(id),seed=FLOORS[floor].seed;
  const built=genWorld(seed,floor);
  // Check the complete restored clearing, and independently compare every
  // original object index and grid bucket with the pre-Vigil save fixture.
  const full=floor===1?'2d895fee3270de31150a66818dab82891a0b6f828792006d49c848e3477c4317':digest;
  assert.equal(signature(built),full);
  if(floor===1){
    const tail=built.objects.slice(-4);
    assert.deepEqual(tail.map(o=>o.type),['shrine','bell','gate','qboard']);
    const {vigil,...town}=built.town;
    const wards={zones:built.wards.zones.filter(z=>z.kind!=='shrine')};
    const grid=built.grid.map(cell=>cell.length?cell.filter(o=>!tail.includes(o)):cell);
    assert.equal(signature({...built,town,wards,grid,objects:built.objects.slice(0,-4)}),digest);
  }
  const stages=[];
  const w=await openingWorld(seed,floor,async stage=>{
    stages.push(stage);
    await new Promise(resolve=>setImmediate(resolve));
  });
  assert.deepEqual(stages,[...stages].sort((a,b)=>a-b));
  assert.ok(stages.every(x=>x>0&&x<20));
  assert.equal(signature(w),full);
  console.log('Floor',id,'matched across both builders,',stages.length,'startup yields');
}
