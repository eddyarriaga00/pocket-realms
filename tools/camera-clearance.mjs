import assert from 'node:assert/strict';
import {CameraClearance} from '../js/r3d/camera-clearance.js';
for(const aspect of [435/640,640/435,2.2]){
  for(const fps of [20,30,60,120]){
    const arm=new CameraClearance(),target={x:0,y:1,z:0};
    function frame(x,y,z){
      const lens={x,y,z};
      arm.begin(target,lens,.3,60,aspect);
      arm.box(0,3,2,.045,0,3);
      arm.apply(lens,1/fps);
      return lens;
    }
    assert.equal(frame(0,2,-10).z,-10);
    const hit=frame(0,2,10);
    assert.ok(hit.z>2&&hit.z<=2.955-arm.pad+1e-6);
    assert.ok(frame(0,2,-10).z>=-hit.z-.01);
    for(let i=0;i<fps*2;i++)frame(0,2,-10);
    assert.ok(frame(0,2,-10).z<-9.98);
    arm.reset();
    assert.equal(frame(0,20,10).z,10);
    assert.ok(frame(8,2,10).z<3); // corner grazes the wide near plane
    target.z=2.85;arm.reset();
    assert.equal(frame(0,2,-10).z,-10);
    const close=frame(0,2,10);
    assert.ok(close.z<2.851&&close.y>2);
  }
}
console.log('Thin walls, fast reversals, corners, overhead clearance and doorways passed');
