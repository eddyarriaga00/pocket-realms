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
// Where the homecoming leaves them: the child off the path, Elias on the mat short of the door.
export const DOORSTEP={aside:[439.95,203.63],threshold:[440.45,201.92]};
// Footfalls for the walk home: where each boot is, where it came from and is going.
const boot=()=>({x:0,y:0,yaw:0,x0:0,y0:0,x1:0,y1:0,s:0});
export const footfalls=()=>({x:0,y:0,yaw:0,L:boot(),R:boot()});
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function stance(f,side,x,y,yaw){
  const w=side==='L'?.085:-.085;
  f.x=f.x0=f.x1=x+Math.cos(yaw)*w;f.y=f.y0=f.y1=y-Math.sin(yaw)*w;f.yaw=yaw;f.s=0;
}
const aim=boot();
// `s` is the raw time through a step. The boot lifts first, then travels.
function stride(f,side,x,y,yaw,u,a,b){
  if(u<=a)return;
  stance(aim,side,x,y,yaw);
  const k=ease(u,a+(b-a)*.18,b);
  f.x1=aim.x;f.y1=aim.y;f.s=Math.min(1,(u-a)/(b-a));
  f.x=f.x0+(aim.x-f.x0)*k;f.y=f.y0+(aim.y-f.y0)*k;f.yaw=turn(f.yaw,yaw,k);
  if(u>=b){f.x0=f.x1;f.y0=f.y1;f.s=0}
}
// The hips sit between the boots and lean over whichever one is bearing.
function settle(out){
  const {L,R}=out,lean=Math.sin(Math.PI*L.s)**2-Math.sin(Math.PI*R.s)**2;
  out.x=(L.x+R.x)/2+(R.x-L.x)*.16*lean;out.y=(L.y+R.y)/2+(R.y-L.y)*.16*lean;
  out.yaw=turn(L.yaw,R.yaw,.5);
  return out;
}
// One boot to a tread: the depths of the four porch stones, then the mat.
const TREADS=[203.37,203.01,202.65,202.28,DOORSTEP.threshold[1],DOORSTEP.threshold[1]];
const walk=footfalls();
export function inviteWalk(from,u,out=walk){
  const [x,y]=DOORSTEP.threshold,[ax,ay]=DOORSTEP.aside;
  const first=Math.atan2(ax-from.x,ay-from.y),climb=Math.atan2(x-from.x,y-from.y),back=Math.atan2(ax-x,ay-y);
  stance(out.L,'L',from.x,from.y,first);stance(out.R,'R',from.x,from.y,first);
  for(let i=0;i<TREADS.length;i++){
    const a=.08+i*.12,k=Math.min(1,(i+1)/5),side=i%2?'L':'R';
    stride(out[side],side,from.x+(x-from.x)*k,TREADS[i],climb,u,a,a+.12);
  }
  // Three small steps bring him round. Halving the turn keeps the boots apart.
  const half=turn(climb,back,.5);
  stride(out.L,'L',x,y,half,u,.8,.866);stride(out.R,'R',x,y,back,u,.866,.933);
  stride(out.L,'L',x,y,back,u,.933,1);
  return settle(out);
}
// The child gives up the middle of the path, one boot and then the other.
export function asideSteps(from,yaw,u,out){
  const [x,y]=DOORSTEP.aside;
  stance(out.L,'L',from.x,from.y,yaw);stance(out.R,'R',from.x,from.y,yaw);
  stride(out.R,'R',x,y,1.65,u,.02,.16);stride(out.L,'L',x,y,1.65,u,.16,.3);
  return settle(out);
}
// One unbroken move from the path to the side of the porch, where both faces read.
export function homecomingShot(out,u,near,wide){
  const k=ease(u,.1,.95);
  out.at.x=440.5-(wide?.2:.3)*k;out.at.y=203.05-.35*k;
  out.yaw=-.1+.98*k;out.pitch=.17-.03*k;
  out.y=(wide?.82:.7)+(wide?.64:.66)*ease(u,.1,.8);
  out.dist=(wide?3.45:3.8)+(wide?.15:.4)*k-(wide?.22:.12)*near;
  return out;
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
