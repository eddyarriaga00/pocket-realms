import assert from 'node:assert/strict';
import {Meadow,forestBed,bedAt} from '../js/r3d/meadow.js';

const patch=new Meadow(128);
const mesh={instanceMatrix:{array:new Float32Array(128*16)},instanceColor:{array:new Float32Array(128*3)}};
function populate(rows){
  patch.reset();
  for(let j=0;j<rows;j++)for(let i=0;i<32;i++){
    const index=j*32+i;
    const elements=[1,0,0,0,0,1,0,0,0,0,1,0,20+i,2*(i%2),20+j,1];
    patch.add({elements,toArray:(a,k)=>a.set(elements,k)},{toArray:(a,k)=>a.set([index,rows,1],k)});
  }
}
function check(left,right,rows){
  const view={intersectsBox:({min,max})=>max.x>=left && min.x<=right};
  const expected=[];
  for(let j=0;j<rows;j++)for(let i=0;i<32;i++){
    const x=20+4*Math.floor(i/4);
    if(x+4>=left && x-1<=right)expected.push(j*32+i);
  }
  const previous=mesh.instanceColor.array.slice();
  const count=patch.select(view,mesh);
  assert.ok(patch.firstChange<=count);
  if(right===28&&left===0)assert.ok(patch.firstChange>0);
  assert.deepEqual(mesh.instanceColor.array.slice(0,patch.firstChange*3),previous.slice(0,patch.firstChange*3));
  assert.equal(count,expected.length);
  assert.equal(patch.select(view,mesh),null);
  for(const [n,index] of expected.entries()){
    assert.equal(mesh.instanceMatrix.array[n*16+12],20+index%32);
    assert.equal(mesh.instanceMatrix.array[n*16+14],20+Math.floor(index/32));
    assert.equal(mesh.instanceColor.array[n*3],index);
    assert.equal(mesh.instanceColor.array[n*3+1],rows);
  }
}
populate(4);
check(0,100,4);
check(0,28,4);
check(26,28,4);
check(40,60,4);
check(55,80,4);
check(18.8,19,4);
check(0,100,4);
populate(1);
check(0,100,1);
populate(0);
check(0,100,0);
populate(3);
check(20,22,3);
console.log('Meadow turns, same view, wind margin, empty floor and replacement patch passed');

// Terrain alternates the diagonal of adjacent faces. Sample both halves,
// the shared tile boundary, and the island's two extreme corners.
const marks=Uint8Array.of(0,100,80, 200,240,40);
assert.ok(Math.abs(bedAt(marks,3,0,0,.75,.25)*255-110)<1e-5);
assert.ok(Math.abs(bedAt(marks,3,0,0,.25,.75)*255-160)<1e-5);
assert.ok(Math.abs(bedAt(marks,3,1,0,.25,.25)*255-130)<1e-5);
assert.ok(Math.abs(bedAt(marks,3,1,0,.75,.75)*255-100)<1e-5);
assert.equal(bedAt(marks,3,0,0,1,.6),bedAt(marks,3,1,0,0,.6));
const tree={type:'tree',x:0,y:0},rock={type:'rock',x:64,y:64};
const shaded=forestBed([tree,rock],4,16);
assert.equal(shaded[0],255);
assert.equal(shaded[4],0);
assert.equal(shaded[24],215);
assert.deepEqual(forestBed([tree,tree,rock,{...rock,gone:true,x:0}],4,16),shaded);
console.log('Forest shade follows both terrain diagonals and clipped island edges');
