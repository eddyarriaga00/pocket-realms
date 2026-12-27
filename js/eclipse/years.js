// A saved fragment keeps its original age until the last answer is committed.
const years = [
  {
    id:'cuffs', age:12, x:414.5, z:196.5, verb:'Fit', title:'Room to grow',
    hint:'Choose Fit outside the washhouse. Lily is letting out the cuffs of your old coat.',
    lines:[
      ['stairs','Elena','“Hold your arms out. Look here. Three rows of green, and he never used the same thread twice.”'],
      ['knot','Lily','“Elias left you three inches.” She smiles. “I could let one out now. Want me to hide the old holes?”']
    ],
    choices:[['green','Keep the green stitches'],['blue','Sew a blue border']]
  },
  {
    id:'handle', age:13, x:418.2, z:196.5, verb:'Mend', title:'A handle for two',
    hint:'Meet Daniel at the red post east of home. Choose Mend to fix the bucket handle.',
    lines:[
      ['desk','The next winter','The grip splits on the way home. You lift the pail onto Daniel’s bench. Last winter you had to ask him to do it.'],
      ['desk','Daniel','“Try my rasp. See those grooves? Your fingers wore them into the wood.” Leo lays his hand in them. A perfect fit.']
    ],
    choices:[['pair','Carve a second grip for Leo'],['wrap','Wrap the split wood with Daniel']]
  },
  {
    id:'shadowMark', age:14, x:415, z:205.5, verb:'Trace', title:'A line in the stone',
    hint:'Go south to the well. Choose Trace beside Amelia to follow the ward marks.',
    lines:[
      ['river','The following summer','You cross the paving in eight strides. It used to take ten. Your scar prickles as the bucket passes the last stone.'],
      ['model','Amelia','“Stand still. Your shadow crossed the ward. Your feet haven’t moved.” Amelia reaches for her chalk. “Where did it stop?”']
    ],
    choices:[['chalk','Chalk the edge with Amelia'],['leo','Call Leo back from the edge']]
  },
  {
    id:'place', age:15, x:416.6, z:199.7, verb:'Unfold', title:'Six places',
    hint:'Meet Lily in the lane north of the well. Choose Unfold to let out the last inch of your cuff.',
    lines:[
      ['knot','Lily','“Last inch.” She lets out the cuff. “We’ll have to make you a new coat next year.”'],
      ['table','Elena','“When you came here, I promised you could choose at fifteen. Daniel and I would like to be your foster parents.”'],
      ['table','Elena','“The registrar’s at the washhouse. Come home when you’re ready.” She squeezes your hand. “Whatever you decide, it’s your turn to peel the potatoes.”']
    ],
    action:'Walk home'
  }
];

// Shown after committing the choice. These are not new saved page indices.
export function yearReply(id,answer){
  if(id==='span'){
    if(answer==='28')return ['model','Amelia','“Twenty-eight. Look where the last knot falls.” Amelia pulls the ribbon tight. “Right on the post.”'];
    if(answer==='32')return ['model','Amelia','“Thirty-two would put the last post in somebody’s kitchen.” She grins. “Go down to the well. Leo’s been dying to teach this bit.”'];
  }
  if(id==='correction'){
    if(answer==='seven')return ['model','Leo','“Seven gaps. Four paces each. Twenty-eight!” He looks down at his boots. “Did I make a good post?”'];
    if(answer==='rope')return ['model','Leo','“Pull it tight. There!” Seven lengths, twenty-eight paces. “Leave the wrong answer in. Otherwise how will they know I helped?”'];
  }
  if(id==='handle'){
    if(answer==='pair')return ['desk','Leo','“This side’s mine.” He lifts his end. “When I’m as big as you, whose hand goes here?”'];
    if(answer==='wrap')return ['desk','Daniel','“Now pull against me. There.” He lets go first. The binding holds. “I’ll take this one to work tomorrow.”'];
  }
  if(id==='homework'){
    if(answer==='six')return ['ward-plan','Amelia','“Six gets us here.” You fit a spare peg at your end. “I forgot the one under my feet too. Come on. Let’s try it at the red post.”'];
    if(answer==='seven')return ['ward-plan','Amelia','“Seven.” She fits the last peg. “I only had six until you counted yours. Bring the thread. We’ll try it at the red post.”'];
  }
  if(id==='shadowMark'){
    if(answer==='chalk')return ['river','Amelia','“It stopped here.” The chalk stays white as the shadow draws back. “I’ll check the mark again at dawn.”'];
    if(answer==='leo')return ['river','Leo','“I’m here.” He takes your hand. A second voice in the well whispers his name.'];
  }
}

// These sequences run in order. An older save may have retained a later
// milestone without recording the early answers. Never invent those answers.
export function nextMilestone(list,seen){
  for(let i=list.length-1;i>=0;i--)if(seen?.[list[i].id])return list[i+1];
  return list[0];
}
// Some saves wrote the birthday, the answer and the dialogue cursor on
// different frames. The latest evidence sets a minimum age, never a choice.
export function restoreYears(f){
  if(f.step!==13||!f.dawn)return;
  const page=years.find(s=>s.id===f.dialogueStop);
  let last;
  for(const year of years)if(f.seen?.[year.id])last=year;
  if(!page&&!last)return;
  (f.seen??={}).safeRoad=true;
  f.age=Math.max(Number(f.age)||12,page?.age||12,last?Math.min(last.age+1,15):12);
  if(!page)return;
  if(f.age>page.age||f.seen[page.id]){
    delete f.dialogueStop;delete f.line;delete f.interlude;
  }else{
    f.interlude=true;
    const index=Number(f.line);
    f.line=Number.isInteger(index)&&page.lines[index]?index:0;
  }
}
export function yearStop(f){
  if(f.step!==13 || !f.dawn || !f.seen?.safeRoad)return;
  // Old slots sometimes kept the birthday but lost one or more choices.
  // Keep a later recorded milestone, and never send a teenager back to age 12.
  const pending=nextMilestone(years,f.seen);
  const current=years.find(year=>year.age===f.age);
  const s=pending&&current&&current.age>pending.age?current:pending;
  if(!s)return;
  const lines=s.lines.slice();
  if(s.id==='handle'&&f.seen.cuffs==='blue')lines[0]=['desk','The next winter',
    'The grip splits. Daniel catches your sleeve as you set the pail down. “Mind that blue stitching. Lily will have my hide.”'];
  if(s.id==='shadowMark')lines[0]=['river','Summer at fourteen',
    (f.seen.handle==='pair'?'Leo takes his grip. ':f.seen.handle==='wrap'?'The wrapping you put on with Daniel holds. ':'Leo steadies the bucket. ')+
    'Eight strides to the well. It used to take ten. At the last stone your scar prickles. Amelia drops her slate.'];
  if(s.id==='place')lines[0]=['knot','Lily',
    (f.seen.cuffs==='blue'?'The blue border has faded to grey. ':f.seen.cuffs==='green'?'Three green seams, worn almost white. ':'Lily turns back your cuff. ')+
    '“Last inch.” Lily lets out the cuff. “Three winters already. Mum’s been waiting for you to turn fifteen.”'];
  // Keep the saved line indices intact, even if the player left mid-scene.
  if(s.id==='handle'&&f.roadWatch?.iron?.cart){
    const line=lines[1];
    const memory=f.roadWatch.iron.cart.result==='held'?'“Bram says you held the road for the clinic cart.”':'“Bram told me you got the clinic cart under cover.”';
    lines[1]=[line[0],line[1],memory+' '+line[2]];
  }
  return {...s,lines,x:s.x*16,y:s.z*16};
}

export function finishYear(f,id){
  const s=yearStop(f);
  if(s?.id===id)f.age=Math.max(f.age||0,Math.min(15,s.age+1));
}

export const replies=[
  ['accept','Yes. I want to stay.'],
  ['time','Can I have time?'],
  ['elias','What would Elias want?']
];
export const answers={
  accept:['Daniel','“Good.” He signs so fast the ink spatters. “Oh, damn.” You press your thumb into the blot. He presses his beside it.'],
  time:['Elena','“Of course.” She puts the form away. “I’ll let you bring it up next.” Daniel slides you a bowl of soup.'],
  elias:['Daniel','“I wish I could ask him.” He touches your cuff. “I know he left enough cloth for you to grow up in.” You ask him to write Elias’s name beside theirs.']
};
export const familyMemory={
  accept:'Two thumbprints in the ink. Daniel’s and mine.',
  time:'Elena put the form away. My chair stayed at the table.',
  elias:'I asked about Elias. We wrote all three names together.'
};
// A family answer and the page cursor were not always saved together.
// Step 14 is shared with several school errands. Never move their cursors.
export function restoreFamily(f){
  if(f.step!==14||!f.dawn)return;
  const answered=Object.hasOwn(answers,f.family);
  const legacy=f.family==='both'||f.family==='arlen';
  if(!f.interlude){
    if((answered||legacy)&&f.line===0)f.line=1;
    if(!legacy&&!answered&&f.seen?.place&&f.line===1)f.line=0;
  }
  // Only the new three-way question leads to the summer at Daniel’s bench.
  // Already in school? Keep the saved birthday and the current assignment.
  if(answered&&f.age===15&&!f.seen?.homework&&!f.interlude)f.seasons=true;
}
export function familyLine(f){
  // A partial save can retain the answer without the earlier cuff scene.
  // Never turn a request for time into a signature on reload.
  if(f.step===14&&f.line===1&&Object.hasOwn(answers,f.family))return ['table',...answers[f.family]];
  if(!f.seen?.place)return;
  if(f.step===14){
    if(f.line===0)return ['table','Elena','Elena sets the pen between you. “Your name stays yours. May we put ours beside it as your foster parents?”'];
    if(f.line===1&&!['both','arlen'].includes(f.family))return ['table','Elena','“The chair is yours either way.” She nudges the sixth bowl across the table.'];
    if(f.line===2)return ['study','Your sixteenth birthday',
      (f.family==='time'?'The form is still in the drawer. Your coat hangs beside Leo’s. ':f.family==='elias'?'Three names inside your new coat. ':f.family==='accept'?'Daniel still has ink on his thumb most mornings. ':'Elena puts a parcel by your bowl. ')+
      'Amelia slides a ward diagram across the desk. “Show me where the spell ends.”'];
  }
  if(f.step===15&&f.line===0&&!['chalk','leo'].includes(f.seen.shadowMark))return ['model','Amelia','She knots the ribbons to the post. “Watch my hands. The red ribbon moves in the wind. The blue knot stays put.”'];
  if(f.step===15&&f.line===0)return ['model','Amelia',f.seen.shadowMark==='chalk'?
    '“Remember the chalk at the well? Your shadow stopped right here.” She ties a blue knot between two red ribbons.':
    '“Remember how Leo stopped when you called out at the well? Let’s see if we can stop the blade that close.” She ties two ribbons to the post.'];
  if(f.step===18&&f.line===1)return ['model','The logging bridge','You recognize the crossing where Daniel fell. “Five hundred residents. One in five awakens. How many mages can you put on the wall?”'];
}
