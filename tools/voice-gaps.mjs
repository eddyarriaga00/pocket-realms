// node tools/voice-gaps.mjs — fixed lines of named family characters with no recording
// of their exact words by that speaker. Not a complete coverage audit: dynamic text,
// other speakers and lines with no speaker are not checked.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CAST_CUES} from '../js/eclipse/cast-cues.js';
import {VOICE_LINES,narrated} from '../js/eclipse/voice.js';

// Source file → speaker | whole line. The inventory cannot tell whether a
// fragment is later composed into a recorded page, so check in play before recording.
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
  "Daniel | “I can’t ask you to stay because I’m afraid.”",
  "Daniel | “I was waiting for your step on the landing. All I heard was that bench splitting. Who’ll hear you coming in at Aetheris?”",
  "Elena | “I gave the child the key with the blue scrap. No questions. You taught me that. Now let’s find someone who can teach you to use that blade safely.”",
  "Examiner Sen | The register opens.",
  "Leo | “I left room for yours.” There’s a spot of gravy exactly where you’re meant to sign.",
  "Lily | She shakes out both your boots. A copper falls out. “You can have that one.”",
 ],
 'forest.js':[
  "Elias | Go on. I’ve got the door.",
  "You | Elias?",
 ],
 'game.js':[
  "Elias | There you are. Now go.",
  "You | You step aside and hold out your hand. “In you go, stranger.”",
 ],
 'household.js':[
  "Elias | One pull means “wait.” Two means “I’m safe.” Give it one more tug.",
 ],
 'hunt.js':[
  "Elias | I hear you! Run past the red banners!",
  "Elias | Knock twice if you can hear me!",
 ],
 'seasons.js':[
  "Amelia | Amelia covers her answer. “No ties this time. Eight posts, four paces apart. How far from the first to the last?”",
  "Amelia | She slides a bead along your string. “One bead for each gap, remember? Eight posts, four paces apart. How far from the first post to the last?”",
  "Amelia | “I saw the bench. Can’t even feel the join.” Amelia waits while you rinse off the dust. “Lily left something in your coat pocket.”",
  "Daniel | “Cut a pear and it sits there. Cut this cord and the branch springs back. Stand to one side.” You draw your blade.",
  "Lily | “Third bell. I’ll mark the hour.” She draws a line on the doorframe. You steady the spoon and Leo swallows.",
 ],
 'settlement.js':[
  "Amelia | “Clean sheets for the infirmary. Take that side of the basket. I’ll take this one.”",
  "Elena | “His fever’s broken. Come home for supper. When you’re fifteen, you can decide if you want us as foster parents. That bed is yours from tonight.”",
  "Leo | “It sticks there. Put your hand next to mine. Now push!”",
  "Leo | “When Dad can walk again, will you have to go back to the forest?” You tell Leo you don’t know. He takes the heavy side of the pitcher.",
  "You | Two knocks. You look up at the white flame in the lamp. Then Kasumi snorts and rattles the rail again. “Coming.”",
  "You | You almost tug the thread to answer the two knocks. Then the mare snorts. “Coming, Kasumi.”",
  "You | “Where do I sleep?” The question comes out small. You try again. “I can take the floor.”",
 ],
 'years.js':[
  "Amelia | “Watch my hands.” Amelia ties two red ribbons to the post. “See the blue knot between them? That’s how far your blade can go.”",
  "Elena | “Hold out your arms. See these three rows of stitches? Elias picked a different green for each one.”",
  "Elena | “You’ll always have a place here.” She slides the sixth bowl across the table.",
  "Lily | “He left three inches of cloth folded inside.” Lily turns the cuff over. “Shall I keep his stitches showing or cover them with blue?”",
  "Lily | “Last inch.” She lets out the cuff. “We’ll have to make you a new coat next year.”",
 ],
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
const people=new Set(['You','Elias','Elena','Daniel','Lily','Leo','Amelia','Examiner Sen','Your mother','Your father']);
const dir=mkdtempSync(join(tmpdir(),'voice-gaps-'));
const found={};
try{
  const out=join(dir,'lines.json');
  execFileSync(process.execPath,[fileURLToPath(new URL('./cast-lines.mjs',import.meta.url)),out],{stdio:'ignore'});
  for(const line of JSON.parse(readFileSync(out,'utf8')).lines){
    if(line.routed||line.dynamic||!line.segment.startsWith('inline')||!people.has(line.speaker)||recorded(line))continue;
    const file=line.source.split(':')[0].replace(/^js\/(eclipse\/)?/,'');
    (found[file]??=new Set()).add(line.speaker+' | '+line.text);
  }
}finally{rmSync(dir,{recursive:true,force:true})}
const report=Object.fromEntries(Object.entries(found).sort().map(([file,lines])=>[file,[...lines].sort()]));
if(process.argv.includes('--print'))console.log(JSON.stringify(report,null,1));
assert.deepEqual(report,KNOWN,'unrecorded lines changed; run node tools/voice-gaps.mjs --print');
console.log('voice-gaps ok: '+Object.values(KNOWN).flat().length+' known gaps in the lines checked');
