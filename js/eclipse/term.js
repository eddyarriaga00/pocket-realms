import {letter} from './road-watch.js';
import {bond} from './arlen-bonds.js';
// One cast list for conversations, portraits and the people on the street.
export const termCast = new Map([
  ['ilsa', {avatar:4,relation:'Ilsa',role:'Aetheris · City registrar'}],
  ['bram', {avatar:6,relation:'Bram',role:'Aetheris · Smith'}],
  ['pell', {avatar:6,relation:'Pell',role:'Aetheris · Stationer'}],
  ['nettle', {avatar:3,relation:'Nettle',role:'Aetheris · Hearth cook'}]
]);

const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
const ledger=value=>record(value)?value:Array.isArray(value)?{...value}:{};
const termHunts=new Map([['s1',{t:'hunt',local:'slime'}],['s5',{t:'hunt',local:'wolf'}]]);
const countOf=v=>{
  const n=typeof v==='string'&&/^\d+$/.test(v)?Number(v):v;
  return Number.isSafeInteger(n)&&n>=0?n:null;
};

// Combat and errands share the same counters as college. Repair them once
// before localEvent can write to a boolean or JSON can drop an array's keys.
function restoreCounters(stats,quests){
  // jlog runs between stamping the lesson and awarding its items. Recover
  // intact diary entries before any quest can append to a torn log.
  if(stats.log!=null){
    const entries=Array.isArray(stats.log)?stats.log:Object.values(ledger(stats.log));
    stats.log=entries.filter(row=>record(row)&&typeof row.t==='string');
  }
  // Each chest is a single discovery, even if a save mixes 101 and "101".
  // A flag without an ID does not tell us which lid to open.
  if(stats.caches!=null){
    const floors=stats.caches=ledger(stats.caches);
    for(const floor of Object.keys(floors)){
      const list=floors[floor],seen=new Set();
      if(Array.isArray(list))for(const id of list){
        const n=countOf(id);
        if(n!=null)seen.add(n);
        else if(typeof id==='string'&&id.trim())seen.add(id);
      }
      floors[floor]=[...seen];
    }
  }
  if(stats.k!=null){
    stats.k=ledger(stats.k);
    for(const kind of Object.keys(stats.k))stats.k[kind]=countOf(stats.k[kind])??0;
  }
  for(const key of ['searched','raids','fish','nights','gp','rep','npcDone']){
    if(stats[key]!=null)stats[key]=countOf(stats[key])??0;
  }
  if(stats.nq==null)return;
  const q=stats.nq=ledger(stats.nq);
  for(const key of ['on','done']){
    if(q[key]!=null)q[key]=ledger(q[key]);
  }
  const on=q.on;
  if(!on)return;
  for(const id of Object.keys(on)){
    if(!on[id]){delete on[id];continue}
    const quest=quests.get(id),local=quest?.local;
    if(!local)continue;
    if(!record(on[id]))on[id]={};
    // Only a known starting tally proves progress. Otherwise count future
    // events from here, rather than crediting every kill before acceptance.
    const current=(quest.t==='hunt'?stats.k?.[local]:stats[local])??0;
    const base=countOf(on[id].base);
    on[id].base=base!=null&&base<=current?base:current;
  }
}

// Field book lessons unlock in order. A later active lesson proves the
// earlier handoffs, but reveals neither the player's choices nor rewards.
export function restoreTerm(stats,quests){
  const f=stats.lostForest,admitted=f?.campaign&&f.done&&f.college;
  if(quests||admitted)restoreCounters(stats,quests??termHunts);
  const q=stats.nq;
  if(!admitted)return;
  // Admission proves Eclipse even in a slot without an edition marker.
  // Only a saved first cut can tell us the original level or thread choice.
  f.awakened=true;
  // A companion can be out walking even if the ownership list was lost.
  // Never charge twice for the same wisp. Keep unknown future pet IDs.
  if(stats.pets!=null||stats.pet){
    const pets=stats.pets;
    const ids=Array.isArray(pets)?pets:typeof pets==='string'?[pets]:
      Object.entries(ledger(pets)).filter(([,owned])=>owned).map(([id,v])=>typeof v==='string'?v:id);
    stats.pets=[...new Set([...ids,stats.pet].filter(id=>typeof id==='string'&&id))];
  }
  for(const key of ['stags','trials','rares','tides','walls','sentinels','mirrors','lattice'])if(stats[key]!=null)stats[key]=countOf(stats[key])??0;
  for(const key of ['trialBest','trialDay','bossBest']){
    if(stats[key]==null)continue;
    const scores=stats[key]=ledger(stats[key]);
    for(const floor in scores){
      const raw=scores[floor];
      const n=key!=='trialDay'&&Number.isFinite(raw)&&raw>0?raw:countOf(raw);
      if(n)scores[floor]=n;
      else delete scores[floor];
    }
  }
  if(stats.sk!=null){
    const skills=stats.sk=ledger(stats.sk);
    for(const k of ['wood','mine','fish','build','cook'])if(k in skills)skills[k]=countOf(skills[k])??0;
  }
  if(!q)return;
  const on=q.on??={},done=q.done??={};
  // Early builds kept a boolean acceptance flag for value-based goals.
  for(const id of ['s8','s10','s16','s19','s22','s27','s29','s33','s34','s35','s37','s39','s40','s41','s42','s44','s45','s46','s47','s49','s50'])if(on[id]&&!record(on[id]))on[id]={base:0};
  for(const id of ['s20','s40','s45'])if(on[id]?.heard&&!record(on[id].heard))on[id].heard=ledger(on[id].heard);
  // Stars and hall pieces count on every floor. A torn baseline must
  // never turn a lifetime tally into instant credit for this lesson.
  for(const [id,key] of [['s24','rares'],['s28','walls'],['s36','sentinels'],['s38','raids']]){
    if(!on[id])continue;
    if(!record(on[id]))on[id]={};
    const base=countOf(on[id].base),total=stats[key]??0;
    on[id].base=base!=null&&base<=total?base:total;
  }
  if(stats.riftEnc!=null)stats.riftEnc=countOf(stats.riftEnc)??0;
  // A torn ledger can lose more than one stamp. Walk backwards from
  // the last known story lesson, never an errand or an unknown save key.
  let later=false;
  for(let index=quests?50:8;index>0;index--){
    const id='s'+index;
    if(index>8&&quests.get(id)?.ch!==index)continue;
    if(later&&!done[id])done[id]=1;
    if(done[id]){
      delete on[id];
      if(stats.trackedQuest===id)delete stats.trackedQuest;
    }
    if(done[id]||on[id])later=true;
  }
}

// The first college assignment shares the existing quest counters and
// rewards. Save the first account and the signature on Corin’s post.
export function termChapters(f){
  const lamp=f.entry==='lamp',well=f.entry==='well';
  const evidence=f.seen?.archive==='cuff'?'Your cuff came through the return slot before you did. It was still warm. ':f.seen?.archive==='paper'?'I’ve had two copies of this report. The first one was signed in my own hand. ':'';
  const tally=f.hall?.record==='copy'?'Sen sent the stitch. No names. Good. The ink can only copy what it sees. ':
    f.hall?.record==='seal'?'Sen kept the originals under seal. This morning a third slip arrived, signed backwards. ':'';
  const warning=f.seen?.archive==='paper'?'Sen sent word about the upside-down sun. Never sign a page like that. ':
    f.seen?.archive==='cuff'?'Sen sent me the black thread. It left a line of ink on my scissors. ':'';
  const record=lamp?'the forest lamp':well?'the ward well':null;
  const proof=lamp
    ? (f.seen?.farewell==='wick'?'You put your measuring thread in the wick. The fibres left a double twist in the wax.':f.seen?.farewell==='wrist'?'The thread at your wrist has two knots. I taught Elias the second one.':'I made the hook that held that lamp. Elias wore through two of them.')
    : well
      ? (f.seen?.escort?'My neighbour’s little one came home with every stitch intact. Asked me if wood can talk.':f.seen?.straggler?'You stopped to tie a sandal with an examiner counting the seconds. That child is my neighbour.':
        f.seen?.cart==='wait'?'You kept the gate open for the last light. My neighbour and his little boy came through together.':
        'I made the handle on that well. My neighbour’s little boy used to lean over the rim and shout down at his echo.')
      : 'Elias would turn the clasp in his fingers while he waited for you to come home.';
  const reply=lamp?'Two little tugs. Safe.':well?'The boy made it home.':'Leave the way open.';
  const tools=bond(f,'Daniel');
  const home=f.seen?.promiseHome==='letters'
    ? tools==='teach'?' I wrote to Daniel, “I made a friend.” Leo sent back a sketch of a grip for two hands.':
      tools==='bind'?' I wrote to Daniel, “I made a friend.” His reply came tied with our old knot.':
      ' On market day I wrote to Daniel, “I made a friend.”'
    : f.seen?.promiseHome==='visits'?(tools==='teach'?' At first snow I’ll show Leo the rubbing and give him back his rasp.':
      tools==='bind'?' I rolled the rubbing into Daniel’s tool roll to take home at first snow.':
      ' I folded the rubbing into my coat to show Daniel at first snow.'):'';

  const afterKnock=f.seen?.postReply==='answer'?'Leave both books shut. Last night I heard the pages tapping back. ':
    f.seen?.postReply==='silence'?'Take your coat. I moved the cupboard outside. I can still hear it. ':'';
  const named=f.signature==='name', sign=named?'my name':f.signature==='moon'?'a crescent':'a mark';
  const witness=named?'Bram read me your name this morning. By lunch, two letters had gone missing.':
    f.signature==='moon'?'Bram brought me a rubbing of your crescent. Look. A second crescent has appeared beside it.':'Bram says you broke the twentieth mark.';
  return {
    s8:{
      title:'The Split Pine',goal:'Answer the bell at the west gate. Defeat the Choir.',
      offer:(named?'Nettle sent the rubbing. I can read your whole name now. ':f.signature==='moon'?'I held your crescent up to the light. There’s a pine tree inside it. ':'I held Nettle’s rubbing up to the light. Look at the watermark. ')+
        'Listen. The bell west of the ward is calling the roll of my old company. Last night it called my name and waited. Will you answer it for me? Take someone you trust if you can.',
      wait:'Go west past the ward. Choose Answer by the hanging bell. If you need to leave, come back to the stones and choose Resume.',
      done:'I know that shield. Corin held it while I painted the pine. He made me laugh and my brush slipped. See how the left branch bends? Take it to Pell. He crossed Corin off the roll himself.',
      sys:'One voice identified. Corin, alto.',
      beat:'I answered the roll call for Ilsa. Vey carried Corin’s shield, right down to the crooked branch.'
    },
    s9:{
      title:'The Noon Receipt',goal:'Defend the west gate at noon or later. Hold for three waves.',
      offer:'The moment you put that shield down, the cross beside Corin’s name vanished. Yesterday at noon I heard the gate bell strike twelve twice. The second time it rang, the cross came back. Go to the west gate at noon or later. Hold them there. I’ll watch the ink.',
      wait:'Choose Defend at the west gate from noon onward. If you left the fight, you can resume it any time.',
      done:'Three waves. Three white gaps. Look where I pressed this receipt against the page. The names are on the back. Don’t fold it. Take it straight to Ilsa.',
      sys:'Three crosses lifted. Two remain.',
      beat:'Pell caught three names on the back of a receipt while I held the west gate.'
    },
    ...(f.mode==='hardcore'?{}:{
      s16:{
        offer:'Do you hear that tiny tick between the hammer blows? We wore tin tags on the ferry. Maren used to knock hers on the rail. See what the Tyrant has hidden in the Kiln.',
        done:'Zero four one two. See the little window she scratched in the corner? She used to look through it on the ferry. The tag was in the Kiln. Her voice is still up there in the antlers.',
        beat:'Vara recognized her sister’s ferry tag. Maren’s voice was caught in the antlers of the Stag.'
      },
      s18:{
        goal:'Hold the ash gate against three waves from noon onward.',
        offer:'I pinned my note to Bram above the bench. This morning somebody had written “Cancel both beds” underneath. In my hand. The ink was still wet when the ash gate rang noon. Will you go and listen?',
        wait:'Choose Defend at the ash gate at noon or later. Return to the stones to resume a broken watch.'
      },
      s19:{
        wait:'Ring the Ember Bell. Cross the ward on the way out of Cinderfall. When the Stag lowers its antlers, dodge to the side.',
        done:'“You walk too fast.” All those years and I still knew that voice. Hand me the cord. A new knot, here, beside mine. Will you tell Pell to put her name back in the book?'
      },
      s21:{
        offer:'Still got Pell’s pencil. Look at the point. I keep sharpening it and then the names go out with the tide. Stay in Tidewood until six tomorrow morning. You listen. I’ll write.',
        wait:'Be on this shore when the watch changes at six. If you have a bed here, you can sleep through the night.',
        done:'You heard them too. Here, put your thumb on that corner before the wind takes it. That’s how many people are waiting for a boat.'
      },
      s22:{
        offer:'Three of them are coming ashore tonight. One keeps asking if there’s anywhere dry for his things. Can you set out a bed, a chest and a fire? Here. You can fit the boards together like this.',
        wait:'In Tidewood, craft a bedroll, a travel chest and a campfire under Shelter. Place each from your backpack. Anything already here counts.',
        done:'Three people came in while you were out. Two could tell me their names. The little one stood by the fire with his coat still buttoned up. I lent him the pencil. He drew this.'
      },
      s23:{
        offer:'Yesterday I saw a patch just like his drawing sewn into a yellow coat. A shade was wearing it. If you can hold off the shades tonight, I’ll take my list down to the water.',
        done:'I read out “Jun” and the yellow coat went still. Then a little voice beside me said, “That’s me.” He took the pencil out of my hand. Look what he’s written under the pear.'
      },
      s24:{
        offer:'Jun saw his own footprints coming up out of the water. Then a set of yours. Look for a creature with a star above it. See if you can break its hold on the trail.',
        wait:'Defeat a creature marked ★. I’ll watch the tracks here. You can hunt on any floor.',
        done:'The tracks stopped halfway up the beach. They’re filling with water now. Go back to Aetheris and tell Nettle we have three more mouths to feed. She’s been saving something for you.'
      },
      s25:{
        offer:'Two grown people and one little boy? Six suppers, then. Nobody should have to ask for seconds. Bring the meat and I’ll tell you what was under these lids.',
        wait:'Roast meat at a fire or buy cooked portions here. I need six to pack for the ferry.',
        done:'There. In the steam, see the writing? “Feed the outpost. Wait for the late one.” I had forty days to wonder who that was. Then you fell asleep on my bench.'
      },
      s26:{
        offer:'Nettle sent two suppers apiece. Jun put one by the roots for the boy in the water. Look what came back in its place. A bottle, wedged tight. Can you loosen it with a line?',
        wait:'Cast from the bank here in Tidewood. Three catches should do it. I sell rods if you need one.',
        done:'Give me the net. Easy. “I cut a door for one extra person. Someone has to hold it while the others pass.” Take this to Ilsa. She knows that hand.'
      },
      s27:{
        offer:'That’s Corin’s writing. He used to sing the seventh part. Go down to the Sump in Tidewood and silence the guard. I’ll sing from this end of the gate. Let’s see if he answers.',
        wait:'Take the gate to Floor 3. Clear the Sump trial, then bring word back to the register at Aetheris.',
        done:'Did you hear him? I sang the last bar twice just to hear it again. My mark went up by one. Bram measured me three times. Go see him. He’s making room for everyone.'
      },
      s28:{
        offer:'One low peg by the last bed. Just high enough to hang a schoolbag. I can see the bag, but whose was it? Help me lay out the hall. Thirty pieces should do it.',
        wait:'You can build on any floor. Pack hall boards under Shelter, then place them from your kit. I’ll count each piece as you lay it.',
        done:'My daughter’s. I tied that same knot yesterday, mending Jun’s strap. My hands remembered her before I did. When Wren calls the names, will you listen for mine?'
      },
      s29:{
        offer:'Forty faces on its coat. I have forty names and half a pencil. Ring the Tide Bell, then draw the Keeper out beyond the ward. I’ll read the names. Ilsa will take the answers.',
        wait:'Ring the bell by the shrine. Leave the ward to face the Keeper. Listen for the names.',
        done:'Forty answers. Bram’s was the last. Look at this pencil, right down to the metal. Jun wants to keep it. Would you tell Pell he’ll have to count us again?'
      },
      s30:{
        goal:'Earn Honoured standing · 160 local reputation',
        offer:'I keep the returns under lock and key. You’d think they’d let me show you your own page. Honoured standing, they said. I’ll keep my finger in the book for you.',
        wait:'Earn 160 standing from requests, trials and gate defence. Then come back to the counter.',
        done:'More than half the book has crossed the line. Jun asked what I’ll sell when we get home. When. I wrote that down, too. Take the Ascent Gate to Glassreach. Ask for Sable.'
      },
      s36:{
        offer:'This one was blank when I picked it up. Put it to your wrist. Feel that? Bring me ten from the shades outside. Keep the essence. Pell will need it.',
        wait:'Ten new tags from the sentinels beyond the ward here in Glassreach.',
        done:'Ten little pulses. I laid them on Ada’s plan. Every one settled over a different bed. Pell might know how to bring the names back.'
      },
      s37:{
        offer:'One drop of essence per tag. Have you got ten? If we hurry, we might get the ink to dry before they wake.',
        wait:'Ten essence. The sentinel shades in Glassreach leave a drop or two apiece.',
        done:'That man by the gate came straight to me about the ink on his collar. I knew his name. I knew where to send the bill. Then all ten of them turned to look up at Glassreach. Can you hear it?'
      },
      s38:{
        goal:'Hold two alarms at the glass gate',
        offer:'The watch rang once. The sound came back twice. The second time, the rope in my hand pulled up. Can you take the next two alarms at the glass gate?',
        wait:'Ring when you’re ready. The gate will wait for you. Come back here when you’ve heard both answers.',
        done:'Two knocks, a pause, two more. Just like the thread on your wrist. Whoever’s behind the Glass Bell knows how to call you home.',
        beat:'The second alarm rang from the far side of the glass. Two tugs. Two back.'
      },
      s39:{
        offer:'It knows how you’d answer. It might know how you fight. Ring the bell at the shrine and lead it away from the houses. If you’ve faced it already, tell me what you saw.',
        wait:'Ring the Glass Bell at the shrine. Go beyond the ward. Watch the hand before the wave.',
        done:'You cut through the glass. Look in the biggest piece. There’s a stair going up behind us. And there, in the bottom corner… that’s Nettle’s kitchen.'
      },
      s41:{
        offer:'She left a path through the glass. Watch the rim of the bowl. When it catches the light, take the fifth landing. Bring me back a petal if the garden’s still there.',
        wait:'Go to the Spire on Floor 5. Then come back to Glassreach and tell me what you saw.',
        done:'A petal. Oh, it’s soft. The ones here break between your fingers. Go on up again. Ada’s got the table set and you’ve brought her bowl.'
      },
      s40:{
        ask:{bram:'Put the bowl down here. When I took my first job, I used to notch a little stair into the underside of every tread. See how those lines meet? Turn it towards the light. That gap means there’s a step missing. Tell Nettle to read straight across it.'},
        offer:'Cold broth. I keep skimming it and Ada keeps writing in the fat. Here, tip the bowl. Take that mark to Bram and ask what it means.',
        wait:'Ask Bram about An Order Gone Cold. Tell me what he says.',
        done:'A missing step. Now it reads, “From the fourth landing to the roof. Mind the gap.” Take the bowl to Sable. Bring it back when you come home.',
        beat:'Bram found the missing step in Ada’s directions. Sable will know the way up from Glassreach.'
      },
      s31:{
        offer:'You came through alone. Why did five shadows follow you? Out past the ward, look at the white tags on the sentinels. I need all five laid side by side.',
        wait:'Defeat five sentinel shades here in Glassreach. We’ll read their tags through the lens.',
        done:'Hold the lamp steady. Let me turn these over. The grooves are too fine to read until the light catches them. There. Can you see it? Five copies of the same number. Ten thousand and one. Yours. Someone has drawn a line through every one.',
        beat:'Five shadows came through the gate with me. Each wore a tag with my number crossed out.'
      },
      s32:{
        title:'The Second Copy',
        offer:'The glass goes blank at six. Yesterday I lost the names of both my sisters. Pell sent me a second sheet. Put your hand here. When the bell goes, I’ll read you back.',
        wait:'Stay in Glassreach until six in the morning. Sleep if you like. I’ll keep the lamp lit.',
        done:'For a minute the pane was empty. '+(f.signature==='moon'?'Then a little crescent came through in Pell’s ink. You cut that mark at Bram’s post, didn’t you?':f.signature==='name'?'Then your first letter came through, leaning just the way you carved it at Bram’s post. The others followed.':'Then a smudge of Pell’s ink came through. I could read your name again.')+' I put my sisters’ names on the back.',
        beat:'Sable kept a second copy in Pell’s ink. When the glass forgot me, she read me back.'
      },
      s33:{
        offer:'Watch my hand in the glass. Every stitch comes out crooked in exactly the same place. Try something you know better than I do. Can you teach the other hand a new way?',
        wait:'Reach level six in woodcutting, mining, cooking, building or fishing. You can practise on any floor.',
        done:'Three hands followed yours. On the last pass they all tried something different. I should tell Vara. She and Maren are trying to remember the night the stair opened. Take them some supper, will you?'
      },
      s34:{
        offer:'Maren remembers smoke. I remember fish skin sticking to the grate. If we make the same supper, maybe the rest will come back. Three grilled fish. Wren still sells them at the landing.',
        wait:'Bring three grilled fish. Try Wren at the landing on Floor 3 or grill your catch at a campfire.',
        done:'That smell. I was looking up through the smoke. A woman leaned over the top rail, waving both arms. She was warning us back. Her tag said 0001. Ask Nettle where she saw that number.',
        beat:'Vara remembered a woman on the highest stair trying to wave everyone back. Her tag read 0001.'
      },
      s35:{
        goal:'Open six hidden caches on the same floor',
        offer:'On the corner of a wrapper. The caches have a little of that same paper under the lids. Six pieces from one floor should be enough to read the watermark. We can use the ones you’ve already opened.',
        wait:'Six impressions from one floor. Bring them here and I’ll put the kettle on.',
        done:'There, where the steam curls the edge. Ada Quill. She drew the very first plan of the tower. The ink’s fading as we speak. Get back to Sable. If anyone can keep a name from disappearing, she can.'
      },
      s20:{
        wait:'Find Ilsa at the Aetheris register. Ask her to sign A Column for Returns. Then come back here.',
        done:'Nine names already. A woman called Wren just signed her own, took my pencil and walked through the gate to Tidewood. Catch up with her before she lends it to somebody else.'
      }
    }),
    s11:{
      offer:'Mind the sill. See those little pits? Sparks land there all night. I smooth the ash every morning to look for footprints. Since I slipped past the Hollow, yours are the first. Help me put out the sprites before they burn the trail away.'
    },
    s10:{
      offer:'I’ve read these three names so often the paper’s warm. Two more, and we can sing the whole marching song. Ring the bell at the shrine and head south beyond the ward. I’ll count the voices. If you’ve already faced the Hollow, tell me what you heard.',
      done:'Five voices in the echo. I sang the sixth part. Pell’s waving his book out the window like a flag. The way to Cinderfall is open.'
    },
    s1:{
      title:'A Name in the Register',goal:'Defeat 3 slimes outside the gate',
      offer:f.seen?.dispatch?
        evidence+(f.seen.dispatch==='sound'?'Two knocks below the school? I heard them under this counter.':f.seen.dispatch==='line'?'Your shadow crossed the square a minute before you did.':'Sen’s report arrived ahead of you.')+
        ' I’m Ilsa. Sen says the ink moved when you touched it. Take three slime readings outside the gate. If it moves again, come straight back. First, unlock your book. Where did you learn to keep someone safe?':
        (f.dawn?.lessons?.seal
        ? (f.dawn.lessons.seal===1?'A clean fold. The porter owes me a bowl of noodles.':'You stopped when you felt the brass. The last student cut the key in half.')
        : f.rescue==='bridge'?'Elena’s fever root saw us through the winter. The masons still owe us a bridge.':f.rescue==='straps'?'Elena tells me you saved the crossing. She still walks it every week.':'Elena sent word that you’d be here.')+
        ' I’m Ilsa. That brass key opens your field book. Aetheris wants three readings from the slimes outside the gate. Before you go, write down the first place you learned to keep someone safe. The lamp by the cottage, or the well at the exam?',
      wait:'Keep the key against the page. Take three readings by defeating slimes beyond the safe streets, then come back to me.',
      done:(record?'You wrote about '+record+'.':'Your first page is still here.')+' Look what happened under it. Three readings. Each one higher than the last. There’s no upper mark. Take this pin to Bram. He made its twin for Elias.',
      sys:'Eclipse · No upper limit recorded.',
      beat:'I opened my field book with the brass key'+(record?' and wrote about '+record:'')+'. Ilsa sent me to the man who made Elias’s pin.'
    },
    s2:{
      title:'A Nail by the Door',
      offer:letter(f,'iron')+'Your pin and Elias’s. I hammered both out of one bent nail. '+proof+' Last winter a student followed his own light into the woods. We found his bed still warm. Before you go out again, lay down a bed and light a fire. Now, try matching your pin to this print.',
      wait:'I want to know you’ve got somewhere warm to sleep. A fire and a bed here on the first floor. If you’ve set one down, you only need the other.',
      done:'Elias used to hang a schoolbag on that nail. One morning he asked me to cut it in two. Said he needed a clasp for a coat small enough to fit a child. Ask Pell to turn your page over.',
      sys:'There is writing on the other side.',
      beat:'Bram recognised the pin. He made a pair of clasps for Elias and a child. One of them is in my hand.'
    },
    s3:{
      title:'The Back of the Page',
      offer:letter(f,'lantern')+tally+warning+'Hold your field book up to the window. See those dents behind '+(record?'your account of '+record:'the first entry')+'? Someone wrote on this sheet before it was bound. Four measures of slime gel will lift the impression. First we need to find the hand.',
      wait:'Four portions of slime gel. Keep the book shut until I mix the ink.',
      done:'There. Read it before the ink dries. “'+reply+'” I didn’t put that violet line there. It’s moving. Nettle saw the same hand under a wax seal.',
      sys:reply,
      beat:'Pell lifted a message from the back of my first page. “'+reply+'” The letters moved as I read.'
    },
    s4:{
      title:'A Note in Wax',
      offer:letter(f,'tide')+'See the three berries on my comb? I press them into the wax on every box I send out. This morning one came back with violet writing inside the seal. Pell calls it a hand. I call it the Margin. I need cold wax from a hidden cache on this floor. Here, try my stamp before you go.',
      wait:'Look for a hidden cache on the first floor. If you already opened one, show me the wax.',
      done:'Hold it over the stove. There, under the third berry. A folded page. “When the bell rings, count the voices.” Ilsa keeps a list of the people who went to that shrine. Ask her how many came back.',
      sys:'First leaf recovered. Listen between the notes.',
      beat:'Nettle recognised the violet script. A page inside the seal asked us to count voices in the shrine bell.'
    },
    s5:{
      title:'Five Sets of Tracks',goal:'Hunt 3 rime wolves beyond the ward',
      offer:'I know that handwriting. Corin wrote the names on our bags the night we left Vigil Square. I carried every bag home alone. From the second night on, rime wolves walk our old route. Hunt three beyond the green boundary and see where they stop. Before you go, listen to this.',
      wait:'On the second night or later, hunt three rime wolves beyond the green boundary. Leave the bell alone unless you’re ready to face the Hollow.',
      done:'Let me see your map. All three trails stop here, on the very same stone. That was the finish of our practice yard. Corin made us run that circuit blind. He used to tap his ring on the post at the finish so we could find it by sound. Bram still has that post. Ask him why the marks stop.',
      sys:'One route replaying. Five runners missing.',
      beat:'Five candles answered the bell. Three rime wolves followed the old practice route to Corin’s post. Bram kept it.'
    },
    s6:{
      title:'The Mark Above the Line',
      offer:'Ilsa sent you? She made me promise to burn this post when the yard closed. I tried. The next morning it was standing in the ashes. Each morning he held his sword flat against this wood. Twenty mornings, twenty cuts. After that the blade fell into the same groove, every time. Bring an Iron Blade and we’ll see where yours lands. First, help me measure his last cut.',
      wait:'The crags have veins of orange iron. Forge an Iron Blade in Backpack → Craft. If you’ve already made a stronger blade, bring that.',
      done:afterKnock+'Keep the edge level. Easy. There. See the white slash above the red line? Corin tried for years to do that. His name used to be here too. The wood has forgotten it. What shall I cut above your mark? Your name, or a crescent moon?',
      sys:named?'Bram carves your name. A violet shadow slips out of the letters.':f.signature==='moon'?'Bram cuts a crescent. A second curve begins beneath the grain.':'A second line appears beneath the grain.',
      beat:'My blade cut above the twentieth mark. '+(named||f.signature==='moon'?'I asked Bram to carve '+sign+' above it. ':'')+'Nettle has the rubbing.'
    },
    s7:{
      title:'Someone to Remember',
      offer:witness+' When Corin disappeared, his sister forgot his face. I could still tell her which foot he led with. We used to spar. Form a party and win a friendly duel with a wanderer. Ask what they saw. First, let’s see what you remember.',
      wait:'Tap a nearby wanderer. Choose Invite to party and win a Duel. Either order is fine. I’ll keep the rubbing by the stove.',
      done:'Your partner says you shift your weight just before you turn. I’ve seen that turn. Elias wore a hollow in the kitchen floor teaching it to Corin. Here, take the rubbing. '+(named?'Read your name. Every letter is back.':f.signature==='moon'?'One crescent. Just the one you chose.':'Every line is back.'),
      sys:'Witness present. Both records retained.'+home,
      beat:'My sparring partner remembered a detail of my stance. When I came home, the rubbing was whole again.'+home
    }
  };
}

// The field book and the earlier city game share request IDs. Keep the same
// contacts, quantities, reward tables and completion flags across editions.
export function prepareFieldRequests(quests, stats) {
  const edit = (id, fields) => Object.assign(quests.get(id), fields);
  function changeWork(id, counter, activity) {
    const q = quests.get(id), active = stats.nq?.on?.[id];
    if (active && typeof active === 'object' && active.counter !== counter) {
      // Transfer only work done since acceptance. Interviews are counted
      // separately by the journal. Keep the old totals for classic slots.
      const before = countOf(stats[q.counter]) ?? 0, base = countOf(active.base);
      const credit = base === null ? 0 : Math.min(q.qty, Math.max(0, before - base));
      active.base = (countOf(stats[counter]) ?? 0) - credit;
      active.counter = counter;
    }
    edit(id, { counter, activity });
  }
  changeWork('k1', 'cooked', 'Cook portions at a fire');
  changeWork('k3', 'fish', 'Catch a fish');
  edit('k1', {
    title: 'The Second Bowl',
    ask: {bram: 'I made the stool low so her feet would reach. She still comes by after the last bell.'},
    offer: 'A girl waits by my stall every night. Says she’s keeping a place for her brother. Ask Bram about her. Cook two portions, will you? She won’t eat unless there’s one for him.',
    wait: 'Ask Bram about the little stool. Cook two portions of meat or fish at a campfire.',
    done: 'She wrapped the second helping in a leaf. Then a small hand reached out from under the cart and took it. I think we’ll need another stool.'
  });
  edit('k2', {
    offer: 'The children sing half a song while they wait for supper. Nettle knows the rest. Ask her for the words and bring three measures of slime gel to mend my drum.',
    wait: 'Ask Nettle for the missing words. Three measures of slime gel should hold the skin in place.'
  });
  edit('k3', {
    title: 'The Long Way to Supper',
    offer: 'The boy says they follow the smell of fish to find us. I want to walk their route before dark. Ask Ilsa and Pell where they can stop safely. Catch a fish for tonight’s pot.',
    wait: 'Ask Ilsa about the road and Pell about closing time. Catch one fish with a rod by the water.',
    done: 'Pell hung a lantern at the turn. The two of them beat me here tonight. They had the bowls laid out and everything.'
  });
  edit('k4', {
    activity: 'Pet a cat or hound',
    offer: 'I’ve hung the children’s coats out to dry. Mei claims her cat can smell a storm coming. Ask her what to watch for, and give a cat or hound a pat for me.',
    wait: 'Speak to Mei, then pet a cat or hound. A companion counts too.',
    done: 'One sneeze and I brought the coats in. Listen to that roof now.'
  });
  edit('k5', {
    title: 'A Place at the Table',
    offer: 'The children want to put on a show. Invite Bram for a joke and Nettle for the song. Bring three portions of cooked meat. I’ll find more stools.',
    done: 'Bram forgot the punchline. Nettle sang it. The boy laughed so hard he had to sit down. First time I’ve heard him make a sound.'
  });
  edit('i1', {title:'Twelve Muddy Boots', wait:'Clear five slimes beyond the last lamp on the meadow road.'});
  edit('i3', {offer:'Three patrol coats vanished off the line. Now people follow figures in watch red beyond the gates. Put a stop to it before somebody goes missing.'});
  edit('p4', {
    activity:'Mon earned selling goods',
    ask:{...quests.get('p4').ask, kaji:'Half a stall is plenty if I can hang the packs overhead.'},
    wait:'Ask Mei and Kaji about their stalls. Sell 10 mon worth of goods at a shop.'
  });
  edit('m4', {
    ask:{...quests.get('m4').ask, kaji:'I can put the drum away after lunch. Tell Miso she owes me a song.'},
    offer:'Market day sends Miso under the floorboards. Could the drums and patrol whistles give us one quiet hour?',
    done:'For one whole hour all I heard was purring. Then someone cracked a walnut.'
  });
  edit('n4', {done:'Every stool was empty again before the first ferry sailed. Breakfast stays.'});
  edit('n5', {offer:'There’s enough in the tin to send breakfast out. Ask Ilsa and Mei who’s missing a hot meal and cook a batch.'});
  edit('s16', {done:'Zero four one two. She scratched a tiny window in the corner so she could look through it on the ferry. The tag’s here. The voice is coming from the Stag.'});
  edit('s30', {goal:'Reach local reputation rank Honoured',offer:'The registrar won’t let me show a private register to anyone below Honoured. I’ve argued that you’re in it. Apparently that makes it worse.'});
  if(quests.has('s42'))edit('s42',{wait:'Tap two wanderers and invite them to your party. Bring both to me by the stone rose.'});
  if(quests.has('s44'))edit('s44',{
    offer:'The first time we opened the gate, a girl was left alone on the stair. Six minutes in the dark. I made her mother a promise. Find the three pieces of it in the garden.',
    beat:'Ada taught the gate to wait for every traveller. When the first names faded, the gate stayed shut.'
  });
  if(quests.has('s45'))edit('s45',{
    offer:'The first page has been blank since the tower opened. I folded it under the till to stop it rocking. Ask Nettle what Ada’s first note looked like. There might be something I missed.',
    done:'Read that first line aloud. “0001, Ada Quill, keeper of the gate.” Good. Take the whole page. I can live with a wobble.'
  });
  edit('s43', {offer:'I used to keep a little list of ordinary things. Ferry tokens. Cold toast. The click of a kettle. Tell me yours until the garden turns light.'});
  edit('s50', {sys:'Eclipse is complete.'});
  edit('s47', {goal:'Reach local reputation rank Champion', wait:'Reach 300 local reputation. Requests and gate defences help. Meet Pell at Aetheris for the count.'});
}
