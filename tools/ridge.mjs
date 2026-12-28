import assert from 'node:assert/strict';
import {cragRise,cragRoof,deerPath,headland,hillPace,climbStep,rockHit,onApron,crag} from '../js/eclipse/ridge.js';

for(const [x,z] of [[444,205.6],[451.6,208.6],[461.6,210.2],[472.2,217.2]])
  assert.ok(Math.abs(deerPath(x)-z)<.001);
for(const [x,z] of [[440.5,224],[444,205.6],[472.2,217.2],[416.5,199],[445.6,206.1]])
  assert.equal(headland(x,z),0);
const height=x=>headland(x,deerPath(x));
assert.ok(height(459)>3.5);
for(let x=445;x<473;x+=.125){
  assert.ok(Math.abs(height(x+.125)-height(x))<.07);
}
for(const mounted of [true,false]){
  const ground=(x,z)=>x/32;
  for(const len of [.1,1,4,16]){
    const uphill=hillPace(ground,0,0,len,0,mounted);
    assert.ok(uphill>=.71&&uphill<.84);
    assert.equal(hillPace(ground,0,0,0,len,mounted),1);
    assert.ok(hillPace(ground,0,0,-len,0,mounted)>uphill);
  }
}
console.log('Trail joins, protected endpoints, continuous grade and directional pace passed');

for(const fps of [20,30,60,120]){
  const k={u:0};
  for(let i=0;i<fps*2;i++)climbStep(k,1,1/fps);
  const hang=k.h;
  climbStep(k,.1,.3);
  assert.equal(k.h,hang);
  climbStep(k,-1,.3);
  assert.ok(k.h<hang);
  for(let i=0;i<fps*5;i++)climbStep(k,1,1/fps);
  assert.ok(k.top&&k.h===crag.height&&rockHit(k.x,k.z,0));
  let exit=false;
  for(let i=0;i<fps*5&&!exit;i++)exit=climbStep(k,-1,1/fps);
  assert.ok(exit&&onApron(k.x,k.z)&&!rockHit(k.x,k.z,.25));
}
console.log('Gull Rock hang, reversal, summit and return passed');

for(const mass of [0,.5,1])for(const ridge of [0,.5,1])for(const wobble of [0,.5,1]){
  assert.ok(cragRise(1,mass,ridge,wobble)<2.2,'low talus foot');
  for(let d=0;d<12;d+=.25){
    const step=cragRise(d+1,mass,ridge,wobble)-cragRise(d,mass,ridge,wobble);
    assert.ok(step>=0&&step<2.2,'no spire between neighbouring tiles');
  }
  assert.ok(cragRise(12,mass,ridge,wobble)<7);
}
assert.ok(cragRise(3,.5,.5,.5)-cragRise(2,.5,.5,.5)<.5,'ledge');
for(let was=0;was<9;was+=.05)for(let rise=0;rise<7;rise+=.25){
  const roof=cragRoof(rise,was);
  assert.equal(roof>=1.9,was>=1.9,'cave roofs keep their footprint');
}
console.log('Crag foot, ledge, crown and cave roof footprint passed');
