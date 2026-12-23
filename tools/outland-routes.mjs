import assert from 'node:assert/strict';
import {genWorld,FLOORS,N} from '../js/world.js';
import {districts,frontier,outlandHit,outposts,outlandClutter} from '../js/eclipse/outlands.js';
import {clearingClutter,forestHit} from '../js/eclipse/forest.js';

const w=genWorld(FLOORS[1].seed,1);
const [left,top,right,bottom]=frontier;
const solid=new Set();
for(const o of w.objects){
  if(o.solid&&!o.gone&&!clearingClutter(o)&&!outlandClutter(o))
    solid.add(Math.floor(o.x/16)+N*Math.floor(o.y/16));
}
const queue=[[440,203]],seen=new Set();
for(let n=0;n<queue.length;n++){
  const [x,z]=queue[n];
  for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
    const key=a+N*b;
    if(a<left||a>=right||b<top||b>=bottom||seen.has(key)||solid.has(key))continue;
    if(w.tiles[key]<2||w.tiles[key]>5||outlandHit(a+.5,b+.5,.3)||forestHit(a+.5,b+.5,.3))continue;
    seen.add(key);queue.push([a,b]);
  }
}
for(const s of outposts){
  console.log(s.name,seen.has(s.x+s.z*N));
  assert.ok(seen.has(s.x+s.z*N),s.name);
  if(s.ruin){
    for(let d=0;d<4;d+=.1)assert.ok(!outlandHit(s.x,s.z+d,.35));
    assert.ok(outlandHit(s.x-2.1,s.z,.3));
  }
}
for(const cell of districts)for(const p of cell.plots){
  assert.equal(outlandHit(p.x,p.z,.3),!p.site.ruin);
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
    const k=p.x+i+(p.z+j)*N;
    assert.ok(w.tiles[k]>=3&&w.tiles[k]<=5&&!w.lot[k]&&!w.road[k]);
  }
}
console.log('Dry tile routes, foundations, village collisions and open ruins passed');
