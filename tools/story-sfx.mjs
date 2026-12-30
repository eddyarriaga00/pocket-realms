// Drives the real forestScene() and practiceCut() buttons against a minimal DOM stub.
import assert from 'node:assert/strict';
import {forestScene} from '../js/eclipse/forest.js';
import {insert} from '../js/eclipse/insert.js';
import {practiceCut} from '../js/eclipse/precision.js';
import {fakeFrames,read} from './read-time.mjs';

function node(){
  const found={},kids=[];
  return {dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},
    kids,get childElementCount(){return kids.length},get firstChild(){return kids[0]??=node()},open:false,isConnected:true,hidden:false,textContent:'',
    querySelector:q=>found[q]??=node(),querySelectorAll:()=>[],contains:()=>true,
    append(...x){kids.push(...x)},replaceChildren(){kids.length=0},remove(){},setAttribute(){},getAttribute:()=>null,
    removeAttribute(){},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false}};
}
let dialog,heard=[];
globalThis.document={hidden:false,body:{...node(),append:x=>dialog=x},createElement:node,querySelector:()=>null,addEventListener(){},removeEventListener(){}};
globalThis.window=globalThis;
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
fakeFrames();
globalThis.__lessonSound=cue=>heard.push(cue);
// Frames run while reading play their own cues. Only the press is under test.
const press=b=>{const kept=heard.length;read();heard.length=kept;b.onclick({stopPropagation(){}})};
const buttons=()=>dialog.querySelector('footer').kids;

function story(part){
  forestScene({step:-1,age:12,line:0},()=>{},()=>{},part);
  heard=[];press(buttons()[0]);dialog.close();return heard;
}
const page=['bank','Title','Words.'];
assert.deepEqual(story({lines:[page],action:'Continue'}),[],'turning a page is quiet');
assert.deepEqual(story({lines:[page],action:'Hang it back'}),['storyStep']);
assert.deepEqual(story({lines:[page],choices:[['a','One'],['b','Two']]}),['choiceSeal']);

function cut(start){
  start();
  heard=[];press(buttons()[0]); // Skip
  assert.deepEqual(heard,[],'skipping is quiet');
  press(buttons()[0]);return heard;
}
const made=options=>cut(()=>insert('rope','Title',['Words.'],()=>{},{...options,cues:[],sound:globalThis.__lessonSound}));
assert.deepEqual(made({}),[]);
assert.deepEqual(made({exit:'Continue'}),[]);
assert.deepEqual(made({exit:'Coil the cord'}),['storyStep']);
assert.deepEqual(made({exit:'Back to the storm'}),['menuBack']);
assert.deepEqual(made({answers:[['Knock back','answer']]}),['choiceSeal']);
assert.deepEqual(cut(()=>practiceCut(node(),'seal',()=>{},globalThis.__lessonSound)),[],'the explicit Continue exit is quiet');
assert.deepEqual(cut(()=>practiceCut(node(),'seal',()=>{},globalThis.__lessonSound,true)),['storyStep']);
console.log('story sfx ok');
