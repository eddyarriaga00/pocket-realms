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
  function done(text,label){
    art.onclick=art.onpointerdown=art.onpointermove=null;
    sound('answerCord');say.textContent=text;
    foot.replaceChildren();
    button(label,()=>{close();accept()});
    foot.firstChild.focus({preventScroll:true});
  }
  function miss(text){sound('deny');say.textContent=text}
  const plate='<path d="M32 22L161 30 170 36 181 30 308 22V180L181 188 170 194 159 188 32 180Z" fill="url(#vellum)" stroke="#32202a" stroke-width="6"/><path d="M170 36V190" stroke="#8f653f" stroke-width="4"/>';
  const labels=['Left','Middle','Right'];
  const title=d.querySelector('h2');
  if(id==='s1'){
    title.textContent='Ilsa · The counter';
    const knocks=f.seen.dispatch==='sound';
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
      if(n===3)done(entry==='lamp'?'You draw the cottage lamp. A wet line creeps out beneath it, all the way across the fold.':'You draw the well. The ink runs uphill, back towards the school.','Take the book');
    }));
  }else if(id==='s2'){
    title.textContent='Bram · A bent nail';
    let angle=-60;
    function redraw(){
      draw(`<circle cx="170" cy="105" r="83" fill="#201d28" stroke="url(#brass)" stroke-width="7"/>
        <circle cx="170" cy="105" r="74" stroke="#b79d78" stroke-width="6" stroke-dasharray="1 5" fill="none"/>
        <path d="M170 28V182M93 105H247" stroke="#d6ad75" stroke-dasharray="4 5"/>
        <path d="M113 56H165V153H144L132 138H113Z" fill="url(#brass)" stroke="#ffdc92" stroke-width="3"/>
        <path transform="rotate(${angle} 170 105)" d="M227 56H175V153H196L208 138H227Z" fill="#694849" stroke="#ffdc92" stroke-width="3"/>
        <circle cx="170" cy="105" r="10" fill="#170f18" stroke="#ffc369"/>`);
    }
    art.onclick=e=>press(point(e).x<170?0:2);
    redraw();say.textContent='Bram sets your pin beside a charcoal impression. Turn the loose half until the cut edges meet along the upright line.';
    button('Left',()=>{angle=Math.max(-90,angle-30);redraw()});
    button('Fit',()=>angle?miss(angle<0?'Turn right. There’s light between the edges.':'Turn left. The edges overlap.'):done('The halves fit. Bram takes his hand away. “That black mark on your half. It’s fresh. Who’s been holding it in the fire?”','Pocket the pin'));
    button('Right',()=>{angle=Math.min(90,angle+30);redraw()});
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
