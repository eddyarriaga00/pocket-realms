// The assignment is accepted only after the player puts the evidence away.
export function tutorial(id,f,entry,accept){
  const d=document.createElement('dialog');
  d.id='forestScene';
  d.className='cine practical choice';
  d.innerHTML='<article aria-live="polite"><header><small>Aetheris · First term</small></header><h2></h2><p></p></article><footer></footer>';
  const art=document.createElement('div');
  art.className='instrument fieldwork evidence';
  d.prepend(art);
  const foot=d.querySelector('footer'),say=d.querySelector('p');
  const sound=k=>globalThis.__lessonSound?.(k);
  function close(){d.close();d.remove()}
  d.oncancel=e=>{e.preventDefault();close()};
  d.onkeydown=e=>e.stopPropagation();
  function button(label,fn){
    const b=document.createElement('button');
    b.textContent=label;b.onclick=fn;foot.append(b);
  }
  function draw(content){
    art.innerHTML=`<svg viewBox="0 0 340 210" aria-hidden="true">
      <defs><radialGradient id="lamplight" cx=".35" cy=".3" r=".75">
      <stop stop-color="#694438"/><stop offset="1" stop-color="#110f19"/></radialGradient>
      <linearGradient id="brass" x2=".7" y2="1"><stop stop-color="#67391c"/><stop offset=".37" stop-color="#ffd17a"/><stop offset=".48" stop-color="#cd8149"/><stop offset="1" stop-color="#562626"/></linearGradient>
      <linearGradient id="vellum" x2="1" y2="0"><stop stop-color="#ad754b"/><stop offset=".34" stop-color="#efce97"/><stop offset=".5" stop-color="#995c3a"/><stop offset=".65" stop-color="#eac18a"/><stop offset="1" stop-color="#ab6d4f"/></linearGradient></defs>
      <rect width="340" height="210" fill="url(#lamplight)"/>
      <path d="M0 43H340M0 112H340M0 176H340" stroke="#110c14" stroke-width="3" opacity=".4"/>
      <rect x="6" y="6" width="328" height="198" rx="6" fill="none" stroke="#9b7758"/>
      ${content}</svg>`;
  }
  function point(e){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(art.firstChild.getScreenCTM().inverse());
  }
  function press(i){foot.children[i]?.click()}
  function done(text,label,response){
    art.onclick=art.onpointerdown=art.onpointermove=null;
    art.classList.add('revealed');
    sound('answerCord');say.textContent=text;
    foot.replaceChildren();
    button(label,()=>{close();accept(response)});
    foot.firstChild.focus({preventScroll:true});
  }
  function miss(text){sound('deny');say.textContent=text}
  const plate='<path d="M32 22L161 30 170 36 181 30 308 22V180L181 188 170 194 159 188 32 180Z" fill="url(#vellum)" stroke="#32202a" stroke-width="6"/><path d="M170 36V190" stroke="#8f653f" stroke-width="4"/>';
  const labels=['Left','Middle','Right'];
  const title=d.querySelector('h2');
  if(id==='s1'){
    title.textContent='Ilsa · The counter';
    const knocks=f.seen.dispatch==='sound';
    function bindReport(){
      const paper=f.seen.archive==='paper';
      const falsePage=knocks?0:1;
      title.textContent='Ilsa · Two accounts';
      foot.replaceChildren();
      sound('rustle');
      function paint(sealed=false){
        const leaves=[0,1].map(i=>{
          const copy=i===falsePage;
          const mark=paper?`<g transform="rotate(${copy?180:0})">
            <circle r="32" fill="#e8ad60" stroke="#703129" stroke-width="2"/>
            <circle r="28" fill="none" stroke="#854528" stroke-dasharray="2 3"/>
            <path d="M-14 3a14 14 0 0 1 28 0Z M0-14v-10M-13-10l-6-6M13-10l6-6M-22 7H22M-17 13H17M-10 19H10" fill="#a53525" stroke="#8a3020" stroke-width="3"/></g>`:
            `<path d="M-43-33H44L39-19L44-5L40 12L44 31H-43Z" fill="#59192d" stroke="#381521"/>
            <path d="M-39-32V30M-34-32V30" stroke="#f4b35d" stroke-width="2"/>
            <path d="M-26-18H38M-26-4H38M-26 19H38" stroke="#ffce73" stroke-width="3" stroke-dasharray="7 3"/>
            ${copy?'<path d="M-32 8Q-6-1 15 9T51 4" fill="none" stroke="#0e0918" stroke-width="5"/>':''}`;
          return `<g transform="translate(${i?235:105} 101)">
            <rect x="-55" y="-61" width="110" height="130" fill="none" stroke="#854328"/>
            <path d="M-49-52H49M-49-44H32M-49 43H46M-49 51H24" stroke="#622f22" stroke-width="2" stroke-dasharray="14 3 6 3"/>
            ${mark}</g>`;
        }).join('');
        const x=falsePage?235:105;
        draw(plate+leaves+(sealed?`<g transform="translate(${x} 101)">
          <path d="M-53-58H54V67H-53Z" fill="#190e1d" opacity=".85"/>
          <path class="returning" pathLength="1" d="M-41 12Q-8-3 30 16L7-2Q-20-36-12-10T42 21L-36 25" fill="none" stroke="#ffad88" stroke-width="3"/>
          </g>`:''));
      }
      paint();
      say.textContent=paper?'“I never signed either.” Bind the true page. Look for the sun rising above water.':'“It’s sewn itself in again.” Bind the clean sample. Avoid the fourth, black thread.';
      function bind(i){
        if(i===falsePage){
          sound('hunterInhale');
          say.textContent=paper?'Your signature appears under the drowned sun. “Hands off. Try the other page.”':'The black thread loops around your thumb. Ilsa cuts it. “Try the other side.”';
          return;
        }
        paint(true);
        const memory=entry==='lamp'?'You draw the cottage lamp.':'You draw the well.';
        done(memory+(knocks?' Two knocks. On the discarded page, a hand signs your name.':'Your shadow leans over the other page and signs for you.'),'Take the book');
      }
      art.onclick=e=>bind(point(e).x<170?0:1);
      button('Bind left',()=>bind(0));
      button('Bind right',()=>bind(1));
    }
    const pattern=knocks?[0,2,1]:[2,0,1];
    let n=0;
    function redraw(){
      draw(plate+[0,1,2].map(i=>{
        const marked=pattern.indexOf(i)<n;
        return `<g transform="translate(${83+i*87} 101)">
          <circle r="33" fill="#362535" stroke="url(#brass)" stroke-width="6"/>
          <circle r="26" fill="${marked?'#8b303d':'#191624'}" stroke="#daa766"/>
          <circle r="22" stroke="#aa8060" stroke-dasharray="1 5" fill="none"/><text y="7" text-anchor="middle" font-size="22" fill="#ffdfa3">${pattern.indexOf(i)+1}</text></g>`;
      }).join('')+(n===3?'<path d="M55 149Q80 119 118 151T192 146T294 154" fill="none" stroke="#762136" stroke-width="5"/>':''));
    }
    art.onclick=e=>{
      const {x,y}=point(e);
      [83,170,257].forEach((cx,i)=>{if(Math.hypot(x-cx,y-101)<40)press(i)});
    };
    redraw();
    say.textContent=(knocks?'Two knocks under the counter.':'A shadow slips under the book.')+' Turn the three locks in order, from 1 to 3.';
    labels.forEach((label,i)=>button(label,()=>{
      if(pattern[n]!==i)return miss('The teeth catch. Find lock '+(n+1)+'.');
      n++;sound('cord');redraw();
      if(n===3&&['paper','cuff'].includes(f.seen.archive))return bindReport();
      if(n===3)done(entry==='lamp'?'You draw the cottage lamp. A wet line creeps out beneath it, all the way across the fold.':'You draw the well. The ink runs uphill, back towards the school.','Take the book');
    }));
  }else if(id==='s2'){
    title.textContent='Bram · A bent nail';
    let angle=-60,drag=null;
    const fracture='M170 44L165 66L177 78L166 97L174 114L164 138L170 166';
    const lamp=f.entry==='lamp';
    const emblem=lamp?'M-21-9L0-25L21-9ZM-15-8V18H15V-8M0-9V18M-21 22H21':
      'M-24-9L0-24L24-9ZM-17-8V10M17-8V10M-22 10H22V22H-22ZM0-8V4';
    draw(`<circle cx="170" cy="105" r="94" fill="#14131e" stroke="url(#brass)" stroke-width="6"/>
      <circle cx="170" cy="105" r="86" fill="none" stroke="#b79d78" stroke-width="7" stroke-dasharray="1 6"/>
      <path d="M170 14V196M79 105H261" stroke="#d6ad75" stroke-dasharray="4 5"/>
      <g transform="translate(170 105)">
        ${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M-3-82L0-73L3-82" fill="#dda663"/>`).join('')}
      </g>
      <path d="${fracture}Q231 140 231 73L216 54L170 44" fill="#39323b" stroke="#f6cd96" stroke-dasharray="3 3"/>
      ${[-1,1].map(side=>`<g class="${side===1?'loose':'print'}">
        <path d="${fracture}Q${170+side*61} 140 ${170+side*61} 73L${170+side*46} 54Z"
          fill="${side===1?'url(#brass)':'#483740'}" stroke="#ffdc92" stroke-width="2"/>
        <g transform="translate(170 105) scale(${side} 1)" fill="none" stroke="${side===1?'#542c22':'#dfb678'}" stroke-width="2">
          <path d="M12-48L42-41L52-29Q52 24 11 43M12-40L38-34L45-24Q43 17 14 32"/>
          <path d="M16-30L33-22L17-10L32 0L14 16"/>
          <circle cx="35" cy="-13" r="3"/>
        </g></g>`).join('')}
      <circle cx="170" cy="105" r="7" fill="#170f18" stroke="#ffc369"/>
      <g class="brand" transform="translate(170 105)" visibility="hidden">
        <circle r="34" fill="#230f1a" stroke="#fa8241" stroke-width="2"/>
        <path d="${emblem}" stroke="#ffcc82" stroke-width="3" fill="none"/>
        <path class="returning" pathLength="1" d="M16 19Q36 22 39 41T72 62L108 79" stroke="#190d18" stroke-width="5" fill="none"/>
      </g>`);
    function turn(value){
      const next=Math.max(-90,Math.min(90,Math.round(value/30)*30));
      if(next!==angle)sound('brassTurn');
      angle=next;
      art.querySelector('.loose').setAttribute('transform',`rotate(${angle} 170 105)`);
    }
    turn(angle);
    art.onpointerdown=e=>{
      if(!e.isPrimary)return;
      art.setPointerCapture(e.pointerId);
      drag={x:point(e).x,angle};
    };
    art.onpointermove=e=>{
      if(!drag||!art.hasPointerCapture(e.pointerId))return;
      const dx=point(e).x-drag.x;
      if(Math.abs(dx)>8)drag.moved=true;
      if(drag.moved)turn(drag.angle+dx);
    };
    art.onpointerup=e=>{
      if(drag&&e.isPrimary&&!drag.moved)turn(angle+(drag.x<170?-30:30));
      drag=null;
    };
    art.onpointercancel=()=>{drag=null};
    say.textContent='Slide across the dial to turn the pin. Match the broken edge to Bram’s charcoal print, then tap Fit.';
    button('Left',()=>turn(angle-30));
    button('Fit',()=>{
      if(angle)return miss(angle<0?'Turn right. There’s light between the edges.':'Turn left. The edges overlap.');
      art.onpointerup=art.onpointercancel=null;
      art.querySelector('.brand').removeAttribute('visibility');
      done((lamp?'The cottage lamp':'The well')+' burns into the brass. Bram pulls back. “That’s the drawing you left with Ilsa. How did it get here first?”','Pocket the pin');
    });
    button('Right',()=>turn(angle+30));
  }else if(id==='s3'){
    title.textContent='Pell · The reverse';
    let x=65;
    draw(plate+`<g stroke="#815d43" stroke-width="2">${[55,76,97,118,139,160].map(y=>`<path d="M50 ${y}h96m47 0h96"/>`).join('')}</g>
      <path d="M205 74l15 60 16-76 9 70 11-40" stroke="#46213f" stroke-width="5" fill="none" opacity=".12"/>
      <circle cy="100" r="44" fill="#fff4ad" opacity=".54" stroke="#ffedc9"/>`);
    const move=v=>{
      x=Math.min(275,Math.max(65,v));
      art.querySelector('circle').setAttribute('cx',x);
      art.querySelector('path[opacity]').setAttribute('opacity',Math.max(.12,1-Math.abs(x-230)/60));
    };
    art.onpointerdown=e=>{art.setPointerCapture(e.pointerId);move(point(e).x)};
    art.onpointermove=e=>{if(art.hasPointerCapture(e.pointerId))move(point(e).x)};
    move(x);say.textContent='Slide the candlelight across the paper. Press the page where the scratches turn violet.';
    button('Left',()=>move(x-35));
    button('Press',()=>Math.abs(x-230)>24?miss('Only the ruled lines here. Try farther '+(x<230?'right.':'left.')):done('A sharp ridge rises against your thumb. Pell shuts the book on it. “Get the gel before it tears through.”','Wrap the book'));
    button('Right',()=>move(x+35));
  }else if(id==='s5'){
    title.textContent='Ilsa · The vigil';
    let lit=false;
    function candles(){
      draw(`<path d="M14 160H326" stroke="#bd874a" stroke-width="5"/>
        ${Array.from({length:6},(_,i)=>`<g transform="translate(${45+i*50} 143)">
          <path d="M-12 15V-46H12V15Z" fill="${i===2?'#765568':'#ebc794'}"/>
          <path d="M-9 -46V-26Q-6 -21 -4 -28V-46M0 -46V-55" stroke="#42252b" fill="none"/>
          ${lit||i===2?'<circle class="vigilGlow" cy="-65" r="23" fill="#ff9e5c" opacity=".18"/><path d="M0-51Q-15-54 2-84Q16-55 0-51" fill="#ffdb82"/>':''}
          ${i!==2?'<path d="M0 19L-12 47H12Z" fill="#110f1b"/>':''}
        </g>`).join('')}`);
    }
    candles();
    say.textContent='“This was mine.” Ilsa lights a single candle. Ring the bell, then count the flames that come back.';
    button('Ring the bell',()=>{
      lit=true;candles();sound('bell');foot.replaceChildren();
      ['Four','Five','Six'].forEach((label,i)=>button(label,()=>{
        if(i!==1)return miss('Leave out the violet candle. Ilsa came home.');
        art.querySelector('svg').insertAdjacentHTML('beforeend','<path class="returning" d="M195 165Q236 205 282 182T335 203" stroke="#160d1f" stroke-width="10" fill="none" pathLength="1"/>');
        done('Five shadows stretch across the desk. One curls around your wrist. “That one always waited for me.”','Follow the tracks');
      }));
    });
  }else if(id==='s6'){
    title.textContent='Bram · The last groove';
    let y=145;
    draw(`<rect x="94" y="10" width="152" height="190" rx="8" fill="#492621" stroke="#bf8650"/>
      ${Array.from({length:20},(_,i)=>`<path d="M108 ${171-i*6}l${55+i*3} -2" stroke="${i===19?'#ff6551':'#c18250'}" stroke-width="3"/>`).join('')}
      <g class="rule"><rect x="41" y="-8" width="258" height="16" fill="url(#brass)"/>
      <path d="M41 0H299" stroke="#fcf1bd" stroke-width="2"/><circle r="4" cx="284" fill="#261724"/></g>`);
    const slide=v=>{
      y=Math.max(25,Math.min(185,v));
      art.querySelector('.rule').setAttribute('transform','translate(0 '+y+')');
    };
    slide(y);
    art.onpointerdown=e=>{art.setPointerCapture(e.pointerId);slide(point(e).y)};
    art.onpointermove=e=>{if(art.hasPointerCapture(e.pointerId))slide(point(e).y)};
    say.textContent='“Twenty mornings.” Slide the brass rule over Corin’s last cut, the red groove at the top. Sound the wood.';
    button('Raise',()=>slide(y-15));
    button('Sound',()=>{
      if(Math.abs(y-56)>6)return miss(y>56?'A dull thud. Higher.':'Bare wood. Bring it down.');
      slide(56);
      art.querySelector('svg').insertAdjacentHTML('beforeend','<g stroke="#f5d096" fill="none" stroke-width="2"><circle class="rings" cx="170" cy="56" r="24"/><circle class="rings late" cx="170" cy="56" r="38"/></g>');
      art.onpointerdown=art.onpointermove=null;
      sound('answerCord');
      const door=f.child?.said?.door;
      say.textContent=door==='river'?'The knocks turn into bells, each farther away. You remember Elias telling you how he sent the sound downriver.':
        door==='still'?'From the wood, in your own voice, “Open up.” Elias heard his own voice through the cottage door that night.':
        'Two knocks. You feel the second through the rule. Bram whispers, “That was Corin’s signal.”';
      foot.replaceChildren();
      button('Knock back',()=>{
        sound('cord');
        draw(plate+'<path d="M64 84H146M64 104H146M201 84H282M201 104H282" stroke="#671834" stroke-width="6"/>');
        done('Two cuts open on your page. Two more appear on Bram’s. He shuts both books. “Now it knows there are two of us.”','Find a blade','answer');
      });
      button('Muffle the wood',()=>{
        draw(plate+'<path d="M97 141V69L130 98V141M209 141V69L242 98V141" stroke="#481939" stroke-width="4" fill="none"/>');
        done('You wrap the post in your coat. The knocking moves to the cupboard. Bram locks the cupboard. “Get that blade before you come back.”','Leave the forge','silence');
      });
    });
    button('Lower',()=>slide(y+15));
  }else if(id==='s7'){
    title.textContent='Nettle · The witness';
    const name=f.signature==='name';
    const mark=name?'<path d="M117 120Q147 43 146 102L185 74L179 113L227 89" fill="none" stroke="#52273a" stroke-width="6"/>':'<path d="M187 48A50 50 0 1 0 205 137Q127 119 187 48" fill="#452237"/>';
    draw(plate+mark);
    say.textContent=f.seen?.postReply==='answer'?'Four cuts in the paper. “Bram told me what you answered. Look once, before it changes.”':
      f.seen?.postReply==='silence'?'Nettle locks the cupboard. “Bram warned me. Look at the mark while we can still see it.”':
      '“Look once. Then I’ll turn the page.” Nettle puts Bram’s rubbing under the lamp.';
    button('Turn the page',()=>{
      sound('page');draw(plate);foot.replaceChildren();
      say.textContent='“Tell me what you asked him to carve. Don’t look down.”';
      ['My name','A crescent'].forEach((label,i)=>button(label,()=>{
        if((i===0)!==name){
          draw(plate+mark);
          return miss('The paper shows through. Nettle steadies your hand. “Try again.”');
        }
        draw(plate+'<g class="inkReturn">'+mark+'</g>');
        done(name?'Your name comes back in your own hand. You never touched the pen.':'The crescent comes back. The second curve moves like a closing eyelid.','Find a witness');
      }));
    });
  }else{
    title.textContent='Nettle · The seal';
    let n=0;
    const order=[1,0,2];
    function redraw(){
      draw(`<path d="M41 39H299V170H41Z" fill="#ac8767"/><path d="M41 40L170 147 299 40" fill="#d6ad79" stroke="#744737" stroke-width="3"/>
        <circle cx="170" cy="105" r="78" fill="#64162a" stroke="#ad4141" stroke-width="8"/>
        <circle cx="170" cy="105" r="67" stroke="#ef9974" stroke-width="3" stroke-dasharray="2 4" fill="none"/>
        <path d="M122 74Q161 85 170 155Q186 88 218 74M170 154V73" fill="none" stroke="#cf6552" stroke-width="4"/>
        ${[0,1,2].map(i=>`<circle cx="${129+i*41}" cy="${i===1?77:119}" r="19" stroke="#ff9272" fill="${order.indexOf(i)<n?'#251327':'#ab3441'}"/>`).join('')}
        ${n===3?'<path d="M95 144Q152 177 180 137T244 140" fill="none" stroke="#e3afff" stroke-width="4"/>':''}`);
    }
    art.onclick=e=>{
      const {x,y}=point(e);
      const i=y<98?1:x<170?0:2;
      if(Math.hypot(x-129-i*41,y-(i===1?77:119))<32)press(i);
    };
    redraw();say.textContent='Nettle hands you her stamp. “Try my mark on this scrap. Crown first, then the berries from left to right.”';
    ['Left','Crown','Right'].forEach((label,i)=>button(label,()=>{
      if(order[n]!==i)return miss(n?'Start with the left berry, then the right.':'The crown sits above the other two.');
      n++;sound('cord');redraw();
      if(n===3)done('A violet cut opens beneath the wax. Nettle drops the stamp. “That was clean paper. Find me a seal that’s still cold.”','Look for a cache');
    }));
  }
  document.body.append(d);d.showModal();
}
