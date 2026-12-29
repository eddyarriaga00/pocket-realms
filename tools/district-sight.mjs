// The story firs and ford bridge must not switch off while the mist still shows them.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ford,districtInSight} from '../js/eclipse/ford.js';

// Everywhere the former fixed rectangle showed the district still does.
for(let x=373;x<508;x++)for(let z=137;z<280;z++)assert.ok(districtInSight(x,z,0));

// Walking over either side of the old edges keeps the crossing and firs.
for(const far of [40,62,80,88]){
  for(let x=300;x<=515;x++)for(let z=80;z<=360;z++){
    const bridge=Math.hypot(Math.max(ford.x-ford.span-x,0,x-ford.x-ford.span),z-ford.z);
    const firs=Math.hypot(Math.max(424-x,0,x-457),Math.max(189-z,0,z-227));
    if(Math.min(bridge,firs)<far)assert.ok(districtInSight(x,z,far),`hidden at ${x},${z}, fog ${far}`);
  }
}
for(const [x,z] of [[440,281],[371,208],[440,135]])assert.ok(districtInSight(x,z,88));

// Distant scenery is still retired, including under short mist.
assert.ok(!districtInSight(440,320,88));
assert.ok(!districtInSight(320,208,88));
assert.ok(!districtInSight(440,281,33));
assert.ok(!districtInSight(40,40,88));

const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
assert.match(world,/valley\.visible=.*districtInSight\(lensX,lensZ,scene\.fog\.far\+8\)/);
assert.doesNotMatch(world,/forestGroup\.visible=.*districtInSight/);
console.log('district sight: ok');
