// Node check: one labelled Sprint toggle and one distinct Dash, with no doubled label on the board.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const src=read('js/game.js'),html=read('play.html'),css=read('css/hud.css');
for(const id of ['bSprint','bDash'])assert.equal(html.split(`id="${id}"`).length,2,id+' appears once');
assert.match(html,/id="bSprint" aria-label="Sprint" aria-pressed="false"/);
const icon=key=>src.match(new RegExp(`\\b${key}: '(<[^']+)'`))[1];
assert.match(icon('sprint'),/<circle/,'Sprint is a figure');
assert.doesNotMatch(icon('dash'),/<circle/,'Dash is an arrow');
assert.match(src,/\[\['#bSprint', 'Sprint'\], \['#bDash', 'Dash'\]\]/);
assert.match(css,/body\[data-skate\] #btns :is\(#bJump,#bDash\) :is\(\.ic,small\) \{ display:none \}/);
// One button toggles sprint; every other caller only forces it off.
assert.deepEqual(src.match(/tap\('#\w+', \(\) => \{ setSprint\(\)/g),["tap('#bSprint', () => { setSprint()"]);
assert.equal(src.match(/(?<!function )setSprint\((?!false\))/g).length,1);

const nodes={},node=id=>nodes[id]??={on:new Set(),attrs:{},
  classList:{toggle(k,v){v?nodes[id].on.add(k):nodes[id].on.delete(k);},remove(){}},
  setAttribute(k,v){nodes[id].attrs[k]=String(v);}};
const body={dataset:{}},SKATE={on:false,combo:()=>null},P={jT:0};
const world=vm.createContext({$:node,document:{body},SKATE,P});
vm.runInContext("let sprintLock=false,sprintIdle=0,boardMode='',lineKey='',lineTime=-1;"+
  src.match(/^function setSprint\(.*$/m)[0]+'\n'+src.match(/^function skateHud\(\)\{[\s\S]*?^\}/m)[0],world);
for(const state of [true,false]){
  vm.runInContext('setSprint()',world);
  assert.deepEqual(Object.keys(nodes),['#bSprint']);
  assert.equal(nodes['#bSprint'].on.has('on'),state);
  assert.equal(nodes['#bSprint'].attrs['aria-pressed'],String(state));
}

// The accessible name follows the board and comes back to Dash.
for(const [on,jT,mode,label] of [[true,0,'manual','Manual'],[true,.3,'flip','Flip'],[true,0,'manual','Manual'],
  [false,0,undefined,'Dash (Shift)'],[true,0,'manual','Manual'],[false,0,undefined,'Dash (Shift)']]){
  SKATE.on=on;P.jT=jT;
  vm.runInContext('skateHud()',world);
  assert.equal(body.dataset.skate,mode);
  assert.equal(nodes['#bDash'].attrs['aria-label'],label);
}
console.log('sprint-dash: ok');
