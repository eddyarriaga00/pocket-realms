// Narrated actions the player performs in the world. A save never stores the
// motion: a reload on the same page simply offers the action again.
export const DEEDS={
  bell:{label:'Take the bell',seconds:2.4,sound:'bellLift'},
  child:{label:'Open your coat for him',seconds:2.8,sound:'rustle'},
  dig:{label:'Dig with the flat stone',seconds:3.2,sound:'chop'},
  stones:{label:'Set the stones',seconds:3.4,sound:'chop'},
  // What it leaves behind stays in view on later pages.
  hang:{label:'Hold up the bell',seconds:3.2,sound:'bellLift',still:.85,lasts:true},
  wrist:{seconds:2.6,sound:'cord'},
  wick:{seconds:2.6,sound:'cord'},
  latch:{seconds:2.2,sound:'latch'},
  hook:{seconds:2.2,sound:'cord'},
  stamp:{seconds:.62},
  plank:{seconds:2.2,sound:'step'}
};

const ease=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
export const deedProgress=(deed)=>deed.pending?0:Math.min(1,Math.max(0,deed.t/DEEDS[deed.id].seconds));
// Reduced motion holds one readable pose from the press, with the result in place.
export const deedPose=(deed,gentle)=>deed.pending?0:gentle?DEEDS[deed.id].still||.62:deedProgress(deed);
// Cut on the transfer, keeping the bell in the same hand across shots.
export const atLintel=(d,gentle)=>d?.id==='hang'&&deedPose(d,gentle)>=.56;
// How far the hero is down on a knee.
export function deedKneel(deed,gentle){
  if(deed?.work==='striker')return gentle?1:ease(deed.t,0,.54)*(deed.done?1-ease(deed.after,.38,.9):1);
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
