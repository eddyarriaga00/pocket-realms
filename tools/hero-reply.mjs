// The hero says a spoken choice before anyone answers. node tools/hero-reply.mjs
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {fakeFrames,pass} from './read-time.mjs';

function node(tag='div'){
  const kids=[],found={},attrs={},classes=new Set();
  return {tag,kids,found,style:{},dataset:{},textContent:'',innerHTML:'',isConnected:true,hidden:false,disabled:false,open:false,
    classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),
      toggle:(c,on=!classes.has(c))=>on?classes.add(c):classes.delete(c)},
    get children(){return kids},get childElementCount(){return kids.length},get firstChild(){return kids[0]},
    querySelector(q){return q==='footer button'?this.querySelector('footer').kids[0]:found[q]??=node()},
    querySelectorAll(q){
      if(q==='footer button')return this.querySelector('footer').kids;
      if(q==='section button')return this.querySelector('section').kids;
      return q==='button'?kids:[];
    },
    contains(x){return kids.includes(x)||Object.values(found).some(y=>y===x||y.contains(x))},
    append:(...x)=>kids.push(...x),replaceChildren:(...x)=>kids.splice(0,kids.length,...x),
    getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute(){},replaceWith(){},
    insertAdjacentHTML(where,html){this.added=html},addEventListener(type,fn){this['on'+type]??=fn},
    focus(){},matches:()=>false,remove(){this.isConnected=false},
    showModal(){this.open=true},close(){if(!this.open)return;this.open=false;this.onclose?.()}};
}
let top;
globalThis.document={hidden:false,body:{...node(),append:x=>top=x,appendChild:x=>top=x},createElement:node,
  querySelector:()=>null,getElementById:()=>null,addEventListener(){},removeEventListener(){}};
globalThis.window=globalThis;
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.Image=function(){return node('img')};
fakeFrames();

const {HERO_LINES,replyLine,sayReply,replyMotion,spokenReply,choiceLabel,replyAction}=await import('../js/eclipse/hero-reply.js');
const {createVoice,setSceneVoice}=await import('../js/eclipse/voice.js');

// A recording that lasts until the test ends it.
let takes=[];
const voice={play(speaker,text){
  const take={speaker,text,live:true,stopped:0,held:()=>take.live&&!take.stopped,stop(){take.stopped++}};
  takes.push(take);return take;
}};
setSceneVoice(voice);
const hero=()=>takes.findLast(t=>t.speaker==='You');

/* ---------- the shared wait ---------- */
let count=0,alive=true;
const say=(more={})=>sayReply('You gave me a home.',{alive:()=>alive,done:()=>count++,voice,...more});
say();pass(30);assert.equal(count,0,'waits for the recording');
hero().live=false;pass(.1);assert.equal(count,1);
pass(30);assert.equal(count,1,'once only');
say({voice:null});pass(.5);assert.equal(count,1,'muted or missing audio still leaves reading time');
pass(2);assert.equal(count,2);
say({voice:null});document.hidden=true;pass(30);assert.equal(count,2,'time away does not count');
document.hidden=false;pass(3);assert.equal(count,3);
say();alive=false;pass(.1);assert.equal(hero().stopped,1);
alive=true;hero().live=false;pass(30);assert.equal(count,3,'a closed page never commits');
say().cancel();pass(30);assert.equal(count,3);
const ticked=say({manual:true,voice:null});pass(30);assert.equal(count,3,'the game clock drives manual replies');
for(let i=0;i<60;i++)ticked.tick(.05);
assert.equal(count,4);
assert.equal(replyMotion(),null);
const first=say({manual:true,voice:null}),next=say({manual:true,voice:null});
first.cancel();
assert.equal(replyMotion()?.speaker,'You');
assert.equal(replyMotion()?.level,undefined,'a caption uses the unrecorded talking rhythm');
next.cancel();
assert.equal(replyMotion(),null);
// A recording that never arrives still leaves the hero the speaking turn.
const take={time:0,live:true,held:()=>take.live,stop(){}};
const failing=say({manual:true,voice:{play:()=>take}});
assert.equal(replyMotion(),null,'the recording drives the body');
take.time=null;take.live=false;
assert.equal(replyMotion()?.speaker,'You','caption fallback keeps talking');
failing.cancel();assert.equal(replyMotion(),null);

// Audio stops after reading time while the app is away: still nothing commits.
say();pass(3);document.hidden=true;hero().live=false;pass(30);assert.equal(count,4);
document.hidden=false;pass(.1);assert.equal(count,5);

// Muting mid-line with the real player keeps the rest of the reading time.
{
  let on=true,stopped=0;
  const ctx={state:'running',get currentTime(){return performance.now()/1000},decodeAudioData:async()=>({duration:60}),
    createBufferSource:()=>({connect(){},disconnect(){},start(){},stop(){stopped++}})};
  const player=createVoice(()=>on?{ctx,bus:{}}:null,async()=>({ok:true,arrayBuffer:async()=>null}),
    {hero:()=>1,cues:{mine:{speaker:'You',avatar:1,text:'You gave me a home.'}}}).scope();
  for(const manual of [false,true]){
    on=true;stopped=0;let done=0;
    const reply=sayReply('You gave me a home.',{alive:()=>true,done:()=>done++,voice:player,manual});
    const run=s=>{for(let i=0;i<s*20;i++){pass(.05);if(manual)reply.tick(.05)}};
    for(let i=0;i<8;i++)await null;run(.3);
    document.hidden=true;run(30);assert.equal(done,0);document.hidden=false;
    on=false;run(.3);assert.equal(stopped,1);assert.equal(done,0,'mute is not a skip');
    run(3);assert.equal(done,1);run(3);assert.equal(done,1);
  }
}

/* ---------- labels and portrait routing ---------- */
const sources=['js/eclipse/seasons.js','js/eclipse/forest.js','js/eclipse/childhood.js','js/eclipse/exam.js','js/eclipse/settlement.js',
  'js/eclipse/years.js','js/eclipse/conversations.js','js/eclipse/ward-memory.js','js/convo.js','js/game.js']
  .map(p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')).join('\n');
const choices=new Set(Object.values(HERO_LINES).flat());
const names=new Map([['Pip. For his song.','Pip · for his song'],['Thimble. For his size.','Thimble · for his size']]);
for(const line of choices){
  const label=names.get(line)??line;
  assert.ok(sources.includes(label),'no such choice: '+label);
  assert.equal(replyLine(label),line);
}
const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
const recorded=new Set();
for(const [key,cue] of Object.entries(CAST_CUES)){
  if(cue.route!=='hero-reply')continue;
  assert.ok([...choices].some(label=>spokenReply(label,cue.avatar)===cue.text),key);
  assert.equal(cue.speaker,'You');
  assert.equal(+key.split('-')[1],cue.avatar);
  const id=cue.avatar+' '+cue.text;
  assert(!recorded.has(id),id);
  recorded.add(id);
}
for(const avatar of [1,2,3,4,5,6])for(const label of HERO_LINES.fireside)assert(recorded.has(avatar+' '+label),label);
for(const label of ['Goodbye','Continue','Tell a joke about it','Drop the span','Mark trail','Another time','Pay his debt · 40 mon'])
  assert.equal(replyLine(label),null,label);
for(const avatar of [1,6]){
  const paths=[];
  const player=createVoice(()=>({ctx:{state:'running'},bus:{}}),async url=>{paths.push(url.pathname.split('/').pop());return {ok:false}},
    {hero:()=>avatar,cues:Object.fromEntries([1,6].map(a=>['reply-'+a,{speaker:'You',avatar:a,text:'You gave me a home.'}]))});
  sayReply('You gave me a home.',{alive:()=>true,done(){},voice:player.scope()}).cancel();
  assert.deepEqual(paths,['reply-'+avatar+'.mp3']);
}

/* ---------- story page ---------- */
const {forestScene}=await import('../js/eclipse/forest.js');
const choice=['“You gave me a home.”','Drop the span'];
function story(){
  takes=[];const state={step:-1,age:7,line:0};let finished=0;
  forestScene(state,()=>finished++,()=>{},{lines:[['bank','Kasumi','Words.']],choices:choice.map((l,i)=>[i,l])},1);
  takes.at(-1).live=false;pass(3);
  const page=top;
  return {state,page,buttons:page.querySelector('footer').kids,finished:()=>finished,
    q:s=>page.querySelector(s).textContent};
}
const press=b=>b.onclick({stopPropagation(){}});
let s=story();
const [spoken]=s.buttons;
press(spoken);press(spoken);
assert.equal(s.q('h2'),'You');assert.equal(s.q('p'),spokenReply(choice[0],1));
assert.equal(takes.filter(t=>t.speaker==='You').length,1);
assert.equal(s.buttons.length,0,'nothing left to press');
pass(30);assert.equal(s.finished(),0);assert.equal(s.state.result,undefined);
hero().live=false;pass(.1);
assert.equal(s.finished(),1);assert.equal(s.state.result,0);
s=story();press(s.buttons[0]);s.page.close();hero().live=false;pass(30);
assert.equal(s.finished(),0);assert.equal(s.state.result,undefined);
s=story();press(s.buttons[1]);
assert.equal(s.finished(),1,'actions happen at once');assert.equal(hero(),undefined);

// Older chapters build some spoken choices inline, without part.choices.
{
  takes=[];
  const state={step:18,age:18,line:1};
  forestScene(state,()=>{},()=>{},{lines:[['bank','Examiner','Ready?'],['bank','Examiner','How many?']]},1);
  takes.at(-1).live=false;pass(3);
  press(top.querySelector('footer').kids[0]);
  assert.equal(hero().text,spokenReply('One hundred',1));
  assert.equal(state.score,undefined);
  hero().live=false;pass(3);
  assert.equal(state.score,95);
}

// The ten Chapter One actions commit once, with no hero page, then play one answer.
const {CHILD}=await import('../js/eclipse/childhood.js');
let acted=0;
for(const beat of CHILD){
  const scene=beat.shore||beat;
  if(!(beat.shore||['mark','mare','lamp','tin'].includes(beat.key)))continue;
  for(const [index,[value,label]] of scene.choices.entries()){
    const open=(lines,choices)=>{
      takes=[];const state={step:-1,age:7,line:0},done=[];
      forestScene(state,()=>done.push(state.result),()=>{},{id:'child',lines,choices,action:'Continue',voice},1);
      return {state,done,page:top,buttons:top.querySelector('footer').kids};
    };
    const heard=()=>{takes.at(-1).live=false;pass(60)};
    const question=()=>open([scene.lines.at(-1)],scene.choices);
    // Leaving first commits nothing, and the question is offered again.
    let s=question();heard();s.page.close();
    s=question();
    press(s.buttons[index]);assert.deepEqual(s.done,[],label+' waits for the question');
    heard();
    const button=s.buttons[index];assert.equal(button.textContent,label);
    press(button);press(button);
    assert.deepEqual(s.done,[value],label);assert.equal(hero(),undefined,label);
    const reply=scene.reply[value];
    s=open([reply],null);
    const next=s.buttons[0];
    press(next);press(next);assert.deepEqual(s.done,[],label+' cannot skip the answer');
    assert.equal(takes.length,1,label);assert.equal(s.page.querySelector('p').textContent,reply[2]);
    heard();press(next);press(next);
    assert.equal(s.done.length,1,label);assert.equal(takes.length,1,label+' plays once');
    acted++;
  }
}
assert.equal(acted,10);

/* ---------- every choice, every hero ---------- */
assert.equal(choices.size,111);
for(const avatar of [1,2,3,4,5,6]){
  const paths=[];
  const player=createVoice(()=>({ctx:{state:'running'},bus:{}}),async url=>{paths.push(url);return {ok:false}},{hero:()=>avatar});
  let covered=0;
  for(const label of choices){
   const parts=[spokenReply(label,avatar)];
   assert(parts.length&&parts.every(Boolean),avatar+' silent: '+label);
   covered++;
   for(const part of parts){
    const [stem]=Object.entries(CAST_CUES).findLast(([,c])=>c.speaker==='You'&&c.avatar===avatar&&c.text===part)||[];
    assert(stem,avatar+' '+label+' → '+part);
    const cue=CAST_CUES[stem];
    assert(!cue.first&&!cue.breaks&&!cue.quotesOnly,stem+' carries narration');
    const clip=player.play('You',part);assert(clip,stem);clip.stop();
    const url=paths.find(u=>u.pathname.endsWith('/sounds/voice/cast/'+stem+'.mp3'));
    assert(url,stem+' was never requested');
    assert(statSync(url).size>1000,stem);
   }
  }
  assert.equal(covered,111);
}
// Answers offered together never sound alike.
for(const menu of [['“I’ll keep the lamp lit.”','“You gave me a home.”'],['Yes. I want to stay.','Can I have time?','What would Elias want?'],
  ['Twenty-eight paces','Thirty-two paces'],['One hundred','Who is already inside?','May I see the duty roster?'],
  ['I’ll ask for a spotter.','What if I stay?','I was scared too.']])for(const a of [1,2,3,4,5,6])
  assert.equal(new Set(menu.map(label=>spokenReply(label,a))).size,menu.length,menu[0]);
assert.equal(choiceLabel('Can you show me the way?',1),'Can you show me the way?');
assert.equal(spokenReply('Can you show me the way?',1),'Any advice?');

// Numbers are written on the model. Never read a different number aloud.
for(const [label,n] of [['Twenty-eight paces',28],['Thirty-two paces',32],['One hundred',100]]){
  assert(replyAction(label).includes(String(n)));
  for(let a=1;a<=6;a++)assert(['I need to think','Got it.'].includes(spokenReply(label,a)));
}
// Real player, real choice lists: takes play in order under their own words,
// then the same saved answer lands as before.
{
  const {seasonStop}=await import('../js/eclipse/seasons.js');
  const {examStop}=await import('../js/eclipse/exam.js');
  const page=[['model','Amelia','Words.']];
  const span=seasonStop({seasons:true,step:15,cuts:2,seen:{},dawn:{}});
  const debate=examStop({publicExam:true,dawn:{},step:20,seen:{}});
  assert.equal(span.id,'span');assert.equal(debate.id,'debate');
  const listed=(stop,value)=>({state:{step:-1,line:0},part:{lines:page,choices:stop.choices},
    index:stop.choices.findIndex(c=>c[0]===value),saved:{result:value}});
  const cases=[
    ...['28','32'].map(v=>()=>listed(span,v)),
    ...['limits','stay'].map(v=>()=>listed(debate,v)),
    ...[['light',0],['home',1]].map(([promise,index])=>()=>({state:{step:2,line:2},part:{lines:[...page,...page,...page]},index,saved:{promise}})),
    ...[['accept',0],['elias',2]].map(([family,index])=>()=>({state:{step:14,line:0,seen:{place:1}},part:{lines:[...page,...page]},index,saved:{family,seasons:true}})),
    ...[['count',95],['inside',98],['roster',100]].map(([answer,score],index)=>()=>({state:{step:18,line:1},part:{lines:[...page,...page,...page]},index,saved:{answer,score}}))
  ];
  for(const avatar of [1,6])for(const make of cases){
    const {state,part,index,saved}=make();
    const started=[];
    const ctx={state:'running',get currentTime(){return performance.now()/1000},
      decodeAudioData:async name=>({duration:60,name}),
      createBufferSource(){const s={connect(){},disconnect(){},start(){
        started.push({s,name:s.buffer.name,caption:top?.querySelector('p').textContent})},stop(){s.stopped=true}};return s}};
    const real=createVoice(()=>({ctx,bus:{}}),async url=>({ok:true,arrayBuffer:async()=>url.pathname.split('/').pop()}),{hero:()=>avatar});
    const settle=async()=>{for(let i=0;i<30;i++)await null;pass(.2)};
    const finish=async()=>{for(const x of started)if(!x.s.stopped)x.s.onended?.();for(let i=0;i<85;i++)await settle()};
    let done=0;
    forestScene(state,()=>done++,()=>{},{...part,voice:real},avatar);
    await finish();
    const button=top.querySelector('footer').kids[index],label=button.textContent;
    const outcome=()=>Object.fromEntries(Object.keys(saved).map(k=>[k,state[k]]));
    started.length=0;press(button);press(button);
    const aside=top.querySelector('aside'),parts=[spokenReply(label,avatar)];
    assert.equal(aside.textContent,replyAction(label));assert.equal(aside.hidden,!replyAction(label));
    for(const [at,words] of parts.entries()){
      for(let i=0;i<10;i++)await settle();
      assert.equal(started.length,at+1,label+' plays one take at a time');
      const cue=CAST_CUES[started[at].name.replace('.mp3','')];
      assert.equal(cue.avatar,avatar,label);assert.equal(cue.text,words,label);
      assert.equal(top.querySelector('p').textContent,words,label+' caption');
      assert.equal(done,0);assert.notDeepEqual(outcome(),saved,label+' waits');
      await finish();
    }
    assert.deepEqual(outcome(),saved,label);
    top.close();
  }
}

/* ---------- road reader ---------- */
const {readStory}=await import('../js/eclipse/road-reader.js');
let commits=0;
function road(){
  takes=[];commits=0;
  readStory({roadStory:'mile'},{at:'leanto',speaker:'Pass courier',line:'Words.',actions:[{label:'You gave me a home.',next:'x'},{label:'“You gave me a home.”',next:'y'}]},
    ()=>{commits++;return {next:{done:true},reply:'Answer.',reward:''}},()=>{},()=>{});
  takes[0].live=false;pass(3);
  return top.querySelector('section').kids;
}
let buttons=road();
let said=buttons[1];press(said);press(said);assert.equal(commits,0);
assert.equal(top.querySelector('small').textContent,'Small Boots');
assert.equal(top.querySelector('strong').textContent,'You');
hero().live=false;pass(3);assert.equal(commits,1);
assert.equal(top.querySelector('#roadLine').textContent,'Answer.');
said=road()[1];press(said);top.close();hero().live=false;pass(30);assert.equal(commits,0);

/* ---------- fireside ---------- */
const {openConversation}=await import('../js/eclipse/conversations.js');
let saved=0;
function fire(){
  takes=[];
  openConversation({},'Elias',null,()=>{},()=>saved++,undefined,1,voice);
  takes[0].live=false;pass(10);
  const d=top;
  return {d,q:q=>d.querySelector(q),find:label=>d.querySelector('section').kids.find(b=>b.textContent===label)};
}
let chat=fire();
const how=chat.find('How are you?');
how.onclick();how.onclick();
assert.equal(chat.q('strong').textContent,'You');assert.equal(chat.q('p').textContent,'How are you?');
assert.equal(takes.filter(t=>t.speaker==='You').length,1);
assert.equal(chat.q('section').kids.length,0);
pass(10);assert.equal(chat.q('strong').textContent,'You');
hero().live=false;pass(.1);
assert.equal(chat.q('strong').textContent,'Elias');
assert.equal(takes.at(-1).speaker,'Elias','the answer follows the question');
chat=fire();chat.find('How are you?').onclick();chat.q('button').onclick();
assert(chat.d.open,'a double tap cannot fall through to Leave');
pass(3);chat.q('button').onclick();assert(chat.d.open,'Leave waits for speech');chat.d.close();
const before=takes.length;hero().live=false;pass(30);
assert.equal(takes.length,before,'leaving drops the answer');assert.equal(hero().stopped,1);

// Chapter One: Elias answers without a generic lead-in. The real player,
// fed by a fake audio context, must still play the recorded sentence.
{
  const {voices}=await import('../js/eclipse/voices.js');
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const {conversation}=await import('../js/eclipse/conversations.js');
  const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
  const stories=voices.get('Elias').stories,ch2=CHILD.findIndex(b=>b.kind==='card'&&b.n===2);
  const journey=(beat,pending)=>({campaign:true,edition:1,child:{beat},
    ...(pending?{conversations:{Elias:{tales:[],pending}}}:{})});
  const {voiceName}=await import('../js/eclipse/voice.js');
  const takeFor=text=>{
    const key=voiceName('Elias',text)||Object.keys(CAST_CUES).find(k=>CAST_CUES[k].speaker==='Elias'&&CAST_CUES[k].text===text);
    assert(key,text);
    return key+'.mp3';
  };

  const secretAt=f=>{const view=conversation(f,'Elias');view().options[0].select();return view().text};
  assert.equal(secretAt(journey(ch2-1,{topic:0,ask:0})),stories[0][2]);
  assert.equal(secretAt(journey(ch2,{topic:0,ask:0})),stories[0][2]);
  const ch3=CHILD.findIndex(b=>b.kind==='card'&&b.n===3);
  assert(ch3>ch2);
  const ch3Walk=CHILD.findIndex((b,i)=>i>ch3&&b.kind==='walk'&&!b.asElias&&!b.hunter);
  assert(ch3Walk>ch3);
  for(const f of [journey(ch3,{topic:0,ask:0}),journey(ch3Walk,{topic:0,ask:0}),
    {conversations:{Elias:{tales:[],pending:{topic:0,ask:0}}}},
    {...journey(ch2-1,{topic:0,ask:0}),done:true}])assert.equal(secretAt(f),'This part. '+stories[0][2]);

  let sources=[],release=null;
  const ctx={state:'running',get currentTime(){return performance.now()/1000},
    decodeAudioData:async name=>({duration:60,name}),
    createBufferSource(){const s={connect(){},disconnect(){},start(){sources.push(s)},stop(){s.stopped=true}};return s}};
  const real=createVoice(()=>({ctx,bus:{}}),async url=>{
    return {ok:true,arrayBuffer:async()=>url.pathname.split('/').pop()};
  },{hero:()=>1});
  const settle=async()=>{for(let i=0;i<30;i++)await null;pass(.2)};
  const playing=()=>sources.filter(s=>s.onended&&!s.stopped);
  // Pass time in small steps so the next recording can load before its deadline.
  const finish=async()=>{for(const s of playing())s.onended();for(let i=0;i<50;i++)await settle()};
  function open(f){
    openConversation(f,'Elias',null,()=>{},()=>{},undefined,1,real);
    const d=top,find=label=>d.querySelector('section').kids.find(b=>b.textContent===label);
    return {d,find,text:()=>d.querySelector('p').textContent,
      async next(label){for(let i=0;i<4&&!(find(label)&&!find(label).disabled);i++)await finish();assert(!find(label).disabled,label);find(label).onclick();await settle()}};
  }
  const asks=['What stands out?','Who else knows?','And afterwards?','Why tell me?','Does it still matter?'];
  for(const [topic,[,,secret]] of stories.entries())for(const [ask,question] of asks.entries()){
    // A saved, half-told story resumes on the question, then reaches the secret.
    const chat=open(journey(ch2-1,{topic}));
    await chat.next('Go on');
    await chat.next(question);
    await finish(); // the hero's question
    assert.equal(chat.text(),secret);
    assert.equal(playing().length,1);
    assert.equal(playing()[0].buffer.name,takeFor(secret));
    pass(5);
    const button=chat.find('I believe you.');
    assert(button.disabled,'the page waits for the recording');
    button.onclick();button.onclick();
    assert.equal(chat.text(),secret,'early taps are dropped');
    assert.equal(playing().length,1);
    if(ask%2){
      const line=playing()[0];
      chat.d.close();
      assert(line.stopped,'leaving stops the secret');
    }else{
      await finish();
      assert(!chat.find('I believe you.').disabled);
      chat.find('I believe you.').onclick();chat.find('I believe you.')?.onclick();await settle();
      assert.equal(playing().length,1,'one reply after a double tap');
      chat.d.close();
      assert.equal(playing().length,0);
    }
  }
  // Old pending saves reach the recorded reaction, share and parting pages.
  const {confidences}=await import('../js/eclipse/confidences.js');
  const personal=confidences.get('Elias');
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const replies=['I believe you.','I have doubts.','I know that feeling.','Teach me something.','Can I help?'];
  const page=pending=>{const view=conversation(JSON.parse(JSON.stringify(journey(ch2-1,pending))),'Elias');view().options[0].select();return view().text};
  const reactions=replies.map((_,reply)=>page({topic:0,ask:0,reply}));
  const shares=[0,1].map(share=>page({topic:0,ask:0,reply:0,share}));
  assert.equal(new Set([...reactions,...shares]).size,7);
  assert.deepEqual(reactions.map(takeFor),['lamp-good','road-time','e30e151ad','keeper-12','road-beside'].map(k=>k+'.mp3'));
  assert.deepEqual(shares.map(takeFor),['hearth-144.mp3','keeper-7.mp3']);
  for(const [reply,label] of replies.entries()){
    const f=journey(ch2-1,{topic:0,ask:0}),chat=open(f);
    const hears=async text=>{
      await finish();
      assert.equal(chat.text(),text);
    };
    const speaks=async(label,text)=>{
      await chat.next(label);
      for(let i=0;i<50&&!(chat.text()===text&&playing()[0]?.buffer.name===takeFor(text));i++){
        if(playing()[0]?.buffer.name!==takeFor(text))for(const s of playing())s.onended();
        await settle();
      }
      assert.equal(chat.text(),text);
      assert.equal(playing()[0]?.buffer.name,takeFor(text),text);
    };
    await chat.next('Go on');
    await speaks(label,reactions[reply]);
    await hears(reactions[reply]);
    await speaks('Keep it private',shares[0]);
    await speaks('Change my mind',reactions[reply]);
    assert(chat.find('Pass it on').disabled,'the replay holds the choice');
    chat.find('Pass it on').onclick();
    assert.equal(f.conversations.Elias.pending.share,undefined);
    await speaks('Keep it private',shares[0]);
    await chat.next('Change my mind');
    await speaks('Pass it on',shares[1]);
    await speaks('On the road',personal.partings[7]);
    assert.equal(f.conversations.Elias.tales[0].reply,reply);
    // The same story and answer again in one sitting is still spoken.
    await hears(personal.partings[7]);
    await chat.next('Keep talking');
    await chat.next('↻ The blunt knife');
    await chat.next('What stands out?');
    await finish();
    await speaks(label,reactions[reply]);
    chat.d.close();
  }
  // Every story, reply and ending, reloading between pages as an old save would.
  const copy=x=>JSON.parse(JSON.stringify(x));
  const pick=(view,label)=>{const o=view().options.find(o=>o.label===label);assert(o,label);o.select()};
  const endings=['Just between us','In my journal','I’ll draw it','Say nothing','Around the fire','One trusted friend','Make it a song','On the road'];
  for(const [topic,[title]] of stories.entries())for(let ask=0;ask<5;ask++)for(const reply of replies.keys())for(const [end,label] of endings.entries()){
    let f=journey(ch2-1,{topic,ask,reply});
    const resume=()=>{f=copy(f);const view=conversation(f,'Elias',null,undefined,1);pick(view,'Go on');return view};
    let view=resume();
    assert.equal(view().text,reactions[reply]);
    pick(view,end<4?'Pass it on':'Keep it private');
    view=resume();pick(view,'Change my mind');
    assert.equal(view().text,reactions[reply]);
    assert.equal(f.conversations.Elias.pending.share,undefined);
    pick(view,end<4?'Keep it private':'Pass it on');
    assert.equal(resume()().text,shares[end>>2]);
    view=resume();pick(view,label);
    assert.deepEqual(f.conversations.Elias.tales[topic],{ask,reply,end});
    assert.equal(view().text.startsWith(personal.partings[end]),true,title);
    assert.deepEqual(f.sharedTale,end<4?undefined:{from:'Elias',topic});
    // The next day he still remembers the answer.
    assert.equal(conversation(copy(f),'Elias',null,undefined,2)().text,personal.callbacks[reply]);
  }
  // A shared story comes back from its listener after a reload.
  {
    let f={...journey(ch2-1),sharedTale:{from:'Elias',topic:3},conversations:{Elias:{tales:[null,null,null,{ask:0,reply:0,end:4}]}}};
    const told=conversation(f,'Sable');
    pick(told,'Tell Sable about '+stories[3][0]);
    f=copy(f);
    const back=conversation(f,'Elias',null,undefined,2);
    pick(back,'What Sable said');
    assert.equal(back().prompt,'Sable · '+stories[3][0]);    assert.equal(takeFor(back().text),'trail-elias-more-2.mp3');
  }
  // A strained friendship says what mends it, and one new story does.
  {
    let f=journey(ch2-1);
    f.conversations={Elias:{tales:[],advice:{choice:0,resolved:true,favor:false,distance:0}}};
    const view=conversation(f,'Elias');
    assert.match(view().prompt,/new story first/);
    pick(view,'Can we start over?');
    assert.equal(takeFor(view().text),'meadow-2080.mp3');
    assert.match(view().prompt,/new story first/);
    assert.equal(f.conversations.Elias.advice.favor,false);
    for(const label of ['The blunt knife','What stands out?','I have doubts.','Keep it private','Say nothing','Keep talking'])pick(view,label.startsWith('The')?cap(stories[0][0]):label);
    assert.equal(view().rank,'Keeping a distance');
    pick(view,'I owe you an apology.');
    assert.equal(f.conversations.Elias.advice.favor,true);
  }

  // Later chapters keep the written reactions.
  const later=conversation(journey(ch3,{topic:0,ask:0,reply:0}),'Elias');
  later().options[0].select();
  assert.equal(later().text,personal.reactions[0]+' Will you keep this between us?');

  // Leaving before a slow download lands never starts the stale secret.
  const saved=journey(ch2-1,{topic:0,ask:0});
  const cold=createVoice(()=>({ctx,bus:{}}),async url=>{
    if(url.pathname.endsWith(takeFor(stories[0][2])))await new Promise(resolve=>release=resolve);
    return {ok:true,arrayBuffer:async()=>url.pathname};
  });
  openConversation(saved,'Elias',null,()=>{},()=>{},undefined,1,cold);
  await settle();await finish();
  const d=top;release=null;
  d.querySelector('section').kids.find(b=>b.textContent==='Go on').onclick();await settle();
  for(const s of playing())s.onended();
  for(let i=0;i<50&&!release;i++)await settle();
  assert(release,'the secret is loading');
  sources=[];d.close();release();await settle();pass(5);
  assert.equal(sources.length,0);
}

/* ---------- camp talk ---------- */
const {initConvo}=await import('../js/convo.js');
function camp(tale){
  takes=[];let bumps=0;
  const api={P:{stats:{cvTip:1},name:'Ren',inv:{}},tale:()=>tale,instant:()=>true,role:()=>'Lamp keeper',day:()=>1,
    lvl:()=>0,mood:()=>1,portrait(){},sfx(){},toast(){},float(){},save(){},gainXP(){},bond:{pts:()=>0,lvl:()=>[0,'Stranger','#fff'],bump:()=>bumps++}};
  const cv=initConvo(api);
  cv.open({id:'local',name:'Local',idle:'Hello.'});
  for(let i=0;i<100;i++)cv.tick(.05);
  return {cv,bumps:()=>bumps,sheet:top};
}
let t=camp(true);
t.cv.choose(0);t.cv.choose(0);
assert.equal(hero().text,'How are you holding up?');assert.equal(takes.length,1);
assert.match(t.sheet.querySelector('.cvTop').added||t.sheet.added||'',/<b>You<\/b> <data>How are you holding up\?<\/data>/);
for(let i=0;i<100;i++)t.cv.tick(.05);
assert.equal(t.cv.on.node,'hi');assert.equal(t.bumps(),0);
hero().live=false;t.cv.tick(.05);
assert.equal(t.cv.on.node,'fine');assert.equal(t.bumps(),1);
t=camp(true);t.cv.choose(0);t.cv.close();hero().live=false;
for(let i=0;i<100;i++)t.cv.tick(.05);
assert.equal(t.bumps(),0,'closing commits nothing');assert.equal(hero().stopped,1);
t=camp(true);t.cv.choose(0);
document.hidden=true;hero().live=false;for(let i=0;i<100;i++)t.cv.tick(.05);
assert.equal(t.bumps(),0,'nothing commits while hidden');
document.hidden=false;t.cv.tick(.05);assert.equal(t.bumps(),0,'reading time resumes');
for(let i=0;i<100;i++)t.cv.tick(.05);assert.equal(t.bumps(),1);
t=camp(true);t.cv.choose(0);const old=hero();
t.cv.open({id:'other',name:'Other',idle:'Yes?'});old.live=false;
for(let i=0;i<100;i++)t.cv.tick(.05);
assert.equal(old.stopped,1);assert.equal(t.bumps(),0);assert.equal(t.cv.on.id,'other','a replacement is left alone');
t=camp(false);t.cv.choose(0);
assert.equal(takes.length,0,'Classic chats are unchanged');assert.equal(t.cv.on.node,'fine');

console.log('hero-reply ok:',new Set(Object.values(HERO_LINES).flat()).size,'spoken choices');
