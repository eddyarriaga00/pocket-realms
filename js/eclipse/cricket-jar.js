// Local playhead in seconds, shared by the hands, glass, insect and camera.
// Stop before the knuckle swings in or the lid comes off. A tentative tilt
// can be reversed until the cricket has a clear way out.
export const jarMark=k=>k.rel?3.49:3.25;
export const jarPrompt=k=>!k.rel?'Tap the glass':k.injured?'Hold to tip the jar':'Lift the lid';
export const jarLine=k=>!k.rel?'One tiny knock. He’s waiting.':k.injured?
  'She’s missing a leg. That stem’s close enough for her to climb onto.':
  'Three notes. He’s got both feet on the rim.';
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
