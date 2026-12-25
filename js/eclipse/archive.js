// The reflection in the key shows the corridor behind the reader.
const orders=[[0,2,1,0,1,2,0,1],[1,0,2,1,0,2,1,0]];
export function archiveRun(f,slow=false){
  const route=orders[f.hall.oath==='people'?0:1];
  const run={index:0,gap:3,phase:'intro',choice:-1,time:0,slow,retries:0};
  return Object.assign(run,{
    getTarget:()=>route[run.index],
    duration:()=> (run.slow?4.8:2.85-run.index*.12)+(route[run.index]===2?.6:0),
    restart(){
      run.retries++;
      run.index=run.index>=4?4:0;
      run.gap=3;run.time=0;run.choice=-1;run.phase='run';
    },
    tick(dt){
      if(run.phase!=='run')return;
      run.time+=dt;
      if(run.time<run.duration())return;
      const correct=run.choice===route[run.index];
      run.time=0;run.choice=-1;
      if(!correct)run.gap--;
      if(!run.gap){run.phase='caught';return false}
      if(++run.index===route.length)run.phase='seal';
      return correct;
    }
  });
}

function scenery(){
  const tile=document.createElement('canvas');
  tile.width=256;tile.height=320;
  const c=tile.getContext('2d',{alpha:false});
  c.fillStyle='#100f18';c.fillRect(0,0,256,320);
  for(let j=0;j<5;j++){
    const y=64*j;
    for(let x=5;x<248;){
      const w=7+(x*7+j*17)%12,h=29+(x*19+j*3)%24;
      c.fillStyle=['#462234','#24404a','#564132','#33263b','#242237'][(x+j)%5];
      c.fillRect(x,y+56-h,w-2,h);
      c.fillStyle='#a57449';c.fillRect(x,y+60-h,w-2,2);
      c.fillStyle='#100a1344';c.fillRect(x,y+56-h,3,h);
      x+=w;
    }
    c.fillStyle='#563426';c.fillRect(0,y+56,256,8);
    c.fillStyle='#956347';c.fillRect(0,y+56,256,1);
  }
  return tile;
}

// Same canvas and light palette as the corridor. The hand is drawn in
// door-local coordinates, with independently curling fingertip segments.
function ironDoor(c,w,h,s,t,choice){
  c.save();
  c.translate(w/2,h*.37);c.scale(s,s);
  const bar=(x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(x,y,width,height)};
  const disk=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  const light=c.createRadialGradient(0,-20,2,0,0,220);
  light.addColorStop(0,'#ffe7a2');light.addColorStop(.47,'#a44728');light.addColorStop(1,'#170e1e');
  bar(-250,-240,500,500,light);
  const gap=choice?2:24+Math.sin(t*2)*2;
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    for(let i=0;i<7;i++){
      const x=gap+i*67;
      bar(x,-250,67,540,i%2?'#281e2b':'#30232d');
      bar(x,-250,2,540,'#100e19');
      for(let k=0;k<9;k++)bar(x+5+k*7,-243+33*k,1,75+(i+k)*7,'#66453855');
    }
    bar(gap,-250,6,520,'#916040');
    for(const y of [-126,79]){
      bar(gap,y,480,32,'#10101c');bar(gap,y,480,3,'#87624d');
      for(let i=0;i<9;i++){
        disk(gap+17+i*48,y+15,6,'#735444');
        disk(gap+16+i*48,y+13,3,'#b18753');
      }
    }
    c.restore();
  }
  if(!choice){
    const reach=Math.sin(t*2.3);
    c.translate(0,reach*5);
    bar(-21,-127,42,108,'#130f1d');
    bar(-24,-94,48,57,'#77293e');
    for(const y of [-53,-45])bar(-24,y,48,3,'#d39b52');
    c.save();c.rotate(-.13);
    c.fillStyle='#bea98e';c.beginPath();c.ellipse(2,-12,26,36,0,0,Math.PI*2);c.fill();
    for(let i=0;i<5;i++){
      c.save();c.translate(i*11-20,i===0?-13:6);
      c.rotate([1.12,.38,.12,-.18,-.46][i]);
      for(let j=0;j<3;j++){
        const len=[13,21,25,22,17][i]-j*3;
        c.rotate(.17*Math.sin(t*2+i+j*.7));
        bar(-5,0,10,len+1,'#cbb397');
        bar(2,2,3,len-2,'#937965');
        disk(0,len,5,'#a88975');
        c.translate(0,len);
      }
      c.beginPath();c.moveTo(-5,-2);c.lineTo(1,15);c.lineTo(4,-4);c.fillStyle='#291926';c.fill();
      c.restore();
    }
    c.restore();
  }else{
    bar(-112,-29,224,37,'#120f1c');bar(-105,-24,210,5,'#9e7850');
    for(const x of [-80,60])bar(x,-40,22,60,'#54404a');
    disk(0,-9,16,'#ac7e4e');disk(0,-9,10,'#3f3036');
    if(choice==='cuff'){
      bar(-9,23,20,49,'#922e43');
      for(let i=0;i<5;i++)bar(i*4-9,72,2,6+i*2,'#d2a466');
    }else{
      c.strokeStyle='#150e1a';c.lineWidth=4;c.beginPath();
      c.moveTo(0,30);c.bezierCurveTo(50,57,-51,56,0,102);c.stroke();
      disk(0,108,5,'#190e1c');
    }
  }
  c.restore();
}

export function archive(f,{sound,calm,finish,checkpoint=()=>{}}){
  const saved=f.archiveCheckpoint;
  const atGate=saved?.stage==='gate';
  const midway=saved?.stage==='shelf';
  let escaped=atGate&&['paper','cuff'].includes(saved.choice)?saved.choice:null;
  const run=archiveRun(f,calm),tile=scenery();
  if(midway)run.index=4;
  if(midway&&saved.slow===true)run.slow=true;
  const d=document.createElement('dialog');
  d.id='archiveRun';d.setAttribute('aria-label','The archive below Aetheris');
  d.innerHTML='<canvas aria-hidden="true"></canvas><header></header><section><strong></strong><p aria-live="polite"></p><footer></footer></section>';
  const el=q=>d.querySelector(q),canvas=el('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const foot=el('footer'),title=el('strong'),text=el('p'),head=el('header');
  let capture=0,raf=0,last=0,beat=0,clock=0,impact=0,swipe=null;
  let lesson=0;
  const listening=()=>run.phase==='run'||run.phase==='practice';
  const signal=()=>run.phase==='practice'?lesson:run.getTarget();
  const chimes=['archiveLeft','archiveRight','hunterInhale'];
  function size(){
    const k=Math.min(1.5,devicePixelRatio,950/Math.max(d.clientWidth,d.clientHeight));
    canvas.width=Math.round(d.clientWidth*k);canvas.height=Math.round(d.clientHeight*k);
    draw();
  }
  function draw(){
    const w=canvas.width,h=canvas.height,s=Math.min(w/360,h/520);
    const progress=run.phase==='run'?run.time/run.duration():0;
    const pan=calm?0:run.choice===0?23:run.choice===1?-23:0;
    const y=h*.39;
    ctx.fillStyle='#080913';ctx.fillRect(0,0,w,h);
    if(run.phase==='seal'||run.phase==='won'){
      ironDoor(ctx,w,h,s,clock,escaped);
      const shade=ctx.createLinearGradient(0,h*.49,0,h*.77);
      shade.addColorStop(0,'#06061000');shade.addColorStop(1,'#060610');
      ctx.fillStyle=shade;ctx.fillRect(0,h*.49,w,h*.51);
      return;
    }
    ctx.save();ctx.translate(w/2+s*pan,y);ctx.scale(s,s);
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    function path(color,...pts){
      ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    function glow(x,y,r,color){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,'#100c1800');rect(x-r,y-r,r*2,r*2,g);
    }
    const scale=i=>1.75/(i+1.2-(calm?0:progress));
    for(let i=9;i>=0;i--){
      const z=scale(i),next=scale(i+1);
      if(z>5)continue;
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        // Vertical slices keep the shelves in perspective on either side.
        for(let j=0;j<8;j++){
          const a=next+(z-next)*j/8;
          ctx.drawImage(tile,j*32,0,32,320,129*a,-158*a,129*(z-next)/8+1,270*a);
        }
        rect(123*z,-165*z,14*z,284*z,'#24151c');
        rect(124*z,-164*z,2*z,280*z,'#88513d');
        path('#3e2423',124*z,-161*z,124*z,-96*z,70*z,-161*z);
        const lit=!listening()||signal()===(side<0?0:1);
        if(i%2===1){
          glow(110*z,-45*z,80*z,lit?'#ff9036ad':'#49386988');
          rect(103*z,-60*z,14*z,26*z,lit?'#ffcc79':'#524561');
          rect(100*z,-62*z,20*z,4*z,'#180e18');
          rect(100*z,-36*z,20*z,4*z,'#180e18');
        }
        ctx.restore();
      }
      rect(-130*z,-170*z,260*z,12*z,'#472727');
      path(i%2?'#26212b':'#1c1821',-130*z,112*z,130*z,112*z,130*next,112*next,-130*next,112*next);
      path('#561f2e',-57*z,112*z,57*z,112*z,57*next,112*next,-57*next,112*next);
      for(const side of [-1,1])path('#b47d4d',side*51*z,112*z,side*53*z,112*z,side*53*next,112*next,side*51*next,112*next);
    }
    glow(0,0,175,'#81719999');
    // The copied keeper has a blank porcelain face and ink-stained fingers.
    if(run.phase!=='won'){
      const close=run.phase==='caught';
      const rush=Math.min(1,capture/.24);
      const ink=Math.max(0,(capture-.24)/.66);
      const k=close?1.35+2.65*rush*rush:(run.phase==='intro'||run.phase==='practice')?.43:(1.65-run.gap*.36)+progress*.11;
      ctx.save();ctx.scale(k,k);ctx.translate(0,close?64*rush:0);
      const sway=calm||close?0:Math.sin(clock*6);
      ctx.translate(sway*4,Math.abs(sway)*4);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        const arm=82+side*sway*31;
        path('#100b14',18,-53,49,-34,68,arm/2,48,arm,55,arm/2,29,-12);
        for(let j=0;j<5;j++)path('#15101a',45+j*2,arm-9,49+j*2,arm-7,37+j*5,arm+19+j%3*6);
        path('#0b0811',5,29,28,32,30,104+side*sway*15,13,110+side*sway*15);
        ctx.restore();
      }
      path('#100c17',-18,-77,17,-77,42,-30,31,4,51,86,14,62,0,88,-42,66,-29,6,-40,-34);
      // Torn binding strips and the brass keys of the missing readers.
      for(let i=-2;i<=2;i++){
        const x=i*11,tail=x+Math.sin(i+clock*3)*(calm?0:5);
        path(i%2?'#26192b':'#1c1322',x-6,6,x+5,5,tail+4,61,tail-5,80+i*5);
      }
      path('#301826',-38,-38,8,3,31,-47,0,18);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        for(let i=0;i<4;i++)path('#483342',7,-20+i*6,35,-36+i*7,24,-24+i*7);
        for(let i=0;i<3;i++){
          const x=12+i*5,dy=4+i*5;
          rect(x,dy,1,16,'#aa7853');rect(x,dy+12,4,2,'#916343');
          ctx.strokeStyle='#b4885c';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,dy,2.5,0,Math.PI*2);ctx.stroke();
        }
        ctx.restore();
      }
      ctx.rotate(-.22+sway*.055+(close?.32*rush:0));
      for(let i=-3;i<=3;i++){
        const x=i*6;
        path('#1a111c',x-6,-81,x-3,-99,x+3,-105-Math.abs(i)*4,x+6,-85);
      }
      path('#cbbba5',-19,-86,-6,-96,15,-92,20,-77,10,-50,1,-43,-13,-57);
      path('#786866',2,-94,15,-92,20,-77,10,-50,1,-43,6,-67);
      path('#473038',-6,-95,-3,-82,-7,-79,-4,-71,-10,-79,-5,-83);
      path('#442232',13,-85,7,-68,9,-56,5,-68);
      path('#130d18',-17,-83,-2,-78,-6,-69,-14,-70);
      path('#130d18',3,-78,17,-82,13,-70,7,-69);
      for(const x of [-10,9]){
        glow(x,-75,14,'#fa4237aa');
        rect(x-5,-77,10,6,'#150f17');rect(x-1,-76,2,3,'#ffb078');
      }
      // The seam opens into a second row of ink-stained teeth.
      if(close){
        for(const side of [-1,1]){
          ctx.save();ctx.scale(side,1);
          for(let i=0;i<4;i++){
            const x=6+i*2;
            path('#140d18',x,-74,x+2,-74,x+1,-74+ink*(19+i%3*7));
          }
          path('#856d62',6,-67,14,-63,7,-44+ink*13,2,-42+ink*13);
          ctx.restore();
        }
      }
      path('#110b15',-10,-66,10,-66,6,-52+ink*13,0,-46+ink*13,-6,-52+ink*13);
      if(close)for(let i=-2;i<=2;i++){
        const x=i*2.4,b=-48+ink*13-Math.abs(i)*2;
        path('#b98e72',x-1,b,x,b-4-i%2,x+1,b);
      }
      for(let i=0;i<5;i++)rect(-8+i*3,-66,1.5,3+i%2*3,'#ebceaa');
      ctx.restore();
    }
    ctx.restore();
    if(listening()&&signal()===2){
      // Breath clouds the key's reflection until the player falls silent.
      const breath=run.choice===2?0:calm?.65:.58+.25*Math.sin(clock*4);
      rect(0,0,w,h,'rgba(3,4,14,.44)');
      if(breath){
        ctx.save();
        ctx.globalAlpha=breath;
        for(const side of [-1,1]){
          glow(w/2+side*w*.39,h*.44,w*.41,'#b4d4ebcc');
        }
        ctx.restore();
      }
    }
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#04040cf5');shade.addColorStop(.25,'#10092033');shade.addColorStop(.52,'#04040b11');shade.addColorStop(.79,'#060610fa');
    rect(0,0,w,h,shade);
    if(impact>0)rect(0,0,w,h,'rgba(108,14,29,'+impact+')');
    if(run.phase==='run')rect(0,h*.1,w*(1-progress),3*s,'#ffd08a');
  }
  function button(label,fn){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;foot.append(b);return b;
  }
  function controls(){
    foot.replaceChildren();
    ['Left','Right','Silence'].forEach((label,i)=>button(label,()=>pick(i)));
  }
  function ready(){
    run.phase='intro';swipe=null;
    head.textContent='CHAPTER 3  ·  BELOW AETHERIS';
    foot.replaceChildren();
    button('Run',start);
    button('Slower',()=>{run.slow=true;start()});
    button('Practice',()=>{lesson=0;controls();practice()});
    draw();
  }
  function practice(missed=false){
    run.phase='practice';
    swipe=null;
    head.textContent='SEN’S KEY  ·  '+(lesson+1)+' / 3';
    const leave=document.createElement('button');
    leave.textContent='Back';
    leave.onclick=intro;head.append(leave);
    title.textContent=['One low chime','Two high chimes','Both lamps die'][lesson];
    const instructions=['Tap Left or swipe left.','Tap Right or swipe right.','Tap Silence or swipe down.'];
    const lines=['Sen taps the key against the rail. “Watch the left lamp.”','“Now the other side.” A second key answers from below.','“If you hear me down there, don’t answer.”'];
    text.textContent=(missed?'“Listen again.”':lines[lesson])+' '+instructions[lesson];
    draw();sound(chimes[lesson]);
  }
  function intro(){
    title.textContent='The eighth shelf';
    text.textContent='In the key’s reflection a face follows you. Tap or swipe left for one low chime, right for two high ones. Lights out? Swipe down or tap Silence.';
    ready();
  }
  function pick(i){
    if(run.phase==='practice'){
      if(i!==lesson){practice(true);return}
      if(++lesson<3){practice();return}
      title.textContent='A fourth sound';
      text.textContent='Sen closes your fingers over the key. From the dark below, your own voice asks for another turn.';
      ready();sound('archiveStep');return;
    }
    if(run.phase!=='run')return;
    run.choice=i;
    [...foot.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    sound(i===2?'rustle':'ui');
  }
  function cue(){
    const target=run.getTarget();
    title.textContent=['Left lantern','Right lantern','Hold your breath'][target];
    const trace=f.hall.register==='child'?'A child knocks twice from inside a book.':
      f.hall.register==='guard'?'The empty guard post casts a shadow across the aisle.':'A page turns by itself. Your name is on both sides.';
    text.textContent=target===2
      ? (run.index===5?'Your own voice whispers, “I can see you.” Stay silent.':'“Come back.” Sen’s voice is behind you. Stay silent.')
      : run.index===0?'Choose the lit side before the gold line runs out.'
      : run.index===4?'Halfway. A brass gate slams behind you.'
      : run.index===7?'The iron door is open. One last turn.'
      : run.gap===1?'Its keys scrape your collar. One step left.'
      : run.index===6?'The keys at its waist all have your name on them.'
      : run.index===3?'Your shadow reaches the next shelf before you do.':trace;
    head.firstChild.textContent='ARCHIVE  ·  '+(run.index+1)+' / 8  ·  '+run.gap+' steps clear';
    [...foot.children].forEach(b=>b.removeAttribute('aria-pressed'));
    sound(chimes[target]);
  }
  function start(){
    cancelAnimationFrame(raf);
    capture=impact=beat=0;
    run.phase='run';last=0;controls();
    head.textContent=' ';
    const pause=document.createElement('button');pause.textContent='Pause';pause.onclick=freeze;head.append(pause);
    cue();loop(performance.now());
  }
  function freeze(){
    if(run.phase!=='run')return;
    swipe=null;run.phase='pause';cancelAnimationFrame(raf);head.textContent='AETHERIS';
    title.textContent='Paused';text.textContent='Your place is held.';foot.replaceChildren();
    button('Resume',()=>{run.time=0;run.choice=-1;start()});
  }
  function loop(now){
    // Cap the canvas at 60 Hz even on ProMotion displays.
    if(last && now-last<15){raf=requestAnimationFrame(loop);return}
    const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
    clock+=dt;beat-=dt;impact=Math.max(0,impact-dt);
    if(beat<=0){beat=.28+run.gap*.065;sound(run.choice===2?'heart':'archiveStep')}
    const ok=run.tick(dt);
    if(ok!==undefined){
      swipe=null;
      if(run.index===4&&run.phase==='run')checkpoint({stage:'shelf',slow:run.slow});
      if(run.phase==='seal')checkpoint({stage:'gate'});
    }
    if(ok===false){impact=calm?0:.35;sound(run.phase==='caught'?'hunterInhale':'heart')}
    if(run.phase==='caught'){
      capture=calm?.9:0;
      impact=0;
      if(!calm){
        const seize=t=>{
          if(run.phase!=='caught')return;
          if(t-last>=32){
            const before=capture;
            capture=Math.min(.9,capture+(t-last)/1000);
            last=t;
            if(before<.24&&capture>=.24)sound('archiveCatch');
            draw();
          }
          if(capture<.9)raf=requestAnimationFrame(seize);
        };
        raf=requestAnimationFrame(seize);
      }
    }
    draw();
    if(run.phase==='run'){
      if(ok!==undefined)cue();
      raf=requestAnimationFrame(loop);return;
    }
    foot.replaceChildren();head.textContent='THE LOWER ARCHIVE';
    if(run.phase==='caught'){
      title.textContent='Your name goes quiet';
      const hint=['One low chime means left.','Two high chimes mean right.','When the lamps die, tap Silence.'][run.getTarget()];
      text.textContent='Sen finds your key still turning. '+hint+' Retry from '+(run.index>=4?'shelf four.':'the entrance.');
      button('Retry',()=>{run.restart();start()});
      button('Slower',()=>{run.slow=true;run.restart();start()});
    }else{
      gate();
    }
  }
  function gate(){
    run.phase='seal';draw();head.textContent='THE LOWER ARCHIVE';foot.replaceChildren();
    sound('latch');
    title.textContent='The iron door';
    text.textContent='A hand slips through the gap. It wears your sleeve. What do you leave behind?';
    button('Cut the cuff',()=>seal('cuff'));
    button('Drop the rubbing',()=>seal('paper'));
    if(!calm){
      last=performance.now();
      const reach=now=>{
        if(now-last>=33){clock+=Math.min(.06,(now-last)/1000);last=now;draw()}
        raf=requestAnimationFrame(reach);
      };
      raf=requestAnimationFrame(reach);
    }
  }
  function seal(choice){
    cancelAnimationFrame(raf);
    if(!escaped)checkpoint({stage:'gate',choice});
    escaped=choice;
    head.textContent='THE LOWER ARCHIVE';
    run.phase='won';sound(choice==='paper'?'rustle':'dash');draw();
    title.textContent='On the steps';
    text.textContent=choice==='paper'?'The fingers close on the paper. In the silence you hear the slow scratch of a pen.':'The sleeve tears. Behind the door, someone in your voice asks Sen to let them out.';
    foot.replaceChildren();
    button('Find Sen',()=>{
      document.removeEventListener('visibilitychange',hidden);window.removeEventListener('resize',size);
      window.removeEventListener('blur',freeze);d.close();d.remove();finish(choice);
    });
  }
  function hidden(){if(document.hidden)freeze()}
  document.addEventListener('visibilitychange',hidden);window.addEventListener('blur',freeze);window.addEventListener('resize',size);
  d.onpointerdown=e=>{
    if(!listening()||!e.isPrimary||e.target.closest('button'))return;
    d.setPointerCapture(e.pointerId);
    swipe={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  d.onpointercancel=()=>{swipe=null};
  d.onpointerup=e=>{
    if(swipe?.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    swipe=null;
    if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>24)pick(dx>0?1:0);
    else if(dy>24)pick(2);
  };
  d.oncancel=e=>{e.preventDefault();if(run.phase==='practice')intro();else freeze()};
  d.onkeydown=e=>{
    e.stopPropagation();
    const i=['ArrowLeft','ArrowRight',' '].indexOf(e.key);
    if(i>=0&&listening()&&!e.repeat){e.preventDefault();pick(i)}
  };
  document.body.append(d);d.showModal();size();
  if(!midway&&!atGate)intro();
  if(midway){
    title.textContent='The fourth shelf';
    text.textContent='The gate has held. Beyond it, four lanterns remain. The keys start rattling again.';
    head.textContent='CHAPTER 3  ·  BELOW AETHERIS';
    button('Resume',start);button('Slower',()=>{run.slow=true;start()});
  }
  if(escaped)seal(escaped);
  else if(atGate)gate();
  else sound('hunterInhale');
}
