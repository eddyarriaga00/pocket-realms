import {caveEntrances,surveyCaves} from '../js/eclipse/cave-map.js';
import assert from 'node:assert/strict';
import {genWorld,FLOORS,N} from '../js/world.js';
import {miniTerrain} from '../js/eclipse/mini-terrain.js';

const w=genWorld(FLOORS[1].seed,1);
// Record what each sheet paints, so states can be compared by their ink.
const sheets=[],draws=[];
globalThis.document={createElement:()=>{
  const fills=[],strokes=[];
  const brush=new Proxy({
    fill:()=>fills.push(brush.fillStyle),stroke:()=>strokes.push(brush.strokeStyle)
  },{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
  const canvas={fills,strokes,getContext:()=>brush};
  sheets.push(canvas);return canvas;
}};
const dial={drawImage:(...a)=>draws.push(a)};
const at=(x,z,f)=>({x:x*16,y:z*16,stats:{lostForest:f}});
const story={campaign:true,edition:1,mode:'standard',step:1,seen:{}};
function view(f,x=440.5,z=204){
  assert.equal(miniTerrain(dial,at(x,z,f),w),true);
  return draws.at(-1)[0];
}
const count=(sheet,color)=>sheet.fills.filter(v=>v===color).length;
const STONE='#c9cbb6',FALLEN='#b66b4c',ROOF='#c77b56',ROCK='#c0bda6',BUSH='#6f9468';

const whole=view(story);
assert.equal(view(story,441,225),whole,'walking reuses the sheet');
assert.equal(sheets.length,1);
assert(whole.strokes.includes('#effbe4')&&whole.strokes.includes('#a7e2cf'),'both glints');
assert.deepEqual([count(whole,STONE),count(whole,FALLEN),count(whole,ROOF)],[0,0,1]);

const broken=view({...story,rescue:'bridge'});
assert(count(broken,STONE)>0,'stones show in the gap');
assert.deepEqual([count(broken,FALLEN),count(broken,ROOF)],[0,1],'the home still stands');

const fallen=view({...story,step:3});
assert.deepEqual([count(fallen,STONE),count(fallen,FALLEN),count(fallen,ROOF)],[0,1,0],
  'the bridge stays whole');

const both=view({...story,step:3,rescue:'bridge'});
assert(count(both,STONE)>0&&count(both,FALLEN)===1);

// Story scenery filters take rocks and bushes as well as trunks.
const wild=view(undefined);
const countObjects=type=>{
  let n=0;
  for(let z=183;z<299;z++)for(let x=418;x<490;x++)for(const o of w.grid[z*N+x])if(o.type===type)n++;
  return n;
};
assert.equal(count(wild,ROCK),countObjects('rock'));
assert.equal(count(wild,BUSH),countObjects('bush'));
assert(count(whole,ROCK)<count(wild,ROCK),'cleared boulders are gone');
assert(count(whole,BUSH)<count(wild,BUSH),'cleared bushes are gone');

view(story,440.25,204.75);
const [,sx,sy,sw,sh,...dest]=draws.at(-1);
assert.deepEqual([sx,sy,sw,sh],[(440.25-10-418)*8,(204.75-10-183)*8,160,160]);
assert.deepEqual(dest,[-10,-10,20,20]);

for(const [x,z] of [[428,193],[480,193],[428,289],[480,289]]){
  const sheet=view(undefined,x,z),[,u,v,w,h]=draws.at(-1);
  assert(u>=0&&v>=0&&u+w<=sheet.width&&v+h<=sheet.height,'the dial stays on the sheet');
}
const seen=draws.length;
for(const [x,z] of [[427.9,230],[480.1,230],[440,192.9],[440,289.1]])
  assert.equal(miniTerrain(dial,at(x,z,story),w),false,`outside at ${x},${z}`);
assert.equal(miniTerrain(dial,at(440.5,204,{...story,step:9})),false,'the ward keeps the old survey');
assert.equal(draws.length,seen,'fallback draws nothing');
console.log('mini terrain: ok');

// North is up. Only one needle, with an independent camera bearing.
import {compassNeedle,compassPins,compassTrail} from '../js/eclipse/compass.js';
const arcs=[],lines=[],rotations=[];
const c=new Proxy({
  arc:(...args)=>arcs.push(args),lineTo:(...args)=>lines.push(args),
  rotate:a=>rotations.push(a),createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]??(()=>{})});
compassNeedle(c,.5,0);
assert.deepEqual(rotations,[.5]);
assert.equal((arcs[0][3]+arcs[0][4])/2,-Math.PI/2);
arcs.length=lines.length=0;
compassPins(c,10,10,{x:160,y:-160},{x:15,y:10},{x:15,z:10});
assert.ok(arcs[0][2]>9,'distant objective has a rim mark');
assert.ok(arcs[1][1]<-6&&arcs[1][1]>-8,'space under N');
assert.equal(arcs.filter(a=>a[2]>1&&a[0]===5).length,2,'one pin at a shared destination');
arcs.length=lines.length=0;
compassPins(c,10,10,{x:160,y:160});
assert.equal(arcs.length,1);assert.equal(arcs[0][2],2.58,'arrival halo');
compassTrail(c,10,10,[[10,10],[11,11],[24,11],[90,11]],true);
assert.deepEqual(lines,[[1,1],[14,1]],'clip the planned route after its first offscreen segment');
console.log('Compass bearings, arrival, overlapping pins and trail bounds passed');

const originalSheet=view(story);
const opening={m:227*N+425,n:[0,1],main:true};
const testWorld={...w,grid:Array.from({length:N*N},()=>[]),tiles:new Uint8Array(N*N).fill(5)};
const chart=()=>surveyCaves(testWorld,[opening,{...opening,main:false}]);
assert.deepEqual(chart(),[[425.5,227.5]]);
assert.deepEqual(caveEntrances(w),[],'world instances keep their own survey');
assert.equal(view(story),originalSheet);
const drawCave=()=>{miniTerrain(dial,at(440,225,story),testWorld);return draws.at(-1)[0]};
const first=drawCave();
assert.equal(count(first,'#88e5dc'),1);
assert.equal(drawCave(),first,'walking past an entrance reuses the sheet');
testWorld.tiles[opening.m]=0;
assert.deepEqual(chart(),[],'never mark submerged passages');
assert.equal(count(drawCave(),'#88e5dc'),0,'a new survey invalidates stale pins');
