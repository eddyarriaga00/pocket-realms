import {PACK_END} from '../r3d/packing-action.js';
import {focusStory,arrowChoice} from '../neutral-choice.js';
import {readingGate} from './reading.js';
import {sceneVoice,narrated} from './voice.js';

// Short prop shots share the world's WebGL context. The campaign cursor stays
// on the preceding line until the player leaves the shot or chooses a reply.
let active=null,memory=null;
// Old age-twelve saves have three memories before the playable trail.
// Keep the original pagination and save cursor, including a resume mid-memory.
export function openingMemory(dialog,page,clock){
  memory=page<3?{dialog,clock,index:[0,1,5][page],t:0}:null;
}
// A single tabletop lasts through the study choice, the reply and the cut.
// The underlying dialogue owns all saves until the final Continue.
export function packingView(dialog,page,clock,sketch){
  if(memory?.id!=='pear')memory={id:'pear',options:{},duration:6};
  Object.assign(memory,{dialog,clock,sketch,prelude:page,t:0,benchLeft:PACK_END});
  memory.onSplit=page==='ready'?()=>{
    const text=dialog.querySelector('p');
    if(dialog.open&&text)text.textContent='The cut bites into the board. One pear left. Breathe.';
  }:null;
}
export function insertView(){
  const shot=currentInsert();
  if(shot)return shot;
  if(!memory)return null;
  if(!memory.dialog.open||!memory.dialog.isConnected)return memory=null;
  memory.t=memory.clock ? memory.clock(memory.dialog) : (performance.now()-memory.dialog.pageStart)/1000;
  return memory;
}
export function currentInsert(){
  return active?.dialog.isConnected&&active.dialog.open?active:null;
}
// A lone Continue takes focus; answers don't. Holding Continue must
// never accept an answer, start a practical, or skip the following shot.
export function storyKeydown(event){
  event.stopPropagation();
  arrowChoice(event,event.currentTarget?.querySelectorAll('footer button')||[]);
  if(event.repeat&&(event.key==='Enter'||event.key===' '))event.preventDefault();
}
export function insert(id,title,lines,finish,options={}){
  if(currentInsert())return;
  const d=document.createElement('dialog');
  d.id='storyInsert';
  d.setAttribute('aria-label',title);
  d.innerHTML='<header></header><section><b></b><p role="status"></p><footer></footer></section>';
  d.querySelector('header').textContent=title;
  const foot=d.querySelector('footer'),caption=d.querySelector('p'),who=d.querySelector('b');
  const duration=options.duration||6;
  const staged=id==='pear'&&memory?.prelude==='ready'&&memory.dialog.open;
  const shot=active=Object.assign(staged?memory:{},{id,dialog:d,t:0,duration,options,prelude:null});
  if(staged)memory=null;
  let last=performance.now(),index=-1,over=false,pressed=false;
  const sound=options.sound||globalThis.__lessonSound;
  const cues=options.cues||[[.36,'rustle'],[2.65,'cord'],[4.28,'bell']];
  const host=document.querySelector('dialog[open]#forestScene,dialog[open]#betweenBells');
  if(staged&&shot.benchLeft>0){
    const first=host?.querySelector('p'),split=shot.onSplit;
    if(first)caption.textContent=first.textContent;
    if(first&&split)shot.onSplit=()=>{split();caption.textContent=first.textContent};
  }
  // A specific caption can include a response from the selected hero.
  // Use its paired recording only when the entire caption matches.
  let clip=null;
  const speaking=()=>!!clip?.held();
  function show(n){
    clip?.stop();
    who.textContent='';
    caption.textContent=lines[index=n];
    // A completed shot restores its final caption and choices silently.
    // The player stays silent without an exact cue, quoted or not.
    const speaker=narrated('prop-shot',lines[n])?'Narrator':options.readers?.[n] || options.speaker;
    clip=!options.atEnd&&speaker&&!options.shared?.includes(n)?sceneVoice()?.play(speaker,lines[n],caption,who):null;
    clip?.cover?.(caption);
  }
  host?.classList.add('underInsert');
  document.body.append(d);
  document.body.classList.add('inInsert');
  function clear(){
    if(active!==shot)return;
    active=null;
    clip?.stop();
    document.body.classList.remove('inInsert');
    host?.classList.remove('underInsert');
    d.close();d.remove();
  }
  // Buttons wait for the last line. Every earlier line gets its own time too.
  const gate=readingGate(()=>caption.textContent,()=>active===shot,ready=>{
    for(const b of foot.querySelectorAll('button'))b.disabled=!ready;
    if(ready)focusStory(d,foot.querySelectorAll('button'));
  });
  gate.pending=()=>!over&&(index<lines.length-1||staged&&shot.benchLeft>0);
  gate.hold=speaking;
  function button(label,fn){
    const b=document.createElement('button');
    b.textContent=label;
    b.disabled=!gate.check();
    b.onpointerdown=e=>{pressed=e?.isPrimary!==false&&gate.check()};
    b.onpointercancel=()=>{pressed=false};
    b.onclick=e=>{
      e.stopPropagation();
      if(active!==shot||!b.isConnected||(e.isTrusted&&e.detail&&!pressed)||!gate.check())return;
      pressed=false;
      fn();
    };
    foot.append(b);
  }
  function end(){
    if(over||active!==shot)return;
    if(staged){shot.benchLeft=0;shot.onSplit=null}
    over=true;shot.t=duration;pressed=false;
    if(index<lines.length-1)show(lines.length-1);
    else {caption.textContent=lines.at(-1);who.textContent=''}
    foot.replaceChildren();
    for(const [label,value] of options.answers||[[options.exit||'Continue']]){
      button(label,()=>{
        const exit=options.exit;
        if(options.answers)sound?.('choiceSeal');
        else if(exit&&exit!=='Continue')sound?.(/^(Back|Leave)\b/.test(exit)?'menuBack':'storyStep');
        clear();finish(value);
      });
    }
    if(gate.check())focusStory(d,foot.children);
    if(!options.atEnd)options.onEnd?.();
  }
  const timedLesson=options.keeperBolt||['notch','flour','crossing','ferry','toll','homeLight','splint','span'].includes(id);
  function tick(now){
    if(!d.open||!d.isConnected){clear();return}
    if(over||active!==shot)return;
    const prev=shot.t;
    // Try immediately still plays the first stroke at full length. No extra
    // time is added if the player watched it.
    let dt=document.hidden?0:Math.min(.1,Math.max(0,(now-last)/1000));
    if(staged&&shot.benchLeft>0){
      const used=Math.min(dt,shot.benchLeft);
      shot.benchLeft-=used;dt-=used;
    }
    // The first two sparks land on “first” and “second”. Hold the striker
    // clear until “A third” is on screen, including slow loads and mute.
    // Map the voice clock to the existing animation and its sound cues.
    const tinder=id==='tinder'&&lines.length===2;
    if(tinder&&index===0){
      const t=clip?.live?clip.actionTime:null;
      const strike=t==null?prev+dt:t<.74?t:.74+(t-.74)*.38;
      shot.t=Math.max(prev,Math.min(2.25,strike));
    }else if(tinder&&index===1&&clip?.live&&clip.actionTime!=null){
      shot.t=Math.max(prev,Math.min(duration,2.25+clip.actionTime));
    }else if(timedLesson && clip?.live){
      // Keep the action and its sound effects in the current caption's
      // portion of the shot, including the wait for a cold mobile download.
      // A short reading still leaves time to finish the original gesture.
      const span=duration/lines.length;
      const progress=(clip.time||0)/Math.max(span,clip.duration||0);
      shot.t=Math.max(prev,span*(index+Math.min(1,progress)));
    }else if(timedLesson && index>=0)shot.t=Math.min(shot.t+dt,duration*(index+1)/lines.length);
    else shot.t+=dt;
    last=now;
    for(const [at,key] of cues)if(prev<at&&shot.t>=at)sound?.(key);
    // Keep describing the first pear until it is safely out of the way.
    if(staged&&shot.benchLeft>0)return requestAnimationFrame(tick);
    const n=tinder?Number(shot.t>=2.25):Math.min(lines.length-1,Math.floor(shot.t*lines.length/duration+1e-8));
    // Wait for both the gesture and the reading before replacing a caption.
    if(index<n&&gate.read()&&!speaking())show(index+1);
    if(shot.t>=duration&&index===lines.length-1&&gate.read()&&!speaking())end();else requestAnimationFrame(tick);
  }
  d.oncancel=e=>e.preventDefault();
  d.onkeydown=storyKeydown;
  d.onclose=clear;
  button('Skip',end);
  d.showModal();
  gate.start();
  if(options.atEnd)end();
  else tick(last);
}
