import {helpFrom} from './arlen-bonds.js';
import {nextMilestone} from './years.js';
// The foster response opts a new game into this sequence. Earlier saves can
// finish their current school year without replaying any completed work.
const beat=(id,x,z,verb,title,hint,lines,choices,action)=>({
  id,x:x*16,y:z*16,verb,title,hint,lines,choices,action
});
const bench=beat('bench',418.2,196.5,'Test','Summer · The first load',
  'Meet Daniel at the red post. Use Eclipse to cut a cord holding down a bent branch.',[
    ['desk','Daniel','Cutting a pear leaves it sitting there, Daniel says. Cut this cord and the branch springs back, so stand to one side. “Tell me when you need to stop.” You draw your blade.'],
    ['slash','The recoil','The branch snaps up. Your hand jerks with it and your blade slices through the workbench. Daniel catches the vise just above your foot.'],
    ['desk','Daniel','Your scar burns all the way to your elbow. Daniel sets the vise down and has you try to open your hand. It takes two tries. “Rest a minute. That’s my excuse for sitting down too.”']
  ],[['rest','Show him the tremor'],['ask','Ask how to brace the wood']]);
const brace=beat('brace',414.5,196.5,'Brace','A splint for the bench',
  'Choose Brace at the washhouse door. Lily will hold the board steady.',[
    ['knot','Lily','Lily winds a strip of cloth around your palm. “I saved the chair by the fire. Sit down before Leo decides he was here first.” She’ll count to five. Try to open your hand before she finishes. Stop if it hurts.'],
    ['desk','Five mornings later','Your hand is steady again. Lily holds the pine strips together while you tighten the clamp.']
  ],null,'Carry the splint');
const shaving=beat('shaving',418.2,196.5,'Shave','One curl of pine',
  'Return to the post. Trim the overhang without cutting the oak underneath.',[
    ['desk','Daniel','Daniel shows you the pale pine to cut and the dark oak where you must stop. He puts his thumb on the crack to feel if the split opens. “Tell me when you need to stop.”'],
    ['slash','The join','You ask him to move his hand. He smiles and does. This time the wood is clamped.']
  ],null,'Trim the pine');
const thaw=beat('thaw',415,205.5,'Rinse','Winter · A steady hand',
  'Rinse your hands at the well to start the spring term.',[
    ['river','Amelia','You rinse off the pine dust. “Lily finished your coat. Check the pocket. She hid something in there.”'],
    ['study','The school roll','Your name sits beside Amelia’s on the school roll. Your first lesson is on your sixteenth birthday, and she has been saving you half her desk. “Pull up a stool. If we share the candle, we can both read.”']
  ],null,'Begin spring term · Age 16');
const span=beat('span',416.6,199.7,'Lay out','Autumn · The ward survey',
  'Choose Lay out in the lane. Measure the distance between the first and last ward posts.',[
    ['model','Amelia','“We’ve got eight posts, four paces apart. If I start at the first post, how many paces do I walk to reach the last one?”']
  ],[['28','Twenty-eight paces'],['32','Thirty-two paces']]);
const correction=beat('correction',415,205.5,'Pace','Walk the line',
  'Walk south to Leo at the well. Count the gaps between eight posts.',[
    ['model','Leo','Leo plants his boots. “I’m the first post. You’re standing beside me, so you’ve walked zero paces. Now count the gaps on the way to the last post.”']
  ],[['seven','Count seven gaps'],['rope','Measure seven lengths of cord']]);
const marks=beat('marks',418.2,196.5,'Submit','The last paper',
  'Return to the school post and submit your work for the year.',[
    ['study','You','You slide the last paper across to Amelia. Both names, just like the first day. “When I first got here, I didn’t think I’d last a week.”']
  ],null,'Close the term');
const fever=beat('fever',414.5,196.5,'Check','Winter · Leo’s fever',
  'Meet Lily at the washhouse door. Check on Leo before taking the night shift.',[
    ['tea','Lily','Leo tells the same joke a fourth time and doesn’t wait for Lily to laugh. She lays a cool cloth on his forehead. “I changed the cloth. Is that cooler?”'],
    ['siblings','Leo','“I’m getting out of tomorrow’s sums, though.” His voice catches halfway through. “Don’t tell Amelia. She’ll bring them here.”']
  ],[['watch','Stay until he sleeps'],['cover','Take Lily’s chores']]);
const remedy=beat('remedy',418.5,202.5,'Fetch','A measured dose',
  'Fetch Leo’s medicine from Elena at the infirmary.',[
    ['ticket','Elena','“Leo gets one spoonful at the first bell. Wait for two more bells before you give him another. Which bell will that be?”']
  ],[['third','At the third bell'],['second','At the second bell']]);
const vigil=beat('vigil',414.5,196.5,'Sit','The third bell',
  'Sit with Leo at the washhouse until the bell.',[
    ['tea','Lily','“Third bell. I’ll mark the hour.” She draws a line on the doorframe. You steady the spoon and Leo swallows.'],
    ['siblings','Three mornings later','A crust flies across the kitchen and hits you on the ear. Leo looks far too pleased with his aim. Lily has to sit down, she’s laughing so hard. “It was a perfectly good crust. I was saving it for you.”']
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
  // Work at the bench or a completed school errand proves the opening
  // conversation is over. Keep an active lesson's own cursor intact.
  if(f.dawn&&f.line!=null&&!f.interlude&&!id&&
    (list.some(s=>m[s.id])||(final&&m[final])))delete f.line;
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
    if(m.handle==='pair')lines[0]=['desk','Daniel','Leo has a safe place for his hands on the handle you carved. Daniel asks where yours will go when the branch springs back. Stand to one side. “Tell me when you need to stop.”'];
    if(m.handle==='wrap')lines[0]=['desk','Daniel','Daniel points to the cord. Same knot you tied on the pail, but this time it holds back a bent branch. Stand to one side when you cut. “Tell me when you need to stop.”'];
  }
  if(s===shaving&&m.bench==='rest')lines[0]=['desk','Daniel','You told Daniel when your hand shook, so he waits until you’re ready. He rests his thumb on the split and shows you where the pale pine meets the dark oak. “Tell me when you need to stop.”'];
  if(s===span){
    const amelia=helpFrom(f,'Amelia');
    if(amelia==='study')lines[0]=['model','Amelia','Amelia slides a bead along the string for each gap between posts. “We’ve got eight posts, four paces apart. If I start at the first post, how many paces do I walk to reach the last one?”'];
    if(amelia==='race')lines[0]=['model','Amelia','Amelia covers her answer with her sleeve. This time she wants a clear winner. “We’ve got eight posts, four paces apart. If I start at the first post, how many paces do I walk to reach the last one?”'];
  }
  if(s===brace&&m.bench==='ask')lines[0]=['knot','Lily','Daniel sent the clamp, with word that the wood should be doing the shaking. Lily wraps your palm and hands you the clamp. “I saved the chair by the fire. Sit down before Leo decides he was here first.”'];
  if(s===thaw&&f.dawn.lessons?.shaving>1)lines[0]=['river','Amelia','You can barely feel the join in the bench. You rinse off the pine dust. “Lily finished your coat. Check the pocket. She hid something in there.”'];
  if(s===vigil){
    const first=m.fever==='cover'?'Leo thanks you for changing the sheets.':m.fever==='watch'?'Leo wakes at the sound of your boots.':'Lily makes room on the edge of the bed.';
    const second=m.remedy==='second'?'At the second bell Lily stops you. It’s only one bell since his first dose, so you wait for one more.':'At the second bell you both wait.';
    lines[0]=['tea','Lily',first+' Leo took the first spoon at the first bell. '+second+' At the third bell Lily checks the count. “How many bells tonight, Leo?” He holds up three fingers and swallows another spoonful. He says that one was worse.'];
  }
  return {...s,lines};
}
export function schoolWinter(f){
  return !!(f?.seasons&&!f.done&&!f.away&&
    ((f.step===14&&f.dialogueStop!=='homework'&&(f.seen?.brace||f.seen?.shaving||f.dialogueStop==='thaw')&&!f.seen?.thaw&&!f.seen?.homework)||f.step===16));
}
export const termMath=f=>f.seen?.homework==='six'?97:100;
export function seasonLine(f){
  if(!f.seasons)return;
  const m=f.seen||{};
  if(f.step===14&&f.line===2)return ['desk','After supper',
    (f.family==='time'?'Elena leaves the form in the drawer. ':f.family==='elias'?'Three names dry on the page. ':f.family==='accept'?'Two thumbprints dry side by side. ':'Elena stacks the bowls. ')+
    'A branch creaks outside. Daniel looks up. “Hear that? Come see what I’ve set up for you in the yard.”'];
  if(f.step===15&&f.line===1){
    const lead=m.homework==='six'?'Amelia shows you how close the first knot is. ':m.homework==='seven'?'Both ends are marked, just like you said. ':'';
    const tip=f.dawn?.lessons?.pear===1?'She wants the same care you took with that curl of pear skin.':
      f.dawn?.lessons?.pear>1?'Like the pear. Ease the edge back before it bites.':
      m.shaving&&!(f.beganAt>=16)?'As with the join you repaired, stop at the seam.':'Make two cuts and stop at the knot.';
    return ['binding','Amelia',lead+'She pulls the thread taut. '+tip+' Cut both red ribbons. Leave the blue knot intact. “Two cuts. Stop at the blue knot. We can’t afford a third ribbon.”'];
  }
  if(f.step===16){
    const note=m.correction==='rope'?'You can still see your first answer under the correction. Leo has added a footnote in big letters. “I held the string.”':
      m.correction==='seven'?'You draw Leo’s boots under the first of the eight posts. He gives the post a very serious face.':
      m.span==='28'?'Amelia taps the last dot on your drawing. When the real posts go in this spring, she wants you measuring the far end. “The ward shifts a little every winter. I’m making a new survey. Want the other end of my string?”':
      'Amelia opens the school register to your last paper. Outside, snow settles on the posts.';
    return [
      ['study','First snow in Arlen',note],
      ['letter','A year later · First in the district','Mathematics '+termMath(f)+'. History 98. Practical wards 99. Behind your marks is an invitation to take the Aetheris scholarship exam next spring.'],
      ['ticket','Lily','The scholarship would pay for school, and the library has the bridge records Elias wanted. Lily folds the letter and takes you home. Leo’s burning up. She lifts a cup to his lips. “Try another sip. Just a little.”']
    ][f.line];
  }
  if(f.step===17&&f.line===0)return ['kitchen','The thaw',m.fever==='watch'?'Leo waits up for you on your last shift. “Your turn to sleep. I’ll sit here.”':m.fever==='cover'?'Lily has taken your morning chores. She brings dry socks to the infirmary just as your last shift ends.':'As the last kettle empties, Amelia takes your apron off its hook. “I’ll wash both of ours. Go and get some sleep.”'];
  if(f.step===17&&f.line===1)return ['boots','Your eighteenth birthday','Elena closes the wage book. “You’ve earned enough for the exam fee. Daniel’s got your pay at the washhouse.” She unties your apron. “Happy birthday.”'];
}
