// Things the child (or Elias) does by hand in the open world, where the player
// keeps the timing. Nothing here is saved: a reload offers the action again,
// and Skip reaches the same outcome.
import {bindHold} from '../hold-input.js';
import {pressGuard} from './reading.js';

export const WORK={
  kasumi:[
    {id:'offer',mode:'hold',seconds:2.4,sag:.6,label:'Hold your hand flat',say:['Elias','“Slowly. Let her come down to you.”'],
      early:['Elias','“Keep it there. She’s only looking.”']},
    {id:'stroke',mode:'strokes',count:3,seconds:.7,label:'Stroke her nose',say:['Elias','“There. Now down her nose, the way the hair lies.”']}],
  banner:[
    {id:'catch',mode:'catch',label:'Catch the tail',say:['Narrator','The loose end swings back and forth. You wait for it to come to you.'],
      early:['Narrator','Your fingers close on air. Wait for it to swing back.']},
    {id:'tuck',mode:'hold',seconds:1.8,label:'Tuck it through the loop',say:['You','Got it. Now through the loop, and hold on.']}],
  striker:[
    {id:'press',mode:'hold',seconds:3.4,sag:1,label:'Hold the striker to the stone',say:['Elias','Breathing, inside the stone. Hold the brass to the number.'],
      early:['Elias','It breathes again. Keep the brass there.']},
    {id:'ring',mode:'strokes',count:2,seconds:.9,label:'Ring the brass',cue:'hunterListen',sound:'bell',stroked:'hunterInhale',
      say:['Your father','“You left me there, Elias. You left us both.”']}],
  // Day two and three: the Hunter borrows the voices of the dead.
  glass:[
    {id:'lift',mode:'hold',seconds:2.6,sag:.8,label:'Hold to lift the lantern',say:['Elias','Something’s breathing in there. I’ll put my ear to the glass.'],
      early:['Elias','Closer. Listen.']},
    {id:'shut',mode:'hold',seconds:1.8,sag:.5,label:'Hold to shut the lantern',cue:'hunterInhale',sound:'rustle',
      say:['Your father','“Elias. Here. It’s dark under these stones.”'],early:['Your father','“Don’t shut me in.”']}],
  knock:[
    {id:'rap',mode:'strokes',count:1,seconds:.8,label:'Knock on the plank',sound:'plankKnock',say:['Elias','One knock, to test the new board.']},
    {id:'pin',mode:'hold',seconds:3.2,sag:.7,label:'Hold the plank down',cue:'underfloor',sound:'hunterStride',
      say:['Your mother','“Leave the light on, Elias.” Three knocks, under your hands.'],early:['Elias','It’s lifting. Get your weight on it!']}]
};
// Close on the hands, then wide enough to see what answers. Calm play never pushes in.
export function workShot(w,{stand:[x,y],at:[u,v,z],haunt},wide,gentle){
  const step=workStep(w).id,k=gentle?0:w.k;
  const shot=(f,yaw,pitch,dist,up)=>({id:'hands-'+w.id+'-'+step,at:{x:x+(u-x)*f,y:y+(v-y)*f},yaw,pitch,dist,y:up,snap:true});
  // Stay on the same side of his arms through the shutter cut. From
  // behind him, the cape hides both the glass and the answering breath.
  if(step==='lift')return shot(.32,-2.35,.21,(wide?2.18:2.4)-.48*k,.52+.14*k);
  if(step==='shut')return shot(.26,-2.4,.08,wide?1.64:1.72,.69);
  // Leave room above the mask for the subtitle, even in landscape.
  if(step==='ring'){
    const t=gentle||!w.reading?0:Math.min(1,w.reading.elapsed/w.reading.seconds);
    const push=t*t*(3-2*t);
    return {...shot(0,-.22,.095,(wide?8.55:7.06)-.72*push,wide?2.39:1.8),
      at:{x:(x+haunt[0])/2,y:(y+haunt[1])/2-.6*push}};
  }
  if(step==='rap')return shot(.62,2.12,.48,wide?2.16:2.4,.39);
  if(step==='pin')return shot(.87,1.84,.46-.08*k,(wide?1.72:1.93)-.18*k,.27);
  return null;
}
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

// Repairs can be left unfinished. A second finger, a repeated key and a lost
// window can never press or release for the first one.
export function workControls({press,release,skip,live,back,busy}){
  const stage=document.createElement('div');stage.id='workStage';
  const main=document.createElement('button');main.id='handWork';main.type='button';
  const leave=document.createElement('button');leave.id='handSkip';leave.type='button';leave.textContent='Skip';
  let cancel;
  if(back){
    cancel=document.createElement('button');cancel.id='handBack';cancel.type='button';cancel.textContent='Back';
    cancel.onclick=()=>{if(live())back()};
    stage.append(cancel);
  }
  stage.append(main,leave);
  document.body.append(stage);
  const stop=bindHold(main,{start:e=>{e.preventDefault?.();if(!e.button&&live())press()},finish:release,cancel:release});
  // Skip waits for the line. A press that began during it never counts.
  pressGuard(leave,()=>!busy?.());
  leave.addEventListener('keydown',e=>{if(e.repeat)e.preventDefault()});
  leave.onclick=()=>{if(live())skip()};
  let key=null;
  const onKey=e=>{
    if(!live())return;
    if(back&&e.type==='keydown'&&['Escape','KeyA','KeyD','KeyS','KeyW','ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].includes(e.code)){
      e.preventDefault();e.stopPropagation();if(!e.repeat)back();return;
    }
    if(!['Space','Enter','KeyE'].includes(e.code)||e.target===leave||(cancel&&e.target===cancel))return;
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
    hold(){
      const on=!!busy?.();
      if(on===leave.hasAttribute('data-wait'))return;
      if(on){
        leave.setAttribute('data-wait','');leave.setAttribute('aria-disabled','true');
        leave.setAttribute('aria-label','Skip. Available when the line finishes');
      }else for(const name of ['data-wait','aria-disabled','aria-label'])leave.removeAttribute(name);
    },
    label(text,done){main.textContent=text;main.hidden=leave.hidden=done;if(cancel)cancel.hidden=done},
    off(){
      removeEventListener('keydown',onKey,true);
      removeEventListener('keyup',onKey,true);
      removeEventListener('blur',drop);
      document.removeEventListener('visibilitychange',drop);
      stage.remove();
    }
  };
}
