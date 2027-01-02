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
  help:['Daniel','Daniel gives you his wedge. Red thread’s on the desk. “You can hold a door for a hundred people with a scrap that size.”','wedge'],
  warn:['Elena','Elena winds her scarf around your knee. “Two fingers under the bandage. Good.”','scarf'],
  search:['Amelia','Under the ledger! This brass pin fits the cellar hinge.','pin'],
  freeze:['Lily','Lily slips her mitten over your hand. “Trust me.” She takes the first step with you.','mitten']
};

export const decisionHint = 'Help Elias, warn someone, search the desk or stand still by the door.';

export function chooseResponse(h,f,choice){
  const [name,text,item]=responses[choice];
  const memory=h.mem;
  if(memory.response)return;
  memory.response=choice;
  memory.escapeItem=item;
  if(choice==='help')memory.thread=1;
  gainTrust(f,name);
  return [name,text];
}

export function gainTrust(f,name){
  const trust=f.dawn.trust??={};
  const previous=Number(trust[name]);
  trust[name]=(Number.isSafeInteger(previous)&&previous>0?previous:0)+1;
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

// The cord, window and farewell share a checkpoint across two chapters.
// Only repair progress backed by a later action. Never infer a promise,
// a witness, or how the player chose to keep the thread.
export function restoreBreach(f){
  if(f.step!==1&&f.step!==2)return;
  // Old slots can have a named farewell but no interactive escape.
  // Recover the page without writing a memory of pulling the thread.
  const h=f.household??{};
  if(f.dawn&&typeof f.dawn.sillReply!=='boolean')delete f.dawn.sillReply;
  if(witnessFor(h.response))h.escapeItem=responses[h.response][2];
  else delete h.response;
  if(Object.hasOwn(h,'thread')){
    const n=Number(h.thread);
    if(Number.isInteger(n)&&n>=1&&n<=3)h.thread=n;
    else delete h.thread;
  }
  if(f.step===1){
    // A promise can survive a partial save without the latch. Rebuild
    // that next action only after the binding, never from a preview.
    if(h.escape!=='open'&&h.escape!=='latched')delete h.escape;
    if(h.held||h.escape)h.thread=3;
    if(h.thread===3&&(f.promise==='light'||f.promise==='home'))h.escape??='latched';
    if(h.escape&&h.response)h.held=true;
    if(h.thread||h.response){
      (f.seen??={}).measure=true;
      delete f.supperWalk;
      delete f.line;delete f.interlude;delete f.dialogueStop;
    }
    return;
  }
  // The same page number in the main scene is a promise to Elias.
  // A saved pull establishes the outdoor checkpoint even without its flag.
  if(h.escape==null&&(h.tug===true||h.slack===true))h.escape='outside';
  if(h.escape==='outside'&&(f.seen?.farewell||f.dialogueStop==='farewell'))h.escape='safe';
  if(h.escape==='safe')h.tug=h.slack=true;
  if(f.seen?.farewell){
    delete f.line;delete f.interlude;delete f.dialogueStop;
    return;
  }
  if(f.dialogueStop==='farewell'||(h.escape==='safe'&&f.line!=null)){
    f.interlude=true;f.dialogueStop='farewell';
    f.line=Number.isInteger(f.line)&&f.line>=0&&f.line<=2?f.line:0;
  }else if(h.escape==='outside'||h.escape==='safe'){
    if(h.slack)h.tug=true;
    // An interrupted pull has no dialogue page. Let the player finish the
    // signal or look back again instead of replaying the cellar collapse.
    if(h.escape==='safe')h.escape='outside';
    delete f.line;delete f.interlude;delete f.dialogueStop;
  }
}
