import {scenes} from './script.js';
import {gallery,sceneArt} from './gallery.js';

const $=selector=>document.querySelector(selector);
const canvas=$('canvas'), panel=$('#actions');
const picture=gallery(canvas);
const key='pocketrealms.eclipse.preview.v1';
let data={run:null,memorials:[]}, page='cover', art='', start, volatile=false;
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved?.memorials)&&(!saved.run||scenes[saved.run.scene]?.beats[saved.run.beat]))data=saved;
}catch{volatile=true;}
function save(){
  try{localStorage.setItem(key,JSON.stringify(data));}catch{volatile=true;}
}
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
  const name=story?sceneArt(s.scene,s.beat):kind==='end'?'door':kind==='memorial'?'ravine':location;
  picture(name,location);
  $('main').dataset.page=kind;
  canvas.style.touchAction=kind==='cut'?'none':'auto';
  $('#menu').textContent=kind==='cover'?'Memorials':'Menu';
  $('#time').textContent=stamp;
  $('h1').textContent=title;
  $('strong').textContent=speaker;
  $('p').textContent=words;
  $('#progress').style.setProperty('--pct',progress+'%');
  panel.replaceChildren();
  $('footer').textContent=volatile?'Temporary session · progress may not save':s?
    [s.mode,'Age '+s.age,s.awake?'Eclipse · Lv '+s.level:'Dormant',s.herbs+' herbs'].join('  ·  '):'Story preview  /  Separate from campaign saves';
  const article=$('article');
  article.classList.remove('fresh');
  requestAnimationFrame(()=>article.classList.add('fresh'));
  window.scrollTo(0,0);
}
function cover(){
  const s=data.run;
  show('cover','cover','The Lost Forest of Magic','Eclipse',s?'Your journey':'A Pocket Realms story',
    s?s.finished?'First term · complete':scenes[s.scene].title:'An exiled magician raises a child the gods cannot name. Six years separate a cottage door from the gates of Aetheris.');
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
  data.run={mode,scene:0,beat:0,age:12,herbs:3,level:0,flags:{}};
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
  s.awake=true;s.level=1;next();
}
function play(){
  const s=data.run;
  if(!s)return cover();
  if(s.hunt)return hunt();
  if(s.finished){
    show('end','academy','End of preview','First term','Scholarship earned',
      'Your key opens room 306. The floor plan ends at 305. The rest of the college story is still being written.',100);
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
    frame('Your choice','', 'choice');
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
    frame('Eclipse  /  First technique','Draw a rising slash across the red lash, from bottom left to top right. You can also use the button.','cut');
    action('Cut the lash and escape',sever,'primary');
  }else{
    const [voice,line]=typeof beat==='function'?beat(s.flags):beat;
    frame(voice,line,'story',s.scene===5&&s.awake?'slash':chapter.art);
    action(s.scene===scenes.length-1&&s.beat===chapter.beats.length-1?'Finish preview':'Continue',next,'primary');
    if(s.scene<3)action('Skip history · start at 12',()=>{s.scene=3;s.beat=0;save();play();});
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
  else $('p').textContent='Start below the left end of the lash and sweep up to the right. You can try again safely.';
};
$('#menu').onclick=()=>page==='cover'?memorials():cover();
window.render_game_to_text=()=>JSON.stringify({page,art,...data.run,memorials:data.memorials.length});
window.advanceTime=()=>{}; // All transitions are player-paced.
cover();
