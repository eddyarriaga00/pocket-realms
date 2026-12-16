import assert from 'node:assert/strict';
import {objectHit,siteIndex} from '../js/footprints.js';
for(let face=0;face<4;face++){
  const yaw=-face*Math.PI/2, c=Math.cos(yaw), s=Math.sin(yaw);
  const point=(x,z)=>[x*c+z*s,z*c-x*s];
  const hit=(kind,x,z)=>objectHit({x:0,y:0,type:'furn',face,kind},...point(x*16,z*16),4,16);
  assert.ok(hit('bench',.59,0) && !hit('bench',0,.5));
  assert.ok(hit('bus',0,-.48) && hit('bus',1.15,0) && !hit('bus',0,.45));
  assert.ok(hit('vend',.32,.22) && hit('bollards',-.7,0));
  assert.ok(objectHit({type:'car',x:0,y:0,yaw},...point(0,16),4,16));
  const q={x:0,y:0,yaw};
  const stop=siteIndex([q],[],[]);
  assert.ok(stop(...point(0,-.38),.25) && !stop(...point(0,.48),.25));
  const gas=siteIndex([],[],[{...q,kind:'gas'}]);
  assert.ok(gas(...point(-1,.2),.25) && gas(...point(0,-2.6),.25));
  assert.ok(!gas(...point(0,1.8),.57));
  const atm=siteIndex([],[{...q,fx:s,fy:c}],[]);
  assert.ok(atm(...point(0,.3),.25) && !atm(...point(0,.7),.25));
}
console.log('Four orientations, sidewalk, shelter exit and fuel access passed');
