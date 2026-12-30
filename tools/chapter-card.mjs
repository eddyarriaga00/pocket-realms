// Chapter openings: what is owed after a reload, and a card that cannot be skipped.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createChapterCard,chapterDue} from '../js/eclipse/chapter-card.js';

const base={campaign:true,edition:1};
const owed={4:{...base,chapterDue:4,step:0,dawn:{intro:1}},
  5:{...base,chapterDue:5,step:2,seen:{farewell:'wick'}},
  6:{...base,chapterDue:6,step:3,line:0}};
for(const [n,f] of Object.entries(owed)){
  assert.equal(chapterDue(f),Number(n));
  // A progressed save from before the marker never gains a card.
  const {chapterDue:marker,...old}=f;
  assert.equal(chapterDue(old),0);
  assert.equal(chapterDue({...f,done:true}),0);
  assert.equal(chapterDue({...f,away:true}),0);
}
assert.equal(chapterDue({...owed[4],step:1}),0);
assert.equal(chapterDue({...owed[5],step:3}),0);
assert.equal(chapterDue({...owed[6],awakened:true}),0);

function rig({clip,seconds=0,reading=()=>({title:'Title',sub:'Sub',text:'Four words of speech.'})}={}){
  const r={queue:[],now:0,visible:true,done:0,plays:[],polls:0,stops:0,nodes:0,cam:{yaw:1}};
  const element=()=>({hidden:false,scrollHeight:0,clientHeight:0,classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},querySelector:()=>({}),remove(){r.nodes--}});
  const doc={createElement:element,body:{appendChild(){r.nodes++},classList:{add(){},remove(){}}}};
  r.card=createChapterCard({reading,doc,frame:fn=>r.queue.push(fn),visible:()=>r.visible,gentle:()=>false,
    camera:()=>r.cam,voice:()=>({play(who,text){r.plays.push([who,text]);if(clip===null)return null;
      return {held(){r.polls++;return r.now<seconds*1000},stop(){r.stops++}}}})});
  r.run=secs=>{for(let t=0;t<secs*10;t++){const fn=r.queue.shift();if(!fn)return;r.now+=100;fn(r.now)}};
  r.show=()=>r.card.show(4,{},()=>r.done++);
  return r;
}

// Muted or missing audio still leaves the words up long enough to read.
let r=rig({clip:null});r.show();r.run(4);
assert.equal(r.done,0);assert.ok(r.card.showing);assert.equal(r.nodes,1);
r.run(4);assert.equal(r.done,1);assert.ok(!r.card.active);assert.equal(r.nodes,0);
assert.ok(Math.abs(r.cam.yaw-1)<1e-9,'the camera ends where it began');

// A recording holds the card until it ends, and is asked on every visible frame.
r=rig({seconds:20});r.show();r.run(15);
assert.equal(r.done,0);assert.deepEqual(r.plays,[['Narrator','Four words of speech.']]);
assert.ok(r.polls>=148);
r.run(8);assert.equal(r.done,1);assert.equal(r.stops,1);

// Hidden time neither starts the voice nor counts as reading.
r=rig({clip:null});r.visible=false;r.show();r.run(30);
assert.equal(r.done,0);assert.equal(r.plays.length,0);assert.ok(r.card.active&&!r.card.showing);
r.visible=true;r.run(8);assert.equal(r.done,1);

// Cleanup stops the voice and never moves the story.
r=rig({seconds:20});r.show();r.run(1);r.card.stop();r.run(30);
assert.equal(r.done,0);assert.equal(r.stops,1);assert.equal(r.nodes,0);

// A missing or broken page never blocks a journey.
for(const reading of [()=>null,()=>{throw Error('no page')}]){
  const warn=console.warn;console.warn=()=>{};
  r=rig({reading});r.show();r.run(1);console.warn=warn;
  assert.equal(r.done,1);assert.ok(!r.card.active);
}

const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
for(const n of [4,5,6])assert.match(game,new RegExp('chapterDue ?= ?'+n));
console.log('chapter-card ok');
