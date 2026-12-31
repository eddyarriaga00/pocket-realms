// Five small stories in each person's own words. Keep order stable for saved conversations.
// Each has a subject, what they volunteer, and what comes out if you stay.
const script=`
@Elias|Come sit on the step. There’s room if you move my boots.|I could put the kettle back on.
the blunt knife|Know why I keep a knife that won’t cut bread?|You used it to draw rivers in flour. Once you got all the way to the sea before I woke up.
the left boot|I slept with one boot on last night. Go on, laugh.|I heard you stirring. By the time I found the other boot you were snoring again.
the spare chair|I tried to chop that chair up for kindling once.|I got as far as the first leg. That’s why it rocks.
the bell in the fog|One night the bell rang under my pillow. I’d left it outside.|I found a wet circle on the sheet. I slept on the step till morning.
the crooked mark|See that crooked mark on the red post? The very first one.|You were standing on my toes. I didn’t have the heart to move.
@Elena|Give me the other end of this sheet. We can talk while we fold.|There’s always another sheet.
the blue stitches|Two crosses go on every fever sheet.|My first winter I couldn’t read the labels. Nobody had to know.
the little sock|I keep finding a single sock in the bread crock.|Leo says it’s the only place in winter his feet get warm.
the salt tin|I spent our last coin on salt and cried all the way home.|Daniel had bought salt too. We had to borrow the fish.
the white hem|I washed a black line out of a hem three times.|It came back on a different coat. Same length, down to the last thread.
the extra place|I set a place for a stranger every night for a year.|One night my brother sat down in it. I barely knew his face.
@Daniel|Rest a minute. That’s my excuse for sitting down too.|Tell me when you need to stop.
the loose nail|A loose nail will tell you more than a surveyor.|It squeaks once under a cart. Twice means the beam is moving with it.
the grand staircase|I built a staircase fit for a duke. Three steps high.|Lily needed to see into the stewpot.
the bent knee|Cold weather gets into the joint before it gets into the air.|I used to take the long road so nobody would see me take the steps sideways.
the empty cart|There’s a stretch of road where an empty cart leaves deep ruts.|Once I watched the springs bow as if six men had climbed aboard.
the pine wedge|My father taught me to make a wedge before he let me near a hammer.|You can hold a door for a hundred people with a scrap that size.
@Lily|You can have half my apple. Pick a side.|I saved the side without the bruise.
the counting string|I tie a knot for every wagon that comes back.|I undo them one at a time at supper. It makes the waiting smaller.
the flour nose|Leo tried to look old by putting flour on his chin.|He sneezed. We had to tell Mother it had snowed indoors.
the little mitten|I once told a girl I’d lost my spare mitten.|I had it on under the other one. I think about her hands a lot.
the seventh shadow|There were six of us at the table. I counted seven shadows.|The extra one bent down when I dropped my spoon.
the pocket star|I sew stars inside coats where no one will see them.|Sometimes you need something to find when you’ve got both hands in your pockets.
@Leo|Quick, before somebody finds me a job.|I can stir with the other hand.
the sixth spoon|I can set the table with my eyes shut.|I know which spoon is mine by the tooth marks. Those were there before me.
the onion crown|I was king of the washhouse for nine whole minutes.|Then Lily put my crown in the soup.
the burnt heel|I told everyone the bread was already burnt.|I’d gone down to the water to see if the ferryman was back.
the tapping pot|The pot tapped back when I hit it with a spoon.|I took the lid off. The sound kept coming from the lid.
the small bowl|I keep a little bowl under the step for the smallest cat.|Yesterday somebody had filled it before I got up.
@Amelia|Hold this page flat for me. I’m listening.|I can spare the back of a page.
the brass pin|My best lock pick used to hold my hair up.|The first thing I opened was a writing case. Someone had locked a complaint inside.
the ink stain|I put my elbow in a map and moved a whole island.|The examiner gave me a mark for finding it.
the missing line|I copied a list of names and missed the last one.|They shut the gate on him. I went back and read his name aloud until they opened it.
the backwards letters|I found letters cut backwards into the foot of a door.|You can read them in floodwater. Someone expected the river indoors.
the coat lining|I sew paper into the lining of my coat.|If we lose the house I can still show people where they lived.
@Sen|The hour is yours. What did you notice on the way in?|Keep the question. We might need it.
the broken ward|I break a ward before breakfast each morning.|Students remember a fault they’ve found with their fingers.
the chalk bird|Someone drew wings on my lecture notes.|The notes flew into the rafters. Attendance doubled.
the first failure|I once failed a student for refusing to cast.|The practice room was occupied. She alone had noticed the breathing.
the blank seal|One seal in the archive leaves no impression.|It takes a word off the page instead. We keep it on a blank sheet.
the open bench|There’s a bench outside my lecture room with a good view of the board.|I put it there for the kitchen hands. Three of them now teach.
@Hana|Mind the cord. I’m testing something.|You can let go now.
the fishing knot|I got into college on a knot my aunt ties with her teeth.|I practiced on wet rope. The examiner gave me silk and I nearly slipped.
the laundry net|I caught a professor in a laundry net.|He asked for a diagram before he asked to get down.
the thin strand|I cut a fraying strand out of a net to make it look new.|It opened under the catch. We had broth for a week.
the humming nail|I pulled the cord off the wall and the nail kept humming.|I touched the far wall. The same tune, one note ahead.
the net needle|A boy at the docks carved me a needle from bone.|There’s a tiny hole for my thumb where the old one gave me blisters.
@Kei|I’m paid by the page. Please give me an excuse to stop.|I’ll leave a space for that.
the unpaid copy|The bursar charges me for every name I copy twice.|Yesterday the duplicate was my own. It was in a better hand.
the royal blot|I turned a royal decree into a recipe with one blot.|The whole kitchen obeyed it.
the meal ticket|I sold my meal ticket for a stick of ink.|It froze. I spent the evening warming it under my tongue.
the last hook|Every copy I make ends with a hook that points the wrong way.|The originals have started changing to match.
the margin|I leave a thumb of space beside every name.|My sister writes what people like to be called there.
@Yui|Walk the length of the corridor with me.|We’ve time before the next watch.
the watch candle|I mark the hours on a candle with a pin.|The last hour always burns twice as fast near the west door.
the sleeping guard|I caught a guard asleep standing up.|He woke when I saluted. Saluted back. Still asleep.
the closed shutters|I shut the shutters on a girl tapping at the glass.|We were three floors up. In the morning I found a ladder.
the cold cup|I pour hot tea into two cups. One goes cold at once.|It’s always the one nearest the stairs.
the spare cloak|Someone leaves a dry cloak on the hook at midnight.|I started leaving dry stockings in the pockets.
@Reed cutter|I’ve a minute before the bank gets slippery.|Watch where you put your heel.
the green blade|I cut the reeds just above the second joint.|It leaves a whistle. You can hear the water rise in the dark.
the duck blind|I built a blind so good a duck nested in my hat.|I had to work bareheaded till the eggs hatched.
the bare bank|I stripped a whole bend for a lord’s new roof.|The first flood took half a garden. I plant twice what I cut now.
the black reeds|There’s a patch of reeds that leans against the wind.|Dig there and you find little chips of window glass.
the river mat|I weave a mat for the ferry every spring.|The old dog can’t get a grip on wet boards anymore.
@Pass courier|Say it now. I’ll be halfway up the pass by dusk.|I know a short way back.
the wax fold|I fold letters so the rain runs away from the wax.|The trick is leaving one corner loose for the steam.
the racing goat|A goat beat me up the pass wearing my satchel.|It stopped at every correct address.
the late letter|I kept a letter dry for six days and delivered it a day late.|The wedding was over. The letter said yes.
the warm seal|One seal stayed hot all the way across the snow.|It melted when I spoke the name on the front.
the penny stamp|I carry a penny stamp sewn inside my cuff.|There’s always someone who needs to send one last word home.
@Net mender|Sit on the coil. The stones are cold.|The tide gives us a little longer.
the double loop|Two loops where a single one would do.|One for the fish. One for the fool who falls in after it.
the silver catch|My biggest catch was a silver serving tray.|The lord sent a man for it. I charged by the pound.
the cut line|I cut a line with a winter’s catch on it.|My brother’s sleeve was caught. He still won’t eat fish.
the dry mesh|A piece of net came up bone dry from the deep channel.|I pushed a finger through. For a moment I couldn’t feel the rain.
the cork float|I carve faces on the floats for the children.|They can tell whose boat is coming in before they can read.
@Kiln porter|Let the axle cool. I’ve been waiting to tell someone.|That wheel can wait.
the bottom brick|I put the cracked bricks on top where I can see them.|A bad one underneath can tip a cart at the first rut.
the red horse|I painted a horse on the front of my cart.|The toll keeper charged me for a team.
the wheel rut|I took the cart through a field to save an hour.|There was a grave under the grass. I carried the stones back by hand.
the cold brick|One brick stays cold in a white furnace.|Put your ear to it and you hear rain on a roof.
the little hearth|I give the smallest bricks to families on the road.|Six make a stove. Seven if you want somewhere to put the cup.
@Ilsa|Hold the ladder, will you? I can hear you from up here.|That rung still squeaks.
the trimmed wick|See how the flame leans?|Cut the high side. Now it stands straight, even in a draught.
the owl|Something kept knocking my hood off.|She’d lined her nest with my hair. Looked warm.
the dark bend|I took a lamp down to save oil.|A boy broke his wrist there. I buy the oil myself now.
the blue flame|One lamp burns blue at noon.|Its shadow points to the cottage no matter where I hang it.
the low light|That lamp is low enough for a child.|When I was small I could never reach the cord in time.
@Old Bram|There’s room on this beam for two.|I see you still trust my work.
the wet peg|Never drive a wet peg.|It dries small. That’s how a whole bridge learns to dance.
the toll goose|A goose used to charge us a crust to cross.|Tried paying in coin once. Still got the mark.
the missing plank|I pulled a plank to keep the riders out.|Kept the midwife out too. I swam her across on my back.
the buried rail|We dug up a rail below the river.|My initials on it. I’d only cut them that morning.
the handrail|Feel underneath the rail.|There’s a groove for small fingers, all the way across.
@Pell|You caught me counting beans. Please interrupt.|I’ve lost count anyway.
the dry sack|Wool inside, canvas out.|You can sleep in a grain sack in the rain if you turn it right.
the cheese wheel|I lost a whole cheese on the hill.|Bram brought it back with a bill for damage to his gate.
the price of flour|I doubled my price when the pass closed.|I bought it all back in spring. Most sacks were still sealed.
the moving scale|My scale tips at the sound of the bell.|Always by the weight of a single tooth.
the bedroll|One bed stays rolled by the door.|I call it damaged stock so a proud man will take it.
@Kaji|Put that edge down flat. Good. Talk to me.|I’ve put the hammer away.
the worn grip|A grip tells me who owned a blade.|That hollow is from a thumb that never quite healed.
the parade sword|I made a captain a sword as long as his arm.|He needed a box to stand on to draw it.
the snapped tang|I let a blade leave here too soon.|Its owner brought back the hilt. His sister brought back the rest.
the white edge|I struck a bar that rang like glass.|The shadow split in two. The bar didn’t.
the wooden guard|I fit a guard even on a practice stick.|My brother learned to write with his other hand.
@Mei|Slow hands, soft voice. They’re just settling.|You smell familiar to them now.
the turned ear|Watch the ear furthest from you.|When it turns your way, you can stop calling.
the stolen apron|A hound ran off with my good apron.|Found him wearing it, asleep among the hens.
the open gate|I let a fox go with a snare still on her.|Took six nights to win her close enough to cut it.
the silent litter|Every pup woke at the same instant.|They stared at a spot a foot below the floor.
the warm stone|I keep a stone in the ashes.|Wrapped in a rag it gives an orphan kitten something to lean on.
@Nettle|Taste this. And be honest, I’ve got more salt.|Now you’ve tasted it you can help.
the dark stock|I brown the bones twice.|The first time is for colour. The second is for the smell outside.
the wedding pie|A bride asked for a pie big enough to hide in.|She came out married to the baker instead.
the thin soup|I watered the soup down for a week.|The little ones started bringing their own potatoes. That hurt.
the rising dough|Bread rises early before a breach.|It splits down the middle even if you score it across.
the chipped plate|That plate means a meal is paid for.|People pass it down the line. I never see who needs it.
@Ada Quill|Wait while I blot this. There, you have my good ear.|We’re off the record.
the narrow quill|A narrow pen makes me write slowly.|It gives a lie time to sound like one.
the duke’s portrait|I described a duke as having a noble chin.|He paid me to leave out the other two.
the printed name|I put a witness’s name in a book.|By morning she’d gone. The next edition has a hole on that page.
the reversed page|I found a page I could only read in a mirror.|It was a list of houses. The last one had no door.
the borrowed ending|I let a girl finish my book.|She kept the wolf alive. I like her ending better.
@Sable|You can sit where the glass won’t catch your face.|I’ve covered the glass.
the silver backing|I scrape the silver off one corner.|You need a patch of real sky to compare with the reflection.
the second nose|I sold a man a warped mirror.|He liked the spare nose. Said it balanced his ears.
the false reading|I told a sailor he’d be safe.|He wanted courage. I should have given him the weather.
the glass bell|A bell appeared behind me in the glass.|I turned. Nothing. Turned back and the clapper was swinging.
the dull shard|I keep a piece of cloudy glass.|My father could see daylight through it long after he lost the shapes of things.
@Wren|Stay above the weed line. I’ve time till the turn.|The water’s in no hurry either.
the tide notch|I cut a notch each winter.|The highest one is inside my kitchen.
the crab pot|Something ate all my bait and shut the lid.|Found a very satisfied otter asleep on top.
the last ferry|I turned back for fear of fog.|A woman waited all night with a lantern. I could see it from my bed.
the inland tide|A wave ran upriver without a wind.|It stopped under the bridge and came back black.
the knotted rope|There’s a rope along the landing.|Count the knots and you can find the steps in total darkness.
@Vara|Hand me the little file. Now, what’s on your mind?|I can work and listen.
the fine tooth|I file every third tooth first.|That way I can feel a mistake before I see it.
the singing hinge|I made a hinge that sings when it opens.|My neighbour paid double to make it stop.
the locked chest|I made a lock nobody could pick.|The key went into the river. So did a winter’s worth of medicine.
the backward spring|I wound a spring beside the well.|It ran backwards for seven turns when the water stirred.
the easy latch|Try that latch with your elbow.|I made it for a man who always came home carrying a sleeping child.
@Mira|Sit on the dry side of my cloak.|I kept your corner dry.
the folded blanket|Fold it twice under your hips.|Even the stones feel softer by morning.
the midnight guest|I woke to somebody breathing on my neck.|A sheep. She’d eaten the fringe off my blanket.
the full inn|I told a stranger we were full.|He slept under the eaves. I lay awake listening to his cough.
the empty pillow|There’s a hollow in the last pillow every morning.|Once I filled it with straw. The straw came out wet with river water.
the spare bed|Pell thinks I don’t know what he’s doing.|I mend his spare roll while he’s out so we can both pretend.
@Tobin|Mind your feet. I’ve dropped a nail.|Still haven’t found it.
the square nail|Square nails twist less in oak.|Bram made me pull a hundred before he let me drive one.
the crooked wheel|One wheel came out oval.|Smoothest ride you ever had, provided you went downhill sideways.
the loose rim|I heard the rim singing and drove on.|I spent the night picking apples out of a ditch.
the rust ring|All the nails in one board rusted overnight.|Only the ones above the old stream bed.
the short step|I put a second step under the cart.|My gran rode up front for the first time in years.
@Kestrel|Stand here. You can see both lamps from this spot.|I know your tread now.
the blue lens|Amber makes the fog look like a wall.|Blue leaves a little hole for your eye to follow.
the lost patrol|I led a patrol round the same tree three times.|Fourth time someone had hung my hat on it.
the wrong signal|I waved the all clear too early.|We carried the rear guard home on a gate.
the third lamp|There should be two lights here.|On wet nights a third swings below the ground.
the trail ribbon|I tie strips of cloth at every fork.|My sister finds her way by touch when the mist hurts her eyes.
@Ash|If you’ve seen a cat with a fish, we’re even.|Nothing left but bones today.
the fish skin|Dry it on a flat stone.|It makes a patch that bends with your boot.
the bold thief|A cat took my lunch right out of my hand.|I held on. She ate round my fingers.
the hidden hook|I threw a hooked fish back.|I spent two days trying to catch it again with a net.
the pale trout|A trout came up white on one side.|From the other side I could see straight through to the stones.
the tail piece|I leave the soft end by the post.|The cat takes it home to something smaller than she is.
@Duun|Rest your pack on mine. It’ll stand up on its own.|My shoulders needed this.
the empty wagon|I ride back on the kiln cart.|Lie across the slats and the bumps don’t throw you so high.
the flour cloud|I sneezed into a sack at the mill.|The porter thought he’d seen my ghost.
the broken promise|I said I’d walk a boy to the pass.|I took the cart instead. He still won’t look at me.
the hollow load|An empty cart sank to its hubs by the bridge.|We heard someone inside it ask to get down.
the last mile|I take the heaviest pack near home.|People like to walk straight when their children can see them.
`;
export const voices=new Map(script.trim().slice(1).split('\n@').map(block=>{
  const [header,...lines]=block.split('\n'),[name,hello,again]=header.split('|');
  return [name,{hello,again,stories:lines.map(line=>line.split('|'))}];
}));

// Day-to-day answers, then a confidence earned by hearing different stories.
const moods=`
Elias|A bit stiff. I let the fire go out and slept in the chair again.|I used to listen for wolves at night. Now I listen for your feet coming up the path.
Elena|I’ve had my hands in cold water since first light. Feel how cold my rings are.|I still count heads before I put the lamp out. Sometimes I go round twice.
Daniel|My knee says rain. My other knee disagrees.|I’m scared one day I’ll need a hand up those steps. I’d like it to be yours.
Lily|I’ve got a loose tooth. I can whistle out of the side of my mouth.|When I hear wheels outside I pretend I’m asleep. It’s easier if they drive past.
Leo|I’m trying to grow. Lily says I have to stand in the sun.|I can hear them talking through the stove pipe. I wish they knew.
Amelia|Cramp in my pen hand. I’m learning to write with the other.|I’m making two copies of everything. One for the hall and one for the people they leave out.
Sen|I’m enjoying a rare hour in which nobody has set anything on fire.|I practise apologies before I go into class. There are students I still owe one to.
Hana|My fingers sting. That means the binding held.|I sometimes wish I’d stayed on the boat. Out there I knew what a good day looked like.
Kei|I’ve been copying so long my own name looks odd.|I kept the first page they paid me for. Sometimes I unfold it just to see my handwriting.
Yui|Sleepy. I missed the dawn bell by a whole dream.|I leave my door open on watch nights. It’s easier to sleep if I can hear the others.
Reed cutter|One wet foot and one dry. A good morning by my reckoning.|The river’s eating the bank where my father taught me to cut. I’m glad you’ve seen it.
Pass courier|My bag’s lighter. My feet haven’t noticed yet.|Sometimes I wait round the corner to hear whether they laugh or cry.
Net mender|I’ve a knot in my back I can’t reach with the needle.|I mend the same nets every season. I know which boats haven’t come back.
Kiln porter|Dusty. I can taste brick in my tea.|The cart feels heaviest on the way back. I miss the voices at the kiln.
Ilsa|Down to my last clean cuff. Lampblack gets everywhere.|I’ve been moving the lamps closer together. People are running between them now.
Old Bram|Still standing. So’s the bridge. I call that a draw.|I count every crossing until I hear boots on solid ground again.
Pell|Hungry, surrounded by food. There’s a joke in that somewhere.|I’ve got a second ledger full of debts I’ve no intention of collecting.
Kaji|I’ve a ringing in one ear. Stand on my good side.|I’d like to make ploughs for a year. Just to see what comes up.
Mei|I’ve got milk on my sleeve and a pup asleep on my foot.|I remember every animal I’ve let go. I keep hoping they forget me first.
Nettle|Too warm on one side. I ought to turn myself like a spit.|I count the bowls that come back empty. Lately it’s all of them.
Ada Quill|I’ve crossed out more words than I’ve kept. Good day’s work.|I’m starting to think the margins are the only honest part of my books.
Sable|Tired eyes. Look at something green for me.|I stopped looking for my own face in the glass last winter.
Wren|The tide’s given me a few minutes to myself. I like your timing.|I keep a lamp lit in the kitchen for the woman I left on the other bank.
Vara|My hands are steady today. I can do the little hinges.|Some days I can’t thread the spring. I save the large work for those days.
Mira|Dry socks at last. I’d almost forgotten the feeling.|I’ve been walking slower so the last person in line has company.
Tobin|Bram liked my work. He only took half of it apart.|I’ve started carving my initials underneath the boards, right beside his.
Kestrel|My eyes are still looking for blue lights when I close them.|I say the names of the missing under my breath to keep my pace.
Ash|I smell like a fish stall. At least somebody likes me.|The cat let me touch her head today. Just the once.
Duun|I’m looking forward to getting this pack off. Even my teeth ache.|I take the long way back now. I keep hoping I’ll see that boy again.
`;
for(const row of moods.trim().split('\n')){
  const [name,day,confidence]=row.split('|');
  Object.assign(voices.get(name),{day,confidence});
}
