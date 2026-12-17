import {stations,available,winterGoal} from './winter.js';
// The clearing is part of the seeded Floor 1 terrain. Coordinates are in tiles.
export const landmarks=[
  ['cottage',440.5,199.5,2.6,1.86],
  ['beacon',439.5,210.5,.45,.45],
  ['post',441.9,206,.52,.52],
  ['oath',440.5,216.5,.8,.68],
  ...Object.entries(stations).map(([id,site])=>[id,...site])
];
export const borough=[
  ['college',416.5,190,5,2.1],
  ['arlen',411.5,196.5,2.2,2.7,Math.PI/2],
  ['infirmary',421.5,202.5,2.2,2.7,-Math.PI/2],
  ['font',414,205.5,1,1],
  ['post',419,196.5,.52,.52]
];
export function forestHit(x,y,r,city=false){
  for(const [name,u,v,w,h] of city?borough:landmarks){
    if(Math.abs(x-u)<w+r && Math.abs(y-v)<h+r)return true;
    if(name==='oath'&&Math.abs(Math.abs(x-u)-1.3)<.07+r&&Math.abs(y-v)<.07+r)return true;
  }
  return false;
}
const point=(x,y)=>({x:x*16,y:y*16});
const wash=point(414.5,196.5), clinic=point(418.5,202.5), well=point(415,205.5),
      yard=point(418.2,196.5), gate=point(416.5,193);
export const inWard=f=>f?.campaign && !f.done && f.step>=9 && !(f.step===9 && f.line!=null);
export const practice=f=>f?.campaign && !f.done && f.line==null &&
    ((f.step===5 && (f.cuts||0)<3)||(f.step===15 && (f.cuts||0)<2));
export function objective(f){
  if(available(f))return winterGoal(f)||{...trail[5],hint:f.winter?.index===10?'First winter complete. Rest at the cottage to turn 15.':'Tap this objective for winter quests or rest at home to turn 15.'};
  if(!practice(f))return trail[f.step];
  const first=f.step===5;
  return {...(first?point(441.9,206):point(419,196.5)),
    title:'Practice Eclipse · '+(f.cuts||0)+' / '+(first?3:2),
    hint:'Stand beside the red post. Tap the sword once for each cut.'};
}
// Fraction of a game day. Act breaks set the light, so taking longer to
// explore the road never skips the night of the breach.
export const chapterHours=[.631,.658,.044,.053,.085,.49,.31,.34,.46,.55,.18,.25,.32,.53,.19,.28,.51,.12,.27,.36,.41,.45];
export const trail=[
  {...point(439.5,210.5),title:'Find the wayside lamp',hint:'Follow the gold arrow through the Lost Forest.',action:'Follow the lamplight',lines:[
    ['war','The road wars','Two kings fought over the last bridge out of the Lost Forest. When the soldiers finally went home, the people who kept the road made an oath.'],
    ['crossing','The oath','Give a stranger shelter. Leave a light for those who follow. The night your parents died, a knight named Elias Veyr carried you across that bridge.'],
    ['boots','Elias · Five years ago','“The lock is for the monsters. The lamp is for anyone running from them.”'],
    ['home','Age 12 · The Lost Forest','You’re late getting back from the snares. The lamp beside the road has gone out. Elias never lets that happen.']
  ]},
  {...point(440.5,201.9),title:'Get to Elias’s cottage',hint:'Walk up to the front steps.',action:'Run home',lines:[
    ['bell','The empty hook','You strike a spark. In the new light you see a brass bell hanging inside the lamp. It belongs above your door.'],
    ['measure','Elias · Yesterday','“If the bell rings, take the north window. Run to the birches.” You asked him what to do if you were outside. He laughed. “Stay there.”'],
    ['spoon','The first toll','The bell rings in your hand. From the cottage comes the sound of every dish in the house breaking at once.']
  ]},
  {...point(440.5,216.5),title:'Find the buried sword',hint:'Go back past the lamp to the red banners.',action:'Search for the sword',lines:[
    ['breach','Beneath the cottage','The floor has opened. Elias stands knee-deep in darkness, holding the two edges of the breach together. One strand of it reaches for your shadow.'],
    ['knot','Elias','“My sword is under the red banners. If anything follows you, cut the part that touches the ground.”'],
    ['escape','Your last words','His hands are shaking. You have time to say one thing.'],
    ['cairn','Daybreak','Elias held the breach shut from underneath. The house is still standing. He is gone.']
  ]},
  {...point(440.5,212.9),title:'Defeat the bound shade',hint:'Use your attack button or J. Dodge when it winds up.',action:'Draw your blade',lines:[
    ['ravine','The order of the road','Two red pennants. A sword sunk to the hilt. On the guard you find the same twelve marks Elias cut into your door.'],
    ['beast','The thing that followed','Your shadow rises from the grass. A white edge runs through it. You know exactly where to cut.']
  ]},
  {...point(439.5,210.5),title:'Return to the lamp',hint:'Take the safe road back to the light.',action:'Carry the flame',lines:[
    ['slash','Eclipse','Black on one side. White on the other. Your cut parts the shade and stops a hair’s breadth above the grass.'],
    ['bank','A record only you can see','Affinity · Eclipse. Growth limit · ∞. You close your eyes. The writing is still there.']
  ]},
  {...point(440.5,201.9),title:'Prepare for winter',hint:'Go to the cottage steps. Rest when you’re ready to turn fifteen.',action:'Walk back to the cottage',lines:[
    ['tea','Two places at the table','You set out two cups before you remember. You pour his tea into a flask and carry it to the road.'],
    ['home','The second cup','A stranger has left a bundle of fever root under the lamp. You set the flask beside it. By morning it will be empty.']
  ]},
  {...point(440.5,216.5),title:'Follow the cries',hint:'Run south to the red banners above the logging road.',action:'Run to the ridge',lines:[
    ['study','Three winters later','You are fifteen. In the margins of Elias’s books you’ve recorded every cut you’ve made. The last one stopped exactly where you wanted it to.'],
    ['ravine','The old logging road','A woman shouts for help below the ridge. You know how far away she is. You’ve walked the distance between the cottage and the banners in the dark a hundred times.']
  ]},
  {...point(440.5,212.9),title:'Protect the Arlens',hint:'Defeat the wolf guarding the path. Dodge its lunge and strike.',action:'Intercept the wolf',lines:[
    ['rescue','At the crossing','A couple struggle across the bridge. A glassback is closing on them. On your side of the ravine a wolf has caught the scent of blood.'],
    ['rescue','Elena','“Daniel, let go of the pack. I can carry you or I can carry the roots.”'],
    ['rescue','Daniel','“That’s two months of rent.”'],
    ['rescue','One clean cut','Both travelers have cleared the last plank. Drop the span behind them and the clinic loses its winter road. Cut the pack loose and the beast will follow the medicine over the edge.'],
    ['broken','The crossing','The bridge gives way behind the couple. The glassback falls into the river. The fever root is safe, but it’s a day’s walk to the nearest ford.']
  ]},
  {...point(440.5,201.9),title:'Bring them to shelter',hint:'Follow the lamp north to the cottage. Use Shelter at the steps.',action:'Lead the way home',lines:[
    ['splint','After the fight','The wolf falls. You cut a straight branch and lay it alongside Daniel’s leg. He grips your sleeve to steady himself.'],
    ['splint','Elena Arlen','“I’m a healer. Who taught you to splint a leg like that?”'],
    ['home','You','“He used to live up there. If you can get him to the lamp, I can get us the rest of the way.”']
  ]},
  {...wash,verb:'Supper',title:'Find the Arlen washhouse',hint:'Look for the clothesline on the west side of the street.',action:'Travel to Aozora',lines:[
    ['tea','The third morning','You set out three cups without thinking. Outside, Daniel has fixed the latch on the north window. He had to do it sitting down.'],
    ['ticket','Daniel','“Elena and I have three children. We share two rooms over a washhouse in Aozora. I’ve been trying to work out how to ask you to come home with us.”'],
    ['ticket','You','“Have you counted the meals?”'],
    ['ticket','Elena','“Yes. It’ll be tight. You’re allowed to come anyway.”'],
    ['city','The road to Aozora','You lock the cottage and put the key in your pocket. The Arlens wait beside the lamp until you’re ready. Beyond the city gates, Ilsa keeps the register of new arrivals.']
  ]},
  {...clinic,verb:'Deliver',title:'Deliver the linen',hint:'Walk south to the white cross. Elena needs fresh sheets.',action:'Take the basket',lines:[
    ['supper','The sixth place','Lily counts the spoons twice. Leo gives you the one with a bent handle. “That one’s mine. It gets the corners.”'],
    ['desk','Amelia','“Mum. You gave away my desk.” You offer to work on the floor. She moves her books to one side. “Now I sound awful. Sit down.”'],
    ['stairs','Your first morning','Amelia sets a basket by your boots. “Clean linen to the infirmary. You carry one handle. I’ll take the other.”']
  ]},
  {...well,verb:'Draw',title:'Draw clean water',hint:'Find the blue-roofed well southwest of the infirmary.',action:'Go to the well',lines:[
    ['roots','Elena','“A fever ward needs fresh linen every morning. Will you take the last bundle upstairs?”'],
    ['kitchen','An empty pitcher','A little boy tries to swallow his medicine dry. Amelia slips you the pitcher. “The pump sticks. Lean on it.”']
  ]},
  {...clinic,verb:'Pour',title:'Bring water back to the ward',hint:'Return to the infirmary with Leo.',action:'Carry the pitcher',lines:[
    ['river','A pair of hands','You press down on the handle. Leo throws his whole weight on the other end. Water spatters both your boots.'],
    ['siblings','Leo','“Do you have to go back when Dad can walk?” You tell him you don’t know. He takes the heavy side of the pitcher.']
  ]},
  {...wash,verb:'Sign',title:'A place at the table',hint:'Meet the registrar at home. Choose what to put on the form.',action:'Go home together',lines:[
    ['tea','The last cup','The boy drinks. Elena sits beside you until the fever breaks. She never once asks whether you can pay for supper.'],
    ['form','Elena','“The registrar is at our house. We asked about fostering you. If you’re ready, she’ll need to hear it from you.”']
  ]},
  {...yard,verb:'Study',title:'Study with Amelia',hint:'Meet her beside the red training post across from home.',action:'Begin school · Age 16',lines:[
    ['form','The registrar','“You keep your own name. No one here can take it. Tell me what you want written under family.”'],
    ['table','Daniel','“Then that’s what goes down.” He passes the pen to you first.'],
    ['study','Your sixteenth birthday','Amelia has ruled a line down the middle of the desk. On your half lies a diagram of the ward posts. “Show me where the spell ends.”']
  ]},
  {...wash,verb:'Report',title:'Bring your marks home',hint:'Return to the washhouse for results day.',action:'Try the ward',lines:[
    ['model','The school yard','Amelia winds two red ribbons around the practice post. “One for the road. One for the people behind you.”'],
    ['binding','Amelia','“Two cuts. Stop at the blue knot. We can’t afford a third ribbon.”']
  ]},
  {...clinic,verb:'Help',title:'Earn the examination fee',hint:'Take a winter shift at the infirmary before you turn eighteen.',action:'Take the winter shift · Age 17',lines:[
    ['desk','A year of shared evenings','You work mornings downstairs. At night Amelia quizzes you on the road wars. The loser folds the sheets.'],
    ['letter','Age 17 · First in the district','Mathematics 100. History 98. Practical wards 99. “You lost two marks arguing with a dead general,” Amelia says. “Worth it.”'],
    ['tuition','Aetheris College of Magic','The college invites you to sit its scholarship exam next spring. There is one place with tuition, lodging and books paid in full.']
  ]},
  {...gate,verb:'Exam',title:'Sit the scholarship exam',hint:'Follow the street north to the twin spires of Aetheris.',action:'Go to Aetheris · Age 18',lines:[
    ['kitchen','The night shift','You change dressings, carry water and scrub the stone floor. Elena ties your last wages into a handkerchief.'],
    ['boots','Your eighteenth birthday','Inside are the exact coins for the examination fee and Elias’s old pencil. Daniel has sharpened it with his pocketknife. “Don’t chew the good end.”']
  ]},
  {...well,verb:'Signal',title:'Signal the last cart',hint:'Return to the well first. Leave a light for those who follow.',action:'Take the practical',lines:[
    ['academy','Aetheris · Examiner Sen','“The written paper is over. You have twelve minutes to bring everyone inside a failing ward.”'],
    ['model','The logging bridge','The model on the table is the crossing where you met the Arlens. “Five hundred residents. One in five awakens. How many mages can you put on the wall?”'],
    ['exam','Examiner Sen','“Seven trained wardens. Two are ill. The rest must hold the road.”'],
    ['map','Your practical','“Leave a signal for the last cart at the well. Then close the ward at the school post. Seal it too early and the people outside are stranded.”']
  ]},
  {...yard,verb:'Seal',title:'Seal the ward',hint:'Reach the school post and close the ward behind the cart.',action:'Guard the road',lines:[
    ['lantern','One light','You hang the lantern where the driver can see it. From the south comes the sound of wheels, then a single answering bell.']
  ]},
  {...gate,verb:'Enter',title:'Enter Aetheris',hint:'Return to the college doors for the scholarship decision.',action:'Collect your results',lines:[
    ['binding','The final knot','The wheels clear the line. You draw Eclipse across the loose thread. The ward closes without touching the driver.'],
    ['exam','Examiner Sen','“You waited for the bell. Who taught you that?” For once it’s easy to say his name.']
  ]},
  {title:'Aetheris',hint:'Enter the College of Magic.',action:'Enter the College of Magic',lines:[
    ['letter','Admissions','You placed first overall. Aetheris awards you the full scholarship.'],
    ['siblings','The Arlens','Amelia wants you to read the last part aloud. “Books are included.” She laughs. “The other last part.”'],
    ['door','You','“I got in.”'],
    ['academy','First term · Age 18','You step through the doors of Aetheris. The porter gives you a brass key and your first field assignment. Report to Ilsa at the city register.']
  ]}

];
export function forestScene(state,finish,save){
  const part=trail[state.step];
  const d=document.createElement('dialog');
  d.id='forestScene';
  d.setAttribute('aria-label',state.step>=17?'Aetheris':state.step>=10?'The Arlen years':'Eclipse · The Lost Forest');
  d.innerHTML='<img alt=""><article aria-live="polite"><small></small><h2></h2><p></p></article><footer></footer>';
  const el=q=>d.querySelector(q);
  function button(label,fn){
    const b=document.createElement('button');
    b.textContent=label;b.onclick=fn;el('footer').append(b);
  }
  function advance(){
    if(++state.line<part.lines.length){save();draw();return;}
    delete state.line;
    d.close();d.remove();finish();
  }
  function draw(){
    let [image,title,line]=part.lines[state.line];
    if(state.step===7&&state.line===4&&state.rescue==='straps'){
      image='roots';line='The straps part. The glassback plunges after the pack. The clinic still has its road. Daniel watches two months of rent disappear into the rapids.';
    }
    if(state.step===9&&state.line===3&&state.rescue==='straps')line='“We lost the harvest. I can take night shifts. You’re allowed to come anyway.”';
    if(state.step===1&&state.line===1&&state.bell==='read'){
      image='notches';title='Inside the rim';
      line='A child’s name, scratched into the brass. Yours. Beneath it, in Elias’s hand, “If the bell rings, take the north window. Run to the birches.”';
    }
    if(state.step===19&&state.bell==='read')line+=' You turn the bell over. A new name is scratched inside. Someone is waiting for this driver, too.';
    if(state.step===5&&state.line===1&&state.promise==='home')line='You carry the flask to the lamp. “I got home, Elias.” Somewhere down the road a tired voice asks if there’s enough for two.';
    if(state.campaign&&state.step===5&&state.line===1)line+=' Before winter comes, practice three cuts on Elias’s red post beside the path.';
    if(state.step===11&&state.line===0)line=(state.rescue==='bridge'?'“Your roots saved this ward. We still have to fetch linen by the ford.”':'“We lost our roots, but the bridge is still there. Fresh medicine came this morning.”');
    if(state.step===14&&state.line===1)line=(state.family==='both'?'“Elias Veyr, then Daniel and Elena Arlen. In that order.”':'“Foster parents. I like the sound of it.”')+' Daniel passes you the pen.';
    if(state.step===18&&state.line===2)line=({roster:'“You’re the first to ask for the roster.”',inside:'“Forty patients are inside. Their healers can’t leave.”',count:'“A hundred is an estimate. How many are children?”'})[state.answer]+' '+line;
    if(state.step===21&&state.line===0)line='School marks 99 / 100. Entrance exam '+state.score+' / 100. '+line;
    el('img').src='icons/eclipse/'+image+'.webp';
    const birthday=state.step===14&&state.line===2?16:state.step===16&&state.line>=1?17:state.step===17&&state.line===1?18:null;
    el('small').textContent='AGE '+(birthday||state.age||12)+'   ·   '+(state.line+1)+' / '+part.lines.length;
    el('h2').textContent=title;
    el('p').textContent=state.step===2&&state.line===3?
      (state.promise==='light'?'“I know you will,” he says. ':'“You already have,” he says. ')+line:line;
    el('footer').replaceChildren();
    if(state.step===1&&state.line===0&&state.campaign){
      button('Remember his instructions',()=>{state.bell='remember';advance()});
      button('Read the engraving',()=>{state.bell='read';advance()});
    }else if(state.step===2&&state.line===2){
      button('“I’ll keep the lamp lit.”',()=>{state.promise='light';advance();});
      button('“You gave me a home.”',()=>{state.promise='home';advance();});
    }else if(state.step===7&&state.line===3){
      button('Drop the empty bridge',()=>{state.rescue='bridge';advance();});
      button('Cut the pack straps',()=>{state.rescue='straps';advance();});
    }else if(state.step===14&&state.line===0){
      button('Write Elias and the Arlens',()=>{state.family='both';advance()});
      button('Name the Arlens as foster parents',()=>{state.family='arlen';advance()});
    }else if(state.step===18&&state.line===1){
      for(const [answer,label,score] of [['count','One hundred',95],['inside','Who is already inside?',98],['roster','May I see the duty roster?',100]]){
        button(label,()=>{state.answer=answer;state.score=score;advance()});
      }
    }else{
      const action=state.step===5&&!state.campaign?'Return to the coast':part.action;
      button(state.line===part.lines.length-1?action:'Continue',advance);
    }
    if(state.step===0&&state.line===3)el('p').textContent+=' Drag on the left to walk and on the right to look around.';
    d.scrollTop=0;
    el('button').focus({preventScroll:true});
  }
  d.oncancel=e=>e.preventDefault();
  d.onkeydown=e=>e.stopPropagation();
  document.body.append(d);draw();d.showModal();
}
