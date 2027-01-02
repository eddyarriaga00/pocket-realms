import {roadTalk} from './road-stories.js';
import {replyLine,sayReply} from './hero-reply.js';
import {account,confidence,parcelOffer,trusted} from './ward-memory.js';
import {bond,greeting as recall,invitation} from './arlen-bonds.js';
import {confidences} from './confidences.js';
import {realm,response} from './road-watch.js';
import {voices} from './voices.js';
import {focusStory,arrowChoice} from '../neutral-choice.js';
import {readingGate,pressGuard} from './reading.js';
import {CHILD} from './childhood.js';

// Both opening chapters share the recorded fireside replies, even on detours.
const CH3_AT=CHILD.findIndex(b=>b.kind==='card'&&b.n===3);
const ask=['What stands out?','Who else knows?','And afterwards?','Why tell me?','Does it still matter?'];
const lead=['This part.','You do now.','Here’s the bit I left out.','Because I want you to know the whole of it.','It does. Listen.'];
const reply=['I believe you.','I have doubts.','I know that feeling.','Teach me something.','Can I help?'];
// In Chapter One Elias answers the child, then offers a personal memory
// to keep or the old rule of the road to pass on. Indices are saved choices.
const young={
  reactions:[
    'Good.',
    'Take your time. I am not going on without you.',
    'I used to listen for wolves at night. Now I listen for your feet coming up the path.',
    '“Spread your hand. From your thumb to your little finger is one span. Tie a knot there, then measure again.”',
    'Walk with me, not in front of me.'
  ],
  share:['“The first time you took my hand, you could only hold one finger.”','“Every road must carry a stranger home.”'],
  repair:'I could put the kettle back on.'
};
// At the bridge Bram trades a workshop lesson for a confidence. Keep the
// saved reply and ending indices, including when resuming an older tale.
const bridge={
  reactions:[
    'I see you still trust my work.',
    'I call that a draw.',
    'I count every crossing until I hear boots on solid ground again.',
    'The bank wood rots from the heart out.',
    'Keep the edge level. Easy. There.'
  ],
  share:[
    'I made your pin and Elias’s from the same bent nail.',
    'Do you know what the little one asked me? “Can wood talk?”'
  ],
  partings:[
    'Elias would turn the clasp in his fingers while he waited for you to come home.',
    'What shall I cut above your mark? Your name, or a crescent moon?',
    'I’ll keep this above the bench. So I remember who I’m building for.',
    'I want to know you’ve got somewhere warm to sleep.',
    'I built that cottage step twice. Elias made me lower it the second time. Then he sat on it with his knees up around his ears and said it was perfect.',
    'I made your pin and Elias’s from the same bent nail.',
    'Count the boards when you cross.'
  ],
  callbacks:[
    'Still standing. So’s the bridge. I call that a draw.',
    'Walk on the nail heads. There’s a beam under every one.',
    'There’s room on this beam for two.',
    'I made the hook that held that lamp. Elias wore through two of them.',
    'You’ve the makings of a carpenter.'
  ]
};
// A remembered name and subject belong in the heading. Each voice has
// a first hearing, a reminder and four responses to the way the tale travelled.
const companionReplies=[
  'That reminds me of something that happened to me.',
  'I remember. We talked about it on the road.',
  'Did anyone stay to hear the end?',
  'I’m glad you found someone you could trust.',
  'Was that your tune I heard the other day?',
  'The story made it back here before you did.'
];
const roadReplies={
  'Old Bram':[companionReplies[0],companionReplies[1],companionReplies[0],
    'There’s room on this beam for two.',
    'They’ll add a span to the bridge with every telling.',companionReplies[5]],
  Ilsa:companionReplies, Pell:companionReplies,
  Kaji:companionReplies, Nettle:companionReplies, Mei:companionReplies,
  Tobin:companionReplies, Kestrel:companionReplies, Ash:companionReplies, Duun:companionReplies, Mira:companionReplies,
  'Elias':[
    'You know, that reminds me of something I never told you.',
    'I remember. You stopped halfway through to make sure I was listening.',
    'So somebody stayed by the fire to hear the end. I’m glad.',
    'You picked a good friend. That matters more than the story.',
    'I heard a tune on the way home. Was that yours?',
    'Well, our little story has gone further than my old boots have.'
  ],
  'Net mender':[
    'That reminds me of something I caught in my net.',
    'I remember. We talked while I worked on the net.',
    'I thought nobody was listening by that fire.',
    'You chose well. We can trust each other.',
    'I caught myself humming our song out on the water.',
    'That went further than any boat of mine.'
  ],
  'Reed cutter':[
    'That sounds like something I saw down by the river.',
    'I do. I remember just where we were standing.',
    'Someone was listening after all. I could hardly hear over that fire.',
    'Good. I trust you both.',
    'I heard our song across the river this morning.',
    'Word travels faster than the river runs.'
  ],
  'Kiln porter':[
    'That reminds me of my own days on the road.',
    'I remember. You told me while the cart was resting.',
    'I’m glad somebody stayed by the fire to listen.',
    'Good. Those are hands I can trust.',
    'Was that our song I heard on the road?',
    'Faster than a cart with two good wheels.'
  ],
  'Pass courier':[
    'That reminds me of a delivery I made once.',
    'I do. I thought about it all the way up the pass.',
    'Even by the fire, I never thought anyone would stay for the whole thing.',
    'Good choice. I know it’s in safe hands.',
    'I heard our song on the way down from the pass.',
    'Already? I ought to hire you.'
  ]
};
// Reconstruct the original choice from the saved reply without changing
// save data or relying on the most recent retelling of the same tale.
const reports=(subject,listener)=>[
  'I didn’t expect anyone by that fire to remember '+subject+'. I’m glad '+listener+' stayed.',
  'You chose '+listener+'? Good. I can trust you both with '+subject+'.',
  'I heard someone humming on the road. Was that our song about '+subject+'?',
  'All the way to '+listener+' already? Word of '+subject+' travels faster than I do.'
];
const endings=['Just between us','In my journal','I’ll draw it','Say nothing','Around the fire','One trusted friend','Make it a song','On the road'];
// Optional witness pairs. Only an explicit offer to share can open the other side.
const ties=[
 ['Elias','Sable','A wet ring? I set my glass on the sill that night. The bell in it had a cottage window behind it.','Ask where the glass came from. I dug a silvered shard out of the sill before you were tall enough to see over it.'],
 ['Old Bram','Wren','A rail down there explains the snag. My line came back with fresh pine curls in the hook.','Black water always comes up through the peg holes first. I thought it was pitch.'],
 ['Kiln porter','Nettle','I baked beside that brick once. The loaf split over it like a mouth.','The baker’s batch came from the same clay. I can show you the seam in the bank.'],
 ['Kestrel','Ilsa','That extra light is right under the one I moved. I think something is following the wick.','I walked the line of that shadow. It crosses my patrol route right where the third light appears.'],
 ['Lily','Leo','That was my spoon. The tapping came from the place where the shadow bent down. I tried to tap back.','I saw it reach for the lid. I thought it was your hand until I counted the fingers.'],
 ['Daniel','Duun','Six passengers? I heard six separate knocks under the cart before it sank.','I took the boards up after that trip. They were scored on the underside like someone had been counting days.'],
 ['Amelia','Ada Quill','Hold the letters up to my page. That last house has the same marks where the door should be.','I know that address. The door is there. They’ve just written it on the wrong side of the page.'],
 ['Hana','Sen','I put the nail beside the seal. It hummed until the ink vanished from the label.','I wound my thread round that seal once. It took the colour right out of the silk.'],
 ['Reed cutter','Net mender','I know the patch. That’s where I pulled the net up. Even the knots came out dry.','I could lay those reeds across the channel and you’d get to the other side dry. I wouldn’t try it twice.'],
 ['Pell','Mira','He knows I mend it? And here I was hiding the thread.','Those stitches are finer than mine. I leave a needle in the roll now.']
];
// Only a deliberate disclosure identifies the player to a road user.
// Store the actual cut on the listener, never a global rumour or story index.
const listeners={
  'Kiln porter':['I cursed that detour for a year. Two people walked away? I can spare the day.','All those wheels on the planks. I never heard what went in the water.'],
  'Pass courier':['I’ll mark the stones on my route sheet. Anyone coming after you ought to have a way out too.','Someone ought to tell the riders what that shortcut cost. I’ll keep your name out of it.'],
  'Reed cutter':['That explains the clean cut. I’d been blaming the winter ice.','I found roots tangled in the reeds for a week. Now I know why.'],
  'Net mender':['I wondered who could cut a rope that thick. I’d have needed both hands.','My boy was on that first cart across. I’ll tell him what you gave up.'],
  'Old Bram':['I can splice a rope. Wouldn’t know where to start on a man. Good cut.','You left me a sound bridge. Bring the damaged straps next time. I’ll mend them.'],
  Ilsa:['Two people home safe. There. That goes beside the cost of a new span.','I’ll add a line for the lost harvest. The road book only mentions the bridge.']
};
const watchNames={'Old Bram':'bram',Kaji:'kaji',Ilsa:'ilsa',Pell:'pell',Mei:'mei',Nettle:'nettle'};
function watchReply(f,name){
  const id=watchNames[name];
  if(!id)return '';
  const log=f.roadWatch?.[realm(id)];
  return log?.last?.id===id||log?.vote&&log.aid?.id===id?response(f,id):'';
}
const cap=s=>s[0].toUpperCase()+s.slice(1);
const validIndex=(n,length)=>Number.isInteger(n)&&n>=0&&n<length;
const record=m=>m&&typeof m==='object'&&!Array.isArray(m);
function validTopic(news){
  return validIndex(news?.topic,voices.get(news?.from)?.stories.length);
}
// Keep the longest coherent part of an interrupted story. Stale choices
// from a later question must not silently answer an earlier one.
function resumeTopic(m,stories){
  const d=m.pending;
  if(!d)return;
  if(!validIndex(d.topic,stories.length)){delete m.pending;return}
  if(!validIndex(d.ask,ask.length))delete d.ask;
  if(d.ask==null||!validIndex(d.reply,reply.length))delete d.reply;
  if(d.reply==null||!validIndex(d.share,2))delete d.share;
}
// Only replace generic greetings. A pending story, advice or a promise
// must still take priority when you meet again in another room.
function roomLines(name,house){
  if(house?.ill){
    if(name==='Leo')return ['Stay here a minute. Lily thinks I’m asleep.','My throat hurts. Would you do the talking?'];
    if(name==='Lily')return ['Mind the floorboard. I just got him to close his eyes.','He kept a little water down. I’m counting that.'];
    if(name==='Daniel')return ['We can talk here. I want to hear if he calls.','I’ve checked the latch three times. I need something to do.'];
    if(name==='Amelia')return ['Talk softly. Leo wakes up if he thinks we’re doing sums.','I keep starting the same sentence.'];
  }
  if(house?.family&&name==='Elias')return ['Come warm your hands. You can tell me while the pot’s on.','My hands are warm again. How about yours?'];
  if(house?.recovery&&name==='Elena')return ['Hold the cup with both hands. It’s still hot.','I’ll rest when that leg stops hurting him.'];
}
export function conversation(f,name,greeting,house,day){
  const v=voices.get(name);
  if(!v)throw Error('Unknown speaker');
  if(!record(f.conversations))f.conversations={};
  const all=f.conversations;
  const m=record(all[name])?all[name]:(all[name]={tales:[]});
  resumeTopic(m,v.stories);
  // Early advice records can lack a tale array. Preserve any indexed
  // stories and leave empty slots in place for the interrupted topic.
  if(!Array.isArray(m.tales))m.tales=v.stories.map((_,i)=>m.tales?.[i]??null);
  const room=roomLines(name,house);
  const personal=confidences.get(name);
  const early=f.child&&!f.child.done&&!f.done&&f.child.beat<CH3_AT;
  const first=early&&name==='Elias';
  const builder=early&&name==='Old Bram';
  const exchange=first?young:builder?bridge:null;
  const responses=early&&roadReplies[name];
  // Advice given in this chat pays off at the next meeting.
  const outcome=validIndex(m.advice?.choice,personal.choices.length)?personal.choices[m.advice.choice]:null;
  // Older resolved friendships may have a trust result but no branch.
  // Retain the relationship without inventing a private reply.
  if(!outcome&&!m.advice?.resolved)delete m.advice;
  const prior=m.advice;
  let source;
  let page=m.pending?'resume':'home',line='',intro=greeting;
  const menu=()=>{page='home';intro='';source=null};
  const choice=(label,select)=>({label,select});
  function view(){
    const d=m.pending, subject=v.stories[d?.topic]?.[0];
    const count=v.stories.reduce((n,_,i)=>n+(m.tales[i]?1:0),0);
    const understood=v.stories.some((_,i)=>m.tales[i]?.reply===personal.value);
    const rank=['In conversation','One story told','Familiar','In confidence','In confidence','Confidants'][count];
    let text=line, options=[], prompt;
    const run=page==='home'||page==='clinic'?parcelOffer(f,name):null;
    const crossing=page==='home'||page==='crossing'?account(f,name):'';
    const heard=crossing&&listeners[name]&&m.crossing===f.rescue;
    const familiar=trusted(f,name);
    const close=familiar||prior?.favor||(count>=3||understood)&&!prior?.resolved;
    const offer=page==='clinic'?run:page==='home'||page==='promise'?invitation(f,name):null;
    if((page==='promise'||page==='clinic')&&offer){
      text=offer.text;
      options=offer.options.map(o=>choice(o.label,()=>{line=o.select();page='follow'}));
      options.push(choice('Another time',menu));
    }else if(page==='crossing'){
      text=crossing;
      options=[choice('Keep talking',menu)];
      if(listeners[name]){
        const detail=listeners[name][f.rescue==='bridge'?0:1];
        if(heard)text=close?detail:'You told me how you got those two out. '+crossing;
        else options.unshift(choice(f.rescue==='bridge'?'I cut the ropes to save two lives.':'I cut the pack loose to save two lives.',()=>{
          m.crossing=f.rescue;
          line=close?detail:'That’s a hard call to make. I’ll remember what you told me.';
          page='follow';
        }));
      }
    }else if(page==='advice'){
      text=personal.question;
      options=personal.choices.map((branch,choiceIndex)=>choice(branch.label,()=>{
        m.advice={choice:choiceIndex};
        line=branch.answer;page='follow';
      }));
      options.push(choice('I need to think',menu));
    }else if(page==='result'){
      text=outcome.after;
      options=[
        choice(outcome.welcome?'I’m glad I listened.':'I should have listened.',()=>{
          prior.resolved=true;prior.favor=true;
          line=outcome.secret;page='follow';
        }),
        choice(outcome.welcome?'You owe me.':'I’d say it again.',()=>{
          prior.resolved=true;prior.favor=false;prior.distance=count;
          line=personal.boundary;page='follow';
        })
      ];
    }else if(page==='resume'){
      if(builder)prompt='Resume · '+cap(subject);
      text=builder?v.hello:'We were talking about '+subject+'. Shall we pick up there?';
      options=[choice('Go on',()=>page='story'),choice('Something else',()=>{delete m.pending;menu()})];
    }else if(page==='home'){
      text=intro||(count&&(builder?bridge:personal).callbacks[m.last])||room?.[0]||v.hello;
      options=v.stories.map(([s],topic)=>choice((m.tales[topic]?'↻ ':'')+cap(s),()=>{m.pending={topic};page='story'}));
      options.unshift(choice('How are you?',()=>{
        line=confidence(f,name)||watchReply(f,name)||room?.[1]||(name==='Old Bram'&&f.rescue==='bridge'?'Still standing. Can’t say the same for the old span.':v.day);
        page='small';
      }));
      if(!m.advice)options.push(choice(personal.title,()=>page='advice'));
      else if(prior&&!prior.resolved){
        text=intro||v.again;
        options.unshift(choice('About my advice',()=>page='result'));
      }else if(prior?.resolved){
        if(prior.favor){
          if(outcome)options.push(choice('Remember our talk?',()=>{line=outcome.secret;page='follow'}));
        }else{
          text=personal.boundary;
          if(count>prior.distance||count===5||understood)options.push(choice('I owe you an apology.',()=>{
            prior.favor=true;line=outcome?.secret||v.again;page='follow';
          }));
          else{
            if(first)prompt='Keeping a distance · hear a new story first';
            options.push(choice('Can we start over?',()=>{line=first?young.repair:'Hear me out on something new first.';page=first?'repair':'follow'}));
          }
        }
      }
      if(!prior?.resolved||prior.favor){
        if(!intro&&(!prior||prior.resolved)&&(!listeners[name]||!count))text=recall(f,name)||text;
        if(heard&&!intro&&(!prior||prior.resolved))text=f.rescue==='bridge'?'I remember you telling me why the span had to go.':'I remember what you told me about the lost pack.';
        if(crossing)options.unshift(choice('The old crossing',()=>page='crossing'));
        if(run)options.unshift(choice(run.title,()=>page='clinic'));
        if(offer)options.unshift(choice(offer.title,()=>page='promise'));
      }
      const news=f.sharedTale;
      const story=validTopic(news)&&voices.get(news.from).stories[news.topic];
      const delivery=story&&all[news.from]?.tales?.[news.topic]?.end;
      if(m.returned){
        const {listener}=m.returned;
        options.unshift(choice('What '+listener+' said',()=>{
          const {topic,answer}=m.returned;
          const subject=v.stories[topic]?.[0];
          const ending=responses&&subject?reports(subject,listener).indexOf(answer):-1;
          line=ending>=0?responses[2+ending]:answer;
          if(ending>=0)source=listener+' · '+subject;
          page='follow';delete m.returned;
        }));
      }
      if(validIndex(delivery,endings.length)&&delivery>=4&&news.from!==name&&(delivery!==5||!prior?.resolved&&count>=2||prior?.favor||familiar)){
        options.unshift(choice('Tell '+name+' about '+story[0],()=>{
          const pair=ties.find(([a,b])=>a===news.from&&b===name||b===news.from&&a===name);
          if(pair&&news.topic===(pair[0]==='Pell'?4:3))line=pair[pair[0]===name?3:2];
          else line=responses?responses[0]:
            'So that’s the story of '+story[0]+'. It reminds me of '+v.stories[news.topic][0]+'.';
          // Tell the original speaker what happened, even after a save and reload.
          all[news.from].returned={listener:name,topic:news.topic,answer:reports(story[0],name)[delivery-4]};
          m.heard=news;delete f.sharedTale;page='heard';
        }));
      }else if(validTopic(m.heard))options.unshift(choice('Remember '+m.heard.from+'?',()=>{line=responses?responses[1]:'I do. We talked about '+voices.get(m.heard.from).stories[m.heard.topic][0]+'.';page='heard'}));
    }else if(page==='small'||page==='heard'){
      const topic=page==='heard'?m.heard.topic:count%5;
      options=[choice('Ask about '+v.stories[topic][0],()=>{m.pending={topic};page='story'}),choice('Change subject',menu)];
      if(page==='small'&&close)options.unshift(choice('How are you, really?',()=>{line=v.confidence;page='confidence'}));
    }else if(page==='story'){
      const [,start,secret]=v.stories[d.topic];
      if(d.ask==null){
        text=start;options=ask.map((s,i)=>choice(s,()=>d.ask=i));
      }else if(d.reply==null){
        // Keep the child's question, then use the speaker's complete recorded answer.
        if(responses)prompt=cap(subject);
        text=responses?secret:lead[d.ask]+' '+secret;
        options=reply.map((s,i)=>choice(s,()=>d.reply=i));
      }else if(d.share==null){
        if(exchange)prompt=cap(subject);
        text=exchange?exchange.reactions[d.reply]:personal.reactions[d.reply]+' Will you keep this between us?';
        options=['Keep it private','Pass it on'].map((s,i)=>choice(s,()=>d.share=i));
      }else{
        if(exchange)prompt=d.share?'Words to pass on':'A memory to keep';
        text=exchange?exchange.share[d.share]:d.share?'All right. Who will you tell?':'How will you remember it?';
        options=endings.slice(d.share*4,d.share*4+4).map((s,i)=>choice(s,()=>{
          const end=d.share*4+i;
          m.tales[d.topic]={ask:d.ask,reply:d.reply,end};m.last=d.reply;
          if(d.share)f.sharedTale={from:name,topic:d.topic};
          else if(f.sharedTale?.from===name&&f.sharedTale.topic===d.topic)delete f.sharedTale;
          line=builder&&end<7?bridge.partings[end]:personal.partings[end];
          if(builder)source=end===5?'Trusted friend · Earn trust or hear two stories':endings[end]+' · '+subject;
          else if(end===5)line+=' Choose someone who trusts you or has told you two stories.';
          delete m.pending;page='end';
        }));
        options.push(choice('Change my mind',()=>delete d.share));
      }
    }else{
      options=[choice('Keep talking',menu)];
      if(page==='repair'){
        prompt='Rebuilding trust · hear a new story first';
        const topic=v.stories.findIndex((_,i)=>!m.tales[i]);
        if(topic>=0)options.unshift(choice(cap(v.stories[topic][0]),()=>{m.pending={topic};page='story'}));
      }
      if(page==='end'&&f.sharedTale?.from===name&&m.tales[f.sharedTale.topic]?.end>=4){
        const topic=f.sharedTale.topic;
        const pair=ties.find(([a,b])=>(name===a||name===b)&&topic===(a==='Pell'?4:3));
        if(pair)options.unshift(choice('Who might know more?',()=>{
          const other=pair[0]===name?pair[1]:pair[0];
          if(builder){
            source='Ask '+other+' · '+v.stories[topic][0];
            line='Black water always comes up through the peg holes first. I thought it was pitch.';
          }else line='Try '+other+'. If you bring up '+v.stories[topic][0]+', listen carefully to what they say.';
          page='follow';
        }));
      }
    }
    if(page==='home'&&(!prior?.resolved||prior.favor)){
      const memory=roadTalk(f,name,day);
      if(memory)options.unshift(choice(memory[0],()=>{line=memory[1];page='follow'}));
    }
    if(responses&&page==='heard'){
      const {from,topic}=m.heard;
      prompt=from+' · '+voices.get(from).stories[topic][0];
    }else if((page==='follow'||page==='end')&&source)prompt=source;
    const path=bond(f,name);
    const relation=path==='race'?'Friendly rivals':path==='study'?'Study partners':path?'Kept your word':familiar&&count<3?'Trusted':rank;
    return {text,options,prompt,replay:!!responses,rank:prior?.resolved?(prior.favor?'In your corner':'Keeping a distance'):relation};
  }
  return view;
}

export function openConversation(f,name,greeting,done,checkpoint,house,day,voice,fullCaptions=false){
  const view=conversation(f,name,greeting,house,day);
  const d=document.createElement('dialog');
  d.id='fireside';d.setAttribute('aria-labelledby','firesideName');
  d.innerHTML=`<style>
  body:has(#fireside[open]) :is(#hud,#ui){visibility:hidden}
  #fireside{box-sizing:border-box;margin:auto;width:min(92vw,26rem);max-height:86vh;max-height:min(88dvh,calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 18px));overflow:auto;overscroll-behavior:contain;padding:0 16px 16px;color:#f6eddf;background:linear-gradient(135deg,#292028,#111016 65%);border:1px solid #876f5c;font:17px/1.4 Georgia,serif;touch-action:pan-y}
  #fireside::backdrop{background:#09081088}
  #fireside header{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;padding:10px 0;background:#211a21;border-bottom:1px solid #796658}
  #fireside small{display:block;color:#e4abbf;font:12px system-ui;letter-spacing:.09em;text-transform:uppercase}
  #fireside p{margin:14px 0;color:inherit;font:inherit}
  #fireside section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  #fireside button{white-space:normal;min-height:44px;height:auto;padding:7px 8px;background:#ffffff08;color:#f1d7ba;font:16px/1.25 Georgia,serif;border:1px solid #746151;border-radius:2px;touch-action:manipulation}
  #fireside button:active,#fireside button:focus-visible{background:#57394b}
  #fireside section button:last-child:nth-child(odd){grid-column:1/-1}
  @media(min-width:540px) and (max-height:500px){
    #fireside{width:min(36rem,calc(100vw - var(--sl,0px) - var(--sr,0px) - 24px));inset-inline:var(--sl,0px) var(--sr,0px);padding:0 12px 12px}
    #fireside header{padding:6px 0}
    #fireside p{margin:8px 0}
    #fireside section:has(>button:nth-child(7)){grid-template-columns:repeat(3,minmax(0,1fr))}
    #fireside section:has(>button:nth-child(7)) button:last-child{grid-column:auto}
    #fireside section:has(>button:nth-child(7)) button:last-child:nth-child(3n+1){grid-column:1/-1}
  }
  </style><header><div><small></small><strong id="firesideName"></strong></div><button>Leave</button></header><p aria-live="polite"></p><section></section>`;
  d.querySelector('strong').textContent=name;
  const leave=d.querySelector('button'),caption=()=>d.querySelector('p').textContent;
  let clip=null,replying=null;
  d.onclose=()=>{replying?.cancel();clip?.stop();d.remove();done()};
  const settle=()=>focusStory(d,d.querySelectorAll('section button'));
  // Remember completed lines for conversations that allow instant backtracking.
  const told=new Set();
  const gate=readingGate(caption,()=>d.open&&d.isConnected,ready=>{
    if(replying||!ready||told.has(caption()))return;
    told.add(caption());
    hold(false);
    settle();
  });
  const ready=()=>!replying&&(told.has(caption())||gate.check());
  function hold(wait){
    leave.disabled=wait;
    for(const b of d.querySelectorAll('section button'))b.disabled=wait;
  }
  pressGuard(d,ready);
  leave.onclick=()=>{if(ready())d.close()};
  d.oncancel=e=>{e.preventDefault();if(ready())d.close()};
  // The hero says a spoken answer before it takes effect. Leaving drops it.
  function answerAloud(line,apply){
    clip?.stop();clip=null;
    gate.restart();
    d.querySelector('strong').textContent='You';
    d.querySelector('p').textContent=line;
    d.querySelector('section').replaceChildren();
    d.scrollTop=0;
    leave.disabled=true;
    replying=sayReply(line,{caption:fullCaptions?null:d.querySelector('p'),words:d.querySelector('p'),heading:d.querySelector('strong'),voice,
      alive:()=>d.open&&d.isConnected,
      done:()=>{replying=null;d.querySelector('strong').textContent=name;apply()}});
  }
  function draw(){
    const {rank,text,options,prompt,replay}=view();
    d.querySelector('small').textContent=prompt||rank;
    d.querySelector('p').textContent=text;
    d.querySelector('section').replaceChildren(...options.map(o=>{
      const b=document.createElement('button');b.textContent=o.label;
      const apply=()=>{
        const m=f.conversations[name],prior=m.advice,favor=prior?.favor;
        const before=f.dawn?.bonds?.[name],parcel=f.dawn?.parcel;
        const disclosed=m.crossing,shared=f.sharedTale,pending=m.pending,returned=m.returned;
        const question=pending?.ask,response=pending?.reply,sharing=pending?.share;
        o.select();
        // Commit before painting the reply. Reading, backing out of a
        // request and scrolling don’t trigger synchronous storage writes.
        if(parcel!==f.dawn?.parcel||before!==f.dawn?.bonds?.[name]||prior!==m.advice||favor!==m.advice?.favor||
           disclosed!==m.crossing||shared!==f.sharedTale||returned!==m.returned||
           pending&&(!m.pending||question!==pending.ask||response!==pending.reply||sharing!==pending.share))checkpoint?.();
        draw();
      };
      b.onclick=()=>{
        if(replying||!d.open||!d.contains(b)||!ready())return;
        const line=replyLine(o.label);
        if(line)answerAloud(line,apply);
        else apply();
      };
      return b;
    }));
    gate.restart();
    clip?.stop();
    // Replaying an opening chapter answer must also reset its input lock.
    // Other conversations still allow instant backtracking.
    if(replay)told.delete(text);
    clip=!told.has(text)?voice?.play(name,text,fullCaptions?null:d.querySelector('p')):null;
    clip?.cover?.(d.querySelector('p'));
    if(clip)gate.hold=clip.held;
    hold(!ready());
    if(d.open)settle();
    d.scrollTop=0;
    d.querySelector('section').scrollTop=0;
    d.querySelector('p').scrollTop=0;
  }
  d.onkeydown=e=>{
    e.stopPropagation();
    if(e.repeat&&(e.key==='Enter'||e.key===' '||e.key==='Escape'))e.preventDefault();
    arrowChoice(e,d.querySelectorAll('section button'));
  };
  draw();document.body.append(d);d.showModal();settle();
  gate.start();
}
