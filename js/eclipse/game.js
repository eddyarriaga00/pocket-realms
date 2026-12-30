import {lineSeconds} from '../line-time.js';
import {eclipseMark} from './private-system.js';
import {scenes,inquiries} from './script.js';
import {gallery,sceneArt} from './gallery.js';

const $=selector=>document.querySelector(selector);
const canvas=$('canvas'), panel=$('#actions');
const picture=gallery(canvas);
const key='pocketrealms.eclipse.preview.v1';
let data={run:null,memorials:[]}, page='cover', art='', start, volatile=false;
// Original scene positions remain valid after the expanded dialogue.
const originalBeats=[
  [0, 5, 6, 9],
  [2, 3, 4, 5, 6, 7, 12],
  [0, 1, 2, 3, 4, 10, 11, 12],
  [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 13, 14, 15, 17, 18],
  [0, 1, 2, 3, 5, 6],
  [0, 1, 3, 4, 5, 6, 7, 8, 9, 11],
  [3, 4, 5, 6, 7],
  [1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 15],
  [0, 1, 2, 3, 7, 8, 9, 10, 11, 12],
  [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21, 22, 23, 24, 25],
  [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13],
  [4, 5, 6, 7, 8, 9, 10, 11, 12],
  [0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13]
];
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.run && !saved.run.edition){
    const r=saved.run;
    r.beat=originalBeats[r.scene]?.[r.beat]??0;
    r.edition=2;
  }
  // A completed earlier edition ended on the alarm in Room 306.
  if(saved?.run?.finished && saved.run.scene===12){
    saved.run.finished=false;
    saved.run.scene=13;
    saved.run.beat=0;
  }
  if(Array.isArray(saved?.memorials)&&(!saved.run||scenes[saved.run.scene]?.beats[saved.run.beat]))data=saved;
}catch{volatile=true;}
function save(){
  try{localStorage.setItem(key,JSON.stringify(data));}catch{volatile=true;}
}
// The standalone reader has its own navigation, outside the game clock.
let reading=0, since, unlock;
function scheduleReading(){
  clearTimeout(unlock);
  if(since!=null)reading-=performance.now()-since;
  since=null;
  if(reading<=0){
    panel.inert=false;
    document.removeEventListener('visibilitychange',scheduleReading);
  }else if(!document.hidden&&!$('#history').open){
    since=performance.now();
    unlock=setTimeout(scheduleReading,Math.ceil(reading));
  }
}
function readLine(words){
  since=null;
  reading=lineSeconds(words)*1000;
  panel.inert=reading>0;
  if(reading)document.addEventListener('visibilitychange',scheduleReading);
  scheduleReading();
}
$('#history').addEventListener('close',scheduleReading);
panel.addEventListener('click',e=>{
  if(panel.inert){e.preventDefault();e.stopImmediatePropagation();}
},true);
panel.addEventListener('keydown',e=>{
  if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
});
function action(label,perform,style=''){
  const button=document.createElement('button');
  button.textContent=label;
  button.className=style;
  button.onclick=perform;
  panel.append(button);
}
function show(kind,location,stamp,title,speaker,words,progress=0){
  page=kind;start=null;
  art=location;
  const s=data.run;
  const story=['story','cut','choice'].includes(kind);
  const name=story?sceneArt(s.scene,s.beat,s.flags):kind==='end'?'dawn':kind==='memorial'?'ravine':location;
  picture(name,location);
  $('main').dataset.page=kind;
  canvas.style.touchAction=kind==='cut'?'none':'auto';
  $('#menu').textContent=kind==='cover'?'Memorials':'Menu';
  $('#time').textContent=stamp;
  $('#recap').hidden=!story;
  $('#recap').textContent=story?'Read back · '+(s.scene+1)+' / '+scenes.length:'';
  $('#recap').onclick=()=>{readBack();scheduleReading()};
  $('h1').textContent=title;
  $('strong').textContent=speaker;
  $('p').textContent=words;
  const system=speaker==='Private System';
  $('main').classList.toggle('previewSystem',system);
  $('article .umbra')?.remove();
  if(system){
    $('strong').insertAdjacentHTML('beforebegin',eclipseMark());
    if(s.awake)$('strong').textContent+=' · Level '+s.level;
    $('main').scrollTop=0;
  }
  $('#progress').style.setProperty('--pct',progress+'%');
  panel.replaceChildren();
  readLine(kind==='story'?words:'');
  $('footer').textContent=volatile?'Temporary session · progress may not save':s?
    (s.scene<3?[s.mode,'Prologue']:[s.mode,'Age '+s.age,s.awake?'Eclipse · Lv '+s.level:'Dormant',s.herbs+' herbs']).join('  ·  '):'Story preview  /  Separate from campaign saves';
  const article=$('article');
  article.classList.remove('fresh');
  requestAnimationFrame(()=>article.classList.add('fresh'));
  $('section').scrollTop=0;
  window.scrollTo(0,0);
}
function cover(){
  const s=data.run;
  show('cover','cover','The Lost Forest of Magic','Eclipse',s?'Your journey':'A Pocket Realms story',
    s?s.finished?'First term · complete':scenes[s.scene].time+' · '+scenes[s.scene].title:'An exiled magician raises a child the gods cannot name. One night, the bell above their door rings for the first time.');
  if(s){
    action(s.finished?'Read the ending':'Resume',play,'primary');
    action('Start over',confirmReset);
  }else{
    action('Standard · respawn at shelter',()=>begin('Standard'),'primary');
    action('Hardcore · one life',hardcore);
  }
}
function confirmReset(){
  show('reset','home','Preview save','Begin again?','One preview slot','Starting over clears this journey and its choices. Your memorials and main game saves stay intact.');
  action('Keep this journey',cover,'primary');
  action('Clear this preview',()=>{data.run=null;save();cover();},'danger');
}
function hardcore(){
  show('warning','beast','Hardcore','One life','Permanent death','A fatal hit on a hunt ends this preview character. Only a memorial remains. No timers or missed gestures can kill you.');
  action('Choose Standard instead',()=>begin('Standard'));
  action('Begin Hardcore',()=>begin('Hardcore'),'danger');
}
function begin(mode){
  data.run={edition:2,mode,scene:0,beat:0,age:12,herbs:3,level:0,flags:{}};
  save();play();
}
function memorials(){
  show('memorial','forest','The north window','In memory','Hardcore journeys',
    data.memorials.length?'The forest remembers every name.':'No names have been carved here.');
  action('Return',cover,'primary');
  for(const item of data.memorials.slice().reverse()){
    const row=document.createElement('div');
    row.textContent='Traveler '+item.id+'  ·  Age '+item.age+'  ·  North Trail  ·  '+item.date;
    panel.append(row);
  }
}
function next(){
  const s=data.run;
  if(++s.beat===scenes[s.scene].beats.length){
    s.beat=0;s.scene++;
    if(s.scene===scenes.length){s.scene--;s.beat=scenes[s.scene].beats.length-1;s.finished=true;}
  }
  save();play();
}
function death(){
  const s=data.run;
  delete s.hunt;
  if(s.mode==='Hardcore'){
    data.memorials.push({id:data.memorials.length+1,age:s.age,date:new Date().toLocaleDateString()});
    data.run=null;save();memorials();
  }else{
    s.drop=(s.drop||0)+s.herbs;s.herbs=0;s.atShelter=true;save();play();
  }
}
// Each enemy has a fixed defense. A stronger Eclipse eventually cuts straight
// through earlier encounters. Store growth as decimal text for JSON saves.
function hunt(){
  const s=data.run,h=s.hunt;
  const strength=BigInt(s.level);
  const hp=BigInt(h.hp);
  const attack=h.round%3===1?1:2;
  const heavy=attack===2;
  const warning=s.mode==='Hardcore'?'Permanent death.':'You will drop your herbs.';
  if(hp<=0n){
    show('win','slash','The north trail','A clean cut','Level '+s.level,
      'The glassback’s armor splits. You gather two healing herbs on the way home. The old tally marks on your door have company.');
    action('Return to the cottage',()=>{delete s.hunt;save();play();},'primary');
    return;
  }
  const fatal=hp>strength && h.life<=attack;
  show('hunt','beast','The north trail  /  Round '+(h.round+1),'Glassback',
    'Your health '+h.life+'/4  ·  Armor '+h.hp,
    (h.note||'')+(heavy?'It coils for a lash. Guard to reflect 2 damage.':'It lunges low. Its bite deals 1 damage.')+
    (fatal?' An exposed cut here is fatal. '+warning:''));
  function turn(guard){
    let damage=strength;
    if(guard)damage=heavy?2n:0n;
    h.hp=String(hp-damage);
    if(BigInt(h.hp)<=0n){
      s.level=String(strength+1n);s.herbs+=2;
    }else{
      if(!guard)h.life-=attack;
      if(h.life<=0)return death();
      h.round++;
      h.note=guard?(heavy?'The lash whips back. ':'You step past its jaws. '):'Your edge takes '+strength+' armor. ';
    }
    save();play();
  }
  action('Eclipse · cut '+strength+(fatal?' · fatal':''),()=>turn(false),fatal?'danger':'primary');
  action(heavy?'Guard and reflect':'Dodge the bite',()=>turn(true));
  if(s.herbs && h.life<4)action('Use one herb · heal 2',()=>{
    s.herbs--;h.life=Math.min(4,h.life+2);h.note='';save();play();
  });
  action('Retreat to shelter',()=>{delete s.hunt;save();play();});
}
function sever(){
  if(page!=='cut')return;
  const s=data.run;
  if(!s.awake){s.awake=true;s.level=1;}
  next();
}
const questions={
  check:'Is the voice really Niko? How will you test what’s on the other side?',
  seam:'Both cuts free Niko. Which evidence do you want to keep?',
  last:'Elias reaches for you as the floor opens. What do you do?',
  keepsake:'You can carry one keepsake from the cottage. Which will you take?',
  study:'Which of Elias’s lessons will you practice through the winter?',
  rescue:'Daniel and Elena are in the path of the lash. What will you sacrifice to save them?',
  trust:'The Arlens have offered you a place in their home. What do you say?',
  answer:'Sen asks how many people can defend the town. What do you need to know?',
  record:'The mayor wants the gate shut with people still outside. Where do you leave your orders?'
};
function readBack(){
  const s=data.run;
  const book=$('#history'),pages=$('#pages');
  pages.replaceChildren();
  for(let i=0;i<=s.scene;i++){
    const scene=scenes[i];
    const entry=document.createElement('details');
    const title=document.createElement('summary');
    title.textContent=(i+1)+' · '+scene.title;
    entry.append(title);
    entry.open=i===s.scene;
    for(const [j,beat] of scene.beats.slice(0,i===s.scene?s.beat+1:undefined).entries()){
      const at=i+'.'+j;
      for(const n of s.asked?.[at]||[]){
        const [title,voice,answer]=inquiries[at][n];
        const note=document.createElement('p');
        note.textContent=title+' — '+voice+' · '+answer;
        entry.append(note);
      }
      if(beat.cut||beat.jump)continue;
      const line=document.createElement('p'),who=document.createElement('strong');
      const [voice,words]=beat.key?['Your choice',beat.options.find(([,v])=>v===s.flags[beat.key])?.[0]]:
        typeof beat==='function'?beat(s.flags):beat;
      if(!words)continue;
      who.textContent=voice;
      line.append(who,document.createTextNode(words));
      entry.append(line);
    }
    pages.append(entry);
  }
  book.showModal();
  pages.scrollTop=pages.scrollHeight;
}
function play(){
  const s=data.run;
  if(!s)return cover();
  if(s.hunt)return hunt();
  if(s.finished){
    show('end','academy','End of preview','Breakfast for six','Niko is safe',
      s.flags.seam==='hinge'?'The doorway is gone. You and Sen have twenty-nine names to trace.':'The names are gone. You and Sen still have a way back through the door.',100);
    action('Return to menu',cover,'primary');
    action('Revisit the last scene',()=>{s.finished=false;s.beat=0;save();play();});
    return;
  }
  if(s.atShelter){
    show('shelter','home','Standard  /  Respawn','Back at the cottage','A second chance',
      s.drop?'You fell on the north trail. Your pouch is caught on a root along the lower trail. The upper trail avoids the glassback’s nest.':'You fell on the north trail. You were carrying no herbs.');
    if(s.drop)action('Recover '+s.drop+' herbs and return',()=>{s.herbs+=s.drop;s.drop=0;s.atShelter=false;save();play();},'primary');
    action(s.drop?'Leave the pouch and return':'Rest at the cottage',()=>{s.atShelter=false;save();play();});
    return;
  }
  const chapter=scenes[s.scene],beat=chapter.beats[s.beat];
  const pct=100*(s.scene+s.beat/chapter.beats.length)/scenes.length;
  const frame=(voice,line,kind='story',location=chapter.art)=>show(kind,location,chapter.time,chapter.title,voice,line,pct);
  if(beat.key){
    frame('Your choice',questions[beat.key], 'choice');
    for(const [label,value] of beat.options)action(label,()=>{s.flags[beat.key]=value;next();});
  }else if(beat.jump){
    frame('Time passes when you decide',beat.jump===15?
      'Three winters of study and hunting lie ahead. The forest road will bring strangers to your door.':
      'The entrance exam begins next spring. Bring your school record and the fee.');
    action('Advance to age '+beat.jump,()=>{s.age=beat.jump;next();},'primary');
    if(beat.jump===15){
      action('Hunt a glassback · train Eclipse',()=>{
        s.hunt={life:4,hp:'7',round:0};save();play();
      });

    }
    action('Stay here for now',cover);
  }else if(beat.cut){
    if(beat.cut==='cord'){
      frame('Eclipse  /  Precision','Swipe from the lower left to the upper right to sever the binding as Niko jumps.','cut','slash');
      action('Sever the binding',sever,'primary');
    }else{
      frame('Eclipse  /  First technique','Draw a rising slash across the red lash, from bottom left to top right. You can also use the button.','cut');
      action('Cut the lash and escape',sever,'primary');
    }
  }else{
    const [voice,line]=typeof beat==='function'?beat(s.flags):beat;
    frame(voice,line,'story',s.scene===5&&s.awake?'slash':chapter.art);
    action(s.scene===scenes.length-1&&s.beat===chapter.beats.length-1?'Finish preview':'Continue',next,'primary');
  }
  const at=s.scene+'.'+s.beat;
  const topics=inquiries[at];
  if(topics){
    const list=document.createElement('details');
    const label=document.createElement('summary');
    label.textContent='Investigate · '+topics.length;
    list.append(label);
    topics.forEach(([question,voice,words],n)=>{
      const button=document.createElement('button');
      button.textContent=(s.asked?.[at]?.includes(n)?'✓ ':'')+question;
      button.onclick=()=>{
        s.asked??={};
        const asked=s.asked[at]??=[];
        if(!asked.includes(n))asked.push(n);
        save();frame(voice,words);
        action('Back to the conversation',play,'primary');
      };
      list.append(button);
    });
    panel.append(list);
  }
  if(s.drop)action('Recover pouch · '+s.drop+' herbs',()=>{s.herbs+=s.drop;s.drop=0;save();play();});
}
canvas.onpointerdown=e=>{
  if(page!=='cut'||!e.isPrimary)return;
  const box=canvas.getBoundingClientRect();
  start={id:e.pointerId,x:e.clientX,y:e.clientY,box};
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointercancel=()=>{start=null;};
canvas.onpointerup=e=>{
  if(!start||start.id!==e.pointerId)return;
  const {x,y,box}=start;start=null;
  const cx=box.left+box.width/2,cy=box.top+box.height*.53;
  if(x<cx&&y>cy&&e.clientX>cx&&e.clientY<cy&&e.clientX-x>box.width*.22&&y-e.clientY>box.height*.15)sever();
  else $('p').textContent='Sweep up from the lower left to the upper right. You can try again safely.';
};
$('#menu').onclick=()=>page==='cover'?memorials():cover();
window.render_game_to_text=()=>JSON.stringify({page,art,...data.run,memorials:data.memorials.length});
window.advanceTime=()=>{}; // All transitions are player-paced.
cover();
