// The body follows the measured route. Position and facing belong to the game.
import assert from 'node:assert/strict';
import {groundStride,stridePose} from '../js/r3d/travel-motion.js';
function runner(){
  const bones={};
  for(const id of ['head','spine002','spine003','neck']){
    bones['DEF-'+id]={x:0,y:0,rotateY(a){this.y+=a},rotateX(a){this.x+=a}};
  }
  return {yaw:0,ch:{bones}};
}
for(const hz of [30,60,120]){
  const c=runner(),dt=1/hz;
  for(let i=0;i<hz;i++){
    const last=c.yaw;
    c.yaw+=4*dt;
    if(c.yaw>Math.PI)c.yaw-=2*Math.PI;
    groundStride(c,{},dt,4,last);
    assert.ok(c.travelLead>0&&c.travelLead<.23,'no reversed glance at yaw wrap');
  }
  assert.equal(c.footSpeed,4);
  assert.equal(c.brake,0);
  stridePose(c);
  const B=c.ch.bones;
  assert.ok(B['DEF-head'].y>B['DEF-neck'].y);
  const yaw=c.yaw;
  for(let i=0;i<Math.round(.2*hz);i++)groundStride(c,{},dt,0,yaw);
  assert.ok(c.footSpeed<.02&&c.brake>0&&c.brake<.5,'feet settle before torso');
  for(let i=0;i<hz;i++)groundStride(c,{},dt,0,yaw);
  assert.ok(c.brake<.001&&c.travelLead<.001);
  for(const pose of ['grip','ride','air','chore','crawl','seated','settle','still','crouch','unarmedScene','dash','aim','cast','directed','down','aerial']){
    groundStride(c,{},dt,4,yaw+.15);
    assert.ok(c.travelLead<0);
    groundStride(c,{[pose]:true},dt,2,yaw);
    assert.equal(c.footSpeed,null,pose);
    assert.equal(c.brake,0);assert.equal(c.travelLead,0);
  }
  groundStride(c,{},dt,3,yaw+.2,false,true);
  assert.equal(c.travelLead,0);
  assert.equal(c.footSpeed,3);
  groundStride(c,{},dt,3,yaw,true);
  assert.equal(c.footSpeed,null);
  assert.equal(c.yaw,yaw);
}
console.log('hero-stride ok: turns, settling, interruptions and gentle motion at 30/60/120 Hz');
