// Things the child (or Elias) does by hand in the open world, where the player
// keeps the timing. Nothing here is saved: a reload offers the action again,
// and Skip reaches the same outcome.
import {bindHold} from '../hold-input.js';

export const WORK={
  kasumi:[
    {id:'offer',mode:'hold',seconds:2.4,sag:.6,label:'Hold your hand flat',say:['Elias','“Slowly. Let her come down to you.”'],
      early:['Elias','“Keep it there. She’s only looking.”']},
    {id:'stroke',mode:'strokes',count:3,seconds:.7,label:'Stroke her nose',say:['Elias','“There. Now down her nose, the way the hair lies.”']}],
  banner:[
    {id:'catch',mode:'catch',label:'Catch the tail',say:['You','The loose tail swings out and back. I wait for it to come to me.'],
      early:['You','My fingers close on air. Wait until it swings in.']},
    {id:'tuck',mode:'hold',seconds:1.8,label:'Tuck it through the loop',say:['You','Got it. Now through the loop, and hold on.']}],
  striker:[
    {id:'press',mode:'hold',seconds:3.4,sag:1,label:'Hold the striker to the stone',say:['Elias','Breathing, inside the stone. Hold the brass to the number.'],
      early:['Elias','It breathes again. Keep the brass there.']}]
};
// The finished pose stays long enough to be seen.
export const SETTLE=.9;

export function startWork(id){
  return {id,step:0,k:0,t:0,held:false,stroke:0,count:0,queued:0,tapped:false,misses:0,rest:0,after:0,done:false};
}
export const workStep=w=>WORK[w.id][w.step]||WORK[w.id].at(-1);
export const swing=w=>Math.sin(w.t*2.3-1.2);
// Reduced motion hangs the tail within reach. So do three near misses.
export const inReach=(w,gentle)=>!!gentle||w.misses>=3||swing(w)>.45;

function advance(w){
  w.step++;w.k=0;w.t=0;w.held=false;w.stroke=0;w.count=0;w.queued=0;w.tapped=false;
  if(w.step>=WORK[w.id].length){w.done=true;w.step=WORK[w.id].length-1;w.k=1}
}
export function workPress(w,gentle){
  if(w.done)return null;
  const s=workStep(w);
  if(s.mode==='hold'){w.held=true;return 'hold'}
  if(s.mode==='strokes'){
    // Buffer distinct taps while the hand is moving. A held input counts once.
    if(w.tapped||w.count+w.queued+(w.stroke>0?1:0)>=s.count)return null;
    w.tapped=true;
    if(w.stroke>0){w.queued++;return null}
    w.stroke=s.seconds;return 'stroke';
  }
  if(w.rest>0)return null;
  if(!inReach(w,gentle)){w.misses++;w.rest=.45;return 'miss'}
  advance(w);return 'caught';
}
export function workRelease(w){
  w.tapped=false;
  if(!w.held)return null;
  w.held=false;
  return !w.done&&w.k>0?'early':null;
}
export function workTick(w,dt){
  if(w.done){w.after+=dt;return w.after>=SETTLE?'done':null}
  const s=workStep(w);
  w.t+=dt;w.rest=Math.max(0,w.rest-dt);
  if(s.mode==='hold'){
    w.k=Math.min(1,Math.max(0,w.k+(w.held?dt:-dt*(s.sag||0))/s.seconds));
    if(w.k>=1){advance(w);return 'step'}
  }else if(s.mode==='strokes'&&w.stroke>0){
    w.stroke=Math.max(0,w.stroke-dt);
    if(!w.stroke){
      w.count++;w.k=w.count/s.count;
      if(w.count>=s.count){advance(w);return 'step'}
      if(w.queued){w.queued--;w.stroke=s.seconds}
      return 'stroked';
    }
  }
  return null;
}

// One verb button and a Skip. A second finger, a repeated key and a lost
// window can never press or release for the first one.
export function workControls({press,release,skip,live}){
  const stage=document.createElement('div');stage.id='workStage';
  const main=document.createElement('button');main.id='handWork';main.type='button';
  const leave=document.createElement('button');leave.id='handSkip';leave.type='button';leave.textContent='Skip';
  stage.append(main,leave);
  document.body.append(stage);
  const stop=bindHold(main,{start:e=>{e.preventDefault?.();if(!e.button&&live())press()},finish:release,cancel:release});
  leave.onclick=()=>{if(live())skip()};
  let key=null;
  const onKey=e=>{
    if(!['Space','Enter','KeyE'].includes(e.code)||e.target===leave||!live())return;
    e.preventDefault();e.stopPropagation();
    if(e.type==='keyup'){if(key===e.code){key=null;release()}}
    else if(!e.repeat&&!key){key=e.code;press()}
  };
  const drop=()=>{key=null;stop();release()};
  for(const type of ['touchstart','touchend','pointerdown','click'])stage.addEventListener(type,e=>e.stopPropagation());
  addEventListener('keydown',onKey,true);
  addEventListener('keyup',onKey,true);
  addEventListener('blur',drop);
  document.addEventListener('visibilitychange',drop);
  return {
    label(text,done){main.textContent=text;main.hidden=leave.hidden=done},
    off(){
      removeEventListener('keydown',onKey,true);
      removeEventListener('keyup',onKey,true);
      removeEventListener('blur',drop);
      document.removeEventListener('visibilitychange',drop);
      stage.remove();
    }
  };
}
