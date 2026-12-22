import assert from 'node:assert/strict';
import {deerPath,headland,hillPace} from '../js/eclipse/ridge.js';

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
