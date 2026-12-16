// Compare each painted strip against a full scan, including inclusive borders.
import assert from 'node:assert/strict';
import {genWorld,FLOORS,N,T} from '../js/world.js';
import {mapObjects} from '../js/map.js';

for (const [floor,info] of Object.entries(FLOORS)) {
  const world=genWorld(info.seed,+floor);
  const index=mapObjects(world);
  const candidates=index.landmarks.length+index.cars.length+index.stalls.length;
  console.log({floor,objects:world.objects.length,candidates,largestStrip:Math.max(...index.rows.map(r=>r.length))});
  assert.ok(candidates<world.objects.length/10);
  const car=world.add({type:'car',x:16,y:16,mine:true});
  world.add({type:'tree',x:16,y:35*T});
  world.add({type:'rock',x:16,y:29*T});
  world.add({type:'bldg',x:16,y:16,rect:[1,1,6,97]});
  assert.equal(mapObjects(world),index);
  assert.deepEqual(index.cars,world.objects.filter(o=>o.type==='car'));
  assert.deepEqual(index.stalls,world.objects.filter(o=>o.type==='stall'));
  assert.deepEqual(index.landmarks,world.objects.filter(o=>['gate','qboard','bell','cache','house'].includes(o.type)));
  car.gone=true;
  assert.ok(index.cars.at(-1).gone);
  const height=32;
  for(let y=0;y<N;y+=height){
    const top=y-3,bottom=y+height+3;
    const expected=world.objects.filter(o=>{
      if(o.type==='tree'||o.type==='rock')return o.y/T>=top && o.y/T<=bottom;
      if(!o.rect || !['house','bldg','relay'].includes(o.type))return false;
      return o.rect[1]<=bottom && o.rect[1]+o.rect[3]>=top;
    });
    const row=index.rows[y/height];
    assert.equal(row.length,expected.length);
    assert.ok(row.every((o,i)=>o===expected[i]),'Changed painting order');
  }
}
