// node tools/eclipse-lines.mjs — no Eclipse line can be skipped before it has been read.
import assert from 'node:assert/strict';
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

console.log('Eclipse pages, inserts, the chronicle and talk hold each line until it is read');
