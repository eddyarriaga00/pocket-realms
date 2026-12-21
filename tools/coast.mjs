import assert from 'node:assert/strict';
import {genWorld,N,T,FLOORS} from '../js/world.js';
import {profileGrid,routeProfile,travelMode} from '../js/navigation.js';
import {buildingDoor} from '../js/footprints.js';
import {costGrid,createRoutePlanner,findRoute} from '../js/map.js';
// A failed reroute must leave no stale parents or closed nodes for the next trip.
{
  const cost=new Float32Array(N*N);
  cost.fill(1,0,8);
  const path=findRoute(cost,0,0,7,0);
  assert.equal(path.length,8);
  cost[3]=0;
  assert.equal(findRoute(cost,0,0,7,0),null);
  assert.deepEqual(findRoute(cost,7,0,7,0),[[7.5,.5]]);
  cost[3]=1;
  assert.deepEqual(findRoute(cost,0,0,7,0),path);
}
// Test snapping, edges and row reuse without paying for an entire floor.
{
  const base=new Float32Array(N*N).fill(1);
  const w={road:new Uint8Array(base.length),tiles:new Uint8Array(base.length).fill(3)};
  base[2*N+4]=0;
  for(const mode of ['Drive','Walk','Bike','Ride','Swim','Boat']){
    if(mode==='Boat')w.tiles.fill(0);
    const full=profileGrid(base,w,mode), partial=routeProfile(base,w,mode,N);
    for(const args of [[0,0,4,2],[1,1,10,3],[N-1,N-1,N-4,N-3],[-1,0,0,5]]){
      assert.deepEqual(findRoute(partial,...args),findRoute(full,...args));
    }
    assert.ok(partial.ready.reduce((a,b)=>a+b)<30);
  }
}
// Two disconnected banks with a single crossing. Replacing the bridge
// preserves the number of pieces but changes the only legal path.
{
  const tiles=new Uint8Array(N*N),road=new Uint8Array(N*N);
  for(let y=1;y<=7;y++)for(const x of [1,2,4,5])tiles[y*N+x]=3;
  const w={tiles,road,objects:[]}, planner=createRoutePlanner();
  const grid=(row,mode='Walk',floor=1)=>planner(w,floor,new Set(['3,'+row]),new Set(),mode);
  const first=grid(2), driving=grid(2,'Drive');
  const cross=p=>findRoute(p,1,4,5,4).find(([x])=>Math.floor(x)===3)[1];
  assert.ok(cross(first)<4);
  assert.equal(grid(2),first);
  assert.equal(grid(2,'Drive'),driving);
  assert.ok(cross(grid(6,'Drive'))>5);
  assert.ok(cross(grid(6))>5);
  assert.notEqual(grid(6,'Drive'),driving);
  assert.notEqual(grid(6),grid(6,'Walk',2));
}
const start=[[2984,2920],[3240,3016],[2648,3704],[2520,3304],[2360,3624]];
// Checking points alone misses lines that pass through the inside of a
// blocked corner. Every tile in an adjacent step's rectangle must be open.
function checkSteps(path,cost){
  assert.ok(path?.length && cost[Math.floor(path[0][1])*N+Math.floor(path[0][0])]>0);
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1], [x,y]=path[i];
    assert.ok(Math.abs(Math.floor(a)-Math.floor(x))<=1 && Math.abs(Math.floor(b)-Math.floor(y))<=1);
    assert.ok(cost[Math.floor(b)*N+Math.floor(x)]>0 && cost[Math.floor(y)*N+Math.floor(a)]>0,
      'Corner cut between '+path[i-1]+' and '+path[i]);
    assert.ok(cost[Math.floor(y)*N+Math.floor(x)]>0);
  }
}
let routes=0,slow=0,approaches=0;
for(const [k,f] of Object.entries(FLOORS)){
  const w=genWorld(f.seed,+k);
  assert.deepEqual([w.spawn.x,w.spawn.y],start[k-1]);
  assert.equal(w.tiles.length,498**2);
  assert.ok(w.tiles.filter(v=>v>=2).length>105000);
  for(const q of w.coast){
    const center=(q.ty|0)*N+(q.tx|0);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)assert.equal(w.road[center+i+j*N],0,q.name);
  }
  // Verify road connectivity independently of GPS's off-road fallback.
  const {si,sj,streets}=w.town.city || w.town.was;
  const reached=new Set([(sj+streets[1])*N+si+streets[1]]);
  for(const cell of reached)for(const d of [-1,1,-N,N]){
    const type=w.road[cell+d];
    if(type===1||type===3)reached.add(cell+d);
  }
  const towns=[...w.town.hamlets,...w.coast];
  for(const town of towns) {
    if (w.town.city) assert.ok(reached.has(town.j*N+town.i),town.name+' disconnected');
    else assert.ok(w.road[town.j*N+town.i], town.name+' missing road');
  }
  const targets=towns.map(q=>[q.i,q.j]);
  for(const o of w.buildings){
    const door=buildingDoor(o,T);
    targets.push([Math.floor(door.x/T),Math.floor(door.y/T)]);
  }
  const cost=costGrid(w);
  if(+k===1){
    assert.equal(w.sites.length, w.town.city ? 10 : 8);
    for(const mode of ['Walk','Drive']){
      const grid=profileGrid(cost,w,mode);
      for(const o of w.sites){
        const [x,y]=mode==='Drive'?[o.bay.x,o.bay.y]:[o.door.x/16,o.door.y/16];
        const path=findRoute(grid,w.spawn.x>>4,w.spawn.y>>4,x|0,y|0);
        assert.ok(path?.length>1 && Math.hypot(path.at(-1)[0]-x,path.at(-1)[1]-y)<1,mode+' '+o.name);
        routes++;
      }
    }
  }
  for(const mode of ['Walk','Drive','Bike','Ride','Skate']){
    const c=profileGrid(cost,w,mode), lazy=routeProfile(cost,w,mode,N);
    for(const q of w.coast){
      const t=performance.now(), path=findRoute(c,w.spawn.x>>4,w.spawn.y>>4,q.i,q.j);
      slow=Math.max(slow,performance.now()-t);
      assert.deepEqual(findRoute(lazy,w.spawn.x>>4,w.spawn.y>>4,q.i,q.j),path);
      assert.ok(path?.length>1,k+' '+q.name+' '+mode);
      checkSteps(path,c);
      routes++;
    }
    for(const [x,y] of targets){
      checkSteps(findRoute(lazy,si,sj,x,y),c);
      approaches++;
    }
  }
}
for(const [p,m] of [[{},'Walk'],[{swim:true},'Swim'],[{car:{v:0}},'Drive'],[{car:{bike:true}},'Bike'],[{car:{boat:true}},'Boat'],[{pk:{mode:'fly'}},'Fly'],[{pk:{mode:'glide'}},'Glide'],[{riding:true},'Ride']]) assert.equal(travelMode(p),m);
assert.equal(travelMode({},true),'Skate');assert.equal(travelMode({},false,true),'Transit');
console.log(approaches+' checked approaches, '+routes+' routes, 10 modes, 5 original spawns. Slowest route '+slow.toFixed(1)+' ms.');
