import assert from 'node:assert/strict';
import {genWorld, FLOORS, T, N} from '../js/world.js';
import {buildingDoor, objectHit} from '../js/footprints.js';

let doors=0;
const cases=[1,2,3,4,5].map(f=>[FLOORS[f].seed,f]);
for(let i=1;i<=20;i++)cases.push([i,1]);
for(const [seed,floor] of cases){
  const world=genWorld(seed,floor), occupied=new Set();
  for(const o of world.objects){
    if(o.type!=='furn' && o.type!=='lamppost')continue;
    const cell=world.grid[Math.floor(o.y/T)*N+Math.floor(o.x/T)];
    assert.ok(cell.includes(o),'Stale furniture grid entry');
  }
  function clear(x,y){
    const i=Math.floor(x/T), j=Math.floor(y/T);
    if(world.tileAt(x,y)<2)return false;
    for(let v=j-2;v<=j+2;v++)for(let u=i-2;u<=i+2;u++){
      for(const q of world.grid[v*N+u]){
        if(q.gone||q.down||(!q.solid && q.type!=='car' && q.kind!=='bus'))continue;
        if(objectHit(q,x,y,4,T))return false;
      }
    }
    return true;
  }
  for(const o of world.buildings){
    const [i,j,w,h]=o.rect;
    for(let v=j;v<j+h;v++)for(let u=i;u<i+w;u++){
      const k=v*N+u;
      assert.ok(!world.road[k]&&!occupied.has(k),'Overlapping lot at '+seed+' '+k);
      occupied.add(k);
    }
    const {x,y}=buildingDoor(o,T);
    const label=seed+' '+(o.kind||o.model)+' '+x+','+y;
    assert.ok(clear(x,y),'Blocked door '+label);
    // Allow leaving along the pavement if the immediate curb is occupied.
    assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>
      [4,8,12,16].every(step=>clear(x+dx*step,y+dy*step))),'Boxed in '+label);
    doors++;
  }
}
console.log({doors,seeds:cases.length});
