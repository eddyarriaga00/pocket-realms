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
 'cellar.js':[
  "Amelia | Under the ledger! This brass pin fits the cellar hinge.",
  "Daniel | Take my wedge. Red thread’s on the desk.",
  "Elena | Lily, take Leo. Daniel, the south door. Here, tie my scarf round that knee.",
  "Lily | Take my mitten. Step with me. One, two.",
 ],
 'exam.js':[
  "Amelia | Amelia slips her ruler into your bag. “For the rematch. You still owe me a question.”",
  "Daniel | You make it down all six steps in silence. Daniel catches you at the door. “I’d rather you woke me. I want to see you off.”",
  "Daniel | “I was waiting for your step on the landing. All I heard was that bench splitting. Who’ll hear you coming in at Aetheris?”",
  "Elena | “I gave the child the key with the blue scrap. No questions. You taught me that. Now let’s find someone who can teach you to use that blade safely.”",
  "Lily | She shakes out both your boots. A copper falls out. “You can have that one.”",
 ],
 'forest.js':[
  "Elias | Go on. I’ve got the door.",
  "You | Elias?",
 ],
 'game.js':[
  "Elias | There you are. Now go.",
 ],
 'household.js':[
  "Elias | One pull means “wait.” Two means “I’m safe.” Give it one more tug.",
 ],
 'hunt.js':[
  "Elias | I hear you! Run past the red banners!",
  "Elias | Knock twice if you can hear me!",
 ],
 'seasons.js':[
  "Daniel | “Cut a pear and it sits there. Cut this cord and the branch springs back. Stand to one side.” You draw your blade.",
 ],
 'settlement.js':[
  "Amelia | “Clean sheets for the infirmary. Take that side of the basket. I’ll take this one.”",
  "Elena | “His fever’s broken. Come home for supper. When you’re fifteen, you can decide if you want us as foster parents. That bed is yours from tonight.”",
  "Leo | “It sticks there. Put your hand next to mine. Now push!”",
  "You | Two knocks. You look up at the white flame in the lamp. Then Kasumi snorts and rattles the rail again. “Coming.”",
  "You | You almost tug the thread to answer the two knocks. Then the mare snorts. “Coming, Kasumi.”",
  "You | “Where do I sleep?” The question comes out small. You try again. “I can take the floor.”",
 ],
 'years.js':[
  "Amelia | “Watch my hands.” Amelia ties two red ribbons to the post. “See the blue knot between them? That’s how far your blade can go.”",
  "Elena | “Hold out your arms. See these three rows of stitches? Elias picked a different green for each one.”",
  "Elena | “You’ll always have a place here.” She slides the sixth bowl across the table.",
  "Lily | “He left three inches of cloth folded inside.” Lily turns the cuff over. “Shall I keep his stitches showing or cover them with blue?”",
 ],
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
const HERO_GAPS={
  '1':[
    'She left our door.', 'She came to the door.', 'Send a pair to check the road',
    'Check names against the roster', 'Start by blaming the wood.', 'What did you do before?',
    'I’m sorry, Pell.', 'Would you go back?', 'What should I watch for out there?',
    'Who are you, really?', 'How do I answer that?', 'They don’t scare me.',
    'Thanks, Kaji.', 'Why did you leave the watch?', 'This is just my face.',
    'You did right.', 'Was it worth it?', 'Who left that egg with you?',
    'You’re good company.', 'I can ask after her.', 'What was her name?',
    'Talk to me about cooking.', 'Tell me about yourself.', 'Burnt edges are the best part.',
    'What goes in the broth?', 'That’s a lot of care in a bowl.', 'If it tastes like this, it was real.',
    'Memory makes things up.', 'How are you holding up?'
  ],
  '123456':[
    '“I’ll keep the lamp lit.”', '“You gave me a home.”', 'Yes. I want to stay.',
    'Can I have time?', 'What would Elias want?', 'Twenty-eight paces',
    'Thirty-two paces', 'At the third bell', 'At the second bell',
    'One hundred', 'Who is already inside?', 'May I see the duty roster?',
    'Two on the wall', 'Five on the wall', '“I’ll come with you.”',
    'I’ll ask for a spotter.', 'What if I stay?', 'I was scared too.'
  ],
  '146':[
    'I’ll let you work.', 'Any word from the road?', 'Can you show me the way?'
  ],
  '46':[
    'I’ll remember that.'
  ],
  '6':[
    'Never mind, thanks.', 'See you around.', 'Can I ask something else?',
    'Tell me about the lamps.', 'What about you?', 'About that blank line…',
    'Not much.', 'That sounds lonely.'
  ],
  '16':[
    'Tell me about the animals.', 'Which is your favourite?', 'You really love them.'
  ]
};

const norm=text=>text.toLowerCase().replace(/^\([a-z ]+\)\s*/,'').replace(/[^a-z0-9]+/g,' ').trim();
const takes=new Map();
const key=(speaker,text)=>(speaker==='Sen'?'Examiner Sen':speaker)+'\n'+norm(text);
for(const cue of Object.values(CAST_CUES)){
  const id=key(cue.speaker,cue.text);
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
const {roadLine,settlementStop}=await import('../js/eclipse/settlement.js');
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
  shows('exam.js',examStop({...exam,seen:{debate}}),'promiseHome',[null,null]);
shows('exam.js',examStop({...exam,seen:{review:true}}),'award',[null,null]);
// Saves interrupted on either page resume on the same replacements.
for(const id of ['promiseHome','award'])
  shows('exam.js',examStop({...exam,seen:{},interlude:true,dialogueStop:id}),id,[null,null]);
for(const fever of [undefined,'watch','cover'])for(const remedy of ['second','third'])
  shows('seasons.js',seasonStop({seasons:true,dawn:{},step:16,seen:{fever,remedy}}),'vigil',[null,null]);
for(const cuffs of [undefined,'green','blue'])
  shows('years.js',yearStop({dawn:{},step:13,age:15,seen:{safeRoad:true,cuffs,handle:'pair',shadowMark:'leo'}}),
    'place',[null,'cast/meadow-296.mp3','cast/meadow-297.mp3']);
assert.equal(DEEDS.invite.label,'Step aside');
for(let avatar=1;avatar<=6;avatar++)assert(Object.values(CAST_CUES).some(c=>
  c.speaker==='You'&&c.avatar===avatar&&c.text==='“In you go, stranger.”'));

// Check actual resume rows. Partial pages must only play for the approved portraits.
const branchTakes=new Map();
for(const [stem,cue] of Object.entries(CAST_CUES))if(cue.quotesOnly){
  for(const text of [cue.text,...(cue.variants||[])])
    branchTakes.set(cue.speaker+' | '+text+' | '+(cue.avatar||''),stem);
}
const reached=new Set();
const proved=new Set();
const gap=(file,row)=>{
  const [speaker,text]=row.slice(-2),id=speaker+' | '+text;
  const missing=KNOWN[file].includes(id);
  for(let a=1;a<=(speaker==='You'?6:1);a++){
    const stem=branchTakes.get(id+' | '+(speaker==='You'?a:''));
    if(!missing&&!stem)continue;
    if(stem)reached.add(stem);
    assert.equal(recording(speaker,text,a),stem?'cast/'+stem+'.mp3':null,id+' portrait '+a);
  }
  proved.add(id);
};
const gaps=(file,stop)=>stop?.lines.forEach(row=>gap(file,row));
const advised={Elena:{advice:{choice:0}},Daniel:{advice:{choice:1}}};
gaps('exam.js',examStop({...exam,seen:{},conversations:advised}));
gaps('exam.js',examStop({...exam,seen:{award:true}}));
gaps('exam.js',examStop({...exam,dawn:{visits:{boots:true}},seen:{award:true}}));
for(const visits of [{class:true},{stair:true}])
  gaps('exam.js',examStop({...exam,dawn:{visits},seen:{lastMeal:true}}));
for(const path of ['study','race'])
  gaps('seasons.js',seasonStop({seasons:true,step:15,cuts:2,seen:{},dawn:{bonds:{Amelia:{done:true,path}}}}));
gaps('seasons.js',seasonStop({seasons:true,step:14,seen:{},dawn:{}}));
gaps('seasons.js',seasonStop({seasons:true,step:14,seen:{bench:'rest',brace:true,shaving:true},dawn:{lessons:{shaving:2}}}));
for(const [step,line] of [[9,2],[10,2],[12,0],[13,1]]){
  const row=roadLine({dawn:{},age:12,step,line,seen:{safeRoad:true}});
  if(row)gap('settlement.js',row);
}
// The two mare replies are for Hardcore and older saves.
for(const farewell of [undefined,'wick'])
  gaps('settlement.js',settlementStop({dawn:{},campaign:true,edition:1,mode:'hardcore',age:12,step:5,cuts:3,
    interlude:true,dialogueStop:'mareWater',seen:{farewell}}));
for(const age of [12,15])gaps('years.js',yearStop({dawn:{},step:13,age,
  seen:age===12?{safeRoad:true}:{safeRoad:true,cuffs:'blue',handle:'pair',shadowMark:'leo'}}));
for(const [step,line] of [[14,1],[15,0]]){
  const row=familyLine({step,line,seen:{place:1}});
  if(row)gap('years.js',row);
}
for(const choice of ['help','warn','search','freeze'])
  gap('cellar.js',chooseResponse({mem:{}},{dawn:{}},choice));
for(const file of ['cellar.js','exam.js','seasons.js','settlement.js','years.js'])
  for(const id of KNOWN[file])assert(proved.has(id),'not shown by any fixture: '+id);

for(const stem of new Set(branchTakes.values()))
  assert(reached.has(stem),'no save reached '+stem);

// Choices use the runtime's exact match: this hero, these words, a file on disk.
const {HERO_LINES}=await import('../js/eclipse/hero-reply.js');
const exact=new Set();
for(const [stem,cue] of Object.entries(CAST_CUES)){
  assert(existsSync(new URL('../sounds/voice/cast/'+stem+'.mp3',import.meta.url)),stem+' has no audio');
  const quotes=text=>text.match(/“[^”]+”/g);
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
for(const text of new Set(Object.values(HERO_LINES).flat())){
  const heroes=[1,2,3,4,5,6].filter(a=>!exact.has('You\n'+a+'\n'+text));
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
for(const list of [KNOWN,FALSE_POSITIVE])for(const [file,lines] of Object.entries(list))(expected[file]??=[]).push(...lines);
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
