import {focusStory,arrowChoice} from '../neutral-choice.js';
import {stories,location,sites,storyById} from './road-stories.js';

const firstClue='Follow red knots west from the Old Logging Road. Inspect the rope bed under the rock.';
export function storyPages(f,day,marker,canMark,esc){
  let active='',leads='',finished='';
  for(const q of stories){
    const key=f.errands?.[q.id],s=q.step(f,day);
    if(s?.done){
      finished+='<article><h3>'+esc(q.title)+'</h3><p>'+esc(s.line)+'</p></article>';
      continue;
    }
    if(!s&&key!==undefined)continue;
    const goal=location(q,f,day),marked=marker?.field==='roadStory'&&marker.story===q.id;
    const summary=s?.hint||(f.step>=3?'Light the cold lamp under the Listening Rock, west of the Old Logging Road.':firstClue);
    const name=key?q.title:q.id==='thread'&&!s?'Red knots':q.title;
    const button=canMark?'<button type="button" class="meet" data-road-mark="'+q.id+'">'+(marked?'Remove pin':marker?'Replace pin':'Mark trail')+'</button>':'';
    const card='<article class="jentry"><small>'+esc(goal.name)+'</small><h3>'+esc(name)+'</h3><p>'+esc(summary)+'</p>'+button+'</article>';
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
  let closed=false,acted=false;
  function end(){
    if(closed)return;
    closed=true;
    if(d.open)d.close();
    d.remove();
    finish();
  }
  const button=(text,fn,back=false)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=text;
    if(back)b.className='roadLater';
    b.onclick=e=>{e.stopPropagation();if(!closed&&d.open)fn()};
    row.append(b);return b;
  };
  title.textContent=q.title;
  speaker.textContent=s.speaker;
  line.textContent=s.line;
  for(const a of s.actions)button(a.label,()=>{
    if(acted)return;
    acted=true;
    const answer=commit(a.next);
    if(!answer){end();return}
    d.dataset.answered='yes';
    speaker.textContent=answer.heading??(answer.next.done?'Story complete':sites[s.at].name);
    line.textContent=answer.reply;
    d.querySelector('.roadWords').scrollTop=0;
    next.textContent=answer.next.done?answer.reward:answer.next.hint;
    row.replaceChildren();
    button('Continue',end);
    const answered=performance.now();
    // Place the destination action away from rapid taps on Continue.
    if(!answer.next.done&&!answer.following)button(answer.hasPin?'Replace map pin':'Mark trail',()=>{if(performance.now()-answered>350){pin();end()}});
    else if(answer.following)next.textContent+='  ·  Trail marked';
    focusStory(d,row.children);
  });
  if(s.actions.length)button(s.back||'Another time',end,true);
  else button(s.close||'Fold the note',end);
  d.addEventListener('cancel',e=>{e.preventDefault();end()});
  d.addEventListener('close',end,{once:true});
  d.onkeydown=e=>{e.stopPropagation();arrowChoice(e,row.children)};
  document.body.append(d);
  d.showModal();
  focusStory(d,row.children);
}
