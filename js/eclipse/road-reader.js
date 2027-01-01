import {focusStory,arrowChoice} from '../neutral-choice.js';
import {stories,location,sites,storyById} from './road-stories.js';
import {pageReader,sceneVoice,narrated} from './voice.js';
import {readingGate,pressGuard} from './reading.js';
import {replyLine,sayReply} from './hero-reply.js';

const firstClue='Follow red knots west from the Old Logging Road. Inspect the rope bed under the rock.';
const coldClue='Light the cold lamp under the Listening Rock, west of the Old Logging Road.';
const listen=text=>narrated('story-page',text)?
  '<button type="button" class="meet" data-road-listen>Listen</button>':'';

// Reuse the exact words on the current card, including the next-day letter.
// Listening never reopens an encounter or changes the player's route.
let reading;
export function stopRoadReading(){
  if(!reading)return;
  reading.clip.stop();
  reading.button.textContent='Listen';
  reading=null;
}
export function listenToStory(button){
  const same=reading?.button===button;
  stopRoadReading();
  if(same)return;
  const text=button.closest('article')?.querySelector('p')?.textContent;
  if(!narrated('story-page',text))return;
  const clip=sceneVoice()?.play('Narrator',text);
  if(!clip)return false;
  reading={button,clip};
  button.textContent='Stop';
  requestAnimationFrame(function tick(){
    if(reading?.clip!==clip)return;
    if(!button.isConnected||button.closest('details:not([open])')||!clip.held())stopRoadReading();
    else requestAnimationFrame(tick);
  });
}

export function storyPages(f,day,marker,canMark,esc){
  let active='',leads='',finished='';
  for(const q of stories){
    const key=f.errands?.[q.id],s=q.step(f,day);
    if(s?.done){
      finished+='<article><h3>'+esc(q.title)+'</h3><p>'+esc(s.line)+'</p>'+listen(s.line)+'</article>';
      continue;
    }
    if(!s&&key!==undefined)continue;
    const goal=location(q,f,day),marked=marker?.field==='roadStory'&&marker.story===q.id;
    const summary=s?.hint||(f.step>=3?coldClue:firstClue);
    const name=key?q.title:q.id==='thread'&&!s?'Red knots':q.title;
    const button=canMark?'<button type="button" class="meet" data-road-mark="'+q.id+'">'+(marked?'Remove pin':marker?'Replace pin':'Mark trail')+'</button>':'';
    const card='<article class="jentry"><small>'+esc(goal.name)+'</small><h3>'+esc(name)+'</h3><p>'+esc(summary)+'</p><div class="roadActions">'+button+listen(summary)+'</div></article>';
    if(key)active+=card;else leads+=card;
  }
  return '<section class="roadStories"><h4 class="jsec">Forest stories</h4>'+
    (active&&!canMark?'<p>Pick these up again while exploring the Lost Forest.</p>':'')+active+
    (leads&&canMark?'<details class="jentry"'+(!active?' open':'')+'><summary>Rumours along the road</summary>'+leads+'</details>':'')+
    (finished?'<details class="jentry"><summary>How I left things</summary>'+finished+'</details>':'')+'</section>';
}

// All decisions are explicit. Back before a choice changes nothing. Closing
// the reply, suspending Safari or reloading can never grant the reward again.
export function readStory(offer,s,commit,pin,finish){
  const q=offer.title?offer:storyById(offer.roadStory);
  const d=document.createElement('dialog');
  d.id='roadReader';d.dataset.place=s.at;
  if(offer.villain)d.dataset.villain=offer.villain;
  d.pageStart=performance.now();
  d.setAttribute('aria-labelledby','roadName');
  d.setAttribute('aria-describedby','roadLine');
  d.innerHTML='<div class="roadWords"><small id="roadName"></small><strong></strong><p id="roadLine" aria-live="polite"></p></div><div class="roadAnswers"><p></p><section></section></div>';
  const title=d.querySelector('small'),speaker=d.querySelector('strong'),line=d.querySelector('#roadLine'),
    next=d.querySelector('.roadAnswers p'),row=d.querySelector('section');
  let closed=false,acted=false,clip=null,replying=null;
  // A confrontation waits for both the speaker and any journal narration.
  const gate=offer.roadStory||offer.villain?readingGate(()=>line.textContent,()=>{
    if(!closed&&d.isConnected)return true;
    clip?.stop();return false;
  },ready=>{
    for(const b of row.children)b.disabled=!ready;
    if(ready)focusStory(d,row.children);
  }):null;
  const ready=()=>!gate||gate.check();
  pressGuard(d,ready);
  function speak(who){
    if(!gate)return;
    const reader=pageReader(who,line.textContent);
    if(offer.villain&&reader==='Narrator')speaker.textContent='Your journal';
    if(offer.signs&&reader!=='Narrator'&&reader!=='You')speaker.textContent=reader+' · memory';
    d.dataset.reader=reader;
    clip=sceneVoice()?.play(reader,line.textContent,line,speaker);
    clip?.cover?.(line);
    if(clip)gate.hold=clip.held;
    const waiting=!gate.check();
    for(const b of row.children)b.disabled=waiting;
  }
  function end(){
    if(closed)return;
    closed=true;
    replying?.cancel();
    clip?.stop();
    if(d.open)d.close();
    d.remove();
    finish();
  }
  const button=(text,fn,back=false)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=text;
    if(back)b.className='roadLater';
    if(gate)b.disabled=true;
    b.onclick=e=>{e.stopPropagation();if(!closed&&!replying&&d.open&&row.contains(b)&&ready())fn()};
    row.append(b);return b;
  };
  const prayer=offer.roadStory==='bell'&&s.at==='shrine';
  const sign=offer.signs?.[s.part];
  title.textContent=prayer?'In memory of my brother · The kiln porter':
    sign||q.title;
  // These observations come from the journal, not the selected hero.
  speaker.textContent=gate&&s.speaker==='You'&&narrated('story-page',s.line)?'Your journal':
    gate&&s.speaker==='Nell'?'Nell’s letter':s.speaker;
  line.textContent=s.line;
  function respond(a){
    const answer=commit(a.next);
    if(!answer){end();return}
    d.dataset.answered='yes';
    d.dataset.action=answer.short?'short':a.next;
    d.actionStart=performance.now();
    if(prayer)title.textContent=q.title;
    let reward=answer.reward;
    if(offer.signs){
      title.textContent=answer.short?q.title:offer.signs[a.next==='thanks'?'after':a.next]||q.title;
      if(a.next==='reason'&&!answer.short)reward='Willow bark tomorrow · '+reward;
    }
    // Stop the old take before its caption is replaced.
    clip?.stop();clip=null;gate?.restart();
    speaker.textContent=answer.heading??(answer.next.done?'Story complete':sites[s.at].name);
    line.textContent=answer.reply;
    d.querySelector('.roadWords').scrollTop=0;
    next.textContent=answer.next.done?reward:answer.next.hint;
    row.replaceChildren();
    button(offer.signs&&a.next==='fight'?'Break the bottles':'Continue',end);
    const answered=performance.now();
    // Place the destination action away from rapid taps on Continue.
    if(!answer.next.done&&!answer.following)button(answer.hasPin?'Replace map pin':'Mark trail',()=>{if(performance.now()-answered>350){pin();end()}});
    else if(answer.following)next.textContent+='  ·  Trail marked';
    speak(offer.villain?(answer.heading??s.speaker):'Narrator');
    focusStory(d,row.children);
  }
  // Only a spoken action is said first. Closing during it commits nothing.
  for(const a of s.actions)button(a.label,()=>{
    if(acted)return;
    acted=true;
    const said=replyLine(a.label);
    if(!said){respond(a);return}
    clip?.stop();clip=null;gate?.restart();
    d.dataset.reader=speaker.textContent='You';
    line.textContent=said;
    row.replaceChildren();
    replying=sayReply(said,{caption:line,heading:speaker,alive:()=>!closed&&d.open&&d.isConnected,
      done:()=>{replying=null;respond(a)}});
  });
  if(s.actions.length)button(s.back||'Another time',end,true);
  else button(s.close||'Fold the note',end);
  d.addEventListener('cancel',e=>{e.preventDefault();if(!replying&&ready())end()});
  d.addEventListener('close',end,{once:true});
  d.onkeydown=e=>{e.stopPropagation();arrowChoice(e,row.children)};
  document.body.append(d);
  d.showModal();
  speak(s.speaker);
  focusStory(d,row.children);
  gate?.start();
}
