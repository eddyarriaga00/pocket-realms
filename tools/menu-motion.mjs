// Node check: menu motion stays optional, transform-free and off the live render path.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('css/motion.css').replace(/\/\*[\s\S]*?\*\//g,''),game=read('js/game.js'),page=read('play.html');

assert(page.indexOf('css/motion.css')>page.indexOf('css/eclipse.css'),'motion loads after the layout sheets');
assert(!/\btransform\s*:/.test(css),'motion never takes over transform');
assert(!/infinite\s*[;}]/.test(css),'no looping motion');
const rules=css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g,'');
for(const [,selector,body] of rules.matchAll(/([^{}@]+)\{([^{}]*)\}/g))
  if(/(animation|transition)[\w-]*:/.test(body) || (selector.includes(':active') && /\bscale:/.test(body)))
    assert(/reduceMotion/.test(selector),'ungated motion: '+selector.trim());

// Live re-renders must not replay the page fade.
const body=(from,to)=>game.slice(game.indexOf(from),game.indexOf(to,game.indexOf(from)));
for(const [from,to] of [['function renderBag()','const kidCard'],['function renderJournal()','function showFieldPlate']]){
  const source=body(from,to);
  assert(source.length>100);
  assert(!source.includes('pageTurn'),from+' must not animate');
}

// Run the shipped helpers against a small DOM.
const calls=[],SET={reduceMotion:false};
const pageTurn=new Function('SET','matchMedia',body('function pageTurn(','\ndocument.querySelector')+'return pageTurn;')(SET,()=>({matches:osReduced}));
let cancelled=0,osReduced=false;
const panel={animate:(...a)=>{calls.push(a);return {cancel:()=>cancelled++}}};
pageTurn(panel);
assert.equal(calls.length,1);
assert.deepEqual(Object.keys(calls[0][0][0]),['opacity']);
pageTurn(panel);
assert.equal(cancelled,1,'quick changes release the preceding effect');
SET.reduceMotion=true;pageTurn(panel);pageTurn(null);
SET.reduceMotion=false;osReduced=true;pageTurn(panel);
assert.equal(calls.length,2,'both motion preferences skip the fade');

let turns=0,renders=0;
const setTab=new Function('TABS','sfx','localStorage','$','renderBag','pageTurn',
  "let menuTab='status';"+body('function setTab(',"\n// One fade")+'return setTab;')(
  ['status','items'],()=>{},{setItem(){}},()=>({}),()=>renders++,()=>turns++);
setTab('items');setTab('items');setTab('status',true);
assert.equal(turns,1,'only a deliberate change of tab fades');
assert.equal(renders,3);

// A fading panel is inert at once, and reopening it, even mid-fade, restores it.
const node=()=>{const on=new Set;return {inert:false,contains:()=>false,classList:{
  contains:k=>on.has(k),add:k=>on.add(k),remove:k=>on.delete(k),
  toggle:(k,v=!on.has(k))=>{v?on.add(k):on.delete(k);return v;}}};};
const dom={'#bag':node(),'#journal':node(),'#map':node()};
const line=start=>body(start,'\n');
const panels=new Function('$','document','P','fieldPanel',
  `let started=true,paused=false,jTab='story',jNew,itemSel,wipeArm;
  const toggleMap=()=>{},closeTalk=()=>{},closeJobs=()=>{},phoneBadge=()=>{},sfx=()=>{},renderJournal=()=>{},
    renderBag=()=>{},setTab=()=>{},pauseForMenu=()=>{},overlayOpen=()=>false,save=()=>{};
  ${body('function toggleBag(','function openRecipe(')}
  ${line('function openJournal(')}
  ${line('function closeJournal(')}
  return {toggleBag,openJournal,closeJournal};`)(
  s=>dom[s],{body:{classList:{toggle(){},add(){}}},activeElement:null},{dead:false},{reset(){}});
for(const [id,open,close] of [
  ['#bag',()=>panels.toggleBag(true),()=>panels.toggleBag(false)],
  ['#journal',()=>panels.openJournal(),()=>panels.closeJournal()]
]){
  for(let i=0;i<3;i++){
    open();assert.equal(dom[id].inert,false,id+' opens usable');
    close();assert.equal(dom[id].inert,true,id+' is inert while fading');
  }
  open();assert.equal(dom[id].inert,false);close();
}
console.log('menu motion: ok');
