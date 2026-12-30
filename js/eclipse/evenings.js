import {focusStory,arrowChoice} from '../neutral-choice.js';
import {parcelOffer,deliver} from './ward-memory.js';
import {addBonds,helpFrom,finishBond,invitation} from './arlen-bonds.js';
import {gainTrust} from './cellar.js';
import {insert} from './insert.js';
import {brothTip} from './winter-memories.js';
import {practiceCut} from './precision.js';

// Optional visits never advance the main story cursor. Promises also persist between stops.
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
    '“I got two right,” Amelia says. Get all three without a mistake for one extra school mark.',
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

// Zero is the first answer. An unfinished note can be completed without
// granting Lily's trust again or substituting a different answer at the gate.
export function teaLetter(f){
  const choice=f.dawn?.visits?.tea?.choice;
  if([0,1,2,'0','1','2'].includes(choice))return letters[choice];
}
function finished(f,id){
  return id==='tea'?!!teaLetter(f):!!f.dawn.visits?.[id];
}

export function available(f,id){
  if(!f?.dawn||f.done||f.away||f.hall||f.line!=null||f.winter?.active)return false;
  if(id==='mare'||id==='tin')return f.step===5&&!!f.seen?.railHome;
  if(!f.seen?.shelter||f.step<9||f.step>20||f.seen.walk)return false;
  const bedside=f.step===16&&!f.seen.vigil&&!f.seen.shift;
  if(id==='stair'||id==='boots'){
    if(!f.seen.place||f.step<14||f.step>=18||bedside||f.dawn.visits?.[id])return false;
    const s=f.child?.said;
    return id==='stair'?!!(f.boardBound||f.trapMended):!!(s?.firstTracks||s?.bedGrass||s?.snagThread);
  }
  if(id==='tea')return f.step===20&&!!(f.seen.award||f.seen.lastMeal)&&!finished(f,id);
  if(id==='class')return !!f.seasons&&f.step>=15&&f.step<18;
  if(id==='cut')return !!f.seasons&&!!f.seen.shaving;
  return f.step<18&&!bedside;
}
export function visitNotes(f){
  const list=visits.filter(v=>available(f,v.id));
  addBonds(f,list);
  if(!list.length)return '';
  return '<article class="jentry"><h3>Between bells · Optional</h3><p>Walk to a stop outside and choose Visit. Practice as often as you like.</p>'+
    (list.some(v=>v.owner&&v.path)?'<p>Finish your promises before the farewell supper.</p>':'')+
    list.map(v=>'<p>'+(v.owner?(v.path?'Return · ':'')+v.person+' · ':finished(f,v.id)?'✓ ':'')+v.site+' · '+v.title+'</p>').join('')+'</article>';
}
export function nearbyVisits(f,x,z){
  if(!f?.dawn||f.step<5||f.step>20)return [];
  const list=[];
  for(const v of visits){
    const dx=x-v.x,dz=z-v.z;
    if(dx*dx+dz*dz<2.56&&available(f,v.id))list.push(v);
  }
  addBonds(f,list,x,z);
  return list;
}
export function recordVisit(f,id,result){
  if(!available(f,id))return;
  const v=visits.find(t=>t.id===id);
  if(!v)return;
  const log=f.dawn.visits??={};
  if(!log[id])gainTrust(f,v.person);
  if(id==='cut'){
    const best=f.dawn.practice??={};
    best[result.choice]=Math.min(best[result.choice]??Infinity,result.errors+1);
  }
  if(id==='tea'||!Number.isSafeInteger(log[id]?.errors)||result.errors<log[id].errors)log[id]=result;
  return true;
}
const sums=['Five posts, four paces apart. How many paces from first to last?',
  'Two patrols of six. How many lanterns at one per person?',
  'Four bridges, five planks apiece. How many planks?'];
export const letters=['“Save me a seat. I’ll bring the noise.”','“The well still sings. I checked.”','“Sleep. I’ll be up a little longer.”'];

export function visit(f,list,sound,exit,checkpoint){
  const panel=document.createElement('dialog');
  panel.id='betweenBells';
  panel.setAttribute('aria-labelledby','visitTitle');
  panel.innerHTML='<small></small><h2 id="visitTitle"></h2><p role="status"></p><div></div><footer></footer>';
  document.body.append(panel);
  const el=q=>panel.querySelector(q);
  const leave=()=>{panel.close();panel.remove();exit()};
  panel.oncancel=e=>{e.preventDefault();leave()};
  panel.onkeydown=e=>{e.stopPropagation();arrowChoice(e,panel.querySelectorAll('div button,footer button'))};
  let station=list[0];
  function page(who,title,text,reply=false){
    panel.station=station;
    // Only stage the person after a visit has been selected. Keep the
    // speaker in frame through the reply.
    panel.speaker=who===station.person&&(station.owner||['mend','broth','watch','class','tea','boots','stair'].includes(station.id))?who:null;
    panel.reply=reply;
    panel.pageStart=performance.now();
    panel.querySelector('figure')?.remove();
    el('small').textContent=who;
    el('h2').textContent=title;
    el('p').textContent=text;
    el('div').className='';el('div').replaceChildren();
    el('footer').replaceChildren();
    panel.scrollTop=0;
    // Runs once the page has its buttons, and after the first showModal.
    queueMicrotask(()=>{if(panel.open)focusStory(panel,panel.querySelectorAll('div button,footer button'))});
  }
  function button(label,fn,slot='div'){
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=()=>{if(panel.open&&panel.contains(b))fn()};
    el(slot).append(b);
    return b;
  }
  function menu(){
    page('Age '+f.age+' · '+list[0].site,'Between bells','There’s time before you go.');
    // Several family members can be waiting at the same place.
    if(list.length>4){
      el('div').className='busyStop';
      el('p').textContent='';
    }
    for(const v of list){
      if(v.owner)button(v.person+' · '+v.title,()=>personal(v));
      else button((finished(f,v.id)?'✓ ':'')+v.title,()=>play(v));
    }
    button('Back to the road',leave,'footer');
  }
  function personal(v){
    station=v;
    const respond=text=>{
      if(!text)return leave();
      checkpoint?.();
      sound('page');page(v.person,v.title,text,true);
      button('Back to the road',leave);
    };
    if(v.id==='clinic-finish'){
      const sealed=f.dawn.parcel?.sealed;
      page(v.person,v.title,sealed?'“Here, let me see the wax. We need the seal intact for the rounds.”':'“There you are. I’ll take the linen from here.”');
      button(sealed?'Hand over the case':'Pass over the linen',()=>respond(deliver(f,v.owner)));
    }else if(v.path){
      page(v.person,v.title,'You find '+v.person+' at the '+v.site.toLowerCase()+'.');
      button(v.action,()=>respond(finishBond(f,v.owner,v.path)));
    }else{
      const offer=v.id==='clinic-start'?parcelOffer(f,v.owner):invitation(f,v.owner);
      if(!offer)return leave();
      page(v.person,v.title,offer.text);
      for(const o of offer.options)button(o.label,()=>respond(o.select()));
    }
    button('Another time',leave,'footer');
  }
  function gather(v){
    insert('herbs','Elena · The window box',[
      '“See the ones with gold flowers? Leave those for spring.”',
      'You tuck two sprigs into your sleeve. The scent of mint stays on your hands.'
    ],()=>play(v,0),{speaker:'Elena',exit:'Bring the herbs',sound});
  }
  function play(v,pickingErrors){
    station=v;
    const {id,person,title}=v;
    const help=helpFrom(f,person);
    if(id==='broth'&&help!=='share'&&pickingErrors===undefined)return gather(v);
    let errors=pickingErrors||0,n=0;
    const credited=id==='class'&&f.dawn.visits?.class?.errors===0;
    const finish=(text,choice)=>{
      if(!panel.open||!recordVisit(f,id,{errors,choice}))return;
      checkpoint?.();
      sound('bell');page(person,title,text,true);
      button('Back to the road',leave);
      if(id!=='tea'&&id!=='boots'&&id!=='stair')button('Practice again',()=>play(v),'footer');
    };
    if(id==='cut'){
      page(person,title,'Choose a stroke to practise.');
      for(const [lesson,label] of [['pear','Pear skin'],['shaving','Pine shaving'],['knot','Ribbon knot']])
        button(label+(f.dawn.practice?.[lesson]?' · Practised':''),()=>practiceCut(panel,lesson,tries=>{
          errors=tries-1;
          finish('You let the edge go dark. “Again, or shall we walk back?”',lesson);
        },sound));
      button('Leave',leave,'footer');return;
    }
    if(id==='watch'){
      const notes=help==='lead'?[2,0,1,2,0]:help==='answer'?[0,0,1,1,2]:[0,1,2,0,2];
      insert('bells','Leo · Outside the line',[
        help==='lead'?'Leo takes first watch. “East! Now west!” You follow his finger.':
        help==='answer'?'You strike west twice. Two notes from Leo answer across the ditch.':
        '“West! Now the middle!” The glassback tests the outer stakes.',
        'The last bell is still ringing when Leo lets go of your sleeve.'
      ],()=>finish(v.end),{speaker:'Leo',sound,notes,cues:notes.map((_,i)=>[.82+.85*i,'bell'])});
      return;
    }
    const school=id==='class',race=school&&help==='race';
    const order=race?[2,1,0]:v.order;
    const questions=race?['Six posts, four paces apart. How far from first to last?',
      'A patrol of four crosses four bridges. How many crossings in all?',
      'Three ropes of five spans each. One span per rope is lost to knots. How many spans remain?']:sums;
    const clues=race?['Five gaps of four.','Four times four.','Three lots of four.']:
      ['Count the gaps, then multiply by four.','Add six and six.','Count four lots of five.'];
    const assisted=(id==='mend'&&help==='bind')||(id==='broth'&&help==='share');
    if(assisted)n=1;
    const tip=id==='tea'&&f.dawn.visits?.tin?'You warm both cups the way Elias wrote it down. ':'';
    const hint=assisted?(id==='mend'?'“I’ve seated the head. Your turn. Drive the wedge and check for play.”':
      '“I washed the herbs for you. Bruise the leaves and stir them in off the heat.”'):
      race?'“A tie at the post. Three harder questions to settle it. Ready?”':
      school&&help==='study'?'“I’ll give you a clue for each sum. Three clean answers for the extra mark.”':
      id==='mend'&&help==='teach'?'Leo sets his rasp beside yours. “Let me see how. Head first, then the wedge, then test it?”':
      (id==='broth'&&brothTip(f))||tip+v.hint;
    page(person,title,hint);
    const status=document.createElement('strong');
    el('p').after(status);
    const step=()=>{
      if(school)status.textContent=(help==='study'?clues[n]+' ':'')+questions[n];
    };
    step();
    el('div').classList.toggle('bells',school);
    v.labels.forEach((label,i)=>{
      if(assisted&&i===order[0])return;
      const b=button(label,()=>{
        if(id==='tea'){status.remove();finish(v.end,i);return}
        if(i!==order[n]){
          errors++;sound('deny');
          status.textContent=
            school?clues[n]+' '+questions[n]:
            'Try this next · '+v.labels[order[n]];
          return;
        }
        sound('page');
        if(!school){b.disabled=true;b.textContent='✓ '+label}
        if(++n===order.length){
          status.remove();
          const reply=help==='study'?(errors?'“We’ll get the next one together.” ':'“We did it!” '):errors?'“I’ll take this round,” Amelia says. ':'“Three clean answers. You win.” ';
          const mark=credited?'Your extra mark is safe. ':errors?'Try again for the extra mark. ':'Extra credit · 1 point. ';
          finish(school?reply+mark+v.end:v.end);
        }else{
          if(!school)status.textContent=n+' of '+order.length;
          step();
        }
      });
    });
    button('Leave',()=>{status.remove();leave()},'footer');
  }
  menu();panel.showModal();
}
