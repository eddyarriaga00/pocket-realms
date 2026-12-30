// Device-only, versioned layouts. No game, account or save-slot data.
import assert from 'node:assert/strict';
import {readLayouts,targets,place,travel} from '../js/hud-layout.js';
for (const raw of [null,'{', '{}','[]','false','{"portrait":{"bAtk":[-1,1],"pad":[1,2],"other":[0,0],"bJump":["0",1]}}'])
  assert.deepEqual(readLayouts(raw),{});
const valid = {portrait:{bAtk:[0,1]},'landscape-left':{pad:[.333,.826]}};
assert.deepEqual(readLayouts(JSON.stringify({...valid,legacy:{pad:[0,1]}})),valid);
for(const [width,height] of [[435,640],[640,435],[450,640],[640,450],[320,568],[568,320],[844,390],[1024,768]]){
  const bounds={left:10,top:16,right:width-10,bottom:height-24,rail:width-74,railEnd:height*.4};
  for(const [w,h] of [[44,44],[64,64],[100,100],[204,142]]) {
    const box={w,h}, t=travel(box,bounds);
    for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
      const b=place(box,bounds,[i/20,j/20]);
      assert(b.x>=bounds.left && b.y>=bounds.top && b.x+w<=bounds.right && b.y+h<=bounds.bottom);
      assert(b.x+w<=bounds.rail || b.y>=bounds.railEnd);
      assert.deepEqual(place(box,bounds,[(b.x-t.x)/t.w,(b.y-t.y)/t.h]),b);
    }
  }
}
const bounds={left:0,top:0,right:244,bottom:244,rail:244,railEnd:0};
const boxes=['bAtk','bJump','bRide'].map((id,i)=>({id,x:i*100,y:200,w:44,h:44}));
const layout={bAtk:[.5,1],bJump:[1,1]};
assert.deepEqual(targets(boxes,layout,bounds,false),[null,null,undefined],'an unlocked button should leave other controls reachable');
assert.equal(targets(boxes,layout,bounds,true)[1].x,200,'show conflicts during editing');
assert.equal(targets(boxes.slice(0,2),layout,bounds,false)[0].x,100,'preferences survive temporary conflicts');
console.log('HUD profile, safe edge, scaling and collision checks passed');
