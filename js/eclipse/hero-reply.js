import {readingGate} from './reading.js';
import {sceneVoice} from './voice.js';

// Exact choice labels that are speech. Actions and menu controls are never listed,
// so they stay silent. Each line needs a `You` cast recording per portrait.
export const HERO_LINES={
  story:[
    '“Am I tall for seven?”','“Why measure me tonight?”','“Can she go fast?”','“Is she mine?”',
    '“Who burned the ferry?”','“What’s she listening for?”','“Nobody ever comes this far.”',
    '“What if the monsters see the light too?”','“What’s in the tin?”','“Did my mother see this lamp?”',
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

// A caption-only reply still gives the hero the speaking turn. Identity
// matters here: closing a previous page must not silence the next answer.
let captionTurn=null;
const heroFrame={speaker:'You',caption:true};
export const replyMotion=()=>captionTurn?heroFrame:null;

// Waits for the recording and for reading time, whichever is longer, counting only
// foreground frames. done() runs at most once. cancel() or a closed page drops it.
// With manual set, the caller's game tick drives the clock.
export function sayReply(line,{caption=null,heading=null,alive,done,voice=sceneVoice(),manual=false}){
  let over=false;
  const clip=voice?.play('You',line,caption,heading);
  captionTurn=clip?null:cancel;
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
  const gate=readingGate(()=>line,live,ready=>{
    if(!ready||!live())return;
    cancel();
    done();
  });
  // Ask the clip first so it sees the app leave. Nothing commits while hidden.
  gate.hold=()=>!!clip?.held()||document.hidden;
  if(!manual)gate.start();
  return {cancel,tick(dt){if(!document.hidden&&live())gate.check(dt)}};
}
