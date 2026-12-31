import {winterMemories} from './winter-memories.js';
import {bondNotes} from './arlen-bonds.js';
import {livedHistory,spoolMemory,bridgeMemory} from './starts.js';
import {fieldStop} from './first-class.js';
import {cartOutside,examStop,schoolGrade,examResult,wellMemory} from './exam.js';
import {seasonStop} from './seasons.js';
import {familyMemory} from './years.js';
import {settlementStop} from './settlement.js';
import { rainTrail } from './prologue.js';
import { longRoad, huntStop } from './hunt.js';
// Extra stops live between existing checkpoints. Never renumber a saved page.
const stop=(id,x,y,verb,title,hint,lines,action,choices)=>({
  id,x:x*16,y:y*16,verb,title,hint,lines,action,choices
});
// Answer with a stroke once the cart clears the ward.
export const sealReady=f=>f?.edition===1&&f.step===19&&!f.done&&!f.sealed&&
  (f.publicExam?!!f.seen?.escort:f.seen?.cart==='wait'||f.seen?.straggler);
/* The last snare of the line: out on the east hunting path, well beyond the cottage clearing. */
export const SNARE=[461,204];
const rainStops=rainTrail(stop), roadStops=longRoad(stop);
const stops={
  0:stop('snare',SNARE[0],SNARE[1],'Inspect','Check the last snare','The last snare is set on the east hunting path, a long way from home. Tap the hare, or use Inspect.',[
    ['bank','A loop of copper','The wire cuts into the hare’s leg. Black ice spreads along the path. Will you take time to undo the snare or lift the wire and follow the trail?']
  ],null,[['free','Free the hare'],['track','Lift the wire and follow the frost']]),
  1:stop('measure',441.6,206,'Touch','Find the twelfth notch','Touch the red post halfway between the lamp and the cottage.',[
    ['crossing','The night you were born','You know this sound. Your father once pressed the bell into Elias’s hand. “They follow the ringing. If anyone can teach a bell to lie, it’s you.”'],
    ['bell','A hundred bells','Elias made the bell ring in a hundred places at once. He carried you through the shallows while your parents ran east to draw the Hunter away.'],
    ['boots','Age seven · At the window','“You could have told me they were coming back.” Elias set your boots by the fire. “Then you’d have sat by that window every night.”'],
    ['measure','This morning · Elias','He stretched a piece of thread from the ground to the top of your head. “Twelve,” he said. “One more winter and we’ll need a taller post.”'],
    ['river','The walk','“When you were small, I used to put you inside my coat and walk the length of the river.” You asked if you cried that much. “No. I liked the walk.”'],
    ['knot','Now · The red post','His measuring thread is still here. It runs from the newest notch to the cottage. As you touch it, the line pulls tight.']
  ],'Follow the thread'),
  2:stop('farewell',439.5,210.5,'Turn','Escape to the birches','Run back to the lamp. Look back when the thread goes slack.',[
    ['escape','The length of the clearing','The thread burns across your palm as you run. At the birches you feel two gentle pulls. Elias is telling you he’s safe.'],
    ['breach','Elias Veyr','You turn back. The creature under the cottage has your shadow in its teeth. Elias lets go of the doorframe and drags it down into the breach with him.'],
    ['cairn','Dawn','The ground closes over Elias. You tug twice and wait. The thread hangs loose in your hand.']
  ],null,[['wrist','Tie the thread to your wrist'],['wick','Weave it into the lamp wick']]),
  8:stop('rest',439.5,210.5,'Steady','Rest Daniel at the lamp','Guide the Arlens north to the wayside lamp.',[
    ['splint','At the wayside lamp','Daniel’s good knee buckles. You catch him. “How far now?” Behind him Elena has started counting the seconds between his breaths.']
  ],null,[['song','Count the steps with him'],['shoulder','Put his arm around you']]),
  10:stop('linen',416.6,199.7,'Sort','Sort the linen with Amelia','Take the basket to the middle of the street.',[
    ['stairs','Amelia','“Sew two blue crosses on the sheets for fever patients. One on the kitchen cloths.” Amelia sighs. “I’d rather build bridges. Don’t tell Dad.”']
  ],null,[['bridge','Ask her to draw you a bridge'],['trade','Trade sewing for help with maths']]),
  14:stop('homework',416.6,199.7,'Study','Measure the school ward','Meet Amelia north of the well. Count the posts for your first school assignment.',[
    ['ward-plan','Amelia','“Happy sixteenth! We need posts to hold up a protective spell called a ward. The line’s thirty paces long. A post at each end and one every five paces. How many posts?”']
  ],null,[['six','Six posts'],['seven','Seven posts']]),
  16:stop('shift',415.4,205.5,'Fill','Start the night shift','Fill the copper kettle at the well before reporting to Elena.',[
    ['kitchen','The winter rota','You’ll need every night shift until spring to pay the exam fee. Someone has signed up beside you. You’d know Amelia’s crooked handwriting anywhere.'],
    ['desk','Amelia','“Of course I’m coming. If you get in, I get the whole desk.” She takes the other handle, just as she did on your first morning here.']
  ],'Carry the kettle'),
  17:stop('fee',414.5,196.5,'Collect','Collect the exam fee','Collect your wages from Daniel at the washhouse before the exam.',[
    ['boots','A birthday present','Eighteen today. Daniel has resoled the boots you wore on night duty. Under the left tongue he’s stitched a pocket just big enough for your exam fee.'],
    ['desk','Amelia','She has moved her bridge drawings onto her own half of the desk. On yours lies Elias’s old pencil, freshly sharpened. “In case you come home with a question.”'],
    ['ticket','Daniel','He tips your wages into your palm. “You earned every one. Count them anyway. Last night Leo paid the baker with a button.” You tuck the exam coins into the pocket and lace your boot.']
  ],'Head to the exam'),
  19:stop('cart',416.6,199.7,'Check','Check the last cart','Meet the driver halfway up the street before sealing the ward.',[
    ['lantern','A second light','The cart driver rings his bell once. In his mirror you spot another light by the well. Someone’s still out there. The examiner checks her watch.']
  ],null,[['wait','Leave the gate open and signal again'],['scout','Run back to the well to check']])
};
const scout=stop('straggler',415.4,205.5,'Guide','Bring the last traveler in','Return to the well. Someone is still outside.',[
  ['boots','A small pair of boots','A child is sitting under the well roof with a broken sandal. You kneel to tie it. By the time you stand, the driver has turned his cart around to meet you.']
],'Walk him through');
const winterChoice=stop('winterChoice',440.5,201.9,'Rest','Your first winter','Choose when to leave the forest.',[
  ['study','The empty chair','You can stay twelve and help travelers through the winter. If you skip ahead to fifteen, these winter errands will end.']
],null,[['stay','Stay at 12 · Open winter quests'],['grow','Three winters later · Age 15']]);
stops[2].choiceDeeds={wrist:'wrist',wick:'wick'};
// Stand on the paving beside the lamp. The old pole centre remains
// inside the interaction radius for saves made before this change.
export const lampPaving={x:440.4*16,y:210.5*16};
const signal={...stops[2],...lampPaving};
const rest={...stops[8],...lampPaving,hint:'Walk north to the lamp by the birches. Choose Steady to help Daniel keep his footing.'};
// Keep the measuring cord and the supper detour, without revealing the child's origins.
const rainPost={...stops[1],morning:true,lines:[
  ...stops[1].lines.slice(3,5),
  ['knot','Now · The red post','“Stay outside!” Elias calls. A board cracks. Something heavy hits the floor. “Elias?” No answer. The thread pulls tight against your fingers. You follow it to the door.']
]};
const wardRest={...rest,hint:'Choose Steady at the lamp by the birches to help Daniel keep his footing.'};
const wardLinen={...stops[10],hint:'Choose Sort beside Amelia’s basket, in the street north of the well.'};
export function passage(f){
  if(f?.edition!==1||f.done||f.away||(f.line!=null&&!f.interlude))return null;
  if(f.dawn&&f.step===0){
    const road=!!f.dawn.road,stop=road?huntStop(f,roadStops):rainStops.find(s=>!f.seen?.[s.id]);
    if(stop?.id==='waking'&&f.child?.done){
      const supper=f.child.said?.lastSupper;
      const memory=supper==='rag'?'Last night Elias turned two floury thumbprints into an owl. You listen for his laugh.':
        supper==='stool'?'You remember how he fixed your stool last night. “Now try.” You put a little weight on your knee.':'';
      return {...stop,lines:[
        ['bank','Under the cedars','Yesterday you were having tea with Elias. At dusk today you heard his voice calling from both ends of the trail. You ran until your knee gave out. '+(road?'There are no birches here, and no lamp. Only cedars, and an old road.':'Beyond the birches, the lamp is dark.')],
        memory&&road?['knot','A little wooden fish','You feel the chipped fin of the little wooden fish in your fist. '+memory]:stop.lines[1]
      ]};
    }
    return stop||null;
  }
  if(f.dawn&&f.step===1&&!f.seen?.measure)return rainPost;
  if(f.hall)return fieldStop(f)||null;
  if(f.publicExam&&(f.step===18||f.step===20||cartOutside(f)||f.step===19&&f.seen?.escort))return examStop(f)||null;
  const road=seasonStop(f)||settlementStop(f);
  if(road)return road;
  if(f.step===5&&f.interlude==='winter')return winterChoice;
  if(f.step===2&&f.household?.escape==='outside'&&!f.seen?.farewell)return signal;
  const ward=f.dawn&&f.campaign&&f.age===12&&f.mode!=='hardcore';
  if(f.step===8&&f.dawn&&!f.seen?.rest)return ward?wardRest:rest;
  if(f.step===10&&ward&&!f.seen?.linen)return wardLinen;
  const s=f.step===19&&f.seen?.cart==='scout'?scout:stops[f.step];
  return s&&!f.seen?.[s.id]?s:null;
}
export const awakening=f=>f?.edition===1&&f.step===3&&!f.awakened&&!f.defeated&&!f.done;
// A defeated shade is proof of the first cut even on saves from before
// the awakening record existed. Never rewrite a known historical level.
export function restoreAwakening(f,level){
  if(f.step===3&&(f.awakened||f.defeated))delete f.line;
  if(f.step===3&&f.defeated||f.step===4||f.step===5){
    f.awakened=true;
    if(!(f.awakeLevel>=1))f.awakeLevel=level;
  }
  // Later chapters require the first cut. Older saves can prove the
  // ability, but not which level the player was when it happened.
  if(Number.isInteger(f.step)&&f.step>=6&&f.step<=21)f.awakened=true;
  if(f.step===5||f.step===15){
    const limit=f.step===5?3:2;
    f.cuts=Math.max(0,Math.min(limit,Math.floor(Number(f.cuts)||0)));
  }
}
export function schoolMark(f){return schoolGrade(f)}
export function memories(f){
  f=livedHistory(f);
  const m=f.seen;
  if(!m)return '';
  const notes=[
    ...winterMemories(f),
    ...bondNotes(f),
    wellMemory(f),
    m.larch&&(m.larch==='pitch'?'Elias showed me where the larch keeps its spare glue.':'I made a rubbing of the split larch.'),
    m.waymark&&'Two stars on the back of our last marker. I made the crooked one when I was seven.',
    m.snare&&(m.snare==='free'?'I opened the loop and let the hare go.':m.snare==='track'?'I lifted the wire without breaking the trail.':'I found a hare in the last snare.'),
    bridgeMemory(f.dawn),
    (f.bell==='remember'||f.bell==='read')&&(f.bell==='read'?'Elias moved my bell. He scratched a warning inside the rim.':'If the bell rings, take the north window. Run to the birches.'),
    (f.dawn?.firstBridge==='mine'||f.dawn?.firstBridge==='home')&&!m.wreck&&!m.railHome&&f.step<=5&&(f.dawn.firstBridge==='mine'?'Elias drew stairs beside the burned ferry. Look for chisel marks.':'Two children made it home without a boat. Look for short steps by the water.'),
    m.measure&&'Elias measured twelve winters on the red post.',
    typeof f.dawn?.sillReply==='boolean'&&(f.dawn.sillReply?
      'I knocked twice on the sill. Elias said, “There you are.”':
      f.dawn.sillKnocks===1?'I knocked once on the sill. Elias was waiting for two.':
      f.dawn.sillKnocks===0?'Elias asked for two knocks on the sill. I stayed quiet.':
      'Elias asked for two knocks on the sill. I never finished the signal.'),
    m.farewell==='wrist'&&'I wear the length of thread that held us together.',
    m.farewell==='wick'&&'The last thread between us burns in the lamp.',
    f.awakened&&'I cut through the shade’s attack. There’s no limit to how strong Eclipse can grow.',
    spoolMemory(f)||f.keepsake&&({bell:'I kept the brass bell from my blanket. It stirs when something hunts nearby.',thread:f.dawn?'I kept Elias’s measuring spool.':'I kept Elias’s measuring thread. One knot, one span.',book:'I kept the anatomy book. The spine has been mended twice.'})[f.keepsake],
    f.dawn&&(f.study==='bridge'||f.study==='healing')&&(f.study==='healing'?'I took the anatomy notes.':'I packed the bridge drawings.'),
    !f.dawn&&f.study&&(f.study==='healing'?'Three winters studying how to set a broken arm. Always check the fingers.':'Three winters learning how much weight a bridge can bear. Count the people on it, too.'),
    f.study&&'A pear, cut through the skin without spilling a drop.',
    (f.promise==='home'||f.promise==='light')&&(f.promise==='light'?'I promised Elias I would keep the lamp lit.':'I told Elias he gave me a home.'),
    m.mareCare&&(m.mareCare==='hum'?'Kasumi settled when I hummed Lily’s song.':m.mareCare==='palm'?'Kasumi leaned her whole weight into my palm.':'I picked a burr out from under Kasumi’s strap.'),
    m.wreck&&(m.wreck==='steps'?'I copied the ferry steps for Amelia.':m.wreck==='tide'?'I marked the tide for Daniel.':'I saw the old ferry at low tide.'),
    m.safeRoad&&'We took the west road together. Six of us.',
    m.shelter&&(m.shelter==='drip'?'A loop in the rope keeps the blankets dry.':m.shelter==='raise'?'The spare crates are beds now.':'Daniel and I built a shelter for the next family.'),
    f.dawn&&m.rest&&(m.rest==='song'?'I counted with Daniel at the lamp.':'I helped Daniel steady himself at the lamp.'),
    !f.dawn&&!m.safeRoad&&m.rest&&(m.rest==='song'?'It took us eighty-six steps to reach the cottage.':m.rest==='shoulder'?'Daniel leaned on me all the way to the door.':'Daniel and I stopped at the wayside lamp.'),
    m.linen&&(m.linen==='bridge'?'Amelia wants to build bridges.':m.linen==='trade'?'I mend sheets. Amelia checks my sums.':'Amelia showed me the two blue stitches on the fever sheets.'),
    m.cuffs&&(m.cuffs==='green'?'We kept the green stitches Elias made.':m.cuffs==='blue'?'Lily edged my cuffs in blue.':'Lily let out my cuffs.'),
    m.handle&&(m.handle==='pair'?'Leo and I share a bucket handle.':m.handle==='wrap'?'Daniel taught me to bind split wood.':'We mended the bucket handle.'),
    m.shadowMark&&'Amelia saw my shadow cross the ward ahead of me.',
    f.family&&(Object.hasOwn(familyMemory,f.family)?familyMemory[f.family]:f.family==='both'?'I signed the register under Elias Veyr, Daniel Arlen and Elena Arlen.':f.family==='arlen'?'Daniel and Elena signed their names beside mine.':'Elena asked me about the family register.'),
    m.bench&&(m.bench==='rest'?'Daniel caught the vise. I showed him how badly my hand was shaking.':m.bench==='ask'?'Daniel caught the vise. I asked him how to brace the wood.':'Daniel caught the vise when the bench split.'),
    m.shaving&&'With the pine clamped, I trimmed it flush against the oak.',
    (m.span||m.correction)&&(m.correction?(m.correction==='rope'?'I laid seven lengths of cord end to end. Twenty-eight paces.':m.correction==='seven'?'Leo stood in for the first post. Seven gaps, eight posts.':'We checked the gaps at the well. Eight posts span twenty-eight paces.'):
      m.span==='32'&&!m.marks&&f.step===15?'I wrote thirty-two paces. Leo wants me to check the gaps at the well.':'Eight posts span twenty-eight paces.'),
    m.fever&&(m.fever==='watch'?'I stayed with Leo until he fell asleep.':m.fever==='cover'?'I took over Lily’s chores so she could stay with Leo.':'Leo fell ill the day the school letter came.'),
    m.vigil&&'Leo threw a crust at me. His fever finally broke.',
    m.homework&&(m.homework==='six'&&f.step===14?'I counted six gaps. Amelia showed me the seventh post at my end.':'Six spans. Seven posts. Count both ends.'),
    m.shift&&(f.step===16?'Amelia put her name beside mine on the rota. We filled the kettle at the well.':'Amelia worked the night shift with me.'),
    m.fee&&'My exam money fits in my boot.',
    m.escort&&(f.step===19?'We counted everyone through the south arch. The child came through with the last cart.':'The child came through the south arch. “I only tapped once each time. Something kept knocking back.”'),
    ['letters','visits'].includes(m.promiseHome)&&(m.promiseHome==='letters'?'I owe Daniel a letter every market day.':'I promised Daniel I’d come home with the first snow.'),
    m.award&&('First overall. '+examResult(f)+'Books included.'),
    !f.publicExam&&(m.straggler||m.cart==='wait')&&'We left a light for the last child.',
    f.entry==='lamp'&&'My first field entry is about the lamp Elias left by the road.',
    f.entry==='well'&&'My first field entry is about the light I hung at the ward well.',
    f.hall?.register&&(f.hall.register==='child'?'I began my account with the child’s voice.':f.hall.register==='guard'?'I began with the empty guard post.':'I put my first account of the south road in the register.'),
    f.hall?.notes&&'In the burnt margin I found the bearings. Copper east, silver west, gold south.',
    f.hall?.meet_wardLab&&(f.hall.meet_wardLab==='help'?'I felt a tug on Hana’s cord. Both her hands were on the table.':f.hall.meet_wardLab==='listen'?'I watched Hana tie one end. The other tied itself.':'I met Hana in the ward laboratory.'),
    f.hall?.meet_inkRoom&&(f.hall.meet_inkRoom==='help'?'Kei and I each took half a sheet to compare before the bell.':f.hall.meet_inkRoom==='listen'?'Kei showed me his fine. Three days of meals.':'I met Kei at the copying desk.'),
    f.hall?.meet_nightRoom&&(f.hall.meet_nightRoom==='help'?'I took first watch for Yui. The tea was already cold.':f.hall.meet_nightRoom==='listen'?'Yui and I shared a rice cake and agreed to stay up together.':'I met Yui on the night watch.'),
    f.hall?.wardLab&&'Hana and I closed the copper ward. Something pulled on the far end.',
    f.hall?.inkRoom&&'Kei showed me how to spot the reversed hook in a copied hand.',
    f.hall?.nightRoom&&'Four notes for the watch. Yui taught me to leave the fifth unanswered.',
    f.hall?.aligned&&'The bearings were east, west, south. A white thread pointed to the well.',
    f.hall?.oath&&(f.hall.oath==='glass'?'The glass counted one extra traveller. I chose to test it.':f.hall.oath==='people'?'I promised to count everyone twice. Once at the crossing and once at home.':'I took the first oath. Sen asked me to test the reading.'),
    m.soundPost&&'One strike on the old bench. Two answers from inside the wood.',
    m.wellTest&&(m.wellTest==='shade'?'I covered the sun. The line stayed white.':m.wellTest==='slack'?'I let the rope go slack. The line stayed tight.':'The white line stayed beneath the well’s reflection.'),
    f.hall?.intake&&'Seven slips for six children. The last signature ran backwards.',
    f.hall?.laundry&&'Elena sewed two blue stitches into each of the six laundry tallies.',
    f.hall?.record&&(f.hall.record==='seal'?'I sealed both slips for Sen.':f.hall.record==='copy'?'I copied the stitch and left out the children’s names.':'I compared both slips for Sen.'),
    m.echo&&'The marks led back to school. Someone knocked under the arch.',
    m.archive&&(m.archive==='cuff'?'I cut my sleeve to escape the lower archive. Something inside kept calling in my voice.':m.archive==='paper'?'I dropped the rubbing. A wet copy appeared in Sen’s register.':'I made it out of the lower archive.'),
    m.dispatch&&(m.dispatch==='sound'?'I reported two knocks beneath the school.':m.dispatch==='line'?'I reported a shadow without a body.':'Sen sent my field report to the city register.'),
    f.college&&'Aetheris paid my tuition, lodging and books. The school sent me to Ilsa.'
  ].filter(Boolean);
  return '<details class="jentry"><summary>My notebook · '+notes.length+'</summary>'+(m.snare?harePlate(m.snare):'')+(m.larch?larchPlate(m.larch==='pitch'):'')+notes.reverse().map(n=>'<p>'+n+'</p>').join('')+'</details>';
}

// A pocket field guide in two inks. Its plate records the route chosen at
// the snare, so returning readers see the same evidence without a new flag.
function harePlate(choice){
  // Some old markers mean only that the stop was completed. Keep the
  // field sketch available without assigning either path to the player.
  const tracked=choice==='track',known=tracked||choice==='free';
  const bounds=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})" fill="currentColor">
    <ellipse cx="-5" cy="-3" rx="2.2" ry="5"/><ellipse cx="5" cy="-3" rx="2.2" ry="5"/>
    <ellipse cx="-2" cy="6" rx="1.7" ry="2.3"/><ellipse cx="2" cy="10" rx="1.7" ry="2.3"/>
  </g>`;
  return `<figure class="harePlate">
    <svg viewBox="0 0 308 122" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <g fill="none" stroke="#b98855" opacity=".58">
        <path d="M5 14V5H303V14M5 108V117H303V108M13 9H295M13 113H295"/>
        <path d="M158 14V107" stroke-dasharray="1 4"/>
      </g>
      <g fill="none" stroke="#543d32">
        <path d="M19 99q58-5 121 0M32 102h73m5 0h11M55 95l-11-6q-13 5-17-4-1-8 11-8Q37 54 59 51q15-3 29 6l7-9Q80 45 66 22q17-1 33 18-9-23-4-26 13 7 17 28 14 2 21 16l5 4q-2 6-15 6l-8 5-8 15 16 5q2 4-4 4H99l-12-8-16 3q14 2 11 5H55Z" fill="#cba677" stroke-width="1.6"/>
        <path d="M40 78q-3 4 4 11M52 83q-7-16 11-22 20-2 17 16l-14 9 5 6M79 80l8 9M86 76q10 3 13 16l10 4M89 57q2 9 18 13l8 3M95 48l5-3M75 26l20 17M99 22l9 19M121 64l15-4m-14 5 19 4m-17-6 21 1"/>
        <path d="M114 53q5-6 10 0-6 5-10 0M133 60l5 2-3 2Z" fill="#483225"/>
        <circle cx="119" cy="52" r="1" fill="#ffe1a2" stroke="none"/>
        <path opacity=".65" d="M48 65l8-8m-9 12 11-12M44 77l7-8m4 14 8-6m-7 10 9-8m-4 10 8-9m10 4 7-8m6 7 6-7m2 6 8-8m-7 12 8-9m-10-16 7 5m-4-9 7 6m-9-34 4 9M84 34l6 6M26 99l-4-13 7 7 2-6 3 11m100 0 3-11 2 7 6-12"/>
      </g>
      <g color="#4a3529" transform="${tracked?'':'translate(460 0) scale(-1 1)'}">
        ${bounds(245,92,-40)}${bounds(216,66,-35)}${bounds(212,32,18)}
        <path d="M267 79q-29-41-57-31m6-5-6 5 7 4" stroke="#964932" fill="none" stroke-width="1.4"/>
        ${tracked?`<path d="M176 46V25l8-8 8 8v21l-8 5zM173 25h22m-22 21h22m-11 5v51m-4 0h8" stroke="#483225" fill="none" stroke-width="2"/><path d="M184 29l4 9-4 4-4-4z" fill="#b35329"/>`:
          `<path d="M175 103l-8-22 11 13 4-29 3 27 14-13-11 24m-7-49 3-11 2 14 5-8" stroke="#57472d" fill="none"/>`}
      </g>
    </svg>
    <figcaption>Snow hare · ${!known?'Last snare':tracked?'By the lamp':'East verge'}</figcaption>
    <p>${!known?'Two long prints, two small ones. The long ones land ahead.':tracked?'Two long prints, two small ones. The long ones land ahead. I followed them to the lamp. Only my boots left black ice.':'It made for the grass. Its ears turned back toward the cottage before I heard a thing.'}</p>
    <p class="keeperHand">“If you lose the trail, look where it was listening.” — Elias</p>
  </figure>`;
}

// A second notebook plate. Either drawing can be read without colour.
function larchPlate(learned){
  const answer='The hard drops soften by the fire. Elias used a spoonful to seal the hole over my bed.';
  const bark=Array.from({length:11},(_,i)=>{
    const x=87+i*13,y=77+i*7%24;
    return '<path d="M'+x+' '+y+'l-3 19 4 10-6 '+(22+i%3*8)+'"/>';
  }).join('');
  const rings=Array.from({length:8},(_,i)=>'<ellipse cx="153" cy="58" rx="'+(8+i*9)+'" ry="'+(3+i*3)+'"/>').join('');
  return `<figure class="larchPlate" data-answer="${answer}">
    <figcaption>Field study · Split larch</figcaption>
    <svg viewBox="0 0 320 190" role="img" aria-label="A ringed stump. Flat shelves grow on the left. Round drops cling to a cut on the right.">
      <g fill="none" stroke="#643721" stroke-linejoin="round" stroke-linecap="round">
        <path d="M21 165Q83 157 78 58L227 58Q217 142 277 156L216 151 184 170 126 155 83 172 97 148Z" fill="#bb8052" stroke-width="3"/>
        <ellipse cx="153" cy="58" rx="75" ry="28" fill="#edc281" stroke-width="3"/>
        ${rings}${bark}
        <path d="M214 44L164 59 226 55M104 148l14-18-5-22M149 156l7-18-1-30M126 152l8-28" stroke-width="3"/>
        <path d="M89 95Q70 77 39 98Q41 122 89 104ZM93 119Q62 108 45 130Q58 146 93 128Z" fill="#eab070" stroke-width="2"/>
        <path d="M40 98q11 8 48 1M46 130q23 7 46-7M39 98L22 70V50M227 111l49-15V63" stroke-width="2"/>
        <path d="M206 77q-28 41-8 44t8-44M222 98q-20 33-3 35t3-35M191 122q-18 25-4 26t4-26" fill="#eb8e19" stroke-width="2.4"/>
        <path d="M198 104l-2 8M215 122v4" stroke="#fff0ba" stroke-width="4"/>
      </g>
      <g font-family="Georgia,serif" font-size="19" fill="#50291b"><text x="6" y="42">Shelf</text><text x="260" y="55">Drops</text></g>
    </svg>
    <p class="keeperHand">“Rain tonight. Which bit would you use to mend the roof?” — Elias</p>
    ${learned?'':'<div class="samples"><button data-larch="bracket">Shelf fungus</button><button data-larch="pitch">Hard drops</button></div>'}
    <p tabindex="-1" role="status">${learned?answer:''}</p>
  </figure>`;
}
