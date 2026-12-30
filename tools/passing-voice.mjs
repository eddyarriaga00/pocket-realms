// node tools/passing-voice.mjs — remarks heard while walking: inventory, playback and the speaker's gesture.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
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
need('You','The hem holds. Now I can hear the water again.');

// Check every shipped passing take against the real text including the selected
// hero, even where an earlier choice puts the line on another branch.
const passing=Object.entries(CAST_CUES).filter(([key])=>key.startsWith('passing-'));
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
assert(world.includes('talk: st.talk||speaking,')&&world.includes('listening:st.listening&&!speaking,'));
console.log('Passing remarks are listed by speaker and the speaker gestures while recorded');
