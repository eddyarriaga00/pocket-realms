// The foot-worn way is continuous, fixed, clear of solid things and cheap.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve:(spec,context,next)=>spec==='three'
  ?{url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true}
  :next(spec,context)});
const {troddenRuns,troddenEdge,troddenBed,troddenDetail}=await import('../js/r3d/trodden.js');
const {woodBounds}=await import('../js/eclipse/woodland-layout.js');
const {meadowFootprints,meadowClutter}=await import('../js/eclipse/meadow-layout.js');
const {woodClutter}=await import('../js/eclipse/woodland-layout.js');
const {clearingClutter}=await import('../js/eclipse/forest.js');
const {genWorld,FLOORS}=await import('../js/world.js');

// South of the ford to the meadow, and north of it to the cottage lane.
const [north,south]=troddenRuns;
for(const run of troddenRuns)for(let i=1;i<run.length;i++)
  assert.ok(Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1])<.4,'no gaps');
assert.ok(north[0][1]<219&&north.at(-1)[1]>=220.87,'lane to north bank');
assert.ok(south[0][1]<=227.13&&south.at(-1)[1]>258.5,'south bank to the Chapter One meadow');
for(const [x,z] of [...north,...south.slice(0,-11)])assert.ok(troddenEdge(x,z)<-.4,'bare underfoot');
assert.ok(south.at(-1)[4]<.1&&south.at(-1)[5]<.1,'the meadow end fades into grass');
assert.equal(troddenEdge(437.5,240),9);
assert.ok(troddenEdge(440.5,224)>1,'nothing laid over the water');

// It passes no fence, rail or rack, and no trunk or rock that stays solid.
for(const b of [...woodBounds,...meadowFootprints])
  for(const [x,z] of [...north,...south])assert.ok(Math.abs(x-b.x)>b.w+.2||Math.abs(z-b.z)>b.d+.2,'through a structure');
const world=genWorld(FLOORS[1].seed,1);
const blockers=world.objects.filter(o=>!o.gone&&(o.type==='tree'||o.type==='rock')&&
  !clearingClutter.call(null,o)&&!meadowClutter(o)&&!woodClutter(o)&&troddenEdge(o.x/16,o.y/16)<-.3);
assert.deepEqual(blockers.map(o=>[o.type,o.x/16,o.y/16]),[],'trunks on the bare path');

// Walk it end to end: meadow, south bank, deck, north bank and cottage lane.
// No story filter applies here, as after the campaign, when every pine is back.
const {trailX,forestHit}=await import('../js/eclipse/forest.js');
const {woodSolid}=await import('../js/eclipse/woodland-layout.js');
const {meadowSolid}=await import('../js/eclipse/meadow-layout.js');
const {inStream,deckLift,ford}=await import('../js/eclipse/ford.js');
const {rockHit}=await import('../js/eclipse/ridge.js');
const span=(from,to)=>{const n=Math.ceil((from-to)/.2);return Array.from({length:n+1},(_,i)=>from-(from-to)*i/n)};
const walk=[
  ...[...south].reverse(),
  ...span(south[0][1],north.at(-1)[1]).map(z=>[440.5,z]),
  ...[...north].reverse(),
  ...span(north[0][1],203).map(z=>[trailX(z),z])
];
const solids=world.objects.filter(o=>!o.gone&&o.solid&&(o.type==='tree'||o.type==='rock'));
for(const [i,[x,z]] of walk.entries()){
  const at=`at ${x.toFixed(2)}, ${z.toFixed(2)}`;
  if(i)assert.ok(Math.hypot(x-walk[i-1][0],z-walk[i-1][1])<.4,'gap '+at);
  assert.ok(!inStream(x,z,false),'water '+at);
  assert.ok(!forestHit(x,z,.25)&&!woodSolid(x,z,.25)&&!meadowSolid(x,z,.25)&&!rockHit(x,z,.25),'structure '+at);
  assert.ok(!solids.some(o=>Math.hypot(o.x/16-x,o.y/16-z)<o.r/16+.25),'trunk or rock '+at);
}
// The ground sampler includes the walking ramp up the steps. Require both
// ends to meet the outside riser while staying below the first tread.
for(const z of [north.at(-1)[1],south[0][1]]){
  const d=Math.abs(z-ford.z);
  assert.ok(d<=2.93+.397/2 && d>3.06,'join inside first riser');
  assert.ok(deckLift(0,d,false)<.02,'soil does not climb the steps');
}

const build=()=>{
  const out=[[],[],[],[],[]];
  troddenBed(()=>0,...out);
  return {out,detail:troddenDetail(()=>0).geometry};
};
const a=build(),b=build(),[positions,,,lane,indices]=a.out;
assert.deepEqual(a.out,b.out,'same ground on every rebuild');
assert.deepEqual(a.detail.attributes.position.array,b.detail.attributes.position.array);
assert.equal(lane.length,positions.length/3);
assert.ok(positions.every(Number.isFinite)&&Math.max(...indices)<lane.length);
assert.ok(indices.length/3<2800,'soil triangles '+indices.length/3);
const scatter=(a.detail.index?.count??a.detail.attributes.position.count)/3;
assert.ok(scatter<30000,'scatter triangles '+scatter);
console.log('trodden way ok',{soil:indices.length/3,scatter});
