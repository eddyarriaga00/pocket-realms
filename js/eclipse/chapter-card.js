// Narrated chapter openings. The card has its own frame loop because the game
// stays paused under it, and it only advances while it is actually on screen.
import {lineSeconds} from '../line-time.js';

const NUMBERS=['','One','Two','Three','Four','Five','Six'];
const MINIMUM=4.6,SETTLE=1.8,FADE=.6,DRIFT=.07;

// Chapters four to six are owed from the moment their event is saved until the
// card finishes. Saves made before this never carry the marker.
export function chapterDue(f){
  if(!f?.campaign||f.done||f.away)return 0;
  const n=f.chapterDue;
  const due=n===4?f.dawn&&f.step===0&&f.line==null&&!f.seen?.waking:
    n===5?f.step===2&&f.seen?.farewell&&f.line==null:
    n===6&&f.step===3&&!f.awakened&&!f.defeated;
  return due?n:0;
}

export function createChapterCard({reading,voice,visible,hold,gentle,camera,sfx,
  doc=globalThis.document,frame=globalThis.requestAnimationFrame?.bind(globalThis)}){
  let card=null;

  function drift(c,target){
    const cam=camera?.();
    if(!cam)return;
    cam.yaw+=target-c.drift;
    c.drift=target;
  }
  function stop(){
    const c=card;
    if(!c)return;
    card=null;
    drift(c,0);
    c.clip?.stop?.();
    c.node?.remove();
    doc.body.classList.remove('chapcard');
  }
  function finish(){
    const done=card?.done;
    stop();
    done?.();
  }
  function build(c){
    const d=c.node=doc.createElement('div');
    d.id='chapCard';
    d.setAttribute('role','status');
    d.innerHTML='<header><small></small><h2></h2><hr><span></span></header><p></p>';
    d.querySelector('small').textContent='Chapter '+NUMBERS[c.n];
    d.querySelector('h2').textContent=c.words.title;
    d.querySelector('span').textContent=c.words.sub;
    c.page=d.querySelector('p');
    c.page.textContent=c.words.text;
    doc.body.appendChild(d);
  }
  function tick(c,now){
    if(card!==c)return;
    const dt=c.last==null?0:Math.max(0,Math.min(.1,(now-c.last)/1000));
    c.last=now;
    c.showing=visible();
    if(c.node)c.node.hidden=!c.showing;
    if(c.showing){
      if(!c.node){
        build(c);
        sfx?.('bell');
        c.clip=voice()?.play('Narrator',c.words.text)||null;
        c.clip?.cover?.(c.page);
      }
      hold?.(); // closing a menu must not restart the world underneath
      doc.body.classList.add('chapcard');
      c.node.classList.add('in');
      c.t+=dt;
      const speaking=!!c.clip?.held();
      const still=gentle();
      c.node.classList.toggle('still',still);
      drift(c,still?0:DRIFT*Math.sin(Math.PI*Math.min(1,c.t/c.length)));
      // Long pages follow the reading; there is nothing to drag or press.
      const room=c.page.scrollHeight-c.page.clientHeight;
      if(room>0)c.page.scrollTop=room*Math.max(0,Math.min(1,(c.t-SETTLE)/(c.length-SETTLE*2)));
      if(c.leaving==null&&c.t>=c.length&&!speaking){c.leaving=FADE;c.node.classList.remove('in')}
      else if(c.leaving!=null){
        c.node.classList.remove('in');
        if((c.leaving-=dt)<=0){finish();return}
      }
    }
    frame(at=>tick(c,at));
  }
  function show(n,f,done){
    stop();
    let words=null;
    try{words=reading(n,f)}catch(error){console.warn(error)}
    const c=card={n,words,done,t:0,last:null,drift:0,leaving:null,showing:false,node:null,clip:null,
      length:Math.max(MINIMUM,lineSeconds(words?.text)+SETTLE*2)};
    // A missing page must never hold a journey.
    frame(at=>words?.text?tick(c,at):card===c&&finish());
  }
  return {show,stop,finish,get active(){return !!card},get showing(){return !!card?.showing}};
}
