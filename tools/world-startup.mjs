// Terrain, placement order and grid membership are part of the save contract.
// Fixtures captured on fed2cbd before splitting initial world generation.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {FLOORS,genWorld,openingWorld} from '../js/world.js';

const expected={
  1:'d9d621b53ab4cd230e43f6d8791b482e80b0b7493d462aa32f7382c2ca033946',
  2:'b4799ca1ec5bf6f1edaac215be0e663ea8983d5616a65f340060eab45877f997',
  3:'217b1bb47c29ced88d061f1b7550f004d5b7d7f2c6359a69d24859ced19f11fc',
  4:'e988c1b93c2cac91dc9df1465ee3c097aa5a20bb72eda3b339626ffe48596590',
  5:'d94cf2d91f6e1a9e9a5638754ce6255d1330321b6a8549d2e3accc2f3ca86aa5',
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
  assert.equal(signature(genWorld(seed,floor)),digest);
  const stages=[];
  const w=await openingWorld(seed,floor,async stage=>{
    stages.push(stage);
    await new Promise(resolve=>setImmediate(resolve));
  });
  assert.deepEqual(stages,[...stages].sort((a,b)=>a-b));
  assert.ok(stages.every(x=>x>0&&x<20));
  assert.equal(signature(w),digest);
  console.log('Floor',id,'matched across both builders,',stages.length,'startup yields');
}
