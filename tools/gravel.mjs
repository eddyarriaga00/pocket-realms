// Gravel gathers unevenly, the same way every time, and costs no new draws.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gravelClump,scatterGravel} from '../js/r3d/gravel.js';

const field=[];
for(let x=0;x<60;x+=.37)for(let z=0;z<60;z+=.41)field.push(gravelClump(400+x,200+z));
assert.ok(field.every(v=>v>=0&&v<=1));
const share=test=>field.filter(test).length/field.length;
assert.ok(share(v=>v<.15)>.15,'bare ground is left between heaps');
assert.ok(share(v=>v>.85)>.15,'heaps form');
assert.equal(gravelClump(440.3,207.9),gravelClump(440.3,207.9));
assert.ok(Math.abs(gravelClump(440,207)-gravelClump(440.01,207))<.05,'no popping between neighbours');

// Rebuild the same four strips from both ends. A nearby tuft, a dropped
// frame or the direction of travel cannot affect a pile on another tile.
const height=(x,z)=>.26*(x-440)-.12*(z-210);
const strip=Array.from({length:160},(_,i)=>[436+i%4,202+Math.floor(i/4)*.42]);
function at([x,z]){
  const group=[];
  scatterGravel((...args)=>group.push(args),'slate','chip',height,x,z,0x998877,.5,.42,.4);
  return group;
}
const groups=strip.map(at);
assert.deepEqual(strip.slice().reverse().map(at).reverse(),groups);
assert.ok(groups.some(a=>!a.length)&&groups.some(a=>a.length>=5));
for(const group of groups){
  assert.ok(group.length<=6);
  for(const [index,[shape,,x,y,z,w,h,d,...angles]] of group.entries()){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite));
    assert.ok(w>0&&d>0&&h>0&&h<.18);
    assert.ok(Math.abs(y-height(x,z))<h*.4,'stone sunk at its offset on the slope');
    assert.equal(shape,index?'chip':'slate');
  }
}
console.log('Gravel patches, gaps, repeatability and slope contact passed.');

// Run the real spur loop on a steep slope: every jittered stone must sit on
// the ground beneath where it ends up, not where it started.
const wood=readFileSync(new URL('../js/r3d/woodland.js',import.meta.url),'utf8');
const from=wood.indexOf('  const height=(x,z)=>terrain'),to=wood.indexOf('    // The three cuts',from);
assert.ok(from>0&&to>from);
const {gravelHash}=await import('../js/r3d/gravel.js');
const {walkPoint}=await import('../js/eclipse/meadow-layout.js');
const {woodPaths}=await import('../js/eclipse/woodland-layout.js');
const slope=(x,z)=>x*.6+z*.4,stones=[];
let seed=7;
const random=()=>(seed=(seed*48271)%2147483647)/2147483647;
new Function('terrain','woodPaths','walkPoint','scatterGravel','gravelClump','gravelHash','random','pick','add','beam',
  'const stones=1,greens=2,rock=0,bud=0,cream=0,twig=0;\n'+wood.slice(from,to)+'}')(
  (x,z)=>slope(x/16,z/16),woodPaths,walkPoint,scatterGravel,gravelClump,gravelHash,random,
  list=>list===1?'stone':'green',
  (shape,tone,x,y,z)=>{if(tone==='stone')stones.push(y-slope(x,z))},()=>{});
assert.ok(stones.length>40);
assert.ok(stones.every(d=>d>-.07&&d<.02),'spur stones neither float nor vanish on a slope');
console.log('spur stones bedded ok');
