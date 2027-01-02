import {cottageSite} from './cottage-place.js';
import {cotClearance} from '../bed-layout.js';
import {outsideAt,houseFallEnd} from './house-fall.js';
import {revealSystem,awakeningThought} from './private-system.js';
import {DEEDS} from './deeds.js';
import {currentInsert,openingMemory,packingView,storyKeydown} from './insert.js';
import {focusStory} from '../neutral-choice.js';
import {readingGate} from './reading.js';
import {sceneVoice,pageReader} from './voice.js';
import {replyAction,replyLine,sayReply,spokenReply} from './hero-reply.js';
import {signal} from './personal-history.js';
import {deerPath,rockHit,crag} from './ridge.js';
import {springStep,onSpringStep} from './spring-walk.js';
import {inStream} from './ford.js';
import {actions,fieldwork} from './fieldwork.js';
import {onRoad} from './hunt.js';
import {muster,brassSun} from './practicals.js';
import {hallHint} from './first-class.js';
import {examLine,examResult,resultsStage,wellDark} from './exam.js';
import {seasonLine} from './seasons.js';
import {familyLine,replies} from './years.js';
import {roadLine,springReply} from './settlement.js';
import {aftershock,decisionHint,witnessFor,restoreBreach} from './cellar.js';
import {practiceCut} from './precision.js';
import { bellWarning, lampLines } from './prologue.js';
import {heroIcon,ages,wardStage} from './growth.js';
import {childGoal,CHILD,MARE,KUMO_RAIL} from './childhood.js';
import {passage,awakening,schoolMark,sealReady,lampPaving} from './passage.js';
import {stations,available,winterGoal} from './winter.js';
import {winterLine} from './winter-memories.js';
// The clearing is part of the seeded Floor 1 terrain. Coordinates are in tiles.
export const landmarks=[
  ['cottage',cottageSite.x,cottageSite.z,cottageSite.halfW,cottageSite.halfD],
  ['beacon',439.5,210.5,.45,.45],
  ['post',441.9,206,.52,.52],
  ['oath',440.5,216.5,.8,.68],
  ...Object.entries(stations).map(([id,site])=>[id,...site])
];
export const borough=[
  ['college',416.5,190,5,2.1],
  ['arlen',411.5,196.5,2.2,2.7,Math.PI/2],
  ['infirmary',421.5,202.5,2.2,2.7,-Math.PI/2],
  ['font',414,205.5,1,1],
  ['post',419,196.5,.52,.52]
];
// Shared footprints for the seasonal schoolyard and the exam road.
export const schoolBench={x:417.65,z:195.65,w:.805,d:.325};
export const onBenchDuty=f=>!!(f?.seasons&&inWard(f)&&!f.away&&!lastSupper(f));
export const lastSupper=f=>!!(f?.publicExam&&inWard(f)&&f.step===20&&f.interlude&&resultsStage(f)==='lastMeal');
export const gatePiers=[412.9,420.1];
export function wardClutter(o){
  if(o.type!=='rock'&&o.type!=='tree'&&o.type!=='bush')return false;
  const x=o.x/16,z=o.y/16;
  return x>=409&&x<=424&&z>=187&&
    (z<=212.8||z<=217&&Math.abs(x-416.5)<(o.type==='tree'?3:2.1));
}

export function trailX(z){
  return 440.54+.19*Math.sin((z-202)*.81)+.094*Math.cos(z*1.55);
}

// Sample the very same curves for the dirt, stepping stones and vegetation.
export function approach(x,z,t){
  const join=Math.min(218.65,z+1.13),road=trailX(join)+Math.sign(x-440.5)*.47;
  const turn=Math.max(0,(t-.68)/.32);
  return [road+(x-road)*t,join+(z+1.15-join)*Math.sin(t*1.77)+.094*Math.sin(t*6.2+z)-.605*turn*turn];
}
const branches=Object.values(stations).map(([x,z])=>
  Array.from({length:13},(_,j)=>approach(x,z,j/12)));
export function workLane(x,z,r){
  for(const path of branches){
    if(Math.abs(z-path[6][1])>1.4+r)continue;
    for(const [u,v] of path)if((x-u)**2+(z-v)**2<r*r)return true;
  }
  return false;
}
export function keepOpen(x,z,town,r=.19){
  if(town)return z>187&&z<217&&x>408&&x<425&&
    (z<212.6&&x>410&&x<423||Math.abs(x-416.5)<1.7+r);
  if(x>=435&&x<=446&&z>197&&z<221){
    if(z>201&&Math.abs(x-trailX(z))<.82+r||forestHit(x,z,r)||workLane(x,z,.29+r))return true;
    if(Math.abs(x-444.7)<.89+r&&Math.abs(z-205.1)<1.08+r)return true;
  }
  if(x>443&&x<474&&z>199&&z<220){
    if(Math.abs(z-deerPath(x))<.53+r||rockHit(x,z,r))return true;
    if(Math.abs(x-crag.x)<.86+r&&z>=crag.z&&z<deerPath(x))return true;
    if((x-472.2)**2+(z-217.2)**2<(1.22+r)**2)return true;
  }
  return false;
}
// Index interaction sites once rather than scanning the whole story for
// every tree. Leave sight lines around small props and the rescue cast.
const sites=new Map();
function reserve([x,z]){
  for(let i=Math.floor(x-1.7);i<=x+1.7;i++)for(let j=Math.floor(z-1.7);j<=z+1.7;j++){
    const key=i+j*512;
    if(!sites.has(key))sites.set(key,[]);
    sites.get(key).push([x,z]);
  }
}
reserve(MARE);
reserve(KUMO_RAIL);
for(const beat of CHILD){
  if(beat.to)reserve(beat.to);
  for(const pt of beat.pts||[])reserve(pt);
  for(const pt of beat.look||[])reserve(pt);
  for(const [,x,z] of beat.cast||[])reserve([x,z]);
}
export function nearSite(x,z,r){
  if(cotClearance(x,z,r))return true;
  const points=sites.get(Math.floor(x)+512*Math.floor(z));
  if(points)for(const [u,v] of points)if((x-u)**2+(z-v)**2<r*r)return true;
  return false;
}
export function forestQuery(i0,i1,j0,j1){
  return i1>=426&&i0<=474&&j1>=195&&j0<=298;
}
// Seeded orchard trees sometimes grow directly through the split larch
// and other workstations. Only clear their footprint in this chapter.
// Holding the quest pauses its encounters, not the settlement footprints
// or the space cleared for the road. Rendering and collision share this test.
export const inClearing=f=>f?.campaign&&!f.done&&!inWard(f);
export function clearingClutter(o){
  if(o.type!=='tree'&&o.type!=='rock'&&o.type!=='bush')return false;
  const x=o.x/16,z=o.y/16;
  if(!forestQuery(x,x,z,z))return false;
  if(nearSite(x,z,o.type==='tree'?1.65:.8))return true;
  /* the old logging road through the south forest */
  if(o.x>436*16&&o.x<449*16&&onRoad(o.x/16,o.y/16,o.type==='tree'?1.9:1.15))return true;
  /* the lens needs room where the cedar lies and where the road ends */
  if(o.type==='tree'&&(Math.hypot(o.x/16-440.9,o.y/16-236)<5||Math.abs(o.x/16-441.8)<5&&Math.abs(o.y/16-244.8)<1.8))return true;
  if(z>=221&&z<=227&&inStream(x,z,true))return true;
  // Exclude seeded berry bushes from both the deck and the exposed
  // channel after the bridge falls. Share this with interaction queries.
  if(Math.abs(o.x-440.5*16)<1.85*16&&Math.abs(o.y-224*16)<3.1*16)return true;
  /* the Chapter One card orbits the boy in the south meadow: no trunk may stand between him and the camera */
  if(o.type==='tree'&&Math.hypot(o.x/16-437.5,o.y/16-258.5)<6.5)return true;
  /* Kasumi's rail east of the cottage: a paddock of grass, no trunks between the mare and the lens */
  if(o.type==='tree'&&Math.hypot(o.x/16-444.7,o.y/16-205.1)<4.2)return true;
  // Allow for branches hanging into the camera on the climb.
  if(o.type==='tree'&&Math.abs(x-crag.x)<3.5&&z>201&&z<212)return true;
  return keepOpen(x,z,false,o.type==='tree'?1.19:.38);
}
// Keep the handcart on the west verge, clear of both exam routes.
export const lastCart={x:413.74,z:201.15,w:.76,d:1.58};
export const underCart=(x,z,r)=>Math.abs(x-lastCart.x)<lastCart.w+r&&Math.abs(z-lastCart.z)<lastCart.d+r;
export const onPractical=f=>f?.edition===1&&f.step===19&&inWard(f)&&!f.away;
export function forestHit(x,y,r,city=false,chapter){
  if(city&&(!chapter||inWard(chapter)&&!chapter.away)&&Math.abs(y-211)<1.56+r&&gatePiers.some(u=>Math.abs(x-u)<1.56+r))return true;
  if(city&&onBenchDuty(chapter)&&Math.abs(x-schoolBench.x)<schoolBench.w+r&&
    Math.abs(y-schoolBench.z)<schoolBench.d+r)return true;
  if(city&&onPractical(chapter)&&underCart(x,y,r))return true;
  for(const [name,u,v,w,h] of city?borough:landmarks){
    if(name==='spring'&&springStep(chapter)&&onSpringStep(x,y))continue;
    if(Math.abs(x-(name==='oath'?u+2.75:u))<w+r && Math.abs(y-v)<h+r)return true; /* the sword stone stands beside the road, east of the banner posts; the road between the posts is clear */
    if(name==='oath'&&Math.abs(Math.abs(x-u)-1.3)<.07+r&&Math.abs(y-v)<.07+r)return true;
  }
  return false;
}
const point=(x,y)=>({x:x*16,y:y*16});
const wash=point(414.5,196.5), clinic=point(418.5,202.5), well=point(415,205.5),
      yard=point(418.2,196.5), gate=point(416.5,193);
export const inWard=f=>f?.campaign && !f.done && wardStage(f);
export const practice=f=>f?.campaign && !f.done && f.line==null &&
    ((f.step===5 && (f.cuts||0)<3)||(f.step===15 && (f.cuts||0)<2));
// The first morning is a flashback played at the lamp. Its saved page
// predates the red post, the ride and every winter errand.
export const pendingTea=f=>f?.campaign&&f.edition===1&&f.mode!=='hardcore'&&!f.done&&
  f.step===5&&f.age===12&&f.dawn&&f.line!=null&&!f.interlude&&!f.dialogueStop&&!f.packing&&!f.cuts;
export function objective(f){
  if(f?.child&&!f.child.done){const g=childGoal(f);if(g)return g}
  const stop=passage(f);
  if(stop?.id==='farewell'&&f.household?.slack&&f.household.escape==='outside')
    return {...stop,title:'At the birches',hint:'By the birch lamp, choose Look back when you’re ready.'};
  if(stop?.id==='farewell'&&f.household?.escape==='outside')return {...stop,
    title:f.household.tug?'Tug once more':'Signal Elias',
    hint:f.household.tug?'At the birch lamp, pull once more to tell Elias you’re safe.':'Run to the lamp by the birches. Pull twice on the red thread.'};
  if(stop?.id==='measure'&&f.dawn){
    if(f.supperWalk==='going')return {...point(440.5,201.9),title:'Yesterday · Supper',
      hint:'Follow Elias home and choose Recall supper at the door. Touch the post to return to tonight.'};
    if(f.supperWalk==='back')return {...stop,title:'Tonight · The red post',hint:'Back in the rain. Touch the twelfth notch on the post by the path.'};
    return {...stop,hint:'Touch the red post to follow the thread. Recall supper is an optional memory.'};
  }
  if(stop?.id==='measure'){
    if(f.supperWalk==='going')return {...point(440.5,201.9),title:'Supper with Elias',
      hint:'Follow his lantern to the cottage. Choose Inside. You can touch the post after supper.'};
    if(f.supperWalk==='back')return {...stop,hint:'Return to the red post between the cottage and the lamp. Touch the highest notch.'};
    return {...stop,hint:'Touch the red post to continue, or choose Supper beside it to go home with Elias first.'};
  }
  if(stop)return wellDark(f)&&(stop.id==='cart'||stop.id==='watch')?
    {...stop,hint:stop.hint+' The well lamp is still dark.'}:stop;
  if(f.step>=10&&f.step<=12&&f.campaign&&f.edition===1&&!f.done&&f.mode!=='hardcore'&&f.dawn&&f.age===12)
    return wardErrands[f.step];
  if(f.hall&&!f.done)return {...gate,title:'Aetheris · The brass sun',hint:'Choose Inside at the north doors to enter Aetheris. '+hallHint(f.hall)[1]};
  if(f.publicExam&&f.step===20)return {...trail[20],hint:'Walk north with Amelia. Show the porter your letter at the arch.'};
  if(f.dawn&&f.step===9&&f.seen?.shelter)return {...wash,verb:'Supper',title:'Your first supper',hint:'At the washhouse, choose Inside to help Lily set the table, or Supper to join the meal straight away.'};
  if(f.seasons&&f.step===15&&f.seen?.marks)return {...trail[15],hint:'Meet Lily at the washhouse for your results and the first snow.'};
  if(f.step===13&&f.seen?.place)return {...trail[13],verb:'Talk',hint:'Choose Talk at the washhouse door. Tell Elena how you feel about joining the family.'};
  if(f.step===17&&f.seen?.fee)return {...trail[17],hint:'Take your exam coins north to Aetheris. Choose Exam at the arch.'};
  if(f.dawn&&f.step===8&&f.age===12)return {...point(440.4,210.5),title:'Guide Daniel to the lamp',hint:'Walk north past the banners. Help Daniel rest at the birches.'};
  if(f.dawn&&f.step===1)return {...trail[1],title:'Get to Elias',
    hint:f.household?.thread||f.household?.response?'Go back inside. Elias needs you at the split boards.':'Elias has gone quiet. Follow the red thread and choose Enter cottage.'};
  if(f.dawn&&f.step===0)return {...trail[0],...lampPaving,title:'Reach the lamp',hint:'Follow the road to the birches. Choose Light beside the lamp.'};
  if(pendingTea(f))return {...lampPaving,title:'Tea at the birches',
    hint:'Return to the lamp south of the cottage to finish the memory of that morning.'};
  if(f.dawn&&f.step===4)return {...trail[4],...lampPaving,hint:'Leave Elias’s tea by the lamp for the next traveller.'};
  if(f.edition===1&&f.step===0&&f.seen?.snare)return {...trail[0],title:'Light the wayside lamp',
    hint:f.seen.snare==='free'?'The hare bolted west, for home. Follow it down the hunting path to the dark lamp.':f.seen.snare==='track'?'Follow the frozen tracks west along the hunting path to the lamp. Tap Light.':'Take the hunting path west to the lamp. Choose Light.'};
  if(f.step===19&&f.sealed)return {...trail[19],title:'The ward holds',hint:'Choose Seal at the red school post to finish the practical with Sen.'};
  if(sealReady(f))return {...yard,title:'Cut the last thread',hint:'Return to the red school post. Tap Attack or press J to seal the ward.'};
  if(awakening(f))return {...trail[3],title:'Cut the shadow · Attack',hint:'Tap Attack or press J to break free. There is no time limit.'};
  if(f.edition===1&&f.step===3&&f.awakened)return {...trail[3],hint:'Eclipse awakened. Dodge its charge, then strike back.'};
  if(available(f))return winterGoal(f)||{...trail[5],hint:f.winter?.index===10?'First winter complete. Rest at the cottage to turn 15.':'Tap this objective for winter quests or rest at home to turn 15.'};
  if(!practice(f))return trail[f.step];
  const first=f.step===5;
  return {...(first?point(441.9,206):point(419,196.5)),
    title:'Practice Eclipse · '+(f.cuts||0)+' / '+(first?3:2),
    hint:!first&&f.dawn?'Tap Attack beside the post to cut '+(f.cuts?'the last red ribbon.':'both red ribbons, one at a time.'):'By the red post, tap Attack once per cut.'};
}
// Fraction of a game day. Act breaks set the light, so taking longer to
// explore the road never skips the night of the breach.
export const chapterHours=[.631,.658,.044,.053,.085,.49,.31,.34,.46,.55,.18,.25,.32,.53,.19,.28,.51,.12,.27,.36,.41,.45];
export const trail=[
  {...point(439.5,210.5),title:'Find the wayside lamp',hint:'Follow the drifting lights through the Lost Forest.',action:'Follow the lamplight',lines:[
    ['war','The road wars','Miners broke through to another world. The first war was against the monsters that climbed out. The second was over who could cross the last bridge to safety.'],
    ['crossing','The oath','After the wars, the road keepers swore to give every stranger shelter. The night you were born, your parents led a monster east. Elias Veyr carried you west.'],
    ['boots','Elias','“I buried your parents at the crossing. Your mother taught me to leave that light on. The lock is for the monsters. The lamp is for anyone running from them.”'],
    ['home','The Lost Forest of Magic','Elias, the exiled magician who raised you, always lights the road home. Tonight you’re late back from the snares. The lamp is dark.']
  ]},
  {...point(440.5,201.9),title:'Get to Elias’s cottage',hint:'Tap the sun on the door or choose Inside to help Elias. Knock to stay outside.',action:'Run home',lines:[
    ['bell','The brass bell','You light the wick. Inside the lamp hangs the brass bell from your baby blanket. Elias keeps it above the cottage door. Who moved it?'],
    ['measure','Elias','“If the bell rings, take the north window. Run to the birches.” You asked him what to do if you were outside. He laughed. “Stay there.”'],
    ['spoon','The first toll','The bell rings in your hand. It only rings when the ground begins to open. You tie it to your belt. Up the path, every dish in the cottage breaks at once.']
  ]},
  {...point(441.9,216.5),title:'Find the buried sword',hint:'Go back past the lamp to the red banners.',action:'Search for the sword',lines:[
    ['breach','Beneath the cottage','The floor has split open. Elias stands waist-deep in the breach, trying to pull it shut. Something reaches out of the dark for your shadow.'],
    ['knot','Elias','“It’s come for you. Run for the red banners. My sword is buried there. If anything follows, cut the part that touches the ground.”'],
    ['escape','A promise to Elias','His hands are shaking. You have time to say one thing.'],
    ['cairn','Daybreak','He pulls the darkness off your heels and falls with it. By dawn the breach has sealed from below. Elias gave his life to close it.']
  ]},
  {...point(440.5,212.9),title:'Defeat the bound shade',hint:'Use your attack button or J. Dodge when it winds up.',action:'Face the bound shade',lines:[
    ['ravine','The order of the road','You pull the sword from the stone. Six notches on each side of the guard. Twelve in all, just like the marks on the red post.','drawSteel'],
    ['beast','The thing that followed','The shade pins you by the throat. As your sight goes dark, the blade turns black with a white edge. You cut through its claws and roll free. Its shadow stretches across the grass.','shadeGrip']
  ]},
  {...point(439.5,210.5),title:'Return to the lamp',hint:'Take the safe road back to the light.',action:'Carry the flame',lines:[
    ['slash','Eclipse','You remember his words. Cut where it touches the ground. The last stroke leaves a black line edged in white. The shade comes apart. The grass beneath it stands uncut.','lowerSteel'],
    ['bank','A record only you can see','Only you can see the words. “Your magic is called Eclipse. It has no known limit.” Even with your eyes shut, you can read them.']
  ]},
  {...point(440.5,201.9),title:'Prepare for winter',hint:'Go to the cottage steps. Rest when you’re ready to turn fifteen.',action:'Walk back to the cottage',lines:[
    ['tea','Two places at the table','You set out two cups before you remember. You pour his tea into a flask and carry it to the road.'],
    ['home','The second cup','A stranger has left a bundle of fever root under the lamp. You set the flask beside it. By morning it will be empty.']
  ]},
  {...point(441,236),title:'Follow the cries',hint:'Run south past the red banners and on down the old logging road.',action:'Run to the ridge',lines:[
    ['study','Three winters later','You are fifteen. In the margins of Elias’s books you’ve recorded every cut you’ve made. The last one stopped exactly where you wanted it to.'],
    ['ravine','The old logging road','A woman shouts for help far down the logging road, toward the south meadow. You know how far away she is. You’ve paced that road in the dark a hundred times.']
  ]},
  {...point(439.5,243),title:'Protect the Arlens',hint:'Dodge the wolf’s lunge, then strike back.',action:'Intercept the wolf',lines:[
    ['rescue','At the crossing','Two travelers are struggling across the bridge. A beast called a glassback is chasing them. On your side, a wolf has picked up the scent of blood.'],
    ['rescue','Elena','“Daniel, drop the pack! I can carry you or the medicine. I can’t carry both.”'],
    ['rescue','Daniel','“Elena, those roots would pay our rent for two months.”'],
    ['rescue','One clean cut','They’re across! Cut the bridge and the clinic loses its winter road. Cut Daniel’s pack loose and the glassback will chase the medicine into the river.','carry'],
    ['broken','The crossing','The bridge gives way behind the couple. The river takes the glassback. The fever root is safe. You can cross on the old stones, but the clinic cart must go a day out of its way.','carry']
  ]},
  {...point(440.5,201.9),title:'Bring them to shelter',hint:'It is a long walk back up the logging road. Follow the lamp home. Choose Inside to warm the Arlens, or Shelter to continue.',action:'Lead the way home',lines:[
    ['splint','After the fight','The wolf falls. You cut a straight branch and lay it alongside Daniel’s leg. He grips your sleeve to steady himself.'],
    ['splint','Elena Arlen','“I’m a healer. Who taught you to splint a leg like that?”'],
    ['home','You','“Elias taught me. He lived in that cottage. Help Daniel to the lamp and I’ll get us the rest of the way home.”']
  ]},
  {...wash,verb:'Supper',title:'Find the Arlen washhouse',hint:'Find the west clothesline. Choose Inside and speak to Lily, or Supper to continue.',action:'Travel to Aozora',lines:[
    ['tea','The third morning','You set out three cups without thinking. Outside, Daniel has fixed the latch on the north window. He had to do it sitting down.'],
    ['ticket','Daniel','“Elena and I have three children. We share two rooms over a washhouse in Aozora. I’ve been trying to work out how to ask you to come home with us.”'],
    ['ticket','You','“Do you have enough to feed one more?”'],
    ['ticket','Elena','“It’ll be tight. We’ve talked it over. We want you with us.”'],
    ['city','The road to Aozora','You lock the cottage and put the key in your pocket. The Arlens wait beside the lamp until you’re ready. Beyond the city gates, Ilsa keeps the register of new arrivals.']
  ]},
  {...clinic,verb:'Deliver',title:'Deliver the linen',hint:'Walk south to the white cross. Elena needs fresh sheets.',action:'Take the basket',lines:[
    ['supper','Lily','“Five spoons,” Lily says. “Oh! We need six.” Leo slides his bent spoon over to you. “You can have mine. It gets the last bit out of the bowl.”'],
    ['desk','Amelia','“Mum, that’s my desk!” You offer to work on the floor. Amelia looks down at her books. “Oh. I didn’t mean that.” She clears a space. “Here, sit by me.”'],
    ['stairs','Your first morning','Amelia sets a basket by your boots. “Clean linen to the infirmary. You carry one handle. I’ll take the other.”']
  ]},
  {...well,verb:'Draw',title:'Draw clean water',hint:'Find the blue-roofed well southwest of the infirmary.',action:'Go to the well',lines:[
    ['roots','Elena','“Thank you for the fresh linen. Could you fill the pitcher by the bed before you go?”'],
    ['kitchen','An empty pitcher','A little boy tries to swallow his medicine dry. Amelia slips you the pitcher. “The pump sticks. Lean on it.”']
  ]},
  {...clinic,verb:'Pour',title:'Bring water back to the ward',hint:'Return to the infirmary with Leo.',action:'Carry the pitcher',lines:[
    ['river','A pair of hands','You press down on the handle. Leo throws his whole weight on the other end. Water spatters both your boots.'],
    ['siblings','Leo','“When Dad can walk again, do you have to go back to the forest?” You tell Leo you don’t know. He takes the heavy side of the pitcher.']
  ]},
  {...wash,verb:'Sign',title:'A place at the table',hint:'Meet the registrar at home. Choose what to put on the form.',action:'Go home together',lines:[
    ['tea','The last cup','The boy drinks. Elena sits beside you until the fever breaks. She never once asks whether you can pay for supper.'],
    ['form','Elena','“The registrar is at our house. We asked about fostering you. If you’re ready, she’ll need to hear it from you.”']
  ]},
  {...yard,verb:'Study',title:'Study with Amelia',hint:'Choose Study at the red post across from home. Amelia has the practice ribbons.',action:'Begin school · Age 16',lines:[
    ['form','The registrar','“You’ll keep your name whatever you decide. What would you like me to write here, under ‘Family’?”'],
    ['table','Daniel','“Then that’s what goes down.” He passes the pen to you first.'],
    ['study','Your sixteenth birthday','Amelia has ruled a line down the middle of the desk. On your half lies a diagram of the ward posts. “Show me where the spell ends.”']
  ]},
  {...wash,verb:'Report',title:'Bring your marks home',hint:'Return to the washhouse for results day.',action:'Try the ward',lines:[
    ['model','The school yard','Amelia ties two red ribbons to the post. “Imagine the road lies between these two marks. The blue knot is someone you’re trying to protect.”'],
    ['binding','Amelia','“Two cuts. Stop at the blue knot. We can’t afford a third ribbon.”']
  ]},
  {...clinic,verb:'Help',title:'Earn the examination fee',hint:'Take a winter shift at the infirmary before you turn eighteen.',action:'Take the winter shift · Age 17',lines:[
    ['desk','A year of shared evenings','You work mornings downstairs. At night Amelia quizzes you on the road wars. The loser folds the sheets.'],
    ['letter','First in the district','Mathematics 100. History 98. Practical wards 99. “You lost two marks arguing with a dead general,” Amelia says. “Worth it.”'],
    ['tuition','Aetheris College of Magic','The invitation lists a prize for one student. Aetheris will pay for lessons, a room and books. Then you spot a familiar title in the archive list. The original crossing register. You could finally find out who wrote that last entry.']
  ]},
  {...gate,verb:'Exam',title:'Sit the scholarship exam',hint:'Follow the street north to the twin spires of Aetheris.',action:'Go to Aetheris · Age 18',lines:[
    ['kitchen','The night shift','You change dressings, carry water and scrub the stone floor. Elena ties your last wages into a handkerchief.'],
    ['boots','Your eighteenth birthday','Inside are the exact coins for the examination fee and Elias’s old pencil. Daniel has sharpened it with his pocketknife. “Don’t chew the good end.”']
  ]},
  {...well,verb:'Signal',title:'Signal the last cart',hint:'Return to the well first. Leave a light for those who follow.',action:'Take the practical',lines:[
    ['academy','Aetheris · Examiner Sen','“Pens down. The protective spell around the town is failing. You have twelve minutes to get everyone inside.”'],
    ['model','The logging bridge','The model on the table is the crossing where you met the Arlens. “Five hundred residents. One in five awakens. How many mages can you put on the wall?”'],
    ['exam','Examiner Sen','“Seven trained wardens. Two are ill. The rest must hold the road.”'],
    ['model','Your practical','“Leave a signal for the last cart at the well. Then close the ward at the school post. Seal it too early and the people outside are stranded.”']
  ]},
  {...yard,verb:'Seal',title:'Seal the ward',hint:'Reach the school post and close the ward behind the cart.',action:'Guard the road',lines:[
    ['lantern','One light','You hang the lantern where the driver can see it. From the south comes the sound of wheels, then a single answering bell.']
  ]},
  {...gate,verb:'Enter',title:'Enter Aetheris',hint:'Return to the college doors for the scholarship decision.',action:'Collect your results',lines:[
    ['binding','The final knot','The wheels clear the line. You draw Eclipse across the loose thread. The ward closes without touching the driver.','carry'],
    ['exam','Examiner Sen','“You waited for the bell. Who taught you that?” For once it’s easy to say his name.']
  ]},
  {title:'Aetheris',hint:'Enter the College of Magic.',action:'Enter the College of Magic',lines:[
    ['letter','Admissions','You placed first overall. Aetheris awards you the full scholarship.'],
    ['siblings','The Arlens','Amelia wants you to read the last part aloud. “Books are included.” She laughs. “The other last part.”'],
    ['door','You','“I got in.”'],
    ['academy','First term','You step through the doors of Aetheris. The porter gives you a brass key and your first field assignment. Report to Ilsa at the city register.']
  ]}

];
const wardErrands={
  10:{...trail[10],hint:'Choose Deliver at the infirmary’s white cross. Elena needs fresh sheets.'},
  11:{...trail[11],hint:'Choose Draw at the blue-roofed well southwest of the infirmary.'},
  12:{...trail[12],hint:'Choose Pour at the infirmary’s white cross. Leo is helping you.'}
};
// Childhood stores tile pairs, the later road stores named coordinates.
// Repair the save once before either the camera or the horse reads it.
function restoreMare(record,pair,size){
  const pos=record?.mareAt;
  if(pos==null)return;
  const coord=v=>typeof v==='string'&&v.trim()?Number(v):v;
  const x=coord(Array.isArray(pos)?pos[0]:pos.x);
  const y=coord(Array.isArray(pos)?pos[1]:pos.y);
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=size||y>=size){
    delete record.mareAt;
    return;
  }
  record.mareAt=pair?[x,y]:{x,y};
}
// Run before per-chapter recovery. Saves allow a cursor one past the last
// scene, but the last scene also owns the college hall and field report.
export function restoreStoryCursor(f,size=Infinity){
  if(!f.done&&f.edition===1){
    if(f.child&&!f.child.done)restoreMare(f.child,true,size);
    if(f.step===5)restoreMare(f.dawn,false,size);
  }
  if(f.college&&f.step>=trail.length-1){
    // Admission is written just before the chapter closes. A stale dialogue
    // page here blocks keyboard input and keeps menus paused after closing.
    f.step=trail.length-1;
    f.done=true;
    delete f.away;
    delete f.line;
    delete f.interlude;
    delete f.dialogueStop;
  }else if(f.step===trail.length&&!f.done){
    f.step=trail.length-1;
    if(f.edition===1)f.publicExam=true;
    else f.line??=0;
  }
  if(typeof f.age==='string'&&/^1[2-8]$/.test(f.age))f.age=Number(f.age);
  if(typeof f.line==='string'&&/^\d+$/.test(f.line))f.line=Number(f.line);
  // Arrays discard named answers on the next save. Retain recorded values
  // without guessing dialogue choices or granting extra trust.
  for(const key of ['seen','household','hall','winter','roomNotes','cottageRest']){
    const record=f[key];
    if(record==null)continue;
    if(Array.isArray(record))f[key]={...record};
    else if(typeof record!=='object')delete f[key];
  }
  if(f.dawn){
    if(typeof f.dawn!=='object'||Array.isArray(f.dawn))f.dawn={};
    for(const key of ['trust','visits','practice','lessons','bonds']){
      const bucket=f.dawn[key];
      if(bucket!=null&&(typeof bucket!=='object'||Array.isArray(bucket)))f.dawn[key]={};
    }
    // A saved "0" is a clean school round. Missing or bad scores carry no bonus.
    const round=f.dawn.visits?.class;
    if(round&&typeof round==='object'){
      const value=round.errors;
      if(typeof value==='string'&&/^\d+$/.test(value))round.errors=Number(value);
      if(!Number.isSafeInteger(round.errors)||round.errors<0)delete round.errors;
    }
    for(const book of [f.dawn.practice,f.dawn.lessons,f.hall?.lessons]){
      if(!book||typeof book!=='object')continue;
      for(const [key,value] of Object.entries(book)){
        if(typeof value==='string'&&/^\d+$/.test(value))book[key]=Number(value);
        if(!Number.isSafeInteger(book[key])||book[key]<1)delete book[key];
      }
    }
    if(f.hall?.lessons!=null&&(typeof f.hall.lessons!=='object'||Array.isArray(f.hall.lessons)))f.hall.lessons={};
    // A string zero used to unlock Daniel’s spare line and familiar dialogue.
    if(f.dawn.trust)for(const [name,value] of Object.entries(f.dawn.trust)){
      const n=Number(value);
      if(Number.isSafeInteger(n)&&n>0)f.dawn.trust[name]=n;
      else delete f.dawn.trust[name];
    }
    // Older dawn saves predate the logging road flag. From the storm
    // through the first winter the child is twelve on either approach.
    // Recover this before the tea scene, practice or winter task is chosen.
    if(f.age==null&&f.campaign&&f.edition===1&&!f.done&&f.mode!=='hardcore'&&
       f.step>=0&&f.step<=5&&(!f.child||f.child.done))f.age=12;
    if(f.edition===1&&!f.done)restoreBreach(f);
    // The lamp and the red post both use step 1. A missing interlude
    // flag must not turn a morning memory into another bell choice.
    if(f.edition===1&&!f.done&&f.step===1&&f.line!=null){
      if(f.dialogueStop==='measure'||f.seen?.measure){
        if(f.seen?.measure){
          delete f.line;delete f.interlude;delete f.dialogueStop;
        }else f.interlude=true;
      }else if(!f.interlude){
        if(f.bell==='read'||f.bell==='remember'){
          if(f.line!==2)f.line=1;
        }else if(f.line===1)f.line=0;
      }
    }
    const shot=f.dawn.mapStage;
    if(shot&&(!canRememberElias(f)||f.edition!==1||f.done||f.line!=null||
      !(shot.clip==='flour'?shot.first===undefined:
        ['crossing','ferry','toll','homeLight'].includes(shot.clip)&&['mine','home'].includes(shot.first))))
      delete f.dawn.mapStage;
  }
}
// Explicit speaker credits keep narration and player choices separate.
// Resolve the final title after branch-specific dialogue substitutions.
const voices=new Map([
  ['Elias','elias'],['This morning · Elias','elias'],['Elena','elena'],
  ['Elena Arlen','elena'],['Daniel','daniel'],['Amelia','amelia'],
  ['Amelia’s diagram','amelia'],['Leo','leo'],['Lily','lily'],
  ['Aetheris · Examiner Sen','sen'],['Examiner Sen','sen']
]);
// Use the same visible time for the gesture, sound and automatic cut.
// A suspended WebKit tab can resume without a single background frame.
export function sceneSeconds(page){
  const now=performance.now();
  const dt=(now-(page.lastFrame??page.pageStart))*.001;
  page.lastFrame=now;
  if(!document.hidden)page.visibleTime+=Math.max(0,Math.min(.1,dt));
  return page.visibleTime;
}

// The story owns one dialogue. Camera, hands and crowd checks share its
// live element, including page changes within a single open conversation.
let dialogue=null;
export function sceneDialog(){
  if(dialogue&&!dialogue.isConnected)dialogue=null;
  return dialogue;
}

export function forestScene(state,finish,save,part=trail[state.step],avatar,gentle=false,direction=part){
  const d=document.createElement('dialog');
  d.id='forestScene';
  // A saved page belongs to this dialogue only. Older scripts sometimes
  // have a different number of lines. Replay the scene instead of guessing a choice.
  if(!Number.isInteger(state.line)||!part.lines[state.line])state.line=0;
  // Older slots can have the consequence page without the decision, or
  // a saved decision with the cursor still on the choice.
  if(state.step===7&&part===trail[7]){
    if(state.rescue==='bridge'||state.rescue==='straps')state.line=4;
    else if(state.line>=3)state.line=3;
  }
  let finished=false;
  const active=()=>!finished&&d.open&&d.isConnected;
  const closeup=part.id==='winterEcho'||part.id==='repair'||part.id==='coat'||part.id==='rolls'||part.id==='waymark'||part.id==='snare'||(state.edition===1&&state.step===1&&part===trail[1]);
  if(closeup)d.dataset.inspect=part.id||'lamp';
  d.setAttribute('aria-label',state.step>=17?'Aetheris':state.step>=10?'The Arlen years':'Eclipse · The Lost Forest');
  d.innerHTML='<img alt=""><article aria-live="polite" aria-atomic="true"><header><small></small><span></span></header><h2></h2><img class="speaker" hidden alt=""><p></p><aside hidden></aside></article><footer></footer>';
  const el=q=>d.querySelector(q);
  const gate=readingGate(()=>el('p').textContent,active,ready=>{
    for(const b of el('footer').querySelectorAll('button'))b.disabled=!ready;
    if(ready&&!currentInsert()&&!d.classList.contains('practical'))
      focusStory(d,el('footer').querySelectorAll('button'));
  });
  // Record what is on screen. Pages that swap their words call this again,
  // naming the speaker when it is not the one in the heading.
  const unheld=()=>false;
  const pitcherQuestion='“When Dad can walk again, do you have to go back to the forest?”';
  function speak(speaker,caption=null,text=el('p').textContent){
    // Put the scene title back before reading it as the default speaker.
    d.voiceLine?.stop();
    d.voiceLine?.restore?.();
    speaker??=el('h2').textContent;
    // Keep the scene heading while the actor follows the recorded reader.
    const reader=pageReader(speaker,text);
    const clip=d.voiceLine=(part.voice||sceneVoice())?.play(reader,text,caption,el('h2'));
    // Keep the actions readable in Voices Only, even with speech on both sides.
    if(clip?.quotesOnly && text===el('p').textContent){
      const parts=text.split(/(“[^”]+”)/g).map((words,i)=>{
        if(i%2===0)return words;
        const span=document.createElement('span');
        span.className='callWords';
        span.textContent=words;
        return span;
      });
      el('p').replaceChildren(...parts);
      for(const part of parts)if(typeof part!=='string')clip.cover(part,part.textContent);
    }else if(clip && reader==='Leo' && text===trail[12].lines[1][2]&&text.startsWith(pitcherQuestion)){
      const question=document.createElement('span');
      question.className='callWords';
      question.textContent=pitcherQuestion;
      el('p').replaceChildren(question,text.slice(pitcherQuestion.length));
      clip.cover?.(question,pitcherQuestion);
    }else{
      // The private record speaks only the hero's thought, not its figures.
      clip?.cover?.(text===awakeningThought?el('p').querySelector('i'):caption??el('p'));
    }
    gate.hold=clip?clip.held:unheld;
  }
  function button(label,fn){
    const b=document.createElement('button');
    b.textContent=label;
    b.disabled=!gate.check();
    b.onclick=e=>{
      e.stopPropagation();
      if(!active()||!d.contains(b)||currentInsert()||!gate.check())return;
      // Answers and deeds are heard. Turning a page of dialogue is not.
      const cue=el('footer').childElementCount>1?'choiceSeal':
        label==='Take the bell'?'bellLift':
        ['Continue','Skip','Listen'].includes(label)?null:'storyStep';
      if(cue)globalThis.__lessonSound?.(cue);
      const line=replyLine(label);
      if(line)answerAloud(line,fn);
      else fn();
    };
    el('footer').append(b);
  }
  function showFace(face){
    const previous=el('.speaker');
    d.classList.toggle('voiced',!!face);
    // A reused image can display the previous speaker until the next download finishes.
    if(!face)previous.hidden=true;
    else if(previous.getAttribute('src')!==face||previous.hidden){
      const portrait=new Image();
      portrait.className='speaker';
      portrait.alt='';
      portrait.onerror=()=>{
        if(!d.contains(portrait))return;
        portrait.hidden=true;
        d.classList.remove('voiced');
      };
      previous.replaceWith(portrait);
      portrait.src=face;
    }
  }
  const hasAvatar=Number.isInteger(avatar)&&avatar>=1&&avatar<=6;
  const heroFace=()=>hasAvatar?heroIcon(avatar,ages.includes(state.age)?state.age:12,true):null;
  // The choice is applied only after the hero has said it. Leaving or reloading
  // first returns to the same question.
  let answering=null;
  function answerAloud(label,fn){
    const line=spokenReply(label,avatar);
    d.voiceLine?.stop();
    d.voiceLine?.restore?.();
    d.voiceLine=null;
    d.answering=true;
    el('footer').replaceChildren();
    d.classList.remove('choice');
    gate.restart();
    el('article').scrollTop=0;
    d.scrollTop=0;
    showFace(heroFace());
    el('h2').textContent='You';
    el('p').textContent=line;
    el('aside').textContent=replyAction(label);
    el('aside').hidden=!replyAction(label);
    d.tabIndex=-1;d.focus?.({preventScroll:true});
    answering=sayReply(line,{action:replyAction(label),caption:el('p'),heading:el('h2'),voice:part.voice||sceneVoice(),
      alive:active,done:()=>{answering=null;d.answering=false;fn()}});
  }
  function advance(){
    if(!active())return;
    const lesson = part.id==='wardLab' && state.line===0 ? 'wardStrand' :
      state.dawn && state.line === part.lines.length - 1 &&
      (part.id === 'snag' ? 'snag' : part.id === 'shaving' ? 'shaving' : part.id === 'pear' ? 'pear' : state.step === 15 ? 'knot' : state.step === 21 ? 'seal' : null);
    if (!lesson) return nextPage();
    if (currentInsert()) return;
    practiceCut(d, lesson, tries => {
      const record = lesson === 'wardStrand' ? state.hall : state.dawn;
      (record.lessons ??= {})[lesson] ??= tries;
      nextPage();
    }, globalThis.__lessonSound, state.publicExam);
  }
  // The claw is part of the live birch shot. Only the next page is a
  // checkpoint, so a reload midway always reconstructs both hands together.
  let throughDark=false;
  function farewellShot(){
    const seal=state.line===1;
    const collapse=!!(seal&&part.onRoof);
    const duration=!seal?6.18:collapse?houseFallEnd:6.25;
    const beat=d.farewellBeat={t:0,seal};
    d.classList.add('atBirches');
    // Carry the dark across the map change on a full viewing. A direct
    // reload or an early Skip already starts inside, with no incoming fade.
    if(collapse&&throughDark)d.classList.add('lampDawn');
    let prev=performance.now();
    // Camera and sound keep their timing. A caption never replaces one unread.
    const captions=[],lastCaption=seal?2.47:4.33;
    const say=(text,speaker)=>captions.push([text,speaker]);
    gate.pending=()=>captions.some(c=>c[0])||beat.t<lastCaption;
    function end(){
      if(!active()||d.farewellBeat!==beat)return;
      // An auto-cut can land between touch-down on Skip and touch-up
      // over a choice. Require a fresh press in the next shot.
      pressedHere=false;
      d.farewellBeat=null;
      d.classList.remove('atBirches','lastLight','lampDawn');
      nextPage();
    }
    function tick(now){
      if(!active()||d.farewellBeat!==beat)return;
      const old=beat.t;
      if(!document.hidden)beat.t+=Math.max(0,Math.min(.1,(now-prev)/1000));
      prev=now;
      const crossed=at=>old<at&&beat.t>=at;
      if(seal){
        if(crossed(.72))d.classList.remove('lampDawn');
        if(crossed(1.38))globalThis.__lessonSound?.(collapse?'kneeFall':'step');
        if(crossed(2.47)){
          say('Do not come back for me.','Elias');
          globalThis.__lessonSound?.('lastBreath');
        }
        if(crossed(4.67))say('');
        if(collapse){
          if(crossed(.32))globalThis.__lessonSound?.('beamStrain');
          if(crossed(4.46))globalThis.__lessonSound?.('sealThud');
          if(crossed(outsideAt)){
            beat.outside=true;
            part.onRoof();
          }
          if(beat.outside){
            beat.elapsed=beat.t-outsideAt;
            if(crossed(outsideAt+.16))globalThis.__lessonSound?.('beamStrain');
            if(crossed(outsideAt+.91))globalThis.__lessonSound?.('paneBreak');
            if(crossed(outsideAt+1.71))globalThis.__lessonSound?.('roofShear');
            if(crossed(outsideAt+2.38))globalThis.__lessonSound?.('roofLand');
            if(crossed(outsideAt+3.31))globalThis.__lessonSound?.('slateRoll');
          }
        }
        if(!part.gentle&&crossed(duration-.89))d.classList.add('lastLight');
      }else{
        if(crossed(1.86)){
          say('');
          globalThis.__lessonSound?.('cord');
        }
        if(part.onRoof&&!part.gentle&&crossed(duration-.89)){
          throughDark=true;d.classList.add('lastLight');
        }
        if(crossed(2.12))globalThis.__lessonSound?.('shadowGrip');
        if(crossed(3.14))globalThis.__lessonSound?.('threadCut');
        if(crossed(4.33)){
          say('Elias?','You');
          globalThis.__lessonSound?.('threadEcho');
        }
      }
      if(captions.length&&gate.read()&&!d.voiceLine?.held()){
        const [text,speaker]=captions.shift();
        el('p').textContent=text;
        if(text)speak(speaker);
      }
      if(beat.t>=duration&&!captions.length&&gate.read()&&!d.voiceLine?.held())return end();
      requestAnimationFrame(tick);
    }
    button('Skip',end);
    requestAnimationFrame(tick);
  }
  // The player starts the action; Continue is there from the first frame.
  function startDeed(id){
    d.pending=null;
    d.deed={id,visibleTime:0,lastFrame:null,pageStart:performance.now()};
    if(id==='bell'||id==='child'){
      // The spoken request is over. Stay with the hands until the exchange
      // finishes, including when the player taps twice or backgrounds the app.
      const action=d.deed;
      el('h2').textContent='The crossing';
      el('p').textContent=id==='bell'?'Elias cups the bell in his hand.':'Elias folds his coat around you.';
      speak();
      if(!gentle)gate.pending=()=>sceneSeconds(action)<DEEDS[id].seconds;
    }
    if(id==='invite'){el('p').textContent='“In you go, stranger.”';el('h2').textContent='You';speak('You')}
    if(id==='palm'){
      const action=d.deed;
      el('p').textContent='“Here’s the river. Follow this bend to the last bridge.”';
      if(!gentle)speak('Elias');
      // Use the hands’ playhead. A skipped page must never overwrite the next line.
      const finishRoad=()=>{
        if(d.deed!==action||!d.open)return;
        if(!gentle&&(sceneSeconds(action)<3.25||!gate.read()||d.voiceLine?.held()))return requestAnimationFrame(finishRoad);
        gate.pending=()=>false;
        el('p').textContent='“Every road must carry a stranger home.”';
        speak('Elias');
      };
      if(!gentle){gate.pending=()=>true;requestAnimationFrame(finishRoad)}
      else{el('p').textContent='“The river, then the bridge. Every road must carry a stranger home.”';speak('Elias')}
    }
    part.onDeed?.(id);
    el('footer').replaceChildren();d.classList.remove('choice');
    button(state.line===part.lines.length-1&&part.action||'Continue',advance);
    el('footer button').focus({preventScroll:true});
  }
  // Keep the two original page numbers. The player can leave immediately,
  // or roll the carving over and carry that discovery to the lamp.
  function carvingControls(){
    const road=part.id==='waking'&&state.dawn;
    const lamp=state.edition===1&&state.dawn&&part===trail[1]&&state.line===2;
    d.carving=null;
    if(!road&&!lamp)return false;
    if(road&&state.line===0){
      button('Open your hand',advance);
      return true;
    }
    const remembered=state.dawn.fishTurned===true;
    const motion=d.carving={lamp,turned:remembered,visibleTime:0,pageStart:performance.now()};
    const replace=(caption,verb)=>{
      pressedHere=false;
      el('p').textContent=caption;
      el('article').scrollTop=0;
      el('footer').replaceChildren();
      d.classList.remove('choice');
      speak();
      button(verb,advance);
      el('footer button').focus({preventScroll:true});
    };
    if(lamp){
      const next='Go to the red post';
      el('p').textContent=remembered?'The bell rings once. Your thumb finds the two cuts again. For a moment you can almost hear his knife on the porch.':'The bell rings once. The little fish is still in your other hand.';
      button('Tuck it into your coat',()=>{
        motion.stow=sceneSeconds(motion);
        globalThis.__lessonSound?.('rustle');
        replace('The fish rests against your heart. The red thread on the measuring post jerks toward the cottage.',next);
      });
      button('Skip',advance);
    }else{
      d.dataset.inspect='carving';
      const back='Two knife marks under the fin. One deep, one crooked. Elias made the first cut. He let you try the second.';
      button('Get up',advance);
      if(remembered)el('p').textContent=back;
      else button('Turn it over',()=>{
        motion.turn=sceneSeconds(motion);
        state.dawn.fishTurned=true;
        replace(back,'Get up');
        save();
      });
    }
    return true;
  }
  function nextPage(){
    if(!active())return;
    if(++state.line<part.lines.length){save();draw();return;}
    finished=true;
    d.voiceLine?.stop();
    delete state.line;
    document.body.classList.remove('cinePage','cineLive');
    d.close();d.remove();
    if(dialogue===d)dialogue=null;
    finish();
  }
  function draw(){
    direction.onPage?.(state.line,d);
    let [image,title,line]=part.lines[state.line];
    if(state.dawn && state.step===21 && state.line===3)
      line='The porter lays a brass key across a sealed envelope. “First lesson. Open it without leaving a mark on the key.”';
    if(part.id==='measure'&&state.line===part.lines.length-1)d.dataset.inspect='notch';
    if(part.id==='waymark')d.dataset.inspect=state.line?'waymarkBack':'waymark';
    if(state.step===0&&part===trail[0]){
      const visibleClock=state.campaign&&state.edition===1&&state.mode!=='hardcore';
      openingMemory(d,state.line,visibleClock?sceneSeconds:null);
    }
    if(part.id==='farewell'&&!state.response&&state.signalled&&state.line===0)
      line=state.slack?(state.tableAge===12?'You give him time to put the kettle down. Across the clearing, the kitchen light sinks below the sill.':
        state.tableAge===7||state.practiced?'You keep a little loop round your finger, the way he does. The kitchen light sinks below the sill.':
        'The loose end rests in your palm. Across the clearing, the light sinks below the sill.'):
        state.practiced?'You hold the thread and remember practising at the kitchen table, eyes shut. You can almost hear Elias. “That’s me saying I heard you.”':
        'You keep your hand still in case there’s more. Across the clearing, the light in the cottage window drops below the sill.';
    if(part.id==='farewell'&&!state.response&&state.signalled&&state.line===0&&state.dawn?.sillReply)
      line='At the window, you knocked twice and Elias said, “There you are.” You wait to hear it again. The thread lies still across your fingers.';
    if(part.id==='farewell'&&!state.response&&state.signalled&&state.line===1)
      line='Through the window you see the golden seal give way. Something black has caught your shadow. Elias wraps it around his hands and steps down into the breach.';
    if(part.id==='farewell'&&!state.response&&state.slack&&state.line===2)
      line='The ground closes. Dawn catches on a single strand of red wool across your palm.';
    if(part.id==='farewell'&&state.response){
      if(state.line===0)line=state.dawn?.sillReply===true?'Two knocks on the sill. He heard me then.':
        state.dawn?.sillReply===false&&state.dawn.sillKnocks===1?'I only knocked once, Elias. Did you feel both pulls?':
        state.dawn?.sillReply===false&&state.dawn.sillKnocks===0?'I couldn’t answer at the window. I’m here, Elias.':'Elias? I’m at the lamp.';
      if(state.line===1)line=state.dawn?.sillReply?'There you are.':'Two pulls. You made it.';
      if(state.line===2){
        d.witness=witnessFor(state.response);
        title=d.witness||'Dawn';
        line=d.witness?aftershock[state.response]:'The boards are still. A white line of dawn catches on the loose thread.';
      }
    }
    if(part===trail[state.step]&&state.household){
      const m=state.household;
      if(state.step===9&&state.line===0&&m.tea===3)line='For the third morning in a row you set three cups on the table. Daniel has fixed the window latch from his seat by the fire.';
      if(state.step===10&&state.line===0&&m.spoon===1){
        title='Leo';line='“Lily sent you, didn’t she?” Leo fishes a bent spoon out of his pocket. “Here. I keep a spare for getting the last bit out of the bowl.”';
      }
      if(state.step===10&&state.line===0&&m.spoon===2){
        title='Lily';line='“Here, beside me.” You put Leo’s bent spoon down where she points. Lily counts the places one last time. “Six.”';
      }
      if(state.step===10&&state.line===0&&m.spoon===3){
        title='Leo';line='“Told you.” The spoon fits the corner of the bowl exactly. Lily counts six empty bowls and starts on the cups.';
      }
      if(state.step===10&&state.line===1&&m.desk)line='Amelia shifts the candle back between you. “If you get wax on my sums, you’re copying them again.”';
      if(state.step===5&&state.line===0&&m.peel===3)line+=' The smell of orange peel still clings to your fingers.';
    }
    if(state.edition===1){
      if(state.step===0&&state.line===0)line='Miners broke through to another world. The kings joined forces to fight the creatures that came out. Then they fought each other over the last bridge home.';
      if(state.step===0&&state.line===1)line='When the wars ended, the road keepers swore to turn no one away. At the bridge your mother wrapped you in blue wool and handed you to a keeper named Elias.';
      if(state.step===0&&state.line===2)line='“Why leave the lamp on?” you asked. “Your parents died drawing a monster away from that bridge,” Elias said. “The lock is for monsters. The lamp is for anyone running from them.”';
      if(state.step===0&&state.line===3)line='You’re twelve now. In all the years Elias Veyr, the exiled magician, has raised you, he’s never let that flame go out. Tonight you’re late back from the snares. The lamp is dark.';
      if(state.step===2&&state.line===1)line='“It’s after you. I have to seal the breach from below. My sword’s buried by the red banners. If it follows you, cut where its shadow meets the ground.”';
      if(state.step===4&&state.line===1)title='Eclipse';
      const m=state.seen||{};
      if(state.dawn&&state.step===1)[image,title,line]=lampLines[state.line];
      else if(state.step===1&&state.line===0)line=(m.snare==='free'?'The wick catches. ':'Black frost fills your footprints. ')+'In the lantern hangs the bell from your baby blanket. Elias always keeps it above the cottage door.';
      if(state.step===2&&state.line===3){
        image='knot';title='The north window';
        line='He knots the measuring thread around your hand. “When you reach the birches, give it two tugs. I’ll know you’re safe.” You climb out. The thread pays out behind you.';
        if(state.dawn)line='He knots the thread around your wrist. “Two tugs at the birches. And if the forest calls your name, keep moving. Even if it sounds like me.”';
      }
      if(state.step===3&&state.line===0&&m.farewell==='wrist')line+=' The thread tightens against your pulse.';
      if(state.step===3&&state.line===0&&m.farewell==='wick')line+=' Behind you, the wick flares white.';
      if(state.step===3&&state.line===1)line='A strand of shadow tightens at your throat. '+(state.household?.response?'You know that white edge from the birches. ':'A white line runs along it. ')+'Your sword hand is free.';
      if(state.step===4&&state.line===0)line='The first cut broke its grip. The last one severed its shadow. The grass springs back where it stood. Not a single blade cut.';
      if(state.step===5&&state.line===0&&m.farewell==='wick')line+=' The flame burns white where you wove in the thread.';
      if(state.step===9&&state.line===0&&(m.rest==='song'||m.rest==='shoulder'))line+=(m.rest==='song'?' “Eighty-six steps,” he says. “I counted them in my sleep.”':' “My turn to give you a hand,” he says.');
      if(state.step===15&&state.line===0)line=(m.homework==='six'?'“Six spans, seven posts. You forgot the first one.” ':m.homework==='seven'?'“Seven. Good. Most people forget the first one.” ':'“Count both ends of the ward.” ')+line;
      if(state.step===16&&state.line===0&&(m.linen==='bridge'||m.linen==='trade'))line=m.linen==='bridge'?'Amelia draws a new bridge across the logging road. On the back you work out the load each post will carry. You study like this for a year.':'You get good at invisible stitches. Amelia gets good at spotting missing digits. You work mornings and share the desk every night for a year.';
      if(state.step===16&&state.line===1&&m.homework==='six')line='Mathematics 97. History 98. Practical wards 99. Amelia circles the maths mark. “You’ll never forget that first post again.”';
      if(state.step===17&&state.line===1)line='Daniel has sharpened Elias’s old pencil with his pocketknife. “Come home before the exam. I’ve something for you. And don’t chew the good end.”';
      if(state.step===20&&state.line===0)line=(m.cart==='wait'?'At your second signal a child steps out from behind the well. The driver makes room. ':'The child waves to you from the cart. ')+line;
      if(state.step===21&&state.line===2&&m.farewell==='wrist')line='You tug twice on the thread around your wrist. “I got in.”';
    }
    if(state.step===7&&state.line===4&&state.rescue==='straps'){
      image='roots';line='The straps part. The glassback plunges after the pack. The clinic still has its road. Daniel watches two months of rent disappear into the rapids.';
    }
    if(state.step===9&&state.line===3&&state.rescue==='straps')line='“We lost the harvest, but I can work nights. There’s still a place for you at our table.”';
    if(state.step===1&&state.line===1&&state.bell==='read'){
      image='notches';title='Inside the rim';
      line=state.dawn?`Your mother scratched your name into the brass. Below it, a fresh warning in Elias’s hand. “I moved the bell to keep you clear of the house. ${bellWarning(state)} until it rings. E.”`:
        `Your name in your mother’s hand. Below it, fresh scratches in the brass. “I moved it so you’d hear it before you reached the house. ${bellWarning(state)}. E.”`;
    }

    if(state.step===5&&state.line===1&&state.promise==='home')line='You carry the flask to the lamp. “I got home, Elias.” Somewhere down the road a tired voice asks if there’s enough for two.';
    if(state.campaign&&state.step===5&&state.line===1)line+=' Before winter comes, practice three cuts on Elias’s red post beside the path.';
    if(state.step===11&&state.line===0){
      if(state.rescue==='bridge')line='“Three children slept through the night thanks to the fever root you saved. The laundry cart still has to go round by the ford.”';
      if(state.rescue==='straps')line='“The last of our fever root went downriver. But the bridge held. A cart brought fresh medicine across this morning.”';
    }
    if(state.step===14&&state.line===1)line=(state.family==='both'?'“Elias Veyr, then Daniel and Elena Arlen. In that order.”':'“Foster parents. I like the sound of it.”')+' Daniel passes you the pen.';
    if(state.step===18&&state.line===2&&['roster','inside','count'].includes(state.answer))line=({roster:'“You’re the first to ask for the roster.”',inside:'“Forty patients are inside. Their healers can’t leave.”',count:'“A hundred is an estimate. How many are children?”'})[state.answer]+' '+line;
    if(state.step===21&&state.line===0)line='School marks '+schoolMark(state)+' / 100. '+examResult(state)+line;
    if(state.edition===1&&state.step===19)line='You hang a lantern from the well roof. Wheels creak in the dark. One bell answers. At the school post, the last thread of the ward turns white.';
    if(state.step===19&&state.bell==='read'&&(!state.dawn||state.keepsake==='bell'))
      line+=' You turn the bell over. A new name is scratched inside. Someone is waiting for this driver, too.';
    if(state.dawn?.lessons?.pear && state.step===15 && state.line===1){
      line=state.dawn.lessons.pear===1
        ? '“Daniel still has that curl of pear skin in his toolbox. Try it on the ribbon. Leave the blue knot for me.”'
        : '“Feel this groove? Daniel turned your old bench into a practice post. Cut the red ribbon. Leave me the blue knot.”';
    }
    if(state.dawn?.lessons?.knot && state.step===20 && state.line===1){
      line=state.dawn.lessons.knot===1
        ? '“One stroke. Where did you learn that?” Across the yard, Amelia is unwinding a blue cord from her wrist.'
        : '“You pulled back before the blade reached the cart. Who taught you to stop?” You remember Amelia patiently tying another knot.';
    }
    const revision=part===trail[state.step]&&(examLine(state)||seasonLine(state)||familyLine(state)||roadLine(state,avatar));
    if(revision)[image,title,line]=revision;
    if(part.id==='mareWater'&&state.line===1&&title==='You')line=springReply(state.winterStory||state,avatar);
    // The road and family scenes can replace both the speaker and their line.
    // Interludes have a separate page cursor and read the original slot here.
    const memoryId=part===trail[8]?'rescueHome':part===trail[10]?'supper':part.id;
    line=winterLine(state.winterStory||state,memoryId,title,line);
    if(part.id==='farewell'&&state.line===2&&signal(state))
      line+=signal(state)==='rope'?' You leave room for the second pull until your fingers hurt.':' For a heartbeat the lamp rises above the sill. High as he could.';
    const cine=!closeup;
    d.classList.toggle('cine',cine);
    d.classList.toggle('live',cine);
    d.pageStart=performance.now();
    d.visibleTime=0;d.lastFrame=null;
    d.pageIndex=state.line;d.pageTitle=title;
    if(part.id==='homecoming'){
      d.homeAct=part.lines[state.line][3]||null;
      d.flourMarks=part.lines.slice(0,state.line).some(row=>row[3]?.startsWith('dots'));
    }
    if(part.packingTable)packingView(d,part.packingTable[state.line],sceneSeconds,state.ferrySketch);
    // Only the current shot can call for steel. A memory may open at
    // the same quest step, and a reload can start on any page.
    d.bladeWork=part===trail[state.step]&&state.edition===1 ? part.lines[state.line][3]||null : null;
    if(d.witness&&!part.gentle)d.classList.add('lampDawn');
    d.coverage=null;d.knocks=0;
    d.scenePart=part.id;d.hearChain=part.hearChain;
    d.classList.toggle('packingChoices',part.id==='keepsake'&&!!state.pickup);
    d.pickup=state.pickup;
    d.callMare=part.callMare;
    d.memory=part.memory;
    d.afterBreach=part.after;
    d.classList.toggle('childStory',!!state.childStory);
    d.classList.toggle('keepsake',!!part.memory);
    d.roomShot=direction.roomShot;
    d.classList.toggle('morningTea',d.roomShot?.action==='morningTea');
    d.storyShot=cine&&!part.indoor&&!d.roomShot&&!part.memory
      ?globalThis.__chapterShot?.(image,title,state.line):null;
    if(part.indoor)d.dataset.hall=part.id;
    d.dataset.shot=cine?image:'';
    if(cine)document.body.classList.add('cinePage','cineLive');
    if(closeup)d.classList.add('inWorld');
    el('img').hidden=true;
    const birthday=state.step===14&&!state.seasons&&state.line===2?16:state.step===16&&state.line>=1?17:state.step===17&&state.line===1?18:null;
    let when='Age '+(birthday||state.age||12);
    if(state.when)when=state.when;
    if(d.roomShot?.action==='morningTea')when=state.line?'Before you left · Cottage':'Earlier · At dawn';
    if(state.step===10&&state.dawn&&state.age===12&&state.line===2)when='First morning · Arlen Ward';
    if(part===trail[13]&&state.dawn&&state.age===12)
      when=state.line?'That evening · Infirmary':'Age 12 · Infirmary';
    if(part===trail[14]&&state.seasons&&state.line===2){
      when='After supper · Washhouse';
      title='Daniel';
    }
    if(part.id==='award')when='Next morning · Aetheris';
    if(part.id==='lastMeal')when='That evening · Home';
    if(part.id==='walk')when='Departure · Morning';
    if(state.publicExam&&state.step===21&&state.line===3)when='Age 18 · Aetheris';
    if(part.id==='measure')when=['Twelve years ago','Twelve years ago','Age 7 · A memory','Age 12 · Morning','Age 12 · Morning','Age 12 · Dusk'][state.line];
    if(part.morning)when=state.line===2?'Age 12 · Night':'Age 12 · Morning';
    if(state.step===0)when=['Before your birth','The night you were born','Age 7 · A memory','Age 12 · Dusk'][state.line];
    if(state.step===1&&state.line===1&&!state.dawn&&state.bell!=='read')when='Yesterday · Age 12';
    if(closeup&&state.line===0)when=part.id==='snare'||part.id==='waymark'?'Lost Forest · Dusk':'Wayside lamp';
    if(state.edition!==1&&state.step===2&&state.line===3)when='Age 12 · Dawn';
    // Retain the saved page title for the director and show the place
    // above Daniel's name during his catch and the handoff on the road.
    if(part.id==='rest'||(part===trail[9]&&state.dawn&&image==='tea'&&state.seen?.safeRoad&&state.age===12)){
      when+=' · '+title;
      title='Daniel';
    }
    el('small').textContent=when;
    el('header span').textContent=(part.id==='child'||part.id==='winterEcho') && part.lines.length===1
      ? '' : (state.line+1)+' / '+part.lines.length;
    const speaker=voices.get(title);
    showFace(speaker?'icons/eclipse/speaker-'+speaker+'.webp':title==='You'?heroFace():null);
    el('h2').textContent=title==='Aetheris · Examiner Sen'?'Examiner Sen':
      title==='This morning · Elias'?'Elias':title;
    el('p').textContent=state.step===2&&state.line===3?
      (state.promise==='light'?'“I know you will,” he says. ':'“You already have,” he says. ')+line:line;
    if(part.id==='aligned'&&state.hall)el('p').textContent=state.hall.pins===3?'The pins hold. The brass sun begins to hum.':'The rings move under your hand. You check the bearings in the margin.';
    const reveal=state.edition===1&&part===trail[4]&&state.line===1;
    if(reveal){
      d.classList.toggle('still',gentle);
      revealSystem(d,state.awakeLevel||1);
    }
    el('footer').replaceChildren();
    gate.restart();
    d.voiceLine?.stop();
    let saidBy;
    const walking=d.deed?.id==='invite'?d.deed:null;
    d.deed=part.performed?{id:part.performed,visibleTime:0,lastFrame:null,pageStart:d.pageStart}:null;
    d.pending=null;
    const kept=Object.entries(part.deeds||{}).find(([line,id])=>+line<state.line&&DEEDS[id].lasts);
    // Continue during the walk home lets the walk finish under the reply.
    if(kept)d.deed=walking||{id:kept[1],visibleTime:DEEDS[kept[1]].seconds,lastFrame:null,pageStart:d.pageStart};
    if(carvingControls()){
      // The storm uses its own two-sided prop and preserves the lamp choice.
    }else if(part.deeds?.[state.line]){
      const id=d.pending=part.deeds[state.line];
      if(id==='palm'){el('p').textContent='“Turn west. See that smoke across the river? That’s Aozora. Give me your hand.”';saidBy='Elias'}
      if(id==='invite'){el('p').textContent='Elias waits by the step. You remember what he said about bringing a stranger home.';el('h2').textContent=saidBy='Narrator'}
      button(DEEDS[id].label,()=>startDeed(id));
      // These gestures open spoken lines of their own.
      if(id!=='palm'&&id!=='invite')button('Skip',advance);
    }else if(part.id==='breakfast'&&state.line===2&&part.tapHeel){
      d.classList.add('heelGame');
      // Wait for the baby's response before offering the second tap. Only
      // the dialogue page is saved, never a half-played step or its sound.
      // The saved page itself carries the narrator's opening cue.
      const tap=again=>{
        const h=part.tapHeel();
        el('h2').textContent='Elias';
        el('p').textContent=again?'Again.':'There you are!';
        speak('Elias');
        gate.pending=()=>true;
        el('footer').replaceChildren();
        button('Continue',advance);
        el('footer button').focus({preventScroll:true});
        const answer=()=>{
          if(!active()||state.line!==2)return;
          if(h.visibleTime-h.tapAt<.84||!gate.read()||d.voiceLine?.held())return requestAnimationFrame(answer);
          gate.pending=()=>false;
          el('h2').textContent='Narrator';
          el('p').textContent=again?'He laughs again. This time, so do you.':'The baby startles, then laughs. He looks down at your boot again.';
          speak();
          if(!again){
            el('footer').replaceChildren();
            button('Tap again',()=>tap(true));
            button('Continue',advance);
            focusStory(d,el('footer').children);
          }
        };
        requestAnimationFrame(answer);
      };
      button('Tap your heel',()=>tap(false));
    }else if(part.id==='farewell'&&state.response&&state.line<2){
      farewellShot();
    }else if(part.id==='board'){
      // The close-up takes the answer, then the hero says it like any other choice.
      button('Count the wardens',()=>muster(value=>answerAloud(part.choices.find(c=>c[0]===value)[1],
        ()=>{state.result=value;advance()})));
    }else if(part.id==='aligned'&&state.hall){
      button(state.hall.pins===3?'Read the thread':'Align the rings',()=>brassSun(state.hall,save,advance));
    }else if(part.choices&&state.line===part.lines.length-1){
      for(const [value,label] of part.choices)button(label,()=>{
        state.result=value;
        if(typeof part.reply==='function')part={...part,lines:[...part.lines,part.reply(value)],choices:null}
        advance();
      });
    }else if(state.step===1&&state.line===0&&state.campaign){
      button('Remember his instructions',()=>{state.bell='remember';advance()});
      button('Read the engraving',()=>{state.bell='read';advance()});
    }else if(state.step===2&&state.line===2){
      button('“I’ll keep the lamp lit.”',()=>{state.promise='light';advance();});
      button('“You gave me a home.”',()=>{state.promise='home';advance();});
    }else if(state.step===7&&state.line===3){
      button('Drop the span',()=>{state.rescue='bridge';advance();});
      button('Cut the pack straps',()=>{state.rescue='straps';advance();});
    }else if(state.step===14&&state.line===0&&state.seen?.place){
      for(const [value,label] of replies)button(label,()=>{state.family=value;state.seasons=true;advance()});
    }else if(state.step===14&&state.line===0){
      button('Write Elias and the Arlens',()=>{state.family='both';advance()});
      button('Name the Arlens as foster parents',()=>{state.family='arlen';advance()});
    }else if(state.step===18&&state.line===1){
      for(const [answer,label,score] of [['count','One hundred',95],['inside','Who is already inside?',98],['roster','May I see the duty roster?',100]]){
        button(label,()=>{state.answer=answer;state.score=score;if(state.seasons)state.publicExam=true;advance()});
      }
    }else{
      const action=state.edition===1&&state.step===2?'Run to the birches':state.edition===1&&state.step===3?'Raise the blade':state.edition===1&&state.step===0?'Check the snares':state.step===5&&!state.campaign?'Return to the coast':part.action;
      const prompt=state.dawn&&state.step===1?'Go to the red post':
        reveal?'Return to the lamp':state.publicExam&&state.step===18?'Assign the guard':
        state.publicExam&&state.step===20?'Go home':
        state.seasons&&state.step===14?'Meet Daniel':
        state.seasons&&state.step===16?'Check on Leo':
        state.edition===1&&state.step===17&&!state.seen?.fee?'Go home for your wages':
        d.roomShot?.action==='morningTea'?'Back to the lamp':
        state.dawn&&state.age===12&&state.step===5?'Go to the post':
        state.dawn&&state.age===12&&state.step===8?'Guide Daniel':
        state.dawn&&state.age===12&&state.step===9?'Enter the settlement':
        state.dawn&&state.step===21?(state.publicExam?'Release the key':'Open the letter'):state.dawn&&state.step===15?'Practice with Amelia':action;
      const linen=direction.roomShot?.linen;
      if(linen&&state.line===part.lines.length-1){
        // Stay on the line while the two of them lift. Nothing is saved until
        // they have, so a reload simply offers the handle again.
        button(prompt,()=>{
          if(linen.take)return;
          const take=linen.take={visibleTime:0,pageStart:performance.now()};
          el('footer button').disabled=true;
          const lift=()=>{
            if(!active())return;
            if(sceneSeconds(take)<(gentle?.9:1.7))return requestAnimationFrame(lift);
            advance();
          };
          requestAnimationFrame(lift);
        });
      }else if(state.line===0&&Object.hasOwn(actions,part.id)&&(part.id!=='dispatch'||part.evidence)){
        button(actions[part.id],()=>fieldwork(part,advance));
      }else button(state.line===part.lines.length-1?prompt:part.id==='waymark'?'Turn it over':state.step===1&&state.line===1?'Listen':closeup&&state.step===1?'Take the bell':'Continue',advance);
    }
    // The private record includes a live level and an infinity glyph.
    // Read only the hero's thought, leaving the stats and layout intact.
    if(reveal){
      // The thought fades in after the eclipse. Wait on the real reveal
      // inside the existing gate, so closing or replacing a page cancels it.
      const wait={pageStart:d.pageStart,visibleTime:0};
      let fade;
      gate.hold=()=>{
        if(!d.open||document.hidden)return true;
        fade??=el('p').getAnimations?.().find(a=>a.animationName==='findWords');
        if(fade&&fade.playState!=='finished'&&fade.playState!=='idle'&&sceneSeconds(wait)<1.5)return true;
        speak('Narrator',null,awakeningThought);
        return !!d.voiceLine?.live;
      };
    }else speak(saidBy,part.fullCaptions?null:el('p'));
    const controls=el('aside');
    controls.hidden=!(state.step===0&&state.line===3);
    if(!controls.hidden)controls.textContent='Drag on the left to walk, on the right to look.';
    d.classList.toggle('choice',el('footer').childElementCount>1);
    // Focus captions and the answer bar can scroll separately in short
    // windows. A new page must never inherit the preceding line’s offset.
    el('article').scrollTop=0;
    el('footer').scrollTop=0;
    d.scrollTop=0;
    if(gate.check())focusStory(d,el('footer').querySelectorAll('button'));
    else{d.tabIndex=-1;d.focus?.({preventScroll:true})}
  }
  // A secondary interaction opens on pointerdown. Mobile WebKit can deliver
  // that same tap's click to the newly opened dialogue, skipping its first
  // page or even selecting an answer. Accept pointer clicks begun here only.
  let pressedHere=false;
  d.addEventListener('pointerdown',e=>{pressedHere=e?.isPrimary!==false&&!answering&&gate.check()},true);
  d.addEventListener('pointercancel',()=>{pressedHere=false},true);
  d.addEventListener('click',e=>{
    if(!e.isTrusted||!e.detail)return; // keyboard, assistive and scripted activation
    if(!pressedHere){e.preventDefault();e.stopImmediatePropagation()}
    pressedHere=false;
  },true);
  d.addEventListener('click',e=>{if(active()&&!d.farewellBeat&&!currentInsert()&&part.id!=='seventhMark'&&!d.classList.contains('practical')&&d.classList.contains('cine')&&!d.classList.contains('choice')&&!e.target.closest('button,input,select,textarea,a,summary,[role=button]'))el('footer button')?.click()}); /* tap anywhere to go on */
  d.oncancel=e=>e.preventDefault();
  d.onkeydown=storyKeydown;
  d.addEventListener('close',()=>{answering?.cancel();d.voiceLine?.stop()});
  document.body.append(d);dialogue=d;draw();d.showModal();
  gate.start();
  // showModal focuses the first button by itself.
  if(el('footer').childElementCount>1)focusStory(d,el('footer').children);
  // Single-shot replies play through once their line has had time.
  // Never advance a question or a different scene after an interruption.
  if(part.seconds&&part.lines.length===1&&!part.choices){
    function tick(){
      if(!active())return;
      if(sceneSeconds(d)>=part.seconds&&!document.hidden&&gate.check())advance();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
}

// Show only the part of the route the child knows. Derive each check from
// saved actions, including the shorter route for players who knocked.
export function canRememberElias(f){
  return !!(f?.dawn&&f.step===1&&f.seen?.measure&&!f.dawn.firstBridge&&
    !f.household?.response&&!f.household?.thread&&!f.household?.escape);
}
export function firstNight(f,room){
  const m=f.seen||{},h=f.household||{},rows=[];
  const add=(text,done)=>rows.push([text,!!done]);
  const inside=room==='keeperHome';
  const cleared=f.step>1||m.measure;
  const lit=f.step>0;
  // Older slots may only record the lamp. Don't send a player back down
  // the road for missing evidence, or claim a climb they chose to bypass.
  if(f.dawn?.road){
    if(!lit||m.waking)add('Look at what you’re holding',m.waking);
    if(m.waking&&(!lit||m.tags))add('Follow the old road north',m.tags);
    if(m.tags&&(!lit||m.trunk))add(m.trunk==='passed'?'Pass the fallen cedar':'Climb the fallen cedar',m.trunk);
    if(m.trunk&&(!lit||m.banners))add('Reach the red banners',m.banners);
  }else if(f.dawn){
    if(!lit||m.waking)add('Inspect the wooden fish',m.waking);
    if(m.waking&&(!lit||m.reach))add('Escape the roots',m.reach);
  }else if(!lit||m.snare)add(m.snare==='track'?'Lift the wire and follow the frost':
    m.snare==='free'?'Free the hare from the copper loop':'Inspect the hare snare',m.snare);
  if(m.snare||lit||(f.dawn&&(f.dawn.road?m.banners:m.reach)))add('Light the lamp by the birches',lit);
  if(!cleared&&f.supperWalk==='going')add(f.dawn?'Yesterday · Walk home with Elias':'Walk home with Elias',false);
  else if(lit)add('Find the twelfth mark on the red post',cleared);
  if(cleared)add('Reach the cottage',f.step>1||inside||h.thread);
  if((f.step===1&&m.measure&&(inside||h.thread))||h.escape){
    if(f.dawn&&(!h.thread||h.response))add('Respond to the footsteps',h.response);
    if(h.response!=='help')add('Speak to Elias at the split boards',h.thread);
    if(h.thread)add('Take the measuring cord from the desk',h.thread>=2);
    if(h.thread>=2)add('Bind the cord to Elias’s wrist',h.thread===3);
    if(h.thread===3&&h.response)add('Hold the cellar door',h.held);
    if(h.thread===3&&(!h.response||h.held))add('Give Elias your answer',f.promise);
    if(h.escape)add('Lift the north window latch',h.escape!=='latched');
    if(h.escape&&h.escape!=='latched')add('Climb out beside the fire',f.step>1);
    if(f.step===2&&h.escape){
      add('Pull the cord beside the lamp',h.tug);
      if(h.tug)add('Pull again so he knows you’re safe',h.escape==='safe'||h.slack);
    }
  }
  if(f.step===2&&(!h.escape||h.escape==='safe'||h.slack))add('Look back at the cottage',m.farewell);
  if(m.farewell)add('Search beneath the red banners',false);
  let instructions=objective(f).hint;
  if(inside){
    if(!f.step||!m.measure)instructions='Leave by the south mat to return to the road.';
    else if(h.escape)instructions=h.escape==='open'?'Stand beside the open window and choose Climb out.':'The latch is on the right side of the fireplace.';
    else if(f.dawn&&!h.response&&!h.thread)instructions=decisionHint;
    else if(h.thread===1)instructions='Find the writing desk against the right wall and choose Take cord.';
    else instructions='Stand beside Elias at the split in the rug. Choose '+(!h.thread?'Talk.':h.thread===2?'Bind.':h.response&&!h.held?'Hold.':'Answer.');
  }
  if(!inside&&f.step===1&&m.measure&&h.thread)instructions='Go back through the cottage door to finish helping Elias.';
  const tasks=rows.filter(([,done])=>!inside||!done).map(([text,done])=>'<li '+(done?'class="done"':'aria-current="step"')+'><span aria-hidden="true">'+(done?'✓':'◇')+'</span><div>'+text+
    (!done?'<small>'+instructions+'</small>':'')+'</div></li>').join('');
  const memory=!inside&&canRememberElias(f)?
    '<p class="jentry">Optional memory · Remember Elias revisits the flour map you drew together at seven. Enter cottage continues tonight’s story.</p>':'';
  const early=f.step===1&&!cleared;
  const visit=!inside&&early&&!f.supperWalk&&(!h.practiced||!h.goodBowl)?
    f.dawn?'<p class="jentry">Optional memory · Choose Recall supper at the post to revisit yesterday’s supper and practice the window signal.</p>':
    '<p class="jentry">Optional · At the red post choose Supper to have a meal and practice with Elias. You can come back to the post afterward.</p>':'';
  const supper=inside&&!cleared&&!h.goodBowl?'<p class="jentry">Optional · '+[
    'Ask Elias what’s cooking.','Find the orange peel beside his bottles.','Season the stew at the table.','Go to the table and give Elias the good bowl.'
  ][Math.min(3,Math.max(0,h.peel|0))]+'</p>':'';
  const lesson=inside&&!m.measure&&f.step<2&&!h.practiced?
    '<p class="jentry">Optional · '+(f.roomNotes?.['keeperHome:study']?'':'Read the field notes at the desk. ')+'Practice the signal at the window to the right of the fire.</p>':'';
  const heading=inside&&early&&f.dawn?'Yesterday · Supper':'Before daybreak';
  return '<article class="jentry"><h3>'+heading+'</h3><ol class="nightRoute">'+tasks+'</ol></article>'+memory+visit+supper+lesson;
}
