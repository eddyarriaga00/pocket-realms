import { chronicle } from './prologue.js';
// The opening chronicle: six ink-wash pages read before Chapter One, so a new
// player knows the world before they are put down in a meadow. Each page is a
// still in layers (sky, far, mid, near) that the camera drifts across while
// the narration is written in underneath, a line at a time.
// Played once per campaign (f.child.intro); it can be read again from the journal.

const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
const f1=n=>n.toFixed(1);

/* a mountain ridge as one filled path, from x0 to x1 around height y */
function ridge(r,y,amp,step,fill,op=1,x0=-60,x1=660){
  let d='M'+x0+' 420L'+x0+' '+f1(y),x=x0;
  while(x<x1){x+=step*(.6+r()*.8);d+='L'+f1(x)+' '+f1(y-amp*(.25+r()*.75)*(r()<.2?1.5:1))}
  return '<path d="'+d+'L'+x1+' 420Z" fill="'+fill+'" opacity="'+op+'"/>';
}
/* a cedar: stacked brush strokes */
function cedar(x,y,h,fill){
  let s='<path d="M'+f1(x)+' '+f1(y)+'v'+f1(-h*.25)+'" stroke="'+fill+'" stroke-width="'+f1(h*.05)+'"/>';
  for(let k=0;k<5;k++){const t=y-h*.18-k*h*.17,w=h*(.3-k*.05);s+='<path d="M'+f1(x-w)+' '+f1(t)+'Q'+f1(x)+' '+f1(t-h*.2)+' '+f1(x+w)+' '+f1(t)+'Q'+f1(x)+' '+f1(t-h*.06)+' '+f1(x-w)+' '+f1(t)+'Z" fill="'+fill+'"/>'}
  return s;
}
/* a person in a straw hat or a hood, from the side */
function figure(x,y,s,fill,opt={}){
  const hat=opt.hood?'<path d="M-5 -30q5 -9 10 0l1 6h-12z"/>':'<path d="M-9 -27l9 -6 9 6z"/>';
  const load=opt.bundle?'<ellipse cx="5" cy="-17" rx="5" ry="4" fill="#ece5da" opacity=".85"/>':opt.spear?'<path d="M7 -40v40" stroke="'+fill+'" stroke-width="1.2"/><path d="M7 -44l-1.5 5h3z"/>':'';
  const lamp=opt.lamp?'<path d="M-6 -22l-8 -14" stroke="'+fill+'" stroke-width="1.2"/><circle cx="-14" cy="-35" r="2.6" fill="#f3eee4"/><circle class="glow" cx="-14" cy="-35" r="9" fill="url(#inGlow)"/>':'';
  return '<g transform="translate('+f1(x)+' '+f1(y)+') scale('+s+')" fill="'+fill+'">'+hat+'<path d="M-4 -26q4 -2 8 0l3 22q-7 3 -14 0z"/><path d="M-3 -4l-2 4m6 -4 2 4" stroke="'+fill+'" stroke-width="1.6"/>'+load+lamp+'</g>';
}
const grass=(r,y0,n,fill,h=14)=>{let s='';for(let k=0;k<n;k++){const x=r()*640-20,y=y0+r()*30,l=h*(.5+r());s+='<path d="M'+f1(x)+' '+f1(y)+'q'+f1(2+r()*4)+' '+f1(-l*.6)+' '+f1(-1+r()*8)+' '+f1(-l)+'" stroke="'+fill+'" stroke-width="'+f1(.8+r()*1.2)+'" fill="none"/>'}return s};
const seal=t=>'<g class="seal" transform="translate(186 52) scale(.7)"><rect x="-17" y="-17" width="34" height="34" rx="3" fill="#a3262a"/><text y="4" text-anchor="middle">'+t+'</text></g>';

const DEFS='<defs><filter id="inInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>'+
  '<radialGradient id="inGlow"><stop offset="0" stop-color="#ffe9f6" stop-opacity=".75"/><stop offset="1" stop-color="#ff6ad5" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="inMoon"><stop offset=".55" stop-color="#ece5da"/><stop offset="1" stop-color="#ece5da" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="inSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14121a"/><stop offset=".7" stop-color="#4a4452"/><stop offset="1" stop-color="#6a6270"/></linearGradient>'+
  '<linearGradient id="inMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5262" stop-opacity="0"/><stop offset="1" stop-color="#5a5262" stop-opacity=".8"/></linearGradient>'+
  '<radialGradient id="inBreach"><stop offset="0" stop-color="#f3eee4"/><stop offset=".25" stop-color="#c9b8ff"/><stop offset="1" stop-color="#3a2f55" stop-opacity="0"/></radialGradient></defs>';
const sky='<rect class="L0" x="-60" y="-40" width="720" height="480" fill="url(#inSky)"/>';
const mist=y=>'<rect x="-60" y="'+y+'" width="720" height="90" fill="url(#inMist)"/>';

/* the six pages; each art() returns four layer groups L0..L3 that drift at different rates */
const PAGES=[
 {title:'The silver mountains',when:'The last years of the shoguns',art(){const r=rnd(11);
  let mines='';for(const [x,y] of [[206,214],[256,186],[322,208],[388,190]])mines+='<path d="M'+(x-7)+' '+y+'v-9q7 -9 14 0v9z" fill="#0b0a0f"/><circle class="glow" cx="'+x+'" cy="'+(y-4)+'" r="7" fill="url(#inGlow)"/><circle cx="'+x+'" cy="'+(y-4)+'" r="1.3" fill="#f3eee4"/>';
  let path='<path d="M196 400C230 340 200 300 256 262S340 236 388 192" stroke="#8f8474" stroke-width="2" stroke-dasharray="2 5" fill="none" opacity=".7"/>';
  let walkers='';for(let k=0;k<5;k++)walkers+=figure(222+k*22,300-k*12,.5-k*.04,'#0b0a0f',{spear:k===0});
  return ['<g class="L1">'+ridge(r,170,70,40,'#4a4452',.9)+'<circle cx="380" cy="86" r="26" fill="url(#inMoon)" opacity=".8"/></g>',
   '<g class="L2" filter="url(#inInk)">'+ridge(r,230,80,34,'#2a2631')+mines+path+mist(200)+'</g>',
   '<g class="L3">'+walkers+ridge(r,350,40,30,'#121016')+'</g>'];}},
 {title:'The breach',when:'Sixty winters ago',art(){const r=rnd(29);
  let tendrils='';for(let k=0;k<7;k++){const a=-.9+k*.3,l=110+r()*80,x0=270+k*10,sx=Math.sin(a)*l;tendrils+='<path class="tend" style="--d:'+(k*.4)+'s" d="M'+x0+' 252c'+f1(-sx*.3)+' '+f1(-l*.3)+' '+f1(sx*.9)+' '+f1(-l*.45)+' '+f1(sx*.6)+' '+f1(-l*.8)+'c'+f1(-sx*.15)+' '+f1(-l*.1)+' '+f1(sx*.2)+' '+f1(-l*.18)+' '+f1(sx*.25)+' '+f1(-l*.25)+'" stroke="#050407" stroke-width="'+f1(2+r()*3)+'" stroke-linecap="round" fill="none"/>'}
  let fleeing='',shadows='';for(let k=0;k<4;k++){const x=[186,236,368,416][k],y=318+r()*16;fleeing+=figure(x,y,.75,'#0b0a0f',{});shadows+='<path d="M'+(x-4)+' '+y+'L'+f1(300+(x-300)*.25)+' 258L'+(x+4)+' '+y+'z" fill="#050407" opacity=".4"/>'}
  return ['<g class="L1">'+ridge(r,190,90,30,'#433d4c',.9)+'</g>',
   '<g class="L2"><ellipse class="glow" cx="300" cy="252" rx="120" ry="44" fill="url(#inBreach)"/>'+ridge(r,262,14,24,'#1a1720')+'<path d="M230 256l30 -6 18 5 22 -8 20 6 28 -3 30 7" stroke="#f3eee4" stroke-width="2.2" fill="none" filter="url(#inInk)"/>'+tendrils+'</g>',
   '<g class="L3">'+shadows+fleeing+ridge(r,372,18,40,'#0b0a0f')+'</g>'];}},
 {title:'The road wars',when:'The years that followed',art(){const r=rnd(47);
  let banners='';for(let k=0;k<11;k++){const x=150+k*28+r()*10,y=300+r()*30,h=80+r()*30;banners+='<path d="M'+f1(x)+' '+f1(y)+'v'+f1(-h)+'" stroke="#0b0a0f" stroke-width="2"/><path d="M'+f1(x)+' '+f1(y-h+4)+'h'+(k%3?14:16)+'v'+f1(h*.45)+'h-'+(k%3?14:16)+'z" fill="'+(k%4===1?'#7a1f22':'#1a1720')+'"/>'}
  let crowd='';for(let k=0;k<22;k++)crowd+=figure(150+r()*300,318+r()*30,.5+r()*.3,'#0b0a0f',{spear:r()<.4});
  const bridge='<path d="M120 268Q300 170 480 268" stroke="#0b0a0f" stroke-width="9" fill="none"/><path d="M120 252Q300 154 480 252" stroke="#0b0a0f" stroke-width="3" fill="none"/>'+[180,240,300,360,420].map(x=>'<path d="M'+x+' '+(x===300?168:x===240||x===360?180:206)+'v'+(x===300?52:x===240||x===360?52:44)+'" stroke="#0b0a0f" stroke-width="2.4"/>').join('');
  return ['<g class="L1">'+ridge(r,200,50,44,'#4a4452',.85)+'<path d="M-60 250C100 230 200 290 660 260" stroke="#5f6a80" stroke-width="22" fill="none" opacity=".5"/></g>',
   '<g class="L2" filter="url(#inInk)">'+bridge+'<path class="smoke" d="M380 170c-20 -40 30 -50 10 -90s20 -40 0 -70" stroke="#4a4552" stroke-width="18" fill="none" stroke-linecap="round" opacity=".5"/>'+mist(220)+'</g>',
   '<g class="L3">'+banners+crowd+'</g>'];}},
 {title:'The keepers’ oath',when:'After the wars',art(){const r=rnd(61);
  const toro='<g transform="translate(300 330)" fill="#0b0a0f"><path d="M-34 -104h68l-14 -14h-40z"/><path d="M-40 -100h80v6h-80z"/><rect x="-22" y="-94" width="44" height="34"/><rect class="win" x="-12" y="-88" width="24" height="22" fill="#f3eee4"/><path d="M-26 -60h52v6h-52zM-8 -54h16v40h-8zM-24 -14h48v14h-48z"/><circle class="glow" cx="0" cy="-77" r="70" fill="url(#inGlow)"/></g>';
  let road='<path d="M-60 360C120 330 220 336 300 330S500 320 660 350" stroke="#3a3542" stroke-width="26" fill="none"/><path d="M300 330C330 380 340 400 360 440" stroke="#3a3542" stroke-width="22" fill="none"/>';
  const gate='<g fill="#0b0a0f" transform="translate(-70 0)"><rect x="456" y="210" width="8" height="120"/><rect x="540" y="210" width="8" height="120"/><path d="M440 212h124l-8 -12h-108z"/><rect x="464" y="260" width="76" height="60" fill="#1a1720"/><circle cx="502" cy="290" r="6" fill="none" stroke="#8f8474" stroke-width="2"/></g>';
  const pilgrim=figure(206,340,1.1,'#0b0a0f',{hood:1});
  return ['<g class="L1">'+ridge(r,230,40,40,'#433d4c',.9)+'</g>',
   '<g class="L2">'+road+gate+cedar(150,330,170,'#15131a')+cedar(470,320,180,'#15131a')+'</g>',
   '<g class="L3">'+toro+pilgrim+grass(r,372,40,'#0b0a0f')+'</g>'];}},
 {title:'Elias Veyr',when:'Seven years ago',art(){const r=rnd(83);
  let far='',near='';for(let k=0;k<14;k++)far+=cedar(r()*680-40,260+r()*20,140+r()*80,k%2?'#2e2a36':'#3a3542');
  for(let k=0;k<4;k++)near+=cedar(k<2?120+k*40:440+(k-2)*44,420,240+r()*60,'#0b0a0f');
  const elias=figure(300,330,2.2,'#0b0a0f',{hood:1,bundle:1,lamp:1});
  return ['<g class="L1"><circle cx="300" cy="110" r="44" fill="url(#inMoon)" opacity=".55"/>'+far+'</g>',
   '<g class="L2">'+mist(230)+'<path d="M200 420C260 360 280 350 300 334S340 300 330 260" stroke="#3a3542" stroke-width="18" fill="none" opacity=".8"/>'+elias+'</g>',
   '<g class="L3">'+near+'</g>'];}},
 {title:'The Lost Forest of Magic',when:'Now · You are seven',art(){const r=rnd(97);
  const house='<g transform="translate(372 250)" fill="#0b0a0f"><path d="M-70 -46l70 -40 70 40z"/><rect x="-56" y="-48" width="112" height="56"/><rect class="win" x="-38" y="-34" width="18" height="16" fill="#f3eee4"/><rect class="win" x="20" y="-34" width="18" height="16" fill="#f3eee4"/><path d="M-50 8v40M-16 8v44M16 8v44M50 8v40" stroke="#0b0a0f" stroke-width="5"/><path d="M-6 8l-18 44" stroke="#0b0a0f" stroke-width="3"/><circle class="glow" cx="-29" cy="-26" r="26" fill="url(#inGlow)"/><circle class="glow" cx="29" cy="-26" r="26" fill="url(#inGlow)"/></g>';
  const lamp='<g transform="translate(262 326)"><path d="M0 0v-46" stroke="#0b0a0f" stroke-width="3"/><rect x="-6" y="-58" width="12" height="13" fill="#0b0a0f"/><rect x="-3" y="-55" width="6" height="7" fill="#f3eee4"/><circle class="glow" cx="0" cy="-52" r="34" fill="url(#inGlow)"/></g>';
  const child=figure(212,352,1.15,'#0b0a0f',{});
  let flies='';for(let k=0;k<16;k++)flies+='<circle class="fly" style="--d:'+f1(r()*4)+'s" cx="'+f1(160+r()*280)+'" cy="'+f1(250+r()*120)+'" r="1.4" fill="#ffd6f2"/>';
  let trees='';for(let k=0;k<9;k++)trees+=cedar(k<5?100+r()*90:470+r()*100,300,120+r()*90,'#1d1a23');
  return ['<g class="L1"><circle cx="226" cy="92" r="22" fill="url(#inMoon)" opacity=".8"/>'+ridge(r,220,50,44,'#433d4c',.9)+trees+'</g>',
   '<g class="L2">'+mist(240)+house+lamp+'</g>',
   '<g class="L3">'+grass(r,350,80,'#0b0a0f',22)+child+flies+'</g>'];}}
];
export const INTRO_LINES=[
 'Japan, in the last years of the shoguns. The lamps are oil, the roads are walked, and magic is a trade like carpentry. The northern lords wanted silver, and their miners dug until the mountain rang hollow.',
 'Then the deepest shaft broke through into another world. What climbed out had no shadow of its own, so it took ours. People call the wound a breach. Nobody has found a way to close one for good.',
 'The clans fought the shades together. Then they fought each other for the last bridge south. Both wars were lost. The road was all that was left, and the people who walked it.',
 'The road keepers swore an oath: no stranger turned from the door. A lamp at every crossing. A lock on every gate. The lock is for the monsters. The lamp is for anyone running from them.',
 'Elias Veyr was a court magician until he broke with the court. They sent him into the Lost Forest. He went on foot, at night, with a baby in his arms. He has never told anyone whose.',
 'You are the baby. Seven years old now, in a house on stilts at the edge of the wood. No shade has come this far south in your lifetime. The crickets are loud tonight, and the light is going.'
];

export function openIntro(done,{sfx=()=>{},replay=false,canon=false,project}={}){
  const pages=canon ? chronicle.map(([plate,title,when])=>({art:PAGES[plate].art,title,when})) : PAGES;
  const lines=canon ? chronicle.map(row=>row[3]) : INTRO_LINES;
  if(canon&&!replay){sfx('bellFar');sfx('rainBreath')}
  const current=document.getElementById('chronicle');
  if(current)return current;
  const d=document.createElement('div');d.id='chronicle';d.setAttribute('role','dialog');d.setAttribute('aria-label','Before Chapter One');
  d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="ch-art"></div><div class="ch-bars"><i></i><i></i></div><header><small></small><span class="ch-dots"></span></header>'+
    '<section aria-live="polite"><small class="ch-when"></small><h2></h2><p></p></section><footer><button class="ch-skip">'+(replay?'Close':'Skip')+'</button><button class="ch-back" hidden>Back</button><button class="ch-next">Continue</button></footer>';
  document.body.appendChild(d);document.body.classList.add('chronicleOpen');
  const art=d.querySelector('.ch-art'),p=d.querySelector('p'),dots=d.querySelector('.ch-dots');
  dots.innerHTML=pages.map(()=>'<i></i>').join('');
  let i=0,words=[],shown=0,timer=0,closing=false;
  const back=d.querySelector('.ch-back');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const echoes=[null,null,null,['lamp','bellFar'],['night','owl'],['crickets','cricketFar']];
  let heard=false;
  function finishLine(){
    clearTimeout(timer);
    while(shown<words.length)words[shown++].classList.add('on');
    d.classList.add('read');
  }
  function reveal(){
    if(closing)return;
    const word=words[shown++];
    word.classList.add('on');
    const text=word.textContent;
    const echo=echoes[i];
    if(echo && !heard && text.toLowerCase().startsWith(echo[0])){
      heard=true;
      sfx(echo[1]);
    }
    if(shown===words.length)return finishLine();
    const pause=/[.!?]$/.test(text)?320:/[,:]$/.test(text)?170:76;
    timer=setTimeout(reveal,pause);
  }
  function page(reread=false){
    clearTimeout(timer);
    heard=false;
    if(!i && document.activeElement===back)d.focus({preventScroll:true});
    back.hidden=i===0;
    const P=pages[i];d.classList.remove('read');
    const svg='<svg class="ch-svg k'+(i%3)+'" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+DEFS+sky+P.art().join('')+seal(['I','II','III','IV','V','VI'][i])+'</svg>';
    art.querySelectorAll('.out').forEach(node => node.remove());
    const old=art.querySelector('.ch-svg');art.insertAdjacentHTML('beforeend',svg);
    stage?.page(i);
    if(old){old.classList.add('out');setTimeout(()=>old.remove(),520)}
    d.querySelector('header small').textContent='Before Chapter One · '+(i+1)+' / '+pages.length;
    [...dots.children].forEach((e,k)=>e.className=k<i?'past':k===i?'on':'');
    d.querySelector('.ch-when').textContent=P.when;d.querySelector('h2').textContent=P.title;
    p.innerHTML=lines[i].split(' ').map(w=>'<span>'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(' ');
    p.setAttribute('aria-label',lines[i]);
    words=[...p.children];shown=0;
    if(reread||reduced.matches)finishLine();
    else timer=setTimeout(reveal,180);
    d.querySelector('.ch-next').textContent=i===pages.length-1?(replay?'Close':'Begin'):'Continue';
  }
  function close(){if(closing)return;closing=true;clearTimeout(timer);d.classList.add('gone');document.body.classList.remove('chronicleOpen');
    setTimeout(()=>{stage?.close();d.remove();done&&done()},reduced.matches?0:700)}
  function next(){
    if (closing) return;
    if(shown<words.length)return finishLine();
    sfx('page');if(++i>=pages.length){close();return}page();
  }
  function previous(){
    if(closing || i===0)return;
    sfx('page');
    i--;
    page(true);
  }
  back.onclick=previous;
  d.querySelector('.ch-next').onclick=e=>{e.stopPropagation();next()};
  d.querySelector('.ch-skip').onclick=e=>{e.stopPropagation();sfx('ui');close()};
  d.addEventListener('click',e=>{if(!e.target.closest('button'))next()});
  d.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') return close();
    if (e.key === 'Tab') {
      e.preventDefault();
      const buttons=[...d.querySelectorAll('button:not([hidden])')];
      const index=buttons.indexOf(document.activeElement);
      const nextIndex=index<0?(e.shiftKey?buttons.length-1:0):(index+(e.shiftKey?-1:1)+buttons.length)%buttons.length;
      buttons[nextIndex].focus();
      return;
    }
    if (e.repeat) { e.preventDefault(); return; }
    if(e.key==='ArrowLeft'){e.preventDefault();previous();return}
    if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
    if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      next();
    }
  });
  d.tabIndex=-1;
  requestAnimationFrame(()=>{d.classList.add('in');d.focus({preventScroll:true})});
  let stage;
  page();
  if(canon&&project)import('../r3d/chronicle.js').then(({projectChronicle})=>{
    if(closing||!d.isConnected)return;
    stage=project(projectChronicle,art,reduced.matches);
    stage.page(i);
  }).catch(error=>console.warn('Using Chronicle ink plates',error));
  return d;
}
