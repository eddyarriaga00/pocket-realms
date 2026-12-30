// Test clock for dialogue that waits to be read: frames run only when asked.
let now=1000,queue=[];
export function fakeFrames(){
  Object.defineProperty(performance,'now',{value:()=>now,configurable:true});
  globalThis.requestAnimationFrame=fn=>queue.push(fn);
}
export function pass(seconds){
  for(let left=Math.round(seconds*20);left>0;left--){
    now+=50;
    for(const frame of queue.splice(0))frame(now);
  }
}
export const read=()=>pass(20);
