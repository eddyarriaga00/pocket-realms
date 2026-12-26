// Read time advances with visible gameplay. Metres, heading and progress
// counters can change while reading without starting a new instruction.
export function objectiveHud(card){
  let key='', elapsed=0, duration=0, phase='';
  function show(next){
    if(next===phase)return;
    phase=next;
    card.classList.toggle('brief',phase==='compact');
    card.classList.toggle('folding',phase==='fading');
  }
  function replay(){
    if(!key)return;
    elapsed=0;
    show('full');
  }
  function update(next,hint){
    if(next===key)return;
    key=next;
    card.classList.toggle('adaptive',!!key);
    if(!key){show('');return}
    const words=hint.trim().split(/\s+/).length;
    duration=Math.max(7,2+words/3);
    replay();
  }
  function tick(dt,long,hidden){
    if(!key||phase==='compact'||hidden)return;
    elapsed+=dt;
    const remaining=duration*(long?2:1)-elapsed;
    show(remaining<=0?'compact':remaining<=.5?'fading':'full');
  }
  return {update,replay,tick,get phase(){return phase}};
}
