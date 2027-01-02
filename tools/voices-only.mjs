// node tools/voices-only.mjs — what stays readable while a take plays in Voices Only.
// Runs the real voice player and forest.js's speak() on stand-in nodes. No audio is decoded.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const node=(textContent='')=>{
  const names=new Set();
  let text=textContent,parts=null;
  return {names,
    classList:{add:n=>names.add(n),remove:n=>names.delete(n),toggle:(n,on)=>on?names.add(n):names.delete(n)},
    get textContent(){return parts?parts.map(p=>p.textContent??p).join(''):text},
    set textContent(v){text=v;parts=null},
    get parts(){return parts??[text]},
    replaceChildren(...next){parts=next},
    querySelector:()=>null,
    querySelectorAll:()=>(parts??[]).filter(p=>typeof p!=='string')};
};
const frames=[];
globalThis.requestAnimationFrame=fn=>frames.push(fn);
globalThis.document={hidden:false,addEventListener(){},createElement:()=>node(),getElementById:()=>null,querySelector:()=>null};
globalThis.window??=globalThis;
globalThis.matchMedia??=()=>({matches:false,addEventListener(){}});
const {createVoice,pageReader}=await import('../js/eclipse/voice.js');
const {seasonStop,seasonLine}=await import('../js/eclipse/seasons.js');
const {chooseResponse}=await import('../js/eclipse/cellar.js');
const {interact}=await import('../js/eclipse/household.js');

let loaded=null,sound=true;
// A fresh player for each page, so a cached take still shows as loaded.
let player;
const fresh=()=>player=createVoice(()=>sound?{ctx:{state:'running',currentTime:0},bus:{}}:null,
  url=>{loaded=url.pathname.split('/sounds/voice/cast/')[1];return new Promise(()=>{})});
const spoken=part=>typeof part!=='string'&&part.names.has('voiceSpoken');
// Every word outside the quotation stays on screen, and the speech alone is veiled.
function check(line,text,stem,directions){
  assert.equal(loaded,stem&&stem+'.mp3',text);
  assert.equal(line.textContent,text,'no words are lost');
  const readable=line.parts.filter(p=>!spoken(p)).map(p=>p.textContent??p).join('');
  assert(!line.names.has('voiceSpoken'),text);
  for(const words of directions)assert(readable.includes(words),'hidden direction: '+words);
  if(stem)assert.deepEqual(line.parts.filter(spoken).map(p=>p.textContent),text.match(/“[^”]+”/g));
  else assert(!line.parts.some(spoken),text);
}

/* ---------- resident subtitles ---------- */
function subtitle(speaker,text){
  const line=node(text);
  const row={...node(),isConnected:true,querySelector:q=>q==='span'?line:null};
  loaded=null;fresh();
  return {line,row,clip:player.subtitle(speaker,text,row)};
}
const house={mem:{},time:0,people:[{name:'Elias'}]};
interact({house},{},{job:'firstPull'});
assert.equal(house.speaker,'Elias');
let shown=subtitle(house.speaker,house.text);
check(shown.line,house.text,'meadow-2074',['One pull means wait.','Two means safe.','Give it one more tug.']);
shown.clip.stop();
const [who,wedge]=chooseResponse({mem:{}},{dawn:{}},'help');
shown=subtitle(who,wedge);
check(shown.line,wedge,'meadow-2136',['Red thread’s on the desk.']);
shown.clip.stop();
for(const choice of ['warn','search','freeze']){
  const [speaker,text]=chooseResponse({mem:{}},{dawn:{}},choice);
  shown=subtitle(speaker,text);
  assert(shown.clip);
  if(choice==='search'){
    assert.equal(loaded,'cellar-pin.mp3');
    assert(spoken(shown.line));
  }else if(choice==='warn')check(shown.line,text,'cellar-scarf',['Elena winds her scarf around your knee.']);
  else check(shown.line,text,'cellar-mitten',['Lily slips her mitten over your hand.','She takes the first step with you.']);
  shown.clip.stop();
  sound=false;shown=subtitle(speaker,text);
  assert(!shown.clip);check(shown.line,text,null,[text]);sound=true;
}
// Finish a take so its veil stays, then reuse the same row while muted.
const ctx={state:'running',currentTime:0,decodeAudioData:async()=>({duration:1}),
  createBufferSource(){return source={connect(){},disconnect(){},start(){},stop(){}}}};
let source,on=true;
const finishing=createVoice(()=>on?{ctx,bus:{}}:null,async()=>({ok:true,arrayBuffer:async()=>null}));
const line=node(wedge),row={...node(),isConnected:true,querySelector:q=>q==='span'?line:null};
finishing.subtitle(who,wedge,row);
for(let i=0;i<8;i++)await null;
for(const fn of frames.splice(0))fn();
ctx.currentTime=.5;
for(const fn of frames.splice(0))fn();
source.onended();
assert(line.parts.some(spoken),'a heard quotation stays veiled');
on=false;
finishing.subtitle(who,wedge,row);
assert(!line.parts.some(spoken),'muted speech must be readable again');

/* ---------- story pages ---------- */
const forest=readFileSync(new URL('../js/eclipse/forest.js',import.meta.url),'utf8');
const speakSource=forest.slice(forest.indexOf('  function speak('),forest.indexOf('  function button('));
assert(speakSource.includes('quotesOnly'));
function page(heading,text){
  const p=node(text),nodes={h2:node(heading),p},d={},gate={};
  const speak=new Function('d','el','part','sceneVoice','pageReader','gate','unheld','trail','pitcherQuestion','awakeningThought',
    speakSource+'return speak;')(d,k=>nodes[k],{},()=>player,pageReader,gate,()=>false,[0,0,0,0,0,0,0,0,0,0,0,0,{lines:[0,[]]}],'','');
  loaded=null;fresh();
  speak();
  assert.equal(nodes.h2.textContent,heading,'the title is kept');
  d.voiceLine?.stop();
  assert(!p.parts.some(spoken),'a cut page shows its words again');
  speak();
  return {p,stop:()=>d.voiceLine?.stop()};
}
function story(row,stem,directions){
  const [,heading,text]=row,shown=page(heading,text);
  check(shown.p,text,stem,directions);
  shown.stop();
}
const school=(step,seen={},dawn={})=>seasonStop({seasons:true,step,seen,dawn,cuts:2}).lines;
story(school(14)[0],'meadow-2124',['branch springs back','stand to one side','You draw your blade.']);
story(school(14,{handle:'pair'})[0],'meadow-2124',['branch springs back','Stand to one side.']);
story(school(14,{handle:'wrap'})[0],'meadow-2124',['bent branch','Stand to one side when you cut.']);
story(school(14)[2],'meadow-2123',['try to open your hand']);
story(school(14,{bench:'rest',brace:true,shaving:true})[1],'meadow-461',['sixteenth birthday','half her desk']);
story(school(16,{fever:'watch',remedy:'third'})[1],'meadow-503',['hits you on the ear']);
for(const homework of [undefined,'six','seven'])
  for(const [lessons,shaving,tip] of [[{pear:1},false,'curl of pear skin'],[{pear:2},false,'Ease the edge back'],
    [{},true,'stop at the seam'],[{},false,'stop at the knot']])
    story(seasonLine({seasons:true,step:15,line:1,seen:{homework,shaving},dawn:{lessons}}),'meadow-232',
      [tip,'Cut both red ribbons. Leave the blue knot intact.']);
story(seasonLine({seasons:true,step:16,line:0,seen:{span:'28'},dawn:{}}),'meadow-492',['measuring the far end']);
// Still unrecorded: the whole page stays as written.
for(const [step,line] of [[14,2],[17,0],[17,1]]){
  const row=seasonLine({seasons:true,step,line,seen:{fever:'watch'}});
  story(row,null,[row[2]]);
}
console.log('Voices Only keeps directions readable on voiced and unvoiced lines');
