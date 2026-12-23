import assert from 'node:assert/strict';
import {PATH,onRoad} from '../js/eclipse/hunt.js';

// Compare the fast rejection path with the original exhaustive projection.
function reference(x,y,w){
  if(y<227||y>288)return false;
  for(let i=1;i<PATH.length;i++){
    const [ax,ay]=PATH[i-1],[bx,by]=PATH[i],dx=bx-ax,dy=by-ay;
    const k=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
    if(Math.hypot(x-ax-dx*k,y-ay-dy*k)<w)return true;
  }
  return false;
}
for(const w of [.98,1.1,1.15,1.2,1.9,2.1]){
  const check=(x,y)=>assert.equal(onRoad(x,y,w),reference(x,y,w),[x,y,w].join(','));
  for(let i=0;i<=80;i++)for(let j=0;j<=320;j++)check(435+i/5,225+j/5);
  for(const [x,y] of PATH)for(const d of [-w,0,w]){
    check(x+d,y);
    check(x,y+d);
  }
}
console.log('Road clearances match at bends, endpoints and across the forest.');
