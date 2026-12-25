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
  {cue:'hearth',kind:'game',game:'measure',age:10,hour:.5,elias:[436.2,249.2],to:MEADOW,r:2,verb:'Measure',title:'Measures · The south meadow',hint:'Elias is pacing out the south meadow, a long walk down the road. Knot the thread at each span.',after:'Ten winters. We will cut the mark on the post when we get home.'},
  {cue:'lamp',kind:'walk',age:11,hour:.6,elias:[439.7,203.4],to:DOOR,r:1.8,verb:'Hang the bell',title:'The bell above the door',hint:'Carry the brass bell to the cottage door.',
    lines:[['bell','The brass bell','Elias hangs the bell from your blanket above the door. “It rings when the ground begins to open under this house.”'],
      ['bell','Elias','“If it ever rings, take the north window and run to the birches. Do not come back for me. Show me. I will count to six.”']]},
  {cue:'breach',kind:'run',drill:6,age:11,hour:.6,at:DOOR,elias:[439.7,203.4],to:LAMP,r:1.7,title:'Run to the birches',hint:'Run south to the lamp before Elias reaches six.'},
  {cue:'hearth',kind:'scene',age:11,hour:.62,elias:[439.7,203.4],lines:[
    ['measure','Eleven winters','Hunting, mending, sums, the old wars. Eleven marks on the red post. Halfway through supper, you catch yourself counting under your breath. Across the table, Elias mouths “six.”']]},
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
  if(child.said.door==='river')pages.push(['bell','Elias','“For a year after that, every time the river rose, I went out to listen. Just in case the bell was coming back.”']);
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
// The seventh mark: stand against the post and hold still while the knife comes down. You may try your toes. Once.
function mark(api,done){
  const s=sheet('The seventh mark','Elias');let k=0,held=false,toes=0,live=true,cut=false,last=performance.now(),slips=0;
  const ys=[150,139,129,120,112,105],head=96;
  s.stage.innerHTML='<svg class="mk" viewBox="10 0 230 190"><rect x="118" y="6" width="26" height="180" fill="#5a1d1a"/><rect x="118" y="6" width="5" height="180" fill="#742823"/><rect x="100" y="182" width="62" height="6" fill="#2a2019"/>'+
    ys.map((y,i)=>'<path d="M118 '+y+'h14" stroke="#e9e3d8" stroke-width="2"/><text x="108" y="'+(y+3.5)+'" class="mk-n">'+(i+1)+'</text>').join('')+
    '<path class="mk-new" d="M118 '+head+'h16" stroke="#fff" stroke-width="2.6" opacity="0"/><path class="mk-thread" d="M134 '+ys[5]+'V'+head+'" stroke="#fff" stroke-width="1.4" opacity="0"/>'+
    '<g class="mk-kid"><circle cx="166" cy="'+(head+13)+'" r="12" fill="#cfc8bc"/><path d="M154 '+(head+27)+'q12 -7 24 0v61h-24z" fill="#3a2f45"/><path d="M158 '+(head+88)+'v-4h7v4zm10 0v-4h7v4z" fill="#1a1620"/></g>'+
    '<g class="mk-knife"><path d="M60 0h58" stroke="#e9e3d8" stroke-width="1.6"/><path d="M60 -3l-16 3 16 3z" fill="#e9e3d8"/><rect x="26" y="-2.5" width="20" height="5" fill="#2a2019"/></g></svg><div class="cg-pips mk-bar"><u></u></div>';
  const kid=s.stage.querySelector('.mk-kid'),knife=s.stage.querySelector('.mk-knife'),bar=s.stage.querySelector('.mk-bar u');
  s.say('Heels to the wood. Chin level. Hold still until the knife is level with the top of your head.');
  const draw=()=>{knife.setAttribute('transform','translate(0 '+(40+(head-(toes?7:0)-40)*Math.min(1,k))+')');kid.setAttribute('transform','translate('+(held||cut?0:Math.sin(performance.now()/170)*1.6)+' '+(toes?-7:0)+')');bar.style.cssText='display:block;width:'+Math.round(Math.min(1,k)*100)+'%;height:3px;background:#e9e3d8'};
  const finish=()=>{cut=true;live=false;api.sfx('chop');s.stage.querySelector('.mk-new').setAttribute('opacity',1);s.stage.querySelector('.mk-thread').setAttribute('opacity',1);knife.setAttribute('opacity',.25);
    s.say('The knife bites. “Seven.” He blows the dust out of the cut.');s.clear();s.btn('Continue',()=>{s.close();done()})};
  (function loop(now){if(!live)return;const dt=Math.min(.05,(now-last)/1000);last=now;
    if(held&&!toes){k+=dt/2.1;if(k>=1){k=1;draw();finish();return}}
    draw();requestAnimationFrame(loop)})(last);
  const hold=s.btn('Hold still',()=>{});hold.className='mk-hold';
  let owner=null;
  hold.addEventListener('pointerdown',e=>{
    e.preventDefault();
    if(cut||held||e.button!==0)return;
    if(toes){s.say('Heels. Down. I can wait longer than you can stand like that.');return}
    owner=e.pointerId;
    hold.setPointerCapture(owner);
    held=true;api.sfx('rustle');
  });
  const up=e=>{
    if(!held||cut||owner!==e.pointerId)return;
    held=false;owner=null;
    if(k>0&&!slips++)s.say('Take a breath. I’ll keep my thumb right here.');
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])hold.addEventListener(type,up);
  const tip=s.btn('Stand on your toes',()=>{if(cut||held)return;toes=1;api.sfx('ui');tip.remove();
    s.say('“No, you may not stand on your toes. This post has been honest for six years and I will not have it lied to tonight.”');setTimeout(()=>{toes=0},2600)});
  tip.className='mk-toes';
}
// Strike the flint as the ring closes on the wick. Three sparks.
// Two cups: the child pours tonight. Stop at the line. Too little is mean, too much is the table's.
// Keep Continue available throughout. A player who leaves before the
// answer gets no memory of hearing it, and no delayed sound next scene.
function tableThread(s,api,done){
  const slow=api.practiced,delay=replyStart(slow);
  let live=true,pulls=0,elapsed=0,last,returned=0;
  const go=()=>{live=false;const served=globalThis.__tea;globalThis.__tea=null;s.close();done(served)};
  const button=s.btn('Tug the thread',()=>{
    if(pulls===2){pulls=0;returned=0}
    pulls++;elapsed=0;last=performance.now();
    api.sfx('cord');
    if(!line){
      s.stage.innerHTML=`<svg viewBox="0 0 280 38" height="38" width="100%" aria-hidden="true">
       <path d="M9 10Q140 46 271 10" fill="none" stroke="#dd6060" stroke-width="2.6"/>
       <g fill="#ebd5ac"><circle cx="9" cy="10" r="4"/><circle cx="271" cy="10" r="4"/></g>
       <g fill="#654043" stroke="#f6d9ae"><circle cx="130" cy="28" r="3"/><circle cx="150" cy="28" r="3"/></g></svg>`;
      line=s.stage.querySelector('path');
      knots=s.stage.querySelectorAll('g:last-child circle');
      s.d.querySelector('.cg-say').setAttribute('aria-live','polite');
    }
    for(const k of knots)k.removeAttribute('fill');
    if(pulls===1){
      button.textContent='Tug again';
      s.say(slow?'“One for wait.” He catches the other end with his little finger.':'“Once means wait. Twice means you’re safe. Try it.”');
    }else{
      button.disabled=true;button.textContent='Listening…';
      s.say(slow?'He sets the kettle down. The thread lies still.':'He takes the slack up around his finger.','');
    }
    if(!running){running=true;requestAnimationFrame(frame)}
  });
  s.btn('Continue',go);
  let line,knots,running=false;
  function frame(now){
    if(!live||!s.d.isConnected)return;
    elapsed+=Math.min(.1,(now-last)/1000);last=now;
    const age=elapsed-delay;
    if(pulls===2&&returned<2&&age>=returned*replyGap){
      api.sfx(returned?'threadEcho':'threadReply');
      knots[returned++].setAttribute('fill','#ffdd83');
      if(returned===2){
        api.remember?.();
        s.say(slow?'“You waited.” He nudges the warm cup across to you. “I knew you would.”':'“Two back means I heard you.” He keeps the thread looped round his finger while he drinks.');
        button.textContent='Once more';button.disabled=false;
      }
    }
    if(!api.gentle){
      const flex=tension(elapsed)+(pulls===2?tension(age)+tension(age-replyGap):0);
      line.setAttribute('d',`M9 10Q140 ${46-34*flex} 271 10`);
      for(const k of knots)k.setAttribute('cy',28-17*flex);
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
  const cup=(x,n)=>'<g transform="translate('+x+' 0)"><clipPath id="tc'+n+'"><path d="M6 62h58l-7 60h-44z"/></clipPath><rect class="tea-fill" data-n="'+n+'" x="0" y="122" width="70" height="0" fill="#7d8f5a" clip-path="url(#tc'+n+')"/><path d="M6 62h58l-7 60h-44z" fill="none" stroke="#e9e3d8" stroke-width="2"/><path d="M11 74h48" stroke="#d98ab8" stroke-width="1.2" stroke-dasharray="3 3"/><text x="35" y="140" class="mk-n">'+(n?'Yours':'His')+'</text></g>';
  s.stage.innerHTML='<svg class="mk" viewBox="0 0 250 150">'+cup(40,0)+cup(140,1)+'<g class="tea-pot"><path d="M0 0q16 -16 34 -6l14 -10 3 4-12 14q2 14 -8 20h-24q-10 -8 -7 -22z" fill="#2a2630" stroke="#a8a29b" stroke-width="1.2"/><path class="tea-stream" d="M46 -8q8 4 8 18v40" fill="none" stroke="#7d8f5a" stroke-width="2.4" opacity="0"/></g></svg><div class="cg-pips mk-bar"><u></u></div>';
  const fills=[...s.stage.querySelectorAll('.tea-fill')],pot=s.stage.querySelector('.tea-pot'),stream=s.stage.querySelector('.tea-stream'),bar=s.stage.querySelector('.mk-bar u');
  s.say(api.practiced?'I left the cups where you like them. Mind my sleeve, I’ve got flour everywhere.':'To the line. His first. A cup poured short tells a guest he is not welcome; a cup poured over tells him you were not watching.');
  s.d.classList.add('teaLive');
  const draw=()=>{globalThis.__tea=live||lv[1]>0?{i,lv:[lv[0],lv[1]],held,served:!live,turned:turned||api.practiced,shared,older:api.practiced,ack}:null;fills.forEach((f,n)=>{const h=60*Math.min(1,lv[n]);f.setAttribute('y',122-h);f.setAttribute('height',h)});
    pot.setAttribute('transform','translate('+(i?111:11)+' 22) rotate('+(held?16:0)+' 20 10)');stream.setAttribute('opacity',held?1:0);
    bar.style.cssText='display:block;width:'+Math.round(Math.min(1,lv[i]||0)*100)+'%;height:3px;background:#e9e3d8'};
  const end=()=>{live=false;draw();s.clear();s.say(api.practiced?'He goes on kneading. Between turns of the dough he reaches for his cup, exactly where you set it.':spills+shorts?'He looks at the two cups a moment longer than tea deserves. “Level. Good. A wiped table is still a table.”':'He looks at the two cups a moment longer than tea deserves. “Level. First time.” It is the nearest he comes to boasting about you.');removeEventListener('pointerup',up);removeEventListener('pointercancel',up);tableThread(s,api,done)};
  const up=e=>{if(!held||!live||e.pointerId!==pouringId)return;held=false;const v=lv[i];
    if(v<.72){shorts++;s.say(['More. That is a cup for someone you want to leave.','Up to the line. The tea is not rationed.'][shorts%2])}
    else{api.sfx('ui');if(i===0){i=1;s.say('Now yours. The same. Nobody at this table gets less.')}else end()}
    draw()};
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
  let pouringId;
  const hold=s.btn('Hold to pour',()=>{});hold.className='mk-hold';
  hold.addEventListener('pointerdown',e=>{e.preventDefault();if(live&&!held){pouringId=e.pointerId;held=true;api.sfx('rustle')}});addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
function flint(api,done){
  const s=sheet('Light the lamp','Elias');let hits=0,t=0,live=true,last=performance.now();
  s.stage.innerHTML='<div class="fl"><i class="fl-wick"></i><i class="fl-ring"></i><i class="fl-glow"></i></div><div class="cg-pips"><u></u><u></u><u></u></div>';
  const ring=s.stage.querySelector('.fl-ring'),glow=s.stage.querySelector('.fl-glow'),pips=s.stage.querySelectorAll('u');
  s.say('Hold the steel low. Strike when the ring closes on the wick.');
  const size=()=>1-(t%1.5)/1.5; /* 1 → 0 every 1.5 s */
  (function loop(now){if(!live)return;t+=Math.min(.05,(now-last)/1000)*(1+hits*.22);last=now;ring.style.transform='translate(-50%,-50%) scale('+(.28+size()*1.5)+')';requestAnimationFrame(loop)})(last);
  s.btn('Strike',()=>{
    const v=size();
    if(v<.2){pips[hits].className='on';hits++;api.sfx('equip');glow.style.opacity=hits/3;s.say(['A spark. Again.','It caught the edge. Once more.','There it goes.'][hits-1]);
      if(hits===3){live=false;s.clear();api.sfx('bell');s.btn('Continue',()=>{s.close();done()})}}
    else{api.sfx('deny');s.say(v>.6?'Too early. Wait for the ring.':'Close. A breath later.')}
  });
}
// The flour map: trace the river, lay two matches, burn the mine bridge.
export function lastEvening(child) {
  const tin=child.said?.tin==='tin';
  return {
    lines:[
      ['step','You','“Did you know the woman with the children?” He shakes his head. “What about my mother? Was she a stranger too?”'],
      ['step','Elias','“My oldest friend. She stood beside me when I opened the bridge.” He turns your hand palm up. “Flour on her hands, just like yours. She’d made dumplings for the queue.”'],
      tin
        ? ['step','Elias','“You asked about the tin.” He folds your fingers over a pinch of flour. “Seven years ago tonight, I heard that little bell through the trees.”']
        : ['step','Elias','“You asked about the light. Seven years ago tonight I left a lamp in this window. Your mother could see it all the way from the crossing.”']
    ],
    choices:[['hand','Hold his hand'],['light','Look down the road']],
    reply:{
      hand:['step','Elias','You slip your hand into his. A little flour falls between the boards. “That’s how small your hand was,” he says. “You could only hold one finger.”'],
      light:['lantern','You','A moth circles the lamp you lit. For a moment, every time it passes the glass, someone seems to be walking up the road.']
    },
    last:['far','Elias','“Your father was there too. And you, tucked inside your mother’s coat.” He draws a breath. “I’ll tell you what I saw.”']
  };
}

// Flour pressed into ridges with the edge of a spoon. Keep the river corridor clear.
function flourRelief(){
  const grove=(x,y,count)=>Array.from({length:count},(_,i)=>
    '<use href="#cedar" transform="translate('+(x+(i%4)*8+Math.sin(i)*3)+' '+(y+Math.floor(i/4)*8+3*Math.cos(i*4))+') scale('+(.7+.26*Math.sin(i*7))+')"/>').join('');
  return `<g pointer-events="none">
    <defs>
      <linearGradient id="washi" x2=".3" y2="1">
        <stop stop-color="#fff4d9"/><stop offset="1" stop-color="#d6bc91"/>
      </linearGradient>
      <g id="cedar" stroke="#344a40" stroke-width=".85" stroke-linejoin="round">
        <path d="M0 0v-9M0-16l-4 8 2-1-4 6 6-1 5 1-4-6 2 1Z" fill="#617761"/>
        <path d="M0-15v10l-4 1 3-4-2 1Z" fill="#a7ad78" stroke="none"/>
      </g>
      <g id="ridge" stroke="#7d6247" stroke-width="1" stroke-linejoin="round">
        <path d="M-27 0L-13-14-9-15 0-31 8-19 12-16 24 0" fill="#bda37d"/>
        <path d="M-26 0L-13-14-9-15 0-31-3-13-9-5-7-11Z" fill="#f8e9c6" stroke="none"/>
        <path d="M-9-16L0-31 9-18 3-20 1-16-3-20Z" fill="#fff9eb" stroke="none"/>
        <path d="M3-14l6 9M6-14l7 10M11-12l6 9M-12-10l-6 7" fill="none" stroke-width=".7"/>
      </g>
      <clipPath id="basin"><path d="M21 105Q38 38 119 28Q179 11 239 53Q289 93 263 141Q240 194 146 199Q31 188 21 105Z"/></clipPath>
    </defs>
    <g clip-path="url(#basin)">
      <rect width="300" height="210" fill="url(#washi)"/>
      <g stroke="#976e46" fill="none" opacity=".35" stroke-width=".6">
        ${Array.from({length:8},(_,i)=>'<path transform="translate(0 '+i*4+')" d="M0 79Q43 42 69 88T111 140Q154 137 180 172T222 199 M73 13Q87 66 123 64T191 87Q238 123 284 69"/>').join('')}
      </g>
      <use href="#ridge" x="75" y="60"/><use href="#ridge" x="103" y="54"/>
      <use href="#ridge" x="165" y="53"/><use href="#ridge" x="191" y="61"/>
      ${grove(42,103,12)}${grove(89,153,9)}${grove(152,94,8)}${grove(240,116,6)}
      <path d="M102 199Q122 162 158 177Q194 198 221 158T275 117V210H109Z" fill="#7fa6a6"/>
      <path d="M125 185q14-10 33 0m-23 5q12-6 27 1m59-17q12-19 33-28" fill="none" stroke="#f9ead0"/>
    </g>
    <g fill="#58391f" text-anchor="middle" paint-order="stroke" stroke="#f6e5c4" stroke-width="3" font-family="Georgia,serif" font-size="11" font-style="italic">
      <text x="139" y="74">Silver mine</text><text x="216" y="97">Home</text>
    </g>
    <text x="149" y="158" text-anchor="middle" fill="#765133" paint-order="stroke" stroke="#edd7ac" stroke-width="3" font-family="Georgia" font-size="9" letter-spacing="1.5">AOZORA</text>
  </g>`;
}

function map(api,done){
  const s=sheet('The cottage step','Elias');
  let step='river',firstBridge;
  const heading=t=>{s.d.querySelector('small').textContent=t};
  heading(api.memory?'Five years earlier · Aozora':'The cottage step · Aozora');
  if(api.memory){
    const back=document.createElement('button');
    back.className='fm-back';back.textContent='Return';
    back.onclick=()=>{s.close();done()};
    s.d.querySelector('.cg-card').append(back);
  }
  s.d.classList.add('flourBoard');
  s.d.querySelector('.cg-say').setAttribute('aria-live','polite');
  /* a real board: dark cedar with its grain, a ragged spill of rice flour, and the river as a groove a finger leaves in it */
  const rnd=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(7919);
  const speck=Array.from({length:54},()=>{const a=rnd()*6.283,r=.72+rnd()*.42;return '<circle cx="'+(150+Math.cos(a)*132*r).toFixed(1)+'" cy="'+(112+Math.sin(a)*92*r).toFixed(1)+'" r="'+(.6+rnd()*1.5).toFixed(1)+'" fill="#efe9df" opacity="'+(.25+rnd()*.5).toFixed(2)+'"/>'}).join('');
  const grain=Array.from({length:9},(_,k)=>{const y=14+k*24+rnd()*8;return '<path d="M0 '+y.toFixed(0)+'C80 '+(y+rnd()*8-4).toFixed(0)+' 190 '+(y+rnd()*10-5).toFixed(0)+' 300 '+(y+rnd()*6-3).toFixed(0)+'" fill="none" stroke="#1c130d" stroke-width="'+(1+rnd()*1.6).toFixed(1)+'" opacity=".5"/>'}).join('');
  const D='M36 44C96 70 96 120 150 124S214 170 268 184';
  const match='<rect x="-26" y="-9" width="52" height="18" rx="9" fill="none" stroke="#8a7a66" stroke-dasharray="3 4"/><rect class="m" x="-21" y="-1" width="44" height="5" rx="2" fill="#000" opacity=".22"/><rect class="m st" x="-22" y="-2.5" width="44" height="5" rx="1.5" fill="#c9a26b"/><circle class="m hd" cx="22" cy="0" r="4.2" fill="#b0413a"/><path class="smoke" d="M22 -4C16 -16 30 -22 22 -36S30 -52 24 -64" fill="none" stroke="#d8d2c8" stroke-width="3" stroke-linecap="round" opacity="0"/>';
  s.stage.innerHTML='<svg class="fm" viewBox="0 0 300 220"><defs><filter id="fmRag" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16"/></filter><filter id="fmSoft"><feGaussianBlur stdDeviation="1.2"/></filter>'+
    '<linearGradient id="fmWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a281c"/><stop offset=".5" stop-color="#2e2017"/><stop offset="1" stop-color="#3b2a1e"/></linearGradient></defs>'+
    '<rect width="300" height="220" fill="url(#fmWood)"/>'+grain+'<rect x="1.5" y="1.5" width="297" height="217" fill="none" stroke="#150e09" stroke-width="3"/>'+
    '<ellipse cx="153" cy="116" rx="134" ry="94" fill="#000" opacity=".28" filter="url(#fmSoft)"/><ellipse cx="150" cy="112" rx="130" ry="90" fill="#ece5da" filter="url(#fmRag)"/><ellipse cx="140" cy="100" rx="96" ry="60" fill="#f6f1e8" opacity=".55" filter="url(#fmRag)"/>'+speck+
    '<g fill="none" stroke="#8f8474" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"><path d="M18 40l9-15 8 12 7-11 8 13"/><path d="M236 196q6-5 12 0t12 0 12 0"/><path d="M246 205q6-5 12 0t12 0"/></g>'+
    flourRelief()+
    '<path class="fm-guide" d="'+D+'" fill="none" stroke="#885029" stroke-width="2.6" stroke-dasharray="3 7"/>'+
    '<path class="fm-river" d="'+D+'" fill="none" stroke="#b3a898" stroke-width="15" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'+
    '<path class="fm-river" d="'+D+'" fill="none" stroke="#3a2a1e" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'+
    '<path class="fm-river" d="'+D+'" fill="none" stroke="#5f86a8" stroke-width="5.5" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'+
    '<g class="fm-b" data-b="mine" transform="translate(92 92) rotate(-58)">'+match+'</g>'+
    '<g class="fm-b" data-b="home" transform="translate(206 152) rotate(-50)">'+match+'</g>'+
    '</svg>';
  const board=s.stage.querySelector('svg');
  board.insertAdjacentHTML('beforeend',`
    <g pointer-events="none">
      <g class="valley" stroke="#624631" stroke-width="1.5" stroke-linejoin="round">
        <path d="M99 80L112 58H132M220 135L229 104M181 180L167 164" stroke-dasharray="2 3" fill="none"/>
        <path d="M112 59l18-27 11 14 9-11 17 24Z" fill="#918576"/>
        <path d="M123 43l7-11 8 10-7-2-3 5Z" fill="#fff6da" stroke="none"/>
        <path d="M142 46l8-11 7 10-6-2-3 4Z" fill="#fff6da" stroke="none"/>
        <path d="M130 59v-6a7 7 0 0 1 14 0v6Z" fill="#38292a"/>
        <path d="M207 84v-14h25v14Z" fill="#c29761"/>
        <path d="M199 71q8-2 15-13h10q5 10 15 13l-6 2h-28Z" fill="#783f34"/>
        <path d="M215 84v-9h6v9" fill="#35242b"/>
        <path d="M203 85h32M210 73v11m18-11v11M208 67h22M214 62h10" fill="none" stroke-width="1"/>
        <use href="#cedar" x="194" y="84"/><use href="#cedar" x="242" y="86"/>
        <g class="window">
          <circle cx="218" cy="78" r="20" fill="#ffbd49" opacity=".35" stroke="none"/>
          <path d="M215 84v-9h6v9" fill="#ffef95"/>
        </g>
        <path class="rift" d="M137 55l-12 6-8 -3-12 14" fill="none" stroke="#67213a" stroke-width="3"/>
      </g>
      <g class="boat" transform="translate(251 171)">
        <path d="M-14 -5h28L7 3H-8Z" fill="#935433" stroke="#3c2420"/>
        <path d="M-2 -5v-19l13 16H-2" fill="#fff0be" stroke="#563428" stroke-width="2"/>
        <path class="flame" d="M-10 -4q-5-5 1-15l3 6 4-14 5 16 7-6-2 13Z" fill="#ec8422" stroke="#bf3921"/>
      </g>
      <circle class="finger" cx="36" cy="44" r="8" fill="#e8b95e" stroke="#6a3d25" stroke-width="2"/>
    </g>
    <g class="crossing" transform="translate(206 152) rotate(-50)" pointer-events="none">
      <g class="travellers" fill="#241a21" stroke="#fff2cd" stroke-width="1.3">
        <circle cx="-53" r="3"/><circle cx="-42" r="5"/><circle cx="-31" r="3"/>
      </g>
      <path class="barrier" d="M-13 -12v24" stroke="#a62824" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g class="latePair" fill="#38222a" stroke="#fff0c7" stroke-width="1.2" pointer-events="none">
      <ellipse cx="220" cy="177" rx="3" ry="4.5"/>
      <ellipse cx="229" cy="181" rx="3" ry="4.5"/>
      <path class="tideSteps" d="M225 168h6v-6h6v-6h6v-6h6" fill="none" stroke="#72452a" stroke-width="2"/>
    </g>
    <circle class="target ferryTarget" cx="251" cy="161" r="25"/>
    <circle class="target lampTarget" cx="219" cy="74" r="26"/>`);
  for(const bridge of board.querySelectorAll('.fm-b')){
    bridge.insertAdjacentHTML('afterbegin','<rect x="-29" y="-27" width="58" height="54" fill="transparent"/>');
  }
  function turn(text,label,next){
    s.clear();s.say(text);s.btn(label,next);
  }
  const svg=board,river=svg.querySelectorAll('.fm-river'),finger=svg.querySelector('.finger');
  const path=river[0],length=path.getTotalLength();
  const trail=Array.from({length:101},(_,i)=>path.getPointAtLength(i*length/100));
  let progress=0,down=null;
  function lay(){
    step='bridges';s.clear();api.sfx('ui');
    svg.classList.add('lay','named');
    heading('Two bridges · Aozora');
    s.say('“Up here, the silver mine. Down here, the house where I kept watch. Which shall we visit first?” Tap either dotted crossing to lay a match.');
  }
  function trace(e){
    if(step!=='river'||e.pointerId!==down)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    let best=29;
    // Search only ahead of the fingertip. Lifting a finger preserves the furrow.
    const end=Math.min(100,progress+30);
    for(let i=progress;i<=end;i++){
      const d=Math.hypot(p.x-trail[i].x,p.y-trail[i].y);
      if(d<best){best=d;progress=i}
    }
    if(progress>=95)progress=100;
    for(const r of river)r.style.strokeDashoffset=100-progress;
    finger.setAttribute('cx',trail[progress].x);
    finger.setAttribute('cy',trail[progress].y);
    if(progress===100)lay();
    else if(progress>=55&&!svg.classList.contains('downstream')){
      svg.classList.add('downstream');
      api.sfx('brook');
      s.say('“There. See the bend? That’s where I could first see our roof from the road.” Follow the water to the sea.');
      assist.textContent='Finish together';
    }
  }
  svg.addEventListener('pointerdown',e=>{
    if(step!=='river'||down!==null)return;
    down=e.pointerId;svg.setPointerCapture(down);trace(e);
  });
  svg.addEventListener('pointermove',trace);
  const lift=e=>{if(e.pointerId===down)down=null};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(event,lift);
  if(api.memory)s.say('Rain on the step. For a moment you’re seven again, the flour board across your knees. “Start with the river,” Elias says. Trace the bead down to the sea.','The cottage step');
  else s.say('“Your mother drew this river in flour. I’d spoil it with my sleeve and she’d make me start again.” Trace the gold bead down to the sea.','On the step');
  const assist=s.btn('Draw with Elias',()=>{
    for(const r of river)r.style.strokeDashoffset=0;
    lay();
  });
  function openGate(){
    if(step!=='gate')return;
    step='cross';board.classList.add('opened','chooseLamp');api.sfx('latch');
    heading('The last crossing');
    turn('The bar lifts. The little one hangs back. “It was dark on our bank,” Elias says. “Show them where to come.” Tap the house.','Light the window',light);
  }
  function light(){
    if(step!=='cross')return;
    step='safe';board.classList.remove('chooseLamp');
    board.classList.add('lit');api.sfx('bell');
    if(api.memory){
      board.classList.add('showPair');
      turn('All three cross. Elias sets two more grains beside the burnt ferry. “These two were too late for the bridge. How did they get home?”','“Did somebody carry them?”',()=>{
        board.classList.add('showSteps');
        const hint=firstBridge==='mine'?'“Think of the miners. What can you cut with a chisel?” He draws a little stair in the flour.':'“Think of the little one.” He walks two fingers along the shore. “How high can a child step?”';
        turn(hint+' Thunder brings you back to the doorstep. The red thread is still tight.','Back to the storm',()=>{s.close();done(firstBridge)});
      });
      return;
    }
    turn('Three grains of rice cross the match. He counts them twice. “Your mother stood in the window with my lamp. I could see her laughing.”','“Did they punish you?”',()=>{
      turn('“The shogun called it treason. After the war we carved a law into both ends of that bridge.” You know the words. “Every road must carry a stranger home.”','Look up at Elias',()=>{
        s.close();done(firstBridge);
      });
    });
  }
  function ferry(){
    if(step!=='ferry')return;
    board.classList.remove('chooseBoat');
    step='toll';board.classList.add('scorched');api.sfx('rustle');
    const detail=api.memory?'“Our own men burned the ferry. The rope was still tied to the post.”':api.said?.shore==='ears'?'“That chain you heard today? I held it while they tied her up.”':
      api.said?.shore==='boat'?'“You asked who burned her. Our own men. I was there.”':'“That black hull we saw today was the last ferry. Our own men burned her.”';
    turn(detail+' “We thought the shades couldn’t follow us across water.”','“What about the people?”',()=>{
      board.classList.add('waiting');heading('The toll · Eleven winters');
      turn('“The lords fought sixty winters over this bridge. A coin a head to cross.” He sets down three grains of rice. “A mother. Two children. One coin.”','“Which side were you on?”',()=>{
        turn('He lays a finger across the match. “I came here on a trading ship. I became the shogun’s archmage. For eleven winters I stood right here, taking the money.”','“Did she pay?”',()=>{
          step='gate';
          turn('“She put the coin in my hand and asked which child it would buy.” His finger trembles. “Here. Help me lift it.”','Open the crossing',openGate);
        });
      });
    });
  }
  svg.querySelector('.ferryTarget').addEventListener('click',ferry);
  svg.querySelector('.lampTarget').addEventListener('click',light);
  for(const g of svg.querySelectorAll('.fm-b'))g.addEventListener('click',()=>{
    const key=g.dataset.b,mine=key==='mine';
    if(step==='gate'&&!mine)return openGate();
    if(step==='bridges'&&!g.classList.contains('laid')){
      g.classList.add('laid');api.sfx('equip');
      const memory=mine?'“At dawn the miners knocked on the planks with their boots. That was how we knew the night shift was out.”':
        '“At dusk I put a lamp in that window. A girl sold dumplings on the bridge. She always saved me the crooked ones.”';
      if(!firstBridge){
        firstBridge=key;
        s.say(memory+(mine?' Lay the lower bridge by the house.':' Lay the upper bridge by the mine.'));
      }else{
        step='story';
        turn(memory,'“What changed?”',()=>{
          step='mine';s.clear();board.classList.add('broken');api.sfx('rustle');
          heading('The first war');
          s.say('“One morning the knocking came from under the bridge. The miners had dug into another world. Shades came up behind them.” Tap the bridge the miners burned as they fled.');
        });
      }
      return;
    }
    if(step!=='mine')return;
    if(!mine){api.sfx('deny');s.say('“That one still stands. Follow the river uphill to the silver mine.”');return}
    step='ferry';board.classList.add('chooseBoat');g.classList.add('burnt');api.sfx('rustle');
    if(api.memory)return turn('The match blackens. “There’s still a boat,” you say. Elias draws a sail with the burnt end. “There was.” Tap the boat.','Follow the ferry',ferry);
    turn('The upper match curls black. You draw a boat where the river meets the sea. “They could still take the ferry. We saw it today.” Tap the boat.','Follow the ferry',ferry);
  });
}
// Each plate changes under the player's hand. The text controls mirror the drawing.
function anatomy(api,done){
  const s=sheet('Anatomy · The broken arm','Elias');
  s.d.classList.add('armBook');
  s.d.querySelector('.cg-say').setAttribute('aria-live','polite');
  s.stage.innerHTML=`<svg class="an" viewBox="0 0 340 196" role="group" aria-label="Elias’s illustrated practice arm">
    <defs>
      <linearGradient id="paper" x2=".25" y2="1"><stop stop-color="#fff3d4"/><stop offset="1" stop-color="#d6bc8e"/></linearGradient>
      <linearGradient id="skin" x2="0" y2="1"><stop stop-color="#efc9a0"/><stop offset=".53" stop-color="#dca575"/><stop offset="1" stop-color="#ad704e"/></linearGradient>
      <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#694632" stroke-width=".7"/></pattern>
      <pattern id="weave" width="10" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L5 0 10 9ZM5 0V6L0 9M5 6L10 9" stroke="#bcad85" fill="none" stroke-width=".55"/></pattern>
    </defs>
    <rect width="340" height="196" fill="url(#paper)"/>
    <path d="M8 37H332M8 161H332" stroke="#886547" stroke-width=".7"/>
    <g fill="#633f27" font-family="Georgia,serif">
      <text x="16" y="25" font-size="15" font-style="italic" class="caption"/>
      <text x="322" y="24" text-anchor="end" font-size="10" letter-spacing="1.4">ELIAS · IV</text>
      <text class="note" x="170" y="182" font-size="12" text-anchor="middle"/>
    </g>
    <g stroke="#65422f" stroke-width="1.4" stroke-linejoin="round">
      <path class="limb" fill="url(#skin)" d="M0 64Q40 56 82 72C112 60 158 73 180 78L224 84Q244 81 256 69L269 55Q276 51 278 57Q279 63 269 76L294 74L315 75Q322 79 316 83L290 86L325 88Q332 92 325 96L289 97L319 101Q326 106 319 109L286 107L306 114Q312 120 305 122L278 117Q253 119 227 112C174 117 126 132 84 123Q68 131 0 129Z"/>
      <path d="M0 112Q58 122 81 116Q120 124 165 115L225 108Q253 114 273 112L305 121L280 117Q256 120 227 112C174 117 126 132 84 123Q68 131 0 129Z" fill="url(#hatch)" stroke="none" opacity=".7"/>
      <path d="M71 77Q84 93 74 110M80 75Q92 91 84 99M96 80Q132 74 188 89M107 110Q149 116 210 105M223 86Q230 92 224 108M230 87Q235 94 231 106M268 76Q246 81 245 101M255 91L272 109M282 82L280 99M302 89v5M300 102v4M301 76v5" fill="none" stroke="#985c3b" stroke-width=".9"/>
      <path d="M0 51L48 63Q36 94 43 140L0 147" fill="#294747"/>
      <path d="M0 51L48 63Q36 94 43 140L0 147" fill="url(#weave)"/>
      <path d="M43 60Q30 94 37 141L50 138Q43 97 55 64Z" fill="#ba854b"/>
      <g class="bones" fill="#fff1cc" stroke="#866343">
        <path d="M50 90L70 89Q84 79 89 92L87 103Q80 113 70 101L50 102Z"/>
        <path d="M92 85Q99 78 106 86L152 89L156 94L151 98L106 94Q94 99 92 85ZM158 89L208 91Q225 83 222 98L161 98L165 94Z"/>
        <path d="M91 101Q98 95 105 102L208 101Q225 98 220 109L109 110Q96 117 91 101Z"/>
        <path d="M151 79L161 90 155 96 163 102" fill="none" stroke="#a32f29" stroke-width="3"/>
      </g>
      <g class="cut"><path d="M122 88Q132 91 143 105Q126 99 122 88" fill="#9e3031" stroke="#882828"/></g>
      <g class="pad" fill="#fff4db"><path d="M108 81L146 74 156 113 117 119Z"/><path d="M114 86L141 81 149 108 122 113Z" stroke-dasharray="2 2"/></g>
      <g class="splint"><rect x="53" y="123" width="201" height="11" rx="4" fill="#b88246"/><path d="M60 128H220M157 131H249" stroke="#87542f"/></g>
      <g class="wrap" fill="#f9ebc8">
        ${[98,192].map(x=>`<g transform="translate(${x} 0)"><path d="M0 69Q10 68 25 72L21 135H-2Z"/><path d="M0 75L24 86M0 88L23 99M0 101L22 112M0 114L21 125" fill="none" stroke="#b7946c"/></g>`).join('')}
        <path class="tie" d="M200 103Q175 75 184 100L199 108Q226 116 223 97Z"/>
      </g>
    </g>
    <g class="spots"/>
  </svg><div class="cg-pips"><u></u><u></u><u></u></div>`;
  const svg=s.stage.querySelector('svg'),spots=svg.querySelector('.spots');
  const pips=s.stage.querySelectorAll('u');
  const lessons=[
    ['I   ·   The fall','Mark both joints','“He fell on the deer path. If his wrist turns, the break moves. Show me both joints we need to keep still.”',
      [['Elbow',82],['Break',156],['Wrist',226]], [0,2],
      '“Find the hinges on either side of it.”',
      '“Elbow and wrist. Good.” Elias lays the splint across both marks in your book.'],
    ['II   ·   Clean linen','Place the folded cloth','Elias turns the page. “A different hunter. A shallow cut this time. Where would you press the clean linen?”',
      [['Elbow',82],['Cut',133],['Wrist',226]], [1],
      '“Look for the red line just below the elbow. Put the linen there.”',
      '“Right on the cut. Hold steady.” He waits with you until the linen stays dry.'],
    ['III   ·   The knot','Find the tight binding','Back at the splint, the fingers have gone pale. “You tied the last knot yourself. What do you loosen?”',
      [['Splint',72,129],['Knot',202],['Fingers',286]], [1],
      '“Leave the splint in place. Find the bow on the binding nearest the wrist.”',
      'The knot gives. Colour returns to the fingertips. “I once tied one too tight,” Elias says. “Your mother made me show her my hands after every knot.”']
  ];
  function open(q){
    const [title,note,line,choices,required,hint,reply]=lessons[q];
    svg.dataset.page=q;
    svg.classList.remove('resolved');
    svg.querySelector('.caption').textContent=title;
    svg.querySelector('.note').textContent=note;
    s.clear();s.say(line);
    const found=new Set();
    spots.replaceChildren();
    choices.forEach(([label,x,y=97],i)=>{
      const target=document.createElementNS(svg.namespaceURI,'g');
      target.innerHTML=`<circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="18" stroke="#963e2b" fill="#fff2af22" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      spots.append(target);
      const button=s.btn(label,choose);
      target.addEventListener('click',choose);
      function choose(){
        if(found.has(i))return;
        if(!required.includes(i)){api.sfx('deny');s.say(hint);return}
        found.add(i);button.disabled=true;target.classList.add('marked');
        if(found.size<required.length){
          api.sfx('ui');s.say(i===0?'“The elbow, yes. Now follow the bones down towards the hand.”':'“Good. Which joint bends up by his sleeve?”');
          return;
        }
        api.sfx('quest');pips[q].className='on';svg.classList.add('resolved');
        spots.replaceChildren();s.clear();s.say(reply);
        svg.querySelector('.note').textContent=['Both joints supported','Linen in place','Colour returns'][q];
        s.btn(['Turn the page','Check the splint','Close the book'][q],()=>{
          if(q<2)open(q+1);else{s.close();done()}
        });
      }
    });
  }
  open(0);
}
// A cord stretched between two stakes. The cursor travels only on the untied
// section, so tying a knot never changes the position of the next one.
function measure(api,done){
  const s=sheet('Measures · The south meadow','Elias');
  s.d.classList.add('armBook','spanLesson');
  s.d.querySelector('.cg-say').setAttribute('aria-live','polite');
  const marks=[112,194,276];
  const grass=Array.from({length:86},(_,i)=>{
    const x=i*127%340,y=109+i*31%58;
    return `<path d="M${x} ${y}l-4 -8 5 5 3-11-1 14Z" fill="${['#52654e','#89915e','#aeb173'][i%3]}"/>`;
  }).join('');
  s.stage.innerHTML=`<svg viewBox="0 0 340 180" class="cord" aria-label="Measuring cord with three evenly spaced marks">
    <defs>
      <linearGradient id="dawnGrass" x2="0" y2="1">
        <stop stop-color="#efb380"/><stop offset=".45" stop-color="#ffe3a9"/>
        <stop offset=".46" stop-color="#c3b975"/><stop offset="1" stop-color="#394c3b"/>
      </linearGradient>
      <pattern id="twist" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#edd097"/><path d="M0 0L6 6" stroke="#9e6a43" stroke-width="1.4"/>
      </pattern>
    </defs>
    <rect width="340" height="180" fill="url(#dawnGrass)"/>
    <circle cx="250" cy="46" r="23" fill="#fff4c5"/>
    <path d="M0 34L33 47 68 33 99 55 144 22 192 54 214 42 253 68 312 29 340 45V93H0Z" fill="#946a62" opacity=".62"/>
    <path d="M0 55Q74 38 159 75T340 49V91Q233 72 0 102Z" fill="#566958"/>
    <path d="M0 74Q130 92 340 69V112Q100 117 0 99Z" fill="#a7a860"/>
    <path d="M195 79Q232 80 214 92T286 116L265 123Q166 103 202 93T195 79" fill="#dfbd76"/>
    ${grass}
    <path d="M0 166Q109 145 340 163V180H0Z" fill="#334439"/>
    <g stroke="#4f3024" stroke-width="2" fill="#a16b44">
      <path d="M22 151V63L30 55 38 63V151Z M303 151V63L311 55 319 63V151Z"/>
      <path d="M32 66V146M313 66V146" stroke="#d1985d"/>
    </g>
    <path d="M19 107H322" stroke="#4a3126" stroke-width="9"/>
    <path d="M19 106H322" stroke="url(#twist)" stroke-width="6"/>
    <path class="measured" d="M30 106H276" stroke="#85402d" stroke-width="5" pathLength="3" stroke-dasharray="3" stroke-dashoffset="3"/>
    ${marks.map((x,i)=>`<g class="peg" transform="translate(${x} 106)">
      <path d="M-3-13H3V13H-3Z" fill="#fff0bc" stroke="#513121"/>
      <circle class="goal" r="19" fill="#ffd96942" stroke="#ffdc76" stroke-width="2" stroke-dasharray="4 3"/>
      <path class="tiedCord" d="M-7 -7L5 10Q17 -9 3 -8L-6 7Q-12 3 -7 -7ZM0 6L-5 27M4 7L8 21" fill="none" stroke="#962e29" stroke-width="5" stroke-linejoin="round"/>
      <text y="-26" text-anchor="middle" fill="#fff4d0" stroke="#443126" stroke-width="3" paint-order="stroke" font-family="Georgia" font-size="14">${['I','II','III'][i]}</text>
    </g>`).join('')}
    <g class="bobbin"><circle r="11" fill="#ffdc74" stroke="#5e3024" stroke-width="2"/><circle r="4" fill="#763d29"/></g>
  </svg><div class="cg-pips"><u></u><u></u><u></u></div>`;
  const svg=s.stage.querySelector('svg'),cursor=svg.querySelector('.bobbin');
  const pegs=svg.querySelectorAll('.peg'),pips=s.stage.querySelectorAll('u');
  let n=0,x=30,dir=1,pointer=null,last=performance.now(),misses=0;
  const manual=api.gentle||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const left=()=>marks[n-1]||30;
  function place(next){
    x=Math.min(311,Math.max(left(),next));
    cursor.setAttribute('transform','translate('+x+' 106)');
  }
  function tick(now){
    if(n===3||!s.d.isConnected)return;
    if(pointer===null){
      place(x+dir*Math.min(50,now-last)*(.1+n*.014));
      if(x===311||x===left())dir*=-1;
    }
    last=now;
    requestAnimationFrame(tick);
  }
  function tie(){
    if(n===3)return;
    const delta=x-marks[n];
    if(Math.abs(delta)>19+Math.min(10,misses*3)){
      misses++;api.sfx('deny');
      s.say(delta<0?'“A little farther. Take up the slack until the bead sits inside the gold ring.”':'“Too far. Bring it back to the ring. I’ll hold this end.”');
      return;
    }
    pegs[n].classList.replace('active','tied');
    pips[n].className='on';n++;misses=0;dir=1;
    svg.querySelector('.measured').setAttribute('stroke-dashoffset',3-n);
    api.sfx('cord');
    if(n===3){
      cursor.remove();s.clear();
      s.say('“Close your eyes.” Elias puts the cord in your palm. You count the knots with your thumb. “Three,” you say. “Good. Now you can measure in the dark.”');
      s.btn('Coil the cord',()=>{s.close();done()});
    }else{
      place(left());pegs[n].classList.add('active');
      s.say(n===1?'“One span. Keep your thumb on that knot while you draw out the next.”':'“Two. Feel the distance between them? Give me one more just like that.”');
    }
  }
  function drag(e){
    if(e.pointerId!==pointer)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    place(p.x);
  }
  svg.onpointerdown=e=>{
    if(n===3||pointer!==null)return;
    pointer=e.pointerId;svg.setPointerCapture(pointer);drag(e);
  };
  svg.onpointermove=drag;
  svg.onpointerup=e=>{
    if(pointer!==e.pointerId)return;
    drag(e);pointer=null;tie();
  };
  svg.onlostpointercapture=svg.onpointercancel=e=>{if(pointer===e.pointerId)pointer=null};
  place(30);pegs[0].classList.add('active');
  s.say('Elias anchors the cord. “A span is thumb to little finger.” Pull the bead to the gold ring and release.'+(manual?'':' Or tap Tie as it passes.'));
  if(manual)s.btn('Measure one span',()=>{place(marks[n]);tie()});
  else{s.btn('Tie',tie);requestAnimationFrame(tick)}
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
