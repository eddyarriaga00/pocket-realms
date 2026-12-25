// Local stations in the keeper's cottage. Keep the passage down the middle clear.
export const stations = {
  Elena:[[5.9,6.25,-1.8,6,'fold'],[4.45,6.32,3.14,6,'count']],
  Daniel:[[5.25,3.3,0,6,'sort'],[4.1,3.4,0,5,'count']],
  Lily:[[2.42,6.7,-1.57,5,'count'],[2.52,7.62,-1.57,5,'fold']],
  Leo:[[9.37,3.6,0,4,'sort'],[10.62,3.6,0,5,'count']],
  Amelia:[[10.82,6.56,0,5,'write'],[9.64,6.55,0,5,'sort']]
};

export const familyLines = {
  Elena:'Give me your wet coat. No, leave the fish in the pocket. I’ll hang it where you can see it.',
  Daniel:'A nail works loose, you hear it once a step. That sound comes twice.',
  Lily:'There’s a dry rag on the shelf. I saved it for your knee.',
  Leo:'I was going to scare you when you came in. Then something knocked back.',
  Amelia:'The letters on the cellar door are backwards. Look at them in the water.'
};

const responses = {
  help:['Daniel','Take this wedge. I’ll get them outside. You and Elias hold the boards together.','wedge'],
  warn:['Elena','Lily, take Leo. Daniel, the south door. Here, tie my scarf round that knee.','scarf'],
  search:['Amelia','The brass pin under the ledger fits the window latch. Keep it. I’ll find the others.','pin'],
  freeze:['Lily','I can’t move either. Count with me. One, two. Now one foot. You can have my mitten.','mitten']
};

export const decisionHint = 'Help Elias, warn someone, search the desk or stand still by the door.';

export function chooseResponse(h,f,choice){
  const [name,text,item]=responses[choice];
  const memory=h.mem;
  if(memory.response)return;
  memory.response=choice;
  memory.escapeItem=item;
  if(choice==='help')memory.thread=1;
  const trust=f.dawn.trust??={};
  trust[name]=(trust[name]||0)+1;
  return [name,text];
}

export const escapeLine = {
  wedge:'Daniel’s wedge takes your weight. The cellar door holds for one more breath.',
  scarf:'The scarf holds your knee steady. You lean into the door until the last footstep passes.',
  pin:'The brass pin slips into the hinge. For a moment the thing below cannot lift the door.',
  mitten:'You press Lily’s mitten against the hot wood. One, two. The door settles under your hands.'
};

// The person who got the child moving comes back to the lamp.
export const aftershock = {
  help:'“Your wedge split right down the grain. Held till the last of us was through.”',
  warn:'“I heard you call through the floor. Five of us are here because you did.”',
  search:'“Five out the door. One through the window. I counted twice.”',
  freeze:'“Look at me. One, two. We can stay here till you’re ready for three.”'
};
export const witnessFor=choice=>Object.hasOwn(responses,choice)?responses[choice][0]:null;
