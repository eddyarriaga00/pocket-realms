import assert from 'node:assert/strict';
import {viewportBounds,watchViewport} from '../js/game-viewport.js';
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
// A narrow installed window matches neither screen axis and keeps its own size.
assert.deepEqual(viewportBounds(450,585,{width:1024,height:1366},{width:450,height:585,scale:1},true),{height:585,edge:0});
// The cover screen can linger after unfolding. Use only the actual window
// with matching width, preserving an inset for controls until WebKit catches up.
const oldScreen={width:435,height:640},layout={clientWidth:450,clientHeight:640};
const short={width:450,height:585,scale:1},stale={width:640,height:435,scale:1};
for(const report of [short,stale]){
  assert.deepEqual(viewportBounds(450,585,oldScreen,report,true,false,layout),{height:640,edge:55});
  assert.deepEqual(viewportBounds(450,585,oldScreen,report,true,true,layout),normal);
  assert.deepEqual(viewportBounds(450,585,oldScreen,report,false,false,layout),normal);
}
for(const client of [{clientWidth:435,clientHeight:640},{clientWidth:450,clientHeight:900}]){
  assert.deepEqual(viewportBounds(450,585,oldScreen,short,true,false,client),normal);
}
assert.deepEqual(viewportBounds(450,585,oldScreen,{...short,height:310},true,false,layout),normal);
console.log('Duo reports, folding, browser chrome, split view, zoom and keyboard passed');

// The watcher's events, retries and scroll reset, against a fake page.
const listeners={},timers=[],vars={};
const on=(type,fn)=>(listeners[type]??=[]).push(fn);
const fire=(type,event={})=>listeners[type]?.forEach(fn=>fn(event));
const flush=()=>{while(timers.length)timers.shift()()};
let resizes=0,scrolls=0,tick;
const field={matches:()=>true},button={matches:()=>false};
const page={hidden:false,activeElement:null,addEventListener:on,documentElement:{style:{setProperty:(k,v)=>vars[k]=v}}};
for(const [key,value] of Object.entries({
  document:page,window:{visualViewport:null},screen:{width:450,height:640},navigator:{standalone:true},
  matchMedia:q=>({matches:q==='(pointer:coarse)'}),innerWidth:450,innerHeight:480,scrollX:0,scrollY:0,
  addEventListener:on,dispatchEvent:event=>{resizes++;fire(event.type,event)},
  scrollTo:()=>{scrolls++;globalThis.scrollY=0},
  setTimeout:fn=>timers.push(fn),clearTimeout:id=>{if(id<=timers.length)timers[id-1]=()=>{}},setInterval:fn=>tick=fn,
}))Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
const watch=watchViewport();
assert.equal(watchViewport(),watch);
assert.equal(vars['--window-h'],'480px');
// The real height arrives late with no resize: the launch retries pick it up once.
innerHeight=585;flush();
assert.deepEqual([vars['--window-h'],vars['--window-edge'],resizes],['640px','55px',1]);
for(const type of ['load','pageshow','focus','orientationchange','visibilitychange','fullscreenchange','webkitfullscreenchange']){
  innerHeight=innerHeight===585?640:585;
  const before=resizes;fire(type);flush();
  assert.equal(resizes,before+1,type);
}
// A scroll with no keyboard involved is left alone.
scrollY=80;tick();fire('pageshow');fire('focusout',{target:button});flush();
assert.equal(scrolls,0);
page.activeElement=field;fire('focusout',{target:field});flush();
assert.equal(scrolls,0,'focus moved to another field');
page.activeElement=null;fire('focusout',{target:field});flush();
assert.deepEqual([scrolls,scrollY],[1,0]);
// Rotate an already open dialogue from a compact phone to the Duo.
let corner;
page.documentElement.toggleAttribute=(key,show)=>{assert.equal(key,'data-duo-corner');corner=show};
for(const [w,h,expected] of [[568,320,false],[640,435,true],[435,640,true],[390,844,false],[1024,768,false]]){
  innerWidth=w;innerHeight=h;watch.sync();
  assert.equal(corner,expected,w+'x'+h);
}
console.log('viewport watcher passed');
