// Local playhead in seconds, shared by the hands, glass, insect and camera.
// Stop before the knuckle swings in or the lid comes off. A tentative tilt
// can be reversed until the cricket has a clear way out.
export const jarMark=k=>k.rel?3.49:3.25;
export const jarPrompt=k=>!k.rel?'Tap the glass':k.injured?'Hold to tip the jar':'Lift the lid';
export const jarLine=k=>!k.rel?'One tiny knock. He’s waiting.':k.injured?
  'She’s missing a leg. That stem’s close enough for her to climb onto.':
  'The green one’s up on the twig. “Go on. I’ll let you out.”';
export function jarStep(k,dt){
  if(k.answered){k.t+=dt;return}
  const at=jarMark(k);
  if(!k.waiting){
    k.t=Math.min(at,k.t+dt);
    if(k.t===at){k.waiting=true;return 'ask'}
    return;
  }
  if(k.skip||k.pressed&&(!k.injured||k.gentle)){
    k.answered=true;
    return 'play';
  }
  if(!k.injured)return;
  k.t=Math.max(at,k.t+(k.pressed?.58:-.72)*dt);
  if(k.t>=4.11){k.answered=true;return 'play'}
}

// Where the third cricket lands: just left of the child, close enough for the portrait naming shot.
export const freedLanding=(x,y,a)=>[x+(.3*Math.sin(a)-.05*Math.cos(a)),y-(.3*Math.cos(a)+.05*Math.sin(a))];

// Start the catch from the meadow's enlarged, raised pose, not the small one.
export const cricketSettle=u=>({scale:3-1.5*u,lift:.136*(1-u)});
// The hunt moves the target at once. Only the drawn cricket takes time to get there.
export function cricketHop(s,bug,jumps,dt){
  if(s.drawn&&jumps===s.jumps+1){s.from=s.drawn;s.t=0}
  else if(jumps!==s.jumps||bug[0]!==s.at?.[0]||bug[1]!==s.at?.[1])s.from=null;
  s.at=bug;s.jumps=jumps;
  const u=s.from?Math.min(1,(s.t+=dt)/.36):1;
  if(u===1)s.from=null;
  const x=s.from?s.from[0]+(bug[0]-s.from[0])*u:bug[0],y=s.from?s.from[1]+(bug[1]-s.from[1])*u:bug[1];
  s.drawn=s.from?[x,y]:bug;
  return {x,y,lift:s.from?Math.sin(Math.PI*u):0};
}
// Distances are in tiles, from the child to the cricket as drawn.
export const cricketView=d=>({show:d<11,far:Math.min(1,Math.max(0,(d-1.6)/3)),pips:d<5});

// Beds and stumps are walkable decorations. Leave room for the child and the
// low catch camera as well as the cricket. Only checked when choosing a landing.
export function cricketClearing(x,z,beds,tile,stumps){
  return beds.every(b=>(x-b.x/tile)**2+(z-b.y/tile)**2>=4) &&
    stumps.every(([sx,sz])=>(x-sx)**2+(z-sz)**2>=2.25);
}
