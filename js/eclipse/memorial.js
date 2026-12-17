// Keep a small local roll of the fallen independent of the three reusable slots.
export const rollKey='pocketrealms.eclipse.memorials';
export function roll(){
  try{
    const records=JSON.parse(localStorage.getItem(rollKey));
    return Array.isArray(records)?records.filter(r=>r?.id&&r.name):[];
  }catch{return []}
}
export function remember(record,vault){
  const all=roll();
  if(!all.some(r=>r.id===record.id)){
    localStorage.setItem(rollKey,JSON.stringify([record,...all]));
    vault.mirror(rollKey,true);
  }
}
export function tombstone(record){
  return {v:3,memorial:record,name:record.name,look:{avatar:record.avatar},
    stats:{lostForest:{campaign:true,age:record.age,mode:'hardcore',runId:record.id,done:record.college}}};
}
export function recordedSave(d){
  const f=d?.stats?.lostForest;
  if(!d?.memorial&&f?.mode==='hardcore'&&f.runId){
    const record=roll().find(r=>r.id===f.runId);
    if(record)return tombstone(record);
  }
  return d;
}
