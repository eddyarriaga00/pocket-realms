import {helpFrom} from './arlen-bonds.js';
import {nextMilestone} from './years.js';
// The foster response opts a new game into this sequence. Earlier saves can
// finish their current school year without replaying any completed work.
const beat=(id,x,z,verb,title,hint,lines,choices,action)=>({
  id,x:x*16,y:z*16,verb,title,hint,lines,choices,action
});
const bench=beat('bench',418.2,196.5,'Test','Summer · The first load',
  'Join Daniel at the red post. Try Eclipse on a binding under tension.',[
    ['desk','Daniel','“A pear sits still. This cord’s holding a bent branch. Stand to one side.” He steps back. You draw the edge.'],
    ['slash','The recoil','The branch springs up. Your hand follows it. The edge runs through the bench. Daniel catches the vise before it lands on your foot.'],
    ['desk','You','Your scar burns all the way to your elbow. Daniel sets the vise down. “Can you open your hand?” It takes two tries.']
  ],[['rest','Show him the tremor'],['ask','Ask how to brace the wood']]);
const brace=beat('brace',414.5,196.5,'Brace','A splint for the bench',
  'Choose Brace at the washhouse door. Lily will hold the board steady.',[
    ['knot','Lily','“You’re allowed to stop.” She winds cloth around your palm. “I’m going to count to five. Try letting go before I get there.”'],
    ['desk','Five mornings later','Your hand stays steady. Lily holds two strips of pine together while you turn the clamp.']
  ],null,'Carry the splint');
const shaving=beat('shaving',418.2,196.5,'Shave','One curl of pine',
  'Return to the post. Trim the overhang without cutting the oak underneath.',[
    ['desk','Daniel','“Stop where the pale wood turns dark.” He rests a thumb on the split. “If it opens, I’ll feel it.”'],
    ['slash','The join','You ask him to move his hand. He smiles and does. This time the wood is clamped.']
  ],null,'Trim the pine');
const thaw=beat('thaw',415,205.5,'Rinse','Winter · A steady hand',
  'Rinse your hands at the well to start the spring term.',[
    ['river','Amelia','“It held.” She hands you a wool coat with one sleeve longer than the other. “Lily says you keep growing while she’s measuring you.”'],
    ['study','The school roll','Amelia turns the school roll so you can see your name beside hers. “First lesson on your sixteenth birthday. I’ll save you a seat.”']
  ],null,'Begin spring term · Age 16');
const span=beat('span',416.6,199.7,'Lay out','Autumn · The missing post',
  'Choose Lay out in the lane. Use the ribbons to count gaps in the ward.',[
    ['model','Amelia','“Eight posts this time. Four paces between neighbours. I’ll stand at the first. How far away is the last?”']
  ],[['28','Twenty-eight paces'],['32','Thirty-two paces']]);
const correction=beat('correction',415,205.5,'Pace','Walk the line',
  'Walk south to Leo at the well. Count the gaps between eight posts.',[
    ['model','Leo','“I’m post one. You don’t walk four paces to get to me. You’re already here.” He plants his boots and puts on his best fence face.']
  ],[['seven','Count seven gaps'],['rope','Measure seven lengths of cord']]);
const marks=beat('marks',418.2,196.5,'Submit','The last paper',
  'Return to the school post and submit your work for the year.',[
    ['study','Your exercise book','On the first page, the ink shakes so badly you can barely read your name. On the last, every line ends where you meant it to.']
  ],null,'Close the term');
const fever=beat('fever',414.5,196.5,'Check','Winter · Leo’s fever',
  'Meet Lily at the washhouse door. Check on Leo before taking the night shift.',[
    ['tea','Lily','“He’s told me the same joke four times. Usually he waits for me to laugh.” Lily presses a cool cloth to her brother’s forehead.'],
    ['siblings','Leo','“I’m getting out of tomorrow’s sums, though.” His voice catches halfway through. “Don’t tell Amelia. She’ll bring them here.”']
  ],[['watch','Stay until he sleeps'],['cover','Take Lily’s chores']]);
const remedy=beat('remedy',418.5,202.5,'Fetch','A measured dose',
  'Fetch Leo’s medicine from Elena at the infirmary.',[
    ['ticket','Elena','“One spoon at the first bell. Two more bells before the next spoon. Tell me when you’ll give it.”']
  ],[['third','At the third bell'],['second','At the second bell']]);
const vigil=beat('vigil',414.5,196.5,'Sit','The third bell',
  'Sit with Leo at the washhouse until the bell.',[
    ['tea','Lily','“Third bell. I’ll mark the hour.” She draws a line on the doorframe. You steady the spoon and Leo swallows.'],
    ['siblings','Three mornings later','A crust flies across the kitchen and hits you on the ear. “Missed,” Leo says. Lily has to sit down, she’s laughing so hard.']
  ],null,'Return to the winter rota');
// Homework, the night shift and the fee also exist on the earlier route.
// Keep those checkpoints distinct from evidence of the longer school years.
const terms={14:[bench,brace,shaving,thaw],15:[span,correction,marks],16:[fever,remedy,vigil],17:[]};
const shared={14:'homework',16:'shift',17:'fee'};
const direct=[span,marks];
const schoolPages=Object.values(terms).flat();
const afterBirthday={15:16,16:17,17:18};
export function restoreSchool(f){
  const list=terms[f.step];
  if(!Array.isArray(list))return;
  const m=f.seen||{},id=f.dialogueStop,final=shared[f.step];
  const index=id?list.findIndex(s=>s.id===id):-1;
  const named=index>=0||(!!final&&id===final);
  const evidence=schoolPages.some(s=>m[s.id]);
  if(f.dawn&&(index>=0||evidence))f.seasons=true;
  // A dialogue page proves the practical is over even if the cut counter
  // didn't make it into the save. Do not reconstruct choices or trust.
  if(f.step===15&&(named||list.some(s=>m[s.id])))f.cuts=2;
  if(named&&(f.dawn||id===final)){
    const answered=(final&&m[final])||(index>=0&&list.some((s,i)=>i>=index&&m[s.id]));
    if(answered||(id==='correction'&&m.span==='28')){
      delete f.line;delete f.interlude;delete f.dialogueStop;
    }else{
      f.interlude=true;
      const line=Number(f.line);
      f.line=Number.isInteger(line)&&line>=0?line:0;
    }
  }
  // The birthday title is partway through the main dialogue. Wait until
  // that scene ends before raising the age on saves from its first page.
  if(f.line!=null&&!f.interlude)return;
  if(f.step===14){
    if(m.thaw||m.homework||id==='homework')f.age=Math.max(f.age||0,16);
    else if(f.seasons)f.age=Math.max(f.age||0,15);
  }else f.age=Math.max(f.age||0,afterBirthday[f.step]);
}
// The cast uses the same checkpoint as the dialogue, including when an
// earlier answer is missing. Return the shared definition without copying lines.
export function schoolBeat(f,step=f.step){
  if(!f.seasons||!f.dawn)return;
  const list=terms[step];
  if(!list?.length||(step===15&&(f.cuts||0)<2))return;
  const m=f.seen,final=shared[step],page=f.interlude&&step===f.step&&f.dialogueStop;
  if(final&&(m?.[final]||page===final))return;
  if(page)for(const s of list)if(s.id===page)return s;
  return nextMilestone(step===15&&m?.span!=='32'&&!m?.correction?direct:list,m);
}
export function seasonStop(f){
  const s=schoolBeat(f);
  if(!s)return;
  const m=f.seen||{};
  const lines=s.lines.slice();
  if(s===bench){
    if(m.handle==='pair')lines[0]=['desk','Daniel','“You gave Leo a place for his hands. Think where yours will go when this cord lets go.” He bends the branch. “Stand to one side.”'];
    if(m.handle==='wrap')lines[0]=['desk','Daniel','“Same knot we used on the pail. This time there’s a bent branch pulling against it. Stand to one side when you cut.”'];
  }
  if(s===shaving&&m.bench==='rest')lines[0]=['desk','Daniel','“You showed me when it shook. I’ll wait for you to tell me when it’s steady.” He rests a thumb on the split. “Stop where the pale wood turns dark.”'];
  if(s===span){
    const amelia=helpFrom(f,'Amelia');
    if(amelia==='study')lines[0]=['model','Amelia','She slides the first bead along your string. “One bead per gap, remember? Eight posts, four paces apart. How far to the last?”'];
    if(amelia==='race')lines[0]=['model','Amelia','She folds her answer out of sight. “No ties this time. Eight posts, four paces apart. First to last. How far?”'];
  }
  if(s===brace&&m.bench==='ask')lines[0]=['knot','Lily','“Daniel sent the clamp. He said to tell you the wood should be doing the shaking.” She wraps your palm before handing it over.'];
  if(s===thaw&&f.dawn.lessons?.shaving>1)lines[0]=['river','Amelia','“I counted the shavings. You kept going till the join was flush.” She drapes a wool coat across your shoulders.'];
  if(s===vigil){
    const first=m.fever==='cover'?'“Thanks for changing the sheets.”':m.fever==='watch'?'Leo wakes at the sound of your boots.':'Lily makes room on the edge of the bed.';
    const second=m.remedy==='second'?'At the second bell Lily stops you. “Two more after the first. One to go.”':'At the second bell you both wait.';
    lines[0]=['tea','Lily',first+' Leo took the first spoon at the first bell. '+second+' At the third he takes the next spoon. “That one was worse.”'];
  }
  return {...s,lines};
}
export function schoolWinter(f){
  return !!(f?.seasons&&!f.done&&!f.away&&
    ((f.step===14&&f.dialogueStop!=='homework'&&(f.seen?.brace||f.seen?.shaving||f.dialogueStop==='thaw')&&!f.seen?.thaw&&!f.seen?.homework)||f.step===16));
}
export function seasonLine(f){
  if(!f.seasons)return;
  const m=f.seen||{};
  if(f.step===14&&f.line===2)return ['desk','After supper',
    (f.family==='time'?'Elena leaves the form in the drawer. ':f.family==='elias'?'Three names dry on the page. ':f.family==='accept'?'Daniel washes the ink off his thumb. ':'Elena stacks the bowls. ')+
    'Outside, a branch creaks under tension. “Come and see,” Daniel calls. “I’ve rigged something for you.”'];
  if(f.step===15&&f.line===1)return ['binding','Amelia',
    (m.homework==='six'?'“Six gaps. Seven posts. Count the one under your feet.” ':m.homework==='seven'?'“Seven. You remembered both ends.” ':'“Thirty paces. Six gaps, seven posts.” ')+
    (f.dawn?.lessons?.pear===1?'“Remember that curl of pear skin? Do it again. Red comes off. Blue stays.”':
     f.dawn?.lessons?.pear>1?'“Like the pear. Ease the edge back before it bites. Red comes off. Blue stays.”':
     m.shaving&&!(f.beganAt>=16)?'She taps the join you repaired. “Red comes off. Blue stays.”':'She points to the ribbons. “Red comes off. Blue stays.”')];
  if(f.step===16)return [
    ['study','The autumn register',m.correction?'Your corrected diagram is pinned beside the first one. Leo has drawn a face on post one.':m.span==='28'?'Amelia holds the ribbon across your diagram. The last post lands exactly on the mark.':'Amelia rolls up the ribbon. Lily is waiting outside with a letter from the school.'],
    ['letter','A year later · First in the district','A year of lessons fits on one slip. Mathematics '+(m.homework==='six'?97:100)+'. History 98. Practical wards 99. A second sheet bears the seal of Aetheris.'],
    ['ticket','Lily','“The scholarship exam. Next spring, when you turn eighteen.” Lily tries to smile. “I wanted to bake a cake. Can you come home? Leo’s burning up.”']
  ][f.line];
  if(f.step===17&&f.line===0)return ['kitchen','The thaw',m.fever==='watch'?'Leo waits up for you on your last shift. “Your turn to sleep. I’ll sit here.”':m.fever==='cover'?'Lily has taken your morning chores. She brings dry socks to the infirmary just as your last shift ends.':'As the last kettle empties, Amelia takes your apron off its hook. “I’ll wash both of ours. Go and get some sleep.”'];
  if(f.step===17&&f.line===1)return ['boots','Your eighteenth birthday','Elena closes the wage book. “Enough for the exam, down to the last copper. Daniel’s keeping it safe at the washhouse.” She unties your apron. “Happy birthday.”'];
}
