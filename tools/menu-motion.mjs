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
const panels=new Function('stopRoadReading','$','document','P','fieldPanel',
  `let started=true,paused=false,jTab='story',jNew,itemSel,wipeArm;
  const toggleMap=()=>{},closeTalk=()=>{},closeJobs=()=>{},phoneBadge=()=>{},sfx=()=>{},renderJournal=()=>{},
    renderBag=()=>{},setTab=()=>{},pauseForMenu=()=>{},overlayOpen=()=>false,save=()=>{};
  ${body('function toggleBag(','function openRecipe(')}
  ${line('function openJournal(')}
  ${line('function closeJournal(')}
  return {toggleBag,openJournal,closeJournal};`)(
  ()=>{},s=>dom[s],{body:{classList:{toggle(){},add(){}}},activeElement:null},{dead:false},{reset(){}});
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
// Action feedback: short, never blank, finished by itself and optional.
const played=[];
SET.reduceMotion=false;osReduced=false;
const feelKit=new Function('SET','matchMedia',body('function pageTurn(','\ndocument.querySelector')+'return {FEEL,feel};')(SET,()=>({matches:osReduced}));
const target={animate:(frames,opts)=>{played.push({frames,opts});return {cancel(){}}}};
for(const [kind,[frames,ms]] of Object.entries(feelKit.FEEL)){
  feelKit.feel(target,kind);
  assert(ms<=320,kind+' is brief');
  assert.deepEqual(played.at(-1).opts,{duration:ms,easing:'ease-out'},kind+' plays once and holds nothing');
  assert(frames.every(f=>!('transform' in f)&&(f.opacity??1)>=.5&&(f.scale??1)>=.9),kind+' stays visible');
}
SET.reduceMotion=true;feelKit.feel(target,'made');SET.reduceMotion=false;
osReduced=true;feelKit.feel(target,'equip');osReduced=false;
feelKit.feel(null,'use');
assert.equal(played.length,Object.keys(feelKit.FEEL).length);

// Redraw paths never trigger feedback.
for(const [from,to] of [['function renderBag()','const kidCard'],['function renderInv()','/* ---------- build mode'],['function renderJournal()','function showFieldPlate']])
  assert(!/\bfeel\(/.test(body(from,to)),from+' must not replay feedback');

// Only a weapon change the player asked for answers.
const felt=[],arms={cur:'fist',own:['fist','blade']};
const equip=new Function('WS','P','feel','$',
  `let replyUntil=0;const rivals={},WEP={fist:{},blade:{}},fieldLinks={reset(){}},beforeSword=()=>false,childActive=()=>false,
    fitsStory=()=>true,interruptStroke=()=>{},cancelStrike=()=>{},sfx=()=>{},hotbar=()=>{},save=()=>{};
  ${body('function equip(','\nfunction giveWep')}
  return equip;`)(()=>arms,{atkCd:0},(el,kind)=>felt.push(el+' '+kind),s=>s);
equip('blade');assert.deepEqual(felt.splice(0),['#bAtk .ic.a draw','#bStow svg equip','#hbW .cur equip']);
equip('blade');assert.equal(felt.splice(0)[0],'#bAtk .ic.a fist');
equip('fist');equip('bow');equip('blade',true);
assert.deepEqual(felt,[],'no change, unowned and quiet equips stay still');
// Closing gear eases the returning buttons; reopening drops that fade at once.
const running=new Set,element=()=>({classList:{toggle(){}},setAttribute(){},querySelector:()=>null,
  animate(){const a={cancel:()=>running.delete(a)};running.add(a);return a}});
const shown={'#btns':element(),'#hbW':element()};
const quickKit=new Function('SET','matchMedia','$','kitBar','gearToggle','svgI',
  body('function pageTurn(','\ndocument.querySelector')+'let kitOpen=false;'+body('function quickKit(','\ngearToggle.innerHTML')+'return quickKit;')(
  SET,()=>({matches:osReduced}),s=>shown[s],element(),element(),()=>'');
quickKit(false);assert.equal(running.size,0,'already closed stays still');
for(let i=0;i<3;i++){
  quickKit(true);assert.equal(running.size,0,'reopening cancels the close fade');
  quickKit(false);quickKit(false);assert.equal(running.size,1);
}
for(const set of [v=>SET.reduceMotion=v,v=>osReduced=v]){
  quickKit(true);set(true);quickKit(false);
  assert.equal(running.size,0,'reduced motion hands off without a fade');set(false);
}

// A used-up stack answers on the Held count, never on the item that replaced it.
const eat=(ok,left)=>{
  const hits=[];
  const nodes=s=>s.includes('.itile')&&!left?null:s;
  new Function('t','eatItem','renderBag','save','feel','$','heldTab','itemSel',
    body("const ea = t.closest('[data-eat]')",'const rs = t.closest'))(
    {closest:()=>({dataset:{eat:'berry'}})},()=>ok,()=>{},()=>{},el=>hits.push(el),nodes,'held',left?'berry':'meat');
  return hits;
};
assert.deepEqual(eat(true,2),['#tabbody .itile[data-item="berry"]','#tabbody .idet img']);
assert.deepEqual(eat(true,0),['held']);
assert.deepEqual(eat(false,2),[],'a refused meal stays still');

// A craft that can't happen returns before any redraw or feedback.
const sounds=[],untouched=()=>assert.fail('failed craft went on');
const craft=new Function('fieldRecipes','canCraft','sfx','feel','renderBag',
  body('function craft(','\n// Tidewood pines')+'return craft;')(
  ()=>[{id:'fire'}],()=>false,s=>sounds.push(s),untouched,untouched);
craft('fire');craft('missing');
assert.deepEqual(sounds,['deny','deny']);
// A shifted Make button cannot spend more materials, but deliberately
// opening a different method should not swallow its first Make tap.
const made=[];
const press=new Function('craft', 'performance', 'clamp',
  `let lastMake=-Infinity,craftSel=null;
  const sfx=()=>{}, renderBag=()=>{}, $=()=>null;
  return (action,id)=>{
    const t={closest:q=>q==='[data-'+action+']'?{dataset:{[action]:id}}:null};
    ${body("const rs = t.closest('[data-rsel]')","const fl = t.closest('[data-filter]')")}
  }`)((id,n)=>made.push([id,n]),{now:()=>1},(n,lo,hi)=>Math.max(lo,Math.min(hi,n)));
press('craft','roastmeat');
press('craft','bed');
assert.deepEqual(made,[['roastmeat',1]]);
press('rsel','bed');
press('craft','bed');
press('craft','bed');
assert.deepEqual(made,[['roastmeat',1],['bed',1]]);
console.log('menu motion: ok');
