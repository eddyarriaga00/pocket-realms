import {bond,greeting as recall,invitation} from './arlen-bonds.js';
import {confidences} from './confidences.js';
import {voices} from './voices.js';

const ask=['What stands out?','Who else knows?','And afterwards?','Why tell me?','Does it still matter?'];
const lead=['This part.','You do now.','Here’s the bit I left out.','Because I want you to know the whole of it.','It does. Listen.'];
const reply=['I believe you.','I have doubts.','I know that feeling.','Teach me something.','Can I help?'];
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
const cap=s=>s[0].toUpperCase()+s.slice(1);
export function conversation(f,name,greeting){
  const v=voices.get(name);
  if(!v)throw Error('Unknown speaker');
  const all=f.conversations??={}, m=all[name]??={tales:[]};
  const personal=confidences.get(name);
  const prior=m.advice;
  const outcome=prior&&personal.choices[prior.choice];
  let page=m.pending?'resume':'home',line='',intro=greeting;
  const menu=()=>{page='home';intro=''};
  const choice=(label,select)=>({label,select});
  function view(){
    const d=m.pending, subject=v.stories[d?.topic]?.[0];
    const count=m.tales.filter(Boolean).length;
    const understood=m.tales.some(t=>t?.reply===personal.value);
    const rank=['In conversation','One story told','Familiar','In confidence','In confidence','Confidants'][count];
    let text=line, options=[];
    const offer=invitation(f,name);
    if(page==='promise'&&offer){
      text=offer.text;
      options=offer.options.map(o=>choice(o.label,()=>{line=o.select();page='follow'}));
      options.push(choice('Another time',menu));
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
      text='We were talking about '+subject+'. Shall we pick up there?';
      options=[choice('Go on',()=>page='story'),choice('Something else',()=>{delete m.pending;menu()})];
    }else if(page==='home'){
      text=intro||(count?personal.callbacks[m.last]:v.hello);
      options=v.stories.map(([s],topic)=>choice((m.tales[topic]?'↻ ':'')+cap(s),()=>{m.pending={topic};page='story'}));
      options.unshift(choice('How are you?',()=>{line=v.day;page='small'}));
      if(!m.advice)options.push(choice(personal.title,()=>page='advice'));
      else if(prior&&!prior.resolved){
        text=intro||v.again;
        options.unshift(choice('About my advice',()=>page='result'));
      }else if(prior?.resolved){
        if(prior.favor){
          options.push(choice('Remember our talk?',()=>{line=outcome.secret;page='follow'}));
        }else{
          text=personal.boundary;
          if(count>prior.distance||count===5||understood)options.push(choice('I owe you an apology.',()=>{
            prior.favor=true;line=outcome.secret;page='follow';
          }));
          else options.push(choice('Can we start over?',()=>{line='Hear me out on something new first.';page='follow'}));
        }
      }
      if(!prior?.resolved||prior.favor){
        if(!intro&&(!prior||prior.resolved))text=recall(f,name)||text;
        if(offer)options.unshift(choice(offer.title,()=>page='promise'));
      }
      const news=f.sharedTale;
      const story=voices.get(news?.from)?.stories[news?.topic];
      const delivery=story&&all[news.from]?.tales[news.topic]?.end;
      if(m.returned){
        const {listener}=m.returned;
        options.unshift(choice('What '+listener+' said',()=>{
          line=m.returned.answer;page='follow';delete m.returned;
        }));
      }
      if(delivery>=4&&news.from!==name&&(delivery!==5||count>=2)){
        options.unshift(choice('Tell '+name+' about '+story[0],()=>{
          const pair=ties.find(([a,b])=>a===news.from&&b===name||b===news.from&&a===name);
          line=pair&&news.topic===(pair[0]==='Pell'?4:3)?pair[pair[0]===name?3:2]:
            'So that’s the story of '+story[0]+'. It reminds me of '+v.stories[news.topic][0]+'.';
          // Tell the original speaker what happened, even after a save and reload.
          all[news.from].returned={listener:name,topic:news.topic,answer:[
            'I didn’t expect anyone by that fire to remember '+story[0]+'. I’m glad '+name+' stayed.',
            'You chose '+name+'? Good. I can trust you both with '+story[0]+'.',
            'I heard someone humming on the road. Was that our song about '+story[0]+'?',
            'All the way to '+name+' already? Word of '+story[0]+' travels faster than I do.'
          ][delivery-4]};
          m.heard=news;delete f.sharedTale;page='heard';
        }));
      }else if(m.heard)options.unshift(choice('Remember '+m.heard.from+'?',()=>{line='I do. We talked about '+voices.get(m.heard.from).stories[m.heard.topic][0]+'.';page='heard'}));
    }else if(page==='small'||page==='heard'){
      const topic=page==='heard'?m.heard.topic:count%5;
      options=[choice('Ask about '+v.stories[topic][0],()=>{m.pending={topic};page='story'}),choice('Change subject',menu)];
      if(page==='small'&&(prior?.favor||(count>=3||understood)&&!prior?.resolved))options.unshift(choice('How are you, really?',()=>{line=v.confidence;page='confidence'}));
    }else if(page==='story'){
      const [,start,secret]=v.stories[d.topic];
      if(d.ask==null){
        text=start;options=ask.map((s,i)=>choice(s,()=>d.ask=i));
      }else if(d.reply==null){
        text=lead[d.ask]+' '+secret;options=reply.map((s,i)=>choice(s,()=>d.reply=i));
      }else if(d.share==null){
        text=personal.reactions[d.reply]+' Will you keep this between us?';
        options=['Keep it private','Pass it on'].map((s,i)=>choice(s,()=>d.share=i));
      }else{
        text=d.share?'All right. Who will you tell?':'How will you remember it?';
        options=endings.slice(d.share*4,d.share*4+4).map((s,i)=>choice(s,()=>{
          const end=d.share*4+i;
          m.tales[d.topic]={ask:d.ask,reply:d.reply,end};m.last=d.reply;
          if(d.share)f.sharedTale={from:name,topic:d.topic};
          else if(f.sharedTale?.from===name&&f.sharedTale.topic===d.topic)delete f.sharedTale;
          line=personal.partings[end];
          if(end===5)line+=' Pick someone you’ve heard at least two stories from.';
          delete m.pending;page='end';
        }));
        options.push(choice('Change my mind',()=>delete d.share));
      }
    }else{
      options=[choice('Keep talking',menu)];
      if(page==='end'&&f.sharedTale?.from===name&&m.tales[f.sharedTale.topic]?.end>=4){
        const topic=f.sharedTale.topic;
        const pair=ties.find(([a,b])=>(name===a||name===b)&&topic===(a==='Pell'?4:3));
        if(pair)options.unshift(choice('Who might know more?',()=>{
          const other=pair[0]===name?pair[1]:pair[0];
          line='Try '+other+'. If you bring up '+v.stories[topic][0]+', listen carefully to what they say.';page='follow';
        }));
      }
    }
    const path=bond(f,name);
    const relation=path==='race'?'Friendly rivals':path==='study'?'Study partners':path?'Kept your word':rank;
    return {text,options,rank:prior?.resolved?(prior.favor?'In your corner':'Keeping a distance'):relation};
  }
  return view;
}

export function openConversation(f,name,greeting,done,checkpoint){
  const view=conversation(f,name,greeting);
  const d=document.createElement('dialog');
  d.id='fireside';d.setAttribute('aria-labelledby','firesideName');
  d.innerHTML=`<style>
  #fireside{box-sizing:border-box;margin:auto;width:min(92vw,26rem);max-height:86vh;max-height:min(88dvh,calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 18px));overflow:auto;overscroll-behavior:contain;padding:0 16px 16px;color:#f6eddf;background:linear-gradient(135deg,#292028,#111016 65%);border:1px solid #876f5c;font:17px/1.4 Georgia,serif;touch-action:pan-y}
  #fireside::backdrop{background:#09081088}
  #fireside header{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;padding:10px 0;background:#211a21;border-bottom:1px solid #796658}
  #fireside small{display:block;color:#e4abbf;font:12px system-ui;letter-spacing:.09em;text-transform:uppercase}
  #fireside p{margin:14px 0;color:inherit;font:inherit}
  #fireside section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  #fireside button{white-space:normal;min-height:44px;height:auto;padding:7px 8px;background:#ffffff08;color:#f1d7ba;font:16px/1.25 Georgia,serif;border:1px solid #746151;border-radius:2px;touch-action:manipulation}
  #fireside button:active,#fireside button:focus-visible{background:#57394b}
  #fireside section button:last-child:nth-child(odd){grid-column:1/-1}
  </style><header><div><small></small><strong id="firesideName"></strong></div><button>Leave</button></header><p aria-live="polite"></p><section></section>`;
  d.querySelector('strong').textContent=name;
  d.querySelector('button').onclick=()=>d.close();
  d.onclose=()=>{d.remove();done()};
  function draw(){
    const {rank,text,options}=view();
    d.querySelector('small').textContent=rank;
    d.querySelector('p').textContent=text;
    d.querySelector('section').replaceChildren(...options.map(o=>{
      const b=document.createElement('button');b.textContent=o.label;
      b.onclick=()=>{
        if(!d.open||!d.contains(b))return;
        const m=f.conversations[name],prior=m.advice,favor=prior?.favor,before=f.dawn?.bonds?.[name];
        o.select();
        if(before!==f.dawn?.bonds?.[name]||prior!==m.advice||favor!==m.advice?.favor)checkpoint?.();
        draw();
      };
      return b;
    }));
    d.scrollTop=0;
  }
  draw();document.body.append(d);d.showModal();
}
