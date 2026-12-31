// Only field supplies live here. Elias's wrist thread and the measuring
// lesson never enter the recipe. One bundle makes one reusable field slot.
export const trap={x:443.55,z:226.95};
const bridgeNeedsCord=f=>!f.boardBound&&!f.birds?.fisher&&f.rescue!=='bridge';
export const catchReady=(f,day)=>!!f.trapMended&&day>(f.trapDay??-1);
export function cordHint(f){
  if(f.trapMended&&!bridgeNeedsCord(f))return 'A spare length of reed cord. The trap is sound.';
  if(!bridgeNeedsCord(f))return 'Use it on the split fish trap east of the south bridge post.';
  if(f.trapMended)return 'Use it on the loose board at the south end of the bridge.';
  return 'One length binds the bridge or mends the fish trap. Cut more reeds at the trap.';
}
export function bankAction(f,x,z,day){
  if(!f?.campaign||f.done||Math.abs(x-trap.x)>1.95||Math.abs(z-trap.z)>1.95||
    (x-trap.x)**2+(z-trap.z)**2>1.95**2)return;
  if(!f.trapSeen)return {k:'Inspect',sub:'Fish trap',bank:'inspect'};
  if(catchReady(f,day))return {k:'Lift',sub:'Fish trap',bank:'fish'};
  if(f.fieldCord)return f.trapMended?null:{k:'Mend',sub:'Use 1 cord',bank:'mend'};
  if(f.reedBundle)return {k:'Braid',sub:'Reed cord',bank:'braid'};
  if(!f.trapMended||bridgeNeedsCord(f))return {k:'Cut reeds',sub:'Riverbank',bank:'cut'};
}
export function braid(f){
  if(!f.reedBundle||f.fieldCord)return;
  delete f.reedBundle;f.fieldCord=1;
  return cordHint(f);
}
export function workBank(f,x,z,day,job){
  if(!job||bankAction(f,x,z,day)?.bank!==job)return;
  switch(job){
    case 'inspect':
      f.trapSeen=true;
      return {line:'A split hoop. Three green stems will make a cord. The reed cutter left a knife in the stump.'};
    case 'cut':
      f.reedBundle=1;
      return {line:'Three stems. Braid here or later in your pack.'};
    case 'braid':return {line:braid(f),craft:true};
    case 'mend':
      delete f.fieldCord;f.trapMended=true;
      return {line:'The hoop holds. A silver tail beats against the wicker.',xp:8};
    case 'fish':
      f.trapDay=day;
      return {line:'One river fish. Grill it at a campfire. Check back tomorrow.',fish:1};
  }
}
export function bankNote(f){
  if(!f.trapSeen)return;
  if(f.reedBundle)return 'Three stems in my pack. I can braid them by hand.';
  if(f.fieldCord)return cordHint(f);
  if(f.trapMended)return 'One fish a day in the trap east of the bridge, on the south bank.';
  return 'The fish trap on the south bank needs a new hoop. Cut reeds beside it.';
}
export function bridgeMemory(f,fallback){
  if(!f.boardBound||f.rescue==='bridge')return fallback;
  if(f.cutterCrossed)return 'You tap the plank with your heel. Muddy boot prints cross the spot you fixed. The reed cutter still uses this bridge.';
  if(f.boundAge===7)return 'You test the plank with your heel. The knot you tied when you were seven still holds it tight.';
  return 'You test the binding with your heel. All you hear is the rustle of reeds.';
}

// The cutter travels one continuous path. Choose the branch at the bank,
// so tying the board never teleports a walker or sends them into the stream.
const stops=[[440.55,204.3,3],[440.55,220.9,1],[437.45,221.45,4],
             [440.55,227.55,0],[442.55,227.9,4]];
export function cutterStep(entry,f,dt){
  const p=entry.pose;
  const broken=f.rescue==='bridge';
  if(entry.road!==f||entry.broken!==broken){
    entry.broken=broken;entry.from=null;
    entry.road=f;entry.target=1;entry.wait=0;
    p.x=440.55;p.z=214.7;p.yaw=0;entry.greeted=false;entry.line=0;
  }
  if(dt<=0){p.resting=true;return}
  if(entry.wait>0){
    entry.wait-=dt;p.resting=true;return;
  }
  const i=entry.target,stop=stops[i];
  const dx=stop[0]-p.x,dz=stop[1]-p.z,d=Math.hypot(dx,dz);
  const step=dt*.89;
  p.resting=false;
  if(d>0)p.yaw=Math.atan2(dx,dz);
  if(d>step){p.x+=dx*step/d;p.z+=dz*step/d;return}
  p.x=stop[0];p.z=stop[1];entry.wait=stop[2];
  const previous=entry.from;
  entry.from=i;
  if(i===1){
    const safe=f.boardBound&&!broken;
    if(previous===0||previous==null)entry.target=safe?3:2;
    else entry.target=previous===2&&safe?3:0;
  }
  else if(i===3)entry.target=previous===4?1:4;
  else entry.target=i===4?3:1;
  return i===3&&previous===1&&!f.cutterCrossed;
}
