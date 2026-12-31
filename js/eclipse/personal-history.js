// Keep the actual script in the lazy dialog module. Only stable choice indices travel in saves.
export function advice(f,name){
  return f?.conversations?.[name]?.advice;
}
export function personalTerms(f,name,base){
  const a=advice(f,name);
  return base<0||!a?.favor?base:base+1;
}
// The question asked on the first ride, not the later flour-map choice.
export function shoreQuestion(f){
  if(!f?.campaign||f.edition!==1||f.mode==='hardcore'||f.done||!f.dawn||f.step!==5||f.age!==12)return;
  const answer=f.child?.said?.shore;
  if(answer==='ears'||answer==='boat')return answer;
}
export function signal(f){
  const a=advice(f,'Elias');
  return a?.choice===0?'rope':a?.choice===1?'lamp':null;
}
export function rememberedSignal(f){
  const sign=signal(f);
  if(!sign)return;
  if(f.seen?.watch===sign)return sign==='rope'?
    'You feel the child’s two small pulls again. This time you were on the other end. “We both made it, Elias.”':
    'You see the child lifting the lamp as high as it would go. “I kept it lit, Elias. All the way home.”';
  return sign==='rope'?'You leave a little slack for the second pull, as he taught you. “I made it, Elias.”':
    'You raise the hall lamp high enough to shine out over the road. “You can see me from there, can’t you?”';
}

// Only a recorded answer on the seventh birthday can call back to the porch.
// Late starts still have the memory of making tea before the breach.
export function washhouseMemory(f){
  if(!f?.campaign||f.edition!==1||f.mode==='hardcore'||!f.dawn||f.done||f.away||
      f.age!==12||f.step!==9||f.interlude||!f.seen?.safeRoad)return '';
  const evening=f.child?.said?.evening;
  return evening==='hand'||evening==='light'?evening:'kettle';
}
