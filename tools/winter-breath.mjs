import assert from 'node:assert/strict';
import {winterBreath} from '../js/r3d/winter-breath.js';

let reads=0;
const matrix=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const root={visible:true,parent:{},position:{x:0,z:0}};
const actor={root,face:{matrixWorld:{elements:matrix},updateWorldMatrix(){reads++}}};
const breeze={x:1,y:-1};
function frame(tick,dt,ch=actor){
  const points=[];
  tick(ch,dt,breeze,'mist',(...p)=>points.push(p));
  return points;
}
const hero=winterBreath(.35,3.1),keeper=winterBreath(1.55,3.8);
for(let i=0;i<6;i++)assert.equal(frame(hero,.05).length,0);
assert.equal(reads,0);
let cloud;
for(let i=0;i<6;i++)cloud=frame(hero,.05);
assert.equal(cloud.length,3);
assert.equal(reads,3);
assert.deepEqual(frame(hero,0),cloud,'pause freezes breath');
matrix[12]=1;
const drift=frame(hero,.05);
assert(drift[0][0]>cloud[0][0]&&drift[0][0]<.1,'released mist moves with the wind and stays behind');
assert(drift[0][1]>cloud[0][1]&&drift[0][4]>cloud[0][4],'mist lifts and expands');
assert.equal(reads,3,'no head sampling between puffs');
root.position.x=8;
assert.deepEqual(frame(hero,.01),[],'teleport clears old breath');
root.position.x=matrix[12]=0;
for(const hz of [20,30,60,120]){
  frame(hero,0,null);
  frame(keeper,0,null);
  let overlap=false;
  for(let i=0;i<hz*16;i++){
    const a=frame(hero,1/hz),b=frame(keeper,1/hz);
    if(i===hz/2)assert(a.length&&!b.length,'separate rhythms');
    if(a.length&&b.length)overlap=true;
    assert(a.length<=3&&b.length<=3);
    for(const [x,y,z,c,size,alpha] of [...a,...b]){
      assert(Number.isFinite(x+y+z)&&c==='mist'&&size>0&&alpha>=0&&alpha<.3);
    }
  }
  assert(overlap);
  root.visible=false;
  assert.deepEqual(frame(hero,0),[]);
  root.visible=true;
  assert.deepEqual(frame(hero,.05),[],'no stale mist after hiding');
}
assert.deepEqual(frame(keeper,0,null),[]);
assert.deepEqual(frame(hero,.05,{}),[]);
console.log('Winter breath timing, drift, pause, visibility, teleport and particle cap passed.');
