import assert from 'node:assert/strict';
import {createRoutePlanner,findRoute,routeLen} from '../js/map.js';
import {N,T,GRASS,FOREST,WATER} from '../js/world.js';
import {forestTrails,trails,trailPoint} from '../js/eclipse/trails.js';
import {forestHit} from '../js/eclipse/forest.js';
import {deerPath,rockHit} from '../js/eclipse/ridge.js';

// Woods everywhere: only the painted trails distinguish one tile from another.
const world={tiles:new Uint8Array(N*N).fill(FOREST),road:new Uint8Array(N*N),objects:[]};
const spans=new Set(),walls=new Set(),planner=createRoutePlanner();
const story={campaign:true};
const plan=(mode,f=story,w=world,built=walls)=>planner(w,1,spans,built,mode,forestTrails(mode,f));
const go=(a,b,grid=plan('Walk'))=>{
  const r=findRoute(grid,a[0]|0,a[1]|0,b[0]|0,b[1]|0);
  assert(r,'no route '+a+' to '+b);
  r[0]=[...a];r[r.length-1]=[...b];
  return r;
};
const segments=trails.flatMap(line=>line.slice(1).map((b,i)=>[line[i],b]));
const off=([x,y])=>Math.min(...segments.map(([[ax,ay],[bx,by]])=>{
  const dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-ax-u*dx,y-ay-u*dy);
}));
// Walk the drawn segments, not just their vertices.
const walked=r=>r.slice(1).flatMap((b,i)=>{
  const a=r[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*8)||1;
  return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);
});
const onTrail=r=>{const p=walked(r);return p.filter(q=>off(q)<.3).length/p.length};
const direct=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function clean(r){
  for(const [x,y] of walked(r)){
    assert(!forestHit(x,y,.05)&&!rockHit(x,y,.05),'clips scenery at '+[x,y]);
    assert(world.tiles[(y|0)*N+(x|0)]>WATER,'void');
  }
}
const SHORE=[470.5,209.5],DOOR=[440.5,203.3];
for(const [name,a,b,least] of [
  ['lead Elias home',SHORE,DOOR,.6],
  ['off the trail at both ends',[466,203],[434.5,207],.45],
  ['eastern deer path',[470,215.5],[446,205.9],.95],
  ['south road',[444.6,284.4],[440.3,210.2],.9],
  ['across the bridge',[437,232],[440.5,210],.6]
]){
  const r=go(a,b),share=onTrail(r);
  clean(r);
  assert(share>=least,name+' on trail '+share.toFixed(2));
  assert(routeLen(r)<direct(a,b)*1.4+4,name+' loops '+routeLen(r));
  for(const p of r.slice(1,-1)){
    const line=trailPoint(p[0]|0,p[1]|0);
    if(line)assert.deepEqual(p,[line[0],line[1]],name+' smoothing left the trail');
  }
  console.log(name+': '+Math.round(share*100)+'% on trail, '+routeLen(r).toFixed(1)+' tiles for '+direct(a,b).toFixed(1)+' direct');
}
// The reported case no longer rides the straight line through the trees.
const home=go(SHORE,DOOR),mid=walked(home).filter(([x])=>x>448&&x<462);
assert(mid.every(([x,y])=>Math.abs(y-deerPath(x))<.6),'home route leaves the deer path');
// A short hop between off-trail spots does not visit a trail first.
assert(routeLen(go([456,228],[462,228]))<6.5);
// The bridge deck is taken over the stream, and horses may not ford it.
for(const mode of ['Walk','Ride']){
  const wet=walked(go([446,219],[446,230],plan(mode))).filter(([x,y])=>y>223&&y<225);
  assert(wet.length&&wet.every(([x])=>Math.abs(x-440.5)<1.2),mode+' missed the bridge');
}
// Built walls and water still win over paint, with a way round.
const lake={...world,tiles:world.tiles.slice()},wall=new Set(['455,'+(deerPath(455.5)|0)]);
lake.tiles[(deerPath(460.5)|0)*N+460]=WATER;
for(const p of go(SHORE,DOOR,plan('Walk',story,lake,wall))){
  assert(lake.tiles[(p[1]|0)*N+(p[0]|0)]>WATER);
  assert(!wall.has((p[0]|0)+','+(p[1]|0)));
}
// The fallen cedar is solid after the chase, and open while it can be climbed.
const fallen={campaign:true,dawn:{road:1}},trunk=r=>walked(r).filter(([,y])=>Math.abs(y-244.75)<.4).map(p=>p[0]);
const road=[[441.6,252],[441,238]];
assert(trunk(go(...road,plan('Walk',fallen))).every(x=>Math.abs(x-442)>4.3));
const chased=planner(world,1,spans,walls,'Walk',forestTrails('Walk',fallen,{chased:true}));
assert(trunk(go(...road,chased)).every(x=>Math.abs(x-441.6)<1));
// Classic and vehicles keep the old grid. The GPS reuses one story overlay.
assert.equal(forestTrails('Walk',undefined),null);
assert.equal(forestTrails('Walk',{campaign:false}),null);
for(const mode of ['Drive','Bike','Swim','Boat'])assert.equal(forestTrails(mode,story),null);
assert.equal(plan('Walk'),plan('Walk'));
const classic=planner(world,1,spans,walls,'Walk',null);
assert.equal(classic.trails,undefined);
classic.ensure(207);
assert.equal(classic.cost[207*N+455],1.25);
const before=JSON.stringify(story);plan('Ride');assert.equal(JSON.stringify(story),before);
// Trips leaving the district still plan across the floor.
assert(go([440.5,210],[380,210]));
// Phone budget: the local search stays small.
const grid=plan('Walk'),start=performance.now();
for(let i=0;i<100;i++)go([444.6,284.4],DOOR,grid);
const ms=(performance.now()-start)/100;
console.log('Longest story trip: '+ms.toFixed(2)+' ms per plan on this Mac.');
assert(ms<20);
console.log('Trail-first routing, rejoins, bridge, obstacles and Classic grid passed.');

import {makeTrailCompass} from '../js/navigation.js';
const compass=makeTrailCompass(),elbow=[[0,0],[1,0],[4,0],[4,5]];
assert.equal(compass(elbow,0,0).length,9);
assert.equal(compass(elbow,0,0).dy,0,'aim down the trail before the bend');
assert(compass(elbow,3.25,0).dy>1,'anticipate the turn');
elbow.splice(0,1);
assert.equal(compass(elbow,3.25,0).length,5.75);
assert.equal(compass(elbow,4,2).dx,0,'do not point back after the bend');
assert.equal(compass(elbow,4,2).length,3);
assert.equal(compass(elbow,9,3),null,'discard stale directions after a detour');
assert.equal(compass([[9,3],[9,5]],9,3).length,2,'new bearings after rerouting');
