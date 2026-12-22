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
      if(!correct&&!--run.gap){run.phase='caught';return false}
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

export function archive(f,{sound,calm,finish}){
  const run=archiveRun(f,calm),tile=scenery();
  const d=document.createElement('dialog');
  d.id='archiveRun';d.setAttribute('aria-label','The archive below Aetheris');
  d.innerHTML='<canvas aria-hidden="true"></canvas><header></header><section><strong></strong><p aria-live="polite"></p><footer></footer></section>';
  const el=q=>d.querySelector(q),canvas=el('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const foot=el('footer'),title=el('strong'),text=el('p'),head=el('header');
  let raf=0,last=0,beat=0,clock=0,impact=0;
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
        const lit=run.phase!=='run'||run.getTarget()===(side<0?0:1);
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
      const k=close?3.1:run.phase==='intro'?.43:(1.65-run.gap*.36)+progress*.11;
      ctx.save();ctx.scale(k,k);ctx.translate(0,close?61:0);
      const sway=calm?0:Math.sin(clock*6);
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
      path('#301826',-38,-38,8,3,31,-47,0,18);
      ctx.rotate(-.22+sway*.055);
      path('#cbbba5',-19,-86,-6,-96,15,-92,20,-77,10,-50,1,-43,-13,-57);
      path('#786866',2,-94,15,-92,20,-77,10,-50,1,-43,6,-67);
      for(const x of [-10,9]){
        glow(x,-75,14,'#fa4237aa');
        rect(x-5,-77,10,6,'#150f17');rect(x-1,-76,2,3,'#ffb078');
      }
      path('#24101c',-10,-66,10,-66,2,-47,-5,-55);
      for(let i=0;i<5;i++)rect(-8+i*3,-66,1.5,3+i%2*3,'#ebceaa');
      ctx.restore();
    }
    ctx.restore();
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#04040cf5');shade.addColorStop(.25,'#10092033');shade.addColorStop(.52,'#04040b11');shade.addColorStop(.79,'#060610fa');
    rect(0,0,w,h,shade);
    if(impact>0)rect(0,0,w,h,'rgba(108,14,29,'+impact+')');
    if(run.phase==='run')rect(0,h*.1,w*(1-progress),3*s,'#ffd08a');
  }
  function button(label,fn){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;foot.append(b);return b;
  }
  function pick(i){
    if(run.phase!=='run')return;
    run.choice=i;
    [...foot.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    sound(i===2?'rustle':'ui');
  }
  function cue(){
    const target=run.getTarget();
    title.textContent=['Left lantern','Right lantern','Hold your breath'][target];
    text.textContent=target===2?'Both lights went out. Sen’s voice is behind you. Stay silent.':
      'Run to the lit side. Keep your choice until the gold line runs out.';
    head.firstChild.textContent='ARCHIVE  ·  '+(run.index+1)+' / 8  ·  '+run.gap+' steps clear';
    [...foot.children].forEach(b=>b.removeAttribute('aria-pressed'));
    sound(target===2?'hunterInhale':'cord');
  }
  function start(){
    run.phase='run';last=0;foot.replaceChildren();
    head.textContent=' ';button('Left',()=>pick(0));button('Right',()=>pick(1));button('Silence',()=>pick(2));
    const pause=document.createElement('button');pause.textContent='Pause';pause.onclick=freeze;head.append(pause);
    cue();loop(performance.now());
  }
  function freeze(){
    if(run.phase!=='run')return;
    run.phase='pause';cancelAnimationFrame(raf);head.textContent='AETHERIS';
    title.textContent='Paused';text.textContent='Your place is held.';foot.replaceChildren();
    button('Resume',()=>{run.time=0;run.choice=-1;start()});
  }
  function loop(now){
    const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
    clock+=dt;beat-=dt;impact=Math.max(0,impact-dt);
    if(beat<=0){beat=.28+run.gap*.065;sound(run.choice===2?'heart':'rustle')}
    const ok=run.tick(dt);
    if(ok===false){impact=calm?0:.35;sound('hunterInhale')}
    draw();
    if(run.phase==='run'){
      if(ok!==undefined)cue();
      raf=requestAnimationFrame(loop);return;
    }
    foot.replaceChildren();head.textContent='THE LOWER ARCHIVE';
    if(run.phase==='caught'){
      title.textContent='Your name goes quiet';
      text.textContent='Sen finds your key still turning in the lock. Retry from '+(run.index>=4?'the fourth shelf.':'the entrance.');
      button('Retry',()=>{run.restart();start()});
      button('Slower',()=>{run.slow=true;run.restart();start()});
    }else{
      title.textContent='The iron door';
      text.textContent='A hand slips through the gap. It wears your sleeve. What do you leave behind?';
      button('Cut the cuff',()=>seal('cuff'));
      button('Drop the rubbing',()=>seal('paper'));
    }
  }
  function seal(choice){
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
  d.oncancel=e=>{e.preventDefault();freeze()};
  d.onkeydown=e=>{
    e.stopPropagation();
    const i=['ArrowLeft','ArrowRight',' '].indexOf(e.key);
    if(i>=0&&run.phase==='run'){e.preventDefault();pick(i)}
  };
  head.textContent='CHAPTER 3  ·  BELOW AETHERIS';
  title.textContent='The eighth shelf';
  text.textContent='Your key opens a stair under the arch. In the brass you see a face following you. Choose the lit side each pass. When both lamps die, tap Silence.';
  button('Run',start);button('Slower',()=>{run.slow=true;start()});
  document.body.append(d);d.showModal();size();sound('hunterInhale');
}
