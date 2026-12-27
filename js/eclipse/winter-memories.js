// Read existing progress, never infer a choice from inventory. Eating a roll
// or drinking the last dose must not erase what happened at the lamp.
function finished(f,count){
  const n=Number(f?.winter?.index);
  return f?.campaign&&f.edition===1&&f.mode!=='hardcore'&&Number.isInteger(n)&&n>=count&&n<=10;
}
export function deskGift(f){
  const gift=f?.winter?.gift;
  return finished(f,8)&&(gift==='share'||gift==='both')?gift:null;
}
export function winterLine(f,id,speaker,text){
  if(!f?.winter)return text;
  if(id==='boundary'&&speaker==='Leo'&&finished(f,3))
    return 'Leo taps the stone. Ice, amber, ice. “That means come home, right? If I get lost outside the gate, will you come get me?”';
  if(id==='shelter'&&speaker==='Daniel'&&finished(f,8))
    return (f.seen?.guyRope?'“Hold that line up high.':'“Kept that spare coil for you.')+
      ' How do we keep the rain off their blankets?” You remember the child’s coat drying under the eaves.';
  if(id==='fever'&&speaker==='Lily'&&finished(f,2))
    return '“That’s the fourth time he’s told me that joke. He usually waits for me to laugh.” Lily lays a cool cloth on his forehead. “Could you make some of your fever tea?”';
  if(id==='remedy'&&speaker==='Elena'&&finished(f,2))
    return '“Medicine takes more care than fever tea. One spoonful at the first bell. Wait two more bells before the next spoonful. Which bell is that?”';
  if(id==='safeRoad'&&speaker==='The fork'&&finished(f,10))
    return 'Lily and Leo wait with the handcart. You ease Daniel onto the blankets. Amelia takes the other handle. “We saw a lamp from the bend. I hoped it was you.”';
  if(id==='rescueHome'&&speaker==='You'&&finished(f,10))
    return f.dawn?text+' Through the trees, the wick you twisted is still burning.':
      '“Elias taught me. See that light? I put fresh oil in it. Get Daniel that far and I’ll take you home.”';
  if(id==='supper'&&f.line===1&&speaker==='Amelia'&&finished(f,8)){
    if(deskGift(f)==='share')return text+' She splits a roll. “Crumbs stay on your side.”';
    if(deskGift(f)==='both')return text+' Two honey rolls sit by your book, just like the ones at the lamp.';
  }
  return text;
}
export function winterMemories(f){
  const notes=[];
  if(finished(f,2))notes.push('Elias’s fever tea. Root first, water next, fire last.');
  if(finished(f,3))notes.push('Someone answered the welcome bell. Ice, amber, ice.');
  if(finished(f,8))notes.push('I mended the little coat and left it under the two suns.');
  if(finished(f,10))notes.push('I made lamp oil for the next traveller. Two sets of tracks led home.');
  return notes;
}
export const brothTip=f=>finished(f,2)?
  '“You made fever tea? These leaves are different. Rinse off the soil, bruise the leaves and stir them in off the heat.”':'';

export function winterReply(f){
  const answer=f.child?.said?.lamp;
  switch(f.winter.index){
    case 3:return ['A bell for the living',answer==='far'?
      '“Nobody ever comes this far.” I said that to Elias. Listen. Someone’s answering.':
      'Ice. Amber. Ice. Someone beyond the trees knows our welcome.'];
    case 6:return ['Two suns','I only painted one sun. Someone came back while I was gone.'];
    case 10:return ['Keep a light',answer==='why'?
      'I asked if monsters could see our light. I never asked who else might need it.':
      'The big steps slow to match the little ones. Elias used to do that.'];
  }
}
