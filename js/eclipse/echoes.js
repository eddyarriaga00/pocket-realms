// Childhood keeps the original linear cursor. A later clue can be the
// first one found, but only the evidence actually inspected is remembered.
export function trackIndex(b,c,x,z){
  for(let i=c.i||0;i<b.pts.length;i++){
    const p=b.pts[i];
    if((x-p[0])**2+(z-p[1])**2<b.r*b.r)return i;
  }
  return -1;
}
// The game clock advances under dialogue, but stops when WebKit is hidden.
// Keep both sightings and the idle pose on one timeline, in seconds.
export function hareClock(f,time){
  return f?.campaign&&f.edition===1&&f.mode!=='hardcore'?time:performance.now()*.001;
}
export const railHare={x:448.3,z:203.4};
export function walkBack(s){
  if(s?.hare==='wide')return 'Two ears by the rail. Lead me round again.';
  if(s?.hare==='wait')return 'By the rail. She waited for us this time.';
  return 'You have the lead. Tell me when you can see the roof.';
}
// Only a real, unmasked step can give the listener a new target. Do not
// extend the original strike recovery or create another attack timer.
export function listenAgain(ch,h,loud){
  if(!ch.testing)return;
  if(ch.decoy||ch.counterRest<=0){ch.testing=false;h.testing=false;return}
  if(ch.counterRest>1.65)return;
  if(loud)ch.betrayed=true;
  h.testing=!ch.betrayed&&ch.counterRest>.65;
  if(h.testing)return;
  ch.testing=false;
  return ch.betrayed?'heard':'quiet';
}
