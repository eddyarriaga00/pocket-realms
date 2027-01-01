// The public guide and How to play use the same starting chapters as the
// creator. Browsing a year here never touches the draft or the selected save.
import {openings,firstPlayedStep,spoolMemory,bridgeMemory} from './starts.js';
import {shoreQuestion} from './personal-history.js';
import {wellMemory} from './exam.js';
import {rememberedTrick} from './night-carry.js';

const firstSteps={
  child:['Three crickets','Tap Listen in the south meadow. Follow the glow, crouch in the grass and tap Catch. If the cricket’s dots turn pink, stop and let them fade. Tap Catch when the jar appears.'],
  canon:['The logging road','Follow the drifting lights through the rain. Stay on the road to the birches and choose Light beside the lamp.'],
  age13:['A handle for two','Find Daniel by the red post east of home. Choose Mend to help him fix the bucket.'],
  age14:['Marks at the well','Walk south to the well. Choose Trace beside Amelia and follow the marks in the stone.'],
  age15:['Room to grow','Look for Lily in the lane north of the well. Choose Unfold to let out your cuff.'],
  age16:['The first assignment','Find Amelia north of the well and choose Study. Count the posts as you go.'],
  age17:['Winter at the washhouse','Meet Lily at the washhouse door. Choose Check to see Leo before the night shift.'],
  age18:['The exam fee','Find Daniel at the washhouse. Choose Collect to pick up your wages before the exam.']
};

export function openingGuide(root,initial='child'){
  const select=root.querySelector('select'),text=root.querySelector('p'),heading=root.querySelector('strong');
  select.replaceChildren(...openings.map(([key,age,name])=>new Option('Age '+age+' · '+name,key)));
  select.value=Object.hasOwn(firstSteps,initial)?initial:'child';
  const read=()=>{
    const [name,step]=firstSteps[select.value];
    heading.textContent=name;
    text.textContent=step;
  };
  select.onchange=read;
  read();
}

// Quest titles can be progress counters. Give a returning player a
// physical landmark without renaming the saved pin or starting a task.
const winterSites={
  home:'the cottage steps',lamp:'the lamp by the birches',sword:'the red banners',
  post:'the red post',spring:'the spring east of the lamp',resin:'the split stump',
  still:'the copper still',chimes:'the chimes',loom:'the loom'
};
const morningStops={
  mareWater:winterSites.spring,mareCare:'the rail east of the cottage',eastTrack:'the fork in the deer path',
  wreck:'the burned ferry',railHome:'the rail east of the cottage',winterChoice:winterSites.home
};
export function returnLandmark(f,goal){
  if(!goal||!f.away||!f.campaign||f.done||f.edition!==1||f.mode==='hardcore'||(f.child&&!f.child.done))return '';
  // Some older slots never recorded an age during the first night.
  if(f.age!=null&&f.age!==12)return '';
  if(f.step!==5)return nightLandmark(f,goal);
  if(!f.dawn||f.age!==12)return '';
  if(goal?.site)return winterSites[goal.site]||'';
  if(goal?.id)return morningStops[goal.id]||'';
  if(f.line!=null&&!f.interlude&&!f.dialogueStop&&!f.cuts)return winterSites.lamp;
  return f.line==null&&(f.cuts||0)<3?'the red post between the lamp and the cottage':'';
}

// The first night and the walk home with Daniel. Name ground, not tasks.
const loggingSites={
  waking:'the cedars on the old logging road',lantern:'the lantern on the old road',
  berries:'the berry patch beside the road',tags:'the prayer cord',trunk:'the fallen cedar',
  reach:'the road south of the bridge',banners:winterSites.sword
};
const arrivalSites={boundary:'the ward well',guyRope:'the red practice post',shelter:'the shelter site west of the street'};
function nightLandmark(f,goal){
  switch(f.step){
    case 0:
      if(goal.id==='snare')return 'the snare on the east hunting path';
      if(f.dawn?.road&&goal.id)return loggingSites[goal.id]||'the old logging road';
      return goal.id?'the path south of the lamp':winterSites.lamp;
    case 1:return goal.id==='measure'?winterSites.post:'the cottage door';
    case 2:return goal.id==='farewell'?winterSites.lamp:winterSites.sword;
    case 3:return 'the clearing south of the lamp';
    case 4:return winterSites.lamp;
    case 6:return 'the logging bridge south of the birches';
    case 7:return 'the road below the logging bridge';
    case 8:return goal.id==='safeRoad'?'the bend north of the lamp':
      goal.id==='rest'||f.dawn&&f.age===12?winterSites.lamp:winterSites.home;
    case 9:return goal.id?arrivalSites[goal.id]||'':'the Arlen washhouse';
    case 10:case 11:case 12:case 13:
      if(!f.dawn||f.age!==12)return '';
      if(f.step===10)return goal.id==='linen'?'the linen basket north of the well':'the infirmary’s white cross';
      return f.step===11?'the ward well':f.step===12?'the infirmary’s white cross':'the Arlen washhouse';
    default:return '';
  }
}

// Names for the narrow return button. Journal, guide and the spoken label keep the full ones.
const buttonNames={
  'the snare on the east hunting path':'east snare','the path south of the lamp':'south path',
  'the cedars on the old logging road':'old cedars','the lantern on the old road':'road lantern',
  'the berry patch beside the road':'berry patch','the prayer cord':'prayer cord',
  'the fallen cedar':'fallen cedar','the road south of the bridge':'bridge road',
  'the lamp by the birches':'birch lamp','the red banners':'red banners','the red post':'red post',
  'the cottage door':'cottage door','the cottage steps':'cottage steps','the clearing south of the lamp':'south clearing',
  'the logging bridge south of the birches':'logging bridge','the road below the logging bridge':'lower road',
  'the bend north of the lamp':'north bend','the ward well':'ward well','the red practice post':'practice post',
  'the shelter site west of the street':'shelter site','the Arlen washhouse':'washhouse',
  'the linen basket north of the well':'linen basket','the infirmary’s white cross':'white cross',
  'the spring east of the lamp':'east spring','the rail east of the cottage':'east rail',
  'the fork in the deer path':'deer fork','the burned ferry':'burned ferry',
  'the red post between the lamp and the cottage':'red post',
  'the red measuring post':'measuring post','the wayside lamp':'wayside lamp',
  'the cottage step':'cottage step','the hare prints':'hare prints','the hitching rail':'hitching rail',
  'the split stump':'split stump','the copper still':'copper still','the chimes':'chimes','the loom':'loom',
  'the old logging road':'logging road','the cricket meadow':'cricket meadow'
};
export const buttonLandmark=label=>Object.hasOwn(buttonNames,label)?buttonNames[label]:label;

// Standard through the first coat fitting. Without the dawn route, step six starts at fifteen.
export function pauseDismount(f){
  return !!(f?.campaign&&f.edition===1&&!f.done&&f.mode!=='hardcore'&&f.step<=13&&(f.step<=5||f.age===12||f.age==null&&!!f.dawn));
}

// Age twelve in the ward, mirroring the order of the live story stops.
function wardTip(f){
  const s=f.seen||{},page=f.interlude&&f.dialogueStop;
  const supper=['First supper','At the washhouse, Inside lets you help Lily set the table. Helping is optional: Supper goes straight to the meal.'];
  const coil=['The spare coil','The red post east of the washhouse holds a coil for the shelter. Stand beside it and choose Untie. There’s nothing to cut.'];
  const roof=['A dry roof','The shelter site is across the street, on the west side. Beside it, choose Build, then decide how to keep the blankets dry.'];
  switch(f.step){
    case 9:
      if(!s.safeRoad||s.shelter)return supper;
      if(page==='guyRope')return coil;
      if(page==='shelter')return roof;
      if(!s.boundary&&!s.guyRope)return ['The ward stone','The well is at the south end of the street. Stand at the stone and choose Listen to learn where the ward ends.'];
      return s.guyRope||f.dawn.trust?.Daniel?roof:coil;
    case 10:return s.linen?
      ['Fresh sheets','The basket goes to Elena. Stand by the infirmary’s white cross until Deliver appears.']:
      ['The linen basket','Meet Amelia in the street north of the well. Choose Sort to check the blue stitches together.'];
    case 11:return ['Water for medicine','From the infirmary, the well is southwest. Stand beside it and choose Draw to fill the pitcher.'];
    case 12:return ['The full pitcher','From the well, the infirmary is northeast. Choose Pour at its white cross.'];
    case 13:if(s.safeRoad&&!s.cuffs)return ['Coat fitting','Lily is outside the washhouse. Choose Fit, then decide whether Elias’s green stitches stay showing.'];
  }
}

// This is advice about the active mechanic, never an instruction to repeat
// an opening quest. The live objective is supplied independently by the HUD.
export function fieldTip(f,{bugs=false,hunter=false,repel=0,counters=0,testing=false,ridingLesson=false,quietHome=false,returnGoal,riding=false,near=false,floor=1}={}){
  if(f.done||f.college)return ['The register','Tap your objective for the assignment. If you marked another task, look in Story for your next meeting. Speak to the person who gave you the work to turn it in.'];
  if(f.away){
    const pause=riding&&pauseDismount(f);
    if(near&&pause)
      return ['Back on the trail','Go back to Pause and choose Dismount. Once the area is clear, choose Resume story beside the controls.'];
    if(near)return ['Back on the trail',(riding?'Tap Horse to dismount. ':'')+'You’re at the return point. Once the area is clear, choose Resume story beside the controls.'];
    const landmark=returnLandmark(f,returnGoal);
    if(landmark&&floor===1){
      const next=pause?'Open Pause and choose Dismount. Once clear':'Once you’re on foot and the area is clear';
      return ['Pick up the trail','Return to '+landmark+'. '+next+', choose Resume story.'];
    }
    const label=f.storyPlace?.label||'the cottage';
    // A task title or counter is not somewhere the player can walk to.
    const place=label===returnGoal?.title?'the marked return point':'“'+label+'”';
    return ['Pick up the trail',(floor===1?'':'Return to the first floor. ')+(pause?'Return to '+place+'. There, open Pause and choose Dismount':'Return on foot to '+place)+'. Once the fighting stops, choose Resume story. Your level and supplies come with you.'];
  }
  if(hunter&&repel&&counters>=repel)return ['Through the gap',repel===1?'The echo is broken. Run to the lamp.':'Both hands are open. Run to the red post.'];
  if(hunter&&repel&&testing)return ['Wait for the other hand','Hold still while the Hunter listens for your boots. When it reaches again, tap Strike echo.'];
  if(hunter&&repel)return ['Wait for the hand','Draw the Hunter close. When its hand opens, tap Strike echo. If it listens for you, hold still.'];
  if(hunter)return ['Keep him quiet','Tap Soothe when the baby stirs and Hush if he cries. Throw your voice to draw the Hunter away, then move.'];
  if(bugs)return ['Three crickets','Tap Listen to find the glow. When you’re close, crouch and tap Catch. If its dots turn pink, stop and let them fade. Tap Catch again when the jar appears.'];
  if(ridingLesson)return ['Riding with Elias',riding?
    'Stay on Kasumi. At each marker, tap Rein in to hear Elias. He’ll tell you when to get down.':
    'Tap Horse on dry ground to mount Kasumi. Ride to the marker, then tap Rein in.'];
  if(riding)return ['From the saddle','Slow down near the marker. Tap Horse to dismount before speaking to someone or examining a clue.'];
  if(f.child&&!f.child.done)return ['Along the trail','Move the stick gently to walk. Let go beside a landmark and look for a named action. Tap the objective to check what you last did.'];
  if(f.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.dawn&&f.age===12&&(f.step===4||f.step===5)){
    if(quietHome)return f.cottagePage==='moon'?
      ['An unfinished memory','The second page is marked. You can look around or leave without losing your place.']:
      ['Inside the cottage','Keep a memory to add it to Found indoors in your journal. Leave by the south mat.'];
    if(f.step===4)return ['The birches','The lamp is south of the cottage. Choose Leave tea there to set down the flask.'];
    if(f.line==null&&(f.cuts||0)<3){
      const left=3-(f.cuts||0);
      return ['At the post','The red post is between the lamp and the cottage. '+
        (left===1?'One cut left. Tap Attack once beside it.':
          (left===2?'Two cuts left. ':'Three cuts. ')+'Tap Attack beside it once per cut.')];
    }
  }
  const standard=f.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.dawn&&f.age===12;
  const ward=standard&&wardTip(f);
  if(ward)return ward;
  if(f.step===8&&f.dawn&&f.age===12){
    if(f.seen?.rest||f.seen?.safeRoad||f.dialogueStop==='safeRoad')return ['The handcart',standard?
      'Lily and Leo have a cart for Daniel at the bend north of the lamp. Stand beside it and choose Lead.':
      'Lily and Leo are waiting at the bend with a cart for Daniel.'];
    return ['Walking with Daniel',f.rescue==='bridge'?'Look for pale stones in the gap. Elena will help Daniel across.':
      f.rescue==='straps'?'The bridge held. The red banners mark the road back to the lamp.':
      'Elena is helping Daniel walk. The lamp marks a place to rest.'];
  }
  if(f.hall)return ['Aetheris','Check Story for your current assignment. You can leave a room by the south mat.'];
  if(f.age>=13||f.step>=9)return ['In the ward','Walk up to the person in your objective. Look for the named action beside the controls. If you left a conversation unfinished, check Story before moving on.'];
  if(f.step===0&&f.dawn?.road)return ['The logging road','Look for drifting lights along the road. Stop beside a landmark for its named action.'];
  if(f.step>=3)return ['On the road','Tap the objective to check your next landmark. Look for a named action when you reach it.'];
  return ['Follow the thread','Follow the landmark in your objective. When you reach it, stop and look for the named action. Tap the objective to read the full instruction.'];
}

export function saveAdvice(hardcore){
  return 'A small checked page beside Pause confirms a save on this device. Open Pause for the last save time. '+(hardcore?'Hardcore gives you one life. Death is permanent. Backup transfers are unavailable.':
    'A local backup can recover a missing save. For a separate copy, open Journeys and choose Backup & restore. Keep your code private.');
}

// Read only on guide open. The story has a fixed sequence, but save keys
// can be inserted out of order during recovery. Never use insertion order,
// trust points, a dialogue cursor or a completion bit as an answer.
function line(value,answers){
  return typeof value==='string'&&Object.hasOwn(answers,value)?answers[value]:'';
}

function childhoodMemory(c){
  const s=c.said||{};
  if(c.el)return line(s.door,{
    river:'I sent the sound downriver when the voice at the door copied the baby.',
    still:'I held the bolt and waited while the thing outside tried voice after voice.'
  })||'I’m seeing the night Elias found me through his eyes.';
  const supper=supperMemory(s.lastSupper);
  if(c.ageNow>=12&&supper)return supper;
  if(c.ageNow>=8){
    const tracks=line(s.hare,{
      wait:'I sat still until the hare left four clear prints in the frost.',
      wide:'I led Elias around the hollow so the hare had a way out.'
    })||line(s.firstTracks,{
      away:'I read the tracks heading east, and Elias let me lead.',
      door:'I thought the hare came to the door until Elias showed me where her back feet landed.'
    });
    if(tracks)return tracks;
  }
  return line(s.evening,{hand:'I held Elias’s hand on the cottage step.',light:'I looked down the road beside Elias.'})
    ||flourMap(s.firstBridge)
    ||line(s.tin,{tin:'I asked Elias what he kept in the tin.',mother:'I asked Elias about the night my mother saw the lamp.'})
    ||line(s.lamp,{far:'I told Elias nobody came this far.',why:'I asked Elias what happens if the monsters see our light too.'})
    ||line(s.shore,{boat:'I asked Elias who burned the ferry.',ears:'I asked what Kasumi was listening for by the water.'})
    ||line(s.mare,{fast:'I asked Elias how fast Kasumi could go.',mine:'I asked Elias if Kasumi was mine.'})
    ||line(s.mark,{tall:'Elias said I was tall enough to reach his best biscuits.',why:'I asked Elias why he measures me on this night every year.'})
    ||line(s.cricket,{Pip:'I named my first cricket Pip for his song.',Thimble:'I named my first cricket Thimble for his size.'})
    ||'Elias keeps a light burning outside our cottage for anyone still on the road.';
}

function supperMemory(answer){
  return line(answer,{rag:'I left the folded cloth beside Elias’s cup at supper.',stool:'At supper I showed Elias how my stool rocked.'});
}

function flourMap(first){
  return line(first,{mine:'On the flour map, I asked to see the mine crossing first.',home:'On the flour map, I asked to see the crossing by our house first.'});
}

function forestMemory(f,m){
  const step=f.step,h=f.household||{};
  if(step===7&&!f.defeated&&!f.rescue){
    const lesson=rememberedTrick(f);
    if(lesson==='bell')return 'At supper Elias taught me to throw my voice into the trees. The wolf might follow the sound.';
    if(lesson==='quiet')return 'Elias kept the bell quiet on the run home. Go still. Take a breath while the wolf searches.';
  }
  if(step>=7)return line(f.rescue,{
    bridge:'I dropped the bridge to save the fever root, so the clinic cart has to go the long way.',
    straps:'I cut the pack loose and lost the fever root, but the clinic cart can still cross.'
  })||(step>=9?'The Arlens have made room for me at the washhouse.':'Daniel was hurt at the crossing, and Elena needs help getting him home.');
  if(step>=5){
    const packed=line(f.study,{bridge:'I packed Elias’s bridge drawings.',healing:'I took Elias’s anatomy notes.'})
      ||spoolMemory(f)||line(f.keepsake,{thread:'I kept the thread Elias used to measure me.',bell:'I kept the brass bell from my blanket.',book:'I kept the anatomy book with its twice-mended spine.'});
    if(packed)return packed;
    if(m.eastTrack===true&&!m.wreck&&!m.railHome){
      const memory=line(shoreQuestion(f),{
        ears:'I stopped at Elena’s blue stitches to listen for the ferry chain. The beach is southeast.',
        boat:'At the fork I remembered what Elias told me. Our own men burned the ferry. The wreck is southeast.'
      });
      if(memory)return memory;
    }
    const shore=line(m.wreck,{steps:'I copied the ferry steps for Amelia, down to the smallest one.',tide:'I marked the waterline so Daniel could tell when the children could cross.'})
      ||line(m.mareCare,{hum:'I hummed Lily’s song and Kasumi kept the beat.',palm:'I let Kasumi come to my open hand.'});
    if(shore)return shore;
  }
  if(step>=2&&m.farewell)return line(m.farewell,{
    wrist:'I tied the thread that joined me to Elias around my wrist.',
    wick:'I wove the last of our thread into the lamp wick.'
  })||'I made it to the birches.';
  if(step>=1){
    if(step===2&&h.escape==='safe')return 'I pulled twice on the red thread at the birches and waited for Elias to answer.';
    const home=line(f.promise,{light:'I promised Elias I’d keep the lamp lit.',home:'I told Elias he gave me a home.'})
      ||line(h.response,{
        help:'I stayed to help Elias, and Daniel gave me a wedge for the boards.',
        warn:'I raised the alarm, and Elena gave me her scarf for my knee.',
        search:'I searched the desk and Amelia showed me the pin for the window latch.',
        freeze:'I froze by the door and Lily counted me through the first step.'
      })
      ||(f.dawn?.sillReply===true?'I knocked twice on the sill and Elias answered.':'')
      ||(f.dawn?.firstBridge&&!f.child?.said?.firstBridge?flourMap(f.dawn.firstBridge):'')
      ||line(f.bell,{read:'I read the warning Elias scratched inside the bell.',remember:'I remembered the way out Elias taught me, through the north window to the birches.'});
    if(home)return home;
  }
  return bridgeMemory(f.dawn)||line(m.snare,{free:'I opened the snare and let the hare go.',track:'I lifted the wire to follow the frost.'})
    ||supperMemory(f.child?.said?.lastSupper)
    ||(step===0?'Elias raised me in the cottage beyond the birches.':step===1?'The lamp marks the way home to Elias.':'The thread runs from the cottage to the birches.');
}

function schoolMemory(f,m){
  const step=f.step;
  if(step>=16){
    const care=f.beganAt===18?'':line(m.remedy,{
      second:m.vigil?'I said the second bell, but Lily stopped me in time.':'I said the second bell when Elena asked about Leo’s next dose.',
      third:'I counted two bells after the first dose and told Elena to wait for the third.'
    })||line(m.fever,{watch:'I sat with Leo until he fell asleep.',cover:'I took Lily’s chores so she could stay with Leo.'});
    if(care)return care;
    if(step>=17)return 'Daniel kept my wages safe for the entrance exam.';
    return m.vigil?'Leo is eating again, and the infirmary needs another pair of hands.':'Leo is ill, and Lily is keeping watch at the washhouse.';
  }
  if(step===15){
    const span=line(m.correction,{rope:'I measured seven lengths of cord with Leo.',seven:'I counted the seven gaps between eight posts with Leo.'})
      ||line(m.span,{'28':'I put twenty-eight paces between the first post and the last.','32':'I wrote thirty-two paces for the span of eight posts.'});
    if(span)return span;
  }
  const desk='Amelia and I share a desk while we learn how the ward protects our street.';
  const school=f.age>=16||step===15;
  if(school){
    const work=line(m.homework,{six:'I counted six gaps. Amelia helped me find the seventh post.',seven:'I counted both ends. Seven posts for six gaps in the ward.'});
    if(work)return work;
    if(f.beganAt>=16)return desk;
  }
  return line(m.bench,{rest:'I showed Daniel how badly my hand shook after the bench split.',ask:'I asked Daniel how to brace the wood after the bench split.'})
    ||line(f.family,{
      accept:'I said yes and pressed my thumb into the ink beside Daniel’s.',
      time:'I asked for time, and Elena put away the form without moving my chair.',
      elias:'I asked about Elias, and we wrote his name beside Daniel’s and Elena’s.',
      both:'I put Elias and the Arlens together on the register.',arlen:'I named Daniel and Elena as my foster parents.'
    })||(school?desk:'Daniel and Elena have made a place for me at their table.');
}

function examMemory(f,m){
  if(f.step>=20){
    const family=line(m.lastMeal,{name:'I added my name beside the others at our last supper.',draw:'I drew all six bowls at our last supper.'})
      ||line(m.review,{pairs:'I proposed sending two people to check the road.',names:'I proposed checking every name against the roster.'})
      ||line(m.promiseHome,{letters:'I promised Daniel a letter every market day.',visits:'I promised Daniel I’d be home for the first snow.'})
      ||line(m.debate,{limits:'I told Daniel I’d ask for a spotter.',stay:'I asked Daniel what would happen if I stayed.',fear:'I told Daniel that I was scared too.'});
    if(family)return family;
  }
  if(f.step>=19){
    const road=line(m.watch,{rope:'I took the driver’s rope at the south gate.',lamp:'I chose the signal lamp at the south gate.'})
      ||line(m.cart,{wait:'I left the gate open and signalled again.',scout:'I ran back to the well to check for a straggler.'});
    const lamp=wellMemory(f);
    if(lamp)return [lamp,road||assignmentMemory(f,m)].filter(Boolean).join(' ');
    if(road)return road;
  }
  return assignmentMemory(f,m);
}

function assignmentMemory(f,m){
  return line(m.board,{two:'I assigned two wardens to the wall.',five:m.revise?'I moved three wardens back to the road after putting all five on the wall.':'I assigned all five wardens to the wall.'})
    ||line(f.answer,{count:'I answered a hundred mages.',inside:'I asked who was already inside the walls.',roster:'I asked to see the duty roster.'});
}

function hallMemory(f,m){
  const h=f.hall||{};
  if(f.college){
    const term=line(f.signature,{moon:'I asked Bram to carve a crescent on Corin’s post.',name:'I asked Bram to carve my name on Corin’s post.'})
      ||line(m.postReply,{answer:'I knocked back when I heard the wood tapping.',silence:'I muffled the wood instead of answering the knock.'})
      ||line(f.entry,{lamp:'I opened my field book with the lamp Elias left by the road.',well:'I began my field book with the light at the ward well.'});
    if(term)return term;
  }
  return line(m.dispatch,{sound:'I told Sen about the two knocks beneath the school.',line:'I reported a shadow without a body to Sen.'})
    ||line(m.archive,{cuff:'I cut my sleeve to get free in the lower archive.',paper:'I dropped the rubbing to escape the lower archive.'})
    ||line(h.record,{seal:'I sealed both slips for Sen.',copy:'I copied the stitch and left the children’s names out.'})
    ||line(m.wellTest,{shade:'I covered the reflected sun, but the white line stayed.',slack:'I let the rope go slack, but the white line stayed taut.'})
    ||line(h.oath,{people:'I promised to count everyone twice, at the crossing and at home.',glass:'I chose to test the glass that counted one extra traveller.'})
    ||line(h.register,{child:'I began my account with the child’s voice.',guard:'I began my account with the empty guard post.'})
    ||'My scholarship brought me to Aetheris.';
}

// One relevant story note, never a reconstruction of missing choices.
// Later starts establish a world state. They do not establish authorship.
export function guideMemory(f){
  if(!f?.campaign)return '';
  if(f.child&&!f.child.done&&!f.done)return childhoodMemory(f.child);
  const {step,age}=f,m=f.seen||{};
  if(f.done)return f.college?hallMemory(f,m):'';
  if(!Number.isInteger(step)||step<0||step>21)return '';
  if(step===21&&f.hall)return hallMemory(f,m);
  if(step>=18)return examMemory(f,m)||'My wages cover the exam, but only a scholarship can cover tuition.';
  if(step>=14)return schoolMemory(f,m);
  if(step===13){
    const start=firstPlayedStep(f)?f.beganAt:12;
    if(age>=14&&start<=14){
      const well=line(m.shadowMark,{chalk:'Amelia and I chalked the spot where my shadow crossed the ward.',leo:'I called Leo back when my shadow crossed the ward ahead of me.'});
      if(well)return well;
    }
    if(age>=13&&start<=13){
      const handle=line(m.handle,{pair:'I carved a second grip in the bucket handle for Leo’s smaller hands.',wrap:'Daniel and I bound the split wood on the bucket handle.'});
      if(handle)return handle;
    }
    if(start===12){
      const cuffs=line(m.cuffs,{blue:'I chose a blue border when Lily let out my cuffs.',green:'I kept the green stitches Elias left in my cuffs.'});
      if(cuffs)return cuffs;
    }
    if(age>=15)return 'At fifteen, I get to decide who goes on the family register.';
    if(age===14)return 'The marks around the well keep our street safe.';
    if(age===13)return 'Daniel keeps a place for me at his bench in the ward.';
  }
  if(step>=10){
    const linen=line(m.linen,{bridge:'I asked Amelia to draw me a bridge.',trade:'I offered to mend sheets in return for help with my sums.'});
    if(linen)return linen;
  }
  if(step>=9){
    const yard=line(m.shelter,{drip:'I tied a loop to lead the rain away from the blankets.',raise:'I raised the blankets on crates to keep them dry.'})
      ||line(m.boundary,{promise:'I promised Leo I’d go with him if he forgot where to turn back.',teach:'I taught Leo to listen for the hum at the edge of the ward.'});
    if(yard)return yard;
  }
  if(step>=8){
    const rest=line(m.rest,{song:'I counted steps with Daniel to help him keep walking.',shoulder:'I put Daniel’s arm over my shoulder so he could lean on me.'});
    if(rest)return rest;
  }
  return forestMemory(f,m);
}
