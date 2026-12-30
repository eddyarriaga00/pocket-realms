// Drives the real forestScene() and visit() against a minimal DOM stub.
import assert from 'node:assert/strict';
import {forestScene} from '../js/eclipse/forest.js';
import {visit,nearbyVisits} from '../js/eclipse/evenings.js';
import {passage} from '../js/eclipse/passage.js';
import {winterGoal,advanceWinter,winterNotes} from '../js/eclipse/winter.js';
import {winterMemories} from '../js/eclipse/winter-memories.js';
import {westRoadShot} from '../js/eclipse/director.js';
import {fakeFrames,read} from './read-time.mjs';

function node(){
  const found={},kids=[];
  const base={dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},
    kids,get firstChild(){return kids[0]??=node()},open:false,isConnected:true,hidden:false,textContent:'',
    querySelector:q=>found[q]??=node(),querySelectorAll:()=>[],contains:()=>true,
    append(...x){kids.push(...x)},after(){},prepend(){},replaceWith(){},before(){},replaceChildren(){kids.length=0},remove(){},
    setAttribute(){},getAttribute:()=>null,removeAttribute(){},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false},
    getBoundingClientRect:()=>({width:0,height:0,top:0,left:0})};
  return base;
}
let dialog;
globalThis.document={hidden:false,body:{...node(),append:x=>dialog=x},createElement:node,querySelector:()=>null,addEventListener(){},removeEventListener(){}};
globalThis.window=globalThis;
globalThis.Image=function(){return node()};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
fakeFrames();
globalThis.cancelAnimationFrame=()=>{};

// Winter progress earned only through real play, one quest at a time.
const played={campaign:true,edition:1,age:12,step:5,cuts:3,seen:{},dawn:{},winter:{index:0,step:0,beat:0}};
const earnedAt=[0];
while(played.winter.index<10){
  played.winter.active=true;
  const index=played.winter.index;
  while(played.winter.index===index){const a=winterGoal(played);advanceWinter(played,a.answer?.[played.winter.beat]??0)}
  earnedAt.push(winterMemories(played).length);
}
assert.deepEqual(earnedAt,[0,0,1,2,2,2,2,2,3,3,4]);

const show=(state,part)=>{
  forestScene(state,()=>{},()=>{},part);
  const text=dialog.querySelector('p').textContent;
  dialog.close();
  return text;
};
const base=extra=>({campaign:true,edition:1,age:12,seen:{},dawn:{},...extra});
const skipped=[undefined,{index:0}];
const check=(label,make,page,added)=>{
  const line=winter=>{const f=make();f.winter=winter;const part=passage(f);assert(part,label+' scene');f.line=page;return show({step:-1,age:f.age,line:page,winterStory:f,response:"help"},part)};
  const plain=line(skipped[0]);
  assert.equal(line(skipped[1]),plain,label);
  const earned=line({index:10});
  assert.notEqual(earned,plain,label);
  assert.match(earned,added,label);
};
check('well',()=>base({step:9,seen:{safeRoad:true}}),1,/Ice, amber, ice.*come get me/);
for(const guyRope of [true,false])check('shelter',()=>base({step:9,seen:{safeRoad:true,boundary:'teach',guyRope},dawn:{trust:{Daniel:1}}}),0,/blankets.*child’s coat/);
for(const rest of ['song','shoulder'])check('cart',()=>base({step:8,seen:{rest}}),0,/handcart.*lamp/);

// A saved third page: only a recorded supper choice reaches the cart close-ups.
for(const rest of ['song','shoulder'])for(const [lastSupper,page] of [[true,0],['chair',0],['rag',2],['stool',2]]){
  const f=base({step:8,line:2,interlude:true,dialogueStop:'safeRoad',seen:{rest},child:{said:{lastSupper}}});
  const part=passage(f),shown=[];
  forestScene(f,()=>{},()=>{},part,undefined,false,{onPage:index=>shown.push([index,part.lines[index][0]])});
  dialog.close();
  assert.deepEqual(shown,[[page,'home']]);
  const shot=westRoadShot(f,'home',page,4,true,false);
  const board=westRoadShot(f,'home',0,4,true,false);
  if(page)assert.notDeepEqual(shot,board);
  else assert.deepEqual(shot,board);
}

// Age-15 rescue with either choice, then the school-route sickness.
for(const rescue of ['bridge','straps']){
  const home=winter=>show(base({age:15,step:8,line:2,dawn:undefined,rescue,winter}));
  const plain=home(undefined);
  assert.equal(home({index:0}),plain);
  assert.match(home({index:10}),/Elias taught me.*fresh oil/);
}
check('fever',()=>base({step:16,age:16,seasons:1,seen:{shelter:'drip'}}),0,/cloth.*fever tea/);
check('dose',()=>base({step:16,age:16,seasons:1,seen:{shelter:'drip',fever:'watch'}}),0,/first bell.*two more bells/);

const broth=(winter,assisted)=>{
  const f=base({step:10,winter,seen:{shelter:'drip'},dawn:assisted?{bonds:{Elena:{path:'share',done:true}}}:{}});
  const station=nearbyVisits(f,414.5,196.5).find(v=>v.id==='broth');
  assert(station,'broth is offered');
  visit(f,[station],()=>{},()=>{});
  const panel=dialog,press=b=>{read();b.onclick({stopPropagation(){}})};
  const buttons=()=>panel.querySelector('div').kids;
  press(buttons()[0]);
  if(!assisted){
    // Picking herbs comes first; finish that insert to reach the pot.
    const herbs=dialog;
    for(let n=0;n<9&&panel.querySelector('p').textContent.indexOf('Rinse off')<0;n++){
      const next=[...herbs.kids,...herbs.querySelector('footer').kids].find(b=>b.onclick)||herbs.querySelector('button');
      press(next);
    }
  }
  return {text:panel.querySelector('p').textContent,choices:buttons().length,visits:f.dawn.visits};
};

for(const assisted of [true,false]){
  const plain=broth(undefined,assisted),earned=broth({index:10},assisted);
  assert.equal(broth({index:0},assisted).text,plain.text);
  assert.equal(earned.choices,plain.choices);
  assert.equal(earned.visits,undefined,'nothing is chosen or recorded');
  if(assisted)assert.equal(earned.text,plain.text);
  else assert.match(earned.text,/fever tea.*Rinse off.*bruise.*off the heat/);
}

// The journal signpost stays off Classic, older and unstarted slots.
const signpost=f=>winterNotes({...base({step:5,cuts:3}),...f}).includes('may come back to you');
assert(signpost({winter:{index:2}}));
assert(!signpost({winter:{index:0}}));
assert(!signpost({edition:undefined,winter:{index:2}}));
assert(!signpost({campaign:false,winter:{index:2}}));
console.log('winter scenes ok');
