import { chronicle } from './prologue.js';
import {readingGate,pressGuard} from './reading.js';
import {sceneVoice} from './voice.js';
// The childhood chronicle uses stills staged with the game's cast and scenery.
// Storm uses live sets first, then captures of those sets. Ink works offline.
function photograph(name){
  const image=new Image();
  image.alt='';
  image.decoding='async';
  image.src=new URL('../../textures/eclipse/chronicle/'+name+'.webp',import.meta.url).href;
  return image;
}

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
  let s='<path d="M'+f1(x)+' '+f1(y)+'v'+f1(-h*.94)+'" stroke="'+fill+'" stroke-width="'+f1(h*.033)+'"/>';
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

const DEFS='<defs>'+
  '<radialGradient id="inGlow"><stop offset="0" stop-color="#ffe9f6" stop-opacity=".75"/><stop offset="1" stop-color="#ff6ad5" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="inMoon"><stop offset=".55" stop-color="#ece5da"/><stop offset="1" stop-color="#ece5da" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="inSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14121a"/><stop offset=".7" stop-color="#4a4452"/><stop offset="1" stop-color="#6a6270"/></linearGradient>'+
  '<linearGradient id="inMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5262" stop-opacity="0"/><stop offset=".53" stop-color="#827483" stop-opacity=".42"/><stop offset="1" stop-color="#5a5262" stop-opacity="0"/></linearGradient>'+
  '<radialGradient id="inBreach"><stop offset="0" stop-color="#f3eee4"/><stop offset=".25" stop-color="#c9b8ff"/><stop offset="1" stop-color="#3a2f55" stop-opacity="0"/></radialGradient></defs>';
const sky='<rect class="L0" x="-60" y="-40" width="720" height="480" fill="url(#inSky)"/>';
const mist=y=>'<rect x="-60" y="'+y+'" width="720" height="90" fill="url(#inMist)"/>';

/* the six pages; each art() returns four layer groups L0..L3 that drift at different rates */
const PAGES=[
 {title:'The silver mountains',when:'The last years of the shoguns',art(){const r=rnd(11);
  const stars=Array.from({length:54},()=>'<circle cx="'+f1(80+r()*440)+'" cy="'+f1(14+r()*100)+'" r="'+f1(.25+r()*.6)+'" opacity="'+f1(.2+r()*.55)+'"/>').join('');
  const peaks=`<g fill="#e7dff3">${stars}</g>
    <circle cx="376" cy="83" r="59" fill="url(#inMoon)" opacity=".09"/>
    <circle cx="376" cy="83" r="23" fill="url(#inMoon)" opacity=".6"/>
    <circle cx="376" cy="83" r="13" fill="#efe6d8"/>
    <path fill="#514c61" d="M-60 148L137 106 192 143 247 71 265 96 276 90 323 136 342 125 386 157 478 83 660 153V270H-60Z"/>
    <path fill="#373345" d="M247 71l-16 50-24 17-31 52 156-18-53-48-12-13-7-1Z"/>
    <path fill="#aca6b6" d="M210 119l37-48 18 25 11-6 24 25-23-15-14 8-4-11-11-16-3 13-8-1-6 13-4-4Z"/>
    <path fill="#d3ccda" opacity=".32" d="M247 71l-4 15-10 6-16 19 13-21Z"/>
    <path fill="#c1b7d2" opacity=".17" d="M146 150q50-12 89-7l96-6-68 11-52-1ZM317 106l48-4 74 5-32 3Z"/>`;
  let mines='';
  for(const [x,y] of [[206,214],[256,186],[322,208],[388,190]]){
    mines+=`<g transform="translate(${x} ${y})">
      <path d="M-14 0h28l4 3h-37Z" fill="#514457"/>
      <path d="M-7 0v-10q7-9 14 0V0Z" fill="#100e18"/>
      <path d="M-8 0v-13h16V0M-11-13h22M-8-7l5-6m6 0 5 6" fill="none" stroke="#78606a" stroke-width="1.5"/>
      <circle cy="-4" r="11" fill="url(#inGlow)"/><rect x="-1" y="-6" width="2" height="4" fill="#ffe8bb"/>
    </g>`;
  }
  const path='M170 405Q191 341 224 305L242 291 263 278 284 266 305 253Q373 229 388 191';
  const trail=`<path d="M77 244l59-12 69-17 51-29m-50 29 53 11 63-18 40 9" fill="none" stroke="#76616b" stroke-width="2" opacity=".6"/>
    <path d="${path}" stroke="#544751" stroke-width="9" fill="none"/>
    <path d="${path}" stroke="#b89e83" stroke-width="1.4" stroke-dasharray="2 5" fill="none"/>`;
  let walkers='';
  for(const [k,[x,y]] of [[224,305],[242,291],[263,278],[284,266],[305,253]].entries())
    walkers+=figure(x,y,.63-k*.05,'#100d18',{spear:k===0,lamp:k===1||k===4});
  let edge='';
  for(const x of [108,145,173,191,343,364,383,401,424,452,487])
    edge+=cedar(x,363+r()*11,(x<205?206-x:x-325)*.85+12+r()*26,'#161421');
  return ['<g class="L1">'+peaks+'</g>',
    '<g class="L2">'+ridge(r,210,58,32,'#2c2839')+mist(203)+trail+mines+walkers+'</g>',
    '<g class="L3">'+edge+ridge(r,360,28,28,'#100e19')+'</g>'];}},
 {title:'The breach',when:'Sixty winters ago',art(){const r=rnd(29);
  let tendrils='';for(let k=0;k<7;k++){const a=-.9+k*.3,l=110+r()*80,x0=270+k*10,sx=Math.sin(a)*l;tendrils+='<path class="tend" style="--d:'+(k*.4)+'s" d="M'+x0+' 252c'+f1(-sx*.3)+' '+f1(-l*.3)+' '+f1(sx*.9)+' '+f1(-l*.45)+' '+f1(sx*.6)+' '+f1(-l*.8)+'c'+f1(-sx*.15)+' '+f1(-l*.1)+' '+f1(sx*.2)+' '+f1(-l*.18)+' '+f1(sx*.25)+' '+f1(-l*.25)+'" stroke="#050407" stroke-width="'+f1(2+r()*3)+'" stroke-linecap="round" fill="none"/>'}
  let fleeing='',shadows='';for(let k=0;k<4;k++){const x=[186,236,368,416][k],y=318+r()*16;fleeing+=figure(x,y,.75,'#0b0a0f',{});shadows+='<path d="M'+(x-4)+' '+y+'L'+f1(300+(x-300)*.25)+' 258L'+(x+4)+' '+y+'z" fill="#050407" opacity=".4"/>'}
  return ['<g class="L1">'+ridge(r,190,90,30,'#433d4c',.9)+'</g>',
   '<g class="L2"><ellipse class="glow" cx="300" cy="252" rx="120" ry="44" fill="url(#inBreach)"/>'+ridge(r,262,14,24,'#1a1720')+'<path d="M230 256l30 -6 18 5 22 -8 20 6 28 -3 30 7" stroke="#f3eee4" stroke-width="2.2" fill="none"/>'+tendrils+'</g>',
   '<g class="L3">'+shadows+fleeing+ridge(r,372,18,40,'#0b0a0f')+'</g>'];}},
 {title:'The road wars',when:'The years that followed',art(){const r=rnd(47);
  let banners='';for(let k=0;k<11;k++){const x=150+k*28+r()*10,y=300+r()*30,h=80+r()*30;banners+='<path d="M'+f1(x)+' '+f1(y)+'v'+f1(-h)+'" stroke="#0b0a0f" stroke-width="2"/><path d="M'+f1(x)+' '+f1(y-h+4)+'h'+(k%3?14:16)+'v'+f1(h*.45)+'h-'+(k%3?14:16)+'z" fill="'+(k%4===1?'#7a1f22':'#1a1720')+'"/>'}
  let crowd='';for(let k=0;k<22;k++)crowd+=figure(150+r()*300,318+r()*30,.5+r()*.3,'#0b0a0f',{spear:r()<.4});
  const bridge='<path d="M120 268Q300 170 480 268" stroke="#0b0a0f" stroke-width="9" fill="none"/><path d="M120 252Q300 154 480 252" stroke="#0b0a0f" stroke-width="3" fill="none"/>'+[180,240,300,360,420].map(x=>'<path d="M'+x+' '+(x===300?168:x===240||x===360?180:206)+'v'+(x===300?52:x===240||x===360?52:44)+'" stroke="#0b0a0f" stroke-width="2.4"/>').join('');
  return ['<g class="L1">'+ridge(r,200,50,44,'#4a4452',.85)+'<path d="M-60 250C100 230 200 290 660 260" stroke="#5f6a80" stroke-width="22" fill="none" opacity=".5"/></g>',
   '<g class="L2">'+bridge+'<path class="smoke" d="M380 170c-20 -40 30 -50 10 -90s20 -40 0 -70" stroke="#4a4552" stroke-width="18" fill="none" stroke-linecap="round" opacity=".5"/>'+mist(220)+'</g>',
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
 'Japan, in the last years of the shoguns. A village is as likely to have a magician as a carpenter. In the north, the lords sent miners deep into the mountains to dig for silver.',
 'One day a pick broke through into another world. Creatures slipped out of the opening. They had no shadows of their own, so they stole ours. We call them shades. The opening is a breach.',
 'At first the clans fought the shades together. When only one bridge south was left, the clans turned on each other. Whoever held that bridge could decide which families got across.',
 'After the wars, the road keepers made a promise. No one asking for shelter would be turned away. A lamp at every crossing. A lock on every gate. The lock is for the monsters. The lamp is for anyone running from them.',
 'Elias Veyr used to serve the shogun as a magician. After his exile, he tended the lamp at the forest crossing. One night two travelers brought him a baby. By morning there was a cradle beside his bed.',
 'That baby was you. You’re seven now. You live with Elias in a cottage on stilts at the edge of the forest. He likes you home before dark. You want to catch three crickets first. The sun is already setting.'
];

export function openIntro(done,{onDismiss,sfx=()=>{},replay=false,canon=false,avatar=1,project}={}){
  const pages=canon ? chronicle.map(([plate,title,when])=>({art:PAGES[plate].art,title,when})) : PAGES;
  const lines=canon ? chronicle.map(row=>row[3]) : INTRO_LINES;
  if(canon&&!replay){sfx('bellFar');sfx('rainBreath')}
  const current=document.getElementById('chronicle');
  if(current)return current;
  const heading=canon?'Before the storm':'Before Chapter One';
  const d=document.createElement('div');d.id='chronicle';d.className=canon?'illustrated storm':'illustrated childhood';d.setAttribute('role','dialog');d.setAttribute('aria-label',heading);
  d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="ch-art"></div><div class="ch-bars"><i></i><i></i></div><header><small></small><span class="ch-dots"></span></header>'+
    '<section aria-live="polite"><small class="ch-when"></small><h2></h2><p></p></section><footer>'+(replay?'<button class="ch-skip">Close</button>':'')+'<button class="ch-back" hidden>Back</button><button class="ch-next">Continue</button></footer>';
  document.body.appendChild(d);document.body.classList.add('chronicleOpen');
  const art=d.querySelector('.ch-art'),p=d.querySelector('p'),dots=d.querySelector('.ch-dots');
  dots.innerHTML=pages.map(()=>'<i></i>').join('');
  let i=0,words=[],shown=0,timer=0,closing=false;
  const back=d.querySelector('.ch-back');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const echoes=[null,null,null,['lamp','bellFar'],['night','owl'],['crickets','cricketFar']];
  let heard=false;
  // A first telling cannot be skipped. Pages already read turn freely.
  const told=new Set(),more=d.querySelector('.ch-next');
  // The narrator reads each page once, on its first telling. Words reveal
  // ahead of the voice; a tap shows them all but never cuts the recording.
  // Mute, a stall or a missing take ends the clip and releases the hold.
  let clip=null;
  const quiet=()=>{const was=clip;clip=null;was?.stop()};
  const alive=()=>{const open=!closing&&d.isConnected;if(!open)quiet();return open};
  const gate=readingGate(()=>lines[i]||'',alive,()=>mark());
  const ready=()=>told.has(i)||gate.check();
  function mark(){
    const locked=!ready();
    back.disabled=locked;
    const wait=shown===words.length&&locked;
    more.setAttribute('aria-disabled',String(wait));
    more.style.opacity=wait?'.45':'';
  }
  function finishLine(){
    clearTimeout(timer);
    while(shown<words.length)words[shown++].classList.add('on');
    d.classList.add('read');
    mark();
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
  function ink(P,i){
    const layers=P.art();
    const plate=(depth,content)=>{
      const prefix='ink'+i+'d'+depth;
      const drawing=(DEFS+content).replaceAll('id="in','id="'+prefix).replaceAll('url(#in','url(#'+prefix);
      return '<div class="ink-plane depth'+depth+'"><svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">'+drawing+'</svg></div>';
    };
    return plate(1,sky+layers[0])+plate(2,layers[1])+plate(3,layers[2])+
      '<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">'+seal(['I','II','III','IV','V','VI'][i])+'</svg>';
  }
  // Warm just the next page. A late download must never replace a newer
  // page after Back, Skip or a rapid tap through the narration.
  const home=Number.isInteger(avatar)&&avatar>=2&&avatar<=6?'home-'+avatar:'home';
  const shots=canon?['incense','ferry','wards','scar','fish','footsteps']:
    ['silver','breach','crossing','oath','elias',home];
  let ahead;
  function showShot(frame,P,index){
    const image=ahead?.index===index?ahead.image:photograph(shots[index]);
    ahead=null;
    const current=()=>!closing&&frame.isConnected&&!frame.classList.contains('out')&&!art.classList.contains('projecting');
    const fallback=()=>{
      if(current()&&!frame.hasChildNodes())frame.innerHTML=ink(P,index);
    };
    const slow=setTimeout(fallback,1300);
    const decoded=image.decode ? image.decode() : new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject});
    decoded.then(()=>{
      clearTimeout(slow);
      if(!current())return;
      frame.replaceChildren(image);
      if((!canon||!project)&&index+1<shots.length)ahead={index:index+1,image:photograph(shots[index+1])};
    },()=>{clearTimeout(slow);fallback()});
  }
  function page(reread=false){
    clearTimeout(timer);
    quiet();
    heard=false;
    if(!i && document.activeElement===back)d.focus({preventScroll:true});
    back.hidden=i===0;
    const P=pages[i];d.classList.remove('read');
    art.querySelector('.out')?.remove();
    const old=art.querySelector('.ch-svg');
    const frame=document.createElement('div');
    frame.className='ch-svg k'+(i%3);
    frame.setAttribute('aria-hidden','true');
    art.append(frame);
    if(old){old.classList.add('out');setTimeout(()=>old.remove(),520)}
    if(stage)stage.page(i);
    else showShot(frame,P,i);
    d.querySelector('header small').textContent=heading+' · '+(i+1)+' / '+pages.length;
    [...dots.children].forEach((e,k)=>e.className=k<i?'past':k===i?'on':'');
    d.querySelector('.ch-when').textContent=P.when;d.querySelector('h2').textContent=P.title;
    p.innerHTML=lines[i].split(' ').map(w=>'<span>'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(' ');
    p.setAttribute('aria-label',lines[i]);
    words=[...p.children];shown=0;
    gate.restart();
    if(!reread&&!told.has(i)){
      try{clip=sceneVoice()?.play('Narrator',lines[i])||null;clip?.cover?.(p)}
      catch(error){clip=null;console.warn('Narration unavailable',error)}
      gate.hold=()=>!!clip?.held();
    }
    mark();
    if(reread||told.has(i)||reduced.matches)finishLine();
    else timer=setTimeout(reveal,180);
    d.querySelector('.ch-next').textContent=i===pages.length-1?(replay?'Close':'Begin'):'Continue';
  }
  function close(){if(closing)return;closing=true;clearTimeout(timer);quiet();d.classList.add('gone');document.body.classList.remove('chronicleOpen');
    setTimeout(()=>{
      try{stage?.close()}
      catch(error){console.warn('Chronicle cleanup failed',error)}
      finally{d.remove();done?.()}
    },reduced.matches?0:700);
    onDismiss?.();
  }
  function next(){
    if (closing) return;
    if(shown<words.length)return finishLine();
    if(!ready())return;
    told.add(i);
    sfx('page');if(++i>=pages.length){close();return}page();
  }
  function previous(){
    if(closing || i===0 || !ready())return;
    told.add(i);
    sfx('page');
    i--;
    page(true);
  }
  // Close always works. Other taps may only finish revealing the words.
  pressGuard(d,ready,e=>!!e.target.closest?.('.ch-skip')||shown<words.length&&!e.target.closest?.('.ch-back'));
  back.onclick=previous;
  d.querySelector('.ch-next').onclick=e=>{e.stopPropagation();next()};
  if(replay)d.querySelector('.ch-skip').onclick=e=>{e.stopPropagation();sfx('ui');close()};
  d.addEventListener('click',e=>{if(!e.target.closest('button'))next()});
  d.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); if(replay)close(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const buttons=[...d.querySelectorAll('button:not([hidden]):not(:disabled)')];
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
  // On a renderer failure the canvas is returned to the game. Resume
  // this exact page without replaying any dialogue or advancing the save.
  art.addEventListener('projectionfailed',()=>{
    stage=null;
    const frame=art.querySelector('.ch-svg:not(.out)');
    if(!closing&&frame)showShot(frame,pages[i],i);
  });
  page();
  gate.start();
  if(canon&&project)import('../r3d/chronicle.js').then(({projectChronicle})=>{
    if(closing||!d.isConnected)return;
    stage=project(projectChronicle,art,reduced.matches);
    stage.page(i);
    ahead=null;
  }).catch(error=>{
    stage=null;
    console.warn('Using Chronicle photographs',error);
  });
  return d;
}
