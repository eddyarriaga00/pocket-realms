// node tools/voice-gaps.mjs [--print] [--csv out.csv] — what has no recording.
// Asserts two snapshots: spoken choices per hero, and inline family lines.
// A missing take listed here does not show the line is reachable in play.
// --csv also lists every other line in tools/cast-lines.mjs without an exact take.
// Adding takes: docs/VOICE-TAKES.md.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {VOICE_LINES,narrated} from '../js/eclipse/voice.js';

// No recording of these words. Source file → speaker | whole line. Scene
// selectors are driven below; cinematic and direct calls rest on the source.
const KNOWN={
 'cellar.js':[], 'exam.js':[], 'game.js':[], 'hunt.js':[],
 'seasons.js':[], 'settlement.js':[], 'years.js':[]
};

// Reported by the source scan but never voiced as written. This does not mean
// the scene has full audio: several replacement pages are silent too.
const FALSE_POSITIVE={
 'exam.js':[
  // Both base pages are always replaced before they are shown.
  "Daniel | “I can’t ask you to stay because I’m afraid.”",
  "Examiner Sen | The register opens.",
 ],
 'game.js':[
  // The Step aside gesture swaps in the recorded quotation. The page's
  // opening narration has no recording and stays silent until then.
  "You | You step aside and hold out your hand. “In you go, stranger.”",
 ],
 'seasons.js':[
  // The vigil always rebuilds this page from earlier answers.
  "Lily | “Third bell. I’ll mark the hour.” She draws a line on the doorframe. You steady the spoon and Leo swallows.",
 ],
 'years.js':[
  // The sixth-place scene always rebuilds this page.
  "Lily | “Last inch.” She lets out the cuff. “We’ll have to make you a new coat next year.”",
 ],
};

// Spoken choices without a take, keyed by the heroes missing it (1 Shibu, 2 Shino,
// 3 Vivi, 4 Vita, 5 Seren, 6 Fumiriya). They show as captions in the hero's turn.
const HERO_GAPS={};

const norm=text=>text.toLowerCase().replace(/^\([a-z ]+\)\s*/,'').replace(/[^a-z0-9]+/g,' ').trim();
const takes=new Map();
const key=(speaker,text)=>(speaker==='Sen'?'Examiner Sen':speaker)+'\n'+norm(text);
for(const cue of Object.values(CAST_CUES))for(const text of [cue.text,...(cue.variants||[]),...(cue.scenes||[])]){
  const id=key(cue.speaker,text);
  (takes.get(id)||takes.set(id,new Set()).get(id)).add(cue.avatar);
}
for(const text of Object.values(VOICE_LINES))takes.set(key('Elias',text),new Set());
// The hero needs all six voices. Another speaker's take never counts.
const recorded=({speaker,text,route})=>{
  if(narrated(route,text))return true;
  const heroes=takes.get(key(speaker,text));
  return !!heroes&&(speaker!=='You'||heroes.size===6);
};
const [known]=Object.values(CAST_CUES).filter(c=>c.speaker==='Elias');
assert(recorded(known));
assert(!recorded({...known,speaker:'Lily'}),'a wrong speaker is still a gap');
globalThis.document??={hidden:false,addEventListener(){},getElementById:()=>null,querySelector:()=>null};
globalThis.window??=globalThis;
globalThis.matchMedia??=()=>({matches:false,addEventListener(){}});
const {trail}=await import('../js/eclipse/forest.js');
const {examStop,examLine}=await import('../js/eclipse/exam.js');
const {seasonStop,seasonLine}=await import('../js/eclipse/seasons.js');
const {yearStop,familyLine}=await import('../js/eclipse/years.js');
const {roadLine,settlementStop,springReply}=await import('../js/eclipse/settlement.js');
const {chooseResponse}=await import('../js/eclipse/cellar.js');
const {winterLine}=await import('../js/eclipse/winter-memories.js');
const {DEEDS}=await import('../js/eclipse/deeds.js');
const {createVoice,pageReader}=await import('../js/eclipse/voice.js');

// Leo's water-carrying page keeps its recording on every route that reaches it.
const [,leo,water]=trail[12].lines[1];
for(const route of [{dawn:{}},{dawn:{},campaign:true,edition:1,mode:'standard'},{dawn:{},campaign:true,edition:1,mode:'hardcore'},{}]){
  const f={step:12,line:1,age:12,seen:{},...route};
  const row=examLine(f)||seasonLine(f)||familyLine(f)||roadLine(f)||trail[12].lines[1];
  assert.equal(winterLine(f,trail[12].id,row[1],row[2]),water);
}
const loaded=[];
const player=createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
  url=>{loaded.push(url.pathname);return new Promise(()=>{})});
const clip=player.play(pageReader(leo,water),water);
assert(loaded[0].endsWith('/sounds/voice/cast/meadow-225.mp3'));
assert.equal(player.play('Lily',water),null,'another speaker never borrows it');
assert.equal(clip.live,false,'the next page stops it');

// What a page heading and text would actually load, for hero 1.
const recording=(title,text,avatar=1)=>{
  let path=null;
  createVoice(()=>({ctx:{state:'running',currentTime:0},bus:{}}),
    url=>{path=url.pathname.split('/sounds/voice/')[1];return new Promise(()=>{})},{hero:()=>avatar}
  ).play(pageReader(title,text),text);
  return path;
};

// Replaced base pages never show as written. Record what plays instead.
const shows=(file,stop,id,takes)=>{
  assert.equal(stop?.id,id);
  for(const row of stop.lines)assert(!FALSE_POSITIVE[file].includes(row[1]+' | '+row[2]),row[2]);
  assert.deepEqual(stop.lines.map(row=>recording(row[1],row[2])),takes,id);
};
const exam={publicExam:true,dawn:{},step:20};
for(const debate of ['limits','stay','fear',true])
  shows('exam.js',examStop({...exam,seen:{debate}}),'promiseHome',[debate==='fear'?'cast/meadow-2126.mp3':null,null]);
shows('exam.js',examStop({...exam,seen:{review:true}}),'award',[null,null]);
// Saves interrupted on either page resume on the same replacements.
for(const id of ['promiseHome','award'])
  shows('exam.js',examStop({...exam,seen:{},interlude:true,dialogueStop:id}),id,[null,null]);
for(const fever of [undefined,'watch','cover'])for(const remedy of ['second','third'])
  shows('seasons.js',seasonStop({seasons:true,dawn:{},step:16,seen:{fever,remedy}}),'vigil',['cast/passing-lily-5.mp3','cast/meadow-503.mp3']);
for(const cuffs of [undefined,'green','blue'])
  shows('years.js',yearStop({dawn:{},step:13,age:15,seen:{safeRoad:true,cuffs,handle:'pair',shadowMark:'leo'}}),
    'place',[null,'cast/meadow-296.mp3','cast/meadow-297.mp3']);
assert.equal(DEEDS.invite.label,'Step aside');
for(let avatar=1;avatar<=6;avatar++)assert(Object.values(CAST_CUES).some(c=>
  c.speaker==='You'&&c.avatar===avatar&&c.text==='“In you go, stranger.”'));

// Check actual resume rows. Partial pages must only play for the approved portraits.
const branchTakes=new Map();
const pages=cue=>[...(cue.quotesOnly?[cue.text,...(cue.variants||[])]:[]),...(cue.scenes||[])];
for(const [stem,cue] of Object.entries(CAST_CUES))
  for(const text of pages(cue))branchTakes.set((cue.heading||cue.speaker)+' | '+text+' | '+(cue.avatar||''),stem);
const reached=new Set();
const proved=new Set();
const gap=(file,row)=>{
  const [speaker,text]=row.slice(-2),id=speaker+' | '+text;
  const missing=!!KNOWN[file]?.includes(id);
  for(let a=1;a<=(speaker==='You'?6:1);a++){
    const stem=branchTakes.get(id+' | '+(speaker==='You'?a:''));
    if(!missing&&!stem)continue;
    if(stem)reached.add(id+' | '+(speaker==='You'?a:''));
    assert.equal(recording(speaker,text,a),stem?'cast/'+stem+'.mp3':null,id+' portrait '+a);
  }
  proved.add(id);
};
const gaps=(file,stop)=>stop?.lines.forEach(row=>gap(file,row));
const advised={Elena:{advice:{choice:0}},Daniel:{advice:{choice:1}}};
gaps('exam.js',examStop({...exam,seen:{},conversations:advised}));
gaps('exam.js',examStop({...exam,seen:{}}));
gaps('exam.js',examStop({...exam,seen:{debate:'fear'}}));
gaps('exam.js',examStop({...exam,seen:{lastMeal:true}}));
gaps('exam.js',examStop({...exam,seen:{award:true}}));
gaps('exam.js',examStop({...exam,dawn:{visits:{boots:true}},seen:{award:true}}));
for(const visits of [{class:true},{stair:true}])
  gaps('exam.js',examStop({...exam,dawn:{visits},seen:{lastMeal:true}}));
for(const path of ['study','race'])
  gaps('seasons.js',seasonStop({seasons:true,step:15,cuts:2,seen:{},dawn:{bonds:{Amelia:{done:true,path}}}}));
gaps('seasons.js',seasonStop({seasons:true,step:14,seen:{},dawn:{}}));
gaps('seasons.js',seasonStop({seasons:true,step:14,seen:{bench:'rest',brace:true,shaving:true},dawn:{lessons:{shaving:2}}}));
for(const seen of [{bench:'ask'},{bench:'rest'},{bench:'ask',brace:true},{bench:'rest',brace:true}])
  gaps('seasons.js',seasonStop({seasons:true,step:14,seen,dawn:{}}));
gaps('seasons.js',seasonStop({seasons:true,step:16,seen:{},dawn:{}}));
gap('seasons.js',seasonLine({seasons:true,step:16,line:2,seen:{}}));
for(const fever of [undefined,'watch','cover'])for(const remedy of ['second','third'])
  gaps('seasons.js',seasonStop({seasons:true,step:16,seen:{fever,remedy},dawn:{}}));
// Story pages voiced around a complete take, on every route that words them.
for(const handle of [undefined,'pair','wrap'])
  gaps('seasons.js',seasonStop({seasons:true,step:14,seen:{handle},dawn:{}}));
for(const homework of [undefined,'six','seven'])
  for(const [lessons,shaving] of [[{pear:1}],[{pear:2}],[{},true],[{}]])
    gap('seasons.js',seasonLine({seasons:true,step:15,line:1,seen:{homework,shaving},dawn:{lessons}}));
gaps('seasons.js',seasonStop({seasons:true,step:14,seen:{bench:'rest',brace:true,shaving:true},dawn:{}}));
gap('seasons.js',seasonLine({seasons:true,step:16,line:0,seen:{span:'28'},dawn:{}}));
for(const [step,line] of [[10,2],[12,0],[13,1]]){
  const row=roadLine({dawn:{},age:12,step,line,seen:{safeRoad:true}});
  if(row)gap('settlement.js',row);
}
for(let a=1;a<=6;a++){
  const [,who,text]=roadLine({age:12,step:9,line:2,dawn:{},seen:{safeRoad:true}},String(a));
  const expected=a===2||a===3?'arrival-'+a+'-25':'reply-'+a+'-59';
  assert.equal(recording(who,text,a),'cast/'+expected+'.mp3');
  reached.add(who+' | '+text+' | '+a);
}
for(const [step,line,stem] of [[10,2,'clinic-sheets'],[12,0,'pump-push']]){
  const [,who,text]=roadLine({age:12,step,line,dawn:{},seen:{safeRoad:true}});
  assert.equal(recording(who,text),'cast/'+stem+'.mp3');
}
for(const [key,stem] of [['warn','scarf'],['search','pin'],['freeze','mitten']]){
  const [who,text]=chooseResponse({mem:{}},{dawn:{}},key);
  assert.equal(recording(who,text),'cast/cellar-'+stem+'.mp3');
}
assert.equal(recording('Elias','Softly.'),'cast/bridge-softly.mp3');
// Every portrait answers both the severed thread and the echo at the spring.
for(let a=1;a<=6;a++){
  const call='cast/birches-call-'+a+'.mp3';
  assert.equal(recording('You','Elias?',a),call);
  for(const mode of ['standard','hardcore'])for(const farewell of [undefined,'wick','wrist']){
    const f={dawn:{},campaign:true,edition:1,mode,age:12,step:5,cuts:3,
      interlude:true,dialogueStop:'mareWater',seen:{farewell}};
    const stage=settlementStop(f);
    assert.equal(stage.id,'mareWater');
    assert.equal(stage.lines[1][1],'You');
    const text=springReply(f,String(a));
    assert.equal(text.includes('thread on your wrist'),farewell==='wrist');
    assert.equal(text.includes('white flame'),farewell==='wick');
    assert.equal(text.includes('birches'),!farewell);
    const expected=a===2||a===3?'cast/arrival-'+a+'-'+(farewell==='wick'?23:24)+'.mp3':call;
    assert.equal(recording('You',text,a),expected);
    reached.add('You | '+text+' | '+a);
  }
}
for(const age of [12,15])gaps('years.js',yearStop({dawn:{},step:13,age,
  seen:age===12?{safeRoad:true}:{safeRoad:true,cuffs:'blue',handle:'pair',shadowMark:'leo'}}));
for(const [step,line,shadowMark] of [[14,1],[15,0],[15,0,'chalk'],[15,0,'leo']]){
  const row=familyLine({step,line,seen:{place:1,shadowMark}});
  if(row)gap('years.js',row);
}
for(const result of [undefined,'held','covered'])
  gaps('years.js',yearStop({dawn:{},step:13,age:13,seen:{safeRoad:true,cuffs:'green'},
    roadWatch:result&&{iron:{cart:{result}}}}));
for(const choice of ['help','warn','search','freeze'])
  gap('cellar.js',chooseResponse({mem:{}},{dawn:{}},choice));
// The first practice pull is a resident subtitle, not a story page.
const {interact}=await import('../js/eclipse/household.js');
const house={mem:{},time:0,people:[{name:'Elias'}]};
interact({house},{},{job:'firstPull'});
gap('household.js',[house.speaker,house.text]);
for(const job of ['light','home']){
  const cottage={mem:{},time:0,people:[{name:'Elias'}]};
  interact({house:cottage},{},{job});
  gap('household.js',[cottage.speaker,cottage.text]);
  assert.equal(recording(cottage.speaker,cottage.text),'cast/promise-window.mp3');
}
for(const file of ['cellar.js','exam.js','seasons.js','settlement.js','years.js'])
  for(const id of KNOWN[file])assert(proved.has(id),'not shown by any fixture: '+id);

for(const [page,stem] of branchTakes)
  assert(reached.has(page)||CAST_CUES[stem].quotesOnly,'no save reached '+stem+': '+page);
for(const stem of new Set(branchTakes.values()))
  assert([...reached].some(page=>branchTakes.get(page)===stem),'no save reached '+stem);

// Choices use the runtime's exact match: this hero, these words, a file on disk.
const {HERO_LINES,spokenReply}=await import('../js/eclipse/hero-reply.js');
const exact=new Set();
for(const [stem,cue] of Object.entries(CAST_CUES)){
  assert(existsSync(new URL('../sounds/voice/cast/'+stem+'.mp3',import.meta.url)),stem+' has no audio');
  const quotes=text=>text.match(/“[^”]+”/g);
  // A scene quotes the take exactly, even one recorded without quotation marks.
  const speech=cue.text.startsWith('“')?cue.text:'“'+cue.text+'”';
  for(const text of cue.scenes||[]){
    assert.deepEqual(quotes(text),quotes(speech),stem+' changed spoken words');
    assert.equal(recording(cue.heading||cue.speaker,text,cue.avatar),'cast/'+stem+'.mp3',text);
  }
  for(const text of [cue.text,...(cue.variants||[])]){
    if(cue.quotesOnly){
      assert(quotes(text),stem);
      assert.deepEqual(quotes(text),quotes(cue.text),stem+' changed spoken words');
      assert.equal(recording(cue.speaker,text,cue.avatar),'cast/'+stem+'.mp3',text);
    }
    exact.add(cue.speaker+'\n'+(cue.avatar||'')+'\n'+text);
  }
}
const HEROES=['Shibu','Shino','Vivi','Vita','Seren','Fumiriya'];
const missing={},perHero=HEROES.map(()=>0),csv=[];
const choices=new Set(Object.values(HERO_LINES).flat());
assert.equal(choices.size,111);
for(const text of choices){
  for(let a=1;a<=6;a++)assert(spokenReply(text,a)?.trim(),'silent choice: '+text);
  const heroes=[1,2,3,4,5,6].filter(a=>!exact.has('You\n'+a+'\n'+spokenReply(text,a)));
  if(!heroes.length)continue;
  (missing[heroes.join('')]??=[]).push(text);
  for(const a of heroes){
    perHero[a-1]++;
    csv.push(['choice','You',HEROES[a-1],'hero-reply','','js/eclipse/hero-reply.js',text]);
  }
}
const sortedGaps=gaps=>Object.fromEntries(Object.entries(gaps).map(([k,v])=>[k,[...v].sort()]));
assert.deepEqual(sortedGaps(missing),sortedGaps(HERO_GAPS),
  'hero choice takes changed; check --csv, then update HERO_GAPS');

const people=new Set(['You','Elias','Elena','Daniel','Lily','Leo','Amelia','Examiner Sen','Your mother','Your father']);
const dir=mkdtempSync(join(tmpdir(),'voice-gaps-'));
const found={};
try{
  const out=join(dir,'lines.json');
  execFileSync(process.execPath,[fileURLToPath(new URL('./cast-lines.mjs',import.meta.url)),out],{stdio:'ignore'});
  for(const line of JSON.parse(readFileSync(out,'utf8')).lines){
    // Choices are counted above. Elias's opening takes are marked by the line list.
    const {speaker,text,route,segment,source}=line;
    if(speaker&&segment!=='hero replies'&&!line.recorded&&!narrated(route,text))
      for(const a of speaker==='You'?line.avatars:[''])
        if(!exact.has(speaker+'\n'+a+'\n'+text))csv.push([line.dynamic?'dynamic':'line',speaker,
          a?HEROES[a-1]:'',route,line.routed?'yes':'no',source,text]);
    if(line.dynamic||!line.segment.startsWith('inline')||!people.has(line.speaker)||recorded(line))continue;
    if(line.routed&&!line.heroFiles)continue;
    const file=line.source.split(':')[0].replace(/^js\/(eclipse\/)?/,'');
    (found[file]??=new Set()).add(line.speaker+' | '+line.text);
  }
}finally{rmSync(dir,{recursive:true,force:true})}
const sorted=files=>Object.fromEntries(Object.entries(files).sort().map(([file,lines])=>[file,[...lines].sort()]));
const report=sorted(found);
const expected={};
for(const list of [KNOWN,FALSE_POSITIVE])for(const [file,lines] of Object.entries(list))if(lines.length)(expected[file]??=[]).push(...lines);
if(process.argv.includes('--print'))console.log(JSON.stringify(report,null,1));
assert.deepEqual(report,sorted(expected),'unrecorded lines changed; run node tools/voice-gaps.mjs --print');
const count=list=>Object.values(list).flat().length;
const at=process.argv.indexOf('--csv');
if(at>0){
  const cell=value=>'"'+String(value).replaceAll('"','""')+'"';
  writeFileSync(process.argv[at+1],[['Kind','Speaker','Hero','Route','Player reads it','Source','Exact text'],...csv]
    .map(row=>row.map(cell).join(',')).join('\n')+'\n');
}
console.log('hero choices without a take: '+perHero.reduce((a,b)=>a+b)+' ('+
  HEROES.map((name,i)=>name+' '+perHero[i]).join(', ')+')');
console.log('voice-gaps ok: '+count(KNOWN)+' incomplete, '+count(FALSE_POSITIVE)+' replaced or gesture-voiced, in inline lines only');
