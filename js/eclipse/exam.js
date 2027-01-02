import {distant} from './ward-memory.js';
import {bond} from './arlen-bonds.js';
import {signal,rememberedSignal,advice} from './personal-history.js';
import {teaLetter} from './evenings.js';
// Keep the campaign cursor stable for saves made before the public exam.
const stop=(id,x,z,verb,title,hint,lines,choices,action)=>({
  id,x:x*16,y:z*16,verb,title,hint,lines,choices,action
});
const board=stop('board',416.6,199.7,'Assign','The open examination',
  'Meet Sen in the lane. Work out how many wardens can hold the wall.',[
    ['model','Examiner Sen','“You have seven trained wardens. Two are sick. You need three to patrol the road. How many can you send to guard the wall?”']
  ],[['two','Two on the wall'],['five','Five on the wall']]);
const revise=stop('revise',418.2,196.5,'Recount','The empty road',
  'Walk east to the post with Amelia. Put the road patrol back on the map.',[
    ['model','Amelia','“You’ve put all five of us on the wall.” Amelia moves three counters onto the road. “Who’s going to walk the sick home?”'],
    ['model','You','Five counters for the wardens fit to work. Three go on the road. You move the other two to the wall and explain your mistake to the families.']
  ],null,'Correct the count');
const watch=stop('watch',416.5,208.6,'Listen','Beyond the south gate',
  'Follow the road south past the well. Listen beneath the red banners.',[
    ['lantern','The gate bell','The cart driver answers with one ring. Farther down the road, someone knocks twice on wood. You wait. Two more knocks.'],
    ['river','Examiner Sen','Sen snaps her watch shut. “The exam’s over. Someone out there needs help. I’ll keep the gate open. Take what you need from the cart.”']
  ],[['rope','Take the driver’s rope'],['lamp','Carry the signal lamp']]);
const snag=stop('snag',416.5,214.4,'Free','A sleeve in the thorns',
  'Choose Free beside the child at the fallen limb, south of the arch in the pines.',[
    ['bank','A voice under the pine','“Please don’t cut my coat. My sister made it.” The harder the child pulls, the tighter the thorns twist around the sleeve.'],
    ['slash','One finger of space','You slip a strip of leather between the branch and the child’s arm. The sleeve moves with every breath.']
  ],null,'Cut the thorn');
const returnTrip=stop('escort',416.5,208.6,'Count','Two sets of tracks',
  'Choose Count under the red banners at the south gate. Make sure the child is with you.',[
    ['boots','At the arch','The child stops just short of the arch. “What if they shut the gate before I get through?”'],
    ['lantern','The driver','“That’s everyone.” The driver puts the chalk in the child’s good hand. “You can mark the last one.”']
  ],null,'Bring the cart in');
const debate=watch=>stop('debate',414.5,196.5,'Talk','What leaving costs',
  'Meet Daniel and Elena by the washhouse. The examiner has asked you to return at dawn.',[
    ['table','Daniel',watch==='lamp'
      ? 'Daniel is cleaning pine sap off your lamp. “I could see that light from here. Then it went down and I couldn’t see you.”'
      : watch!=='rope'?'Daniel has left the door open. “I counted every person through that gate. I had to go back and count again before I saw you.”'
      : 'Daniel works a knot out of the wet rope. “The driver told me how close you got to that branch. I wish he hadn’t.”'],
    ['table','Elena','“Daniel, you nearly ran out there yourself.” Elena takes his hands. “You saw what that blade can do. Who here can teach someone to use it safely?”'],
    ['table','Daniel','Daniel can still hear that bench splitting. He turns your scarred hand over. “Tell me when you need to stop.” He asks who you’ll tell if you go away to school. Then he admits how scared he was when you didn’t come straight home.']
  ],[['limits','I’ll ask for a spotter.'],['stay','What if I stay?'],['fear','I was scared too.']]);
const answer=stop('promiseHome',415.4,205.5,'Promise','Down by the well',
  'Follow Daniel south to the well. Decide how you’ll stay in touch.',[
    ['river','Daniel','“I can’t ask you to stay because I’m afraid.”'],
    ['river','Daniel','There’s a new groove in the bucket handle. Daniel runs his finger along it. “How will we know you’re all right?”']
  ],[['letters','Write every market day'],['visits','Come home at first snow']]);
const review=stop('review',418.2,196.5,'Defend','One more question',
  'At dawn, meet Sen at the post. Explain why you kept the ward open.',[
    ['exam','Examiner Sen','“You kept the gate open after the cart came in. Next time the bell rings, how should the guards check that everyone’s safe?”']
  ],[['pairs','Send a pair to check the road'],['names','Check names against the roster']]);
const result=stop('award',416.5,193,'Read','The public register',
  'Meet Sen at the north arch for the morning results.',[
    ['letter','Examiner Sen','The register opens.'],
    ['letter','The scholarship','“First overall. You’ve won the scholarship. Aetheris will cover your lessons, your room and your books.” Sen hands you the letter. “Go on. Your family’s been waiting since dawn.”']
  ],null,'Take the letter home');
// A keepsake fits inside an existing shot. Never insert another page
// into an interrupted farewell or change the index of a saved choice.
function clinicKeepsake(f,lines){
  const p=f.dawn?.parcel;
  if(p?.state!=='done'||distant(f,p.owner))return;
  const index=lines.findIndex(([,who])=>who===p.owner);
  if(index<0)return;
  const [art,who,text]=lines[index];
  lines[index]=[art,who,text+(p.sealed?
    ' “For the road.” '+who+' slips you a tin with the seal from your clinic run.':
    ' '+who+' wraps your lunch in a square of linen from the clinic run.')];
}
const meal=stop('lastMeal',414.5,196.5,'Share','One last supper',
  'Choose Share at the washhouse door to read your letter over supper.',[
    ['table','Lily','By supper Lily knows your letter by heart. “You missed the best bit.” She turns it over. All five Arlens have signed the back.'],
    ['table','Leo','“There’s room for yours.” There’s a spot of gravy exactly where you’re meant to sign.'],
    ['table','You','Five names around an empty space. You take the pen.']
  ],[['name','Add your name to theirs'],['draw','Draw the six bowls']]);
const walk=stop('walk',416.6,199.7,'Pack','Half a desk',
  'Meet Amelia in the lane. Choose Pack before you walk north together.',[
    ['desk','Amelia','Amelia tried sitting alone at your desk this morning. It felt too big. She pretends to bargain with you one last time. “The line down the middle? Fine. You can have another inch.”'],
    ['boots','Amelia','“I’ll walk you to the post. Promise me you’ll keep going after that. If you turn back, I’ll take you straight home.”']
  ],null,'Walk to the gate');

// Dialogue IDs are stable across script revisions. A named page belongs to
// its own scene, never to the chapter dialogue that shares its step number.
const pages={
  18:['board','revise'],
  19:['cart','watch','snag','escort'],
  20:['debate','promiseHome','review','award','lastMeal','walk']
};
function restorePage(f,m){
  const order=pages[f.step],id=f.dialogueStop;
  const index=order?.indexOf(id)??-1;
  if(index<0)return;
  // Cart was shared with the original, shorter practical.
  if(id!=='cart')f.publicExam=true;
  if(order.some((key,i)=>i>=index&&m[key])||(id==='revise'&&m.board==='two')||
     (f.step===19&&f.sealed)){
    delete f.line;delete f.interlude;delete f.dialogueStop;
    return;
  }
  f.interlude=true;
  const page=Number(f.line);
  f.line=Number.isInteger(page)&&page>=0?page:0;
  // These are completed actions. Don't infer a tool, choice or trust reward.
  if(id==='escort')m.snag=true;
  if(id==='lastMeal'||id==='walk')m.award=true;
}

export function restoreExam(f){
  if(f.step<18||f.step>21)return;
  const m=f.seen||{};
  if(typeof f.score==='string'&&/^\d{1,3}$/.test(f.score)&&Number(f.score)<=100)f.score=Number(f.score);
  restorePage(f,m);
  const answered=['roster','inside','count'].includes(f.answer);
  if(f.step===18&&!f.interlude&&f.line!=null){
    if(answered&&f.line===1)f.line=2;
    if(!answered&&f.line===2)f.line=1;
  }
  if(m.board||m.revise||m.watch||m.snag||m.escort||m.debate||m.promiseHome||
     m.review||m.award||m.lastMeal||m.walk||f.hall||
     (f.step===18&&f.seasons&&answered))f.publicExam=true;
  if(!f.publicExam)return;
  f.seen=m;
  f.age=Math.max(f.age||0,18);
  // The last cut is only offered after Count. Never replay a rescue or
  // grant trust for a second time if an older slot lost that marker.
  if(f.step===19&&f.sealed)(f.seen??={}).escort=true;
}

// Dialogue and the outdoor cast must resolve the same checkpoint. A letter
// already in the player's hands is stronger evidence than missing older flags.
export function resultsStage(f){
  const m=f.seen||{};
  if(m.walk)return 'gate';
  if(f.step===20&&f.interlude&&pages[20].includes(f.dialogueStop))return f.dialogueStop;
  if(m.lastMeal)return 'walk';
  if(m.award)return 'lastMeal';
  if(m.review)return 'award';
  if(!m.promiseHome)return m.debate?'promiseHome':'debate';
  return needsReview(f)?'review':'award';
}
// A rescued child or a chosen tool is also evidence the cart was checked.
export function cartOutside(f){
  const m=f.seen;
  return !!(f.publicExam&&f.step===19&&!m?.escort&&(m?.cart||m?.watch||m?.snag||
    f.interlude&&(f.dialogueStop==='watch'||f.dialogueStop==='snag')));
}
export function countingAgain(f){
  return !f.seen?.revise&&(f.seen?.board==='five'||f.interlude&&f.dialogueStop==='revise');
}
export function atThorns(f){
  return !f.seen?.snag&&!!(f.seen?.watch||f.interlude&&f.dialogueStop==='snag');
}
export function examStop(f){
  if(!f.publicExam)return;
  const m=f.seen||{};
  if(f.step===18)return countingAgain(f)?revise:m.board||m.revise?null:board;
  if(cartOutside(f)){
    if(m.snag&&m.watch!=='lamp'&&m.watch!=='rope')return returnTrip;
    const practice=f.dawn?.visits;
    if(!m.snag&&!atThorns(f))return {...watch,choices:practice?.boots||practice?.stair?[
      ['rope',practice.stair?'Brace the branch with rope':'Take the driver’s rope'],
      ['lamp',practice.boots?'Read the tracks by lamplight':'Carry the signal lamp']
    ]:watch.choices,lines:[
      ['lantern','The gate bell',m.cart==='wait'?'The driver answers your second signal. Out in the pines, someone knocks twice on hollow wood.':
        m.cart==='scout'?'You follow the driver’s tracks past the well. A small set of footprints leaves the road. Two knocks sound in the pines.':'Beyond the gate a small set of footprints leaves the road. Two knocks sound in the pines.'],
      watch.lines[1]
    ]};
    if(!m.snag)return {...snag,tool:m.watch,lines:[snag.lines[0],['slash','One finger of space',
      (m.watch==='rope'
        ?practice?.stair?'Two turns of rope around the branch, just like the stair repair. The driver holds the far end. Together you lift it a finger’s width. ':'The driver takes the strain on the rope. '
        :m.watch!=='lamp'?'The driver lifts the branch while you steady the little arm. '
        :practice?.boots?'You lower the lamp. One heel has dug a deep hole. You pack earth under it until the child can stand. ':'The lamp shows a gap beneath the bark. ')+
      'The leather stays in place. “Pretend you’re blowing out a candle.” The child breathes out slowly. The sleeve stops moving.']]};
    if(signal(f)===m.watch)return {...returnTrip,tool:m.watch,lines:m.watch==='rope'?[
      ['boots','At the arch','The child won’t cross. You give them one end of the rope. “Two tugs if you hear me.” Holding the other end, you walk backwards through the arch.'],
      ['lantern','The child','You feel two tugs and answer twice. Even inside the gate, the child holds on. “Who taught you that?” You finish counting everyone before you say his name.']
    ]:[
      ['boots','At the arch','You lift the lamp above the press of shoulders. “Look up. As high as I can.” A small hand reaches out. “Can I do it?”'],
      ['lantern','The child','The last wheel clears the arch. The child is still holding the lamp up for the driver. “My arm hurts.” You take the weight together.']
    ]};
    return {...returnTrip,tool:m.watch,lines:[returnTrip.lines[0],['lantern','The driver',
      m.watch==='lamp'?'“Here, let me.” He reaches for the lamp. The child shakes their head. “I can carry it from here.”':'He hauls in the rope. “That’s the last of us.” The child reaches for the chalk. “You didn’t count yourself.”']]};
  }
  if(f.step===20){
    const stage=resultsStage(f);
    if(stage==='debate'){
      const stop=debate(m.watch);
      if(advice(f,'Elena')?.choice===0)stop.lines[1]=['table','Elena','You told Elena to give the child a key without asking questions. She did. “The scrap came back tied in a bow. Someone slept indoors because you let them keep their name.” Now she wants to find someone who can teach you to use that blade safely.'];
      if(advice(f,'Daniel')?.choice===1)stop.lines[2]=['table','Daniel','Daniel was waiting for your step on the landing, but all he heard was that bench splitting. “I know every foot in this house by weight. Yours always hesitates at the top.” He wants to know who’ll hear you coming in at Aetheris. Then he admits how scared he was when you didn’t come straight home.'];
      return stop;
    }
    if(stage==='promiseHome')return {...answer,lines:[['river','Daniel',{
      limits:'“A spotter saved my hand once. Pick someone who’ll stop you the moment your hand starts shaking.”',
      stay:'“You could stay. We’d find you work. But I want you to see that library before you decide.”',
      fear:'Daniel sits on the rim. He thought you’d stopped being scared, and that frightened him most. Then he admits a fear of his own. “I’m scared one day I’ll need a hand up those steps. I’d like it to be yours.”'
    }[m.debate]||'“It’s a long road to the college. Walk with me a little way.”'],answer.lines[1]]};
    if(stage==='review')return review;
    if(stage==='award')return {...result,lines:[['letter','Examiner Sen',
      'School '+schoolGrade(f)+'/100. '+examResult(f)+(m.review==='pairs'?'“One to help the traveler, one to signal the gate. We’ll send the guards in pairs, as you suggested.”':m.review==='names'?'“Checking the names against the roster would’ve told us a child was missing. We’ll do that from now on.”':m.revise?'“You corrected your count in front of everyone. That matters.”':m.board==='two'?'“Two on the wall. Three on the road. Everyone accounted for.”':'“Every name on the road is in this book. We checked twice.”')],result.lines[1]]};
    if(stage==='lastMeal'){
      const visits=f.dawn?.visits||{};
      const lines=meal.lines.slice();
      // The signatures are on the back of the scholarship letter. Leave
      // the earlier foster decision intact, including an unsigned form.
      if(f.family==='time')lines[1]=['table','Leo','“This is just your letter. The foster papers are still in the drawer.” Leo offers you the pen. “Want to draw something instead?”'];
      if(f.family==='accept')lines[1]=['table','Leo','“Dad smudged it again.” Daniel’s thumbprint sits beside his name. Leo slides the inkpot over. “There’s room for yours.”'];
      if(f.family==='elias')lines[1]=['table','Leo','“I saved you this bit.” Leo points to a tiny lamp beside Daniel’s name. “I couldn’t fit all the letters in Elias, so I drew his light.”'];
      lines.splice(2,0,
        ['tea','Elena',visits.broth?'“You did take the pot off the heat?” She tastes it. “Good. I’ve written down how you do it.”':'Elena puts the last dumpling in your bowl. “You can give it back when you come home.”'],
        ['measure','Daniel',visits.mend?'“I packed the whetstone. I expect it back worn smooth.”':'He checks the buckle on your satchel a third time. This time you let him.'],
        ['siblings','Leo',visits.watch?'“West, middle, east.” His fingers drum on the table. “I can keep watch till you get back.”':'“Leave your boots here. People who leave boots have to come back.”']);
      const lily=bond(f,'Lily');
      if(lily)lines[0]=['table','Lily',lily==='sleeve'?
        'You pull the star over your hand. Lily touches your elbow. “We’ll go in a minute. Look.” She turns the letter over. Five names in five different hands.':
        'Lily turns the letter over. Beside the five names she’s drawn the star from the bend in the road. “So you know where to turn for home.”'];
      const elena=bond(f,'Elena'),daniel=bond(f,'Daniel'),leo=bond(f,'Leo');
      if(elena)lines[2]=['tea','Elena',elena==='pocket'?
        'Elena pats your coat. A little clink. “Good. There’ll be soup on the stove, whatever time you get in.”':
        '“Your key was in the lock at dawn.” Elena pours you some broth. “The watch got four people in out of the snow.”'];
      if(daniel)lines[3]=['measure','Daniel',daniel==='teach'?
        'Daniel slips a small rasp into your bag. “From Leo. He made the handle himself. Try the grip.”':
        'Daniel hands you the cord to tie his tool roll. “Take it. I’ve seen what you can do with a loose end.”'];
      if(leo)lines[4]=['siblings','Leo',leo==='lead'?
        'Leo takes the chair by the window. “I’ve got the east bell. You can sleep all the way to school.”':
        'Leo taps twice under the table. You answer on his knee. He keeps his hand over yours until the plates are cleared.'];
      clinicKeepsake(f,lines);
      if(visits.boots)lines.splice(-1,0,['boots','Lily','“Check your boots before you put them on. Trust me.” Lily shakes out both of them for you. A copper falls out, and she lets you have it.']);
      return {...meal,lines};
    }
    if(stage==='walk'){
      const lines=walk.lines.slice();
      if(f.dawn?.visits?.class)lines[0]=['desk','Amelia','Amelia slips her ruler into your bag for the rematch. You still owe her a question. “Leave me a margin in your lecture notes. I’ll check your sums.”'];
      const amelia=bond(f,'Amelia');
      if(amelia)lines[0]=['desk','Amelia',amelia==='study'?
        'Amelia cuts the beaded string in two. “Send me the sums they give you. We can still work them out together.”':
        'Amelia seals a page with wax. “The hardest one I could think of. No opening it till you’re on the road.”'];
      clinicKeepsake(f,lines);
      lines.splice(1,0,['letter','A note from Sen',m.review?
        'Inside your field book Sen has marked a page for corrections. “Keep the first answer too. I want my students to see how you found the mistake.”':
        'Sen has tucked a blank lesson sheet inside the cover. “Would you show next year’s candidates how you made your count?”']);
      if(f.dawn?.visits?.stair)lines.unshift(['stairs','Daniel','You make it down all six steps in silence, but Daniel catches you at the door. He’d rather you woke him, because he wants to see you off. “I’ll walk you to the gate. You earned the rest of that walk yourself.”']);
      return {...walk,lines};
    }
  }
}

// The lamp Sen asks for at the well. Optional, and never inferred from progress.
export const wellStand={x:414.95,z:204.7};
export const wellDark=f=>!!(f?.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.publicExam&&f.step===19&&
  !f.done&&!f.away&&!f.sealed&&!f.seen?.escort&&f.seen?.wellLamp!==true);
export function wellLamp(f){
  if(!f?.campaign||f.edition!==1||f.mode==='hardcore'||!f.publicExam||f.done||f.step<18)return null;
  if(f.seen?.wellLamp===true)return 'lit';
  return f.step<20?'dark':null;
}
export const inLampReach=(x,z)=>Math.hypot(x-wellStand.x,z-wellStand.z)<=1.9;
// Returns the recorded reply to remember, if a question was really asked at seven.
export function lightWell(f,x,z){
  if(!wellDark(f)||!inLampReach(x,z))return null;
  (f.seen??={}).wellLamp=true;
  const asked=f.child?.said?.lamp;
  return {memory:asked==='far'?'someone':asked==='why'?'inside':null};
}
export function wellMemory(f){
  if(f.seen?.wellLamp!==true)return '';
  const asked=f.child?.said?.lamp;
  if(asked==='far')return 'I told Elias nobody came this far. He told me about my mother. Tonight I lit the lamp at the well. I hope the driver can see it through the trees.';
  if(asked==='why')return 'I asked Elias if the monsters saw our light too. They do. I lit the lamp at the well anyway.'+
    (f.seen.escort?' I kept the ward open until everyone was inside.':'');
  return 'I lit the lamp at the ward well for the last cart. It showed the wet rope and a few yards of road.';
}

// Old slots can have the scholarship without a numerical score.
const hasScore=f=>Number.isInteger(f.score)&&f.score>=0&&f.score<=100;
export const examResult=f=>hasScore(f)?'Entrance exam '+f.score+'/100. ':'';
export const schoolGrade=f=>(f.seen?.homework==='six'?98:99)+(f.dawn?.visits?.class?.errors===0?1:0);
export const needsReview=f=>hasScore(f)&&schoolGrade(f)+f.score<197;
export function entranceGrade(f){
  const m=f.seen||{};
  const control=f.dawn?.lessons?.snag===1?2:1;
  // Retrying and correcting the public count still earns partial credit.
  return 90+({roster:3,inside:2,count:1}[f.answer]||0)+(m.revise?1:2)+
    (m.escort?2:0)+(f.sealed?1:0)+control;
}
export function examLine(f){
  if(f.seasons&&f.step===18&&f.line===0)return ['academy','Examiner Sen','The families gather under the arch. Sen turns the model so the children can see. “Explain your answer to the people you’ll be protecting. Anyone here can question it.”'];
  if(!f.publicExam)return;
  const m=f.seen||{};
  if(f.step===18&&f.line===2){
    const reply=f.answer==='roster'?'“Here’s the duty roster. You’re the first to ask for it.”':
      f.answer==='inside'?'“Forty patients are inside. Their healers must stay with them.”':
      f.answer==='count'?'“A hundred people might have magic. How many are children? We need people trained to guard the town.”':'Sen opens the duty roster.';
    return ['exam','Examiner Sen',reply+' She sets down seven counters. “Seven trained wardens. Two are ill. Three must patrol the road. Who’s left for the wall?”'];
  }
  if(f.step===18&&f.line===3)return ['model','Examiner Sen','“Take the counters to the lane. Show the families who’ll guard the wall. Then light the lamp at the well so the last cart can find its way in.”'];
  if(f.step===20)return [
    ['binding','The last thread','Once the child and the cart are safe inside, you cut the thread to seal the ward. The child tugs your sleeve. “I only knocked once each time. Something kept knocking back.”'],
    ['exam','Examiner Sen',(f.dawn?.lessons?.snag===1?
      '“One cut. You checked the sleeve before you looked at me.” ':
      f.dawn?.lessons?.snag>1?'“You stopped when the sleeve moved. I saw that.” ':
      '“I checked the sleeve myself. Every stitch is still there.” ')+
      (f.dawn?.lessons?.knot===1?'Across the yard, Amelia holds up a blue knot. ':
       f.dawn?.lessons?.knot>1?'You remember Amelia tying the ribbon again. “Once more.” ':'')+
      'Sen folds the marks away. “Come back at dawn.”']
  ][f.line];
  if(f.step===21&&f.line===0&&teaLetter(f))return ['letter','Lily’s note',teaLetter(f)+' '+(m.lastMeal==='draw'?'Six bowls on the back.':m.lastMeal==='name'?'Six names on the back.':'I fold it inside the letter.')];
  if(f.step===21&&f.line===2&&signal(f))return ['door','You',rememberedSignal(f)];
  if(f.step===21)return [
    ['letter','At the gate',m.lastMeal==='draw'?'Six little bowls on the back of the letter. The ink has bled through onto the seal.':m.lastMeal==='name'?'Six signatures on the back of the letter. You can still smell the gravy.':'You smooth the creases in the letter and hold it out to the porter.'],
    ['siblings','Daniel',!['letters','visits'].includes(m.promiseHome)?'Daniel checks the buckle on your satchel. “One more thing. Let us know you got there.”':m.promiseHome==='letters'?'“Market day,” Daniel says. “Even if all you write is that the food’s bad.” Amelia leans in. “Especially then.”':'“First snow,” Daniel says. “I’ll clear the road from our end.” Amelia nudges him. “We will.”'],
    ['door','You',m.farewell==='wrist'?'Two tugs on the thread. “I made it, Elias.”':'You remember the light Elias left in the window. “I made it, Elias.”'],
    ['academy','At the threshold','The porter reads your name and lays a brass key on a sealed envelope. “Sen says you can cut a thread without nicking a sleeve. Can you open this without scratching the key?”']
  ][f.line];
}
