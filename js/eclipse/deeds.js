// Narrated actions the player performs in the world. A save never stores the
// motion: a reload on the same page simply offers the action again.
export const DEEDS={
  bell:{label:'Take the bell',seconds:2.4,sound:'bellLift'},
  child:{label:'Open your coat for him',seconds:2.8,sound:'rustle',still:1},
  dig:{label:'Dig with the flat stone',seconds:3.2,sound:'chop'},
  stones:{label:'Set the stones',seconds:3.4,sound:'chop'},
  // What it leaves behind stays in view on later pages.
  hang:{label:'Hold up the bell',seconds:3.2,sound:'bellLift',still:.85,lasts:true},
  wrist:{seconds:2.6,sound:'cord'},
  wick:{seconds:2.6,sound:'cord'},
  latch:{seconds:2.2,sound:'latch'},
  hook:{seconds:2.2,sound:'cord'},
  stamp:{seconds:.62},
  plank:{seconds:2.2,sound:'step'},
  // `still` is the pose reduced motion holds: a finger down, or Elias arrived.
  palm:{label:'Hold out your hand',seconds:5.6,sound:'rustle',still:.84},
  invite:{label:'Step aside',seconds:4,sound:'latch',still:1,lasts:true}
};

const ease=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
export const deedProgress=(deed)=>deed.pending?0:Math.min(1,Math.max(0,deed.t/DEEDS[deed.id].seconds));
export function shoreDeeds(beat,pages){
  if(beat.leadHome)return {0:'invite'};
  if(!beat.eastBank)return beat.deeds;
  const line=pages.indexOf(beat.lines[1]);
  return line>=0?{[line]:'palm'}:beat.deeds;
}
// Where the homecoming leaves them: the child off the path, Elias short of the door.
export const DOORSTEP={aside:[439.95,203.63],threshold:[440.4,202.3]};
export function inviteWalk(from,u){
  const k=ease(u,.24,.96),[x,y]=DOORSTEP.threshold;
  return {x:from.x+(x-from.x)*k,y:from.y+(y-from.y)*k};
}
// Elias goes down on one knee before either hand is taken.
export const palmKneel=(deed,gentle)=>deed?.id!=='palm'||deed.pending?0:gentle?1:ease(deedProgress(deed),0,.15);
// Reduced motion holds one readable pose from the press, with the result in place.
export const deedPose=(deed,gentle)=>deed.pending?0:gentle?DEEDS[deed.id].still||.62:deedProgress(deed);
// Cut on the transfer, keeping the bell in the same hand across shots.
export const atLintel=(d,gentle)=>d?.id==='hang'&&deedPose(d,gentle)>=.56;
// How far the hero is down on a knee.
export function deedKneel(deed,gentle){
  // Each new step restarts its clock, so only the first one kneels down.
  if(['striker','glass','knock'].includes(deed?.work))return gentle?1:deed.done?1-ease(deed.after,.38,.9):deed.later?1:ease(deed.t,0,.54);
  if(!deed||deed.pending||!['dig','stones','plank'].includes(deed.id))return 0;
  const u=deedPose(deed,gentle);
  return ease(u,0,.18)*(1-ease(u,.84,1));
}
// First light: the earth turns over under the player's hands, then the
// cairns rise one stone at a time.
export function graveState(step,deed,gentle){
  if(!deed||deed.id!=='dig'&&deed.id!=='stones')return {graves:step,cairn:1};
  const done=!deed.pending&&(gentle||deedProgress(deed)>=.8);
  if(deed.id==='dig')return {graves:done||!deed.pending&&deedProgress(deed)>=.5?step:step-1,cairn:1};
  return {graves:step,cairn:deed.pending?0:gentle?1:ease(deedProgress(deed),.12,.86)};
}
