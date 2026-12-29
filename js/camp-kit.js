// Field-kit pieces go back into the pack with their fuel, and count only once.
const REACH=40, FUEL=100;
export function placedNearby({x,y},fires,walls,bed){
  const best={};
  function consider(id,o){
    if(!o||o.gone)return;
    const d=Math.hypot(o.x-x,o.y-4-y);
    if(d<REACH && (!best[id]||d<best[id].d))best[id]={id,o,d};
  }
  consider('bed',bed);
  for(const f of fires)consider('fire',f);
  for(const w of walls){
    const id=w.piece||'wall';
    if(id==='wall'||id==='floor'||id==='chest')consider(id,w);
  }
  return Object.values(best).sort((a,b)=>a.d-b.d);
}
export const holdsItems=o=>Object.values(o.inv||{}).some(n=>n>0);
// A tap names the exact piece it was drawn for, not whatever stands there now.
const ids=new WeakMap();
let serial=0;
export function spot(o){
  if(!ids.has(o))ids.set(o,String(++serial));
  return ids.get(o);
}

// Fires the cap returns (`spare`) wait until the hand-packed and fresh ones are used.
export function repack(stats,id,o,spare=false){
  const kit=stats.campKit||={};
  kit[id]=(Number(kit[id])||0)+1;
  if(id==='fire'){
    const key=spare?'campSpare':'campFuel';
    (Array.isArray(stats[key])?stats[key]:(stats[key]=[])).push(Math.max(0,Math.min(FUEL,o.fuel)));
  }else if(id!=='bed'){
    const back=stats.campBack||={};
    back[id]=(Number(back[id])||0)+1;
  }
  o.gone=true;o.solid=false;
}
export function unpackFuel(stats){
  const held=stats.campFuel?.length?stats.campFuel:
    stats.campSpare?.length>=(stats.campKit?.fire||0)?stats.campSpare:null;
  const fuel=held?.pop?.();
  return Number.isFinite(fuel)?Math.max(0,Math.min(FUEL,fuel)):FUEL;
}
export function placedBefore(stats,id){
  if(!(stats.campBack?.[id]>0))return false;
  stats.campBack[id]--;
  return true;
}
