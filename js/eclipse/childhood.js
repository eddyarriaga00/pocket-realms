// Chapters 1 to 3 of the screenplay, played before the age-twelve opening.
// A beat is a title card, a painted scene, a walk to a place, a row of
// places (seq), a table game or a run. Coordinates are tiles in the clearing.
// Saves store only f.child = {beat, i, said}.
const DOOR=[440.5,203.3], LAMP=[440.3,210.2], POST=[441.6,206.6];
// The childhood roams the whole eastern forest, not only the clearing.
export const CHILD_BOUNDS=[428,132,481,312];
const EDGE=[445,296], MEADOW=[437,250], SHORE=[470.5,209.5];
export const SCALE={7:.8,8:.84,9:.88,10:.92,11:.96};
export const CHILD=[
  {kind:'card',n:1,title:'Why we leave a light',sub:'Age 7 · The Lost Forest of Magic',age:7,hour:.655,at:DOOR,elias:[439.4,209.7]},
  {kind:'walk',age:7,hour:.655,elias:[439.4,209.7],lantern:1,to:[439.9,209.2],r:1.9,verb:'Give',title:'Take Elias his boot',hint:'He is trimming the lamp down the road. Walk south from the cottage.',
    lines:[['boots','The wayside lamp','You are seven when you first ask Elias why he locks the door every night but leaves a lamp burning by the road.'],
      ['boots','Elias','“The lock is for the monsters. The lamp is for anyone running from them. Here, give me that boot.”']],
    choices:[['far','“Nobody ever comes this far.”'],['why','“Then why lock the door at all?”']],key:'lamp',
    reply:{far:['boots','Elias','“Your mother did.”'],why:['boots','Elias','“Because the ones who knock are not the ones I worry about. And someone did come this far. Your mother.”']}},
  {kind:'game',game:'flint',age:7,hour:.665,elias:[439.4,209.7],lantern:1,to:LAMP,r:1.8,verb:'Light',title:'Light the wayside lamp',hint:'Stand by the lamp. Strike the flint when the ring closes on the wick.',after:'There. Now anyone on the road knows which way is home.'},
  {kind:'walk',age:7,hour:.675,elias:[439.4,209.7],eliasTo:[439.7,203.4],lantern:1,to:DOOR,r:1.7,verb:'Go in',title:'Walk home with Elias',hint:'Follow his lantern up the road to the cottage.'},
  {kind:'game',game:'map',age:7,hour:.69,elias:[439.7,203.4],to:DOOR,r:2.4,verb:'Sit down',title:'The kitchen table',hint:'Elias clears a space between the bowls. Sit down with him.'},
  {kind:'card',n:2,title:'The night you arrived',sub:'Elias’s story · Seven years earlier',age:7,hour:.93,asElias:1,at:EDGE},
  {kind:'scene',age:7,hour:.93,asElias:1,at:EDGE,lines:[
    ['crossing','The forest boundary','Your father presses a small brass bell into Elias’s hand. It is tied to your blanket. “They follow the ringing. If anyone can teach a bell to lie, it’s you.”'],
    ['bell','Elias Veyr','Your parents take the east road to draw it away. Elias turns for home with you inside his coat. When the hunter closes in, he throws the bell’s voice into the trees.']]},
  {kind:'run',hunter:1,age:7,hour:.93,asElias:1,at:EDGE,cps:[EDGE,[443,266],[441,236]],to:DOOR,r:1.9,verb:'Throw voice',title:'Carry the child home',hint:'The cottage is a long way north through the forest. Tap Throw voice to send the bell’s voice into the trees. The hunter follows the sound.'},
  {kind:'scene',age:7,hour:.2,at:DOOR,elias:[439.7,203.4],lines:[
    ['river','First light','Neither of them comes back. Elias returns to the crossing at sunrise and buries them side by side.'],
    ['bell','Elsewhere','The gods open their register to write the child’s name. For the first time, the page has nothing to say. You are not in it.'],
    ['home','Elias','“That is the whole of it. She left a light on for me once. So we leave one.”']]},
  {kind:'card',n:3,title:'The house on stilts',sub:'Ages seven to eleven · The cottage',age:8,hour:.3,at:DOOR,elias:[439.7,204.4]},
  {kind:'seq',age:8,hour:.3,elias:[439.7,204.4],follow:1,verb:'Read tracks',title:'Tracking · Read the hare’s trail',hint:'Elias has found prints in the frost. Walk to each mark and look.',r:1.5,pts:[
    [447,200.5,'Two long prints, two small. The long ones land ahead. That tells you which way it ran.'],
    [456,197,'It stopped here. See how the grass is pressed flat? It was listening.'],
    [463,203,'If you lose the trail, look where it was listening. East, toward the water.'],
    [468,207,'There. You never had to chase it. You only had to read where it meant to go.']]},
  {kind:'walk',age:8,hour:.36,elias:[467,206],follow:1,to:SHORE,r:2.2,verb:'Look out',title:'The eastern shore',hint:'The trees thin out ahead. Walk on to the edge of the water.',
    lines:[['river','The eastern shore','The forest ends at the sea. Behind you it runs west for a day’s walk to the river. Far beyond that, a thread of smoke.'],
      ['crossing','Elias','“That is Aozora. Beyond it, the last bridge. Everything between here and there is road, and every road must carry a stranger home.”'],
      ['home','Elias','“Now find the cottage. No, don’t point. Walk me there.”']]},
  {kind:'walk',age:8,hour:.44,elias:[469.5,208.5],follow:1,to:DOOR,r:2,verb:'Home',title:'Lead Elias home',hint:'Find the way back to the cottage from the shore. He will follow you.'},
  {kind:'game',game:'anatomy',age:9,hour:.42,elias:[439.7,203.4],to:DOOR,r:2.2,verb:'Study',title:'Anatomy · The broken arm',hint:'Elias has the anatomy book open on the step. Sit with him.',after:'Good. A healer gets blood to the fingers. Closing the wound is only half of it.'},
  {kind:'game',game:'measure',age:10,hour:.5,elias:[436.2,249.2],to:MEADOW,r:2,verb:'Measure',title:'Measures · The south meadow',hint:'Elias is pacing out the south meadow, a long walk down the road. Knot the thread at each span.',after:'Ten winters. We will cut the mark on the post when we get home.'},
  {kind:'walk',age:11,hour:.6,elias:[439.7,203.4],to:DOOR,r:1.8,verb:'Hang the bell',title:'The bell above the door',hint:'Carry the brass bell to the cottage door.',
    lines:[['bell','The brass bell','Elias hangs the bell from your blanket above the door. “It rings when the ground begins to open under this house.”'],
      ['bell','Elias','“If it ever rings, take the north window and run to the birches. Do not come back for me. Show me. I will count to six.”']]},
  {kind:'run',drill:6,age:11,hour:.6,at:DOOR,elias:[439.7,203.4],to:LAMP,r:1.7,title:'Run to the birches',hint:'Run south to the lamp before Elias reaches six.'},
  {kind:'scene',age:11,hour:.62,elias:[439.7,203.4],lines:[
    ['measure','Eleven winters','Hunting, mending, sums, the old wars. Eleven marks on the red post. For years the bell above the door stays silent.']]}
];
export function childGoal(f){
  const c=f.child,b=CHILD[c.beat];
  if(!b)return null;
  const p=b.kind==='seq'?b.pts[Math.min(c.i||0,b.pts.length-1)]:b.to||b.at||DOOR;
  return {x:p[0]*16,y:p[1]*16,title:b.title||'Chapter '+(b.n||''),hint:(b.kind==='seq'?'Mark '+((c.i||0)+1)+' of '+b.pts.length+'. ':'')+(b.hint||''),verb:b.verb,r:b.r||1.7};
}

/* ---------- table games ---------- */
function sheet(title,who){
  document.getElementById('childGame')?.remove();
  const d=document.createElement('div');d.id='childGame';
  d.innerHTML='<div class="cg-card"><small></small><div class="cg-stage"></div><p class="cg-say"><b></b><span></span></p><div class="cg-foot"></div></div>';
  d.querySelector('small').textContent=title;document.body.appendChild(d);
  const say=(t,name=who)=>{d.querySelector('.cg-say b').textContent=name||'';d.querySelector('.cg-say span').textContent=t};
  const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;d.querySelector('.cg-foot').append(b);return b};
  const clear=()=>d.querySelector('.cg-foot').replaceChildren();
  return {d,stage:d.querySelector('.cg-stage'),say,btn,clear,close:()=>d.remove()};
}
// Strike the flint as the ring closes on the wick. Three sparks.
function flint(api,done){
  const s=sheet('Light the lamp','Elias');let hits=0,t=0,live=true,last=performance.now();
  s.stage.innerHTML='<div class="fl"><i class="fl-wick"></i><i class="fl-ring"></i><i class="fl-glow"></i></div><div class="cg-pips"><u></u><u></u><u></u></div>';
  const ring=s.stage.querySelector('.fl-ring'),glow=s.stage.querySelector('.fl-glow'),pips=s.stage.querySelectorAll('u');
  s.say('Hold the steel low. Strike when the ring closes on the wick.');
  const size=()=>1-(t%1.5)/1.5; /* 1 → 0 every 1.5 s */
  (function loop(now){if(!live)return;t+=Math.min(.05,(now-last)/1000)*(1+hits*.22);last=now;ring.style.transform='translate(-50%,-50%) scale('+(.28+size()*1.5)+')';requestAnimationFrame(loop)})(last);
  s.btn('Strike',()=>{
    const v=size();
    if(v<.2){pips[hits].className='on';hits++;api.sfx('equip');glow.style.opacity=hits/3;s.say(['A spark. Again.','It caught the edge. Once more.','There it goes.'][hits-1]);
      if(hits===3){live=false;s.clear();api.sfx('bell');s.btn('Continue',()=>{s.close();done()})}}
    else{api.sfx('deny');s.say(v>.6?'Too early. Wait for the ring.':'Close. A breath later.')}
  });
}
// The flour map: trace the river, lay two matches, burn the mine bridge.
function map(api,done){
  const s=sheet('The kitchen table','Elias');let step=0;
  s.stage.innerHTML='<svg class="fm" viewBox="0 0 300 220"><rect width="300" height="220" rx="10" fill="#2a2019"/><ellipse cx="150" cy="112" rx="132" ry="92" fill="#efe9df" opacity=".9"/>'+
    '<path class="fm-guide" d="M36 44C96 70 96 120 150 124S214 170 268 184" fill="none" stroke="#b9ad9c" stroke-width="3" stroke-dasharray="3 7"/>'+
    '<path class="fm-river" d="M36 44C96 70 96 120 150 124S214 170 268 184" fill="none" stroke="#5f86a8" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'+
    '<g class="fm-b" data-b="mine" transform="translate(92 92) rotate(-58)"><rect x="-26" y="-9" width="52" height="18" rx="9" fill="none" stroke="#8a7a66" stroke-dasharray="3 4"/><rect class="m" x="-22" y="-2.5" width="44" height="5" rx="2" fill="#c9a26b"/><circle class="m" cx="22" cy="0" r="4" fill="#b0413a"/></g>'+
    '<g class="fm-b" data-b="home" transform="translate(206 152) rotate(-50)"><rect x="-26" y="-9" width="52" height="18" rx="9" fill="none" stroke="#8a7a66" stroke-dasharray="3 4"/><rect class="m" x="-22" y="-2.5" width="44" height="5" rx="2" fill="#c9a26b"/><circle class="m" cx="22" cy="0" r="4" fill="#b0413a"/></g>'+
    '<text x="52" y="128" class="fm-t" data-t="mine">the mine</text><text x="212" y="118" class="fm-t" data-t="home">home</text></svg>';
  const svg=s.stage.querySelector('svg'),river=svg.querySelector('.fm-river');
  const marks=[[36,44],[96,95],[150,124],[214,160],[268,184]];let got=0,down=false;
  const at=e=>{const r=svg.getBoundingClientRect();return [(e.clientX-r.left)/r.width*300,(e.clientY-r.top)/r.height*220]};
  const trace=e=>{if(step||!down)return;const [x,y]=at(e);const m=marks[got];if(Math.hypot(x-m[0],y-m[1])<34){got++;river.style.strokeDashoffset=100-got/marks.length*100;if(got===marks.length){step=1;api.sfx('ui');svg.classList.add('lay');s.say('Two bridges. Lay a match where each one crossed.')}}};
  svg.addEventListener('pointerdown',e=>{down=true;trace(e)});svg.addEventListener('pointermove',trace);addEventListener('pointerup',()=>down=false,{once:false});
  s.say('He dusts the table with flour. Draw the river with your finger, top to bottom.','The kitchen table');
  let laid=0;
  for(const g of svg.querySelectorAll('.fm-b'))g.addEventListener('click',()=>{
    if(step===1&&!g.classList.contains('laid')){g.classList.add('laid');api.sfx('equip');if(++laid===2){step=2;svg.classList.add('named');s.say('This one led to a mine. The kings dug so deep they tore a hole between our world and another. We call a hole like that a breach. The miners burned their bridge behind them. Which one?')}}
    else if(step===2){
      if(g.dataset.b==='mine'){g.classList.add('burnt');step=3;api.sfx('deny');s.say('The first war was against what climbed out. After the fire, everyone had to use the other bridge.');
        s.btn('“Who owned it?”',()=>{s.clear();s.say('That question cost us the second war. For sixty winters, soldiers turned families away while the monsters caught up. When the fighting stopped, we made a law. Every road must carry a stranger home.');
          s.btn('“Was my mother a stranger?”',()=>{s.clear();s.say('She was my oldest friend. She came here with your father on the night you were born.');s.btn('Listen',()=>{s.close();done()})})})}
      else{api.sfx('deny');s.say('No. That one still stands. It is the one everybody fought over.')}
    }
  });
}
// Three questions on a drawn forearm. Tap the place.
function anatomy(api,done){
  const s=sheet('Anatomy · The broken arm','Elias');let q=0;
  const Q=[['A hunter fell and broke his forearm, here. Where do the ends of the splint sit?',[['Past the elbow and past the wrist',1],['Either side of the break',0],['Only at the wrist',0]],'The joint above and the joint below. Hold both still or the bone keeps moving.'],
    ['A deep cut below the elbow. Where do you press?',[['High on the shoulder',0],['On the wound itself',1],['On the hand',0]],'On the wound, hard, and do not peek. The body does the rest.'],
    ['You have bound it. The fingers are cold and pale. What now?',[['Bind it tighter',0],['Wait until morning',0],['Loosen the binding',1]],'Loosen first. Explain afterwards. Cold fingers mean the blood is cut off.']];
  s.stage.innerHTML='<svg class="an" viewBox="0 0 300 150"><rect width="300" height="150" rx="10" fill="#efe6d4"/><g fill="none" stroke="#5b4030" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 58C60 44 96 50 126 60 170 52 214 62 246 66 262 58 286 62 290 76 286 92 262 96 246 90 214 98 170 104 126 96 96 108 60 108 14 100"/><path d="M126 60q10 18 0 36M246 66q6 12 0 24" opacity=".5"/><path d="M262 66l18-10M266 74l22-2M264 84l20 6" /><path class="an-break" d="M178 62l6 14-8 10 6 14" stroke="#b0413a" stroke-width="3"/></g><text x="20" y="28" font-size="13" fill="#5b4030" font-family="Georgia,serif">Forearm, left · plate IV</text></svg><div class="cg-pips"><u></u><u></u><u></u></div>';
  const pips=s.stage.querySelectorAll('u');
  (function ask(){s.clear();s.say(Q[q][0]);for(const [label,ok] of Q[q][1])s.btn(label,()=>{
    if(!ok){api.sfx('deny');s.say('Think about what the blood needs. '+Q[q][0]);return}
    pips[q].className='on';api.sfx('quest');s.clear();s.say(Q[q][2]);s.btn(q===2?'Close the book':'Next',()=>{if(++q===3){s.close();done()}else ask()})})})();
}
// Stop the sliding knot on each span mark. Three knots.
function measure(api,done){
  const s=sheet('Measures · One knot, one span','Elias');let n=0,t=0,live=true,last=performance.now();
  const spans=[.3,.55,.8];
  s.stage.innerHTML='<div class="ms"><i class="ms-thread"></i>'+spans.map(x=>'<i class="ms-mark" style="left:'+x*100+'%"></i>').join('')+'<i class="ms-knot"></i></div><div class="cg-pips"><u></u><u></u><u></u></div>';
  const knot=s.stage.querySelector('.ms-knot'),marks=s.stage.querySelectorAll('.ms-mark'),pips=s.stage.querySelectorAll('u');
  const pos=()=>{const p=(t*(.42+n*.12))%2;return p<1?p:2-p};
  (function loop(now){if(!live)return;t+=Math.min(.05,(now-last)/1000);last=now;knot.style.left=pos()*100+'%';requestAnimationFrame(loop)})(last);
  s.say('Run the thread through your fingers. Tie the knot when it reaches the lit mark.');marks[0].classList.add('on');
  s.btn('Tie the knot',()=>{
    if(Math.abs(pos()-spans[n])<.055){marks[n].classList.replace('on','tied');pips[n].className='on';api.sfx('cord');n++;
      if(n===3){live=false;s.clear();s.say('Three spans. Tie your count where your hand can find it in the dark.');s.btn('Continue',()=>{s.close();done()})}
      else{marks[n].classList.add('on');s.say(n===1?'One span. Again, further along.':'Two. The last one is the long reach.')}}
    else{api.sfx('deny');s.say('Not yet. Guessing is how barns burn down.')}
  });
}
export const GAMES={flint,map,anatomy,measure};
