import {readingGate} from './reading.js';
import {sceneVoice} from './voice.js';

// Exact choice labels that are speech. Actions and menu controls are never listed,
// so they stay silent. Each line needs a `You` cast recording per portrait.
export const HERO_LINES={
  story:[
    'She left our door.','She came to the door.','“I’ll keep the lamp lit.”','“You gave me a home.”',
    'Yes. I want to stay.','Can I have time?','What would Elias want?',
    'Pip. For his song.','Thimble. For his size.',
    'Twenty-eight paces','Thirty-two paces','At the third bell','At the second bell',
    'One hundred','Who is already inside?','May I see the duty roster?',
    'Two on the wall','Five on the wall','“I’ll come with you.”',
    'I’ll ask for a spotter.','What if I stay?','I was scared too.',
    'Send a pair to check the road','Check names against the roster'
  ],
  fireside:[
    'Go on','Who might know more?',
    'How are you?','How are you, really?','What stands out?','Who else knows?','And afterwards?',
    'Why tell me?','Does it still matter?','I believe you.','I have doubts.','I know that feeling.',
    'Teach me something.','Can I help?','I need to think','I’m glad I listened.','I should have listened.',
    'You owe me.','I’d say it again.','Remember our talk?','I owe you an apology.','Can we start over?',
    'I cut the ropes to save two lives.','I cut the pack loose to save two lives.','I can’t do the run'
  ],
  camp:[
    'I’ll let you work.','Any word from the road?','Can you show me the way?','I’ll remember that.',
    'Never mind, thanks.','See you around.','Can I ask something else?',
    'Tell me about the lamps.','What about you?','About that blank line…','A voice. Rain.','Not much.',
    'I remember being very handsome.','There is more to you than that.','That sounds lonely.',
    'Then we find it together.','Maybe some things rest.','You are still you.','I is for Incredible.',
    'Any building advice?','What about you, Bram?','Any news from Hana?','How do you do that?',
    'Start by blaming the wood.','Do you have family?','The road is lucky to have you.',
    'Have you written to her?','Some people don’t come back.','That’s wonderful, Bram.',
    'How is trade?','What’s your story?','Any advice?','A discount would help trade.','Wise words.',
    'What did you do before?','I’m sorry, Pell.','Would you go back?',
    'What should I watch for out there?','Who are you, really?','How do I answer that?',
    'They don’t scare me.','Thanks, Kaji.','Why did you leave the watch?','This is just my face.',
    'You did right.','Was it worth it?',
    'Tell me about the animals.','Which is your favourite?','You really love them.',
    'Who left that egg with you?','You’re good company.','I can ask after her.','What was her name?',
    'Talk to me about cooking.','Tell me about yourself.','Teach me something.',
    'Burnt edges are the best part.','Got it.','What goes in the broth?',
    'That’s a lot of care in a bowl.','If it tastes like this, it was real.','Memory makes things up.',
    'How are you holding up?'
  ]
};
const spoken=new Set(Object.values(HERO_LINES).flat());
const names=new Map([['Pip · for his song','Pip. For his song.'],['Thimble · for his size','Thimble. For his size.']]);
export const replyLine=label=>names.get(label)??(spoken.has(label)?label:null);

// Choice labels preserve the player's intent and old save keys. Only the
// selected portrait's own words are shown and sent to the voice player.
const replies = {
  common: {
    "I was scared too.": "I know that feeling.",
    "At the third bell": "Three.",
    "At the second bell": "Two.",
    "Two on the wall": "Two.",
    "Five on the wall": "Five.",
    "Can I have time?": "I need to think",
    "“I’ll keep the lamp lit.”": "I’ll remember that.",
    "“You gave me a home.”": "Every road must carry a stranger home.",
    "Yes. I want to stay.": "“Do you have enough to feed one more?”",
    "What would Elias want?": "Elias?",
    "Twenty-eight paces": "I need to think",
    "Thirty-two paces": "Got it.",
    "One hundred": "Got it.",
    "Who is already inside?": "I have doubts.",
    "May I see the duty roster?": "Check names against the roster",
    "I’ll ask for a spotter.": "Any advice?",
    "What if I stay?": "And afterwards?",
    "“I’ll come with you.”": "You can come home with me."
  },
  1: {
    "Start by blaming the wood.": "So if the chair wobbles, blame the tree?",
    "What did you do before?": "How did you end up selling rope?",
    "Can you show me the way?": "Any advice?",
    "May I see the duty roster?": "I’d read out the names and see who’s missing.",
    "I’m sorry, Pell.": "I’m sorry you had to walk back alone.",
    "Would you go back?": "Would you ever take that road again?",
    "What should I watch for out there?": "What’s out in the woods at night?",
    "Who are you, really?": "Were you a guard once?",
    "How do I answer that?": "What if they get behind me?",
    "They don’t scare me.": "I can stand my ground.",
    "Thanks, Kaji.": "Back to the wall. Thanks.",
    "Why did you leave the watch?": "What happened on your last watch?",
    "This is just my face.": "I was born with this face.",
    "You did right.": "I’m glad you spoke up.",
    "Was it worth it?": "Would you do it again?",
    "Tell me about the animals.": "How do you get a stray to trust you?",
    "Which is your favourite?": "Which one gets to sleep on your bed?",
    "You really love them.": "You care about every last one of them.",
    "Who left that egg with you?": "Where did that egg come from?",
    "You’re good company.": "I like talking to you, too.",
    "I can ask after her.": "I could ask around at the crossing.",
    "What was her name?": "Did she tell you her name?",
    "Talk to me about cooking.": "What’s the secret to a good meal?",
    "Tell me about yourself.": "What keeps you here at the inn?",
    "Burnt edges are the best part.": "Save me the crispy bits.",
    "What goes in the broth?": "How do you make this broth?",
    "That’s a lot of care in a bowl.": "You keep track of all our favorites?",
    "If it tastes like this, it was real.": "I bet she’d recognize it.",
    "Memory makes things up.": "Maybe it’s your recipe now.",
    "How are you holding up?": "How’s your day going?",
    "She left our door.": "She was heading away from the cottage.",
    "She came to the door.": "She was heading for our door.",
    "Send a pair to check the road": "I’d send two guards down the road together.",
    "Check names against the roster": "I’d read out the names and see who’s missing.",
    "Any word from the road?": "Any advice?",
    "I’ll let you work.": "See you around."
  },
  4: {
    "“I’ll keep the lamp lit.”": "Got it.",
    "Can you show me the way?": "I think I missed a turn. Can you help me find it on the map?",
    "Any word from the road?": "Any advice?",
    "I’ll let you work.": "See you around.",
    "I’ll remember that.": "Got it."
  },
  6: {
    "“I’ll keep the lamp lit.”": "Got it.",
    "Tell me about the lamps.": "How do you keep track of all those lamps?",
    "Not much.": "That first night? It’s all a blur.",
    "Can I ask something else?": "There’s something else I wanted to ask.",
    "Can you show me the way?": "Could you have a look at my map?",
    "Never mind, thanks.": "Actually, I know the way. Thanks.",
    "I’ll let you work.": "I’d better let you get back to it.",
    "See you around.": "See you next time.",
    "Tell me about the animals.": "How did you make friends with that hound?",
    "Which is your favourite?": "Be honest. Which one’s your favorite?",
    "You really love them.": "You’d do anything for them, wouldn’t you?",
    "Any word from the road?": "Any advice?",
    "I’ll remember that.": "Got it.",
    "What about you?": "What’s your story?",
    "That sounds lonely.": "I know that feeling.",
    "About that blank line…": "Remember our talk?"
  }
};
// Seen, never voiced: what the hero is doing where the take alone does not say it.
const actions={
  "“I’ll keep the lamp lit.”": "You promise to leave a light for him.",
  "“You gave me a home.”": "You thank him with the words he taught you.",
  "Yes. I want to stay.": "You nod yes and reach for the pen.",
  "What would Elias want?": "You ask what he would have wanted.",
  "Twenty-eight paces": "You write 28 paces beside the seven gaps.",
  "Thirty-two paces": "You write 32 paces beside the eight posts.",
  "One hundred": "You write 100 on the map.",
  "Who is already inside?": "You ask who’s still inside the walls.",
  "May I see the duty roster?": "You reach for the duty roster.",
  "I’ll ask for a spotter.": "You ask Daniel who could watch you practice.",
  "What if I stay?": "You ask what life would be like here."
};
export const replyAction=label=>actions[label]??'';
export function spokenReply(label, avatar){
  if (!spoken.has(label)) return label;
  return replies[Number(avatar)]?.[label] ?? replies.common[label] ?? label;
}
// A camp button normally reads as the hero words it. This substitute would hide the request.
export const choiceLabel=(label, avatar)=>
  label==='Can you show me the way?'&&Number(avatar)===1?label:spokenReply(label, avatar);

// A reply heard as captions only, muted or failed, still gives the hero the speaking
// turn. Identity matters: closing a previous page must not silence the next answer.
let captionTurn=null;
const heroFrame={speaker:'You',caption:true};
export const replyMotion=()=>captionTurn&&captionTurn.clip?.time==null?heroFrame:null;

// Waits for the recording and for reading time, whichever is longer, counting only
// foreground frames. done() runs at most once. cancel() or a closed page drops it.
// With manual set, the caller's game tick drives the clock.
export function sayReply(line,{action="",caption=null,words=caption,heading=null,alive,done,voice=sceneVoice(),manual=false}){
  let over=false;
  const clip=voice?.play('You',line,caption,heading);
  clip?.cover?.(words);
  captionTurn=cancel;
  cancel.clip=clip;
  function cancel(){
    if(captionTurn===cancel)captionTurn=null;
    if(over)return;
    over=true;
    clip?.stop();
  }
  function live(){
    if(!over&&!alive())cancel();
    return !over;
  }
  const gate=readingGate(()=>action&&action.length>line.length?action:line,live,ready=>{
    if(!ready||!live())return;
    cancel();
    done();
  });
  // Ask the clip first so it sees the app leave. Nothing commits while hidden.
  gate.hold=()=>!!clip?.held()||document.hidden;
  if(!manual)gate.start();
  return {cancel,tick(dt){if(!document.hidden&&live())gate.check(dt)}};
}
