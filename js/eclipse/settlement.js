import {shoreQuestion,washhouseMemory} from './personal-history.js';
import {gainTrust,witnessFor} from './cellar.js';
import {restoreSchool} from './seasons.js';
import {winterComplete} from './winter.js';
import {yearStop,finishYear,nextMilestone,restoreFamily,restoreYears} from './years.js';
// The forest and the settlement share the existing save cursor. Only the
// age-twelve preview takes this route. Older rescues keep their original order.
const stop=(id,x,z,verb,title,hint,lines,choices,action='Continue')=>({
  id,x:x*16,y:z*16,verb,title,hint,lines,choices,action
});
// Resolve at display time, when the active save's portrait is known.
const springWords={
  light:'Two knocks. You look up at the white flame in the lamp. Then Kasumi snorts and rattles the rail again. “Coming.”',
  mare:'Two knocks. You almost tug the thread on your wrist. Then the mare snorts. “Coming, Kasumi.”',
  older:'Two knocks. For a moment you’re back at the birches. Then the mare snorts. “Coming, Kasumi.”',
  wick:'Two knocks. You look up at the white flame in the lamp. “Elias?” Then Kasumi snorts and rattles the rail again.',
  wrist:'Two knocks. “Elias?” You almost tug the thread on your wrist. Then Kasumi snorts and rattles the rail again.',
  first:'Two knocks. “Elias?” For a moment you’re back at the birches. Then Kasumi snorts and rattles the rail again.'
};
export function springReply(f,portrait){
  const memory=f.seen?.farewell;
  if(portrait==null||Number(portrait)===2||Number(portrait)===3)
    return memory==='wick'?springWords.light:memory==='wrist'?springWords.mare:springWords.older;
  return memory==='wick'?springWords.wick:memory==='wrist'?springWords.wrist:springWords.first;
}
const spring=stop('mareWater',443.4,213.2,'Fill','First frost',
  'Fill Kasumi’s bucket at the spring east of the lamp.',[
    ['river','A place to stand','By the first frost, you know every nick in the practice post. Today you break the thin ice at the spring and fill Kasumi’s bucket. Across the clearing a mare knocks twice against her rail.'],
    ['bank','You',springWords.mare]
  ],null,'Carry the water');
const rail=stop('mareCare',444.7,205.1,'Tend','Kasumi · The near side',
  'Carry the water to the rail east of the cottage. Choose Tend before you ride.',[
    ['mare','The old rail','She drinks in long pulls. When you reach for the saddle she shifts her weight off one hoof. A burr is caught under the strap.'],
    ['mare','A little patience','You pick the burr free. Her ears turn toward the sea. How will you settle her before the ride?']
  ],[['hum','Hum Lily’s three notes'],['palm','Let her lean into your palm']]);
const path=stop('eastTrack',461.6,210.2,'Track','The deer path',
  'Use Horse to mount. Follow the trail east through the pines. Dismount at the fork to read the tracks.',[
    ['bank','Blue stitches','A strip of clinic linen hangs from the lowest branch. Elena has marked the route for you. The shore road turns southeast.']
  ],null,'Follow the cloth');
const ferry=stop('wreck',472.2,217.2,'Survey','The burned ferry',
  'Follow the southeast trail to the beach. Leave Kasumi on the sand. The wreck is visible from shore.',[
    ['river','The far bank','The burnt rope still hangs from the ferry post. As the tide falls, a ledge appears beneath it. Then another.'],
    ['river','At low tide','Five steps cut into the bank, each low enough for a child. Even after the ferry burned, people could cross on foot at low tide. You pick up a sliver of charcoal from the step.']
  ],[['steps','Copy the steps for Amelia'],['tide','Mark the tide for Daniel']]);
const returnRoad=stop('railHome',444.7,205.1,'Groom','Bring Kasumi back',
  'Ride back west. Get down at the rail and brush the salt from her coat.',[
    ['mare','Home from the sea','The salt dries white on her neck. You brush it out a handful at a time. She lowers her head so you can reach behind her ears.']
  ],null,'Hang up the brush');
// Returning on foot is valid. Keep the real dismount position until the
// player calls at the rail. A single tap still completes the same stop.
const callHome={...returnRoad,verb:'Call',callMare:true,
  hint:'Ride west to the cottage or walk back and call Kasumi at the rail.',
  lines:[['mare','Home from the sea','“Kasumi!” Hooves answer from the road. You brush the salt from her neck. She tips her head so you can reach behind her ears.']]};
// These variants keep the same single page and reward. Unknown/old saves
// get the ordinary groom, without inventing a lesson at the rail.
export function railMemory(f){
  if(!f?.campaign||f.done||f.edition!==1||f.mode==='hardcore'||f.step!==5||f.age!==12)return;
  const care=f.seen?.mareCare;
  if(care==='hum'||care==='palm')return care;
}
function familiarGroom(base){
  const first=base.callMare?'“Kasumi!” Hooves answer from the road. ':'The salt dries white on her neck. ';
  const variant=line=>({...base,lines:[['mare','Home from the sea',first+line]]});
  return {
    palm:variant('You hold your palm just shy of her neck. She leans into your hand. You brush the salt from behind her ears.'),
    hum:variant('You hum the first two notes as you brush her coat. Before you can try the third, a hoof taps twice in the straw.')
  };
}
const atHitch=familiarGroom(returnRoad),calledBack=familiarGroom(callHome);
const leave=stop('winterChoice',440.5,201.9,'Pack','The road out',
  'Go to the cottage steps. Finish any winter errands before you take the settlement road.',[
    ['study','The last bundle','The Arlens are collecting medicine at the logging bridge. You have time to finish work along the road or pack Elias’s books and follow them.']
  ],[['stay','Help on the forest road'],['grow','Pack for the settlement']]);
const escort=stop('safeRoad',440.5,208.5,'Lead','The safe road',
  'Walk north from the lamp to the bend. Choose Lead to take the west road with Daniel.',[
    ['home','The fork','Lily and Leo are waiting with a handcart. You help Daniel onto the blankets. Amelia checks that both children are with you before she takes the other handle.']
  ],null,'Take the west road');
const countSteps={...escort,hint:'Count steps with Daniel. Walk north and choose Lead at the bend.'};
const lendArm={...escort,hint:'Let Daniel lean on you. Walk north and choose Lead at the bend.'};
// Standard age twelve may return from any side, so name places, not headings.
const standard=f=>f.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.age===12;
const atCart=memory=>[
  ['lantern','The loose banner','The end of the red banner has slipped loose again. You reach up to fix it, but Daniel stumbles. You catch his arm instead.'],
  ...escort.lines,['home','At the cart',memory]
];
const clothAtCart=atCart('You give Daniel the folded cloth to hold against his palm. Two floury thumbprints and a crooked beak are still there.');
const chockAtCart=atCart('You wedge a scrap of wood under the cartwheel with your toe. The blankets stop rocking. For a moment you can feel the stool go steady under you.');
const well=stop('boundary',415,205.5,'Listen','Inside the boundary',
  'At the well, listen for the spell that protects the settlement.',[
    ['river','Elena','“Put your hand on the stone. Feel that hum? That’s the ward that keeps us safe. If the hum stops, you’ve gone past the gate. Turn back.”'],
    ['siblings','Leo','“If I forget, will you come get me?”']
  ],[['promise','“I’ll come with you.”'],['teach','Teach him to hear the stone']]);
const cord=stop('guyRope',418.2,196.5,'Untie','Salvage a line',
  'Go northeast. Untie the spare coil at the red practice post.',[
    ['measure','You','“Round twice. Tuck the end under. Just how Elias taught me.” You leave the loop intact.']
  ],null,'Carry the line west');
const yard=stop('shelter',413.8,200.8,'Build','A dry roof',
  'Meet Daniel west of the street. Build a shelter together.',[
    ['table','Daniel','“I can tie knots sitting down. You hold the rope up high. See where the rain’s dripping? Right onto their blankets.”']
  ],[['drip','Tie a low loop for the rain'],['raise','Raise the blankets on crates']]);
const assisted={...yard,hint:'Daniel has a spare line. Build with him on the west side.',lines:[
  ['table','Daniel','“Kept that spare coil for you. There. Now how do we keep the rain off their blankets?”']
]};
// Navigation, prompts and escorts read these several times per frame.
// Keep each variant stable, reselecting it from the current answers on every read.
const cartLines=plain=>({plain,rag:{...plain,lines:clothAtCart},stool:{...plain,lines:chockAtCart}});
const oldBend={plain:cartLines(escort),song:cartLines(countSteps),shoulder:cartLines(lendArm)};
const bend={
  plain:cartLines({...escort,hint:'Choose Lead at the bend north of the lamp to take the west road with Daniel.'}),
  song:cartLines({...escort,hint:'Count steps with Daniel. Choose Lead at the bend north of the lamp.'}),
  shoulder:cartLines({...escort,hint:'Let Daniel lean on you. Choose Lead at the bend north of the lamp.'})
};
const loadedCart={...escort,
  hint:'Meet the cart at the bend north of the lamp. Choose Lead to take the west road.',
  lines:[['home','The west road','Daniel is tucked under the blankets. Amelia makes room for your hand beside hers on the handle. “Ready?”']]
};
const oldWard={well,cord,yard,assisted};
const ward={
  well:{...well,hint:'Choose Listen at the well to hear the spell that protects the settlement.'},
  cord:{...cord,hint:'Choose Untie at the red practice post east of the washhouse to salvage the spare coil.'},
  yard:{...yard,hint:'Choose Build with Daniel at the shelter site west of the street.'},
  assisted:{...assisted,hint:'Daniel has a spare line. Choose Build with him at the shelter site west of the street.'}
};
const ride=[spring,rail,path,ferry,returnRoad,leave];
const stopOrder={
  5:ride.map(s=>s.id),
  8:['rest','safeRoad'],
  9:['boundary','guyRope','shelter'],
  10:['linen']
};
// A named page is a stronger checkpoint than earlier optional answers.
// Do not project the next scene onto the old set if its answer already saved.
function restoreRoadPage(f){
  const route=stopOrder[f.step],id=f.dialogueStop;
  if(!route||!id||!route.includes(id)||id==='winterChoice'||f.packing)return;
  const index=route.indexOf(id);
  if(f.step===5)f.cuts=3;
  if(f.step===9)(f.seen??={}).safeRoad=true;
  if(route.slice(index).some(key=>f.seen?.[key])){
    delete f.line;delete f.interlude;delete f.dialogueStop;
    return;
  }
  // Match the live approach. A pending rail shot must not frame the last
  // dismount point. Completed choices have already returned above.
  if(id==='mareCare'||id==='railHome'||id==='mareWater')delete f.dawn.mareAt;
  if(f.step===5&&f.winter?.active)f.winter.active=false;
  f.interlude=true;
  f.line=Number.isInteger(+f.line)&&+f.line>=0?+f.line:0;
}
// Later checkpoints prove the cart reached the ward. Recover the route,
// never the answers or trust earned along it.
export function restoreSettlement(f){
  if(f.age==null&&f.dawn?.road&&f.step>=5&&f.step<=13)f.age=12;
  restoreYears(f);
  restoreSchool(f);
  restoreFamily(f);
  if((f.dawn&&f.age===12)||f.step===10)restoreRoadPage(f);
  // The indoor linen task is separate from Amelia’s outdoor basket answer.
  const h=f.household;
  if(h&&typeof h==='object'){
    for(const key of ['spoon','linen','tea','peel']){
      if(!Object.hasOwn(h,key))continue;
      const value=Number(h[key]);
      if(Number.isInteger(value)&&value>=0&&value<=3)h[key]=value;
      else delete h[key];
    }
  }
  if(!f.dawn||f.step<5||f.step>13)return;
  const m=f.seen||{};
  // A completed errand can outlive the page that introduced it. Never
  // rewind the cart or replay supper on Resume. Named stops own their
  // own line numbers, including the same pages as the main scene.
  if(f.line!=null&&!f.interlude&&!f.dialogueStop&&!f.packing){
    const laterStop=stopOrder[f.step]?.some(id=>m[id]);
    const startedWork=(f.step===5&&f.cuts>0)||(f.step===9&&h?.spoon);
    const laterYear=f.step===13&&(m.cuffs||m.handle||m.shadowMark||m.place);
    if(laterYear||(f.age===12&&(laterStop||startedWork)))delete f.line;
  }
  if(f.step<9)return;
  f.seen??=m;
  if(f.age===12||(f.step===13&&(f.age===13||f.age===14))||m.boundary||m.guyRope||m.shelter||m.cuffs||m.handle||m.shadowMark||m.place)
    m.safeRoad=true;
}

function packingMemory(f){
  if(!f.campaign||f.edition!==1||f.mode==='hardcore'||f.age!==12)return;
  switch(f.keepsake){
    case 'book':return 'You find Elias’s thumbprint beside a drawing of a heart.';
    case 'bell':return 'A single note rings out. You hold the bell still until the sound fades.';
    case 'thread':
      if(f.seen?.farewell==='wick')return 'You turn the spare spool. Outside, the thread you left in the lamp still burns white.';
      if(f.seen?.farewell==='wrist')return 'One loop of thread still fits the curve of your wrist.';
      return 'You roll the spool between your palms.';
  }
}
export function settlementStop(f){
  if(!f.dawn)return null;
  if(f.step===13)return yearStop(f);
  if(f.step===5&&f.cuts>=3&&!f.winter?.active){
      const pending=f.interlude&&f.dialogueStop&&ride.find(s=>s.id===f.dialogueStop);
      const stage=pending||nextMilestone(ride,f.seen);
      if(!stage)return null;
      if(stage===returnRoad){
        const memory=railMemory(f),at=f.dawn.mareAt;
        if(at&&Math.hypot(at.x-hitch.x,at.y-hitch.y)>2.25)return calledBack[memory]||callHome;
        return atHitch[memory]||returnRoad;
      }
      if(stage===path&&f.campaign&&f.edition===1&&f.mode!=='hardcore'&&!f.done&&f.age===12){
        const old=shoreQuestion(f);
        const detail=old==='ears'?'You stop to listen. Last time, Kasumi heard the ferry chain before you did.':
          old==='boat'?'You asked Elias who burned the ferry. You can still hear his answer. “Our own men.”':
          'From here the trail bends southeast, down to the burned ferry.';
        return {...path,lines:[['bank','Blue stitches','Two blue crosses. Elena tied a strip of clinic linen here to mark the way. '+detail]],action:'Follow the southeast trail'};
      }
      if(stage===ferry&&(f.dawn.firstBridge==='mine'||f.dawn.firstBridge==='home')){
        const clue=f.dawn.firstBridge==='mine'?'You run a fingernail along a chisel mark. These are the steps Elias drew in the flour.':'You walk two fingers down the steps, just as Elias did on his map. Each step fits a child’s stride.';
        const old=shoreQuestion(f);
        const sound=old==='ears'?'The wave draws back. There it is. One knock of iron beneath the water.':
          old==='boat'?'The ferry burned, but the steps below the post are still here.':
          'As the tide goes out, you spot a path below the ferry post.';
        return {...ferry,lines:[
          ['river','Two grains of rice',sound+' On his flour map, Elias put two grains of rice here. One for each child.'],
          ['river','At low tide',clue+' The children crossed on foot. You pick up a charred splinter.']
        ]};
      }
      if(stage===ferry&&shoreQuestion(f)){
        const detail=shoreQuestion(f)==='ears'?'A wave pulls back. The chain knocks once under the water. This time you hear it on your own.':
          'You remember the tar on Elias’s fingers. “Your mother always drew the ferry first.”';
        return {...ferry,lines:[['river','The far bank',detail+' Below the post, the tide uncovers a stone step. Then another.'],ferry.lines[1]]};
      }
      if(stage===spring&&f.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.age===12){
        return {...spring,lines:[
          ['river','A place to stand','By the first frost, you know every nick in the practice post. You break the thin ice to fill Kasumi’s bucket. She stamps twice by the rail.'],
          ['bank','You',springReply(f)]
        ]};
      }
      if(stage===spring)return {...spring,lines:[spring.lines[0],
        ['bank','You',springReply(f)]
      ]};
      if(stage===leave){
        const done=winterComplete(f),memory=packingMemory(f);
        const offer=done?{...leave,
          hint:'The winter errands are done. Choose Pack at the cottage when you’re ready to leave.',
          lines:[['study','The last bundle','You cross the last name off the list. For once, nobody on the forest road needs you. The Arlens are gathering medicine by the logging bridge. You can stay a little longer, or take Elias’s notes and go.']],
          choices:[['stay','Stay in the forest'],leave.choices[1]]
        }:leave;
        if(!memory)return offer;
        const road=(done?' Your work here is done.':'')+' The Arlens are gathering medicine at the logging bridge.';
        return {...offer,lines:[['study','The last bundle',memory+road]]};
      }
      return stage;
    }
  if(f.step===8&&f.age===12&&f.seen?.safeRoad)return loadedCart;
  if(f.step===8&&f.age===12&&(f.seen?.rest||f.dialogueStop==='safeRoad')){
    const road=standard(f)?bend:oldBend;
    const walk=f.seen?.rest==='song'?road.song:f.seen?.rest==='shoulder'?road.shoulder:road.plain;
    const supper=f.child?.said?.lastSupper;
    return supper==='rag'?walk.rag:supper==='stool'?walk.stool:walk.plain;
  }
  if(f.step===9&&f.seen?.safeRoad){
    const sites=standard(f)?ward:oldWard;
    if(f.interlude&&f.dialogueStop==='guyRope')return sites.cord;
    if(f.interlude&&f.dialogueStop==='shelter')return f.seen.guyRope?sites.yard:sites.assisted;
    if(!f.seen.boundary&&!f.seen.guyRope&&!f.seen.shelter)return sites.well;
    if(!f.seen.shelter){
      if(f.dawn.trust?.Daniel&&!f.seen.guyRope)return sites.assisted;
      return f.seen.guyRope?sites.yard:sites.cord;
    }
  }
  return null;
}

const rewards={
  watch:{rope:'Daniel',lamp:'Lily'},debate:{limits:'Amelia',stay:'Elena',fear:'Daniel'},
  bench:{rest:'Lily',ask:'Daniel'},fever:{watch:'Leo',cover:'Lily'},
  span:{28:'Amelia'},correction:{seven:'Leo',rope:'Leo'},remedy:{third:'Elena'},
  cuffs:{green:"Elena",blue:"Lily"},handle:{pair:"Leo",wrap:"Daniel"},shadowMark:{chalk:"Amelia",leo:"Leo"},
  mareCare:{hum:'Lily',palm:'Kasumi'},wreck:{steps:'Amelia',tide:'Daniel'},
  boundary:{promise:'Leo',teach:'Elena'},shelter:{drip:'Daniel',raise:'Lily'}
};
export function settle(f,id,answer){
  if(!f.dawn)return;
  finishYear(f,id);
  if(f.seasons&&id==='thaw')f.age=16;
  const person=id==='railHome'?'Kasumi':rewards[id]?.[answer];
  if(!person||f.seen?.[id])return;
  gainTrust(f,person);
}

const hitch={x:444.7,y:205.1};
// Keep the mount earned on older saves and available on detours. During
// this one delivery the player needs Kasumi at the rail, burr still in place.
export function carryingPail(f){
  if(f?.step!==5||!f.dawn||f.done||f.away||f.winter?.active)return false;
  const m=f.seen;
  return !!m?.mareWater&&!m.mareCare&&!m.eastTrack&&!m.wreck&&!m.railHome;
}
export function waitingMare(f){
  if(!f?.dawn||f.step!==5||f.done||f.away)return null;
  return carryingPail(f)?hitch:f.dawn.mareAt||hitch;
}

// Preserve the existing line counts so a reload can resume any dialogue page.
function shelterMemory(f){
  return f.dawn&&f.age===12&&f.seen?.shelter;
}
// The indoor meal already played the spoon exchange. Only the original
// desk introduction can also be skipped after speaking with Amelia.
export function afterMealPage(f){
  return f.household?.desk&&!shelterMemory(f)?2:1;
}
const homecoming={
  hand:'You’re seven again, holding Elias’s hand on the cottage step. Elena waits for you to let go first. Just inside the ward, a kettle sings in the washhouse.',
  light:'On the cottage step, you watched a moth circle the lamp. Every time it passed the glass, you thought someone was coming home. Now there’s a light in the washhouse window. It’s for you.',
  kettle:'Just inside the ward, a kettle starts to sing in the washhouse. For a moment, you’re back at the cottage, waiting for Elias to ask for his tea.',
};
// Preserve Shino and Vivi’s full exchange. On the other routes Elena
// catches the child making up a bed before they can finish asking.
export function bedrollLine(portrait){
  const id=Number(portrait);
  if(id===2||id===3)return '“Where do I sleep?” The question comes out small. You try again. “I can take the floor.”';
  return (id===6?'“There’s something else I wanted to ask.”':'“Can I ask something else?”')+' Before you can offer to sleep on the floor, Elena answers.';
}

export function roadLine(f,portrait){
  if(!f.dawn||f.age!==12)return;
  const m=f.seen||{},h=f.household||{};
  const witness=witnessFor(h.response);
  switch(f.step){
    case 5:return [
      ['tea','Two cups','You fill two cups to the blue line. '+(f.child?.said?.lastSupper==='stool'&&f.campaign&&f.edition===1&&f.mode!=='hardcore'?
        (f.child.said.turnedCup?'You turn the chipped rim away. ':'')+'His folded paper still steadies the stool.':
        f.child?.said?.turnedCup?
        'You turn the chipped rim away from him, just as you did at seven. You wait.':
        'You wait for Elias to ask for his. The kettle goes quiet.')+
        (m.farewell==='wick'?' Outside, the lamp burns with a white flame.':
          m.farewell==='wrist'?' You feel the thread on your wrist.':'')+
        (f.promise==='home'?' “I got home, Elias,” you whisper.':
          f.promise==='light'?' “I kept the lamp lit, Elias.”':'')+
        (f.household?.peel===3?' Your fingers still smell of orange peel.':'')],
      ['home','Lily',((witness?witness==='Lily':h.escapeItem==='mitten')?
        '“You kept my mitten. Remember how we counted in the cellar?':'“Mum and Dad went south for medicine.')+
        ' I’m heading home. Leave his tea at the lamp for the next traveller.” Lily hums three notes. “Try three cuts at the red post. One for each note.”']
    ][f.line];
    case 6:return [
      ['study','The road south','You tuck '+(f.study==='healing'?'the anatomy notes':f.study==='bridge'?'the bridge drawings':'Elias’s notes')+' inside your coat. On the board lies a single curl of pear skin.'],
      ['ravine','The logging road','Elena calls for help at the crossing. A moment later, a voice repeats her exact words. Kasumi flattens her ears.']
    ][f.line];
    case 7:if(!f.line)return ['rescue','At the crossing','Daniel leans on Elena as they cross the bridge. A beast called a glassback steps onto the planks behind them. Between you and the bridge, a wolf blocks the road.'];break;
    case 8:return [
      ['splint','After the fight','You cut a splint for Daniel. He watches you turn the smooth side against the skin, the way Elias taught you.'],
      ['splint','Elena',(witness?witness==='Elena':h.escapeItem==='scarf')?'“The scarf. Remember how you tied it round your knee? Same knot. Leave room for the swelling.”':'“Two fingers under the bandage. Good. Can you get him as far as the lamp?”'],
      ['home','You','“Lily knows the signal.” '+(m.farewell==='wrist'?'You touch the thread round your wrist. There’s nobody on the other end.':m.farewell==='wick'?'You reach for the thread, then remember weaving it into the lamp wick.':'You cup your hands around your mouth and turn toward the birches.')+' “I’ll call her.”']
    ][f.line];
    case 9:if(m.safeRoad)return [
      ['tea','Six in the rain','Elena passes the flask down the line. You hold it until the tea goes cold. '+(m.rest==='song'?'“I was still counting when they lifted me in,” Daniel says. “Counting with you helped.”':m.rest==='shoulder'?'Daniel steadies the flask for you. “My turn to give you a hand.”':'Daniel closes your fingers around the flask. “Drink some yourself.”')],
      ['ticket','Daniel',m.wreck==='tide'?'“Amelia showed me your tide mark. I used to wait half a day for the water to drop that far.”':m.wreck==='steps'?'“Amelia showed me your drawing. Steps small enough for a child. We could build some like that at the well.”':'“See the well up ahead? Once we’re past it, you can let go of the cart. I can manage the last few steps.”'],
      ['ticket','You',bedrollLine(portrait)],
      ['ticket','Elena',(f.rescue==='straps'?'“Don’t worry about the medicine we lost. I can work nights to pay for it.” She squeezes your hand. ':'')+'“You take the bed by the window. Leo kicks. If he tells you otherwise, ask his sister.”'],
      ['city','The settlement',homecoming[washhouseMemory(f)]||'The washhouse stands just inside the protective spell around the town. Through an open window you hear a kettle begin to sing.']
    ][f.line];break;
    case 10:
      if(f.line===2)return ['stairs','Amelia','“Clean sheets for the infirmary. Take that side of the basket. I’ll take this one.”'];
      if(f.line!==1||!shelterMemory(f))break;
      if(m.shelter!=='drip'&&m.shelter!=='raise')return ['desk','Amelia',h.desk?
        'She sets the candle back in the middle of your shared desk. “The family under the shelter asked who built it. I told them your name.”':
        '“I saw the shelter you built with Dad.” She shifts her books to one side. “Here. Half the desk is yours.”'];
      if(h.desk)return ['desk','Amelia','She moves the candle back to the middle of your shared desk. '+(m.shelter==='drip'?
        '“That little loop you tied kept the beds dry.” She hands you her bootlace. “Show me how.”':
        '“The crates worked. I saved the flat one for your feet.” She nudges it under your stool.')];
      return ['desk','Amelia',m.shelter==='drip'?'“That little loop you tied kept the beds dry.” She clears half her desk. “Show me how.”':'“The crates worked. I saved the flat one for your feet.” She moves her books so you can sit beside her.'];
    case 11:
      if(f.line===1){
        const reply=m.linen==='trade'?'Bring your sums tonight. ':m.linen==='bridge'?'I’ll draw you that bridge tonight. ':'';
        return ['kitchen','Amelia','“'+reply+'That boy needs water to swallow his medicine. Try the well. If the pump sticks, lean on it.”'];
      }
      break;
    case 12:
      if(f.line===0)return ['river','Leo','“It sticks there. Put your hand next to mine. Now push!”'];
      break;
    case 13:
      if(f.line===0)return ['tea','The boy','“Just a little, please.”'];
      if(m.safeRoad&&f.line===1)return ['form','Elena','Leo’s fever has broken, and Elena takes you home for supper. “It’ll be tight. We’ve talked it over. We want you with us.” She says the bed is yours from tonight, and that at fifteen you can decide if you want her and Daniel as your foster parents.'];
      break;
  }
}
