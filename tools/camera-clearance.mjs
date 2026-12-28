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

// Ward well saves hug its collider (player radius .25), inside the old solid
// block's lens margin. The hero focus sits .83 above level ground.
{
  const spots=[[415.25,205.5],[415.4,205.1],[414.8,204],[416.5,205.5],[412.75,205.5],[414,204.25],[414,206.75],[415.25,206.75]];
  const solid=[[0,0,1.07,.74,-.22,.7],[0,0,.74,1.07,-.22,.7],[0,0,1.62,1.62,2.38,3.46]];
  const timber=[[-.9,0,.08,.08,.1,2.42],[.9,0,.08,.08,.1,2.42],[0,0,1.21,.12,2.31,2.53],
    [0,0,.21,.24,2.06,2.31],[0,0,.15,.17,1.57,2.07]];
  const inside=(x,y,z,[u,v,w,d,low,high])=>Math.abs(x-414-u)<w&&Math.abs(z-205.5-v)<d&&y>low&&y<high;
  for(const aspect of [382/580,594/368])for(const [px,pz] of spots){
    for(const pitch of [.1,.33,.6,.9,1.32]){
      const arm=new CameraClearance(),target={x:px,y:.832,z:pz};
      let steep=0;
      for(let k=0;k<=240;k++){
        const yaw=(k<=120?k:240-k)*Math.PI/60,flat=Math.cos(pitch)*5.74;
        const lens={x:px+Math.sin(yaw)*flat,y:.832+Math.sin(pitch)*5.74,z:pz+Math.cos(yaw)*flat};
        arm.begin(target,lens,.3,48,aspect);
        arm.well(414,205.5,0);
        arm.apply(lens,1/30);
        const at=`${px},${pz} pitch ${pitch} step ${k}`;
        const down=Math.atan2(lens.y-.832,Math.hypot(lens.x-px,lens.z-pz));
        for(const part of [...solid,...timber])assert.ok(!inside(lens.x,lens.y,lens.z,part),`lens in well ${at}`);
        // The rim and roof never cross the sightline.
        for(let i=1;i<=100;i++)for(const part of solid){
          const f=i/100;
          assert.ok(!inside(px+(lens.x-px)*f,.832+(lens.y-.832)*f,pz+(lens.z-pz)*f,part),`view cut ${at}`);
        }
        // Eaves and posts may shorten the arm, but never enough to tip it.
        if(pitch<=.33){
          assert.ok(Math.abs(down-pitch)<1e-6,`tipped ${down} ${at}`);
          assert.ok(arm.length>2,`short ${arm.length} ${at}`);
        }else if(pitch<=.6)assert.ok(down<1.15,`overhead ${down} ${at}`);
        else if(down>65*Math.PI/180)steep++;
      }
      // Known limit: at a high chosen tilt one post under the eaves leaves no
      // room. Keep it to that corner and no more than these frames.
      if(pitch===.9)assert.ok(steep<=(px===415.4?30:0),`steep ${steep} ${px},${pz}`);
    }
  }
  // One ulp past the underside still counts as contact. The shoulder lift
  // must not put a close, steeply tilted lens through the roof.
  {
    const x=-.8125927625223994,z=1.3926421315409243,r=3.254082900574428;
    const yaw=3.394320767438035,pitch=1.1955788774369258,flat=Math.cos(pitch)*r;
    const lens={x:x+Math.sin(yaw)*flat,y:.832+Math.sin(pitch)*r,z:z+Math.cos(yaw)*flat};
    const arm=new CameraClearance();
    arm.begin({x,y:.832,z},lens,.3,48,1.72);
    arm.well(0,0,0);
    arm.apply(lens,1/30);
    assert.ok(lens.y<=2.38-arm.pad+1e-7,`lens above eaves at ${lens.y}`);
  }
  // At the closest saved zoom (3 × .64), retracting the camera also raises
  // the lens. Check the actual point after the lift and after swinging back.
  for(const [px,pz] of [[414.25,206.75],[415.25,205.5],[416,205.5]]){
    for(const pitch of [.33,.6,1.32])for(const range of [1.92,2.5]){
      const arm=new CameraClearance(),target={x:px,y:.832,z:pz},flat=Math.cos(pitch)*range;
      for(let k=0;k<=240;k++){
        const yaw=(k<=120?k:240-k)*Math.PI/60;
        const lens={x:px+Math.sin(yaw)*flat,y:.832+Math.sin(pitch)*range,z:pz+Math.cos(yaw)*flat};
        arm.begin(target,lens,.3,48,594/368);
        arm.well(414,205.5,0);
        arm.apply(lens,1/30);
        for(const part of [...solid,...timber])assert.ok(!inside(lens.x,lens.y,lens.z,part),
          `zoomed into well at ${px},${pz} pitch ${pitch} range ${range} step ${k}`);
      }
    }
  }
  // Recovering after an obstruction must not carry the lens into timber, and a
  // later obstacle must not shorten the arm into it.
  for(const [px,pz] of spots)for(const pitch of [.1,.33,.6,.9,1.32]){
    const arm=new CameraClearance(),target={x:px,y:.832,z:pz},flat=Math.cos(pitch)*5.74;
    for(let k=0;k<60;k++)for(const cut of [.05,.15,.3]){
      const yaw=k*Math.PI/30;
      arm.reset();
      let last;
      for(let n=0;n<60;n++){
        const lens={x:px+Math.sin(yaw)*flat,y:.832+Math.sin(pitch)*5.74,z:pz+Math.cos(yaw)*flat};
        arm.begin(target,lens,.3,48,382/580);
        arm.well(414,205.5,0);
        // First a wall, then a persistent one arriving after the well.
        if(n===0||n>40)arm.limit=Math.min(arm.limit,n?cut*2:cut);
        arm.apply(lens,1/30);
        const at=`${px},${pz} pitch ${pitch} yaw ${k} cut ${cut} frame ${n}`;
        for(const part of [...solid,...timber])assert.ok(!inside(lens.x,lens.y,lens.z,part),`recovery in well ${at}`);
        if(n>0&&n<=40)assert.ok(arm.length>=last-1e-9,`recovery retreats ${at}`);
        last=arm.length;
      }
    }
  }
}
console.log('Ward well: close saves keep their view through full turns under an open roof');
