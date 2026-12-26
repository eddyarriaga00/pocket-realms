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
export const BRIDGE=[441.3,219.2];
const EDGE=[445,296], HAND=[447.9,292.3], MEADOW=[437,250], SHORE=[470.5,209.5];
export const SCALE={7:.8,8:.84,9:.88,10:.92,11:.96};
export const ROADSIDE={stone:[439.45,229.5],logs:[443,207.6],herbs:[438.6,206.4],lantern:[446.2,288.8]};
export const CHILD=[
  {cue:'hearth',kind:'card',n:1,title:'Why we leave a light',sub:'Age 7 · The south meadow',age:7,hour:.58,at:[437.5,258.5],elias:[442.5,206.6]},
  /* The last of the afternoon. You learn to walk and to use your hands on something that does not matter yet. */
  {cue:'hearth',kind:'seq',bugs:1,who:'You',unit:'Cricket',age:7,hour:.585,elias:[442.5,206.6],verb:'Catch',snd:'rustle',title:'The meadow singers',r:1.4,
    steps:[
      'Listen, follow the glow, then crouch to catch.',
      'Two chirps. Stop if the dots turn pink.',
      'Three chirps. Crouch by the old road.'
    ],pts:[
      [443.6,251.4,'One little tap against the glass. I tap back. He does it again.'],
      [431.4,246.2,'One back leg is missing. I tip the jar against a stem so she can climb out.'],
      [438.4,238.4,'Three notes. I lift the lid and he springs over my thumb. A single chirp answers from the jar.']]},
  /* The evening of the seventh mark. It is also the night the child arrived, which is why Elias finally tells the story. */
  {cue:'hearth',kind:'walk',age:7,hour:.6,elias:[442.5,206.6],to:[441.5,206.7],r:1.8,verb:'Stand straight',snd:'chop',title:'Home from the meadow',landmark:'the red measuring post',hint:'Go north to the red post. Stop on the bridge to listen if you like.',
    say:[[7,'The light is going! Home, and heels against the post!']],
    look:[[440.9,240.6,'The cart ruts','Grass fills the old wheel ruts. In one rut a wheel has pressed the grass flat again. A chip of red brick sits in the fold.'],
      [...ROADSIDE.stone,'The mile stone','A stone as tall as your knee, with a number cut in it that the moss has eaten. Somebody once cared how far it was to somewhere.'],
      [...BRIDGE,'The bridge','You tap the new plank with your heel. The stream swallows the sound. Even the cricket in your jar keeps singing.',null,'listen'],
      [440.5,216.5,'The red banners','Two red banners on tall poles, one each side of the path. He sews them again every autumn. “So that a stranger knows a house is near before he sees it,” he says. No stranger has come.',null,'banner']],
    pre:[['measure','The red post','Every year, on the same evening, Elias stands you against the red post by the road and cuts a notch level with the top of your head. There are six notches. Tonight makes seven.']],mid:'mark',
    lines:[['notches','The seventh mark','“Three of my fingers,” you say. “Only two of yours.” Elias tries it both ways. “Then we’ll use yours.” He ties the white thread around your wrist, leaving room for you to grow.']],
    choices:[['tall','“Am I tall for seven?”'],['why','“Why is it always tonight?”']],key:'mark',
    reply:{tall:['measure','Elias','“You are exactly as tall as you are. Everything that grows has a mark it will not pass. Trees. Men. Magic. I have not found yours yet.” He folds the knife. “Now Kasumi. The trough has sprung a seam and run dry. She has had nothing since noon.”'],
      why:['measure','Elias','“Because seven years ago tonight you came up that road. I never knew the hour you were born, so we keep the night you arrived.” He folds the knife. “Kasumi first. Then the lamp.”']}},
  /* Before the lamp, the mare. Elias teaches the boy to meet a horse, then lets him ride her down the path and back: from here on the horse answers him. */
  {cue:'hearth',kind:'walk',mare:1,age:7,hour:.612,elias:[442.5,206.6],eliasTo:[445.6,206.1],to:[443.9,205.6],r:1.7,verb:'Hold out your hand',snd:'rustle',title:'Kasumi',landmark:'the hitching rail',hint:'The trough by the rail has run dry and Kasumi is thirsty. Elias is with the old bay mare east of the cottage. Walk up where she can see you.',
    say:[[2,'From the side, where she can see you. Never from behind. She kicks for a living.']],
    look:[[445.2,203.6,'The hitching rail','A pole worn smooth in two places: one where the rope goes, one where Elias leans. Kasumi has chewed the end of it to a point.']],
    lines:[['mare','Kasumi','The bay mare lifts her head out of the grass. She is older than you and has a white sock on one foot. She came from a carter who could not feed her through a winter. Elias could, just.'],
      ['mare','Elias','“Flat hand. Let her breathe on you first. That is how a horse learns your name.” Her breath is warm and smells of hay. She decides you are allowed.'],
      ['mare','Elias','“The trough is dry, so she drinks where the stream meets the sea. East, straight down the deer path. You lead. Kumo and I will follow.” He lifts you onto her back as if you weigh nothing. “Heels down. Hold the mane.”']],
    choices:[['fast','“Can she go fast?”'],['mine','“Is she mine?”']],key:'mare',
    reply:{fast:['mare','Elias','“Faster than anything on this road. Which is exactly why you will walk her down to the sea. Coming home, we will see.”'],
      mine:['mare','Elias','“She is nobody’s. But she comes when you whistle, which is better.”']}},
  /* The ride out. The first time the boy leaves the clearing: east through the pines to the sea, then home against the dark. */
  {cue:'hearth',kind:'seq',ride:1,follow:1,who:'Elias',unit:'Ride',age:7,hour:.615,elias:[445.6,206.1],verb:'Rein in',snd:'rustle',title:'Kasumi · Water at the sea',faceAt:{2:[475.6,218.6]},hint:'Push the stick gently to walk Kasumi east along the deer path to the sea. The horse button gets you on and off. Coming home, hold sprint to let her gallop.',r:1.7,
    shore:{
      at:2,
      lines:[['mare','Elias','Kasumi noses the foam, then sneezes down your boot. “Salt,” Elias says. “She tries it every spring.” He points to the black ribs in the shallows. “That was the ferry.”']],
      choices:[['boat','“Who burned it?”'],['ears','“What’s she listening for?”']],
      reply:{
        boat:['mare','Elias','“Our own men. I’ll show you why on the flour board.” He rubs a flake of tar between his fingers. “Your mother drew that boat on every map she made.”'],
        ears:['mare','Elias','“The chain under the water. Wait for the wave to pull back.” A little iron knock. Kasumi turns one ear. “There. You heard it together.”']
      }
    },
    legs:[
      ['Walk east to the first bend. Ease the stick forward.', 'Gently. Feel her ears turn when you breathe? She’s listening.'],
      ['Climb east along the deer path to the ridge.', 'Lean a little forward on the climb. Let her pick her footing.'],
      ['Turn southeast to the water. Rein in by the wreck.', 'Hear that? The sea. She smelled it long before we did.'],
      ['Ride west to the rail. Hold sprint to gallop.', 'Which way is home? Look at her ears. She can hear the gate knocking in the wind.']
    ],
    pts:[[451.6,208.6,'Good. Now feel her walk roll under you, left, right. Breathe with it. That is all riding is.'],
      [461.6,210.2,'There. The wind changes at the crest. Sit back a little now. Let her take the descent slowly.'],
      [472.2,217.2,'The ferry lies just offshore.'],
      [444.0,205.6,'Let her stop on her own. Pull, and she will only argue with you.']],
    lines:[['mare','Elias','Kumo comes up beside Kasumi. Elias leans down from the gray’s saddle. “Down you get. Now try this.” He shows you the whistle, two fingers, until you can do it. Kasumi lifts her head every time, even the bad ones.'],
      ['mare','Elias','“Whenever you need her, call. Not indoors, and not when it is dark under the trees. She is braver than me, but she is not stupid.” He looks west, where the sun has gone. “Now. The lamp is late.”']]},
  {cue:'hearth',kind:'walk',age:7,hour:.64,elias:[442.5,206.6],eliasTo:[439.4,209.7],lantern:1,to:[439.9,209.2],r:1.9,verb:'Catch up',title:'Follow Elias to the lamp',landmark:'the wayside lamp',hint:'The sun is down and the lamp is late. Follow Elias south to the wayside lamp where the path meets the old road.',
    say:[[2,'I have lit that lamp every dusk since before you could walk. Rain, snow, the winter I could barely stand.'],[9,'Mind your feet. You have a lace trailing. Again.']],
    look:[[...ROADSIDE.logs,'The woodpile','Split and stacked to the height of his shoulder, bark side up so the rain runs off. He does one row every morning before you wake. You have never once heard the axe.']],
    lines:[['lantern','The wayside lamp','The lamp stands where the cottage path meets the old road. From here the last wheel ruts disappear into the trees. Elias cups a hand behind the glass and rubs a thumb over the soot until the road shows through.'],
      ['boots','Elias','He looks down and sighs. “Your lace. Sit.” He kneels in the dust and ties your boot himself, the way he does everything: once, slowly, so it stays done.'],
      ['boots','You','From up here you can see the grey crown of his head. “You bolt the door every night,” you say. “Two bolts. Then you leave a light out here where anything can see it.”'],
      ['boots','Elias','“The lock is for the monsters. The lamp is for anyone running from them.”']],
    choices:[['far','“Nobody ever comes this far.”'],['why','“What if the monsters see the light too?”']],key:'lamp',
    reply:{far:['lantern','Elias','“Someone did. Once.” He pulls the knot tight and does not look up. “Your mother.”'],
      why:['lantern','Elias','“They do. That’s why I stay out here till you’re in.” He pulls the knot tight. “Your mother saw this light seven years ago tonight. I’d have lit every lamp in the forest for her.”']}},
  {cue:'lamp',kind:'game',game:'flint',age:7,hour:.655,elias:[439.4,209.7],lantern:1,to:LAMP,r:1.8,verb:'Light',title:'Light the wayside lamp',landmark:'the wayside lamp',hint:'Elias holds out the flint and steel. Strike when the ring closes on the wick.',after:'There. Now anyone on the road knows which way is home. You lit it, so tonight it is yours to answer for.'},
  {cue:'lamp',kind:'walk',age:7,hour:.675,elias:[439.4,209.7],eliasTo:[439.7,203.4],lantern:1,watcher:[440.5,217.6],to:DOOR,r:1.7,verb:'Go in',snd:'door',inside:1,title:'Walk home with Elias',landmark:'the cottage door',hint:'Follow his lantern back up the path to the cottage.',
    look:[[440.3,211.6,'Behind you','Past the lamp the road runs down to the red banners, and at the banners the light stops. Something is standing there. It is as tall as Elias, and it has not moved since you lit the wick. It is not looking at the lamp. Then Elias’s hand is on your shoulder, turning you toward home, and he does not take it away until the door.','far'],[...ROADSIDE.herbs,'The herb bed','Mugwort, shiso, and a row of something bitter he will not name. When you had the fever he sat up four nights and the whole house smelled of this bed.']],
    say:[[2,'Your mother could light that lamp from the far side of a river. I needed flint even then.'],[7,'Do not look behind you. Something has come down to the banners to see the light. Something always does.'],[14,'Soup is on. Wash your hands before you touch the anatomy book. I mean it this time.']],
    pre:[['door','The cottage door','Two bolts, top and bottom. Elias lets you slide the lower one home. Above the lintel there is only a bent nail, waiting for something.'],
      ['kitchen','Supper','Miso soup with daikon, and rice from the iron pot. One paper lantern. On the high shelf, beside the anatomy book, sits a dented tin that Elias has never once opened in front of you. “Hands.” You show him both sides. He nods at the kettle. “You are seven. Tonight you pour.”']],mid:'tea',
    lines:[['kitchen','Elias','He turns his cup a quarter turn so the chip faces away from him, the way he does every night, and only then picks up his chopsticks. Two cups on the table. There have always been two.']],
    choices:[['tin','“What’s in the tin?”'],['mother','“You said my mother saw the lamp.”']],key:'tin',
    reply:{tin:['bell','Elias','“A bell. Yours. It came tied to your blanket, and it is the only thing in this house that frightens me.” He sets down his chopsticks. “Meet me on the step. I’ll bring the flour board and show you where your mother crossed.”'],
      mother:['boots','Elias','“She did.” His thumb finds the chip in the rim. “I’ve had seven years to work out how to tell you the rest.” He reaches for the flour board. “Come sit on the step. It’s easier if I draw it.”']}},
  {cue:'wars',kind:'game',game:'map',age:7,hour:.69,elias:[439.7,203.4],to:DOOR,r:2.4,sit:STEP,verb:'Sit down',title:'The map on the step',landmark:'the cottage step',hint:'Sit beside Elias on the cottage step. He’s brought the flour board.'},
  {cue:'forest',kind:'card',n:2,chapterDay:1,title:'The night you arrived',sub:'First night · Seven years earlier',age:7,hour:.93,asElias:1,at:EDGE},
  /* The crossing, played. Elias walks out to the edge of the wood and the two of them are waiting without a light. */
  {cue:'forest',kind:'walk',age:7,hour:.93,asElias:1,noBaby:1,chapterDay:1,at:[446.5,285.6],to:[447.9,292.1],r:1.6,verb:'Take him',snd:'rustle',title:'Elias: the crossing',hint:'Seven years earlier. You walk in Elias’s boots. Two people are waiting where the forest ends, and one of them is carrying you.',
    cast:[['mother',447.55,293.6,1],['father',448.4,293.4]],
    say:[[1.5,'No lantern at the boundary stone. She always carries a lantern.'],[6.5,'Elias. Here. Bring no light.','Your father']],
    look:[[...ROADSIDE.lantern,'The lantern in the leaves','A travelling lantern on its side in the leaf mould, the glass still warm. They put their own light out. Whatever is following them does not need one.']],
    lines:[['mum','Your mother','She has run a long way and is not out of breath, which frightens him more than if she were. “You kept the lamp lit,” she says. “I told him you would.”'],
      ['dad','Your father','He presses a small brass bell into Elias’s hand. It is tied to your blanket. “They follow the ringing. If anyone can teach a bell to lie, it’s you.”'],
      ['handover','Your mother','She puts you inside his coat herself and does up the top button with fingers that do not shake. You are not yet a day old. “Take the river road north. We’ll go east and make enough noise for both of us.”'],
      ['mum','Elias Veyr','“And after?” She looks at him the way she did when they were both nine and he asked a question he already knew the answer to. “Leave the light on,” she says.']]},
  {cue:'breach',kind:'run',hunter:1,chapterDay:1,age:7,hour:.93,asElias:1,at:HAND,leave:[['mother',447.55,293.6],['father',448.4,293.4]],cps:[HAND,[443,266],[441,236]],to:DOOR,r:1.9,verb:'Throw voice',title:'Elias: bring the baby home',hint:'North to the cottage. Run and it gains. Crouch to creep. Throw voice to lure it away. Tap Soothe at the first stir, or Hush when he cries. Soft steps keep him asleep longer.'},
  /* First light, played. He goes back alone and does the one thing left to do for them. */
  {cue:'ashes',kind:'seq',age:7,hour:.21,asElias:1,noBaby:1,graves:1,chapterDay:2,steps:['Follow the east road to the red scarf caught on a thorn.','Turn back north from the scarf. Find the flat grey stone beside the road and dig.','Step east to the riverbank. Build two cairns beside the road.'],cap:'Second morning · First light',at:[446,293.4],who:0,unit:'Step',verb:'Look',snd:'rustle',title:'Elias: first light',hint:'Follow the east road from the crossing. Look for the scarf.',r:1.6,pts:[
    [448.9,295.3,'Her scarf is on a thorn beside the east road, as if she had hung it there to dry. They were loud about it, as promised. The noise ended here.','Look'],
    [450.2,292.6,'He finds them a little way off the road, side by side. It took nothing from them that he can see. He digs with his hands and a flat stone, because he did not think to bring a spade.','Dig'],
    [450.9,292.7,'He brings up stones in pairs. He used to hear them arguing from across the river. He would give anything to hear it now.','Set stones']],
    lines:[['graves','First light','He says their names. Then yours. On the walk back he practises saying all three without stopping in the middle.']]},
  {cue:'ashes',kind:'seq',chapterDay:2,age:7,asElias:1,noBaby:1,hour:.43,who:0,unit:'Trace',verb:'Inspect',r:1.8,
    title:'The second day · A road that answers',steps:['Check the fallen lantern on the east road.','Follow the sound north to the mossy mile stone.'],
    pts:[[...ROADSIDE.lantern,'The glass is cold. Something inside repeats the last sound the lantern heard: the father drawing breath.'],
      [...ROADSIDE.stone,'Another breath answers from under the number in the stone. Elias sets his brass striker against it. The answering breath stops.']]},
  {cue:'breach',kind:'run',hunter:1,repel:1,chapterDay:2,age:7,asElias:1,noBaby:1,hour:.65,at:ROADSIDE.stone,
    cps:[ROADSIDE.stone,BRIDGE],to:LAMP,r:1.8,verb:'Throw voice',title:'The second dusk · Break the echo',
    hint:'Draw the Hunter north to the birches. When it raises its hand, strike the echo before it closes.',
    call:'It has found the crossing again. Get it away from the cairns.',markers:['The mile stone','The bridge']},
  {cue:'lamp',kind:'seq',chapterDay:3,age:7,asElias:1,noBaby:1,hour:.28,at:DOOR,cap:'Third morning · The cottage',who:0,unit:'Repair',verb:'Mend',r:1.8,
    title:'The third morning · Keep the house quiet',steps:['Lift the loose latch at the red post.','Secure the iron hook at the lamp.','Test the repaired plank on the bridge.'],
    pts:[[...POST,'Elias wraps the loose latch in cloth. Behind him the baby sleeps on in the cottage.'],
      [...LAMP,'The hook taps the glass in every gust. One twist of wire holds it still.'],
      [...BRIDGE,'The plank gives a single knock. From the dry meadow below come three more. They are getting closer.']]},
  {cue:'breach',kind:'run',hunter:1,repel:2,chapterDay:3,age:7,asElias:1,noBaby:1,hour:.74,at:[440.8,241],cap:'Third night · Below the bridge',
    cps:[[440.8,241],BRIDGE],to:POST,r:1.8,verb:'Throw voice',title:'The third night · Hold the crossing',
    hint:'Lead it past the bridge. Face either bank and throw your voice to draw it off the path. Strike both reaches before the red post.',
    call:'Three knocks below the bridge. This time it answers before I strike.',markers:['The lower trail','The bridge']},
  {cue:'hearth',kind:'walk',chapterDay:4,age:7,asElias:1,noBaby:1,hour:.25,at:POST,cap:'Fourth morning · First light',to:DOOR,r:1.6,
    verb:'Open the latch',title:'The fourth morning · One real voice',hint:'Walk back from the post. Listen at the cottage door.',
    lines:[['door','The fourth morning','A small, indignant cry behind the door. Elias waits for the woods to repeat it. Nothing. He opens the latch.'],
      ['home','Elias','“Yes. Breakfast. I heard you the first time.” He is halfway through saying it before he realizes he can speak aloud again.']]},
  {cue:'ashes',kind:'scene',age:7,hour:.7,cap:'The cottage step, tonight',returnHome:true,at:DOOR,elias:[439.7,203.4],lines:[
    ['register','Elsewhere','The gods open their register to write the child’s name. For the first time, the page has nothing to say. You are not in it.'],
    ['home','Elias','“That is the whole of it. Neither of them came back. She left a light on for me once. So we leave one.”']]},
  {cue:'hearth',kind:'card',n:3,title:'The house on stilts',sub:'One year later · Age eight',age:8,hour:.3,at:DOOR,elias:[439.7,204.4]},
  {cue:'forest',kind:'seq',age:8,hour:.3,elias:[439.7,204.4],follow:1,verb:'Read tracks',tracking:true,landmark:'the hare prints',title:'The first frost',
    steps:['Look east of the cottage for two long prints beside two small ones.','Follow the long prints northeast to the flattened grass.','Turn southeast. Look for the gap in the tracks.','Walk east toward the shore. Find where the trail ends.'],
    say:[[1,'Eight years old and you still put your boots on the wrong feet.'],[5,'I swapped them. You were taking too long.','You'],[10,'Then you can tell me which way our visitor went.']],hint:'Elias has found prints in the frost. Read the marks or find her by the shore.',r:1.5,pts:[
    [447,200.5,'Two long prints, two small. The long ones land ahead. That tells you which way it ran.'],
    [456,197,'It stopped here. See how the grass is pressed flat? It was listening.'],
    [463,203,'A strand of flax caught on the thorn. Someone set a snare. Look east, toward the water.'],
    [468,207,'There. You never had to chase it. You only had to read where it meant to go.']]},
  {cue:'forest',kind:'walk',age:8,hour:.36,elias:[467,206],follow:1,eastBank:true,to:SHORE,r:2.2,verb:'Look out',title:'The eastern shore',hint:'The trees thin out ahead. Walk on to the edge of the water.',
    lines:[['river','The eastern shore','The water pulls back through the stones. On Kasumi’s back in the dark I thought it was breathing. I can see the white edges of the waves now.'],
      ['crossing','Elias','“Turn west. See that thin line of smoke past the river? Aozora. Beyond it, the last bridge.” He draws a road across my palm. “Every road must carry a stranger home.”'],
      ['home','Elias','“Now find the cottage. No, don’t point. Walk me there.”']]},
  {cue:'forest',kind:'walk',age:8,hour:.44,elias:[469.5,208.5],follow:1,leadHome:true,to:DOOR,r:2,verb:'Home',
    look:[[463,206.4,'Two sets of boots','His heel has rubbed out the toe of my print. I try walking in his. It takes a little jump.','hare'],
      [448,204.7,'The way back','I close my eyes. The latch knocks twice in the wind. I could find our door blind.','home']],
    lines:[['doorstep','You','I lift the latch and stand aside. “In you go, stranger.”'],
      ['doorstep','Elias','“Much obliged. I was beginning to worry I’d have to sleep outside.”']],
    title:'Lead Elias home',hint:'Find the way back to the cottage from the shore. He will follow you.'},
  {cue:'hearth',kind:'game',game:'anatomy',age:9,hour:.42,elias:[439.7,203.4],to:DOOR,r:2.2,sit:STEP,verb:'Sit down',title:'Anatomy · The broken arm',hint:'Elias has the anatomy book open on the step. Sit with him.',after:'Good. A healer gets blood to the fingers. Closing the wound is only half of it.'},
  {cue:'hearth',kind:'game',game:'measure',age:10,hour:.5,elias:[436.2,249.2],to:MEADOW,r:2,verb:'Measure',title:'Measures · The south meadow',hint:'Elias is pacing out the south meadow, a long walk down the road. Walk beside him as he counts the spans.',after:'Ten winters. We will cut the mark on the post when we get home.'},
  {cue:'lamp',kind:'walk',age:11,hour:.6,elias:[439.7,203.4],to:DOOR,r:1.8,verb:'Hang the bell',title:'The bell above the door',hint:'Carry the brass bell to the cottage door.',
    lines:[['bell','The brass bell','Elias hangs the bell from your blanket above the door. “It rings when the ground begins to open under this house.”'],
      ['bell','Elias','“If it ever rings, take the north window and run to the birches. Do not come back for me. Show me. I will count to six.”']]},
  {cue:'breach',kind:'run',drill:6,age:11,hour:.6,at:DOOR,elias:[439.7,203.4],to:LAMP,r:1.7,title:'Run to the birches',hint:'Run south to the lamp before Elias reaches six.'},
  {cue:'hearth',kind:'scene',drillSupper:true,age:11,hour:.62,elias:[439.7,203.4],lines:[
    ['kitchen','Eleven winters','That evening, you count under your breath between spoonfuls. “Three. Four. Five.” Across the table, Elias mouths “six.”']]},
  {cue:'hearth',kind:'seq',homeTrail:true,age:12,hour:.59,at:[439.2,232.3],
    who:'You',unit:'Landmark',verb:'Inspect',title:'The road you know by heart',r:1.7,
    hint:'Follow the old cart ruts north. The plank bridge and red banners mark the way home.',
    steps:['Find the mossy mile stone beside the cart ruts.','Follow the stream to the plank bridge.','Look for the pair of red banners beyond the bridge.'],
    pts:[[...ROADSIDE.stone,'The moss comes off on my sleeve. I can read the number standing up now.'],
      [...BRIDGE,'The new plank still knocks under my left heel. From here I can pick out the red cloth between the trunks.'],
      [440.5,216.5,'One banner has come loose again. I tuck its tail through the loop, the way Elias showed me.']]},
  {cue:'hearth',kind:'walk',age:12,hour:.62,to:DOOR,r:1.7,
    verb:'Come in',title:'Two cups before dark',inside:1,mid:'tea',
    hint:'Follow the path past the birches. Elias is inside making bread.',
    pre:[['door','The lower bolt','The bolt is drawn back, but the latch sticks. You lift the door with your knee and it gives. From the hearth comes the scrape of a stool.'],
      ['kitchen','Elias','“Hands full.” He holds up both thumbs, sticky with dough. You take the kettle off the coals and set out the two cups.']],
    lines:[['kitchen','At the table','He takes a drink without looking up. You turned the chipped rim away from him before you poured.']],
    key:'lastSupper',choices:[['rag','Leave the folded cloth by his cup'],['stool','Show him how your stool rocks']],
    reply:{rag:['kitchen','Elias','He wipes his hands and leaves two floury thumbprints on the cloth. “Look at those. An owl.” He adds a beak with his little finger.'],
      stool:['kitchen','Elias','“I know that sound.” He folds a scrap of paper and passes it across the table. “Under the short leg. Now try.” You rock from heel to toe. For once the stool keeps quiet.']}}

];
// Resolve the supper choice on the same step seven years after the flight.
// Older saves without a choice keep the original ending.
export function homecoming(beat, child) {
  const question = child.said?.tin;
  if (!beat.returnHome || !['tin','mother'].includes(question)) return beat.lines;
  const answer = question === 'tin'
    ? ['bell','Elias','He opens the tin on his knee. Inside the bell, a twist of faded cloth holds the tongue still. “A piece of my sleeve. I tore it off with my teeth. I had you in both hands.”']
    : ['home','Elias','“You asked if she saw the lamp.” He shifts along the step until your shoulders touch. “See that little sliver of light between the trees? That’s what she could see from the crossing.”'];
  const pages = [beat.lines[0], answer];
  if(child.said.door==='still')pages.push(['home','You','“Is that why you put two bolts on?” He turns his hand over. Even now there’s a pale line across his palm.']);
  if(child.said.door==='river')pages.push(['bell','Elias','“But the bell stayed here?” He nods. “For a year, every time the river rose, I went down to listen. I was afraid something out there had learned to ring it back.”']);
  if(child.said.firstBridge==='mine')pages.push(['home','You','The burnt match comes away black on your thumb. You draw a little door on the mountain. “So they can get out,” you tell him. Elias draws a road from it.']);
  if(child.said.firstBridge==='home')pages.push(['home','Elias','You put the match from the lower bridge across the gap between his knee and yours. He walks two fingers over it and leaves them there.']);
  if(child.said.shore==='boat')pages.push(['home','You','“Did she draw people on the ferry?” He dips a finger in the flour and puts two dots on the deck. “There. That’s us.”']);
  if(child.said.shore==='ears')pages.push(['home','Elias','“What did you hear on the beach?” “The chain.” “I heard you laugh. For a second I thought it was her.”']);
  if(child.seen?.[CHILD.findIndex(b=>b.mid==='mark')+'.0'])pages.push(['home','You','You press a thumb into the flour. “There was red brick in the wheel track.” Elias draws a little square at the end of your line. “The kiln. When the porter comes back empty, you can hear the loose boards knock.”']);
  if (child.heardStream) pages.push(['home','You','“I tried it today. On the bridge. I tapped my heel and the cricket kept singing.” Elias smiles into his sleeve. “You used to sleep through that water too.”']);
  if(child.said.evening==='hand')pages.push(['home','You','You uncurl your hand. His little finger is still hooked round yours.']);
  if(child.said.evening==='light')pages.push(['lantern','You','The moth has gone. The light is still there.']);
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
  return ['One chirp','Two chirps','Three chirps'][i]+' · '+bearing+'. '+(Math.hypot(dx,dy)<3.4?'Crouch now. Wait for green.':'Follow the lights through the grass.');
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
export function bannerMemory(c,fallback){
  if(c.said?.banner==='tuck')return 'My little fold is still there. At seven I had to tiptoe to reach it. Now the loop barely comes to my shoulder.';
  if(c.said?.banner==='loose')return 'The hem brushes my cheek. I left it loose so a stranger could spot it from the meadow. Today it brought me home.';
  return fallback;
}

export function cricketGreeting(c){
  if(!c.said?.cricket)return null;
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
  const oldBeat=c.beat;
  if(!c.v){if(c.beat>=5)c.beat++;c.v=2} /* chapter 1 gained a beat in 2.48 */
  if(c.v<3){if(c.beat>=1)c.beat++;c.v=3} /* and the crickets in 2.65 */
  if(c.v<4){if(c.beat>=11)c.beat++;c.v=4} /* chapter 2 gained the burial at first light in 2.90 */
  if(c.v<5){if(c.beat>=3){c.beat+=2;c.horse=1}c.v=5} /* and Kasumi, the mare, in 3.5: a save already past her has met her */
  if((c.v||0)<6){const inserted=CHILD.findIndex(b=>b.graves)+1,ending=CHILD.findIndex(b=>b.returnHome&&b.age===7&&b.cue==='ashes');if(c.beat>=inserted)c.beat+=ending-inserted;c.v=6}
  const b=CHILD[c.beat];
  if(b){c.ageNow=b.age||7;c.el=b.asElias?1:0}
  for(const cursor of [c.dialogue,c.practice]){
    if(cursor?.beat===oldBeat)cursor.beat=c.beat;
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
    const i=Math.min(c.i||0,b.pts.length-1);
    const hint=c.o?'It jumped! Listen, then creep closer.':b.steps[i];
    return {x:p[0]*16,y:p[1]*16,title:'Cricket '+(i+1)+' of 3',hint,verb:b.verb,r:b.r};
  }
  return {x:p[0]*16,y:p[1]*16,title:b.title||'Chapter '+(b.n||''),hint:(b.chapterDay?'Day '+b.chapterDay+' of 4 · ':'')+(b.kind==='seq'?(b.unit||'Mark')+' '+Math.min((c.i||0)+1,b.pts.length)+' of '+b.pts.length+'. ':'')+(b.legs?.[c.i||0]?.[0]||b.steps?.[c.i||0]||b.hint||''),verb:b.verb,r:b.r||1.7};
}

/* ---------- table games ---------- */
function sheet(title,who){
  document.getElementById('childGame')?.remove();
  const d=document.createElement('div');d.id='childGame';
  d.innerHTML='<div class="cg-card"><small></small><div class="cg-stage"></div><p class="cg-say"><b></b><span></span></p><div class="cg-foot"></div></div>';
  d.querySelector('small').textContent=title;document.body.appendChild(d);
  const say=(t,name=who)=>{d.querySelector('.cg-say b').textContent=name||'';d.querySelector('.cg-say span').textContent=t};
  const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;d.querySelector('.cg-foot').append(b);return b};
  const clear=()=>d.querySelector('.cg-foot').replaceChildren();
  return {d,stage:d.querySelector('.cg-stage'),say,btn,clear,close:()=>d.remove()};
}
// Only used if the full outdoor post or lamp is unavailable at the checkpoint.
function mark(api,done){
  insert('notch','Elias · The seventh mark',[
    '“Heels down. Now look straight ahead.” His thumb holds your place on the post.',
    'He blows the dust out of the cut. “Seven.”'
  ],()=>done(),{sound:api.sfx,cues:[[.45,'rustle'],[2.44,'chop']]});
}
// Two cups: the child pours tonight. Stop at the line. Too little is mean, too much is the table's.
// Keep Continue available throughout. A player who leaves before the
// answer gets no memory of hearing it, and no delayed sound next scene.
function tableThread(s,api,done){
  s.stage.replaceChildren();
  const slow=api.practiced,delay=replyStart(slow);
  let live=true,pulls=0,elapsed=0,last,returned=0;
  const go=()=>{live=false;const served=globalThis.__tea;if(served)delete served.cord;globalThis.__tea=null;s.close();done(served)};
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
      s.say(slow?'“One for wait.” He catches the other end with his little finger.':'“Once means wait. Twice means you’re safe. Try it.”');
    }else{
      button.disabled=true;button.textContent='Listening…';
      s.say(slow?'He sets the kettle down. The thread lies still.':'He takes the slack up around his finger.','');
    }
    if(!running){running=true;requestAnimationFrame(frame)}
  }
  s.btn('Continue',go);
  s.d.querySelector('.cg-say').setAttribute('aria-live','polite');
  const cord={lit:0,flex:0};
  let running=false;
  function answered(){
    s.say(slow?'“You waited.” He nudges the warm cup across to you. “I knew you would.”':'“Two back means I heard you.” He keeps the thread looped round his finger while he drinks.');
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
// Build the page after the pour. Never mutate the shared chapter script across slots.
export function supperPages(pages,age,said){
  const chip=said?.turnedCup,share=said?.sharedDaikon;
  if(!chip&&!share)return pages;
  const line=age===7
    ? (chip?'His fingers start their usual quarter turn. He stops. “Oh. You did it.” Two cups on the table. There have always been two.':pages[0][2])+
      (share?' He cuts the last slice of daikon in half. One half finds its way back to your bowl.':'')
    : (chip?'“Seven years old,” he says. “That’s how little you were when you noticed the chip.” He drinks from the smooth side.':pages[0][2])+
      (share?' Beside your cup lies a whole round of daikon. “My turn. And don’t you dare cut it in half.”':'');
  return [[pages[0][0],pages[0][1],line],...pages.slice(1)];
}
function tea(api,done){
  document.getElementById('siteBanner')?.remove();
  let turned=!!api.said?.turnedCup,shared=!!api.said?.sharedDaikon,ack=0;

  const s=sheet('Two cups','Elias');const lv=[0,0];let i=0,held=false,live=true,last=performance.now(),spills=0,shorts=0;
  s.stage.innerHTML='<div class="cg-pips mk-bar"><u></u></div>';
  const bar=s.stage.querySelector('.mk-bar u');
  s.say(api.practiced?'I left the cups where you like them. Mind my sleeve, I’ve got flour everywhere.':'To the line. His first. A cup poured short tells a guest he is not welcome; a cup poured over tells him you were not watching.');
  s.d.classList.add('teaLive');
  const draw=()=>{globalThis.__tea=live||lv[1]>0?{i,lv:[lv[0],lv[1]],held,served:!live,turned:turned||api.practiced,shared,older:api.practiced,ack}:null;
    bar.style.cssText='display:block;width:'+Math.round(Math.min(1,lv[i]||0)*100)+'%;height:3px;background:#e9e3d8'};
  const end=()=>{live=false;draw();s.clear();s.say(api.practiced?'He goes on kneading. Between turns of the dough he reaches for his cup, exactly where you set it.':spills+shorts?'He looks at the two cups a moment longer than tea deserves. “Level. Good. A wiped table is still a table.”':'He looks at the two cups a moment longer than tea deserves. “Level. First time.” It is the nearest he comes to boasting about you.');removeEventListener('pointerup',up);removeEventListener('pointercancel',up);tableThread(s,api,done)};
  const up=e=>{if(!held||!live||e.pointerId!==pouringId)return;held=false;const v=lv[i];
    if(v<.72){shorts++;s.say(['More. That is a cup for someone you want to leave.','Up to the line. The tea is not rationed.'][shorts%2])}
    else{api.sfx('ui');if(i===0){i=1;api.progress('second');s.say('Now yours. The same. Nobody at this table gets less.')}else{api.progress('served');end();return}}
    draw()};
  if(['served','tug','listening','answered'].includes(api.stage)){
    i=1;lv.fill(.8);end();return;
  }
  const lastDraw=last;let wasPouring=false;
  (function loop(now){if(!live)return;const dt=Math.min(.05,(now-last)/1000);last=now;
    if(held){lv[i]+=dt/2.6;if(lv[i]>=.93){held=false;lv[i]=0;spills++;api.sfx('deny');s.say(['Over the rim. That cup belongs to the table now. Wipe, and again.','Watch the tea, not the pot.','Slower. You have all evening and so does the kettle.'][Math.min(2,spills-1)])}}
    if(held||now===lastDraw||wasPouring)draw();wasPouring=held;requestAnimationFrame(loop)})(last);
  if(!api.practiced){
    const offer=(label,key,complete,reply)=>{
      const button=s.btn(label,()=>{
        if(!live||held||button.disabled)return;
        button.disabled=true;
        if(key==='turnedCup')turned=true;else shared=true;
        api.rememberMeal(key);
        ack=performance.now();draw();api.sfx('ui');s.say(reply);
      });
      button.disabled=complete;
    };
    offer('Turn his cup','turnedCup',turned,'You saw the chip? I’ve been catching my lip on that since before you had teeth.');
    offer('Share the daikon','sharedDaikon',shared,'The last slice? Well, pass me the knife. Fair’s fair.');
  }else if(shared)s.say('That slice beside your cup is yours. I remember who gave me the last one. Now, tea.');
  if(api.stage==='second'){
    i=1;lv[0]=.8;draw();
    s.say('Now yours. The same. Nobody at this table gets less.');
  }
  let pouringId;
  const hold=s.btn('Hold to pour',()=>{});hold.className='mk-hold';
  hold.addEventListener('pointerdown',e=>{e.preventDefault();if(live&&!held){pouringId=e.pointerId;held=true;api.sfx('rustle')}});addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
function flint(api,done){
  insert('tinder','Elias · The wayside lamp',[
    'The first spark misses. The second catches on the edge of the wick.',
    'A third. You shelter the flame until you can see the road again.'
  ],()=>done(),{sound:api.sfx,cues:[[.74,'equip'],[1.69,'equip'],[2.64,'equip'],[3.62,'bell']]});
}

export function lastEvening(child) {
  const tin=child.said?.tin==='tin';
  return {
    lines:[
      ['step','You','“Did you know the woman with the children?” He shakes his head. “What about my mother? Was she a stranger too?”'],
      ['step','Elias','“My oldest friend. She stood beside me when I opened the bridge.” He turns your hand palm up. “Flour on her hands, just like yours. She’d made dumplings for the queue.”'],
      tin
        ? ['step','Elias','“You asked about the tin.” He folds your fingers over a pinch of flour. “Seven years ago tonight, I heard that little bell through the trees.”']
        : ['step','Elias',child.said?.tin==='mother'
          ? '“You asked about the light. Seven years ago tonight I left a lamp in this window. Your mother could see it all the way from the crossing.”'
          : 'He brushes the flour from the sill. “Seven years ago tonight, I set a lamp here. Your mother could see it from the crossing.”']
    ],
    choices:[['hand','Hold his hand'],['light','Look down the road']],
    reply:{
      hand:['step','Elias','You slip your hand into his. A little flour falls between the boards. “That’s how small your hand was,” he says. “You could only hold one finger.”'],
      light:['lantern','You','A moth circles the lamp you lit. For a moment, every time it passes the glass, someone seems to be walking up the road.']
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
    {sound:api.sfx,...opts,...lessonShot(api,id,bridge)});
  const answers=[['The silver mine','mine'],['The house','home']];
  if(api.memory)answers.push(['Return']);
  if(!api.memory&&(stage?.first==='mine'||stage?.first==='home'))return crossing(stage.first);
  tell('flour',api.memory?'Five years earlier · Aozora':'Elias · On the step',[
    api.memory?'Rain on the step. For a moment you’re seven again.':'“Your mother drew this river in flour. I’d spoil it with my sleeve and she’d make me start again.”',
    '“The mine up here. Our house down here. Which crossing shall I show you first?”'
  ],crossing,{answers,duration:8});
  function crossing(first){
    if(!first)return done();
    bridge=first;
    const mine='“The night shift knocked the dust off their boots on the planks. That was how we knew they were out.”';
    const home='“At dusk I put a lamp in that window. A girl sold dumplings on the bridge. She saved me the crooked ones.”';
    const detail=api.memory?'“The rope was still tied to the post.”':api.said?.shore==='ears'?'“That chain you heard today? I held it.”':
      api.said?.shore==='boat'?'“You asked who burned her. I was there.”':'“That black hull we saw today was the last ferry.”';
    const law='“The shogun called it treason. After the war we carved a law into both ends of that bridge.”';
    const hint=first==='mine'?'“What can you cut with a chisel?” He draws a stair in the flour.':'“Think of the little one. How high can a child step?”';
    function light(){
      tell('homeLight','Every road',api.memory?[
        '“Two people came too late for the bridge. How did they get home?”',hint,'Thunder brings you back to the step. The red thread is still tight.'
      ]:['“Your mother stood in the window with my lamp. I could see her laughing.”',law,'You know the words. “Every road must carry a stranger home.”'],
        ()=>done(first),{duration:10,exit:api.memory?'Back to the storm':'Look up at Elias'});
    }
    function toll(){
      tell('toll','Eleven winters',[
        '“Sixty winters the lords fought over this bridge. A coin a head to cross.”',
        '“I came here on a trading ship. Became the shogun’s archmage. For eleven winters I stood here taking the money.”',
        '“A mother. Two children. One coin. She put it in my hand and asked which child it would buy.”'
      ],light,{exit:'Lift the bar',duration:13});
    }
    function ferry(){
      tell('ferry','The last ferry',[
        '“Then the knocks came from underneath. The miners had dug into another world. Shades came up behind them.”',
        '“We burned the upper bridge.” '+detail,
        '“Our own men burned the ferry. We thought the shades couldn’t follow us across water.”'
      ],toll,{exit:'“What about the people?”',duration:12});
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
    '“Find the hinges. One at the elbow, one at the wrist.” Elias lays the splint across both.',
    '“Fold the linen. Hold it steady.” He waits with you until the cloth stays dry.',
    '“Loosen that last knot. I tied one too tight once. Your mother made me show her my hands after every knot.”'
  ],()=>done(),{sound:api.sfx,...lessonShot(api,'splint'),duration:11,exit:'Put away the splint'});
}
function measure(api,done){
  insert('span','Elias · The south meadow',[
    '“Thumb to little finger. One span. Hold the knot while you draw out the next.”',
    '“Close your eyes.” You count the knots with your thumb. “Three.”',
    '“Good. Now you can measure in the dark.”'
  ],()=>done(),{sound:api.sfx,...lessonShot(api,'span'),duration:8,exit:'Coil the cord',cues:[[1,'cord'],[2,'cord'],[3,'cord']]});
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
