// A rock shelter west of the old road. Tiles; nothing here owns the story cursor.
import {walkPoint} from './meadow-layout.js';
import {woodWorld,brokenRoad} from './woodland.js';

export const hollow={x:421,z:233};
export const hollowTrail=[[439.4,232.2],[433,230.4],[429.5,238.8],[421,236.7]];
const box=(x,z,w,d,h)=>({x:hollow.x+x,z:hollow.z+z,w,d,h});
export const hollowBounds=[
  box(0,-1.65,1.9,.35,1.7), // back
  box(-1.82,-.2,.38,1.25,1.55), box(1.82,-.2,.38,1.25,1.55), // sides
  box(-1.45,1.25,.55,.3,1.35), box(1.45,1.25,.55,.3,1.35), // the mouth
  box(-.82,-1.02,.58,.28,.45), // rope bed
  box(3.05,2.2,.55,.55,4.6) // standing stone, on the flat below the crag
];
const trail=Array.from({length:97},(_,i)=>walkPoint(hollowTrail,i/96));
trail.push(...Array.from({length:13},(_,i)=>[hollow.x,hollow.z+i*.31]));
// Grass and clutter query the same narrow strip thousands of times on load.
// Bucket trail samples once, with room for the largest tree clearance.
const cells=new Map();
for(const point of trail){
  const [x,z]=point;
  for(let i=Math.floor(x-1.3);i<=x+1.3;i++)for(let j=Math.floor(z-1.3);j<=z+1.3;j++){
    const key=i+512*j;
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(point);
  }
}
const far=(x,z)=>x<417||x>441||z<229||z>240;

export function hollowSolid(x,z,r){
  if(far(x,z))return false;
  for(const b of hollowBounds)if(Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r)return true;
  return false;
}
export function hollowPath(x,z,r=.45){
  if(far(x,z))return false;
  if(Math.abs(x-hollow.x)<2.3&&Math.abs(z-hollow.z+.2)<1.9)return true;
  const local=r>1.3?trail:cells.get(Math.floor(x)+512*Math.floor(z));
  if(!local)return false;
  for(const [u,v] of local)if((x-u)**2+(z-v)**2<r*r)return true;
  return false;
}
export function hollowClutter(o){
  const x=o.x/16,z=o.y/16,tree=o.type==='tree';
  if(far(x,z)||!tree&&o.type!=='rock'&&o.type!=='bush')return false;
  // The wide pocket in front keeps the mouth in view.
  if(Math.abs(x-hollow.x-.5)<(tree?4.3:3.3)&&z>hollow.z-(tree?3.2:2.6)&&z<hollow.z+(tree?5.6:3.6))return true;
  return hollowPath(x,z,tree?1.3:.62);
}

// No new hostiles by the shelter. Existing chases and fights carry on.
export const quietHollow=(f,x,z)=>!!f?.away&&woodWorld(f)&&Math.hypot(x-hollow.x,z-hollow.z)<6;
const inside=(x,z)=>Math.abs(x-hollow.x)<1.44&&z>hollow.z-1.35&&z<hollow.z+1.1;
const seen=f=>f?.hollow?.seen===1||f?.hollow?.seen===2?f.hollow.seen:0;

// before: untouched. shaken: the road is broken. lit: someone tended it since.
export function hollowMood(f){
  return !f||!brokenRoad(f)?'before':seen(f)===2?'lit':'shaken';
}
export function hollowState(f){
  return {found:seen(f)>0,mood:hollowMood(f)};
}
export const underHollow=(f,x,z)=>inside(x,z)&&woodWorld(f)&&seen(f)>0;
export function hollowAction(f,x,z){
  if(!inside(x,z)||!woodWorld(f)||!f.away)return;
  const n=seen(f);
  if(brokenRoad(f)){if(n!==2)return {k:'Light',sub:'Cold lamp',hollow:'light'}}
  else if(!n)return {k:'Inspect',sub:'Rope bed',hollow:'look'};
}
export function cupTaken(f){
  const at=f.errands?.thread;
  return at==='cup'||at==='shared'||at==='rested';
}
export function workHollow(f,x,z,job){
  if(hollowAction(f,x,z)?.hollow!==job)return;
  const n=seen(f);
  f.hollow={seen:job==='light'?2:1};
  if(cupTaken(f))return {line:'Ash covers the ring the clean cup left. I sweep the shelf and light the lamp beside the stained cup.'};
  if(job==='look')return {line:'A bed woven from ferry rope. The knots are a handspan apart, just how Elias taught me. Two cups. Only one has a tea stain.'};
  return {line:n?'The second cup has fallen. I set it beside the first and light the lamp. Someone may need a dry place.':
    'Ash lies on a bed of old ferry rope. I know those knots. Elias taught me. I set the fallen cup on the shelf and light the lamp.'};
}
export function hollowNote(f){
  const n=seen(f);
  if(n===2&&cupTaken(f))return 'One tea-stained cup sits beside the lamp I lit at the Listening Rock.';
  if(n===2)return 'The lamp is lit in the rock west of the old road. Two cups stand side by side.';
  if(n&&brokenRoad(f))return 'I found a rope bed in the rock west of the old road. After all that shaking, I should look in on it.';
  if(n)return 'Someone kept watch in the rock west of the old road. They knot cord the way Elias does.';
}
