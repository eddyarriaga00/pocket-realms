import {sceneVoice} from './voice.js';
import {freedLanding} from './cricket-jar.js';
import {ford} from './ford.js';
import {insert} from './insert.js';
import {replyStart,replyGap,tension} from './thread.js';
// Chapters 1 to 3 of the screenplay, played before the age-twelve opening.
// A beat is a title card, a painted scene, a walk to a place, a row of
// places (seq), a table game or a run. Coordinates are tiles in the clearing.
// Saves store only f.child = {beat, i, said}.
const DOOR=[440.5,203.3], LAMP=[440.3,210.2], POST=[441.6,206.6]; const STEP=[440.15,203.42];
// The childhood roams the whole eastern forest, not only the clearing.
export const CHILD_BOUNDS=[428,132,481,312];
export const MARE=[444.7,205.1]; /* the hitching rail east of the cottage, where Kasumi grazes */
// A ride can end anywhere within reach of the rail, with Kumo still on
// the trail. Pick up the walk on the path side of the horses. Reconstruct
// progress from the child's position on old saves and landmark returns.
export function lanternStart(beat,x,y){
  const [a,b]=beat.elias,[u,v]=beat.eliasTo;
  if(Math.hypot(x-beat.to[0],y-beat.to[1])<beat.r)return {x:u,y:v};
  const dx=u-a,dy=v-b,length=Math.hypot(dx,dy);
  const along=((x-a)*dx+(y-b)*dy)/length;
  const t=Math.max(0,Math.min(1,(along+.95)/length));
  return {x:a+t*dx,y:b+t*dy};
}
// Only wait for someone who is actually behind. A child who ran past
// Elias or reached the interaction circle needs him to catch up instead.
export function lanternPace(beat,el,x,y,waiting){
  const [u,v]=beat.eliasTo;
  const left=Math.hypot(u-el.x,v-el.y);
  if(left<.3)return 'there';
  if(Math.hypot(x-beat.to[0],y-beat.to[1])<beat.r||Math.hypot(u-x,v-y)<left)return 'catch';
  return Math.hypot(x-el.x,y-el.y)>(waiting?2.4:3.4)?'wait':'walk';
}
// Kumo follows Kasumi's track with room to pass on the return trip.
export const KUMO_RAIL = [445.6, 206.8];
export function followRide(elias, trail, x, y, dt, dry) {
  const oldX=elias.x,oldY=elias.y;
  const last=trail.at(-1);
  if(!last || Math.hypot(x-last.x,y-last.y)>.25)trail.push({x,y});
  while(trail.length>6)trail.shift();
  const aim=trail[0];
  // On a narrow bank, follow the actual hoofprints instead of walking beside them.
  const offset=!dry||dry(aim.x,aim.y+1.35)?1.35:0;
  const dx=aim.x-elias.x, dy=aim.y+offset-elias.y;
  const gap=Math.hypot(dx,dy);
  const step=Math.min(gap, dt*Math.min(10, gap*5));
  if(gap>.06){
    elias.x+=dx*step/gap;
    elias.y+=dy*step/gap;
  }
  // Leave space for Kasumi if the player doubles back across the trail.
  const sx=elias.x-x, sy=elias.y-y, separation=Math.hypot(sx,sy);
  if(separation<1.18){
    elias.x=x+1.18*sx/(separation||1);
    elias.y=y+1.18*(separation?sy/separation:1);
  }
  if(dry&&!dry(elias.x,elias.y)){
    if(dry(elias.x,oldY))elias.y=oldY;
    else if(dry(oldX,elias.y))elias.x=oldX;
    else {elias.x=oldX;elias.y=oldY}
  }
}
// Stand on the road beside the milestone. The stone itself is the investigation target.
const echoStart=[440.6,229.65];
// Keep the chase checkpoints and cover on the northern approach. The
// physical interactions belong on the boards over the stream.
export const BRIDGE=[441.3,219.2];
const plank=[ford.x,ford.z-.65];
const EDGE=[445,296], HAND=[447.9,292.3], MEADOW=[437,250], SHORE=[470.5,209.5];
// Chapter two's visible clocks. None of them is saved: a reload opens on the marks.
const ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
// His parents run the last of the east road and pull up at the crossing.
export function parentArrive(q,dt){
  q.run+=dt;
  const u=Math.min(1,Math.max(0,(q.run-(q.who==='father'?.3:0))/2.6)),left=(1-u)**2;
  q.x=q.x0+6*left;q.y=q.y0+.7*left;
  if(u===1)delete q.run;
}
// His father goes first, shouting. His mother looks back before she follows.
export function parentLeave(q,dt,gentle){
  q.t=(q.t||0)+dt;
  const lag=q.who==='father'?.15:.9,go=gentle?1:ramp(q.t,lag,lag+.6);
  q.x+=dt*(q.who==='father'?3.1:2.9)*go;q.y+=dt*.12*go;
  if(q.x>q.x0+24)q.gone=1;
}
// A beaten Hunter gives ground and thins into the trees. True once it is gone.
export const ROUT=1.5;
export function routHunter(h,from,t,dt,unit){
  const u=Math.min(1,t/ROUT),dx=h.x-from.x,dy=h.y-from.y,d=Math.hypot(dx,dy)||1,step=3*unit*dt*(1-u*.6);
  h.x+=dx/d*step;h.y+=dy/d*step;
  h.fade=1-ramp(u,.25,1);h.listen=0;h.seize=0;
  return u>=1;
}
export const SCALE={7:.8,8:.84,9:.88,10:.92,11:.96};
export const ROADSIDE={stone:[439.45,229.5],logs:[443,207.6],herbs:[438.6,205.75],lantern:[446.2,288.8]};
export const CHILD=[
  {cue:'hearth',kind:'card',n:1,title:'Why we leave a light',sub:'Age 7 · The south meadow',age:7,hour:.58,at:[437.5,258.5],openYaw:-1.49,elias:[442.5,206.6]},
  /* The last of the afternoon. You learn to walk and to use your hands on something that does not matter yet. */
  {cue:'hearth',kind:'seq',bugs:1,who:'You',unit:'Cricket',age:7,hour:.585,elias:[442.5,206.6],verb:'Catch',snd:'rustle',title:'The meadow singers',r:1.4,
    steps:[
      'Listen, follow the glow, then crouch to catch.',
      'Two chirps. If the dots turn pink, stop.',
      'Three chirps. Crouch by the old road.'
    ],pts:[
      [443.6,251.4,'The little gold cricket taps the glass. You tap back. “You can come home with me.”'],
      [431.4,246.2,'She’s missing a back leg. You tip the jar against a stem so she can climb out.'],
      [438.4,238.4,'He leaps into the tall grass. The gold cricket chirps back from the jar.']]},
  /* The evening of the seventh mark. It is also the night the child arrived, which is why Elias finally tells the story. */
  {cue:'hearth',kind:'walk',age:7,hour:.6,elias:[442.5,206.6],to:[441.5,206.7],r:1.8,verb:'Stand straight',snd:'chop',title:'Home from the meadow',landmark:'the red measuring post',hint:'Go north to the red post. Stop on the bridge to listen if you like.',
    say:[[7,'It’s getting dark! Come to the red post. Let’s see how much you’ve grown.']],
    look:[[440.9,240.6,'The cart ruts','A fresh wheel track cuts through the grass on the old road. There’s a chip of red brick in it.'],
      [...ROADSIDE.stone,'The mile stone','Moss hides the number on the milestone. How far to the next house?'],
      [...plank,'The bridge','You tap the new plank with your heel. The stream swallows the sound. Even the cricket in your jar keeps singing.',null,'listen'],
      [440.5,216.5,'The red banners','Elias mends the red banners every autumn. “A stranger can see them long before they see the cottage.” “I’ve never seen a stranger here.” The right hem keeps slapping the post. There’s a loop just within reach.',null,'banner']],
    pre:[['measure','The red post','Every year on this night, Elias cuts a notch in the red post to mark your height. You count six marks below his knife. Tonight makes seven.']],mid:'mark',
    lines:[['notches','The seventh mark','Elias ties a white thread around your wrist. You’ve grown three fingers taller since last year. Three of yours. Only two of his.']],
    choices:[['tall','Stretch up tall'],['why','Ask why we measure tonight']],key:'mark',
    reply:{tall:['measure','Elias','“Tall enough to reach my best biscuits. Even magic has a limit, but I haven’t found yours yet.” He folds the knife. “Come on. Kasumi’s trough has a leak. She hasn’t had a drink since noon.”'],
      why:['measure','Elias','“You came up this road seven years ago tonight. I never knew the hour you were born, so this is when we celebrate.” He folds the knife. “Let’s get Kasumi a drink. Then we’ll light the lamp.”']}},
  /* Before the lamp, the mare. Elias teaches the boy to meet a horse, then lets him ride her down the path and back: from here on the horse answers him. */
  {cue:'hearth',kind:'walk',mare:1,age:7,hour:.612,elias:[442.5,206.6],eliasTo:[445.6,206.1],to:[443.9,205.6],r:1.7,verb:'Hold out your hand',snd:'rustle',title:'Kasumi',landmark:'the hitching rail',hint:'Meet Elias at the rail east of the cottage. Kasumi needs water. Approach her from the side.',
    say:[[2,'From the side, where she can see you. Never from behind. She kicks for a living.']],
    look:[[445.2,203.6,'The hitching rail','The rope has worn a groove in the rail. A little farther along, the wood is smooth where Elias leans on it.']],
    lines:[['mare','Kasumi','Kasumi lifts her head. The mare with one white foot is older than you. One winter, the cart driver who owned her ran out of money for hay. Elias barely had enough to feed her, but he took her in.'],
      ['mare','Elias','“Flat hand, and let her smell you first. That’s how a horse learns your name.” Kasumi blows warm hay breath into your sleeve, and stays.'],
      ['mare','Elias','“The trough’s dry. Take her east down the deer path. She can drink from the stream by the sea. Kumo and I will follow. When you get up there, keep your heels down and hold the mane.”']],
    choices:[['fast','Ask how fast she runs'],['mine','Ask if she’s mine']],key:'mare',
    reply:{fast:['mare','Elias','“Faster than anything on this road. Which is exactly why you will walk her down to the sea. Coming home, we will see.”'],
      mine:['mare','Elias','“She is nobody’s. But she comes when you whistle, which is better.”']}},
  /* The ride out. The first time the boy leaves the clearing: east through the pines to the sea, then home against the dark. */
  {cue:'hearth',kind:'seq',ride:1,follow:1,who:'Elias',unit:'Ride',age:7,hour:.615,elias:[445.6,206.1],verb:'Rein in',snd:'rustle',title:'Kasumi · Water at the sea',faceAt:{2:[475.6,218.6]},hint:'Tap Horse to get on or off Kasumi. Ride east along the deer path to the stream by the sea. Push gently to walk. On the way home, hold Sprint to gallop.',r:1.7,
    shore:{
      at:2,
      lines:[['mare','Elias','The mare tastes the seawater and sneezes all over your boot. “Salt. She tries it every spring.” Elias points to the burned beams in the shallows. “That was the ferry.”']],
      choices:[['boat','Ask who burned the ferry'],['ears','Ask what Kasumi hears']],
      reply:{
        boat:['mare','Elias','“Our own men burned it. When we get home, I’ll draw you a map and show you why.” He rubs a flake of tar between his fingers. “Your mother always drew the ferry first.”'],
        ears:['mare','Elias','“The chain under the water. Wait for the wave to pull back.” The ferry chain knocks against the wood. The mare turns one ear. “There. You heard it together.”']
      }
    },
    legs:[
      ['Walk east to the first bend. Ease the stick forward.', 'Easy now. See how her ears turn when you breathe? She’s listening.'],
      ['Climb east along the deer path to the ridge.', 'Lean a little forward on the climb. Let her pick her footing.'],
      ['Turn southeast to the water. Rein in by the wreck.', 'Hear that? The sea. She smelled it long before we did.'],
      ['Ride west to the rail. Hold sprint to gallop.', 'Which way is home? Look at her ears. She can hear the gate knocking in the wind.']
    ],
    pts:[[451.6,208.6,'Feel how she rocks you from side to side? Breathe in time with her. There. You’re riding.'],
      [461.6,210.2,'There. The wind changes at the crest. Sit back a little now. Let her take the descent slowly.'],
      [472.2,217.2,'The ferry lies just offshore.'],
      [444.0,205.6,'Let her stop on her own. Pull, and she will only argue with you.']],
    lines:[['mare','Elias','“Try a whistle.” It comes out a squeak. Kasumi lifts her head. “See? She knows it’s you.”'],
      ['mare','Elias','“Whistle when you need her. Give her room to come to you. Now come on. We’ve got a lamp to light.”']]},
  {cue:'hearth',kind:'walk',age:7,hour:.64,elias:[442.5,206.6],eliasTo:[439.4,209.7],lantern:1,to:[439.9,209.2],r:1.9,verb:'Catch up',title:'Follow Elias to the lamp',landmark:'the wayside lamp',hint:'Follow his lantern past the woodpile. At the wayside lamp, tap Catch up.',
    say:[[2,'I have lit that lamp every dusk since before you could walk. Rain, snow, the winter I could barely stand.'],[9,'Mind your feet. You have a lace trailing. Again.']],
    look:[[...ROADSIDE.logs,'The woodpile','Every morning, Elias splits wood before you wake up. He stacks the logs bark side up to keep the rain out.']],
    lines:[['lantern','The wayside lamp','At the fork, the last wheel ruts vanish into the trees. Elias wipes a smudge of soot off his lantern.'],
      ['boots','Elias','“Your lace. Sit.” He ties it the way he does everything. Once, slowly, so it stays done.'],
      ['boots','You','“You bolt the door every night. Two bolts. Then you leave a light out here where anything can see it.”'],
      ['boots','Elias','“The lock is for the monsters. The lamp is for anyone running from them.”']],
    choices:[['far','Insist nobody comes this far'],['why','Ask if monsters see the lamp']],key:'lamp',
    reply:{far:['lantern','Elias','“Someone did. Seven years ago tonight. Your mother.”'],
      why:['lantern','Elias','“They do. That’s why I wait till you’re inside. Seven years ago tonight, your mother saw this light. I’d have lit every lamp in the forest for her.”']}},
  {cue:'lamp',kind:'game',game:'flint',age:7,hour:.655,elias:[439.4,209.7],lantern:1,to:LAMP,r:1.8,verb:'Light',title:'Light the wayside lamp',landmark:'the wayside lamp',hint:'Elias holds out the flint and steel. Strike when the ring meets the rim.',after:'There. Now a stranger can find the cottage. You lit the lamp tonight. If someone knocks, you’ll help me welcome them.'},
  {cue:'lamp',kind:'walk',age:7,hour:.675,elias:[439.4,209.7],eliasTo:[439.7,203.4],lantern:1,watcher:[440.5,217.6],to:DOOR,r:1.7,verb:'Go in',snd:'door',inside:1,title:'Walk home with Elias',landmark:'the cottage door',hint:'Follow his lantern back up the path to the cottage.',
    look:[[440.3,211.6,'Behind you','The lamplight barely reaches the red banners. Someone as tall as Elias stands between them, watching you. Elias puts a hand on your shoulder and turns you toward home. He keeps it there all the way to the door.','far'],[...ROADSIDE.herbs,'The herb bed','Mugwort, shiso and something bitter Elias won’t name. When you had a fever, he stayed up four nights brewing tea. The whole house smelled like this garden.']],
    say:[[2,'Your mother could light that lamp from the far side of a river. I needed flint even then.'],[7,'Do not look behind you. Something has come down to the banners to see the light. Something always does.'],[14,'Soup is on. Wash your hands before you touch the anatomy book. I mean it this time.']],
    pre:[['door','The cottage door','You slide the bottom bolt shut. Elias takes the top one. Above the door you notice a single bent nail. What used to hang there?'],
      ['kitchen','Supper','Over bowls of rice and daikon soup, you spot a dented tin on the high shelf. You’ve never seen Elias open it. “Hands.” You show him both sides. He nods at the kettle. “You are seven. Tonight you pour.”']],mid:'tea',
    lines:[['kitchen','At the table','Elias turns his cup so he can drink from the smooth side. Only then does he pick up his chopsticks.']],
    choices:[['tin','Ask what’s in the tin'],['mother','Ask if Mother saw the lamp']],key:'tin',
    reply:{tin:['bell','Elias','“A bell. Yours. It came tied to your blanket, and it is the only thing in this house that frightens me.” He sets down his chopsticks. “Meet me on the step. I’ll bring the flour board and show you where your mother crossed.”'],
      mother:['boots','Elias','“She did.” His thumb finds the chip in the rim. “I’ve had seven years to work out how to tell you the rest.” He reaches for the flour board. “Come sit on the step. It’s easier if I draw it.”']}},
  {cue:'wars',kind:'game',game:'map',age:7,hour:.69,elias:[439.7,203.4],to:DOOR,r:2.4,sit:STEP,verb:'Sit down',title:'The map on the step',landmark:'the cottage step',hint:'Sit beside Elias on the cottage step. He’s brought the flour board.'},
  {cue:'forest',kind:'card',n:2,chapterDay:1,title:'The night you arrived',sub:'First night · Seven years earlier',age:7,hour:.93,asElias:1,at:EDGE,openYaw:-.24},
  /* The crossing, played. Elias walks out to the edge of the wood and the two of them are waiting without a light. */
  {cue:'forest',kind:'walk',deeds:{1:'bell',2:'child'},age:7,hour:.93,asElias:1,noBaby:1,chapterDay:1,at:[446.5,285.6],to:[447.9,292.1],r:1.6,verb:'Take him',snd:'rustle',title:'Elias: the crossing',hint:'Seven years earlier. As Elias, meet your parents at the forest crossing. The baby they’re carrying is you.',
    cast:[['mother',447.55,293.6,1],['father',448.4,293.4]],
    say:[[1.5,'Where’s her lantern? She always brings it to the boundary stone.'],[6.5,'Elias. Here. Bring no light.','Your father']],
    look:[[...ROADSIDE.lantern,'The lantern in the leaves','A lantern lies on its side in the leaves. The glass is still warm. They put it out, but whatever’s following them can hunt in the dark.']],
    lines:[['mum','Your mother','Your mother has run all this way without stopping. She isn’t even breathing hard. “You kept the lamp lit,” she says to Elias. “I told him you would.”'],
      ['dad','Your father','Your father has the little brass bell from your blanket. He keeps it still. “They follow the ringing. If anyone can teach a bell to lie, it’s you.”'],
      ['handover','Your mother','You’re less than a day old. Your mother holds you close for one last breath. “Take the baby north along the river. We’ll make sure they follow us east.”'],
      ['mum','Elias','Stay where the light reaches.'],
      ['mum','Your mother','For a moment she looks at him like they’re both nine again. “Leave the light on.”']]},
  {cue:'breach',kind:'run',hunter:1,chapterDay:1,age:7,hour:.93,asElias:1,at:HAND,leave:[['mother',447.55,293.6],['father',448.4,293.4]],cps:[HAND,[443,266],[441,236]],to:DOOR,r:1.9,verb:'Throw voice',title:'Elias: bring the baby home',hint:'Carry the baby north. Throw your voice to lure the Hunter off the road.'},
  /* First light, played. He goes back alone and does the one thing left to do for them. */
  {cue:'ashes',kind:'seq',age:7,hour:.21,asElias:1,noBaby:1,graves:1,chapterDay:2,steps:['Follow the east road to the red scarf caught on a thorn.','Turn back north from the scarf. Find the flat grey stone beside the road and dig.','Step east to the riverbank. Build two cairns beside the road.'],cap:'Second morning · First light',at:[446,293.4],who:0,unit:'Step',verb:'Look',snd:'rustle',title:'Elias: first light',objectives:['Find the red scarf','Dig with the flat stone','Build two cairns'],hint:'Follow the east road from the crossing. Look for the scarf.',r:1.6,pts:[
    [448.9,295.3,'Your mother’s scarf hangs from a thorn beside the east road. Your parents made as much noise as they could to draw the Hunter away.','Look'],
    [450.2,292.6,'Elias finds your parents a few steps off the road. Both are dead, side by side. He has no spade. He starts digging with his hands and a flat stone.','Dig'],
    [450.9,292.7,'He lays the stones over the graves, one by one. He used to hear your parents arguing from across the river. He’d give anything to hear them now.','Set stones']],
    lines:[['graves','First light','He says their names. Then yours. On the walk back he practises saying all three without stopping in the middle.']]},
  {cue:'ashes',kind:'seq',chapterDay:2,age:7,asElias:1,noBaby:1,hour:.43,who:0,unit:'Trace',verb:'Inspect',r:1.8,
    title:'The second day · A road that answers',objectives:['Find the fallen lantern','Find the milestone'],
    steps:['Inspect the lantern in the leaves by the east road.','Follow the breathing north to the mossy stone by the bridge.'],
    pts:[[...ROADSIDE.lantern,'The shutter clicks shut. Your father’s breathing continues up the road, toward the bridge.'],
      [...ROADSIDE.stone,'The brass falls silent. The thing wearing your father’s voice has backed away, but it’s still watching Elias.']]},
  {cue:'breach',kind:'run',hunter:1,repel:1,chapterDay:2,age:7,asElias:1,noBaby:1,hour:.65,at:echoStart,
    cps:[echoStart,BRIDGE],to:LAMP,r:1.8,verb:'Throw voice',title:'The second dusk · Break the echo',
    hint:'Lead the Hunter north to the birches. When its hand opens, tap Strike echo.',
    call:'The Hunter’s back at the crossing. Lead it away from the graves.',markers:['The mile stone','The bridge']},
  {cue:'lamp',kind:'seq',repairs:['latch','hook','plank'],stands:[[441.55,206.93],[440.26,210.5],[plank[0],plank[1]+.32]],chapterDay:3,age:7,asElias:1,noBaby:1,hour:.28,at:[440.5,204.85],cap:'Third morning · The cottage',who:0,unit:'Repair',verb:'Mend',r:1.8,
    title:'The third morning · Keep the house quiet',objectives:['Mend the latch','Secure the hook','Test the bridge plank'],
    steps:['Wrap the loose latch at the red post.','Secure the iron hook at the lamp.','Test the repaired plank on the bridge.'],
    pts:[[...POST,'Elias wraps the loose latch in cloth. Behind him the baby sleeps on in the cottage.'],
      [...LAMP,'The hook taps the glass in every gust. One twist of wire holds it still.'],
      [...plank,'The plank holds. Three more knocks, farther off this time. Then three from the bank.']]},
  {cue:'breach',kind:'run',hunter:1,repel:2,chapterDay:3,age:7,asElias:1,noBaby:1,hour:.74,at:[440.8,241],cap:'Third night · Below the bridge',
    cps:[[440.8,241],BRIDGE],to:POST,r:1.8,verb:'Throw voice',title:'The third night · Hold the crossing',
    hint:'Throw your voice toward either bank. Tap Strike echo each time the Hunter opens its hand. Stop both attacks before the red post.',
    call:'It used her voice under the bridge. Now it’s coming up the bank.',markers:['The lower trail','The bridge']},
  {cue:'hearth',kind:'walk',chapterDay:4,age:7,asElias:1,noBaby:1,hour:.25,at:[440.55,207.15],cap:'Fourth morning · First light',to:DOOR,r:1.6,
    verb:'Open the latch',title:'The fourth morning · One real voice',hint:'Walk back from the post. Listen at the cottage door.',
    lines:[['door','The fourth morning','You cry out inside the cottage. Elias waits for the forest to echo your cry. When it stays quiet, he opens the door.'],
      ['home','Elias','“Yes. Breakfast. I heard you the first time.” He is halfway through saying it before he realizes he can speak aloud again.']]},
  {cue:'ashes',kind:'scene',age:7,hour:.7,cap:'The cottage step, tonight',returnHome:true,sit:STEP,at:DOOR,elias:[439.7,203.4],lines:[
    ['register','Elsewhere','The gods look for your name in the book that lists every newborn. The space where your name should be is blank.'],
    ['home','Elias','“That’s how I came to raise you. I wish you’d known your mother. She once left a light on for me. That’s why I do it for other people.”']]},
  {cue:'hearth',kind:'card',n:3,title:'The house on stilts',sub:'One year later · Age eight',age:8,hour:.3,at:[440.5,204.95],openYaw:-1.19,elias:[439.25,203.95]},
  {cue:'forest',kind:'seq',age:8,hour:.3,elias:[439.25,203.95],follow:1,verb:'Read tracks',tracking:true,landmark:'the hare prints',title:'The first frost',
    steps:['Look east of the cottage for two long prints beside two small ones.','Follow the long prints northeast to the flattened grass.','Turn southeast. Look for the gap in the tracks.','Walk east toward the shore. Find where the trail ends.'],
    say:[[1,'Eight years old and you still put your boots on the wrong feet.'],[5,'I swapped them. You were taking too long.','You'],[10,'Then you can tell me which way our visitor went.']],hint:'Elias found hare prints in the frost. Follow them, or find her by the shore.',r:1.5,pts:[
    [447,200.5,'See how the long prints land in front of the little ones? The hare went that way.'],
    [456,197,'It stopped here. See how the grass is pressed flat? It was listening.'],
    [463,203,'A strand of flax caught on the thorn. Someone set a snare. Look east, toward the water.'],
    [468,207,'There she is. You found her without chasing her once. That’s what the tracks can tell you.']]},
  {cue:'forest',kind:'walk',age:8,hour:.36,elias:[467,206],follow:1,eastBank:true,to:SHORE,r:2.2,verb:'Look out',title:'The eastern shore',hint:'The trees thin out ahead. Walk on to the edge of the water.',
    lines:[['river','The eastern shore','Waves draw back through the stones. Riding here in the dark, you thought the sea was breathing. Now you can see the white foam.'],
      ['crossing','Elias','“Turn west. See that thin line of smoke past the river? Aozora. Beyond it, the last bridge.” He draws a road across my palm. “Every road must carry a stranger home.”'],
      ['home','Elias','“Now find the cottage. No, don’t point. Walk me there.”']]},
  {cue:'forest',kind:'walk',age:8,hour:.44,elias:[469.5,208.5],follow:1,leadHome:true,to:DOOR,r:2,verb:'Home',
    look:[[463,206.4,'Two sets of boots','His heel covers your whole footprint. You try to match his stride. It takes a little jump.','hare'],
      [448,204.7,'The way back','You close your eyes. The latch knocks twice in the wind. You could find your way home blind.','home']],
    lines:[['doorstep','You','You lift the latch and stand aside. “In you go, stranger.”'],
      ['doorstep','Elias','“Much obliged. I was beginning to worry I’d have to sleep outside.”']],
    title:'Lead Elias home',hint:'Find the way back to the cottage from the shore. He will follow you.'},
  {cue:'hearth',kind:'game',game:'anatomy',age:9,hour:.42,elias:[439.7,203.4],to:DOOR,r:2.2,sit:STEP,verb:'Sit down',title:'Anatomy · The broken arm',hint:'Elias has the anatomy book open on the step. Sit with him.',after:'Good. The splint holds the arm still. Now make sure the fingers can still move.'},
  {cue:'hearth',kind:'game',game:'measure',age:10,hour:.5,elias:[436.2,249.2],to:MEADOW,r:2,verb:'Measure',title:'Measures · The south meadow',hint:'Find Elias in the south meadow. Walk with him and count the lengths of his measuring cord.',after:'Ten years old today. Let’s mark your height on the post when we get home.'},
  {cue:'lamp',kind:'walk',deeds:{0:'hang'},age:11,hour:.6,elias:[439.7,203.4],to:DOOR,r:1.8,verb:'Hang the bell',title:'The bell above the door',hint:'Carry the brass bell to the cottage door.',
    lines:[['bell','The brass bell','Elias hangs the bell from your blanket above the door. “It rings when the ground begins to open under this house.”'],
      ['bell','Elias','“If it ever rings, take the north window and run to the birches. Do not come back for me. Show me. I will count to six.”']]},
  {cue:'breach',kind:'run',drill:6,age:11,hour:.6,at:DOOR,elias:[439.7,203.4],to:LAMP,r:1.7,title:'Run to the birches',hint:'Run south to the lamp before Elias counts to six.'},
  {cue:'hearth',kind:'walk',drillSupper:true,age:11,hour:.62,to:DOOR,r:1.7,
    title:'Home for supper',verb:'Go in',hint:'Follow the path north from the lamp. Elias is keeping supper warm.',
    landmark:'the cottage door',lines:[
    ['kitchen','Eleven winters','That evening, you count under your breath between spoonfuls. “Three. Four. Five.” Across the table, Elias mouths “six.”']]},
  {cue:'hearth',kind:'seq',homeTrail:true,age:12,hour:.59,at:[440.56,232.65],
    who:'You',unit:'Landmark',verb:'Inspect',title:'The road you know by heart',r:1.7,
    hint:'Follow the old cart ruts north. The plank bridge and red banners mark the way home.',
    steps:['Find the mossy mile stone beside the cart ruts.','Follow the stream to the plank bridge.','Look for the pair of red banners beyond the bridge.'],
    pts:[[...ROADSIDE.stone,'You brush the moss away with your sleeve. This year you can read the number standing up.'],
      [...plank,'The new plank knocks under your heel. Through the trees, you spot a flash of red.'],
      [440.5,216.5,'One banner has come loose. You tuck the end through the loop, just as Elias showed you.']]},
  {cue:'hearth',kind:'walk',age:12,hour:.62,to:DOOR,r:1.7,
    verb:'Come in',title:'Two cups before dark',inside:1,mid:'tea',
    hint:'Follow the path past the birches. Elias is inside making bread.',
    pre:[['door','The lower bolt','The bolt is drawn back, but the latch sticks. You lift the door with your knee and it gives. From the hearth comes the scrape of a stool.'],
      ['kitchen','Elias','“Hands full.” He holds up two sticky thumbs. You take the kettle off the coals and set out both cups.']],
    lines:[['kitchen','At the table','He takes a drink without looking up. You turned the chipped rim away from him before you poured.']],
    key:'lastSupper',choices:[['rag','Leave the folded cloth by his cup'],['stool','Show him how your stool rocks']],
    reply:{rag:['kitchen','Elias','He leaves two floury thumbprints on the cloth. “Look at those. An owl.” He draws a beak with his little finger.'],
      stool:['kitchen','Elias','“I know that sound.” He folds a scrap of paper. “Under the short leg. Now try.” You press on each corner. The stool stays still.']}}

];
// Resolve the supper choice on the same step seven years after the flight.
// Older saves may have a remembered stop without the supper question.
export function homecoming(beat, child, hero) {
  if (!beat.returnHome) return beat.lines;
  const said=child.said||{},question=said.tin;
  const pages=[beat.lines[0]];
  if(['tin','mother'].includes(question)){
    const answer = question === 'tin'
      ? ['bell','Elias','“Inside the bell there’s a scrap of my sleeve. It keeps the tongue still. I tore it off with my teeth. I had you in both hands.”']
      : ['home','Elias','“You asked if your mother saw the lamp. See that sliver of light between the trees? That’s how it looked to her from the crossing.”'];
    pages.push([...answer,question==='tin'?'sleeve':'lamp']);
  }
  if(said.door==='still')pages.push(['home','You','“Is that why you put two bolts on?” Elias opens his hand. A pale scar runs across his palm.','scar']);
  if(said.door==='river')pages.push(['bell','Elias','“The bell stayed here. For a year, every time the river rose, I went down to listen. What if something had learned to ring it back?”','river']);
  if(said.firstBridge==='mine')pages.push(['home','You','A smudge of charcoal marks your thumb. “I drew a door so they could get out. You gave them a road.”','thumb']);
  if(said.firstBridge==='home')pages.push(['home','Elias','“Think the lower bridge will hold us?” Elias walks two fingers across the match you laid in the flour. “There. We’re home.”','bridge']);
  // Shino (hero 2) has no take of this question. They point, and Elias answers.
  if(said.shore==='boat')pages.push(Number(hero)===2
    ?['home','Elias','Elias makes two dots in the flour. “There. That’s us.”','dotsPoint']
    :['home','You','“Did she draw people on the ferry?” Elias makes two dots in the flour. “There. That’s us.”','dots']);
  if(said.shore==='ears')pages.push(['home','Elias','“You heard the chain on the beach. I heard you laugh. For a second I thought it was your mother.”','laugh']);
  if(child.seen?.[CHILD.findIndex(b=>b.mid==='mark')+'.0'])pages.push(['home','You','“There was red brick in the wheel track.” Elias nods. “The kiln cart. You’ll hear the boards knock when it comes back empty.”','nod']);
  if (child.heardStream) pages.push(['home','You','“I tried it today. On the bridge. I tapped my heel and the cricket kept singing.” Elias smiles into his sleeve. “You used to sleep through that water too.”','sleeveSmile']);
  if(said.evening==='hand')pages.push(['home','Narrator','You uncurl your hand. His little finger is still hooked round yours.','clasp']);
  if(said.evening==='light')pages.push(['lantern','Narrator','The moth has gone. The light is still there.','light']);
  if(pages.length===1)return beat.lines;
  return [...pages, ...beat.lines.slice(1)];
}

export function underBridgeCover(x,y) {
  return Math.hypot(x-BRIDGE[0],y-BRIDGE[1]) <= 4;
}

// The child's sleep clock advances in simulated seconds. Gentle travel buys time.
export function blanketPace(moving,crouched,sprinting,water){
  if(!moving)return .45;
  if(crouched)return water?.52:.7;
  return sprinting?1.35:1;
}

export function hunterPace(noise, pace, gap, decoy, crying, lag, cover=false) {
  if (decoy) return 5.4;
  if (crying) return lag > 0 ? 0 : Math.max(3.8, pace * 1.58);
  if (noise <= .05 || (cover && noise <= .5)) return 0;
  if (noise <= .5) return .55;
  // Even at arm’s length it must gain on a runner. No equilibrium just outside reach.
  return Math.max(2.2, pace * (1.16 + .14 * Math.min(1, gap / 8)));
}

export function echoSeconds(throws){
  return Math.max(1.35,3.15-.6*(throws-1));
}

export function chaseMarker(beat, saved) {
  return Number.isInteger(saved) && saved >= 0 && saved < beat.cps.length ? saved : 0;
}

export function cricketCall(i,dx,dy){
  const direction=['east','southeast','south','southwest','west','northwest','north','northeast'];
  const bearing=direction[(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
  return {bearing,text:['One chirp','Two chirps','Three chirps'][i]+'. '+(Math.hypot(dx,dy)<3.4?'Crouch and watch the grass.':'Follow the lights through the grass.')};
}

// On the return walk the camera can face either way. Give the child a
// landmark, not a compass instruction that goes stale past the post.
export function homeHint(x,z){
  if((x-441.5)**2+(z-206.7)**2<1.8**2)return 'Stand straight beside Elias for your seventh mark.';
  if(z<205)return 'The red measuring post is on the path out of the cottage yard.';
  if(z<210.5)return 'Find Elias at the red post between the lamp and the cottage.';
  if(z<217.5)return 'Follow the path past the lantern to Elias at the red post.';
  if(z<225)return 'Pass between the red banners. The cottage lamp is just beyond them.';
  return '';
}

export function postCall(c,x,z,call){
  if(c.waved||c.calledHome)return;
  const d=(x-442.5)**2+(z-206.6)**2;
  if(d>=24*24)return;
  if(z<205)return 'Over here, by the post. You’ve gone right past me!';
  if(d<4*4)return 'Back to the post. Both heels down. I know that trick.';
  if(d<10*10)return 'There you are. Let me see how much you’ve grown.';
  return call;
}

export const bannerChoices=[['tuck','Tuck the hem into the loop'],['loose','Let it fly for travelers']];
export const bannerReply=answer=>answer==='tuck'
  ?'The hem holds. You can hear the water again.'
  :'You step back. A gust lifts the red cloth above the ferns.';
export const heelLine=cricket=>
  'You tap the plank with your heel. The stream drowns out the sound. '+cricket+' keeps singing.';
export function bannerMemory(c,fallback){
  if(c.said?.banner==='tuck')return 'Your fold is still there. At seven you stood on tiptoe to reach it. Now it barely reaches your shoulder.';
  if(c.said?.banner==='loose')return 'The hem brushes your cheek. You left it loose to guide a stranger. Today it guided you home.';
  return fallback;
}

// Saves from before the landing was recorded use the third meadow spot.
const oldLanding=freedLanding(...CHILD.find(b=>b.bugs).pts[2].slice(0,2),0);
export const freedSpot=c=>c.freed||oldLanding;

export function cricketGreeting(c){
  if(!['Pip','Thimble'].includes(c.said?.cricket))return null;
  return ['measure','Elias',c.said.cricket==='Pip'?
    '“Pip?” Elias taps the glass once. A chirp. “Good. Someone in this house answers when I call.”':
    '“Thimble?” He holds his thumb beside the jar. “About right. Leave the lid loose tonight. He’ll want to go home too.”'];
}

// Held journeys also need current beat numbers before the map or journal opens.
export function prepareChild(c){
  // Read old string cursors before adding the beats inserted by later editions.
  // A held journey uses this state to place its return marker before childEnter.
  const numeric=(obj,key)=>{
    const v=obj?.[key];
    if(typeof v==='string'&&/^\d+$/.test(v)&&Number.isSafeInteger(+v))obj[key]=+v;
  };
  for(const key of ['beat','v','i','chase','jumps','threadAge'])numeric(c,key);
  numeric(c.dialogue,'beat');
  numeric(c.dialogue,'line');
  numeric(c.practice,'beat');
  numeric(c.practice,'stage');
  for(const key of ['said','seen']){
    const record=c[key];
    if(Array.isArray(record))c[key]={...record};
    else if(record!=null&&typeof record!=='object')delete c[key];
  }
  if(!Number.isSafeInteger(c.beat)||c.beat<0)c.beat=0;
  if(c.freed&&!(Array.isArray(c.freed)&&c.freed.length===2&&c.freed.every(Number.isFinite)&&Math.hypot(c.freed[0]-437.5,c.freed[1]-247.5)<16))delete c.freed;
  const oldBeat=c.beat;
  if(!c.v||c.v<6){
    // Landmarks use the beat number too. Remap from the original keys in
    // one pass so two adjacent visits cannot overwrite one another.
    const v=c.v||0;
    const inserted=CHILD.findIndex(b=>b.graves)+1;
    const ending=CHILD.findIndex(b=>b.returnHome&&b.age===7&&b.cue==='ashes');
    const migrate=n=>{
      if(!v&&n>=5)n++;       // original cottage route
      if(v<3&&n>=1)n++;      // cricket meadow
      if(v<4&&n>=11)n++;     // burial
      if(v<5&&n>=3)n+=2;     // meeting and riding Kasumi
      if(n>=inserted)n+=ending-inserted; // remaining days of the pursuit
      return n;
    };
    c.beat=migrate(oldBeat);
    if(v<5&&c.beat>=5)c.horse=1;
    if(c.seen)c.seen=Object.fromEntries(Object.entries(c.seen).map(([key,value])=>
      [key.replace(/^(\d+)(?=\.\d+$)/,n=>migrate(+n)),value]));
    for(const key of ['dialogue','practice']){
      if(c[key]?.beat===oldBeat)c[key].beat=c.beat;
      else delete c[key];
    }
    c.v=6;
  }
  const b=CHILD[c.beat];
  if(b){c.ageNow=b.age||7;c.el=b.asElias?1:0}
  if(b?.ride&&c.dialogue?.beat===c.beat){
    const part=c.dialogue.part;
    if(part==='shore'||part==='shoreReply')c.i=b.shore.at;
    if(part==='rideEnd')c.i=b.pts.length;
  }
  // The last track can be reached by a shortcut. An interrupted exchange
  // takes precedence over the previous footprint on a held journey.
  if(b?.tracking){
    const part=c.dialogue?.beat===c.beat&&c.dialogue.part;
    if(part==='hare'||part==='hareReply'||['wide','wait'].includes(c.said?.hare))c.i=3;
    else if(part==='firstTracks'||part==='firstTracksReply')c.i=0;
  }
  if(c.i!=null&&(!Number.isSafeInteger(c.i)||c.i<0||c.i>b?.pts?.length))c.i=0;
  if(!b?.bugs||!Number.isInteger(c.i)||c.i===b.pts.length||!Array.isArray(c.o)||
    c.o.length!==2||!c.o.every(Number.isFinite)||Math.hypot(c.o[0]-437.5,c.o[1]-247.5)>13)delete c.o;
}

export function childGoal(f){
  const c=f.child,b=CHILD[c.beat];
  if(!b)return null;
  const p=b.kind==='seq'?(c.o||b.pts[Math.min(c.i||0,b.pts.length-1)]):b.to||b.at||DOOR;
  if(b.bugs){
    // Resume opens the naming choice, or continues straight to the walk.
    if(c.i===b.pts.length){
      const named=c.said?.cricket;
      return {x:p[0]*16,y:p[1]*16,title:'One voice left',r:b.r,
        hint:named?'Pick up the walk home at the meadow marker.':'Choose a name for your first cricket.',
        verb:named?'Continue':'Name'};
    }
    const i=Math.min(c.i||0,b.pts.length-1);
    const hint=c.o?'It jumped! Listen, then creep closer.':b.steps[i];
    return {x:p[0]*16,y:p[1]*16,title:'Cricket '+(i+1)+' of 3',hint,verb:b.verb,r:b.r};
  }
  return {x:p[0]*16,y:p[1]*16,title:b.objectives?.[c.i||0]||b.title||'Chapter '+(b.n||''),hint:(b.chapterDay?'Day '+b.chapterDay+' of 4 · ':'')+(b.kind==='seq'?(b.unit||'Mark')+' '+Math.min((c.i||0)+1,b.pts.length)+' of '+b.pts.length+'. ':'')+(b.legs?.[c.i||0]?.[0]||b.steps?.[c.i||0]||b.hint||''),verb:b.verb,r:b.r||1.7};
}

/* ---------- table games ---------- */
function sheet(title,who){
  document.getElementById('childGame')?.remove();
  const d=document.createElement('div');d.id='childGame';
  d.innerHTML='<div class="cg-card"><small></small><div class="cg-stage"></div><p class="cg-say"><b></b><span></span></p><div class="cg-foot"></div></div>';
  d.querySelector('small').textContent=title;document.body.appendChild(d);
  const caption=d.querySelector('.cg-say span'),heading=d.querySelector('.cg-say b');
  let clip;
  // The kitchen runs with the world paused. Follow the audio clock here,
  // including on resume, and release every control on failure or mute.
  const reading=()=>!!clip?.live;
  const say=(t,name=who)=>{
    clip?.stop();
    d.classList.remove('reading');
    d.querySelector('.cg-foot').inert=false;
    heading.textContent=name;caption.textContent=t;
    clip=name?sceneVoice()?.play(name,t,caption,heading):null;
    clip?.cover?.(caption);
    if(!clip)return;
    const take=clip;
    d.classList.add('reading');
    d.querySelector('.cg-foot').inert=true;
    requestAnimationFrame(function follow(){
      if(!d.isConnected){take.stop();return}
      if(clip!==take)return;
      if(take.held())requestAnimationFrame(follow);
      else{d.classList.remove('reading');d.querySelector('.cg-foot').inert=false}
    });
  };
  const btn=(label,fn)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{if(!reading())fn()};
    d.querySelector('.cg-foot').append(b);return b;
  };
  const clear=()=>d.querySelector('.cg-foot').replaceChildren();
  // Keys and the controller reach the table too. One fresh press is one action.
  // The pour owns both key and pointer state. A page hide can end
  // either gesture without delivering the corresponding release.
  let hold=null;
  const drop=()=>hold?.cancel();
  const onKey=e=>{
    if(!d.isConnected){unbind();return}
    const arrow=/^Arrow/.test(e.code);
    if(!arrow&&!['Space','Enter','KeyE'].includes(e.code))return;
    // A menu over the table owns the keys. A pour it interrupted is set down.
    if(document.getElementById('ecPause')){drop();return}
    e.preventDefault();e.stopImmediatePropagation();
    if(e.type==='keyup'){hold?.up(e.code);return}
    if(e.repeat)return;
    const list=[...d.querySelectorAll('.cg-foot button')].filter(b=>!b.disabled);
    const at=list.indexOf(document.activeElement);
    if(arrow){
      const step=/Down|Right/.test(e.code)?1:-1;
      list[at<0?(step>0?0:list.length-1):(at+step+list.length)%list.length]?.focus();
    }else if(hold?.active()||reading()||document.hidden)return;
    else if(hold?.button.isConnected&&(at<0||list[at]===hold.button))hold.down(e.code);
    // With nothing chosen, the first press only shows what it would do.
    else if(at<0)list[0]?.focus();
    else list[at].click();
  };
  const unbind=()=>{
    removeEventListener('keydown',onKey,true);removeEventListener('keyup',onKey,true);
    removeEventListener('blur',drop);
  };
  addEventListener('keydown',onKey,true);addEventListener('keyup',onKey,true);
  addEventListener('blur',drop);
  return {d,stage:d.querySelector('.cg-stage'),say,btn,clear,reading,
    holds:h=>{hold=h},close:()=>{clip?.stop();unbind();d.remove()}};
}
// Only used if the full outdoor post or lamp is unavailable at the checkpoint.
function mark(api,done){
  insert('notch','Elias · The seventh mark',[
    '“Heels down. Now look straight ahead.” His thumb holds your place on the post.',
    'He blows the dust out of the cut. “Seven.”'
  ],()=>done(),{speaker:'Elias',sound:api.sfx,cues:[[.45,'rustle'],[2.44,'chop']]});
}
// Two cups: the child pours tonight. Stop at the line. Too little is mean, too much is the table's.
// Keep Continue available throughout. A player who leaves before the
// answer gets no memory of hearing it, and no delayed sound next scene.
function tableThread(s,api,done){
  s.stage.textContent='One tug means wait. Two mean you’re safe.';
  const slow=api.practiced,delay=replyStart(slow);
  let live=true,pulls=0,elapsed=0,last,returned=0;
  const go=()=>{if(!live)return;live=false;const served=globalThis.__tea;if(served)delete served.cord;globalThis.__tea=null;s.close();done(served)};
  const button=s.btn('Tug the thread',()=>pull(false));
  function pull(restoring){
    if(!live||button.disabled)return;
    if(pulls===2){pulls=0;returned=0}
    pulls++;elapsed=0;last=performance.now();
    if(!restoring){
      api.sfx('cord');
      api.progress(pulls===1?'tug':'listening');
    }
    globalThis.__tea.cord=cord;
    cord.lit=0;
    if(pulls===1){
      button.textContent='Tug again';
      s.stage.textContent='One tug means wait. Tug again to signal you’re safe.';
      s.say('Again.');
    }else{
      button.disabled=true;button.textContent='Listening…';
      s.stage.textContent='Two tugs sent. Listen for his reply.';
      s.say('','');
    }
    if(!running){running=true;requestAnimationFrame(frame)}
  }
  s.btn('Continue',go);
  s.d.querySelector('.cg-say').setAttribute('aria-live','polite');
  const cord={lit:0,flex:0};
  let running=false;
  function answered(){
    s.stage.textContent=slow?'You waited. Two tugs back mean he heard you.':'Two back means he heard you.';
    s.say('Good.');
    button.textContent='Once more';button.disabled=false;
  }
  if(api.stage==='answered'){
    globalThis.__tea.cord=cord;cord.lit=2;answered();
  }else if(api.stage==='tug'||api.stage==='listening'){
    if(api.stage==='listening')pulls=1;
    pull(true);
  }
  function frame(now){
    if(!live||!s.d.isConnected)return;
    // Neither the reply nor the memory of hearing it may advance offscreen.
    if(document.hidden){last=now;requestAnimationFrame(frame);return}
    elapsed+=Math.min(.1,(now-last)/1000);last=now;
    const age=elapsed-delay;
    if(pulls===2&&returned<2&&age>=returned*replyGap){
      api.sfx(returned?'threadEcho':'threadReply');
      cord.lit=++returned;
      if(returned===2){
        api.remember?.();
        answered();
      }
    }
    if(!api.gentle){
      cord.flex=tension(elapsed)+(pulls===2?tension(age)+tension(age-replyGap):0);
    }
    if(elapsed<(pulls===1 ? .34:delay+replyGap+.34))requestAnimationFrame(frame);
    else running=false;
  }
}
// Map studio seconds to the existing hand poses. Hold between the two
// prints and the beak while Elias speaks. Pass the folded paper before
// the child kneels, then test the corners on the narrator's last line.
const supperMarks = {
  flourBird: [[0,0],[.8,.24],[3.669,1.03],[6.226,1.25],[8.1,2.38],[9,3]],
  stoolWedge: [[0,0],[1.269,.08],[3.919,.68],[5,1.35],[6.543,2.24],[9.6,3.6]]
};
export function supperPose(part,seconds){
  const marks=supperMarks[part];
  for(let i=1;i<marks.length;i++){
    const a=marks[i-1],b=marks[i];
    if(seconds<=b[0])return a[1]+(b[1]-a[1])*(seconds-a[0])/(b[0]-a[0]);
  }
  return marks[marks.length-1][1];
}

// Build the page after the pour. Never mutate the shared chapter script across slots.
export function supperPages(pages,age,said){
  const chip=said?.turnedCup,share=said?.sharedDaikon;
  if(!chip&&!share)return pages;
  const line=age===7
    ? (chip?'Elias reaches for his cup, then sees you’ve already turned the chipped side away. “Oh. You did it.”':pages[0][2])+
      (share?' He cuts the last slice of daikon in half and puts half back in your bowl.':'')
    : (chip?'“Seven years old,” he says. “That’s how little you were when you noticed the chip.” He drinks from the smooth side.':pages[0][2])+
      (share?' Beside your cup lies a whole round of daikon. “My turn. And don’t you dare cut it in half.”':'');
  return [[pages[0][0],pages[0][1],line],...pages.slice(1)];
}
function tea(api,done){
  document.getElementById('siteBanner')?.remove();
  let turned=!!api.said?.turnedCup,shared=!!api.said?.sharedDaikon,ack=0,thanks=null;

  const s=sheet('Two cups','Elias');const lv=[0,0];let i=0,held=false,live=true,last=performance.now(),spills=0,shorts=0;
  s.stage.innerHTML='<div class="cg-pips mk-bar"><u></u></div>';
  const bar=s.stage.querySelector('.mk-bar u');
  const line=.72,brim=.93;
  let ready=false;
  bar.parentNode.style.background='linear-gradient(to right,#e9e3d82a '+line*100+'%,#81b9df '+line*100+'% '+brim*100+'%,#b65555 '+brim*100+'%)';
  const served=['served','tug','listening','answered'].includes(api.stage);
  if(!served&&api.stage!=='second')s.say('Mine first. Stop at the blue line. Any less and I’ll think you want me gone.');
  s.d.classList.add('teaLive');
  const draw=()=>{globalThis.__tea=live||lv[1]>0?{i,lv:[lv[0],lv[1]],held:held&&!ready,served:!live,turned:turned||api.practiced,shared,older:api.practiced,ack,thanks}:null;
    bar.style.cssText='display:block;width:'+Math.round(Math.min(1,lv[i]||0)*100)+'%;height:3px;background:#e9e3d8'};
  const end=()=>{
    live=false;draw();s.clear();stopListening();
    if(!served||api.stage==='served'){
      if(api.practiced)s.say('He goes on kneading. Between turns of the dough he reaches for his cup, exactly where you set it.','Narrator');
      else if(served)s.say('Good.');
      else s.say(spills+shorts?'There you go. A little tea won’t hurt the table.':'Both cups level. On your first try!');
    }
    tableThread(s,api,done);
  };
  const up=e=>{if(!held||!live||e.pointerId!==pouringId)return;held=false;const v=lv[i];
    if(ready){ready=false;hold.textContent='Hold to pour'}
    if(v<line){shorts++;hold.textContent='Pour to the blue line';s.say('Hold it steady.')}
    else{api.sfx('cupDown');if(i===0){i=1;api.progress('second');s.say('Now yours. Just as much. Nobody at this table gets less.')}else{api.progress('served');end();return}}
    draw()};
  // A system gesture can take the finger away without a pointerup.
  // Stop the stream at the current level, without accepting or spilling a cup.
  function cancel(e){
    if(!held||!live||(e.type==='pointercancel'&&e.pointerId!==pouringId))return;
    if(e.type==='visibilitychange'&&!document.hidden)return;
    held=false;
    // A nearly full cup may have less than one frame left before spilling.
    // Let the player set it down deliberately on the next press and release.
    if(lv[i]>=line){ready=true;hold.textContent='Set cup down'}
    draw();
  }
  function stopListening(){
    removeEventListener('pointerup',up);
    removeEventListener('pointercancel',cancel);
    removeEventListener('pagehide',cancel);
    document.removeEventListener('visibilitychange',cancel);
  }
  if(served){
    i=1;lv.fill(.8);end();return;
  }
  const lastDraw=last;let wasPouring=false;
  (function loop(now){if(!live)return;
    if(!s.d.isConnected){stopListening();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;
    // The gesture and its camera cut share visible time, even on app resume.
    if(thanks&&!document.hidden){
      thanks.beat+=Math.max(0,dt);
      if(thanks.beat>=1.5){thanks=null;draw()}
    }
    if(held&&document.getElementById('ecPause'))cancel({type:'pause'});
    if(held&&!ready){
      const before=lv[i];
      lv[i]+=dt/2.6;
      if(lv[i]<brim && Math.floor(before*18)!==Math.floor(lv[i]*18))api.sfx('teaPour',lv[i]);
      if(lv[i]>=brim){
        held=false;lv[i]=0;spills++;api.sfx('teaSpill');
        hold.textContent='Stop at the blue line';s.say(spills===1?'Slow down.':'Take your time.');
      }
    }
    const pouring=held&&!ready;
    if(pouring||now===lastDraw||wasPouring)draw();
    wasPouring=pouring;
    requestAnimationFrame(loop);
  })(last);
  if(!api.practiced){
    const offer=(label,key,complete,reply)=>{
      const button=s.btn(label,()=>{
        if(!live||held||button.disabled)return;
        button.disabled=true;
        if(key==='turnedCup')turned=true;else shared=true;
        api.rememberMeal(key);
        if(api.showThanks)thanks={beat:0};
        else ack=performance.now();
        draw();api.sfx(key==='turnedCup'?'cupTurn':'rustle');s.say(reply);
      });
      button.disabled=complete;
    };
    offer('Turn his cup','turnedCup',turned,'You saw the chip? I’ve been catching my lip on that since before you had teeth.');
    offer('Share the daikon','sharedDaikon',shared,'The last slice? Well, pass me the knife. Fair’s fair.');
  }
  if(api.stage==='second'){
    i=1;lv[0]=.8;draw();
    s.say('Now yours. Just as much. Nobody at this table gets less.');
  }
  let pouringId;
  const hold=s.btn('Hold to pour',()=>{});hold.className='mk-hold';
  function pour(id){
    if(!live||held||s.reading())return;
    hold.textContent='Hold to pour';
    pouringId=id;held=true;
    if(thanks){thanks=null;draw()}
    if(!ready)api.sfx('rustle');
  }
  hold.addEventListener('pointerdown',e=>{e.preventDefault();pour(e.pointerId)});
  s.holds({button:hold,active:()=>held,down:pour,up:code=>up({pointerId:code}),
    cancel:()=>cancel({type:'blur'})});
  addEventListener('pointerup',up);
  addEventListener('pointercancel',cancel);
  addEventListener('pagehide',cancel);
  document.addEventListener('visibilitychange',cancel);
}
function flint(api,done){
  insert('tinder','Elias · The wayside lamp',[
    'The first spark misses. The second catches on the edge of the wick.',
    'A third. You shelter the flame until you can see the road again.'
  ],()=>done(),{sound:api.sfx,cues:[[.74,'equip'],[1.69,'equip'],[2.64,'equip'],[3.62,'bell']]});
}

// Shared two-shot for the step. Leave room for captions above or below.
export function porchShot(x,z,wide,top){
  return {id:'porch',at:{x,y:z},yaw:.12,pitch:.13,snap:true,
    action:'porch',dist:wide?2.07:2.35,fitAspect:.66,
    y:top?(wide?1.08:1.05):(wide?.57:.51)};
}

// The children's story is told from the garden side of the step. Only a
// deliberate glance down the road takes us across the line of action.
export function eveningShot(x,z,wide,index,choice,t,still,lamp){
  const shot=porchShot(x,z,wide,true);
  shot.hold=true;
  shot.elapsed=t;
  const u=Math.min(1,Math.max(0,t/4));
  const push=still?0:u*u*(3-2*u);
  if(choice==='light'&&lamp&&(still||t>=.86)){
    // The cut follows the turn. The lamp's height comes from its actual
    // glass, which need not be on the same ground as the cottage.
    shot.at.x=lamp.x-(wide?.26:.09);
    shot.at.y=lamp.y;
    shot.yaw=2.82+.085*push;
    shot.pitch=.03;
    shot.dist=(wide?1.78:1.76)-.13*push;
    shot.lamp=lamp;
    shot.action='moth';
    shot.mothTime=still?.43:t-.86;
    return shot;
  }
  if(choice==='hand'&&!still&&t>=.56&&t<2.82){
    // Follow the joined hands until the flour has slipped through them.
    shot.at.y+=.135;
    shot.yaw=-.19+.08*push;
    shot.pitch=.35;
    shot.y=wide?1.09:.99;
    shot.dist=(wide?1.24:1.23)-.09*push;
    shot.detail=true;
  }else if(!choice&&index===1&&!still&&t>=1.62&&t<3.94){
    shot.at.x-=.055;
    shot.at.y+=.13;
    shot.yaw=.29-.14*push;
    shot.pitch=.56;
    shot.y=wide?1.135:1.03;
    shot.dist=wide?1.21:1.23;
    shot.detail=true;
  }else if(!choice&&index===0){
    shot.at.x-=.12;
    shot.yaw=.67-.08*push;
    shot.y=1.06;
    shot.dist=(wide?1.64:1.92)-.15*push;
  }else if(!choice&&index===1){
    shot.at.x+=.12;
    shot.yaw=-.65+.07*push;
    shot.y=1.13;
    shot.dist=(wide?1.62:1.86)-.12*push;
  }else if(choice==='hand'){
    shot.yaw=-.31;
    shot.y=1.13;
    shot.dist=(wide?1.74:1.98)-.14*push;
  }else{
    shot.yaw=.11-.09*push;
    shot.dist-=.1*push;
  }
  return shot;
}

export function lastEvening(child) {
  const tin=child.said?.tin==='tin';
  return {
    lines:[
      ['step','You','“The woman with the children was a stranger. Was my mother a stranger too?”'],
      ['step','Elias','“Your mother was my oldest friend. See that flour? Her hands looked just like yours. She made dumplings for everyone waiting at the bridge.”'],
      tin
        ? ['step','Elias','“That bell in the tin was yours. Seven years ago tonight, I heard it through the trees.”']
        : ['step','Elias',child.said?.tin==='mother'
          ? '“You asked about the light. Seven years ago tonight I left a lamp in this window. Your mother could see it all the way from the crossing.”'
          : '“Seven years ago tonight, I set a lamp here. Your mother could see it from the crossing.”']
    ],
    choices:[['hand','Hold his hand'],['light','Look down the road']],
    reply:{
      hand:['step','Elias','“The first time you took my hand, you could only hold one finger.”'],
      light:['lantern','Narrator','A moth circles the lamp you lit. For a moment, every time it passes the glass, someone seems to be walking up the road.']
    },
    last:['far','Elias','“Your father was there too. And you, tucked inside your mother’s coat.” He draws a breath. “I’ll tell you what I saw.”']
  };
}

// Store one shot and its decision, never a frame clock. At the end of a
// shot the caption and buttons can be restored without replaying the sound.
function lessonShot(api,clip,first){
  if(!api.progress)return {};
  const same=api.stage?.clip===clip&&api.stage.first===first;
  if(!same)api.progress({clip,first});
  return {atEnd:same&&api.stage.ended===true,onEnd:()=>api.progress({clip,first,ended:true})};
}

// The choice of crossing survives both the first telling and the optional
// age-twelve memory. A memory can be left without recording a false answer.
function map(api,done){
  const stage=api.stage;
  let bridge;
  const tell=(id,title,lines,next,opts={})=>insert(id,title,lines,next,
    {speaker:'Elias',sound:api.sfx,...opts,...lessonShot(api,id,bridge)});
  const answers=[['The mine bridge','mine'],['The bridge by home','home']];
  if(api.memory)answers.push(['Back to the storm']);
  if(stage?.first==='mine'||stage?.first==='home')return crossing(stage.first);
  tell('flour',api.memory?'Five years earlier · Aozora':'Elias · On the step',[
    api.memory?'Rain on the step. For a moment you’re seven again.':'“Your mother drew this river in flour. I’d spoil it with my sleeve and she’d make me start again.”',
    '“Here’s the mine, upriver. Here’s our house. Which bridge do you want to hear about first?”'
  ],crossing,{answers,duration:8});
  function crossing(first){
    if(!first)return done();
    bridge=first;
    const mine='“We could hear the miners knocking dust off their boots on this bridge. That’s how we knew they’d made it out.”';
    const home='“At dusk I put a lamp in that window. A girl sold dumplings on the bridge. She saved me the crooked ones.”';
    const detail=api.memory?'The rope was still tied to the post.':api.said?.shore==='ears'?'That chain you heard today? I used to pull the ferry in with it.':
      api.said?.shore==='boat'?'You asked who burned the ferry. I was there.':'That black hull we saw today was the last ferry.';
    const law='“I lifted the bar and let everyone cross for free. The shogun called it treason. After the war, we carved a new law into the bridge.”';
    const hint=first==='mine'?'“Look for chisel marks by the water.” He draws a little staircase in the flour.':'“Think of the little one. How high can a child step?”';
    const clue=first==='mine'
      ?'By the ferry, Elias draws five steps and sets down two grains of rice. “Two children found their own way home.”'
      :'Elias sets two grains of rice by the ferry. “Two children.” He walks two fingers down five little steps.';
    function light(){
      tell('homeLight','Every road',api.memory?[
        'Elias sets two grains of rice by the ferry. “These two missed the boat. How did they get up the bank?”',hint,'Thunder brings you back to the step. The red thread is still tight.'
      ]:['“Your mother stood in the window with my lamp. I could see her laughing.”',law,clue,
          'You know the words. “Every road must carry a stranger home.”'],
        ()=>done(first),{memory:api.memory,readers:{3:'You'},duration:api.memory?13:20,
          cues:api.memory?[[.38,'rustle'],[8.7,'thunder']]:[[.38,'cord'],[1.71,'step'],[2.61,'step'],[3.31,'step'],[10,'rustle'],[15,'bellFar']],exit:api.memory?'Back to the storm':'Look up at Elias'});
    }
    function toll(){
      tell('toll','Eleven winters',[
        '“Only this bridge was left. The lords fought over it for sixty winters. Each traveler had to pay a coin.”',
        '“I came here on a trading ship and became the shogun’s chief magician. For eleven winters he had me collect the toll.”',
        '“One day a mother came with two children and one coin. She put it in my hand and asked me which child she could take across.”'
      ],light,{exit:'Lift the bar',duration:15,cues:[[.7,'bellFar'],[6,'page'],[10.6,'coin']]});
    }
    function ferry(){
      tell('ferry','The last ferry',[
        '“One night we heard knocking underground. The miners had dug into another world. The shades followed them out.”',
        '“We burned the mine bridge to stop them. '+detail+'”',
        '“Then we set fire to our own ferry. We thought the shades couldn’t cross water.”'
      ],toll,{exit:'“What about the people?”',duration:15,
        cues:[[.65,'crack2'],[1.12,'crack2'],[2.05,'shadowGrip'],[5,'torch'],[6.36,'crack'],[7.26,'splash'],
          [10,'torch'],[11.86,'crack2'],[13.38,'splash'],[14.26,'bellFar']]});
    }
    if(stage?.clip==='homeLight')return light();
    if(stage?.clip==='toll')return toll();
    if(stage?.clip==='ferry')return ferry();
    tell('crossing','The two crossings',first==='home'?[home,mine]:[mine,home],ferry,
      {houseFirst:first==='home',exit:'“What changed?”',duration:9});
  }
}
function anatomy(api,done){
  insert('splint','Elias · The practice arm',[
    '“Feel where the arm bends? The elbow and the wrist. The splint has to keep both still.” Elias shows you where it goes.',
    '“Fold the linen. Hold it steady.” He waits with you until the cloth stays dry.',
    '“Loosen that last knot. I tied one too tight once. Your mother made me show her my hands after every knot.”'
  ],()=>done(),{speaker:'Elias',sound:api.sfx,...lessonShot(api,'splint'),duration:11,exit:'Put away the splint'});
}
function measure(api,done){
  insert('span','Elias · The south meadow',[
    '“Spread your hand. From your thumb to your little finger is one span. Tie a knot there, then measure again.”',
    '“Close your eyes.” You count the knots with your thumb. “Three.”',
    '“Good. Now you can measure in the dark.”'
  ],()=>done(),{speaker:'Elias',readers:{1:'You'},sound:api.sfx,...lessonShot(api,'span'),duration:8,exit:'Coil the cord',cues:[[1,'cord'],[2,'cord'],[3,'cord']]});
}
// Only the first chase starts after the handover and before reaching home.
export function keeperPockets(beat){
  const rows=[['Lantern',beat.chapterDay>1?'The shutter closes without a sound.':'Shuttered. You did not want to be seen arriving.']];
  if(beat.hunter&&!beat.noBaby)rows.push(
    ['The child','Tucked inside your coat. You can feel his breath through the wool.'],
    ['Brass bell','Tied to the blanket. You can throw its sound down the road.']);
  return rows;
}
export const GAMES={flint,map,anatomy,measure,mark,tea};

// The child acts out a chosen question while the recorded answer plays. Nothing
// waits for it. Reduced motion holds the settled pose instead of moving into it.
const actEase=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
export function choiceAct(key,choice,t,gentle){
  if(!['mark','mare','shore','lamp','tin'].includes(key)||!choice)return null;
  const w=gentle?1:actEase(t/.7)*(1-actEase((t-3.2)/.9));
  return w>0?{id:key+'.'+choice,w,t:gentle?0:t}:null;
}
