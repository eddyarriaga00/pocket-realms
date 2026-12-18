// Extra stops live between existing checkpoints. Never renumber a saved page.
const stop=(id,x,y,verb,title,hint,lines,action,choices)=>({
  id,x:x*16,y:y*16,verb,title,hint,lines,action,choices
});
// Answer with a stroke once the cart clears the ward.
export const sealReady=f=>f?.edition===1&&f.step===19&&!f.done&&!f.sealed&&
  (f.seen?.cart==='wait'||f.seen?.straggler);
const stops={
  0:stop('snare',440.5,212.5,'Inspect','Check the last snare','Walk up the road and tap the hare, or use Inspect.',[
    ['bank','A loop of copper','The wire tightens when the hare moves. Black ice crawls up the road. Do you untwist the loop here, or lift it clear and follow the tracks?']
  ],null,[['free','Open the loop'],['track','Lift the wire and follow the frost']]),
  1:stop('measure',441.6,206,'Touch','Find the twelfth notch','Look for the red post on the right, halfway home.',[
    ['crossing','The night you were born','You know this sound. Your father once pressed the bell into Elias’s hand. “They follow the ringing. If anyone can teach a bell to lie, it’s you.”'],
    ['bell','A hundred bells','Elias made it ring in a hundred places at once. He carried you away through the shallows. Your parents took the only road that still had a bell of its own.'],
    ['boots','Age seven · At the window','“You could have told me they were coming back.” Elias set your boots by the fire. “Then you’d have sat by that window every night.”'],
    ['measure','This morning · Elias','He stretched a piece of thread from the ground to the top of your head. “Twelve,” he said. “One more winter and we’ll need a taller post.”'],
    ['river','The walk','“When you were small, I used to put you inside my coat and walk the length of the river.” You asked if you cried that much. “No. I liked the walk.”'],
    ['knot','Now · The red post','His measuring thread is still here. It runs from the newest notch to the cottage. As you touch it, the line pulls tight.']
  ],'Follow the thread'),
  2:stop('farewell',439.5,210.5,'Turn','Escape to the birches','Run back to the lamp. Look back when the thread goes slack.',[
    ['escape','The length of the clearing','You pass the post. The thread burns across your palm. At the birches you feel him give it two little tugs. The old signal for safe.'],
    ['breach','Elias Veyr','You turn. The thing beneath the house has your shadow in its teeth. Elias lets go of the doorframe with his last free hand and pulls the thing down with him.'],
    ['cairn','Dawn','The ground closes. For a long time you stand with the loose end in your hand. You tug twice. Nothing comes back.']
  ],null,[['wrist','Tie the thread to your wrist'],['wick','Weave it into the lamp wick']]),
  8:stop('rest',439.5,210.5,'Steady','Rest Daniel at the lamp','Guide the Arlens north to the wayside lamp.',[
    ['splint','Halfway home','Daniel’s good knee buckles. You catch him. “How far now?” Behind him Elena has started counting the seconds between his breaths.']
  ],null,[['song','Count the steps with him'],['shoulder','Put his arm around you']]),
  10:stop('linen',416.6,199.7,'Sort','Sort the linen with Amelia','Take the basket to the middle of the street.',[
    ['stairs','Two blue stitches','“See the little crosses? Two for the fever beds. One for the kitchen.” Amelia shows you a corner she has unpicked three times. “I’d rather be building bridges. Don’t tell Dad.”']
  ],null,[['bridge','Ask her to draw you a bridge'],['trade','Trade sewing for help with maths']]),
  14:stop('homework',416.6,199.7,'Study','Measure the school ward','Meet Amelia in the street and solve her ward problem.',[
    ['ward-plan','Amelia’s diagram','“A ward runs thirty paces in a straight line. Set a post at each end and one every five paces in between. How many posts do we order?”']
  ],null,[['six','Six posts'],['seven','Seven posts']]),
  16:stop('shift',415.4,205.5,'Fill','Start the night shift','Fill the copper kettle at the well before reporting to Elena.',[
    ['kitchen','The winter rota','Six names on the night rota. Five crossed out. Under yours someone has written a second name, in the same spidery hand as the numbers in your maths book.'],
    ['desk','Amelia','“Of course I’m coming. If you get in, I get the whole desk.” She takes the other handle, just as she did on your first morning here.']
  ],'Carry the kettle'),
  17:stop('fee',414.5,196.5,'Collect','Collect the exam fee','Go home for your wages and say goodbye to Daniel.',[
    ['boots','A birthday present','Daniel has resoled your boots. Under the left tongue, where a stone used to catch, he has stitched a little pocket for your examination coins.'],
    ['ticket','Daniel','“You earned every one. Even so, count them before you go. Last night Leo paid the baker with a button.”']
  ],'Take the coins'),
  19:stop('cart',416.6,199.7,'Check','Check the last cart','Meet the driver halfway up the street before sealing the ward.',[
    ['lantern','A second light','The driver rings once. In the mirror on the cart you see a second light far down the road. It has stopped moving. The examiner lifts her watch.']
  ],null,[['wait','Leave the gate open and signal again'],['scout','Run back to the well to check']])
};
const scout=stop('straggler',415.4,205.5,'Guide','Bring the last traveler in','Return to the well. Someone is still outside.',[
  ['boots','A small pair of boots','A child is sitting under the well roof with a broken sandal. You kneel to tie it. By the time you stand, the driver has turned his cart around to meet you.']
],'Walk him through');
const winterChoice=stop('winterChoice',440.5,201.9,'Rest','Your first winter','Choose when to leave the forest.',[
  ['study','The empty chair','Elias’s desk is yours now. You can spend this winter helping the people who use the road. Once you turn fifteen, the first winter will be over.']
],null,[['stay','Stay at 12 · Open winter quests'],['grow','Three winters later · Age 15']]);
// Stand on the paving beside the lamp. The old pole centre remains
// inside the interaction radius for saves made before this change.
const signal={...stops[2],x:440.4*16};
export function passage(f){
  if(f?.edition!==1||f.done||f.away||(f.line!=null&&!f.interlude))return null;
  if(f.step===5&&f.interlude==='winter')return winterChoice;
  if(f.step===2&&f.household?.escape==='outside'&&!f.seen?.farewell)return signal;
  const s=f.step===19&&f.seen?.cart==='scout'?scout:stops[f.step];
  return s&&!f.seen?.[s.id]?s:null;
}
export const awakening=f=>f?.edition===1&&f.step===3&&!f.awakened&&!f.defeated&&!f.done;
export function schoolMark(f){return f.seen?.homework==='six'?98:99}
export function memories(f){
  const m=f.seen;
  if(!m)return '';
  const notes=[
    m.snare&&(m.snare==='free'?'I let the hare go. It knew which way to run.':'I followed the hare to the lamp. Black frost grew in my footprints.'),
    f.bell&&(f.bell==='read'?'Elias moved my bell. He scratched a warning inside the rim.':'If the bell rings, take the north window. Run to the birches.'),
    m.measure&&'Elias measured twelve winters on the red post.',
    m.farewell&&(m.farewell==='wrist'?'I wear the length of thread that held us together.':'The last thread between us burns in the lamp.'),
    f.awakened&&'I cut through the shade’s attack. Eclipse has no ceiling.',
    f.promise&&(f.promise==='light'?'I promised Elias I would keep the lamp lit.':'I told Elias he gave me a home.'),
    m.rest&&(m.rest==='song'?'It took us eighty-six steps to reach the cottage.':'Daniel leaned on me all the way to the door.'),
    m.linen&&(m.linen==='bridge'?'Amelia wants to build bridges.':'I mend sheets. Amelia checks my sums.'),
    f.family&&(f.family==='both'?'I signed the register under Elias Veyr, Daniel Arlen and Elena Arlen.':'Daniel and Elena signed their names beside mine.'),
    m.homework&&'Six spans. Seven posts. Count both ends.',
    m.shift&&'Amelia worked the night shift with me.',
    m.fee&&'My exam money fits in my boot.',
    (m.straggler||m.cart==='wait')&&'We left a light for the last child.',
    f.entry==='lamp'&&'My first field entry is about the lamp Elias left by the road.',
    f.entry==='well'&&'My first field entry is about the light I hung at the ward well.',
    f.college&&'Aetheris paid my tuition, lodging and books. The school sent me to Ilsa.'
  ].filter(Boolean);
  return '<details class="jentry"><summary>My notebook · '+notes.length+'</summary>'+notes.reverse().map(n=>'<p>'+n+'</p>').join('')+'</details>';
}
