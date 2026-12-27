import {firstPlayedStep} from './starts.js';
import {gainTrust} from './cellar.js';

export function distant(f,name){
  const advice=f.conversations?.[name]?.advice;
  return advice?.resolved&&!advice.favor;
}
export function visiting(f){
  return !!(f?.campaign&&f.edition===1&&f.dawn&&f.seen&&f.step>=13&&f.step<=20&&!f.winter?.active&&!f.hall&&!f.done&&!f.away&&
    !f.seen.lastMeal&&!f.seen.walk&&f.line==null&&!f.interlude&&
    !(f.step===16&&!f.seen.vigil&&!f.seen.shift));
}

// First two were on the planks. The children know the return journey and
// what their parents told them. Road users see only the state of the route.
const accounts={
  Elena:['I had Daniel by the coat. You waited for his heel to clear the boards before you cut the rope.',
    'When you cut the straps, the pack went over the edge. I got both arms around Daniel before he could follow it.',
    'For weeks I woke up with my fingers still curled round his collar.'],
  Daniel:['I remember the sound of the bridge going. Then you kneeling in the mud, looking for a straight branch for my leg.',
    'I watched the pack go over. Two months’ rent. You were already down on one knee, setting my leg.',
    'I held your sleeve so you wouldn’t see how badly my hands were shaking.'],
  Lily:['Mum says you waited till Dad was clear. I remember her coming back with the roots. All that mud in the seams.',
    'Dad told me you cut the pack loose. I waited up for Mum after her shifts. Some mornings we had breakfast before she went to bed.',
    'One knot for every night I waited. I still have the string.'],
  Amelia:['Dad says you dropped the bridge. I worked out the extra miles for the cart. I had to turn the page sideways.',
    'Mum told me about the roots. I kept the accounts that winter. Every trip over that bridge went in the other column.',
    'I left one line blank. How do you put a price on getting Dad back?'],
  Leo:['Dad says the bridge fell right behind him. I tried it with sticks in the basin. Lily made me fish them all out.',
    'Mum says the beast went after the bag instead. Did it really go all the way down?',
    'Sometimes I still wait by the door until I hear his bad foot on the stair.'],
  'Kiln porter':['A loaded cart has to go round by the ford now. Costs me a day each way.','Clinic cart went over the bridge at dawn. I followed in its ruts.'],
  'Pass courier':['I can make the crossing on foot. Can’t say the same for a wagon.','I still take the logging bridge. Quickest way up with the mail.'],
  'Reed cutter':['Found a whole plank in my reeds. Mind the stones if you cross on foot.','I cut reeds in the shade under the span. Hear every hoof overhead.'],
  'Net mender':['Pulled a length of bridge rope out of my nets. Still good in the middle.','I count the carts by ear while I work. Busy crossing lately.'],
  'Old Bram':['The span’s down. I’d sooner trust my boots on the old slates than take a cart anywhere near that gap.',
    'Ran a hand over the ropes this morning. Still sound. The carts can keep crossing.'],
  Ilsa:['I’ve had to move the cart sign twice. They still try the old crossing.','First cart over the span carried medicine. I entered it myself.']
};
const family=['Elena','Daniel','Lily','Amelia','Leo'];
function crossing(f){
  return f.campaign&&f.edition===1&&f.step>=9&&!firstPlayedStep(f)&&
    (f.rescue==='bridge'||f.rescue==='straps');
}
function trust(f,name){
  const n=Number(f.dawn?.trust?.[name]);
  const advice=f.conversations?.[name]?.advice;
  return (Number.isSafeInteger(n)&&n>0?n:0)+(advice?.resolved&&advice.favor?1:0);
}
export function trusted(f,name){
  return !distant(f,name)&&trust(f,name)>=2;
}
export function account(f,name){
  if(!crossing(f)||!Object.hasOwn(accounts,name)||distant(f,name))return '';
  const lines=accounts[name];
  return lines[f.rescue==='bridge'?0:1]+(lines[2]&&trusted(f,name)?' '+lines[2]:'');
}

// Direct starts can still have a real shared memory from the years played.
// Never infer a specific answer from a milestone boolean or a trust score.
export function confidence(f,name){
  if(!f.campaign||f.edition!==1||!trusted(f,name))return '';
  const m=f.seen||{};
  switch(name){
    case 'Daniel':
      if(m.handle==='wrap')return 'I’ve been taking that pail to work. The binding we put on is kinder to my hands than the tools I make for myself.';
      if(m.handle==='pair')return 'Leo showed me the grip you made him. I used to think I had to teach you everything. That was a relief.';
      break;
    case 'Elena':
      if(f.family==='time')return 'I put the paper away the day you asked for time. I still set six places. I hope you noticed.';
      if(f.family==='accept')return 'I took the paper out twice that first night. I wanted to see all our names together again.';
      if(f.family==='elias')return 'I’m glad you asked about Elias. Sometimes I run my finger over the three names on the page.';
      break;
    case 'Lily':
      if(m.fever==='cover')return 'You took the washing so I could sit with Leo. I sang the same verse till dawn. It was the only one I knew.';
      if(m.cuffs==='blue')return 'I kept a little of the blue you chose. There’s a stitch of it inside my cuff too.';
      break;
    case 'Leo':
      if(m.fever==='watch')return 'Every time I opened one eye you were still there. I pretended to sleep a bit longer so you’d stay.';
      if(m.shadowMark==='leo')return 'When you called me back from the well, something down there said my name too. I didn’t tell the others.';
      break;
    case 'Amelia':
      if(m.shadowMark==='chalk')return 'I went back to check our chalk mark. I took a lantern, even in daylight. Please don’t tell Leo.';
      if(m.homework==='six')return 'Six gaps. I remember you counting them. I was so sure I’d got it wrong I counted the posts twice on my way home.';
  }
  return '';
}

// One household job per journey. Resolve who asks only at the washhouse
// or on opening Chat. Once answered, neither the speaker nor the cargo moves.
const requests={
  Elena:'Will you take the clinic parcel to the well? I’ll go ahead.',
  Daniel:'Can you carry a parcel for the clinic? I’ll meet you at the well.',
  Lily:'I’d like to get a parcel to the well before the wash comes in. Help me?',
  Amelia:'I’ve got the list. Will you bring the clinic parcel to the well?',
  Leo:'I’m going to the well. Will you bring our clinic parcel?'
};
const thanks={
  Elena:'I’ll put your name on the rounds beside mine.',
  Daniel:'You know, I didn’t look back once to see if you were coming.',
  Lily:'That’s the first time I’ve finished before the linen dried.',
  Amelia:'I put your name in the book in ink this time.',
  Leo:'I told them you’d come. I got to say it twice.'
};
export function parcelOwner(f){
  if(!visiting(f)||f.dawn.parcel)return;
  // Later starts can earn the same errand by helping the clinic cart
  // personally. A missed alarm or an inherited map never unlocks it.
  const cart=f.roadWatch?.iron?.cart;
  if(!crossing(f)&&!(cart?.id==='bram'&&(cart.result==='held'||cart.result==='warned')))return;
  let best=-1,owner;
  for(const name of family){
    if(distant(f,name))continue;
    const n=trust(f,name);
    if(n>best){best=n;owner=name}
  }
  return owner;
}
export function parcelMemory(f,name){
  const p=f.dawn?.parcel;
  if(!p||p.owner!==name||!family.includes(name)||distant(f,name))return '';
  if(p.state==='declined')return 'You said no to the clinic run, so I made other arrangements. We can leave it there.';
  if(p.state==='carried'&&visiting(f))return 'Bring the parcel to the well before supper on your last day. Choose Visit there.';
  if(p.state==='done')return 'I still remember you bringing the '+(p.sealed?'medicine':'linen')+' to the well. '+thanks[name];
  return '';
}
export function parcelOffer(f,name){
  if(!name||parcelOwner(f)!==name)return;
  const sealed=trusted(f,name);
  const choose=state=>{
    if(parcelOwner(f)!==name)return;
    f.dawn.parcel={owner:name,state,sealed};
    if(state==='declined')return 'All right. I’ll find someone else. Thanks for telling me straight.';
    return 'Take the '+(sealed?'medicine case':'linen')+' to the well and choose Visit. I’ll meet you there.';
  };
  return {title:'The clinic run',text:requests[name]+' '+(sealed?'I trust you with the medicine. Keep the seal dry.':'Just the linen. I’ll keep the medicine with me.'),options:[
    {label:sealed?'Take the sealed case':'Carry the linen',select:()=>choose('carried')},
    {label:'I can’t do the run',select:()=>choose('declined')}
  ]};
}
export function deliver(f,name){
  const p=f.dawn?.parcel;
  if(!visiting(f)||!family.includes(name)||p?.owner!==name||p.state!=='carried')return;
  p.state='done';
  gainTrust(f,name);
  const handoff=p.sealed?'The wax is dry. You pass the case across.':'You unfold a corner to show the linen stayed clean.';
  return handoff+' '+(distant(f,name)?'A quiet nod. “Thank you for seeing it through.”':'“'+thanks[name]+'”');
}
export function parcelNote(f){
  const p=f.dawn?.parcel;
  if(!p||!family.includes(p.owner))return '';
  const item=p.sealed?'medicine':'linen';
  if(p.state==='declined')return 'I told '+p.owner+' I couldn’t do the clinic run.';
  if(p.state==='done')return 'I brought the '+item+' to '+p.owner+' at the well.';
  if(p.state==='carried'){
    if(f.seen?.lastMeal||f.step>20||f.done)return 'I missed the clinic run with '+p.owner+'.';
    return 'I promised '+p.owner+' the '+item+'. '+(visiting(f)?'Choose Visit at the well before the farewell supper.':'Meet at the well when we’re back in the ward and free to visit.');
  }
  return '';
}
