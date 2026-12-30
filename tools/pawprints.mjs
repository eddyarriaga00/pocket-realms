// Paw trails follow real steps, fade with the weather and survive no jumps.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true};
  return next(id,ctx);
}});
const T=await import('three');
const {genWorld,WATER,SHORE,GRASS,FOREST,SNOW,STONE,N}=await import('../js/world.js');
const {pawprints,pawSurface}=await import('../js/r3d/pawprints.js');
const ctx=new Proxy({},{get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
let surface=1,samples=0;
const slope=(x,z)=>.31*x-.21*z;
const paws=pawprints((x,z)=>{samples++;return slope(x,z)},()=>surface);
const {tick,step,clear}=paws.userData,owner={},marks=paws.geometry.attributes.mark;
let frame=0,x=10;
const dog={},m=new T.Matrix4(),at=new T.Vector3();
function walk(n,cat=false,state=dog){
  for(let i=0;i<n;i++){x+=.05;step(state,cat,x,5,Math.PI/2,1/60,++frame)}
}
tick(0,1,owner,true);
walk(21);
assert.equal(paws.count,4);
const sides=[];
for(let i=0;i<4;i++){
  paws.getMatrixAt(i,m);
  sides.push(Math.sign(at.setFromMatrixPosition(m).z-5));
  for(const u of [-.5,.5])for(const v of [-.5,.5]){
    at.set(u,0,v).applyMatrix4(m);
    assert.ok(Math.abs(at.y-slope(at.x,at.z)-.011)<.0001,'flush with the slope');
  }
}
assert.ok(sides.every((s,i)=>s&&(!i||s===-sides[i-1])),'alternating '+sides);

// Standing, warping and returning after being culled add nothing.
const old=samples;
for(let i=0;i<30;i++)step(dog,false,x,5,0,1/60,++frame);
x+=6;step(dog,false,x,5,0,1/60,++frame);
frame+=40;x+=.05;step(dog,false,x,5,0,1/60,frame);
assert.equal(samples,old);assert.equal(paws.count,4);
surface=0;walk(10);assert.equal(paws.count,4,'no prints on water, paving or stone');

surface=2;const cat={};walk(1,true,cat);
for(let i=0;i<5;i++){x+=.05;step(cat,true,x,5,0,1/60,++frame)}
assert.equal(paws.count,5);
assert.equal(marks.getX(4),1,'cat print');assert.equal(marks.getX(0),0,'dog print');
assert.ok(marks.getZ(4)<marks.getZ(0),'snow holds a print longer');

tick(1,1,owner,false);assert.equal(paws.visible,false,'hidden indoors');
tick(0,1,owner,true);assert.equal(paws.visible,true);
tick(13,1,owner,true);assert.equal(paws.count,5);
tick(10,2,owner,true);assert.equal(paws.count,0,'weather wears them away');
surface=1;walk(400);assert.equal(paws.count,64,'bounded ring');
tick(0,1,{},true);assert.equal(paws.count,0,'another journey starts clean');
walk(20);clear();assert.equal(paws.count,0);
// Surface choice on a generated floor, one real tile of every kind.
const world=genWorld(7,1);
const find=test=>{for(let k=0;k<N*N;k++)if(test(world.tiles[k],world.road[k],world.lot[k]))return [k%N+.5,(k/N|0)+.5];assert.fail('no tile '+test)};
const at_=(p,{cave,deck=0,frost=0}={})=>pawSurface(world,...p,cave,deck,frost);
const open=kind=>find((t,r,l)=>t===kind&&!r&&!l);
for(const kind of [SHORE,GRASS,FOREST])assert.deepEqual([at_(open(kind)),at_(open(kind),{frost:.6})],[1,2]);
assert.equal(at_(open(SNOW)),2);
assert.deepEqual([at_(open(STONE)),at_(open(STONE),{frost:.6})],[0,2]);
assert.equal(at_(find(t=>t===WATER),{frost:.6}),0);
assert.equal(at_(find((t,r)=>t>WATER&&t<STONE&&t!==SNOW&&r===1)),1,'dirt road');
assert.equal(at_(find((t,r)=>t>WATER&&r>1),{frost:.6}),0,'paving');
assert.equal(at_(find((t,r,l)=>t>WATER&&!r&&l),{frost:.6}),0,'built lot');
const grass=open(GRASS),cave=[];cave[(grass[1]|0)*N+(grass[0]|0)]=1;
assert.equal(at_(grass,{cave,frost:.6}),0,'cave floor');
assert.equal(at_(grass,{deck:.4}),0,'bridge deck');

console.log('Paw alternation, slope, idle, warp, surfaces, terrain kinds, weather fade and ring passed.');
