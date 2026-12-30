import {lineSeconds} from './line-time.js';
import {focusStory,arrowChoice} from './neutral-choice.js';
// The Long Dive • first visit to Floor 1. All shots use the live plaza and
// the selected hero. Only small decision keys and a page number go in a save.
const memories = [
  {label:'A kitchen window', detail:'Someone left the light on.',
    voice:'The latch sticks. I have to lift the frame with both hands. There’s a paper star taped to the glass, and one point has come loose.',
    reply:'Draw that star for me. There. Now if you forget which window is yours, we can find it together.',
    bram:'Ilsa showed me your star. I’ve cut one into the bedpost. Feel for the short point in the dark.'},
  {label:'The last train', detail:'I promised to meet someone.',
    voice:'I’m holding two tickets. The train is already pulling in. I keep looking up the stairs for a yellow umbrella.',
    reply:'Two tickets. Keep both. If you remember who the other one belongs to, I’ll help you look through the passenger lists.',
    bram:'I put a little drawer under the bed for your tickets. Keep the second one dry. Someone might still need it.'},
  {label:'A piano lesson', detail:'I remember the wrong note.',
    voice:'I miss the same key three times. Someone beside me plays the mistake back as a little tune. We’re both laughing too hard to finish.',
    reply:'Hum it into my reader. Don’t fix the note. Anyone can play the right one.',
    bram:'I heard the tune on Ilsa’s reader. This floorboard squeaks on the very same note. I’ll leave it loose.'}
];
const supplies = [
  {label:'First aid',detail:'2 bandages · restore health',item:'bandage',n:2,
    reply:'Keep these dry. Open Backpack, then Kit, when you need to bandage a cut. Don’t wait until you’re on the ground.'},
  {label:'A fire kit',detail:'6 wood + 3 stone · craft a campfire',item:'wood',n:6,
    reply:'There’s enough wood and stone for a fire. Craft one in your backpack. It stays in Kit until you choose a spot to light it.'},
  {label:'Trail food',detail:'3 cooked meals · eat on the road',item:'cooked',n:3,
    reply:'Three meals, still warm. Eat from the Food tab in your backpack. Bram swears the last one tastes better if you share it.'}
];
const questions=[
  ['Can we get out?', 'The launch guide promised a way home at the top. The first gate is still sealed. The Hollow holds it, and we’ve lost too many people trying to get past.'],
  ['What if I fall?', 'You wake up again. That sounds good until your brother sits across from you at breakfast and you have to ask him his name. We write things down now.'],
  ['Where is it safe?', 'Inside the city lights, monsters can’t hunt you. Traffic still runs and the police still work. The minute you leave those lights, watch the road for static.']
];
// Diegetic cards use only fixed strings and vector shapes. No image loading
// or extra draw calls in the world renderer.
const broadcast=[
  ['◈  TOWER NETWORK','10,000 / 10,000','All divers connected'],
  ['◈  TOWER NETWORK','Exit unavailable','Retrying connection…'],
  ['◇  AGENCY REGISTER','40 days','No new arrivals'],
  ['✦  RECOVERED ENTRY','10,001','No licence on file']
];
const keepsakes=[
  '<path d="M7 28h82M19 28V7h56v21M47 7v21"/><path fill="#ffd89c" d="m61 9 2 5 6 1-5 3 1 5-4-3-5 3 2-5-5-3 6-1z"/>',
  '<g transform="rotate(-9 38 16)"><rect x="9" y="6" width="43" height="21" rx="3"/><path d="M16 13h19m-19 6h11m13-13v21"/></g><g transform="rotate(8 65 17)"><rect fill="#172438" x="43" y="7" width="43" height="21" rx="3"/><path d="M50 14h19m-19 6h11M76 7v21"/></g>',
  '<path d="M7 9h82M7 16h82M7 23h82M27 22V5h17v14m20 3V5l7 4"/><g fill="#ffd89c"><ellipse cx="23" cy="23" rx="4" ry="3"/><ellipse cx="40" cy="20" rx="4" ry="3"/><ellipse cx="60" cy="23" rx="4" ry="3"/></g>'
];
export function openingRecord(record){
  if(!record?.done)return '';
  const memory=memories[record.memory], supply=supplies[record.supply];
  return 'On launch night, ten thousand divers lost their way out of the tower. Forty days later I woke beside the Aozora shrine. The register had no room for my name.'+
    (memory?' The first thing I remembered was '+memory.label.toLowerCase()+'.':'')+
    (supply?' Ilsa gave me '+supply.detail.split(' · ')[0]+'.':'');
}
export const bramMemory=record=>record?.done?memories[record.memory]?.bram:'';

export function openPrologue({P,ilsa,save,sfx,babble,settings,finish}){
  const record=P.stats.opening;
  const memory=()=>memories[record.memory] || memories[0];
  const supply=()=>supplies[record.supply] || supplies[0];
  const shots=[
    ['orbitHi','Launch night','The Long Dive','Launch broadcast',
      'Welcome to Aozora, the first floor of the tower. Ten thousand divers are connected. There are a hundred floors above the sea. You can leave at any time from your menu.'],
    ['crane','23:59 · Floor 01','The last announcement','Station recording',
      '“The last train for the coast is now boarding.” The announcement repeats. On ten thousand wrist screens, the exit button turns grey.'],
    ['wide','Day 01 → Day 40','The morning roll call','Agency log',
      'At dawn we called every name in the launch register. By the second week we had to show some people their signatures before they believed us. This morning the bench under the shrine was empty.'],
    ['med','Day 41 · Aozora','A voice in the static','Margin',
      'A loose page lifts out of the register. A line appears in the binding, below the last printed name. “Diver 10,001. Origin missing. Can you hear me?”'],
    ['close','Inside the signal','Hold on to something','Margin',
      'I can carry one memory across the gap. Think of a sound, a face, a place you know by touch. What comes back first?', 'memory'],
    ['med','The first memory','',P.name,()=>memory().voice],
    ['ots','Shrine plaza','Wake up','Ilsa',
      'Easy. You’re in Aozora. I’m Ilsa, with the Agency. You were talking in your sleep. Here, give me your hand. I’m going to write this on the back of your wrist.'],
    ['med','Shrine plaza','','Ilsa',()=>memory().reply],
    ['close','Agency briefing','Before you stand','Ilsa',
      'Your coat has a launch patch. I haven’t seen a clean one in forty days. We’ve got a minute before my patrol leaves. What do you want to know?', 'ask'],
    ['wide','East patrol','One spare parcel','Ilsa',
      'We keep a few supplies here for people who wake up alone. Take one parcel. The others stay on the bench for whoever comes next.', 'supply'],
    ['med','Packed for the road',()=>supply().label,'Ilsa',()=>supply().reply],
    ['low','Floor 01 · Lantern Coast','The missing name','Margin',
      'The reader chirps. Beneath your name, a second line flickers into view. “If they ask when you arrived, tell them when you woke up.” Ilsa turns the screen toward you.']
  ];
  const dialog=document.createElement('dialog');
  dialog.id='opening';dialog.setAttribute('aria-label','The Long Dive prologue');
  dialog.innerHTML=`<header><div><small>The Long Dive</small><b></b></div></header>
    <aside aria-hidden="true"></aside>
    <div class="opPanel"><div aria-live="polite" aria-atomic="true"><small></small><h2></h2><p></p></div>
    <div class="opAnswers"></div><nav><button data-prev>‹ Back</button><span></span><button data-next>Continue ›</button></nav></div>`;
  document.body.append(dialog);
  const el=s=>dialog.querySelector(s), next=el('[data-next]'), answers=el('.opAnswers');
  let i=Number.isInteger(record.page) && shots[record.page]?record.page:0, elapsed=0, answer=-1, closed=false;
  const read=value=>typeof value==='function'?value():value;
  let remaining = 0;
  function lock(value) {
    next.disabled = value;
    answers.inert = value;
    el('[data-prev]').disabled = value || i===0;
    dialog.classList.toggle('readingLine',value);
    if (!value && !answers.children.length && !next.hidden) next.focus({preventScroll:true});
  }
  function draw(){
    const [,place,title,who,text,kind]=shots[i];
    const asking=answer>=0;
    dialog.dataset.phase=i<3?'archive':i<6?'signal':'plaza';
    const card=el('aside');
    card.hidden=i>=4 && i!==5;
    if(i<4){
      const [label,value,detail]=broadcast[i];
      card.innerHTML=`<small>${label}</small><strong>${value}</strong><span>${detail}</span>`;
    }else if(i===5){
      card.innerHTML=`<svg viewBox="0 0 96 34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${keepsakes[record.memory] || keepsakes[0]}</svg><span>Memory secured</span>`;
    }
    elapsed=0;P.cutTalk=i===5?1:0;ilsa.cutTalk=i>=6 && i<=10?1:0;
    el('header b').textContent=place;
    el('.opPanel small').textContent=who;
    el('h2').textContent=asking?questions[answer][0]:read(title);
    el('p').textContent=asking?questions[answer][1]:read(text);
    el('nav span').textContent=(i+1)+' / '+shots.length;
    remaining=lineSeconds(el('p').textContent);
    lock(remaining>0);
    next.hidden=!!kind && kind!=='ask';
    next.textContent=asking?'Ask more ›':kind==='ask'?'I’m ready ›':i===shots.length-1?'Meet Ilsa ›':'Continue ›';
    answers.replaceChildren();
    const options=asking?[]:kind==='memory'?memories:kind==='supply'?supplies:kind==='ask'?questions:[];
    options.forEach((opt,index)=>{
      const button=document.createElement('button');
      button.dataset.pick=index;
      button.textContent=opt.label || opt[0];
      if(opt.detail){
        const detail=document.createElement('span');detail.textContent=opt.detail;button.append(detail);
      }
      if(kind==='ask'?(record.asked||0)&(1<<index):record[kind]===index)button.className='chosen';
      answers.append(button);
    });
    el('.opPanel').scrollTop=0;
    focusStory(dialog,options.length?answers.children:[next]);
    if(ilsa.cutTalk || P.cutTalk)babble(ilsa.cutTalk?270:330);
    else sfx(i===3?'bell':'page');
    record.page=i;save();
  }
  function end(skipped){
    if(closed)return;
    closed=true;
    P.cutTalk=ilsa.cutTalk=0;
    dialog.close();dialog.remove();
    document.body.classList.remove('prologue');
    record.done=true;record.skipped=skipped;delete record.page;
    if(!supplies[record.supply])record.supply=0;
    finish(supply());
  }
  function advance(){
    if(answer>=0)answer=-1;
    else if(next.hidden)return;
    else if(i===shots.length-1)return end(false);
    else i++;
    draw();
  }
  function back(){
    if(answer>=0)answer=-1;
    else if(i>0)i--;
    else return;
    draw();
  }
  dialog.onclick=e=>{
    const b=e.target.closest('button');if(!b || closed)return;
    if(remaining>0)return;
    if(b.hasAttribute('data-prev'))return back();
    if(b===next)return advance();
    const kind=shots[i][5], index=+b.dataset.pick;
    if(kind==='ask'){record.asked=(record.asked||0)|(1<<index);answer=index;}
    else{record[kind]=index;i++;}
    draw();
  };
  dialog.oncancel=e=>e.preventDefault();
  document.body.classList.add('prologue');dialog.showModal();draw();
  return {
    tick(dt){
      if(document.hidden)return;
      elapsed=Math.min(1,elapsed+dt/7);
      if(remaining>0 && (remaining-=dt)<=0)lock(false);
    },
    view(){
      const cam=shots[i][0], reverse=i===3 || i===4 || i===5 || i===11;
      return {cam,id:'arrival'+i,u:settings.calm?0:elapsed,side:i%2?1:-1,
        A:{x:reverse?ilsa.x:P.x,y:reverse?ilsa.y:P.y,h:1},
        B:{x:reverse?P.x:ilsa.x,y:reverse?P.y:ilsa.y,h:1}};
    },
    key(e){
      if((e.repeat||remaining>0||e.code==='Escape') && /^(Space|Enter|Escape|ArrowLeft|ArrowRight|Digit[123])$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();return;}
      else if(e.code==='ArrowLeft'){e.preventDefault();back();}
      else if(e.code==='ArrowRight'){e.preventDefault();advance();}
      else if(/^Digit[123]$/.test(e.code)){e.preventDefault();answers.children[Number(e.code.at(-1))-1]?.click();}
      else arrowChoice(e,answers.children);
      e.stopImmediatePropagation();
    }
  };
}
