// What Elias did while carrying the baby home, and what he later makes of it.
// Missing fields mean an older save: never guess them.
const live=f=>f?.campaign&&f.edition===1&&!f.done&&f.mode!=='hardcore';

// Only a run watched from the handover can prove he never threw the bell.
export function startCarry(c,marker){if(!marker)c.carry={threw:false}}
// Keep finished legs only. A leg lost to a reload or a death is played again.
export function keepCarry(c,threw){if(c.carry?.threw===false&&threw)c.carry.threw=true}
export function endCarry(c){
  if(typeof c.carry?.threw!=='boolean')return;
  (c.said??={}).carry=c.carry.threw?'bell':'quiet';
  delete c.carry;
}

const carried={
  bell:'“I made your bell ring deep in the trees. The hunter stopped to listen. If you’re cornered, send your voice where you aren’t.”',
  quiet:'“All the way to the cottage, I let the bell hang quiet. If you’re cornered, go still. Take one good breath before you move.”'
};
const bolted={
  river:'“At our door it spoke in your father’s voice. I sent the sound of the bell downriver. It followed.”',
  still:'“At our door it spoke in your father’s voice. I held the bolt till morning and never answered.”'
};
// Treat malformed fields like missing history, even arrays that coerce to an answer.
const known=(options,key)=>typeof key==='string'&&Object.hasOwn(options,key);
export function nightTale(f){
  const said=f?.child?.said;
  if(!live(f)||!said)return [];
  const told=[];
  if(known(carried,said.carry))told.push(carried[said.carry]);
  if(known(bolted,said.door))told.push(bolted[said.door]);
  if(!told.length)return [];
  told[0]='“You won’t remember that night. '+told[0].slice(1);
  return told.map(line=>['kitchen','Elias',line]);
}

export function breachWarning(f){
  if(!live(f)||!f.dawn)return '';
  const door=f.child?.said?.door;
  return door==='river'?'I fooled it with a bell once. If it calls in my voice, keep running.':
    door==='still'?'It used your father’s voice once. If it uses mine, don’t answer. Run.':'';
}

// The age-twelve wolf. The lesson only exists if the supper was heard to the end.
export function rememberedTrick(f){
  const said=f?.child?.said;
  if(!live(f)||!f.dawn||f.age!==12||f.step!==7||said?.toldNight!==true)return null;
  return known(carried,said.carry)?said.carry:null;
}
export const roadTrick=f=>f?.away?null:rememberedTrick(f);
export const trickName={bell:'Call away',quiet:'Go still'};
export const trickCue={
  bell:'Elias said to throw my voice. I can fool it once.',
  quiet:'Just like Elias taught me. Go still. Catch my breath.'
};
// Once per wolf. A reload restores the whole fight, including this.
export function useTrick(kind,wolf,player){
  if((kind!=='bell'&&kind!=='quiet')||wolf.dead||wolf.tricked)return false;
  wolf.tricked=true;
  wolf.kx=wolf.ky=0;
  if(kind==='bell'){
    // Stopped dead, looking the other way: an opening to strike.
    // Stun pauses the state timer. Running both would double the opening.
    wolf.state='recover';wolf.st=0;wolf.stun=Math.max(wolf.stun||0,2.6);
    wolf.listenUntil=wolf.t+2.6;
    // Fix the sound in the trees so circling the wolf cannot spin it.
    wolf.listenYaw=Math.atan2(wolf.x-player.x,wolf.y-player.y)+.43;
    wolf.face=player.x<wolf.x?1:-1;
  }else{
    // It keeps circling but will not lunge: room to breathe or heal.
    wolf.state='stalk';wolf.st=4;wolf.scentUntil=wolf.t+4;
    // Search where the child went still, even if they slip away.
    wolf.scentX=player.x;wolf.scentY=player.y;
    wolf.scentAngle=Math.atan2(wolf.y-player.y,wolf.x-player.x);
    player.stam=100;
  }
  return true;
}
