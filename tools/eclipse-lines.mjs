// node tools/eclipse-lines.mjs — no Eclipse line can be skipped before it has been read.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {lineSeconds} from '../js/line-time.js';
import {fakeFrames,pass,read} from './read-time.mjs';

function node(tag='div'){
  const kids=[],found={},listeners={},attributes={};
  let text='';
  const el={tag,kids,listeners,attributes,style:{setProperty(){}},dataset:{},disabled:false,hidden:false,open:false,isConnected:true,
    classList:{add(){},remove(){},toggle(){},contains:()=>false},
    get textContent(){return text},set textContent(v){text=v;if(!v)kids.length=0},
    set innerHTML(html){
      for(const key of Object.keys(found))delete found[key];
      if(tag!=='p')return;
      kids.length=0;kids.push(...[...html.matchAll(/<span>(.*?)<\/span>/g)].map(m=>Object.assign(node('span'),{textContent:m[1]})));
      text=kids.map(k=>k.textContent).join(' ');
    },
    get children(){return kids},get childElementCount(){return kids.length},get firstChild(){return kids[0]},
    querySelector(q){
      if(q==='footer button')return this.querySelector('footer').kids[0];
      return found[q]??=node(q==='p'?'p':q.startsWith('.ch-next')||q==='button'?'button':'div');
    },
    querySelectorAll(q){
      if(q==='button')return kids;
      const holder=q.split(' ')[0];
      return /^(footer|section) button$/.test(q)?this.querySelector(holder).kids:[];
    },
    append(...x){kids.push(...x)},appendChild(x){kids.push(x)},replaceChildren(...x){kids.splice(0,kids.length,...x)},replaceWith(){},
    contains:x=>!!x,matches:()=>false,closest:()=>null,focus(){},scrollTop:0,hasChildNodes:()=>kids.length>0,
    setAttribute(k,v){attributes[k]=v},getAttribute:k=>attributes[k]??null,removeAttribute(k){delete attributes[k]},
    addEventListener(type,fn){(listeners[type]??=[]).push(fn)},remove(){this.isConnected=false},
    showModal(){this.open=true},close(){this.open=false;this.onclose?.();for(const fn of listeners.close||[])fn()}};
  return el;
}
let dialog;
globalThis.document={hidden:false,activeElement:null,createElement:node,getElementById:()=>null,querySelector:()=>null,
  body:{...node(),append:x=>dialog=x,appendChild:x=>dialog=x},addEventListener(){},removeEventListener(){}};
globalThis.window=globalThis;
globalThis.Image=class{decode(){return new Promise(()=>{})}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
fakeFrames();
const event={stopPropagation(){},preventDefault(){},target:{closest:()=>null}};
const click=b=>b.onclick?.(event);

const {forestScene}=await import('../js/eclipse/forest.js');
const {insert,currentInsert}=await import('../js/eclipse/insert.js');
const {openIntro,INTRO_LINES}=await import('../js/eclipse/intro.js');
const {openConversation}=await import('../js/eclipse/conversations.js');

// A story page: early presses and time spent hidden do not count.
const long='One two three four five six seven eight nine ten. Eleven twelve thirteen.';
const need=lineSeconds(long);
let done=0,state={step:-1,age:12,line:0};
forestScene(state,()=>done++,()=>{},{lines:[['bank','Title',long],['bank','Title','Next.']]});
let next=()=>dialog.querySelector('footer').kids[0];
const page=dialog;
assert(next().disabled);click(next());assert.equal(state.line,0);
document.hidden=true;pass(30);click(next());assert.equal(state.line,0,'hidden time is not reading time');
document.hidden=false;pass(need-.2);assert(next().disabled);click(next());assert.equal(state.line,0);
pass(.4);assert(!next().disabled);click(next());assert.equal(state.line,1);
assert(next().disabled,'the next page starts its own wait');click(next());assert.equal(done,0);
read();click(next());assert.equal(done,1);assert.equal(page.open,false);

// The hand and invitation start new spoken lines. A shortcut here would
// remove those lines entirely, even after the prompt was read.
for(const deed of ['palm','invite']){
  const part={id:'test',lines:[['bank','Elias','The path.']],deeds:{0:deed}};
  let completed=0;
  forestScene({step:-1,age:8,line:0},()=>completed++,()=>{},part,1,false);
  assert.equal(dialog.querySelector('footer').kids.length,1);
  read();click(next());assert(next().disabled);
  if(deed==='palm'){
    assert.match(dialog.querySelector('p').textContent,/river/);
    pass(4.1);
    assert.match(dialog.querySelector('p').textContent,/stranger home/);
    assert(next().disabled);
  }
  click(next());assert.equal(completed,0);
  read();click(next());assert.equal(completed,1);
}

// A one-line shot with its own timer still waits for the words.
done=0;
forestScene({step:-1,age:12,line:0},()=>done++,()=>{},{lines:[['bank','Title',long]],seconds:.5});
pass(need-.3);assert.equal(done,0);pass(.6);assert.equal(done,1);

// A recorded line holds the choices past reading time, and closing stops it.
let speaking=true,stopped=0,asked;
forestScene({step:-1,age:7,line:0},()=>done++,()=>{},{id:'child',lines:[['bank','Elias','Yes.']],choices:[['a','One'],['b','Two']],
  voice:{play:(who,words)=>{asked=[who,words];return {held:()=>speaking,stop:()=>stopped++}}}});
done=0;pass(20);assert.deepEqual(asked,['Elias','Yes.']);
assert(dialog.querySelector('footer').kids.every(b=>b.disabled));click(next());assert.equal(done,0);
speaking=false;pass(.1);click(next());assert.equal(done,1);assert(stopped>0);

// The real player inside the real dialogue.
{
  const {createVoice,VOICE_LINES}=await import('../js/eclipse/voice.js');
  const sources=[];let clock=0;
  const ctx={state:'running',get currentTime(){return clock=performance.now()/1000},decodeAudioData:async()=>({duration:60}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
  const voice=createVoice(()=>({ctx,bus:{}}),async()=>({ok:true,arrayBuffer:async()=>null}));
  const loaded=async()=>{for(let i=0;i<8;i++)await null;pass(.1)};
  const row=['bank','Elias',VOICE_LINES.mine];

  // A timed single reply advances only after the recording ends.
  done=0;forestScene({step:-1,age:7,line:0},()=>done++,()=>{},{id:'child',lines:[row],seconds:.5,voice});
  await loaded();pass(20);assert.equal(done,0);
  sources.at(-1).onended();pass(.2);assert.equal(done,1);

  // Closing the dialogue mid-speech cancels it and completes nothing.
  forestScene({step:-1,age:7,line:0},()=>done++,()=>{},{id:'child',lines:[row],voice});
  await loaded();dialog.close();
  assert(sources.at(-1).stopped);pass(10);assert.equal(done,1);

  // Save and resume: only the line number is stored, and the line replays.
  const stored=[],part={id:'child',lines:[['bank','You','Ready.'],row],voice};
  let page={step:-1,age:7,line:0};
  const open=()=>forestScene(page,()=>done++,()=>stored.push({...page}),part);
  open();read();click(next());await loaded();
  assert.deepEqual(stored,[{step:-1,age:7,line:1}]);
  const first=sources.at(-1);dialog.close();page={...stored[0]};open();await loaded();
  assert(first.stopped);assert.notEqual(sources.at(-1),first);assert(next().disabled);
  assert.deepEqual(page,stored[0]);
  sources.at(-1).onended();read();click(next());assert.equal(done,2);

  // A gesture page has no recording and keeps its own timing.
  const before=sources.length;
  forestScene({step:-1,age:7,line:0},()=>done++,()=>{},{id:'child',lines:[['bank','Elias','The path.']],deeds:{0:'palm'},voice});
  read();click(next());pass(4.1);click(next());
  read();assert.equal(sources.length,before);dialog.close();
}

// An insert shows every line for its reading time, however short the picture.
const lines=[long,long+' Again.','Short end.'];
let answer;
insert('rope','Title',lines,v=>answer=v,{cues:[],duration:.3,answers:[['One','one'],['Two','two']]});
const shot=dialog,caption=shot.querySelector('p'),foot=shot.querySelector('footer');
const seen=[];
for(let i=0;i<600&&foot.kids[0].textContent==='Skip';i++){
  if(seen.at(-1)?.[0]!==caption.textContent)seen.push([caption.textContent,0]);
  click(foot.kids[0]);
  assert(currentInsert(),'Skip cannot pass an unread line');
  pass(.05);seen.at(-1)[1]+=.05;
  if(caption.textContent===lines.at(-1)&&!foot.kids[0].disabled)break;
}
assert.deepEqual(seen.map(s=>s[0]),lines);
for(const [line,time] of seen)assert(time>=lineSeconds(line)-.11,line+' held '+time);
read();assert.deepEqual(foot.kids.map(b=>b.textContent),['One','Two']);
click(foot.kids[1]);assert.equal(answer,'two');

// A shot resumed at its end still holds the answers for its last line.
answer=undefined;
insert('rope','Title',[long],v=>answer=v,{cues:[],atEnd:true});
const resumed=dialog.querySelector('footer').kids[0];
assert(resumed.disabled);click(resumed);assert.equal(answer,undefined);
read();click(resumed);assert(!currentInsert());

// A first telling has no Skip or Escape. A page already read turns freely.
openIntro(()=>{});
let book=dialog;
const more=book.querySelector('.ch-next'),text=book.querySelector('p');
const press=key=>book.listeners.keydown[0]({key,repeat:false,target:{closest:()=>null},preventDefault(){},stopPropagation(){}});
press('Enter');press('Enter');press('Escape');click(more);click(more);
assert.equal(text.textContent,INTRO_LINES[0]);
assert.equal(more.attributes['aria-disabled'],'true');
read();assert.equal(more.attributes['aria-disabled'],'false');
press('Enter');assert.equal(text.textContent,INTRO_LINES[1]);
press('ArrowLeft');assert.equal(text.textContent,INTRO_LINES[1]);
read();press('ArrowLeft');assert.equal(text.textContent,INTRO_LINES[0]);
press('Enter');assert.equal(text.textContent,INTRO_LINES[1],'re-reading does not wait again');
press('Enter');press('Enter');assert.equal(text.textContent,INTRO_LINES[2]);

// Talk: neither a reply nor Leave nor Escape cuts a line short.
const save={};
openConversation(save,'Elias',null,()=>{},()=>{});
const talk=dialog,leave=talk.querySelector('button'),replies=()=>talk.querySelector('section').kids;
const first=talk.querySelector('p').textContent;
assert(leave.disabled&&replies().every(b=>b.disabled));
click(replies()[0]);click(leave);talk.oncancel(event);
assert(talk.open);assert.equal(talk.querySelector('p').textContent,first);
read();assert(!leave.disabled&&replies().every(b=>!b.disabled));
click(replies()[0]);assert.notEqual(talk.querySelector('p').textContent,first);
assert(leave.disabled);
read();click(leave);assert.equal(talk.open,false);

// Supplied cast recordings on later pages, with fixture cues and no real files.
const folder=mkdtempSync(join(tmpdir(),'cast-')),inventory=join(folder,'lines.json');
assert.equal(spawnSync(process.execPath,['tools/cast-lines.mjs',inventory]).status,0);
{
  const {createVoice,setSceneVoice}=await import('../js/eclipse/voice.js');
  const sources=[],urls=[];
  const ctx={state:'running',get currentTime(){return performance.now()/1000},decodeAudioData:async()=>({duration:60}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){},stop(){s.stopped=true}};sources.push(s);return s}};
  const cue=(speaker,text,avatar)=>({speaker,text,...(avatar?{avatar}:{})});
  const cues={mine_3:cue('You','I got in.',3),mine_4:cue('You','I got in.',4),sen:cue('Examiner Sen','Pens down.'),
    hand:cue('Elias','“In you go, stranger.”'),boy:cue('You','“In you go, stranger.”',3),
    one:cue('Leo','“East!”'),two:cue('Leo','“West!”'),
    plain:{...cue('Leo','Leo points east. East, then.'),first:'Narrator',breaks:[[2,'East,','Leo']]}};
  let avatar=3;
  setSceneVoice(createVoice(()=>({ctx,bus:{}}),async url=>{urls.push(url.pathname.split('/sounds/voice/')[1]);return {ok:true,arrayBuffer:async()=>null}},
    {hero:()=>avatar,cues}).scope());
  const loaded=async()=>{for(let i=0;i<8;i++)await null;pass(.1)};
  const finish=()=>{sources.at(-1).onended();pass(.2)};
  const later={id:'later',lines:[['door','You','I got in.'],['exam','Aetheris · Examiner Sen','Pens down.']]};

  // Save and resume on a later page: the chosen hero's file, then the examiner's.
  const state={step:12,age:15,line:0},stored=[];let ended=0;
  const open=()=>forestScene(state,()=>ended++,()=>stored.push(state.line),later,avatar);
  open();await loaded();read();
  assert(next().disabled,'held for the recording');click(next());assert.equal(state.line,0);
  finish();click(next());await loaded();
  assert.deepEqual(urls,['cast/mine_3.mp3','cast/sen.mp3']);assert.deepEqual(stored,[1]);
  const cut=sources.at(-1);dialog.close();assert(cut.stopped);
  open();await loaded();assert.equal(state.line,1);assert.equal(sources.length,3);
  finish();read();click(next());assert.equal(ended,1);

  // A gesture swaps the words and the speaker: the heading says Elias, the boy speaks.
  const before=urls.length;
  forestScene({step:-1,age:8,line:0},()=>{},()=>{},{id:'test',lines:[['home','Elias','The path.']],deeds:{0:'invite'}},avatar);
  await loaded();assert.equal(urls.length,before);
  read();click(next());await loaded();assert.equal(urls.at(-1),'cast/boy.mp3');
  dialog.close();assert(sources.at(-1).stopped);

  // Prop shots wait for each recording, so no caption is replaced or skipped.
  let done=false;
  insert('bells','Leo',['“East!”','“West!”'],()=>done=true,{speaker:'Leo',cues:[],duration:.3});
  const shot=dialog,caption=shot.querySelector('p'),button=shot.querySelector('footer').kids[0];
  await loaded();pass(20);assert.equal(caption.textContent,'“East!”');assert(button.disabled);
  finish();assert.equal(caption.textContent,'“West!”');
  await loaded();pass(20);assert(button.textContent==='Skip'&&button.disabled);
  finish();read();click(shot.querySelector('footer').kids[0]);assert(done);
  assert.deepEqual(urls.slice(-2),['cast/one.mp3','cast/two.mp3']);
  // A mixed cue plays on a prop even with no quotation marks or narrator take.
  insert('bells','Leo',['Leo points east. East, then.'],()=>{},{speaker:'Leo',cues:[],duration:.3});
  const plain=dialog,who=plain.querySelector('b');
  await loaded();assert.equal(urls.at(-1),'cast/plain.mp3');assert.equal(who.textContent,'Narrator');
  pass(2);assert.equal(who.textContent,'Leo');
  finish();assert.equal(who.textContent,'');plain.close();pass(.2);
  const endedCount=sources.length;
  done=false;
  insert('bells','Leo',['“East!”','“West!”'],()=>done=true,{speaker:'Leo',atEnd:true,cues:[]});
  await loaded();read();
  assert.equal(dialog.querySelector('p').textContent,'“West!”');
  assert.equal(sources.length,endedCount,'a restored choice must not speak again');
  click(dialog.querySelector('footer').kids[0]);assert(done);

  // The lamp's third strike must wait for its own reading.
  const sparks=[],flint=['The first spark misses. The second catches on the edge of the wick.',
    'A third. You shelter the flame until you can see the road again.'];
  insert('tinder','Elias · The wayside lamp',flint,()=>{},{
    sound:key=>sparks.push(key),cues:[[.74,'first'],[1.69,'second'],[2.64,'third']]});
  await loaded();pass(1);
  assert.deepEqual(sparks,['first']);
  pass(6);
  assert.deepEqual(sparks,['first','second']);
  assert.equal(dialog.querySelector('p').textContent,flint[0]);
  assert.equal(urls.at(-1),'narrator/story-645.mp3');
  finish();await loaded();pass(.55);
  assert.equal(dialog.querySelector('p').textContent,flint[1]);
  assert.deepEqual(sparks,['first','second','third']);
  assert.equal(urls.at(-1),'narrator/story-646.mp3');
  pass(7);finish();click(dialog.querySelector('footer').kids[0]);

  // The real measuring lesson: the middle page is paired with the selected child.
  const {GAMES}=await import('../js/eclipse/childhood.js');
  const measured=['“Spread your hand. From your thumb to your little finger is one span. Tie a knot there, then measure again.”',
    '“Close your eyes.” You count the knots with your thumb. “Three.”','“Good. Now you can measure in the dark.”'];
  const said=[];
  setSceneVoice({play:(speaker,text)=>{said.push([speaker,text]);return {held:()=>false,stop(){}}}});
  GAMES.measure({sfx(){}},()=>{});
  for(let i=0;i<60;i++)pass(1);
  assert.deepEqual(said,[['Elias',measured[0]],['You',measured[1]],['Elias',measured[2]]]);
  dialog.querySelector('footer').kids[0].onclick(event);

  // Farewell captions swap both words and speaker, and the list has each one.
  const list=JSON.parse(readFileSync(inventory,'utf8')).lines;
  const listed=(speaker,text)=>list.some(row=>row.text===text&&(!row.speaker||row.speaker===speaker));
  for(const sillReply of [true,false]){
    const heard=[];
    forestScene({step:2,line:0,age:12,response:'door',dawn:{sillReply,sillKnocks:2}},()=>{},()=>{},
      {id:'farewell',lines:[['door','Elias',''],['door','Elias',''],['door','Elias','']],
        voice:{play:(speaker,text)=>{heard.push([speaker,text]);return {held:()=>false,stop(){}}}}});
    for(let page=0;page<2;page++){for(let i=0;i<20;i++)pass(1);}
    dialog.close();
    for(const words of ['Go on. I’ve got the door.','Elias?'])
      assert(heard.some(([,text])=>text===words),words+' was not reached');
    for(const [speaker,text] of heard.filter(row=>row[1]))assert(listed(speaker,text),'not listed: '+speaker+' '+text);
  }
  // These sentences are assembled at runtime. Exercise the actual final page,
  // including a morning when both the orange peel and the wick are remembered.
  const {NARRATOR_CUES}=await import('../js/eclipse/narrator-cues.js');
  for(const [key,step,line,seen={},household={}] of [
    ['branch-wick',1,0,{snare:'free'}],['branch-frost',1,0],['branch-birches',3,1,{}, {response:'help'}],
    ['branch-shadow',3,1],['marks-wrist',3,0,{farewell:'wrist'}],['marks-flare',3,0,{farewell:'wick'}],
    ['branch-flame',5,0,{farewell:'wick'}],['branch-orange',5,0,{}, {peel:3}],
    ['branch-orange-flame',5,0,{farewell:'wick'},{peel:3}]
  ]){
    said.length=0;
    forestScene({step,line,age:12,campaign:true,edition:1,seen,household},()=>{},()=>{});
    assert.deepEqual(said[0],['Narrator',NARRATOR_CUES[key].text],key);
    dialog.close();
  }
  setSceneVoice(null);
}
rmSync(folder,{recursive:true});
console.log('Eclipse pages, inserts, the chronicle and talk hold each line until it is read');
