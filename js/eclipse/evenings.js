import {practiceCut} from './precision.js';

// Optional visits never advance the main story cursor. Only finished visits persist.
const visits=[
  ['mare','Kasumi’s rail',444.7,205.1,'Kasumi','A burr under the girth',
    'Kasumi pins her ears when you touch the strap. Take off the pressure before you reach underneath.',
    ['Brush the hair flat','Ease the buckle','Lift out the burr'],[1,2,0],
    'She turns her head and works her lips over your sleeve. A small brown burr sticks to the wool.'],
  ['tin','Cottage step',440.5,201.9,'Lily','The bottom of the tea tin',
    'A strip of paper curls under the false bottom. Put the torn lines of Elias’s recipe back in order.',
    ['When it whistles, pour.','Put the kettle on.','While it heats, warm two cups.'],[1,2,0],
    'On the back, in much smaller writing, “Some mornings the boy sleeps late. Keep his cup warm.” You tuck the strip into your coat.'],
  ['broth','Washhouse',414.5,196.5,'Elena','The last green leaves',
    'Elena opens her window box. “Rinse off the soil. Bruise the leaves. If you boil them you’ll taste nothing but stalk.”',
    ['Rub between your palms','Rinse the sprigs','Stir in off the heat'],[1,0,2],
    '“That’s it.” Elena wipes the rim with her thumb. By the time you sit down Leo has already come back for seconds.'],
  ['mend','Red post',418.2,196.5,'Daniel','The loose axe head',
    '“Set the head first. The wedge spreads the wood inside the eye. Check it before you swing.”',
    ['Seat the head','Test for play','Drive the wedge'],[0,2,1],
    'Daniel holds out his hand for the axe. Halfway there he changes his mind and hands you the whetstone instead.'],
  ['watch','Well',415,205.5,'Leo','Outside the line',
    'A glassback is testing the outer stakes. Leo calls the gaps. Ring each matching bell to drive it back beyond the ditch.',
    ['West','Middle','East'],null,
    'The glassback turns into the pines. Leo uncurls his hand from your sleeve. “I knew that would work.”'],
  ['class','School post',418.2,196.5,'Amelia','A race to the far bank',
    'Amelia sets out her counters. Beat her best of two correct answers on the first try.',
    ['12','16','20'],[1,0,2],
    'Amelia signs the bottom of your page and passes you the pencil. “Your turn to write a question.”'],
  ['cut','Red post',418.2,196.5,'Daniel','Eclipse practice'],
  ['stair','Washhouse',414.5,196.5,'Daniel','The step that wakes Leo',
    'The tread lifts under your heel. “Hold the other end?” Daniel slips a cord beneath it. “Pull it level, tie it off, then try your weight.”',
    ['Test with your heel','Draw the tread level','Tie two turns'],[1,2,0],
    'You put your whole weight on the step. Upstairs Leo turns over and goes on sleeping. Daniel climbs back down in his socks, grinning.'],
  ['boots','Washhouse',414.5,196.5,'Lily','One wet sock',
    'A damp heel points to the stairs. Bare toes start halfway up. A single muddy boot sits by the door. Follow the prints back to where they began.',
    ['The bare toes','The boot by the door','The wet heel'],[0,2,1],
    'You turn the boot upside down. A key drops into your palm. Lily shuts her eyes. “I’ve had the whole house looking for that.”'],
  ['tea','Washhouse',414.5,196.5,'Lily','Two cups at the window',
    'Lily has saved the last pot. “What will you miss when you leave?”',
    ['The noise at supper','Our walks to the well','Having someone wait up'],null,
    'Lily folds a scrap of paper twice and slips it inside your satchel. “Read it when you get there.”']
].map(([id,site,x,z,person,title,hint,labels,order,end])=>({id,site,x,z,person,title,hint,labels,order,end}));

export function available(f,id){
  if(!f?.dawn||f.done||f.away||f.hall||f.line!=null||f.winter?.active)return false;
  if(id==='mare'||id==='tin')return f.step===5&&!!f.seen?.railHome;
  if(!f.seen?.shelter||f.step<9||f.step>20||f.seen.walk)return false;
  if(id==='stair'||id==='boots'){
    if(!f.seen.place||f.step<14||f.step>=18||f.step===16&&!f.seen.vigil||f.dawn.visits?.[id])return false;
    const s=f.child?.said;
    return id==='stair'?!!(f.boardBound||f.trapMended):!!(s?.firstTracks||s?.bedGrass||s?.snagThread);
  }
  if(id==='tea')return f.step===20&&!!f.seen.award&&!f.dawn.visits?.tea;
  if(id==='class')return !!f.seasons&&f.step>=15&&f.step<18;
  if(id==='cut')return !!f.seasons&&!!f.seen.shaving;
  return f.step<18&&!(f.step===16&&!f.seen.vigil);
}
export function visitNotes(f){
  const list=visits.filter(v=>available(f,v.id));
  if(!list.length)return '';
  return '<article class="jentry"><h3>Between bells · Optional</h3><p>Walk to a stop outside and choose Visit. Practice as often as you like.</p>'+
    list.map(v=>'<p>'+(f.dawn.visits?.[v.id]?'✓ ':'')+v.site+' · '+v.title+'</p>').join('')+'</article>';
}
export function nearbyVisits(f,x,z){
  if(!f?.dawn||f.step<5||f.step>20)return [];
  const list=[];
  for(const v of visits){
    const dx=x-v.x,dz=z-v.z;
    if(dx*dx+dz*dz<2.56&&available(f,v.id))list.push(v);
  }
  return list;
}
export function recordVisit(f,id,result){
  if(!available(f,id))return;
  const v=visits.find(t=>t.id===id);
  if(!v)return;
  const log=f.dawn.visits??={},trust=f.dawn.trust??={};
  if(!log[id])trust[v.person]=(trust[v.person]||0)+1;
  if(id==='cut'){
    const best=f.dawn.practice??={};
    best[result.choice]=Math.min(best[result.choice]??Infinity,result.errors+1);
  }
  if(!log[id]||result.errors<log[id].errors)log[id]=result;
}
const sums=['Five posts, four paces apart. How many paces from first to last?',
  'Two patrols of six. How many lanterns at one per person?',
  'Four bridges, five planks apiece. How many planks?'];
export const letters=['“Save me a seat. I’ll bring the noise.”','“The well still sings. I checked.”','“Sleep. I’ll be up a little longer.”'];

export function visit(f,list,sound,exit){
  const panel=document.createElement('dialog');
  panel.id='betweenBells';
  panel.setAttribute('aria-labelledby','visitTitle');
  panel.innerHTML='<small></small><h2 id="visitTitle"></h2><p role="status"></p><div></div><footer></footer>';
  document.body.append(panel);
  const el=q=>panel.querySelector(q);
  const leave=()=>{panel.close();panel.remove();exit()};
  panel.oncancel=e=>{e.preventDefault();leave()};
  panel.onkeydown=e=>e.stopPropagation();
  let station=list[0];
  function page(who,title,text,reply=false){
    panel.station=station;
    panel.reply=reply;
    panel.pageStart=performance.now();
    panel.querySelector('figure')?.remove();
    el('small').textContent=who;
    el('h2').textContent=title;
    el('p').textContent=text;
    el('div').className='';el('div').replaceChildren();
    el('footer').replaceChildren();
    panel.scrollTop=0;
  }
  function button(label,fn,slot='div'){
    const b=document.createElement('button');
    b.textContent=label;b.onclick=fn;el(slot).append(b);
    return b;
  }
  function menu(){
    page('Age '+f.age+' · '+list[0].site,'Between bells','There’s time before you go.');
    for(const v of list)button((f.dawn.visits?.[v.id]?'✓ ':'')+v.title,()=>play(v));
    button('Back to the road',leave,'footer');
  }
  function gather(v){
    page('Elena · Window box','Two sprigs for supper','Pinch two stems with paired leaves. Let the flowering ones go to seed.');
    el('div').className='sprigs';
    let picked=0,errors=0;
    const start=Math.floor(Math.random()*4);
    for(let i=0;i<4;i++){
      const flower=(i-start+4)%4<2;
      const b=button('',()=>{
        if(flower){el('p').textContent='Leave the gold flowers for next spring. Look for two green leaves.';errors++;return}
        b.disabled=true;
        b.innerHTML='✓';
        if(++picked===2)play(v,errors);
      });
      b.setAttribute('aria-label',flower?'Flowering stem':'Paired leaves');
      b.innerHTML=`<svg viewBox="0 0 60 100" aria-hidden="true">
        <path d="M30 92Q35 58 29 23" stroke="#aac887" fill="none" stroke-width="3"/>
        <path d="M31 65Q5 67 6 36Q29 37 31 65M31 51Q31 23 55 23Q54 50 31 51" fill="#89b877"/>
        ${flower?'<path d="M29 32Q0 23 18 14Q24 -5 34 12Q59 13 37 31Z" fill="#ffbd56"/><circle cx="29" cy="21" r="6" fill="#ac572d"/>':''}
      </svg>`;
    }
    button('Leave',leave,'footer');
  }
  function play(v,pickingErrors){
    station=v;
    const {id,person,title}=v;
    if(id==='broth'&&pickingErrors===undefined)return gather(v);
    let errors=pickingErrors||0,n=0;
    const finish=(text,choice)=>{
      recordVisit(f,id,{errors,choice});
      sound('bell');page(person,title,text,true);
      button('Back to the road',leave);
      if(id!=='tea'&&id!=='boots'&&id!=='stair')button('Practice again',()=>play(v),'footer');
    };
    if(id==='cut'){
      page(person,title,'Stop the edge as soon as it reaches the mark.');
      for(const [lesson,label] of [['pear','Pear skin'],['shaving','Pine shaving'],['knot','Ribbon knot']])
        button(label+(f.dawn.practice?.[lesson]?' · Best '+f.dawn.practice[lesson]:''),()=>practiceCut(panel,lesson,tries=>{
          errors=tries-1;
          finish('Attempts · '+tries+'   /   Personal best · '+Math.min(tries,f.dawn.practice?.[lesson]??Infinity),lesson);
        },sound));
      button('Leave',leave,'footer');return;
    }
    const watch=id==='watch',school=id==='class';
    const order=watch?Array.from({length:5},()=>Math.floor(Math.random()*3)):v.order;
    const tip=id==='tea'&&f.dawn.visits?.tin?'You warm both cups the way Elias wrote it down. ':'';
    page(person,title,tip+v.hint);
    const status=document.createElement('strong');
    el('p').after(status);
    if(watch){
      const field=document.createElement('figure');
      field.innerHTML=`<svg viewBox="0 0 330 105" aria-hidden="true">
        <path fill="#1c2634" d="M0 60L36 11 60 40 88 5 163 54 222 9 264 44 308 12 330 46V105H0Z"/>
        <path stroke="#668698" fill="none" d="M0 72Q120 51 330 69M0 80Q200 68 330 77"/>
        <g class="glassback" fill="#090f20" stroke="#c9bce0">
          <path d="M-32 4L-17 -8 -13 -20 -6 -13 1 -24 5 -14 17 -18 15 -10 29 2 21 3 24 14 13 7 12 1 -12 3 -19 14 -21 3Z"/>
          <circle fill="#ffb471" cx="17" cy="-4" r="2"/>
        </g>
        ${[55,165,275].map(x=>`<g transform="translate(${x} 82)" stroke="#e6c485" fill="#966736"><path d="M-13 9Q-9 5 -8 -4 Q0 -18 8 -4 Q9 5 13 9Z"/><circle cy="12" r="2"/></g>`).join('')}
      </svg>`;
      status.before(field);
    }
    const step=()=>{
      if(watch){
        el('.glassback').style.transform='translate('+(55+110*order[n])+'px,'+(54-n*5)+'px)';
        status.textContent='Bell '+(n+1)+' / 5   ·   '+v.labels[order[n]];
      }
      if(school)status.textContent=sums[n];
    };
    step();
    el('div').classList.toggle('bells',watch||school);
    v.labels.forEach((label,i)=>{
      const b=button(label,()=>{
        if(id==='tea'){status.remove();finish(v.end,i);return}
        if(i!==order[n]){
          errors++;sound('deny');
          status.textContent=watch?'Leo points '+v.labels[order[n]].toLowerCase()+'. Ring again.':
            school?['Count the gaps, then multiply by four.','Add six and six.','Count four lots of five.'][n]+' '+sums[n]:
            'Try this next · '+v.labels[order[n]];
          return;
        }
        sound(watch?'bell':'page');
        if(!watch&&!school){b.disabled=true;b.textContent='✓ '+label}
        if(++n===order.length){
          status.remove();
          finish(school?(errors?'“I’ll take this round,” Amelia says. ':'“Three clean answers. You win.” Extra credit · 1 point. ')+v.end:v.end);
        }else{
          if(!watch&&!school)status.textContent=n+' of '+order.length;
          step();
        }
      });
    });
    button('Leave',()=>{status.remove();leave()},'footer');
  }
  menu();panel.showModal();
}
