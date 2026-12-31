// node tools/passing-voice.mjs — remarks heard while walking: inventory, playback and the speaker's gesture.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {conversation} from '../js/eclipse/conversations.js';
import {confidences} from '../js/eclipse/confidences.js';
import {districtFor,report,witnessRecall} from '../js/eclipse/charters.js';
import {hearsThreat,rumor} from '../js/eclipse/standing.js';
import {neighborLine} from '../js/eclipse/demeanor.js';
import {greetings,trailLife} from '../js/eclipse/trail-life.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const dir=mkdtempSync(join(tmpdir(),'passing-'));
let rows;
try{
  const out=join(dir,'lines.json');
  assert.equal(spawnSync(process.execPath,['tools/cast-lines.mjs',out]).status,0);
  rows=JSON.parse(readFileSync(out,'utf8')).lines;
}finally{rmSync(dir,{recursive:true,force:true})}
assert.equal(rows.filter(r=>r.scene==='The hare'&&r.segment==='childhood'&&r.text.includes('=')).length,0);
assert(rows.some(r=>r.branch==='outdoor notch'&&r.recorded?.endsWith('/meadow-1379.mp3')));
for(const [branch,n] of [['outdoor lamp',8],['outdoor notch',4]]){
  const lesson=rows.filter(r=>r.branch===branch);
  assert.equal(lesson.length,n,branch);
  for(const line of lesson)assert(line.speaker==='Elias'&&line.recorded,line.text);
}
assert(rows.some(r=>r.route==='story-page'&&r.reader==='Narrator'&&r.recorded?.endsWith('/post-thread.mp3')));
const listed=(speaker,text)=>rows.some(r=>r.speaker===speaker&&r.text===text&&r.routed);
const need=(speaker,text)=>assert(listed(speaker,text),speaker+' is missing: '+text);

for(const [name,lines] of Object.entries(greetings))for(const line of lines)need(name,line);
for(const [id,name] of [['ilsa','Ilsa'],['bram','Old Bram'],['mei','Mei'],['nettle','Nettle'],['kaji','Kaji'],['pell','Pell']])
  for(const familiar of [-2,-1,0,1,2])for(const turn of [0,1])need(name,neighborLine(id,familiar,turn));
need('Reed cutter','Old Bram warned me about you. I’ve nothing in my pockets.');
need('Net mender','There she goes. I used to think it was the fish she came down for.');
need('Elena','See that light? Lily’s waiting up for us.');
need('Elena','We can take the long way if you like.');
need('Elias','Over here, by the post. You’ve gone right past me!');
need('Elias','Smell that? The root’s starting to catch.');
need('Lily','One, two, three… Leo, stop moving them!');
need('Daniel','There. Try leaning on the table now.');
need('Tobin','Step where the nails are. Bram showed me.');
need('Narrator','The hem holds. You can hear the water again.');

// Check every shipped passing take against the real text including the selected
// hero, even where an earlier choice puts the line on another branch.
const passing=Object.entries(CAST_CUES).filter(([key])=>key.startsWith('passing-')||key.startsWith('react-')||key.startsWith('meadow-'));
for(const [key,cue] of passing){
  const file='sounds/voice/cast/'+key+'.mp3';
  assert(rows.some(r=>r.routed&&r.text===cue.text&&r.speaker===cue.speaker&&
    (cue.avatar?r.heroFiles?.[cue.avatar]:r.recorded)===file),key);
}
for(const name of ['Reed cutter','Net mender','Pass courier','Kiln porter']){
  for(const text of greetings[name])assert(passing.some(([,c])=>c.speaker===name&&c.text===text),text);
}
for(const branch of ['why','far']){
  const row=rows.find(r=>r.scene==='Return to the lamp'&&r.branch===branch);
  assert(row?.heroFiles?.[3],branch);
}

const hasTake=(name,text)=>assert(passing.some(([,c])=>c.speaker===name&&c.text===text),name+' / '+text);
for(const name of ['Reed cutter','Net mender','Pass courier','Kiln porter']){
  const area=districtFor(name);
  const projects=['work','care'].map(guild=>{
    const stats={charters:{[area]:{guild,day:1}}};
    const spoken=report(stats,area,2,name);
    hasTake(name,spoken);
    assert.notEqual(report(stats,area,2),spoken);
    return spoken;
  });
  assert.notEqual(...projects);
  const history={testimony:{bram:{take:{day:1,seen:[name]}}},houseWord:{bram:{took:1}}};
  assert(witnessRecall(history,name).fear);
  hasTake(name,witnessRecall(history,name).line);
  history.houseWord.bram.paid=2;
  history.testimony.bram.repay={day:2,seen:[name]};
  hasTake(name,witnessRecall(history,name).line);
  assert(!hearsThreat(history,name,2));
  if(name==='Reed cutter'){
    assert.equal(rumor(history,name,2),'');
    assert(hearsThreat(history,'Kiln porter',2));
    assert(!hearsThreat(history,'Kiln porter',3));
    history.houseWord.kaji={took:1};
    assert(hearsThreat(history,name,2));
    assert.match(rumor(history,name,2),/Kaji/);
  }
  if(area==='iron')hasTake(name,report({lostForest:{cutterCrossed:true}},area,2,name));
  // Replay both answers on a second visit, including an unfriendly response.
  const personal=confidences.get(name);
  for(const [i,branch] of personal.choices.entries())for(const press of [0,1]){
    const f={},first=conversation(f,name,'',null,1);
    first().options.find(o=>o.label===personal.title).select();
    const check=text=>name==='Kiln porter'?hasTake(name,text):need(name,text);
    check(first().text);
    first().options[i].select();
    assert.equal(first().text,branch.answer);check(first().text);
    const saved=JSON.parse(JSON.stringify(f));
    const next=conversation(saved,name,'',null,2);
    next().options.find(o=>o.label==='About my advice').select();
    assert.equal(next().text,branch.after);check(next().text);
    next().options[press].select();
    assert.equal(next().text,press?personal.boundary:branch.secret);check(next().text);
    assert.equal(conversation(saved,name,'',null,3)().rank,press?'Keeping a distance':'In your corner');
  }
}

// Bodies are matched by shown name, so no two casts that can talk may share one.
const game=read('js/game.js');
const company=Object.values(new Function('return ({'+game.split('const roadCompany={')[1].split('\n};')[0]+'})')()).map(row=>row[0]);
const cast=[...trailLife.filter(r=>r[1]==='person').map(r=>r[0]),...company,
  'Ilsa','Old Bram','Mei','Nettle','Kaji','Pell',
  'Elias','Elena','Daniel','Amelia','Leo','Lily','Sen','Hana','Kei','Yui','Patient'];
assert.equal(new Set(cast).size,cast.length);

// A new caller of greetTraveler needs its speakers added to tools/cast-lines.mjs.
const world=read('js/r3d/world3d.js');
assert.equal(world.split('G.greetTraveler(').length-1,2);

// The body that owns a recording talks for as long as it plays, whatever its pose says.
const from=world.indexOf('    let voiceLevel,speaking=false;'),to=world.indexOf('    animate(c.ch,',from);
assert(from>0&&to>from);
const role=new Function('voiceFrame','hero','frameChild','st','e',world.slice(from,to)+'return {speaking,voiceLevel}');
const frame={speaker:'Elena',level:.4};
assert.deepEqual(role(frame,false,null,{talk:false},{voiceRole:'Elena'}),{speaking:true,voiceLevel:.4});
assert.deepEqual(role(frame,false,null,{},{voiceRole:'Elias'}),{speaking:false,voiceLevel:0});
assert.deepEqual(role(undefined,false,null,{},{voiceRole:'Elena'}),{speaking:false,voiceLevel:undefined});
// Exercise the renderer's flags, including a pose that would otherwise keep the
// previous speaker talking during somebody else's reply.
const flags=world.slice(to,world.indexOf('    /* Footing.',to));
const input=name=>flags.match(new RegExp('\\b'+name+': *([^,]+),'))[1];
const gesture=new Function('voiceFrame','st','e','perform',
  'const hero=false,frameChild=null;'+world.slice(from,to)+
  'return {talk:'+input('talk')+',listening:'+input('listening')+'}');
const listening={talk:false,listening:true},talking={talk:true,listening:false};
const elena={voiceRole:'Elena'};
assert.deepEqual(gesture(frame,listening,elena,true),talking);
assert.deepEqual(gesture({speaker:'You',caption:true},talking,elena,true),{talk:false,listening:false});
assert.deepEqual(gesture(null,talking,elena,true),talking);
assert.deepEqual(gesture({speaker:'Narrator',level:.7},listening,elena,true),listening);
console.log('Passing remarks are listed by speaker and the speaker gestures while recorded');
