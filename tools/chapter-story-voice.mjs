// node tools/chapter-story-voice.mjs [--print] — what Chapters One and Two actually say.
// Each line keeps the speaker, dispatcher and chapter beat the game gives it, then
// goes through the real player. A take the game would not load there is a miss:
// another speaker's words, or an opening Elias take asked for outside the opening.
// The line inventory in cast-lines.mjs is deliberately not used.
// It proves routing to a file, not who speaks in it or what is said. The rows are
// gathered from known sources, so a new dispatcher has to be added here.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createVoice,pageReader,narrated} from '../js/eclipse/voice.js';
import * as childhood from '../js/eclipse/childhood.js';
import {jarLine} from '../js/eclipse/cricket-jar.js';
import {WORK} from '../js/eclipse/handwork.js';
import {supperMemory} from '../js/eclipse/trail-life.js';
import {chapterReading} from '../js/eclipse/chapter-readings.js';
import {INTRO_LINES} from '../js/eclipse/intro.js';
import {replyLine,spokenReply} from '../js/eclipse/hero-reply.js';
import {storyChat} from './story-chat.mjs';

const {CHILD}=childhood;
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const game=read('js/game.js'),story=read('js/eclipse/childhood.js');
const cut=(source,from,to)=>{
  const at=source.indexOf(from),end=source.indexOf(to,at+from.length);
  assert(at>=0&&end>at,from);return source.slice(at,end);
};
const HEROES=[1,2,3,4,5,6];
const first=CHILD.findIndex(b=>b.kind==='card'&&b.n===1),third=CHILD.findIndex(b=>b.kind==='card'&&b.n===3);
assert(first===0&&third>0,'chapter cards moved');
const beats=CHILD.slice(first,third);

const rows=[];
// Every portrait by default: some headings that aren't 'You' still load a take per hero.
const add=(via,speaker,text,beat,heroes=HEROES,cls='')=>{
  assert(text,via+' '+speaker);
  rows.push({via,speaker,text,beat,heroes,cls});
};
// Subtitles go through the game's chat() and trailReading(); pages follow forestScene.
const page=(beat,row,heroes)=>add('page',row[1],row[2],beat,heroes);
const call=(beat,speaker,text,cls)=>add('subtitle',speaker,text,beat,HEROES,cls);
const trail=(beat,speaker,text,cls)=>add('trail',speaker,text,beat,HEROES,cls);
const choices=[];

/* ---------- the script, beat by beat ---------- */
for(const b of beats){
  for(const row of [...b.pre||[],...b.lines||[],...b.shore?.lines||[]])page(b,row);
  for(const reply of [b.reply,b.shore?.reply])for(const row of Object.values(reply||{}))page(b,row);
  for(const list of [b.choices,b.shore?.choices])for(const [,label] of list||[])choices.push([b,label]);
  for(const L of b.look||[]){
    if(L[4])page(b,[L[4],L[2],L[3]]);
    else if(L[5]==='banner'){
      page(b,['home','You',L[3]]);
      for(const [answer] of childhood.bannerChoices)call(b,'Narrator',childhood.bannerReply(answer));
    }else{
      trail(b,b.asElias?'Elias':'You',L[3]);
      // The stamp is read again by name once the cricket has one.
      if(L[5]==='listen')for(const name of ['Pip','Thimble'])call(b,'Narrator',childhood.heelLine(name));
    }
  }
  for(const [,text,who] of b.say||[]){
    call(b,who||'Elias',text);
    if(b.mid==='mark')for(const [z,dx] of [[204,8],[207,2],[207,8]])call(b,'Elias',childhood.postCall({},441.5+dx,z,text));
  }
  if(b.kind==='seq')b.pts.forEach((p,i)=>{
    // The second and third crickets are narrated; the ferry stop plays the shore pages.
    if(b.bugs)call(b,i?'Narrator':'You',p[2]);
    else if(b.graves)page(b,['graves',i?'First light':'The east road',p[2]]);
    else if(!(b.shore&&i===b.shore.at))trail(b,b.who===0?'':b.who||'Elias',p[2]);
  });
  for(const [,text] of b.legs||[])call(b,'Elias',text);
  for(const key of ['after','call'])if(b[key])call(b,'Elias',b[key]);
}

/* ---------- pages assembled from saved answers ---------- */
const home=beats.find(b=>b.returnHome),supper=beats.find(b=>b.mid==='tea'),post=beats.find(b=>b.mid==='mark');
const seenRuts=beats.indexOf(post)+'.0';
for(const tin of ['tin','mother'])for(const door of ['still','river'])for(const firstBridge of ['mine','home'])
for(const shore of ['boat','ears'])for(const evening of ['hand','light'])for(const hero of HEROES){
  const child={said:{tin,door,firstBridge,shore,evening},heardStream:true,seen:{[seenRuts]:1}};
  for(const row of childhood.homecoming(home,child,hero))page(home,row,[hero]);
}
const map=beats.find(b=>b.game==='map');
for(const tin of ['tin','mother',undefined]){
  const e=childhood.lastEvening({said:{tin}});
  for(const row of [...e.lines,...Object.values(e.reply),e.last])page(map,row);
  for(const [,label] of e.choices)choices.push([map,label]);
}
for(const cricket of ['Pip','Thimble'])page(post,childhood.cricketGreeting({said:{cricket}}));
for(const said of [{turnedCup:true},{sharedDaikon:true},{turnedCup:true,sharedDaikon:true}])
  page(supper,childhood.supperPages(supper.lines,7,said)[0]);
for(const [child,bonds] of [[{waved:true}],[{said:{mark:'tall'}}],[{said:{mark:'why'}}],
  [{},{dog:{adopted:true,order:'follow'}}],[{},{cat:{adopted:true,order:'follow'}}],
  ...['tap','hand','blink','fish'].map(signal=>[{},{[['tap','hand'].includes(signal)?'dog':'cat']:{metAt:7,signal}}])])
  page(supper,['kitchen','Elias',supperMemory(child,bonds)]);
for(const jar of [{},{rel:true,injured:true},{rel:true}])call(beats.find(b=>b.bugs),'Narrator',jarLine(jar));

/* ---------- pages and calls written in game.js ---------- */
// Chapter Three's rows inside the shared conversation code.
const LATER=['“You took us round the hollow without leaving the trail.','“All that waiting and neither of us sneezed.”',
  'You step aside and hold out your hand.','“Much obliged.','“Much obliged. You led me home'];
const literal=/'((?:[^'\\]|\\.)*)'/g;
const pageRow=/\['[a-zA-Z]+','([^'\\]+)','((?:[^'\\]|\\.)+)'\]/g;
const conversation=cut(game,'function childConversation(','/* Actions the player times by hand');
const homecomingRows=[...conversation.matchAll(pageRow)].filter(([,,text])=>!LATER.some(start=>text.startsWith(start)));
for(const start of LATER)assert(conversation.includes(start),'stale exclusion: '+start);
for(const [,speaker,text] of [...homecomingRows,
  ...cut(game,'function nameCricket(','function rememberPractice(').matchAll(pageRow),
  ...cut(game,'function lastKnock','function lostAtNight').matchAll(pageRow)])page(undefined,['',speaker,text]);

// Arguments of every call to `name`, split at the top level.
function calls(code,name){
  const found=[];
  for(const match of code.matchAll(new RegExp('(?<![\\w.]|function )'+name+'\\(','g'))){
    let at=match.index+match[0].length,depth=1,quote='',from=at;const args=[];
    for(;depth&&at<code.length;at++){
      const c=code[at];
      if(quote){if(c==='\\')at++;else if(c===quote)quote='';continue}
      if(c==="'"||c==='"'||c==='`')quote=c;
      else if('([{'.includes(c))depth++;
      else if(')]}'.includes(c))depth--;
      else if(c===','&&depth===1){args.push(code.slice(from,at));from=at+1}
    }
    assert.equal(depth,0,name);
    args.push(code.slice(from,at-1));
    found.push(args);
  }
  return found;
}
const strings=code=>[...code.matchAll(literal)].map(m=>m[1]);
const sentence=text=>/[.!?”)]$/.test(text);
// Instructions with no speaker. They are text by design and are not counted as voiced.
const NOTICES=['It hunts by ear. Slow down before it reaches you. It remembers where you stopped.',
  'His breath catches. Hush him now.','He stirs. Tap Soothe before the bell slips free.'];
const notices=new Set();
const code=cut(game,'function askJar(','}else if(b.drill){')+cut(game,'// A closed jar survives','if(b.drill){')+
  cut(game,'function flintStart','function lostAtNight');
for(const name of ['chat','trailReading'])for(const [who,...rest] of calls(code,name)){
  // A `'Elias'` or `a||'Elias'` speaker. Rows whose words are all variables are added above.
  const speaker=strings(who).at(-1)??'';
  for(const text of strings(rest[0]||'').filter(sentence)){
    if(NOTICES.includes(text)){notices.add(text);continue}
    const cls=strings(rest[1]||'')[0];
    if(name==='trailReading')trail(undefined,speaker,text,cls);
    else call(undefined,speaker,text,cls);
  }
}
assert.equal(notices.size,NOTICES.length,'a listed notice left the game');
for(const name of ['HUSH_LINES','LANTERN_WAIT','LANTERN_FAR','LANTERN_AHEAD'])
  for(const text of new Function('return '+game.match(new RegExp('const '+name+'=(\\[.*?\\]);'))[1])())call(undefined,'Elias',text);
// The flint lesson keeps its words in a variable.
for(const [assigned] of cut(game,'function flintStart','function markTick').matchAll(/m\.line=[^;}]+/g))
  for(const text of strings(assigned).filter(sentence))call(undefined,'Elias',text);
for(const [,speaker,text] of read('js/eclipse/seventh-mark.js').matchAll(/say\('([^']+)','([^']+)'\)/g))call(undefined,speaker,text);
// Hands-on work in these two chapters. The red banner is tucked at age seven.
for(const id of ['kasumi','banner','striker','glass','knock'])for(const step of WORK[id])
  for(const key of ['say','early'])if(step[key])call(undefined,...step[key]);

/* ---------- lesson close-ups and table captions ---------- */
// Run the real map, lamp and post lessons down every answer, recording what
// insert() would read and in whose voice.
function insert(id,title,lines,finish,options={}){
  lines.forEach((text,n)=>{
    const speaker=narrated('prop-shot',text)?'Narrator':options.readers?.[n]||options.speaker;
    if(options.shared?.includes(n))return;
    // No speaker means the player is never asked, so it is silent.
    add('close-up',speaker||'',text,undefined);
  });
  for(const [,value] of options.answers||[[]])finish(value);
}
const speakerRule=cut(read('js/eclipse/insert.js'),'const speaker=narrated(','clip?.cover');
assert.match(speakerRule,/'Narrator':options\.readers\?\.\[n\] \|\| options\.speaker;/);
assert.match(speakerRule,/!options\.shared\?\.includes\(n\)/);
const lessons=new Function('insert','lessonShot',
  cut(story,'function mark(api,done){','// Two cups:')+cut(story,'function flint(api,done){','// Shared two-shot')+
  cut(story,'function map(api,done){','function anatomy(api,done){')+'return {mark,flint,map}')(insert,()=>({}));
for(const shore of [undefined,'boat','ears'])lessons.map({said:{shore},sfx(){}},()=>{});
lessons.flint({sfx(){}},()=>{});
lessons.mark({sfx(){}},()=>{});
// The two-cups table speaks through sheet(); Elias unless the call names another.
const table=cut(story,'function tableThread(','// Map studio seconds')+cut(story,'function tea(api,done){','function flint(api,done){');
const captions=[];
for(const [what,who] of calls(table,'s\\.say')){
  // A bare variable is the answer passed in by offer(), read below.
  for(const text of strings(what).filter(sentence))captions.push([strings(who||'')[0]??'Elias',text]);
}
for(const [label,,,reply] of calls(table,'offer'))if(reply)captions.push(['Elias',strings(reply)[0]]);
for(const [speaker,text] of captions)add('table',speaker,text,undefined);

/* ---------- narration before and between the beats ---------- */
for(const text of INTRO_LINES)add('chronicle','Narrator',text,undefined);
for(const n of [1,2,3])for(const tin of ['tin','mother',undefined])for(const extra of [{},{drewHunter:true},{stillHand:true}])
  if(n<3||!tin){const words=chapterReading(n,{child:{said:{tin,...extra}}});add('chapter card','Narrator',words.text,undefined)}

/* ---------- spoken answers ---------- */
const unvoiced=new Set();
for(const [beat,label] of choices){
  const line=replyLine(label);
  if(!line){unvoiced.add(label);continue}
  for(const hero of HEROES)add('reply','You',spokenReply(line,hero),beat,[hero]);
}
// These choose an action or a question for Elias; the hero is not voiced saying them.
const ACTIONS=['Ask how fast she runs','Ask if Mother saw the lamp','Ask if monsters see the lamp','Ask if she’s mine',
  'Ask what Kasumi hears','Ask what’s in the tin','Ask who burned the ferry','Ask why we measure tonight','Hold his hand',
  'Insist nobody comes this far','Look down the road','Stretch up tall'];
assert.deepEqual([...unvoiced].sort(),ACTIONS,'a choice label changed; spoken answers belong in HERO_LINES');

/* ---------- play every row ---------- */
// Takes with a change of reader split the caption into spans.
globalThis.document={hidden:false,createElement:()=>({classList:{add(){}}})};
globalThis.requestAnimationFrame=()=>{};
let hero=1,asked=null;
// A fresh player per line, so a cached download never hides which file was asked for.
const player=()=>createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
  async url=>{asked=url;return {ok:false}},{hero:()=>hero});
// The two heel taps replace the page in place.
const heel=cut(read('js/eclipse/forest.js'),'const tap=again=>{',"button('Tap your heel'");
const opening=cut(game,'if(b.chapterDay===4&&c.said?.stillHand)','];');
const start=opening.match(/\['door','Narrator','([^']+)'/);
assert(start);
page(beats.find(b=>b.chapterDay===4),['door','Narrator',start[1]]);
const taps=[...heel.matchAll(/el\('p'\)\.textContent=again\?'([^']+)':'([^']+)'[\s;]+speak\(([^)]*)\)/g)];
assert.equal(taps.length,2);
for(const [,again,first,spoken] of taps)for(const text of [first,again]){
  assert.equal(pageReader('Elias',text),spoken?'Elias':'Narrator');
  page(beats.find(b=>b.chapterDay===4),['door',spoken?'Elias':'Narrator',text]);
}
const takes=new Set(),misses=new Map(),checked=new Set();
for(const {via,speaker,text,beat,heroes,cls} of rows)for(hero of heroes){
  const scoped=player().scope(beat);
  const reader=via==='page'?pageReader(speaker,text):speaker;
  const id=[!!beat&&beat.age===7&&!beat.asElias,via,reader,text,cls,hero].join('\n');
  if(checked.has(id))continue;
  checked.add(id);
  asked=null;
  const hud=storyChat(()=>scoped);
  const clip=via==='subtitle'?hud.chat(reader,text,cls):via==='trail'?hud.trailReading(reader,text,cls):scoped.play(reader,text);
  if(!clip){
    const key=via+' | '+(reader||'(no speaker)')+' | '+text;
    (misses.get(key)||misses.set(key,new Set()).get(key)).add(hero);
    continue;
  }
  clip.stop();
  assert(statSync(asked).size>1000,asked.pathname);
  const portrait=asked.pathname.split('/').pop().match(/(?:^|-)(?:h|hero)([1-6])(?=[-.])/);
  if(portrait)assert.equal(Number(portrait[1]),hero,asked.pathname);
  takes.add(asked.pathname);
}

if(process.argv.includes('--print'))console.log([...misses.keys()]);
assert.deepEqual([...misses.keys()],[]);
if(process.argv.includes('--files'))console.log(JSON.stringify([...takes]));
console.log('chapter-story-voice: '+checked.size+' checks, '+takes.size+' files, '+notices.size+
  ' silent notices, '+ACTIONS.length+' unvoiced choice labels');
