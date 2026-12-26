import assert from 'node:assert/strict';
import {genWorld,FLOORS,N,T} from '../js/world.js';
import {initWork} from '../js/work.js';
import {roadPath} from '../js/settlements.js';
import {objectHit,siteIndex} from '../js/footprints.js';
import {townWalk,townLoopLength} from '../js/town-walk.js';
let samples=0;
function sidewalks(w,ham){
  const walker={ham},step=.025;
  townWalk(walker,-step);
  for(let s=0;s<townLoopLength+step;s+=step){
    const {x,z}=walker;
    townWalk(walker,s);
    const {x:u,z:v}=walker;
    assert.ok(Math.hypot(u-x,v-z)<=step+1e-8,'jump at a town corner or wrap');
    const k=Math.floor(v)*N+Math.floor(u);
    assert.ok(w.road[k]===4 || (w.road[k]===3 && Math.abs(u-ham.i-.5)>8),
      'off sidewalk '+[ham.name,u,v,w.road[k]]);
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)for(const o of w.grid[k+j*N+i]){
      if(o.gone || (!o.solid && o.type!=='car'))continue;
      if(objectHit(o,u*T,v*T,.28*T,T))throw Error('Blocked walk '+[ham.name,u,v,o.type,o.x,o.y]);
    }
    samples++;
  }
}
let count=0,paths=0,checks=0;
// Both moving traffic and the player's car should clear the two lanes.
// Match the half-tile offset and nine-pixel driving collision radius.
function lanes(w,pts,stationHit){
  for(let n=1;n<pts.length-2;n++){
    const [x,y]=pts[n], [a,b]=pts[n+1];
    const dx=a-x,dy=b-y,len=Math.hypot(dx,dy)||1;
    for(let step=0;step<8;step++)for(const side of [-.5,0,.5]){
      const u=x+dx*step/8-dy*side/len, v=y+dy*step/8+dx*side/len;
      const k=Math.floor(v)*N+Math.floor(u);
      assert.ok(w.tiles[k]>=2);
      if(stationHit?.(u,v,9/T))throw Error('Fuel station in driving lane '+[u,v]);
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)for(const o of w.grid[k+j*N+i]){
        if(o.gone || (!o.solid && o.type!=='car' && o.kind!=='bus'))continue;
        if(objectHit(o,u*T,v*T,9,T))throw Error('Blocked lane '+[w.floor,u,v,o.type,o.x,o.y]);
      }
      checks++;
    }
  }
}
for(const [floor,f] of Object.entries(FLOORS)){
  const w=genWorld(f.seed,+floor);
  if(+floor===1){
    const {x,y}=w.spawn;
    assert.equal(w.wards.at(x/T,y/T)?.name,'The Vigil');
    assert.ok(!w.wards.at(x/T,(y+222)/T,5),'The south exit must clear the summoning radius');
    for(const type of ['shrine','bell','gate','qboard']){
      const props=w.objects.filter(o=>o.type===type&&!o.gone);
      assert.equal(props.length,1,type);
      const [o]=props;
      assert.ok(w.grid[Math.floor(o.y/T)*N+Math.floor(o.x/T)].includes(o),type+' missing from Use grid');
      assert.ok(w.wards.at(o.x/T,o.y/T));
      assert.ok(!objectHit(o,x,y,6,T),'blocked arrival');
    }
  }
  for(const h of w.town.hamlets)sidewalks(w,h);
  const stations=w.town.hamlets.filter(h=>h.fuel).map(h=>({kind:'gas',...h.fuel}));
  assert.equal(stations.length, +floor === 1 && w.town.city ? 2 : 0);
  const stationHit=stations.length?siteIndex([],[],stations):null;
  if (+floor === 1 && w.town.city) {
    const old=[[129,220.4],[244,164.6]];
    for(const [i,[x,y]] of old.entries())for(const custom of [true,false]){
      const pin={x,y,label:custom?'My stop':'Kaze Fuel (fill up and fix your car)'};
      const work=initWork({N,P:{stats:{marks:{1:pin}}},city:()=>w.town.city,towns:()=>w.town.hamlets});
      const site=work.roadside().find(q=>q.id==='gas'+i);
      assert.deepEqual([site.px,site.py],[stations[i].px,stations[i].py]);
      assert.deepEqual([pin.x,pin.y],custom?[x,y]:[site.px,site.py]);
    }
  }
  if (+floor === 1) {
    assert.equal(w.town.city, null);
    assert.deepEqual(w.objects.filter(o => o.type === 'relay'), w.sites);
    assert.deepEqual(w.buildings.filter(o => o.type === 'relay'), w.sites);
    for (const cell of w.grid) {
      for (const o of cell) if (o.type === 'relay') assert.ok(w.sites.includes(o));
    }
  }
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
    lanes(w,pts,stationHit);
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
console.log(count+' protected buildings and '+paths+' road paths clear at '+checks+' samples.');
console.log(samples+' pedestrian samples clear.');
