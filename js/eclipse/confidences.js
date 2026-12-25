// Each speaker has a decision, two immediate answers and two later encounters.
// A + marks the answer the speaker welcomes. Never reorder branches in a shipped question.
const script=`
@Elias|If we get lost|Suppose I’m on one bank and you’re on the other. The water’s too loud for words. What do you want from me?
+Two pulls on the thread|Give me your little finger. Feel that? I’ll always leave enough slack for the second one.|I waxed the thread so it won’t swell in the wet. Here, pull against my hand.|I used to tie that end to your cradle. You’d wake me for company.
-Hold a light up high|High as I can. But you stay on your bank, even if you see me stumble.|I fitted a longer hook to the lantern. Don’t give me that look. You asked for high.|When you were small I’d light the window before I went to fetch you. I wanted you to see where we were going.
@Elena|The spare key|I’ve a key for the next child who needs a bed. Daniel wants a name before we give it out.
+Let them tell us when they’re ready|I’ll tie a blue scrap to it. We’ll know whose door it opens.|The scrap came back tied in a bow. Someone slept indoors because you let them keep their name.|My first night here I gave a false name. Daniel called me Rose for a year.
-Write the name down|Then I’ll have to ask. Would you care to stand beside me?|The child walked off when I took out the book. I left the key where they could see it.|We found a name in chalk this morning. Rain will have it by supper. That seems fair.
@Daniel|The split stair|Hear that click on the landing? I can fix it tonight, or leave it to tell us when somebody comes in.
-Fix it now|Right. Nobody ought to come through the ceiling for the sake of a warning.|Silent as snow up there. I got out of bed four times to look in on everyone.|I tied a little brass nut to the latch instead. Funny what a man will do for a full night’s sleep.
+Keep the warning|I can brace it underneath and leave just enough play.|Two clicks before dawn. Lily came down to put a blanket over me.|I know every foot in this house by weight. Yours always hesitates at the top.
@Lily|The bad dream|If I tell Leo there’s a face in the grain of my bed, he’ll want to sleep here. Should I?
+Let him look|Good. He can have the cold half.|He drew a moustache on it. Now I can’t stop laughing when I ought to be asleep.|I rubbed the moustache off. I want him to come back tonight.
-Keep it to yourself|You sound like the big ones when they’re tired.|I turned my pillow round. Now the face is at my feet and I can’t see what it’s doing.|Leo asked why I sleep with my boots on. I told him. He brought his too.
@Leo|A stolen pear|I took a pear off the sill. Now they’re blaming the mouse. Should I own up?
-Let the mouse take it|Didn’t think about the trap, did you? Neither did I.|I sat up all night springing the thing with a spoon.|It turns out we have three mice. I’ve named one after you. The greedy one.
+Tell them before supper|Will you come with me? Just stand where I can see you.|I have to peel a whole basket. Got to eat the bruised ones, though.|I saved you a slice. Hiding a present is much easier than hiding a crime.
@Amelia|A missing witness|A girl saw the ward fail. The clerk won’t take a child’s word. Mine he’ll take.
+Make him hear her|I’ll ask him to spell her surname. He’ll have to speak to her then.|She corrected his spelling twice. By the end he was taking notes as fast as I could.|She’s asked to borrow my pen for the next hearing. I think I’ll sit in the gallery.
-Sign it yourself|My name makes the page heavier. It also makes her disappear.|They called me to describe the sound. I had to send for her after all.|She let me carry her papers home. I’m learning where to stand.
@Sen|An unfair trial|One candidate saw the paper before the bell. I can strike a name or write a new paper.
-Strike the name|Efficient. Now tell me which candidate opened the envelope and which merely saw it.|It was the porter’s daughter. Her father asked her to bring me my spectacles.|I set her an oral exam. I suspect she taught me rather more than I taught her.
+Write a new paper|Excellent. You may sharpen the pencils while I invent a flood.|Nobody drowned on paper this year. Two candidates even saved the livestock.|I kept your suggestion in the examiner’s book. My predecessor left room for corrections.
@Hana|An ugly binding|The silk looks lovely. The rope held twice the load. Which goes to the hall?
+Take the rope|You can carry the weights. Let’s make a racket.|The rope held. The hook came out of the ceiling. My aunt wants the hook.|She tied it back with a knot I’ve never seen. I’ll show you if you lend me a thumb.
-Take the silk|I can already hear the applause. And the snap.|It parted on the third weight. I’m picking silk out of my teeth.|I put a rope core under the braid. Beautiful and strong enough to tow the examiner home.
@Kei|A dangerous word|The old text says shelter. The dean wants it copied as property. I’m paid by the page.
+Keep the original|There goes my supper. Hand me the good ink.|The dean sent it back. Somebody in the kitchens sent bread with it.|Thirty copies went out before he noticed. Thirty doors people can still knock on.
-Do what he pays for|That buys a meal. I wish I could swallow it.|The first eviction notice had my handwriting on it.|I copied the original into the public register. They’ll have to tear out the whole leaf.
@Yui|A watch partner|My partner falls asleep on her feet. If I report her, she loses the room.
-Report it|I’ll put my name beside hers. I missed the last bell too.|They split our watch. She’s on laundry till the end of term.|She sleeps through the night now. I walk past her door and envy her.
+Trade shifts|I can take the dark hours. Will you wake me if I start talking nonsense?|She caught a loose stone on the dawn round. I’d stepped over it all week.|She’s leaving hot tea at the turn. I’ve started looking forward to the cold.
@Reed cutter|A nest in the way|There’s a nest in tomorrow’s cut. I’ve already taken the thatcher’s money.
+Leave an island|Aye. A tuft wide enough to turn a scythe.|The little ones have got legs like bent pins. I counted four.|One sits on my handle now. If I miss another day’s cutting I’m charging it rent.
-Move the nest uphill|I’ve seen a mother circle an empty patch till dark.|I moved the reeds a handful at a time. She followed, shouting at me all the way.|She’s built a second nest in my hat. I reckon that makes us square.
@Pass courier|The broken seal|This seal was split when I got the letter. If I deliver it I’ll be accused of reading it.
-Return it untouched|That’s nine miles back. I hope the news can walk that far.|The sender had already gone. I slept against a very fine locked door.|Caught up with him at the ford. He’d opened it himself to add a kiss.
+Ask for a witness|You’ll do. Put your mark beside the split.|They recognised your mark before they recognised my coat. How’s that for gratitude?|I’ve sewn a pocket for witnessed letters. Right over my heart, where the rain gets in last.
@Net mender|The narrow mesh|With holes this small even the fry won’t get through. The boatman pays extra for that.
+Cut every other knot|Fetch a blade. We’ll give next spring a chance.|The small ones slipped through like rain. The boatman called me a fool.|His daughter brought me a silver fish today. Longer than my forearm. She knows.
-Take the extra pay|I could use it. I could also use fish next year.|Half the catch fit in a teacup. I won’t make that mesh again.|I gave the coin back in new cord. He can tie his own mistakes.
@Kiln porter|A passenger|A woman wants a ride up the hill. I’m a brick over the limit already.
+Leave a row behind|Lift from the knees. We’ll stack them where the grass is dry.|She sang to the horse all the way. We made the climb without stopping.|She used to drive this road. She knew the old mare’s name.
-Make her walk|Then I’ll walk too. Someone has to keep her off the loose edge.|She beat me to the crest and offered me her arm on the way down.|I built a step onto the cart. Next time the bricks can wait.
@Ilsa|The last oil|I have enough oil for the guild arch or the bend by the river. The guild pays.
+Light the bend|Take the ladder. We’ll go before they come to collect.|A whole family came in dry last night. I’ve put your name on my oil list.|Someone left a little clay lamp at the bend. A child’s thumbprint in the base.
-Light the arch|It’ll shine straight into their supper. I hope they enjoy it.|I spent the dark hours at the bend calling people round. My throat’s raw.|The guild heard me from the arch. They sent a second can of oil to shut me up.
@Old Bram|An old carving|Two names in a heart on this beam. Rot all the way through. Keep it or burn it?
-Burn the lot|Dry enough in the middle to make a good fire. Still a shame.|A woman came looking for those names. I had to show her the ashes.|She took a coal and wrote them on the new beam. Had me spell the second one.
+Save the face of it|A shallow cut. You’ve the makings of a carpenter.|I pinned it above the new rail. I’ll let you have timber at my own rate.|Found a third name underneath. Theirs was a bigger family than I knew.
@Pell|A winter debt|A widow owes me six sacks. If I cross her out I have to explain the gap to my partners.
+Put it under spoilage|Mice with very large appetites. I can defend that.|She brought in six baskets of pears. You can have the family rate here.|One of my partners asked if the mice needed boots. I gave him her address.
-Collect what she owes|I’ll put on my hard face. Tell me if it slips.|She handed me a wedding band. I haven’t had the nerve to weigh it.|I took it back. We settled on a sack a harvest, if there is one.
@Kaji|A blade for a child|A boy came in with enough silver for a sword. Can barely lift the scabbard.
-Sell him the sword|Silver’s good. His grip worries me.|He came back with a split palm. I’ve barred the door to boys carrying purses.|He spent the morning at the bellows instead. Good steady rhythm once he stopped trying to impress me.
+Make him earn the weight|Wood first. Iron when he can stop a cut halfway.|He stopped a swing a hair from my nose. I’ll knock the fitting charge off your gear.|He asked for a shield today. Finally noticed the other fellow gets a swing too.
@Mei|The growling hound|She growls when I reach for her bowl. Her owner wants me to teach her manners.
+Give her room|Back up with me. See the ears coming down?|She brought me the bowl when she’d finished. I’ll share my supplies with you.|There’s a tiny tooth mark under the rim. She was feeding a pup behind the shed.
-Take the bowl away|With whose fingers, exactly?|She hid the bowl. Took me half the morning to find where she buried it.|I buried a second one beside it. She dug mine up for me. Better manners than either of us.
@Nettle|The last portion|One bowl. Hungry guard at the front, hungry boy at the back. Who gets it?
+Give each half my bread too|You know what this kitchen needs? More people willing to go a little hungry.|The guard brought a sack of barley. You eat at kitchen rates from now on.|The boy stirs while I chop. He insists we count the queue from both ends.
-Serve them in order|Easy rule when you’re standing near the pot.|The guard ate. The boy licked the ladle when he thought I wasn’t looking.|I’ve a pot on the back stove for late feet now. You can stir it if you like.
@Ada Quill|The cost of a name|My source wants her name printed. Her family begs me to leave it out.
-Hide her name|It would make the page safer to hold. For me, at least.|She signed every copy in the square. In bright red ink.|She sent me a bill for the ink. I paid it and printed the receipt.
+Let her decide in proof|I’ll bring the press to a halt for one last reading.|She set the type herself. Come to me for the printer’s rate.|She reversed one letter on purpose. Now she’ll know if somebody prints a forgery.
@Sable|A frightening reflection|A woman saw her own grave in my mirror. She wants to know the date.
+Show her the whole glass|Hold the curtain back. Let her see what grew around the stone.|She saw her apple tree taller than the house. I’ll waive a little of my fee for you.|She came back with a sapling. She wants to be sure it has a good start.
-Tell her a distant year|I’ve done that before. People spend the years counting down.|She sold the orchard. Said there was time to plant another.|I showed her how the glass lies. She’s planted two orchards just in case.
@Wren|A light offshore|A light’s bobbing past the reef. I can launch alone now or wait for the crew.
-Row out now|If I miss the landing, tell them which way I went.|Broke an oar in the first swell. The crew had to haul us both out.|That light was tied to a barrel. A boy was clinging to the other side.
+Wake the crew|Four hands for the boat, two for the rope. You take the bell.|We got him ashore with breath to spare. I owe you a boatman’s discount.|He asked who rang the bell. He’d been counting the strokes to stay awake.
@Vara|The lock order|The watch wants a master key for every room on the lane. They say it’s for fires.
+Make a latch that melts|Wax pin and a spring. That might actually work.|The latch opened before the paint blistered. I’ll split the saving with you.|I’ve fitted one to my own door. Sleep comes a little quicker now.
-Give them a key|One little tooth of brass. I wonder how many copies they’ll want.|Already they want a second for the night watch. I’ve misplaced the mould.|I melted the first key into a bell. It rings whenever a stranger tries my door.
@Mira|The back of the line|A man keeps dropping behind us. Every time I offer him a hand he waves me off.
+Ask him to guide you|Oh, I can get lost very convincingly.|He showed me three shortcuts. I had to hurry to keep up.|He’s offered to teach me the winter road. I may have to admit I know the summer one.
-Leave him be|I’ll try. I’m very bad at walking straight when I’m looking over my shoulder.|He slipped off at the bend. I spent an hour asking after him.|Found him sitting with a friend who couldn’t walk at all. We made a sling out of my cloak.
@Tobin|The maker’s mark|Bram says my axle is good enough for his stamp. I’ve already cut my own.
-Sand yours off|A few strokes and nobody will ever know. Except me.|Bram saw the clean patch. Made me carve my name again while he watched.|I cut it too deep this time. You’ll be able to read it when I’m old.
+Leave room for both|I can squeeze his in if I turn the wheel a little.|He put his mark under mine. Under it! Wait till I tell my gran.|She made a rubbing. It hangs over her bed like a royal warrant.
@Kestrel|A false alarm|I saw movement in the mist. If I sound the horn again and it’s nothing, I lose my post.
+Sound it anyway|Cover your ears. I intend to be heard all the way to the mill.|Three children came running out of the mist. They thought the horn was a game.|They’ve learned the warning now. I hear them practising on hollow reeds.
-Wait for a shape|Stay where I can see your hands. I’ll count to ten.|By six I could hear children crying. I won’t wait that long again.|I keep thinking about those six seconds. I’ve put a rope along the edge.
@Ash|A kitten in the creel|Tiny thing crawled in with the catch. Do I take it home?
-You’ve been chosen|At last. Somebody who appreciates the smell of me.|Its mother followed me all the way home screaming. I surrendered at the door.|She visits every morning to inspect the creel. I think I’m on probation.
+Wait for the mother|Right. I’ll sit on my hands if I have to.|She came back carrying a second one. I gave up the whole catch.|They sleep in the creel now. I’ve had to learn to carry fish in my shirt.
@Duun|The long way round|The porter offered me a seat. There’s a fellow on foot who looks worse than I do.
+Give him the seat|I was hoping you’d say that before I got comfortable.|He left his pack with me. Full of feathers. I laughed the whole way up.|He makes pillows for the ward. One of them has my name sewn into it.
-Take the ride this time|My knees agree with you. The rest of me’s undecided.|He caught up when the cart stuck. Put his shoulder to the wheel without a word.|I walked him to his door. I’d forgotten how good it feels to arrive with somebody.
`;
export const confidences=new Map(script.trim().slice(1).split('\n@').map(block=>{
  const [header,...rows]=block.split('\n'),[name,title,question]=header.split('|');
  const choices=rows.map(row=>{
    const [label,answer,after,secret]=row.slice(1).split('|');
    return {label,answer,after,secret,welcome:row.startsWith('+')};
  });
  return [name,{title,question,choices}];
}));

// Belief, doubt, empathy, curiosity and help, in that order.
const reactions=`
Elias|Come closer then. I don’t want to raise my voice for this.|Good. Never trust a thing just because it speaks with my voice.|I’d hoped you’d be older before you knew what I meant.|Hold out your hands. Some things are easier to show.|Sit where I can see you. That helps more than you know.
Elena|You make it very easy to tell the truth.|Look at me while you ask. I won’t be cross.|Oh, love. Who was looking after you then?|I’ll show you after we’ve got these sheets down.|Take the other corner. There. We’ve cut the work in half.
Daniel|Your word will do for me too.|I’d measure it twice myself.|Is that why you go quiet when the house settles?|Learn what carries the weight before you touch a single board.|I’m trying to get better at saying yes to that.
Lily|You do? Even the funny bit at the end?|I didn’t make it up. I only left out the boring parts.|Can we be scared together next time?|All right, but you have to promise to be bad at it first.|You can sit on the side nearest the dark.
Leo|There! I knew I could get somebody to believe me.|You’ve got that look Lily gets when I’ve still got crumbs on me.|Even that bit that makes your ears go hot?|Lesson one. Always know where the back door is.|Quick, say it again while there are witnesses.
Amelia|Would you put your name to that?|Point to the part that sounds wrong. I’ve got another sheet.|I’m glad I didn’t have to find a word for it.|Leave yourself room to change your answer.|Read it back to me slowly. I hear mistakes better than I see them.
Sen|Belief is a starting position. What would change your mind?|At last, an objection from the floor.|Hold on to that feeling when it’s your turn to judge.|For once I’d like you to set the question.|Come early tomorrow. There are benches to move.
Hana|You didn’t even ask me to prove it. I had a whole demonstration ready.|Pull hard. If there’s a weak point I’d rather find it now.|You get that fizz in your fingertips too?|Try it under tension. The loose end will lie to you.|Take the strain while I get my fingers free.
Kei|I’ll take that in writing, if you please.|The original’s worse. I tidied it up for you.|There ought to be a shorter word for this.|Look for the word they went to the trouble of scraping off.|Lend me your eyes for the last column.
Yui|I’d take your word on a dark road.|Keep watching. I can wait.|I recognise that pause before you answer.|Eyes on the edges. Let the middle take care of itself.|Walk on my left. I hear better on that side.
Reed cutter|Good ears on you for a drylander.|Take your boots off and go see for yourself.|Aye. Gets into the bones like river mud.|Watch the first stalk to move. The rest are followers.|Stand upstream a moment. Break the current for me.
Pass courier|I’ll count that as a signature.|You’re entitled to inspect the seal.|Must’ve carried some heavy news yourself.|Never give a letter to the first hand through the door.|Point me to the dry crossing and I’ll owe you a mile.
Net mender|I wish the men on the boats had your sense.|There’s a loose end somewhere. Find it for me.|You’ve had to pick a mess apart in the dark too, then.|Spread it out first. A knot looks monstrous in a heap.|Keep that loop round your heel. Lovely.
Kiln porter|Good. My throat’s too full of dust to say it twice.|I’ll take you on the next run. See it from the high seat.|It’s worse on the way home, isn’t it?|If you can hear the load shift you’ve already taken the bend too fast.|Give the mare a scratch where the strap sits.
Ilsa|That settles it. I’ll put it in the watch book.|Show me where you were standing. Light plays tricks.|You know the stretch of dark between the lamps, then.|Cup your hand behind the flame to see which way it leans.|Take the oil. I can climb faster with both hands.
Old Bram|A sound judgement, if I may say so myself.|Ha! You should have heard me tell it ten years ago.|Pull up a plank. This might take us a while.|Walk it both ways before you call it safe.|Hold the end still. No, the other still.
Pell|Credit where it’s due. You’ve always heard me out.|I can fetch the figures if you like.|A bad night’s sleep costs more than people think.|Count what you’ve got before you count what you’re owed.|You can save me the price of a porter if you’re serious.
Kaji|Good steel has a ring to it. So does the truth.|I’d sooner you doubted me than carried something faulty.|Show me your palms. I thought so.|Tell me how you’d stop a blow before I teach you to strike.|Turn the handle away from the heat for me.
Mei|You listened without moving. They like that too.|Look at the tracks before you decide.|Stay here a bit. There’s a warm head looking for a knee.|Let them smell the back of your hand before you reach.|Fresh water first. We can talk about food after.
Nettle|A sensible tongue in your head after all.|I’ve got six hungry witnesses if you’d like to ask them.|Sit. I’m feeding you before this goes any further.|Taste before you reach for anything.|Aprons are on the peg. Mind the short strings.
Ada Quill|That’s one reader I won’t have to persuade.|Excellent. I was afraid the account sounded too neat.|I shan’t ask you for the details unless you offer.|Read aloud. You’ll hear where the author runs for cover.|Tell me which part you’d remember a year from now.
Sable|Careful. Faith can put a face in an empty mirror.|I’m relieved. The glass is terribly convincing.|Did you feel cold just behind the eyes?|Look away before the reflection does.|Draw the curtain. I’d like to see you only once.
Wren|That’s enough to put to sea on.|Wait for low water. There’ll be evidence enough.|Aye. Solid ground still rolls for a while.|Watch the foam at the foot of the post.|Keep the rope clear of your ankles and pull when I call.
Vara|I’ll let you see the inside of it then.|There’s a file on the bench. Test any edge you please.|You’ve had a thing come apart in your hands too.|Take it apart on a white cloth. The little pieces like to run.|Catch the spring when I lift my thumb.
Mira|What a relief to put that down somewhere.|Walk with me a little further before you decide.|You can have the dry half of the blanket tonight.|Look back often enough to know who’s falling behind.|Keep me talking till we reach the turn.
Tobin|Wait till I tell Bram somebody took my word for it.|I did check. Twice. Well, once properly.|I thought I was the only one who went red about it.|I can show you the way I do it when nobody’s watching.|Can you whistle? I work better to a tune.
Kestrel|Then keep your eyes on the same patch of mist.|Good instinct. Wait for a second signal.|You still hear it when you shut your eyes, don’t you?|Pick a point that can’t move. Start there each time.|Watch my blind side until the mist lifts.
Ash|I’d swear it on my best hook.|Fine. Ask the cat. She’s a dreadful liar.|It’s a particular sort of hungry, isn’t it?|Wait till the line goes slack. Everybody pulls too soon.|Distract her while I put the lid back.
Duun|I’ll remember that next time someone calls me a fool.|Fair enough. I’d want to walk the road myself.|That weight takes a while to come off your shoulders.|Leave a little strength for the last hill.|Lift on three. I always forget to say three.
`;
for(const row of reactions.trim().split('\n')){
  const [name,...lines]=row.split('|');
  confidences.get(name).reactions=lines;
}
// What each person values in ordinary stories and what they say when pushed away.
const boundaries=`
Elias|4|You can be angry with me. I’ll still be here when you get home.
Elena|2|I can keep a place for you without telling you everything that happens at my table.
Daniel|4|I’ll see the work finished. I think we’ll leave the talking there.
Lily|0|I want my half of the apple back.
Leo|2|See, this is why I tell the mouse things first.
Amelia|1|I’ll make sure your opinion goes in the record. You can read mine when it comes out.
Sen|1|We’ll continue this in the hall. Bring an argument you’re prepared to defend.
Hana|4|Let go of the cord. I’d rather finish the test on my own.
Kei|3|I’m putting my pen down. You can supply the rest yourself.
Yui|0|Take the next watch with someone else.
Reed cutter|3|Mind your feet on the way out. That’s all I’ve got for you.
Pass courier|0|I’ll take your letters. Don’t ask me what’s in mine.
Net mender|4|Your foot’s on my line. I’d like it back.
Kiln porter|2|You can ride in the back. I want the seat to myself.
Ilsa|4|Stand clear of the ladder. Oil burns and I’m out of patience.
Old Bram|1|Best get across while we’re both still civil.
Pell|4|We’ll stick to what’s on the board. Cash on the counter, please.
Kaji|3|You’re welcome to look. The bench is for people I can turn my back on.
Mei|2|The dogs can hear us. I won’t have them remembering your voice like this.
Nettle|4|You’ll get a bowl like everybody else. Eat it out front.
Ada Quill|1|From here on I’d like a witness when we speak.
Sable|1|Sit on the other side of the cloth today.
Wren|0|I’ll take you across. I won’t be asking you to hold the rope.
Vara|3|I’ve put the drawings away. You can see the finished work in the window.
Mira|2|I’d like to walk a little way by myself.
Tobin|0|I wish I hadn’t told you how much that mattered.
Kestrel|1|If you hear the horn, come running. Otherwise give me some space.
Ash|2|You can have the fish. I’m keeping the company of the cat.
Duun|4|Leave the pack. I can carry it from here.
`;
for(const row of boundaries.trim().split('\n')){
  const [name,value,boundary]=row.split('|');
  Object.assign(confidences.get(name),{value:Number(value),boundary});
}

// Promise, journal, sketch, silence, fireside, confidant, song, road.
const partings=`
Elias|Then we’ll put it up on the high shelf with the good cups.|Use my pencil. I’ve worn the end down chewing on sums.|Draw me from this side. You’ll get the good ear.|Come here. We can listen to the kettle together.|Wait till the little ones have had their supper. They’ll want the whole of it.|Somebody who’ll come looking if you’re late. That’s who I’d pick.|I’ll hum the low bit. You’ll have to carry me through the rest.|If you get as far as the bridge, tell it there for me.
Elena|Even Daniel can wash his own ears of it.|Slip the page inside the linen cupboard. Nobody looks behind the good sheets.|I’ll stretch a piece of plain cloth for you to draw on.|You needn’t fill every silence in this house, love.|Make a little room on the rug. I want to hear you tell it.|Choose the one who stays to clear the dishes.|Give me a tune I can fold to.|Send a little warmth down the road with it.
Daniel|I’ll drive the last nail in that box myself.|Mind the grain if you lean on this table. It’ll steer your pencil.|I can cut you a board to rest it on.|A quiet minute. I’d almost forgotten those.|Move the stool away from the sparks first.|Find someone who knows the difference between holding and squeezing.|If you can sing it in time with a hammer, I’ll learn it.|Try it on the next driver. They get lonely up there.
Lily|Can it be a secret even from the cat?|Put a little star by the important bit. Two if it’s me.|I’ve got a purple stub left. You can have most of it.|I bet I can keep quiet longer. Starting now.|I’m sitting right in front so you can see my face.|Tell somebody who won’t laugh till you’ve finished.|Can I do the bits where everybody shouts?|What if it comes back in a language we don’t know?
Leo|I’m zipping my mouth with an invisible needle. Ow.|Spell my name right. There’s only three chances to get it wrong.|Give me shoulders like Daniel’s. Just for the picture.|I’m thinking very loudly instead.|Tell it before the soup. After the soup I fall asleep.|If it’s Lily, tell her I said it first.|I’ve got a spoon and a pot. How loud do you want it?|Ask for a pear in payment. A big one.
Amelia|Then we can leave this page blank.|Date it. You’ll want to know which winter we meant.|Leave a margin wide enough for my objections.|I’ll let the candle burn down a little before I start again.|Let the oldest ones interrupt. That’s where the history comes out.|Trust someone who’ll correct you in private.|Write down the tune as well. I can never recover the tune.|Ask for their version before you give them yours.
Sen|I’ll excuse you from giving an account in the hall.|Distinguish what you heard from what you concluded.|A diagram may expose a flaw in my account. I’d like to see it.|A thoughtful pause. Rare enough to merit encouragement.|Leave the conclusion open until they’ve all spoken.|Find the person who disagrees with you most honestly.|I once passed an examination entirely in verse. Once.|Every settlement has a different account of what happened here. Collect a few.
Hana|I’ll tie it off short. Nothing for anyone to pull on.|Mind the wet ink. I’ve ruined two cuffs this week.|Use charcoal for the strain lines. See how they spread?|Let’s see if we can hear the cord singing.|Let me set something up before you start. It’ll make sense when you see it.|I’d pick somebody who knows when to let go.|My aunt sings in threes. Can you make it fit?|Try the ferry first. Everybody’s got time on a ferry.
Kei|One copy only. I’ll eat the draft.|I’ve a dry scrap in my sleeve. Ignore the tax figures.|The dean has a wonderful nose for caricature. I mean literally.|An entire minute without dictation. Luxury.|If they ask for copies, I charge by the thumb.|Find someone who can keep a straight face under questioning.|Keep the refrain short. I’m the one who’ll have to copy it.|Send back any improvements. Especially the scandalous ones.
Yui|I’ll leave it off the watch report.|Keep that book under your pillow.|Work by the west window. No glare there.|Listen. You can hear the change of watch from here.|Sit with your back to the wall. Watch who listens.|Who would you wake in a fire? Tell them.|Quietly after the second bell, please.|Wait for daylight before you set out.
Reed cutter|Down into the mud with it, then.|Use the thin end of a reed. Splits clean.|I’ll stand still if you can keep the flies off.|Hear that? A bittern. First one this year.|I’ll bring dry kindling if you bring the tale.|Best choose someone from this bank. Sound carries over water.|Leave a gap for the whistle. I can do that much.|Give my regards to the folk upriver.
Pass courier|Sealed and witnessed by nobody.|Fold it in thirds so the ink won’t rub.|Put a landmark in the corner. I’ll know where to find you.|I’ll carry the quiet for the first mile.|Tell it while the boots are steaming. Nobody leaves then.|One destination. No forwarding. I like it.|Give it a walking beat and I’ll take it over the pass.|You’ll outrun the post at this rate.
Net mender|Draw it closed. I won’t pick at it.|Fish oil keeps rain off the cover. Keep it off the pages.|A pencil’s easier than a needle on a rolling deck.|I can work to the sound of the water for a while.|Don’t let the boatmen put a sea monster in it.|Choose somebody who can sit through a long repair.|The hauling crews need a new verse badly.|It’ll be halfway round the coast by market day.
Kiln porter|I’ll stack it at the back where nobody can reach.|Here. A chip of red clay makes a decent mark.|Try the smooth side of a brick. I can fire it for you.|Let the wheels do the talking for a bit.|Keep the mare out of the sparks and I’ll listen too.|I’d tell the one who shares the heavy end.|Give the horse a steady rhythm. She knows when I miss a beat.|You can tell it from the cart if you climb up quick.
Ilsa|I’ll snuff that wick myself.|Keep the book well away from this oil.|I’ll turn the lamp up a notch. Better?|Quiet enough to hear the glass cool.|Tell it where the whole circle can see you.|Pick the one who walks you home afterwards.|I could use something to sing on the high rungs.|Start at the bend. People linger there now.
Old Bram|Tight as a dry joint in a wet summer.|I can lend you a rule if your lines wander like mine.|Put a handsome fellow in the foreground. I’m available.|Well, that’s a first for the two of us.|I’ll sit at the back and heckle a little.|Somebody who’s seen you make a proper mess and stayed to help.|Make it loud enough to drown out my knees.|They’ll add a span to the bridge with every telling.
Pell|I’ll close the ledger on it.|I’ve got a book with a false bottom if you need one.|Drawing paper’s dear. Have the back of this bill.|For once I’ll spare you the sales pitch.|I’ll bring the pears that won’t keep till morning.|I’d trust the one who pays back small debts unasked.|If it catches on I’m selling sheets of the words.|Get a story in exchange. Fair trade.
Kaji|That stays this side of the anvil.|Rub charcoal into the cuts if the page gets damp.|I’ll hold it steady. Mind the bright edge.|Wait for the ringing to die away.|Tell it after the last heat. I’ll shut the bellows.|One good witness beats a hall full of nodding heads.|You keep the tune. I’ll strike the time.|Take the lower track. The upper one eats boots.
Mei|I think we can trust the ears under the table too.|Leave a space for a paw mark.|Draw quickly. Nobody here understands sitting still.|There. She’s put her chin on your foot.|Leave a path to the door for anything that startles.|I’d trust the one the old hound goes to first.|Keep it low. The pups are nearly asleep.|Tell the walkers to check for little feet before they move off.
Nettle|Lid on. Back of the stove.|Use the clean side of my flour list.|I’ll trade you a bun for a picture to hang here.|Have a taste while it’s hot, then.|I’ll stretch the stew. Bring as many as you like.|Tell the one who gave you the bigger half.|Something with a good chopping beat, please.|Take a heel of bread for the telling.
Ada Quill|I’m trusting you with the only surviving account.|Put your own name at the top. You’re the witness now.|Leave the faces unfinished if anyone objects.|I’ll stop trying to find an ending for it.|I want to watch the listeners when you get to the turn.|Choose an editor who knows when to put the pen down.|A song survives a bonfire better than a book.|If it comes back as a royal proclamation, send me a copy.
Sable|I’ll turn the mirror to the wall.|Write by daylight. Lamplight doubles some letters here.|Draw what you saw before I told you what to see.|For a moment even the glass looks empty.|Sit where the flame can’t throw your shadow over them.|Choose someone who remembers your face as a child.|I wonder which voice the glass will give back.|Look behind you once at the crossroads. Only once.
Wren|Anchor down. We’ll leave it here.|Wrap your book in sailcloth before you go.|I’ll give you the horizon. The rest’s up to you.|There’s a breath between waves if you listen close.|Save a place for the last crew in.|Pick somebody you’d follow out in fog.|Leave room to breathe between the long pulls.|If you reach the coast they’ll swear it happened at sea.
Vara|I’ll keep the key on my own ring.|You can borrow my brass clip for the loose pages.|Put a coin beside it for scale.|I can hear a spring catching somewhere. Give me a moment.|Pass the little parts round after you’ve explained them.|Tell the one who returns your tools sharp.|I might be able to put the tune in a little box.|Ask at the next workshop whether they’ve heard it before.
Mira|I’ll tuck it in with the things I carry close.|Rest the book on my pack. It’s flat enough.|Shall I hold the corners against the wind?|We can walk together without finding words.|I’ll make sure the late ones get a seat.|Somebody who’ll slow down to hear the end.|I’ll try to come in on the second verse.|Walk a mile with them first. It makes all the difference.
Tobin|I’ll try not to grin when Bram asks.|Can I see how you do your capital letters?|Let me watch the first few strokes. I always press too hard.|I’ll just finish this wheel, then.|Wait till my gran gets there. She likes a good telling.|I hope you pick somebody who’ll remember my name.|Could I whistle the tune before you start?|If a carter likes it, you’ll hear it in every yard.
Kestrel|Under the hood with it.|Ink runs out here. I scratch notes into wax.|Mark the distance between the lights while you can.|I’ll listen past you for a moment.|Keep a little distance from the flame. I need my night sight.|Pick someone who knows the all clear.|Keep clear of the warning notes. People will run.|Tell the next patrol I’m still at my post.
Ash|If the cat talks we’ve both got bigger problems.|Watch your page. She likes to sit on important things.|I’ll pay you in scales if you make me look heroic.|Good. I think I’ve got a bite.|I’ll bring something to roast if she lets me.|Tell someone who can keep a fishing spot quiet.|Can you make the chorus sound like a hungry cat?|It’ll grow a tail before you reach the next bend.
Duun|That’s a weight I’m happy to carry.|Lean on the pack. It’s mostly blankets.|Leave a little room for the road going on behind us.|I’ll match your pace for a bit.|I’ll fetch a log for the ones standing up.|Tell the one who’d come back for you.|Something for the uphill stretch would be welcome.|Take it a mile further than you think you can.
`;
for(const row of partings.trim().split('\n')){
  const [name,...lines]=row.split('|');
  confidences.get(name).partings=lines;
}

// A callback to the last completed story, independent of the advice scene.
const callbacks=`
Elias|There’s something about the way you trusted me that scares me a little.|Been thinking about that question of yours while I cut the wood.|I should’ve asked when you first felt it too.|Did you get a chance to try it with your eyes shut?|I saved you a job. You did offer.
Elena|It felt good to be taken at my word for once.|I went back through the washing in case you were right.|I’ve laid out a cup for you in case you want to tell me your side.|Ready to try without me holding the other end?|I left the basket half full for you.
Daniel|You gave me the benefit of quite a doubt there.|I’ve been back and checked my measurements.|I meant to ask how long you’d carried that.|I’ve a scrap you can practise on.|Is that second pair of hands still available?
Lily|I told Leo you said it really happened.|I can prove it this time. Probably.|I dreamt we were both there.|Can I be teacher again?|I thought of a thing we can do together.
Leo|I’m bringing you as my witness next time.|I’ve been practising my honest face.|Do your ears still do that thing?|I’ve worked out lesson two.|You still up for a little trouble?
Amelia|I’ve written down the date you took my word for it.|I found a second account. We ought to compare them.|I left a page for your version.|I’ve sharpened two pens today.|There’s a stack here with your name on it.
Sen|I have a counterexample for you to consider.|I’ve missed your objections.|That was a generous reading of another person’s trouble.|Shall we resume the lesson?|A volunteer returns. Remarkable.
Hana|I never did get to show you my proof.|I’ve doubled the test load since we spoke.|That buzzing in the hands has finally gone.|Ready to put some weight on it?|I could use that steady grip again.
Kei|Your vote of confidence is safe in my pocket.|I kept the rough copy for you.|Found a word for it yet?|I’ve underlined a difficult bit for you.|The second stool is yours if you’re still offering.
Yui|I put you down as someone I can rely on.|Seen anything to change your mind?|I took a longer route after we spoke. It helped.|Still watching the edges?|I kept the left side free.
Reed cutter|I reckon I can tell you the rest.|The water’s low enough to check my story now.|That mud takes days to wash out.|Notice which way the reeds went this morning?|I could use a windbreak again.
Pass courier|There’s one signature I won’t forget.|I kept the wax in case you asked again.|I’ve carried gentler news since then.|Ready to take a letter yourself?|I still owe you that mile.
Net mender|I told the crew somebody ashore had sense.|I’ve been looking for that loose end.|My hands hurt less after we talked.|I’ve saved you an easy knot.|Got a heel to spare again?
Kiln porter|I didn’t have to shout myself hoarse with you.|The front seat’s empty if you want proof.|I thought about you on the return climb.|Listen to the bricks today.|The mare remembers a kind hand.
Ilsa|I kept your account with mine.|I moved the lamp to test your theory.|I walked the dark bit myself last night.|Tell me where the wind is coming from.|I’ve a smaller can for you today.
Old Bram|You’ve always been a fine judge of tall tales.|I’ve taken a good ten feet off the story for you.|Plank’s still warm where you sat.|Did you try the crossing both ways?|You can hold the clever end this time.
Pell|Your credit’s good in my book.|I did the sums again. Twice.|I slept better after telling you.|I’ve found some counters to teach you with.|There’s a light sack with your name on it.
Kaji|I’ll let you hear what good steel sounds like.|I put it under the hammer again for you.|How are those hands holding up?|Show me where you’d plant your feet.|There’s a spare pair of gloves on the bench.
Mei|The old girl remembers how still you were.|I found another set of tracks.|You’ve got company waiting under the chair.|Try letting her come to you today.|The water dish is by the gate.
Nettle|My most sensible taster returns.|I’ve lined up those witnesses for you.|I kept something warm in case you came back.|What’s missing from the pot today?|I hung the short apron down low.
Ada Quill|My first reader. I was hoping you’d come back.|I’ve struck out the sentence that bothered you.|I left your part out as promised.|Have you read it aloud yet?|Which part stayed with you?
Sable|I tried to see it with your certainty.|I’ve been looking for the trick in it too.|I warmed the room before you came.|Have you tried looking past the silver?|Would you mind the curtains again?
Wren|I’d sail with you on that word.|The water’s down. Have a look.|Have you got your land legs back?|Show me where the current turns.|I’ve coiled the rope for you.
Vara|I left the casing open for you.|You made me check every tooth.|I found the missing piece this morning.|I laid out the white cloth.|Still quick enough to catch a spring?
Mira|I’ve walked lighter since you believed me.|Have I earned a little more of your trust?|I thought of you when the rain started.|Who’s at the back today?|I made it to the turn without stopping.
Tobin|Gran says you’ve got excellent judgement.|I checked a third time just for you.|My ears finally stopped burning.|I can show you the trick now.|Remember that tune you offered?
Kestrel|I marked the spot where you believed me.|I waited for the echo this time.|I slept through the mist at last.|Found your fixed point yet?|I kept looking left for you.
Ash|The cat and I have decided to trust you too.|She’s still refusing to testify.|I thought you might be hungry again.|I’ve untangled a line for you.|I could use another distraction.
Duun|I’ve remembered what you said on every climb.|Walked that stretch for yourself yet?|I’ve stopped feeling the straps in my sleep.|How much strength did you save for the hill?|I’ll count properly this time.
`;
for(const row of callbacks.trim().split('\n')){
  const [name,...lines]=row.split('|');
  confidences.get(name).callbacks=lines;
}
