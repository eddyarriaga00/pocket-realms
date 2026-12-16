import assert from 'node:assert/strict';
import {genWorld,FLOORS,N,T} from '../js/world.js';
import {roadPath} from '../js/settlements.js';
let count=0,paths=0;
for(const [floor,f] of Object.entries(FLOORS)){
  const w=genWorld(f.seed,+floor);
  const buildings=w.objects.filter(o=>o.rect);
  const occupied=new Set();
  for(const o of buildings){
    const [x,y,a,b]=o.rect;
    for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++){
      assert.equal(w.road[j*N+i],0);
      assert.ok(!occupied.has(j*N+i),'overlapping buildings');
      occupied.add(j*N+i);
    }
    assert.ok(w.wards.at(o.x/T,o.y/T),o.type);
    count++;
  }
  for(const [index,h] of [...w.coastRoads,...w.town.hamlets].entries()){
    if(!h.road)continue;
    const pts=roadPath(h.road,N);paths++;
    for(const o of buildings){
      const [x,y,a,b]=o.rect;
      let min=Infinity;
      for(let n=1;n<pts.length;n++)for(let u=0;u<1;u+=.125){
        const i=pts[n-1][0]*(1-u)+pts[n][0]*u,j=pts[n-1][1]*(1-u)+pts[n][1]*u;
        min=Math.min(min,Math.hypot(Math.max(0,x-i,i-x-a),Math.max(0,y-j,j-y-b)));
      }
      if(min<1.32)throw Error(JSON.stringify([floor,index,o.rect,min]));
    }
  }
}
console.log(count+' protected buildings and '+paths+' road paths clear.');
