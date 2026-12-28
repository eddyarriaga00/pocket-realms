import assert from 'node:assert/strict';
import {CameraClearance,carvingCover,carvingStep} from '../js/r3d/camera-clearance.js';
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

// The saved Kingfisher view: orbit yaw 1.17, pitch .51 around the hero.
{
  const yaw=1.17,pitch=.51,sy=Math.sin(yaw),cy=Math.cos(yaw),s=Math.sin(pitch),c=Math.cos(pitch);
  function cover(x,z,arm=4,turn=1){
    const view=(px,py,pz)=>{
      const side=(px*cy-pz*sy)*turn,ahead=(px*sy+pz*cy)*turn;
      return {x:side,y:py*c-ahead*s,z:ahead*c+py*s-arm};
    };
    const hero=view(0,0,0); // hero focus is the origin, feet .42 below
    return carvingCover(view(x,-.42,z),hero,0,c,s);
  }
  const x=443.35-443.304375,z=220.75-220.475;
  for(const arm of [2.5,4,7])assert.ok(cover(x,z,arm)>.95);
  assert.equal(cover(x,z,4,-1),0); // looking toward the carving
  assert.equal(cover(0,-1),0); // behind the player
  assert.equal(cover(cy*1.5,-sy*1.5),0); // beside the player
  let last=cover(-cy,sy);
  for(let i=-99;i<=100;i++){
    const d=i/100,next=cover(cy*d+sy*.3,-sy*d+cy*.3);
    assert.ok(Math.abs(next-last)<.2);
    last=next;
  }
}
console.log('Carving cover: saved view, clear sightlines and gradual edges passed');

// Steep, close lens: heads and post tops crossing the camera plane keep the
// right sign, both for a covering post and for one that passes below.
for(const [pitch,arms,want] of [[1,[1,.8,.7,.6],1],[1.2,[.7,.6,.55],0]]){
  const s=Math.sin(pitch),c=Math.cos(pitch);
  for(const arm of arms){
    const view=(y,a)=>({x:0,y:y*c-a*s,z:a*c+y*s-arm});
    const cover=carvingCover(view(-.42,.4),view(0,0),0,c,s);
    assert.ok(Math.abs(cover-want)<.05,`${pitch} ${arm} ${cover}`);
  }
}
for(const ms of [16,50,100,5000])for(const [from,to] of [[0,1],[1,0]]){
  const next=carvingStep(from,to,ms);
  assert.ok(Math.abs(next-from)<=.3&&next>=0&&next<=1);
  let value=from;
  for(let i=0;i<60;i++)value=carvingStep(value,to,ms);
  assert.ok(Math.abs(value-to)<.01);
}
console.log('Carving cover: camera-plane crossings, slow frames and reentry passed');
