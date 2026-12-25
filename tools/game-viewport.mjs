import assert from 'node:assert/strict';
import {viewportBounds} from '../js/game-viewport.js';
const full={width:435,height:640},normal={height:585,edge:0};
const vv={width:435,height:585,scale:1};
for(const [w,h,gap] of [[450,640,55],[900,1280,110],[1280,900,110],[435,640,55],[640,435,15],[669,951,84],[951,669,84]]){
  for(const screen of [{width:w,height:h},{width:h,height:w}]){
    const v={width:w,height:h-gap,scale:1};
    assert.deepEqual(viewportBounds(w,h-gap,screen,v,true),{height:h,edge:gap});
    assert.deepEqual(viewportBounds(w,h-gap,screen,{...v,height:h},true),{height:h,edge:0});
    assert.deepEqual(viewportBounds(w,h,screen,{...v,height:h},true),{height:h,edge:0});
  }
}
assert.deepEqual(viewportBounds(435,585,full,vv,false),normal);
assert.deepEqual(viewportBounds(435,585,full,vv,true,true),normal);
assert.deepEqual(viewportBounds(435,585,full,{...vv,scale:1.5},true),normal);
assert.deepEqual(viewportBounds(435,585,full,{...vv,height:252},true),normal);
assert.deepEqual(viewportBounds(435,585,{width:900,height:856},vv,true),normal);
assert.deepEqual(viewportBounds(435,585,{width:435,height:948},vv,true),normal);
assert.deepEqual(viewportBounds(435,585,full,{...vv,width:640,height:660},false),normal);
console.log('Duo reports, folding, browser chrome, split view, zoom and keyboard passed');
