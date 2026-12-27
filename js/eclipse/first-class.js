// The hall shares the campaign save. Local room positions never leave ROOM.
// Load only. The farewell and hall share step 21. A saved field clue
// outranks a missing admission flag, but never implies a particular answer.
const outdoor=['soundPost','wellTest','echo','dispatch','receipt'];
const inArchive=f=>f.archiveCheckpoint?.stage==='shelf'||f.archiveCheckpoint?.stage==='gate';
export function restoreCollege(f){
  if(f.step!==21||f.done)return;
  const m=f.seen??={};
  const checkpoint=inArchive(f);
  const page=outdoor.indexOf(f.dialogueStop);
  const field=page>=0||checkpoint||m.archive||m.dispatch||m.echo||m.wellTest||m.soundPost||
    f.hall?.intake||f.hall?.laundry||f.hall?.record;
  if(!(field||f.hall||(f.publicExam&&f.line==null)))return;
  f.publicExam=true;
  f.age=Math.max(18,f.age||0);
  const h=f.hall&&typeof f.hall==='object'?f.hall:(f.hall={});
  if(h.pins!=null){
    const pins=typeof h.pins==='string'?Number(h.pins):h.pins;
    h.pins=Number.isInteger(pins)&&pins>=0&&pins<=3?pins:0;
    if(h.pins)h.notes=true;
  }
  if(field){
    h.oath||=true;
    // Reaching a station proves the previous leg was completed. Keep
    // missing choices anonymous and let a newer record override stale text.
    if(page>0)m[outdoor[page-1]]||=true;
    if(h.record)h.intake=h.laundry=true;
    if(m.archive||m.dispatch){
      // The recorded choice is more specific than a legacy completion bit.
      if(m.archive===true&&f.archiveCheckpoint?.stage==='gate'&&
         ['cuff','paper'].includes(f.archiveCheckpoint.choice))m.archive=f.archiveCheckpoint.choice;
      delete f.archiveCheckpoint;
    }
    if(checkpoint||m.archive||m.dispatch)m.echo=true;
    if(m.echo)m.wellTest||=true;
    if(m.wellTest)m.soundPost=true;
  }
  // Only outdoor conversations use the main page cursor after admission.
  if(page>=0){
    if(f.away||f.dialogueStop!==(m.dispatch?'receipt':outdoor[fieldLeg(f)])){
      delete f.dialogueStop;delete f.line;delete f.interlude;
    }else{
      f.interlude=true;
      const n=Number(f.line);
      f.line=Number.isInteger(n)&&n>=0?n:0;
    }
  }else if(f.line!=null&&!f.interlude)delete f.line;
  // An interrupted descent takes priority over a stale report page.
  if(checkpoint&&f.interlude&&!m.archive&&!m.dispatch)f.line=0;
}
const bearings=['north','east','south','west'];
const rings=['Copper','Silver','Gold'];
export const target=[1,3,2];
export function dialText(h){
  const i=h.pins||0;
  if(i<3&&h.dial===target[i])return rings[i]+' ring · '+bearings[h.dial]+'. The holes line up. Lock the pin.';
  return i===3?'The three rings hold. A white thread runs from the brass sun to the well.':
    rings[i]+' ring · Facing '+bearings[h.dial||0]+'. '+(h.miss?'The pin slipped. ':'')+
    'Set it to '+bearings[target[i]]+'. Then lock the pin.';
}
export function turn(h,delta){
  const i=h.pins||0;
  if(i===3)return;
  if(delta){
    h.dial=((h.dial||0)+delta+4)%4;
    h.miss=false;
  }else if(h.dial===target[i]){
    h.pins=i+1;h.dial=0;h.miss=false;
  }else h.miss=true;
}

export function hallHint(h){
  const goal=hallStation(h);
  if(goal==='shelf')return ['Aetheris · First roll','Read the class list on either shelf along the north wall.'];
  if(goal==='study')return ['The missing bearing','Use Study at a desk to compare what you saw with another student’s sketch.'];
  if(goal==='orrery')return ['Three moving rings','Inspect the orrery, the brass sun in the center of the hall. Use your notes to line up the rings.'];
  if(goal==='altar')return ['The first oath','Read the inscription on the north wall. Tell Sen how you’ll check what the brass sun showed you.'];
  return ['A field test','Leave by the south mat. Take a reading at the school post east of the washhouse.'];
}

export function hallScene(h,key,seen={}){
  if(key!=='starHall:'+hallStation(h))return;
  const scene=(id,lines,choices,action)=>({id,lines,choices,action,indoor:true});
  if(key==='starHall:shelf'&&!h.register)return scene('register',[
    ['study','Aetheris · First roll',seen.lastMeal==='draw'?
      'Six little bowls show through the paper as you set your letter down. The brass key fits beside your name. Inside the drawer is a sketch of the south gate on exam night.':
      seen.lastMeal==='name'?'Your name looks strange here without the other five. You turn the key beside it. In the drawer is a sketch of the south gate on exam night.':
      'You slide the key into the slot beside your name. A drawer clicks open. Inside is a sketch of the south gate, dated the night of your exam.'],
    ['study','Examiner Sen',seen.watch==='lamp'?
      '“My report says I saw a child get rescued. It leaves out the part where that child held the lamp for the driver. Where would you start the story?”':
      seen.watch==='rope'?'“I wrote that the child was rescued. The driver remembers the child holding the rope. You were there too. Where would you start?”':
      '“You can call me Sen now. For your first paper, tell me what happened at the south gate on exam night. Where would you start?”']
  ],[['child','With the child’s voice'],['guard','With the empty guard post']]);
  if(key==='starHall:study'&&h.register&&!h.notes)return scene('notes',[
    ['model','A second account',h.register==='child'?'“I drew that.” The student beside you taps two dots on the sketch. “I heard both knocks three minutes before you got there.”':
      h.register==='guard'?'“I drew that.” The student beside you points to the empty post. “I watched its shadow walk all the way to the well.”':
      '“I drew that.” The student beside you flattens the sketch. “This corner was still burning when I found it.”'],
    ['desk','The margin','“Hold the page flat.” Under the scorch mark you find instructions for the brass sun. “Point the copper ring east, silver west and gold south. Give it a try.”']
  ],null,'Copy the bearings');
  if(key==='starHall:orrery'&&h.notes&&!h.aligned)return scene('aligned',[
    ['exam','The brass sun',dialText(h)]
  ],null,'Record the reading');
  if(key==='starHall:altar'&&h.aligned&&!h.oath)return scene('oath',[
    ['crossing','The first oath','“A keeper counts the last traveller twice. Once at the crossing and once at home.” There are two empty sockets beneath the words.'],
    ['study','Examiner Sen','“I saw the last cart come in. The brass sun says we left someone outside.” Sen hands back your key. “Check the red post. What will you look for first?”']
  ],[['people','Count everyone again'],['glass','Test the instrument']]);
}

const field=(id,x,z,verb,title,hint,lines,choices,action)=>({
  id,x:x*16,y:z*16,verb,title,hint,lines,choices,action
});
export function fieldStop(f){
  if(f.step!==21||!f.hall?.oath||f.done)return;
  const h=f.hall,m=f.seen||{};
  // A surviving report with no city handoff needs only Sen's receipt.
  if(m.dispatch)return field('receipt',416.5,193,'Collect','A letter for Ilsa',
    'Choose Collect at the north arch. Take Sen’s letter to Ilsa.',[
      ['letter','Examiner Sen','“I sent your report ahead.” Sen seals the letter. “Give this to Ilsa, the city registrar. Ask her to compare my handwriting with the copy she received.”']
    ],null,'Take the letter');
  const leg=fieldLeg(f);
  if(leg===0)return field('soundPost',418.2,196.5,'Sound','The silent post',
    'Choose Sound at the red post east of the washhouse. Listen after the first knock.',[
      ['binding','A familiar groove','Amelia’s blue knot is still there. Beneath it, the old groove in Daniel’s bench. '+(h.nightRoom?'Yui’s last lesson comes back to you. Let the extra knock go unanswered.':'Sen says, “Strike once. Then take your hand away.”')],
      ['model','Your field book',h.oath==='people'?'Six people in the lane. Seven shadows on the wall. As you count a second time, one slips down the wall and heads for the well.':h.oath==='glass'?'You cover the glass. The needle turns south under your sleeve. From the well comes the squeal of a wet rope.':'A second knock answers from the well. The rope creaks, but nobody is drawing water.']
    ],null,'Follow the echo');
  if(leg===1)return field('wellTest',415.4,205.5,'Compare','The seventh shadow',
    'Choose Compare at the ward well south of the post. Watch the bucket’s shadow.',[
      ['river','At the well','The bucket hangs motionless. Two shadows lie across the water. '+(h.wardLab?'You grip the handle. There it is again. The tug from Hana’s end of the wire.':'You take the handle.')],
      ['river','You','The cord pulls tight. Your thumb finds the nick Leo left in the handle. How will you tell which shadow belongs to the bucket?']
    ],[['slack','Let the rope go slack'],['shade','Cover the reflected sun']]);
  if(leg===2)return field('echo',416.6,199.7,'Mark','A mark in the lane',
    'Choose Mark in Chalk lane north of the well. '+(h.record?'Keep the rubbing for Sen.':
      h.laundry?'Optional · Check the infirmary book for a matching slip.':
      h.intake?'Optional · Check the washhouse linen for a matching stitch.':
      'Optional · Compare the infirmary book with the washhouse linen.'),[
      ['model','Under the paving',m.wellTest==='slack'?'The rope went slack, but the white line on the stones didn’t move. You reach for your chalk.':m.wellTest==='shade'?'The reflection vanished. The white line underneath it stayed. You follow it back up the lane.':'A white line runs from the well to the middle of the lane. You kneel to take a rubbing.'],
      ['study','The second mark','You feel two knocks through the key. The chalk line spreads north and stops at a brass plate beneath the college arch. Another knock comes from below.']
    ],null,'Keep the rubbing');
  const report=field('dispatch',416.5,193,'Report','Your first field report',
    m.archive?'Choose Report at the north arch to tell Sen what happened.':
      f.archiveCheckpoint?.stage==='gate'?'Choose Report at the north arch to return to the archive steps.':
      f.archiveCheckpoint?.stage==='shelf'?'Choose Report at the north arch to resume at the fourth shelf.':
      'Choose Report at the brass plate under the north arch to open the stair.',[
      ['letter','Examiner Sen',m.archive==='paper'?'“You lost the rubbing?” Sen opens the register. A wet copy is drying between the pages. “You’ve been downstairs less than a minute.”':
        m.archive==='cuff'?'Sen catches your bare wrist. “I heard you calling from below.” A scrap of your cuff slides under the door. “You were already standing here.”':h.register==='child'?'“You believed the child about the knocks.” Sen sets your rubbing beside the first sketch. “Look. The same two marks on both.”':h.register==='guard'?'Sen folds your rubbing along the line of the empty post. “Look where the shadow ends.” The two marks meet under the school.':'Sen spreads the rubbing across her desk. “Show me where you heard it.”'],
      ['letter','Examiner Sen',h.register==='child'?
        '“You started with the child’s voice. Now whatever’s down there knows yours, too.” Sen seals a letter for Ilsa, the city registrar. “What should I warn her about?”':
        h.register==='guard'?'“You found an empty guard post and a shadow at the well.” Sen uncaps her pen. “What did you see for yourself? That’s what Ilsa needs to know.”':
        '“Start with what you saw for yourself.” Sen holds her pen above the report. “What should I write to Ilsa?”']
    ],[['sound','Two knocks beneath the school'],['line','A shadow without a body']]);
  if(m.archive==='paper'||m.archive==='cuff'){
    report.evidence=m.archive;
    report.register=h.register;
    report.lines.splice(1,0,['study','Examiner Sen',m.archive==='cuff'
      ? '“Don’t let it finish a seam.” Sen winds the black thread around her watch. The hands start going backwards.'
      : '“Ask me something it couldn’t know.” You ask what she did when the child called. She takes out her watch. It’s still stopped at the minute she ended the exam.']);
  }
  if(h.record==='seal')report.lines.at(-1)[2]='Sen locks the two slips in her desk. “Daniel was with me at the gate when that seventh strip was signed. I’ll take his statement. What should Ilsa check at the city register?”';
  if(h.record==='copy')report.lines.at(-1)[2]='“Good. You kept the children’s names out of the report. The ink can’t copy what it can’t see.” Sen sketches the single stitch. “What else should Ilsa check?”';
  return report;
}

// Shared by the pocket compass and the hall plan. Each shelf and desk works.
export function hallStation(h){
  return h.oath?'exit':h.aligned?'altar':h.notes?'orrery':h.register?'study':'shelf';
}

// The chalk in the street and the field book follow the same survey.
// Reveal the north branch only after the rubbing is complete.
const lane=[416.6,199.7];
const toWell=[[418.2,196.5],[417.35,197.56],[417.6,198.35],lane,
  [416.36,200.46],[416.82,201.8],[416,203.3],[415.55,204.7],[415.4,205.5]];
const toLane=toWell.slice(3).reverse();
const toArch=[lane,[416.25,198.8],[416.85,197.45],[416.45,196.25],[416.8,194.85],[416.5,193]];
export const fieldPaths=[[],toWell,toLane,toArch];
export function fieldLeg(f){
  if(!f?.hall?.oath||f.done||f.seen?.dispatch)return 0;
  return inArchive(f)||f.seen?.archive||f.seen?.echo?3:f.seen?.wellTest?2:f.seen?.soundPost?1:0;
}

// Earlier visits to these rooms must not count as field evidence. Record
// each find only when its last page closes, in either order.
export function counterfoil(f,key){
  const h=f.hall;
  if(!h?.oath||f.done||f.seen?.dispatch)return;
  const linen=key==='washHome:wash';
  if(!linen&&key!=='herbHall:brew')return;
  const evidence=linen?'laundry':'intake';
  const other=linen?h.intake:h.laundry;
  const lines=[linen?
    ['knot','The clean edge','Inside the fold is Elena’s laundry tally for the night of the exam. Six bundles out. Six back. Each strip has two blue stitches.']:
    ['study','The last column','The book lists six children who went home. Daniel signed for all six. A seventh slip is stuck to the binding. '+(h.inkRoom?'You hold it over the first slip, as Kei taught you. Daniel’s signature runs backwards.':'His name is on that one too, backwards.')]];
  if(h.record){
    lines.push(['letter','Your copy',h.record==='seal'?'The originals are safe. Even through the paper you can feel the stitches.':h.record==='copy'?'You left the names out. A single blue stitch marks the place in your book.':'You have already compared both slips for Sen.']);
  }else if(other){
    lines.push(['letter','The seventh strip','You hold the slips to the light. The seventh has one blue stitch. Elena always sews two, but you can only see the second from the back. Someone copied the front. What will you take to Sen?']);
  }else{
    lines.push(linen?
      ['study','A torn counterfoil','Each strip has a matching half in the intake book. The infirmary is across the lane, east of the well.']:
      ['knot','A single stitch','There’s blue thread in the strip. Elena keeps the matching tallies inside the clean linen at the washhouse.']);
  }
  return {id:'counterfoil',evidence,lines,action:'Keep in notebook',
    choices:other&&!h.record?[['copy','Copy the stitch. Leave the names out.'],['seal','Seal both slips for Sen.']]:null};
}
