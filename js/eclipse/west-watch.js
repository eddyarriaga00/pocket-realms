// The order of these slots is part of the save. A bit is earned by a defeat,
// never by a despawn, crossing a floor, or the enemy list becoming empty.
const choir=[['shade','shade','shade','shade'],['shade','shade','shade','wolf','wolf'],['conductor']];
const noon=[['slime','slime','slime','slime'],['wolf','wolf','wolf','slime','slime'],['wolf','wolf','wolf','shade','shade']];
const ash=[['ember','ember','ember','ember'],['boar','boar','ember','ember'],['boar','boar','boar','shade','shade']];
const first=[['wolf','shade','shade','wolf'],['boar','shade','boar'],['shade','wolf','wolf','shade']];
const echo=[['shade','shade','shade'],['wolf','boar','boar','wolf'],['shade','boar','shade','boar','shade']];
export function watchRoster(id,round){
  return (id==='s8'?choir:id==='s18'?ash:id==='s38'?first:id==='glassEcho'?echo:noon)[round];
}
export function restoreWatch(id,entry){
  const wave=entry?.watch;
  const round=Number.isInteger(wave?.round)&&wave.round>=0&&wave.round<3?wave.round:0;
  const all=(1<<watchRoster(id,round).length)-1;
  const mask=Number.isInteger(wave?.mask)&&wave.mask>=0&&wave.mask<all?wave.mask:0;
  return {round,mask};
}
export function recordDefeat(id,wave,index){
  const slots=watchRoster(id,wave.round);
  if(!Number.isInteger(index)||index<0||index>=slots.length||wave.mask&(1<<index))return false;
  wave.mask|=1<<index;
  if(wave.mask!==(1<<slots.length)-1)return false;
  wave.round++;
  wave.mask=0;
  return true;
}
