// Hands-on inserts between two live camera shots. No clock, no additional
// campaign cursor. Reopening an unfinished page restores its first shot.
export const actions = {
  wardLab:'Turn the elbows',inkRoom:'Lift the copy',nightRoom:'Take watch',
  bolt:'Catch the bolt',cairn:'Set the stones',
  watch:'Find the knocks', snag:'Steady the branch', escort:'Answer the child',
  notes:'Compare the sketches', soundPost:'Sound the post', wellTest:'Work the winch',
  dispatch:'Examine the evidence',echo:'Trace the line'
};
const sound=id=>globalThis.__lessonSound?.(id);
const wheel=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#efcb80" stroke-width="2"/>`;
const sky=`<defs>
  <linearGradient id="night" x2="0" y2="1"><stop stop-color="#14162c"/><stop offset=".68" stop-color="#77658a"/><stop offset="1" stop-color="#2c4052"/></linearGradient>
  <radialGradient id="ember"><stop stop-color="#fff9c7"/><stop offset=".22" stop-color="#ffca63" stop-opacity=".8"/><stop offset="1" stop-color="#fd9129" stop-opacity="0"/></radialGradient>
  <pattern id="bark" width="20" height="9" patternUnits="userSpaceOnUse"><rect width="20" height="9" fill="#764732"/><path d="M0 4Q8 1 20 5M4 8H14" stroke="#a46946" fill="none"/></pattern>
  <g id="fir"><path d="M-3 0V-80H3V0Z" fill="#241b25"/><path d="M0-126L-16-81 -8-86 -26-51 -13-57 -34-21 0-29 34-21 14-56 25-51 8-85 17-81Z" fill="#112533"/></g>
</defs>
<rect width="340" height="210" fill="url(#night)"/>
<circle cx="252" cy="43" r="23" fill="#ffefce"/>
<path d="M0 89L48 30 98 81 155 22 202 78 237 52 340 101V210H0Z" fill="#393457"/>
<path d="M120 65L155 22 183 55 153 40 147 52 143 44Z" fill="#b9aaba"/>
<path d="M0 118Q136 87 340 116V210H0Z" fill="#15232b"/>
<path d="M175 103Q128 124 189 138T251 210H63Q83 166 161 151T175 103" fill="#60536a"/>
${[0,33,65,102,132,212,249,291,332].map((x,i)=>`<use href="#fir" transform="translate(${x} ${117+13*Math.cos(i)}) scale(${.39+Math.abs(x-170)/230})"/>`).join('')}
<rect x="2" y="2" width="336" height="206" fill="none" stroke="#d0b081" opacity=".55"/>`;

export function fieldwork(dialog,part,button,finish){
  const id=part.id;
  const foot=dialog.querySelector('footer'),say=dialog.querySelector('p');
  const panel=document.createElement('div');
  panel.className='instrument fieldwork';
  dialog.classList.add('practical','choice');
  dialog.querySelector('article').before(panel);
  foot.replaceChildren();
  const paint=art=>panel.innerHTML=`<svg viewBox="0 0 340 210" aria-hidden="true">${sky}${art}</svg>`;
  const tell=text=>{say.textContent=text};
  const complete=(text,label)=>{
    sound('bell');
    tell(text);
    panel.classList.add('solved');
    panel.onpointerdown=panel.onpointermove=panel.onclick=null;
    foot.replaceChildren();
    button(label,()=>{
      dialog.classList.remove('practical');
      panel.remove();
      finish();
    });
    foot.firstChild.focus({preventScroll:true});
  };
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(panel.firstChild.getScreenCTM().inverse());
  const drag=fn=>{
    panel.onpointerdown=e=>{panel.setPointerCapture(e.pointerId);fn(point(e))};
    panel.onpointermove=e=>{if(panel.hasPointerCapture(e.pointerId))fn(point(e))};
  };
  const miss=text=>{sound('deny');tell(text)};
  if(id==='wardLab'){
    // Each elbow has one open end pointing right and one pointing up at zero.
    const turns=[0,2,1,3],target=[2,0,3,1];
    const draw=()=>{
      const gap=turns.findIndex((n,i)=>n!==target[i]);
      const color=i=>gap<0||i<=gap?'#ffdb83':'#986f5c';
      paint(`<rect width="340" height="210" fill="#131724"/>
        <path d="M0 63H62M100 101V109M138 147H202M240 109V101M278 63H340" stroke="#d5a678" stroke-width="6"/>
        ${turns.map((n,i)=>{
          const x=i<2?100:240,y=i===1||i===2?147:63;
          return `<g transform="translate(${x} ${y})"><circle r="38" fill="#382b36" stroke="#bf956a"/>
          <path transform="rotate(${90*n})" d="M38 0H0V-38" stroke="${color(i)}" stroke-width="7" fill="none"/>
          <circle r="7" fill="#fff2bc"/>
          <text x="${i<2?-56:56}" y="-15" text-anchor="middle" fill="#fff2bc" font-size="19">${i+1}</text></g>`;
        }).join('')}`);
      if(gap<0)complete('The ward holds. A tug comes through the copper.','Feel the pull');
      else tell('Join each elbow to the two fixed wires. Tap a dial to turn it clockwise.');
    };
    const turn=i=>{turns[i]=(turns[i]+1)%4;sound('cord');draw()};
    panel.onpointerdown=e=>{
      const p=point(e);
      turns.forEach((_,i)=>{if(Math.hypot(p.x-(i<2?100:240),p.y-(i===1||i===2?147:63))<39)turn(i)});
    };
    ['1','2','3','4'].forEach((label,i)=>button(label,()=>turn(i)));
    draw();
  }else if(id==='inkRoom'){
    let dx=45;
    const draw=()=>{
      const copy=(offset,color,hook)=>`<g transform="translate(${offset} 0)" fill="none" stroke="${color}" stroke-width="4">
        <path d="M55 42h26m-13-13v26 M235 165h26m-13-13v26"/>
        <path stroke-width="7" d="M105 81l91 -6M128 54q-2 63 -33 82M171 47l1 99l${hook} -16M123 106l85 -6"/></g>`;
      paint(`<rect width="340" height="210" fill="#241622"/><rect x="22" y="12" width="296" height="186" fill="#d6bc94"/>
        ${copy(0,'#3d2531',-21)}<rect x="${22+dx}" y="12" width="296" height="186" fill="#fff2ce" opacity=".38"/>${copy(dx,'#a33a37',21)}`);
      if(!dx)complete('The crosses meet. Only the red hook points the wrong way.','Show Kei');
      else tell('Slide the red copy over the black ink. Match both crosses.');
    };
    const move=n=>{dx=Math.max(-45,Math.min(45,n));sound('page');draw()};
    let start;
    panel.onpointerdown=e=>{panel.setPointerCapture(e.pointerId);start=point(e).x-dx};
    panel.onpointermove=e=>{if(panel.hasPointerCapture(e.pointerId)){
      const n=Math.round((point(e).x-start)/15)*15;if(n!==dx)move(n);
    }};
    button('Slide left',()=>move(dx-15));button('Slide right',()=>move(dx+15));draw();
  }else if(id==='nightRoom'){
    const notes=[0,1,1,0],tones=['cord','answerCord'];
    let n=0;
    const draw=()=>paint(`<rect width="340" height="210" fill="#181421"/>
      ${[0,1].map(i=>`<g transform="translate(${97+146*i} 99)">
      <ellipse cy="36" rx="61" ry="15" fill="#090811"/>
      <path d="M-53 -10Q-42 41 0 41T53 -10Z" fill="${i?'#bfb9cf':'#b2623b'}"/>
      <ellipse cy="-10" rx="53" ry="19" fill="#372439" stroke="#efcd95" stroke-width="3"/></g>`).join('')}
      ${notes.map((v,i)=>`<text x="${50+i*80}" y="182" text-anchor="middle" font-size="17" fill="${i<n?'#8ef1d7':'#ffd29a'}">${v?'Silver':'Copper'}</text>`).join('')}`);
    function play(i=0){
      if(!panel.isConnected||panel.classList.contains('solved'))return;
      sound(tones[notes[i]]||'deny');
      tell(i===4?'A fifth knock below. Repeat only the four notes above.':(i+1)+' · '+(notes[i]?'Silver':'Copper'));
      if(i<4)setTimeout(()=>play(i+1),470);
      else for(const b of foot.children)b.disabled=false;
    }
    function strike(i){
      if(foot.firstChild.disabled)return;
      if(i!==notes[n]){n=0;draw();miss('A bed creaks. Start quietly from the first cup.');return}
      sound(tones[i]);n++;draw();
      if(n===4)complete('A knock from below. Keep both hands still.','Let it pass');
    }
    panel.onpointerdown=e=>{const p=point(e);if(p.y>61&&p.y<145)strike(Number(p.x>170))};
    button('Listen',()=>{n=0;draw();for(const b of foot.children)b.disabled=true;play()});
    button('Copper',()=>strike(0));button('Silver',()=>strike(1));
    draw();tell('Tap the cups in the written order, or listen to the watch signal.');
  }else if(id==='watch'){

    const sites=[58,168,281];
    paint(`<path d="M19 178V122H94V178M19 129H94M259 178V100H304V178" stroke="url(#bark)" stroke-width="11" fill="none"/>
      <path d="M271 132V114Q281 97 291 114V132Z" fill="#d99544"/>
      ${sites.map((x,i)=>`<g transform="translate(${x} 144)">${wheel(0,0,22)}
        <text y="5" text-anchor="middle" fill="#fff4cd" font-size="16">${['I','II','III'][i]}</text>
        ${i===1?'<circle class="rings" r="29"/><circle class="rings late" r="36"/>':''}</g>`).join('')}`);
    tell('Two knocks, then two more. Touch the place where the sound repeats.');
    sound('answerCord');
    const pick=i=>{
      if(i!==1)return miss(i===0?'One creak from the cart. Listen down the track.':'The bell gives one long note. Look between the trees.');
      complete('“I hear you!” The knocking stops. Then a very small voice asks, “Can you see my hand?”','Call to Sen');
    };
    ['Cart','Pines','Bell'].forEach((name,i)=>button(name,()=>pick(i)));
    panel.onclick=e=>pick(Math.min(2,Math.floor(point(e).x/113.34)));
  }else if(id==='snag'){
    const rope=part.tool==='rope';
    paint(`<path d="M0 141Q102 118 207 149L264 196 0 210Z" fill="#29496c" stroke="#81abd1" stroke-width="3"/>
      <path d="M12 154Q139 126 222 169" fill="none" stroke="#dfc087" stroke-dasharray="3 4" stroke-width="2"/>
      <g class="limb"><path d="M-10 43Q107 98 353 72" stroke="#2e1d1c" stroke-width="35" fill="none"/>
      <path d="M-10 43Q107 98 353 72" stroke="url(#bark)" stroke-width="29" fill="none"/>
      <path d="M78 85l24 31-4-27M204 89l15 38 9-41M266 66l34-39-12 42" fill="#86543c" stroke="#472e25" stroke-width="2"/></g>
      ${rope?'<path class="line" stroke="#ecc882" stroke-width="6" fill="none"/>':'<circle class="lightPool" cy="114" r="94" fill="url(#ember)"/>'}
      <path d="M30 181H310" stroke="#171220" stroke-width="9"/>
      <path d="M30 181H310" stroke="#d6b282" stroke-width="2"/>
      <rect x="196" y="170" width="44" height="22" rx="6" fill="#ffd26944" stroke="#ffda88"/>
      <circle class="handle" cy="181" r="10" fill="#fff3c5" stroke="#562f1b" stroke-width="3"/>`);
    let x=62;
    const set=v=>{
      x=Math.max(30,Math.min(310,v));
      panel.querySelector('.handle').setAttribute('cx',x);
      if(rope){
        const y=111-(x-30)*.2;
        panel.querySelector('.limb').setAttribute('transform','translate(0 '+(y-80)+')');
        panel.querySelector('.line').setAttribute('d',`M38 0Q126 ${y-20} 219 ${y+14}l14 -29L67 -5`);
      }else panel.querySelector('.lightPool').setAttribute('cx',x);
    };
    set(x);drag(p=>set(p.x));
    tell(rope?'Pull the rope until the thorn clears the sleeve. Keep the bead in the gold notch.':'Slide the lamp under the thorn. Find the gold notch where the stitch casts a shadow.');
    button(rope?'Ease':'Left',()=>set(x-31));
    button('Set guard',()=>{
      if(x<196)return miss(rope?'The thorn still pulls at the seam. Take up more rope.':'The thorn is still dark. Move the light right.');
      if(x>240)return miss(rope?'The branch is bending. Ease the rope back.':'The glare hides the seam. Move the light left.');
      panel.firstChild.insertAdjacentHTML('beforeend','<path d="M169 129L258 133 251 146 164 142Z" fill="#b57a4e" stroke="#ffdc93" stroke-width="2"/>');
      complete('The guard slips between bark and cloth. “My sister made the little yellow stitches too.”','Wait for an exhale');
    });
    button(rope?'Pull':'Right',()=>set(x+31));
  }else if(id==='escort'||id==='soundPost'){
    const gate=id==='escort';
    paint(`<path d="M55 210V50H285V210M21 39H319" stroke="url(#bark)" stroke-width="20" fill="none"/>
      <path d="M12 22Q170 41 328 22L316 39H24Z" fill="#201922"/>
      <path d="M66 57V134L84 119 101 134V57M239 57V134L256 119 274 134V57" fill="#862f40"/>
      <g class="signal">${[132,208].map(x=>`<g transform="translate(${x} 118)"><path d="M0 -66V-19" stroke="#171420" stroke-width="3"/><circle r="52" fill="url(#ember)"/><rect x="-14" y="-20" width="28" height="39" rx="6" fill="#ffdc8a" stroke="#48301f" stroke-width="3"/><path d="M-18-20H18M-18 20H18M0 19V33" stroke="#33252a" stroke-width="5"/></g>`).join('')}</g>`);
    const lamps=panel.querySelectorAll('.signal g');
    let n=0;
    tell(gate?'“I can’t see the driver.” Give two short signals to bring the child through the arch.':'Tap the brass key once against the post. Count the answers. Watch the lanterns if you can’t hear them.');
    if(gate)button('Signal',()=>{
      lamps[n++].classList.add('lit');sound('cord');
      if(n===1)tell('One light behind you. The child takes your sleeve. Signal once more.');
      else complete('The driver raises his hand. You feel a small boot come down on the back of your heel. Both of you are inside.','Count at the gate');
    });
    else button('Strike the key',()=>{
      sound('answerCord');
      lamps.forEach(l=>l.classList.add('lit'));
      foot.replaceChildren();
      tell('How many answers came back from the wood?');
      ['One','Two','Three'].forEach((label,i)=>button(label,()=>{
        if(i!==1){sound('answerCord');tell('One light for each answer. Count the lights again.');return}
        complete('The same pair of knocks you heard beyond the gate. This time the wood is solid all the way through.','Check the field book');
      }));
    });
  }else if(id==='notes'){
    paint(`<rect width="340" height="210" rx="6" fill="#ebd7ad"/>
      <path d="M21 25H319M21 184H319" stroke="#8b6038"/>
      <g fill="none" stroke="#9f7447" stroke-width="1.5">
        ${[35,56,73].map(r=>`<circle cx="170" cy="105" r="${r}"/>`).join('')}
        <path d="M170 28V182M93 105H247" stroke-dasharray="3 4"/></g>
      <g class="tracing"><rect x="73" y="24" width="194" height="162" rx="3" fill="#ffffe244" stroke="#61422e"/>
      <path d="M170 105H243M170 105H114M170 105V140" stroke="#463237" stroke-width="2"/>
      <path d="M243 96L255 105 243 114Z" fill="#b35427"/><path d="M114 96L102 105 114 114Z" fill="#546580"/>
      <path d="M161 140L170 152 179 140Z" fill="#cc8813"/>
      <circle cx="170" cy="105" r="7" fill="#712f36"/></g>
      <circle cx="170" cy="105" r="11" stroke="#342332" stroke-width="2" fill="none"/>`);
    let x=-60;
    const slide=v=>{
      x=Math.min(60,Math.max(-60,v));
      panel.querySelector('.tracing').setAttribute('transform','translate('+x+' 0)');
    };
    slide(x);drag(p=>slide(p.x-170));
    tell('“Hold my page up to yours.” Slide the red pin over the empty circle to line up both accounts.');
    button('Left',()=>slide(x-20));button('Pin pages',()=>{
      if(Math.abs(x)>10)return miss(x<0?'A little farther right. The centres must touch.':'Back to the left. Match the centres.');
      slide(0);complete('Three arrowheads emerge from the ink. The other student stops chewing her pencil. “You see them too?”','Read the margin');
    });button('Right',()=>slide(x+20));
  }else if(id==='wellTest'){
    paint(`<ellipse cx="170" cy="124" rx="154" ry="74" fill="#797483" stroke="#352d3b" stroke-width="6"/>
      <ellipse cx="170" cy="120" rx="135" ry="59" fill="#15273c" stroke="#b0a195" stroke-width="5"/>
      <g fill="none" stroke="#568299" stroke-width="1.4"><ellipse cx="170" cy="128" rx="99" ry="32"/><ellipse cx="170" cy="128" rx="70" ry="21"/></g>
      <circle cx="231" cy="125" r="23" fill="#ffdeb0"/>
      <g class="pail"><path d="M119 -100V75" stroke="#eac580" stroke-width="5"/><path d="M89 75L97 121H141L149 75Z" fill="url(#bark)" stroke="#271e1a" stroke-width="3"/><path d="M89 85H148M94 113H144" stroke="#d4af6b" stroke-width="5"/></g>
      <path class="reflection" d="M89 120L108 171H145L141 120Z" fill="#020912"/>
      <path class="stray" d="M217 73Q183 106 210 163L233 159Q201 120 235 75Z" fill="#08081b"/>`);
    tell('Wind the bucket up. Watch both shadows on the water when the handle stops.');
    button('Wind up',()=>{
      panel.classList.add('raised');sound('cord');foot.replaceChildren();
      tell('Which shadow kept moving after the bucket stopped?');
      button('Under the pail',()=>miss('It stopped with the bucket. Watch the other side of the water.'));
      button('Across the sun',()=>complete('The second shadow slides over the sun. You put both hands on the handle. It keeps moving.','Test the reflection'));
    });
  }else if(id==='bolt'){
    paint(`<rect width="340" height="210" fill="url(#bark)"/>
      <path d="M40 0V210M95 0V210M245 0V210M300 0V210" stroke="#3a1c18" stroke-width="4"/>
      <path d="M157 0V210" stroke="#140f16" stroke-width="12"/>
      <path d="M157 0V210" stroke="#ffbf78" stroke-width="2"/>
      <path d="M15 26H325M15 182H325" stroke="#341913" stroke-width="24"/>
      <rect x="43" y="79" width="59" height="52" rx="5" fill="#221925" stroke="#946945"/>
      <g class="bar" transform="translate(169 0)"><rect x="0" y="90" width="154" height="30" rx="4" fill="#453541" stroke="#c0905d" stroke-width="3"/>
      <path d="M10 96H148" stroke="#edbc85" stroke-width="2"/><circle cx="116" cy="105" r="11" fill="#e0a255"/></g>
      <path d="M182 135V75H211V135Z" fill="#251d28" stroke="#ac8055" stroke-width="4"/>
      <circle cx="79" cy="105" r="15" fill="none" stroke="#f8d28b" stroke-dasharray="4 3"/>`);
    let x=169,returned=false;
    function slide(v){
      x=Math.max(64,Math.min(169,v));
      panel.querySelector('.bar').setAttribute('transform','translate('+x+' 0)');
      if(x>86)return;
      sound('latch');
      if(!returned){
        returned=true;slide(141);
        tell('The iron jumps back under your palm. A nail scratches the other side. Push it home again.');
      }else complete('You hold the iron down. The scratching stops. Someone draws breath at the height of the keyhole.','Listen');
    }
    tell('Draw the bolt left into the brass ring. Keep the baby tucked beneath your coat.');
    const pull=e=>{
      const wasReturned=returned;
      slide(point(e).x-116);
      if(!wasReturned&&returned)panel.releasePointerCapture(e.pointerId);
    };
    panel.onpointerdown=e=>{panel.setPointerCapture(e.pointerId);pull(e)};
    panel.onpointermove=e=>{if(panel.hasPointerCapture(e.pointerId))pull(e)};
    button('Slide left',()=>slide(x-40));
  }else if(id==='cairn'){
    paint(`<rect width="340" height="210" fill="#363341"/>
      <path d="M0 72L72 16 153 62 243 8 340 53V210H0Z" fill="#50515b"/>
      <path d="M0 90Q137 57 340 96V210H0Z" fill="#292e30"/>
      <path d="M0 180Q167 139 340 182V210H0Z" fill="#586470"/>
      ${[94,246].map(x=>`<ellipse cx="${x}" cy="122" rx="49" ry="35" fill="#211d20" stroke="#debc83" stroke-dasharray="4 5"/>
        <g class="stones" visibility="hidden"><path d="M${x-39} 135l14-26 38-8 28 23-7 13Z" fill="#787884"/>
        <path d="M${x-25} 107l8-21 25-5 15 22Z" fill="#aba7a4"/></g>`).join('')}
      <path d="M19 174Q98 154 186 177T325 166" stroke="#a75b50" stroke-width="8" fill="none"/>`);
    const stones=panel.querySelectorAll('.stones');
    const place=i=>{
      if(stones[i].getAttribute('visibility')==='visible')return miss('The other place is still bare.');
      stones[i].setAttribute('visibility','visible');sound('rustle');
      if([...stones].every(s=>s.getAttribute('visibility')==='visible'))
        complete('He knots a strip of scarf around the last stone. The rain darkens it to the colour of a plum.','Say their names');
      else tell('He turns the next stone until its flat side faces up. One more, beside the first.');
    };
    tell('Two places in the wet earth. Set the stones down in pairs so neither of them lies alone.');
    panel.onclick=e=>place(point(e).x<170?0:1);
    button('Left bank',()=>place(0));button('Right bank',()=>place(1));
  }else if(id==='dispatch'){
    const desk=`<rect width="340" height="210" fill="url(#bark)"/>
      <rect width="340" height="210" fill="#130f21" opacity=".66"/>
      <circle cx="170" cy="100" r="204" fill="url(#ember)" opacity=".32"/>
      <rect x="6" y="6" width="328" height="198" rx="6" fill="none" stroke="#bd9364"/>`;
    if(part.evidence==='cuff'){
      const edge='M170 36l-6 16 9 18-8 19 14 19-15 16 6 14-8 16 8 22';
      paint(desk+`<defs><pattern id="silk" width="7" height="7" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill="#581e35"/><path d="M0 0L7 7M0 7L7 0" stroke="#a7635b" opacity=".33"/></pattern></defs>
        <path d="${edge}H27V36Z" fill="url(#silk)" stroke="#d4a779"/>
        <path d="M43 44V168M53 44V168" stroke="#c39661" stroke-width="3"/>
        <g class="patch"><path d="${edge}H306V36Z" fill="url(#silk)" stroke="#d4a779"/>
        <path d="M283 44V168M293 44V168" stroke="#c39661" stroke-width="3"/></g>
        <g class="leftThread"/>`);
      const patch=panel.querySelector('.patch');
      for(const [y,end] of [[61,169],[103,175],[137,169]]){
        for(const side of [-1,1]){
          const x=end+side*50;
          const group=side<0?panel.querySelector('.leftThread'):patch;
          group.insertAdjacentHTML('beforeend',`<path d="M${x} ${y}h${-side*50}" stroke="#ffdc8a" stroke-width="4" stroke-dasharray="9 4"/><circle cx="${end}" cy="${y}" r="3" fill="#ffe8b1"/>`);
        }
      }
      let offset=40;
      const shift=v=>{
        offset=Math.max(-40,Math.min(40,v));
        patch.setAttribute('transform','translate(0 '+offset+')');
      };
      shift(offset);
      let anchor;
      panel.onpointerdown=e=>{anchor=point(e).y-offset;panel.setPointerCapture(e.pointerId)};
      panel.onpointermove=e=>{if(panel.hasPointerCapture(e.pointerId))shift(point(e).y-anchor)};
      tell('Slide the loose cuff up or down. Join all three gold threads along the tear.');
      button('Up',()=>shift(offset-10));
      button('Pin',()=>{
        if(Math.abs(offset)>5)return miss(offset>0?'The loose ends hang too low. Lift the cuff.':'Too high. Lower the cuff a little.');
        shift(0);
        patch.insertAdjacentHTML('beforeend','<path class="returning" pathLength="1" d="M112 120Q181 97 223 123T287 128" fill="none" stroke="#150d21" stroke-width="5"/>');
        complete('The three threads meet. A fourth stitches itself through both pieces. Sen cuts it before it reaches your skin.','Pull away');
      });
      button('Down',()=>shift(offset+10));
    }else{
      const fake=part.register==='child'?0:2;
      let lamp=1;
      function illuminate(i){
        lamp=i;
        paint(desk+[0,1,2].map(j=>`<g transform="translate(${21+103*j} 28)">
          <rect width="91" height="151" rx="2" fill="${i===j?'#ffdfa1':'#91745e'}" stroke="#40242b" stroke-width="3"/>
          ${[17,23,111,118,125,132].map(y=>`<path d="M11 ${y}h69" stroke="#623431" stroke-dasharray="21 4 11 3"/>`).join('')}
          <g transform="translate(45 67) rotate(${fake===j?180:0})" opacity="${i===j?1:.055}">
            <circle r="27" fill="none" stroke="#804024" stroke-width="2"/>
            <path d="M-28 8H28M-13 5A13 13 0 0 1 13 5ZM0-12V-22M-12-8L-17-14M12-8L17-14M-17 14H17M-10 19H10" fill="#b65028" stroke="#90321f" stroke-width="3"/>
          </g></g>`).join(''));
      }
      illuminate(lamp);
      panel.onclick=e=>illuminate(Math.max(0,Math.min(2,Math.floor(point(e).x/113.34))));
      tell('Move the light between the sheets. Aetheris prints a rising sun above water. Lift the sheet where the sun is underneath.');
      button('Left',()=>illuminate((lamp+2)%3));
      button('Lift',()=>{
        if(lamp!==fake)return miss('The sun sits above the waves. This page came from the College.');
        complete('The ink runs up your finger. On the back, in your handwriting, “Sen went down the stairs. I came back.”','Show Sen');
      });
      button('Right',()=>illuminate((lamp+1)%3));
    }
  }else if(id==='echo'){
    // North-up rubbing, matching the well, lane, post and stair on the survey.
    const points=[[107,178],[166,130],[185,90],[174,37]];
    paint(`<rect width="340" height="210" fill="#252031"/>
      ${Array.from({length:7},(_,j)=>Array.from({length:6},(_,i)=>`<rect x="${i*71-j%2*35}" y="${j*32}" width="69" height="30" rx="3" fill="${['#443d50','#393649','#353243'][(i+j)%3]}"/>`).join('')).join('')}
      <path d="M135 55V24L174 6L213 24V55M140 54H208M148 40H201" stroke="#cda877" stroke-width="3" fill="#241f30"/>
      <circle cx="107" cy="178" r="24" fill="#122534" stroke="#98baba" stroke-width="5"/>
      <path d="M238 101V59M230 65H246" stroke="#ae584b" stroke-width="7"/>
      <path d="M238 86L185 90" stroke="#97b4c7" stroke-dasharray="3 4" stroke-width="3"/>
      <path d="M107 178L166 130L185 90L174 37" fill="none" stroke="#161423" stroke-width="16"/>
      <polyline class="chalk" stroke="#fff1cc" stroke-linecap="round" stroke-width="4" fill="none"/>
      <g class="studs">${points.map(([x,y])=>wheel(x,y,13)).join('')}</g>
      <g fill="#fff4c7" font-family="Georgia" font-size="16"><text x="30" y="183">Well</text><text x="51" y="37">Aetheris</text><text x="255" y="80">Post</text><text x="199" y="138">Lane</text></g>`);
    const studs=panel.querySelectorAll('.studs circle');
    let n=0;
    tell('Start at the well. Trace the black seam past each brass stud to the school, or mark one stud at a time.');
    const mark=()=>{
      if(n===points.length)return;
      studs[n].setAttribute('fill','#fff4ce');
      panel.querySelector('.chalk').setAttribute('points',points.slice(0,++n).join(' '));
      sound('ui');
      if(n===4)complete('The rubbing shows a stair beneath the arch. Its first step is the width of your key.','Lay down the key');
    };
    drag(p=>{if(n<4&&Math.hypot(p.x-points[n][0],p.y-points[n][1])<30)mark()});
    button('Mark next stud',mark);
  }
  foot.firstChild.focus({preventScroll:true});
}
