// The hall shares the campaign save. Local room positions never leave ROOM.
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
  if(!h.register)return ['Chapter 3 · First roll','Read a register on either shelf at the north wall. Walk around the brass sun.'];
  if(!h.notes)return ['The missing bearing','Study at any desk. Compare your account with the other student’s sketch.'];
  if(!h.aligned)return ['Three moving rings','Inspect the orrery in the middle of the hall. Turn each ring to the bearing in your notes.'];
  if(!h.oath)return ['The first oath','Read the inscription at the centre of the north wall. Tell Sen how you’ll test the reading.'];
  return ['A field test','Leave by the south mat. Take a reading at the school post east of the washhouse.'];
}

export function hallScene(h,key,seen={}){
  const scene=(id,lines,choices,action)=>({id,lines,choices,action,indoor:true});
  if(key==='starHall:shelf'&&!h.register)return scene('register',[
    ['study','Chapter 3 · First roll','You slide the key into the slot beside your name. A drawer clicks open. Inside is a sketch of the south gate, dated the night of your exam.'],
    ['study','Examiner Sen',seen.watch==='lamp'?
      '“The child carried your lamp through the gate. My report just says ‘rescued’. Where would you begin?”':
      seen.watch==='rope'?'“I wrote ‘rescued’. The driver wrote ‘held the rope’. Yours is the third account. Where does it begin?”':
      '“You can call me Sen now. Your first paper is about the south road. Where does your account begin?”']
  ],[['child','With the child’s voice'],['guard','With the empty guard post']]);
  if(key==='starHall:study'&&h.register&&!h.notes)return scene('notes',[
    ['model','A second account',h.register==='child'?'“I drew that.” The student beside you taps two dots on the sketch. “I heard both knocks three minutes before you got there.”':'“I drew that.” The student beside you points to the empty post. “I watched its shadow walk all the way to the well.”'],
    ['desk','The margin','“Copper east, silver west, gold south.” She nods at the brass sun. “I tried it alone yesterday. That’s how I burnt the paper.”']
  ],null,'Copy the bearings');
  if(key==='starHall:orrery'&&h.notes&&!h.aligned)return scene('aligned',[
    ['exam','The brass sun',dialText(h)]
  ],null,'Record the reading');
  if(key==='starHall:altar'&&h.aligned&&!h.oath)return scene('oath',[
    ['crossing','The first oath','“A keeper counts the last traveller twice. Once at the crossing and once at home.” There are two empty sockets beneath the words.'],
    ['study','Examiner Sen','“The sun still counts one traveller outside.” Sen hands back your key. “We’ll start at the practice post. What will you check first?”']
  ],[['people','Count everyone again'],['glass','Test the instrument']]);
}

const field=(id,x,z,verb,title,hint,lines,choices,action)=>({
  id,x:x*16,y:z*16,verb,title,hint,lines,choices,action
});
export function fieldStop(f){
  if(f.step!==21||!f.hall?.oath)return;
  const h=f.hall,m=f.seen||{};
  if(!m.soundPost)return field('soundPost',418.2,196.5,'Sound','The silent post',
    'Tap Sound at the red practice post. Listen for a second note.',[
      ['binding','A familiar groove','Amelia’s blue knot is still there. You fit the key into the groove below it. Sen steps back. “Once. Then take your hand away.”'],
      ['model','Your field book',h.oath==='people'?'You count six people in the lane. Seven shadows reach the wall. The extra one points south.':'You cover the glass with your sleeve. The needle still turns. The pull comes from the well.']
    ],null,'Follow the echo');
  if(!m.wellTest)return field('wellTest',415.4,205.5,'Compare','The seventh shadow',
    'Go south to the well. Test what moves when the bucket moves.',[
      ['river','At the well','The bucket hangs motionless. Two shadows lie across the water. You take the handle.'],
      ['river','You','The counting cord is taut. A nick in the rim catches your thumb where Leo once held the handle. What will you try?']
    ],[['slack','Let the rope go slack'],['shade','Cover the reflected sun']]);
  if(!m.echo)return field('echo',416.6,199.7,'Mark','A mark in the lane',
    'Bring the key back to the lane. Trace the moving shadow across the paving.',[
      ['model','Under the paving',m.wellTest==='slack'?'The rope went slack. The line on the stones stayed tight. You take a stick of chalk from your pocket.':'The reflection vanished. The white line underneath it stayed. You follow it back up the lane.'],
      ['study','The second mark','You lay the key across the chalk. Two knocks travel up through the teeth. A line of chalk creeps north under the arch. At its end a keyhole opens in the stone.']
    ],null,'Keep the rubbing');
  const report=field('dispatch',416.5,193,'Report','Your first field report',
    m.archive?'Meet Sen at the arch. Choose what to send to Ilsa.':'Follow the chalk to the college arch. Use Report to open the stair beneath it.',[
      ['letter','Examiner Sen',m.archive==='paper'?'“You lost the rubbing?” Sen opens the register. A wet copy is drying between the pages. “You’ve been downstairs less than a minute.”':
        m.archive==='cuff'?'Sen catches your bare wrist. “I heard you calling from below.” A scrap of your cuff slides under the door. “You were already standing here.”':h.register==='child'?'“You took the child’s word for it.” Sen lays your rubbing beside the first account. “Two knocks. Now we have them in your hand, too.”':'Sen folds your rubbing along the line of the empty post. “Look where the shadow ends.” The two marks meet under the school.'],
      ['letter','Examiner Sen','“Ilsa keeps the city register. She can check the names against ours.” Sen folds the page around your key. “What should she look for?”']
    ],[['sound','Two knocks beneath the school'],['line','A shadow without a body']]);
  if(m.archive){
    report.evidence=m.archive;
    report.register=h.register;
    report.lines.splice(1,0,['study','Examiner Sen',m.archive==='cuff'
      ? '“Don’t let it finish a seam.” Sen winds the black thread around her watch. The hands start going backwards.'
      : '“Ask me something it couldn’t know.” You ask what she did when the child called. She takes out her watch. It’s still stopped at the minute she ended the exam.']);
  }
  return report;
}
