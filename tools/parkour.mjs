import assert from 'node:assert/strict';
import {initParkour} from '../js/parkour.js';
const T=16;
const b={rect:[6,1,5,4],height:5};
const wall={rect:[3,1,1,4],height:22};
const list=[wall,b];
const P={x:16,y:48,angle:0,jT:.2,jz:.7};
const noop=()=>{};
const surface=(o,x)=>o===b ? (x<103 || x>170 ? null : 3+(x-103)/100) : o.height;
const pk=initParkour({P,T,buildings:()=>list,heightOf:o=>o.height,surface,sfx:noop,burst:noop,toast:noop,unstick:noop,onLand:noop});
assert.equal(pk.grappleTarget(0),null);
list.shift(); P.x++;
const g=pk.grappleTarget(0);
assert.ok(g.ax>=103 && g.tx>g.ax);
assert.ok(pk.grapple(g));
assert.equal(P.jz+P.jT,0);
for(let i=0;i<120 && P.pk.mode==='zip';i++)pk.walk(0,0,1/60,64);
assert.equal(P.pk.mode,'roof');
assert.equal(P.pk.alt,surface(b,P.x));
for(let i=0;i<20;i++){
 pk.walk(1,0,1/60,64);
 assert.equal(P.pk.alt,surface(b,P.x));
}
for(let i=0;i<60 && P.pk.mode==='roof';i++)pk.walk(1,0,1/60,64);
assert.equal(P.pk.mode,'glide');
assert.equal(P.pk.gx,1);
P.pk=null;P.x=92;
assert.ok(pk.start(b));
for(let i=0;i<120 && P.pk.mode==='climb';i++)pk.walk(0,0,1/60,64);
assert.equal(P.pk.mode,'roof');
assert.equal(P.pk.alt,surface(b,P.x));
console.log('Occlusion, jump handoff, sloped landing, edge glide and climbing passed');

// The lot extends over a sidewalk. Flight clearance uses the entire lot,
// but touchdown must use the topmost real surface at the contact point.
let scans=0, samples=0;
const craft={x:100,y:48,angle:0};
const lots=[b];
for(let i=0;i<800;i++)lots.push({get rect(){scans++;return [100+i,100,2,2];},height:9});
const flight=initParkour({P:craft,T,size:50000,buildings:()=>lots,heightOf:o=>o.height,
  surface:(o,x)=>{samples++;return surface(o,x);},sfx:noop,toast:noop,burst:noop,unstick:noop,onLand:noop});
function descend(plane){
  flight.fly(true,true,plane);
  flight.fly(false);
  let steps=0;
  while(craft.pk?.mode==='fly' && steps++<100)flight.walk(0,0,1/60,64);
  return steps;
}
assert.equal(flight.roofUnder(100,48),5);
descend(true);
assert.equal(craft.pk,null,'empty sidewalk cannot support a roof landing');
craft.x=120;
const steps=descend(false);
assert.equal(craft.pk.mode,'roof');
assert.equal(craft.pk.alt,surface(b,120));
assert(steps>20,'descend to the slope without snapping from the bounding box');
assert(samples<=6,'avoid raycasting every frame');
scans=0;
for(let i=0;i<120;i++)flight.roofUnder(120+i%5,48);
assert.equal(scans,0,'nearby flight should not revisit distant buildings');
assert.equal(flight.roofUnder(1600,1600),9);
assert.equal(flight.roofUnder(120,48),5);
console.log('Aircraft clearance, sidewalk, slope, streaming neighborhood and return passed');
// A model can stream in during descent. A missing initial mesh uses the
// conservative lot height, but a confirmed gap at touchdown wins.
let ready=false;
const pilot={x:110,y:48};
const streamed=initParkour({P:pilot,T,size:50000,buildings:()=>list,heightOf:o=>o.height,
  surface:()=>ready?null:undefined,sfx:noop,toast:noop,burst:noop,unstick:noop,onLand:noop});
streamed.fly(true,true);
streamed.fly(false);
streamed.walk(0,0,1/60,64);
ready=true;
for(let i=0;i<90 && pilot.pk;i++)streamed.walk(0,0,1/60,64);
assert.equal(pilot.pk,null);
