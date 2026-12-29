// Story answers start unfocused, on first and delayed pages. node tools/neutral-choice.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

let focused=null,frames=[],dialog;
function node(tag='div'){
  const kids=[],found={};
  const el={tag,kids,style:{},dataset:{},isConnected:true,hidden:false,disabled:false,open:false,textContent:'',
    classList:{add(){},remove(){},toggle(){},contains:()=>false},
    get children(){return kids},get childElementCount(){return kids.length},get firstChild(){return kids[0]},
    querySelector(q){return q==='footer button'?this.querySelector('footer').kids[0]:found[q]??=node()},
    querySelectorAll(q){return q==='footer button'?this.querySelector('footer').kids:[]},
    append(...x){kids.push(...x)},replaceChildren(...x){if(kids.includes(focused))focused=null;kids.splice(0,kids.length,...x)},
    contains:x=>kids.includes(x),focus(){focused=this},matches:()=>false,
    setAttribute(){},removeAttribute(){},addEventListener(){},remove(){},
    // Like a browser, showModal takes the first button unless script moves focus.
    showModal(){this.open=true;const first=found.footer?.kids[0];if(first)focused=first},close(){this.open=false}};
  return el;
}
globalThis.document={hidden:false,body:{...node(),append:x=>dialog=x},createElement:node,querySelector:()=>null,addEventListener(){},removeEventListener(){}};
globalThis.window=globalThis;
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.requestAnimationFrame=fn=>frames.push(fn);
const {forestScene}=await import('../js/eclipse/forest.js');
const {insert,currentInsert}=await import('../js/eclipse/insert.js');
const answers=()=>dialog.querySelector('footer').kids;
function key(name){
  let used=false;
  dialog.onkeydown({key:name,target:focused,currentTarget:dialog,repeat:false,stopPropagation(){},preventDefault(){used=true}});
  return used;
}
function neutralThenArrows(){
  assert.equal(focused,dialog,'no answer is preselected');
  for(const name of ['Enter',' '])assert.equal(key(name),false);
  assert.equal(focused,dialog);
  key('ArrowDown');assert.equal(focused,answers()[0]);
  key('ArrowDown');assert.equal(focused,answers()[1]);
}

forestScene({step:-1,age:7,line:0},()=>{},()=>{},{lines:[['bank','Name','Pip or Thimble?']],choices:[['Pip','Pip'],['Thimble','Thimble']]});
neutralThenArrows();
dialog.close();

frames=[];
insert('rope','Title',['Words.'],()=>{},{cues:[],duration:.1,answers:[['One',1],['Two',2]]});
assert.equal(focused,answers()[0],'a lone Skip takes focus');
for(let i=1;currentInsert()&&answers().length<2&&i<50;i++)frames.shift()(performance.now()+i*100);
assert.equal(answers().length,2);
neutralThenArrows();

// The Talk panel: arrows choose, Enter stays with the chosen button.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const from=game.indexOf("  if ($('#talk').classList.contains('open')");
const block=game.slice(from,game.indexOf('  // Menu activation',from));
const {focusStory,arrowChoice}=await import('../js/neutral-choice.js');
const list=[node('button'),node('button')];
const panel={classList:{contains:()=>true},hidden:false,contains:x=>list.includes(x),querySelectorAll:()=>list};
const talk=vm.createContext({$:()=>panel,cine:{},arrowChoice});
vm.runInContext('function press(e){'+block+'return "game"}',talk);
const send=(code,target)=>talk.press({code,key:code,target,preventDefault(){}});
focused=null;
send('ArrowDown',null);assert.equal(focused,list[0]);
assert.equal(send('Enter',list[0]),undefined,'the game leaves Enter to the button');
talk.cine=null;focused=null;
assert.equal(send('ArrowDown',null),'game','walking keys stay with a free conversation');

// Rows with several answers carry no accent.
for(const line of game.split('\n'))
  if(line.includes('#talkBtns')&&line.split('<button').length>2)assert.doesNotMatch(line,/class="(go|cvGo)"/);
assert.doesNotMatch(game,/class="cvGo"/);
{ // several answers: nothing preselected, arrows choose deliberately
  let focused=null;
  const el=name=>({name,focus(){focused=this}});
  const box=el('box'),list=[el('Pip'),el('Thimble')];
  focusStory(box,list);assert.equal(focused,box);assert.equal(box.tabIndex,-1);
  const press=(key,target)=>{let stopped=false;arrowChoice({key,target,preventDefault(){stopped=true}},list);return stopped};
  assert.equal(press('Enter',box),false);assert.equal(focused,box);
  press('ArrowDown',box);assert.equal(focused,list[0]);
  press('ArrowRight',list[0]);assert.equal(focused,list[1]);
  press('ArrowDown',list[1]);assert.equal(focused,list[0]);
  focused=box;press('ArrowUp',box);assert.equal(focused,list[1]);
  focusStory(box,[list[0]]);assert.equal(focused,list[0],'Continue still takes focus');
}
for(const file of ['eclipse','prologue'])
  assert.doesNotMatch(readFileSync(new URL('../css/'+file+'.css',import.meta.url),'utf8'),/\.choice button:first-child/);
console.log('neutral choices ok');
