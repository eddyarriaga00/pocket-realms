// Node check: dimming the HUD never pauses the live vitals or minimap.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {tempo} from '../js/eclipse/tempo.js';

const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const take=(from,to)=>{
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert(a>=0&&b>a,'missing '+from);
  return src.slice(a,b);
};
assert.match(src,/\n  paintVitals\(\);\n/,'the frame loop paints vitals unconditionally');
const miniLine=src.match(/^.*\bdrawMini\(\); miniAt = .*$/m)[0];
const ids='hpBar hpNum pframe fpBar stBar foodBar warmBar foodShell warmShell'.split(' ');
const painter=take('function paintVitals','// Room entry can pause');
const outside=src.replace(painter,'').replace(/hudNodes\.(food|warm)Shell=.*\n/g,'');
assert.doesNotMatch(outside,new RegExp(`hudNodes\\.(${ids.join('|')})\\b`),'another writer of a cached vital');

// A fresh page with the given saved dim value, run in source order so that
// touching a HUD binding during load throws instead of being swallowed.
function load(saved){
  let writes=0,toggles=0;
  const node=()=>{
    const classes=new Set();
    let text='';
    const n={
      style:new Proxy({setProperty(k,v){writes++;this[k]=v;}},{set(t,k,v){writes++;t[k]=v;return true;}}),
      classList:{toggle(k,on){writes++;toggles++;assert.equal(typeof on,'boolean',k);on?classes.add(k):classes.delete(k);},contains:k=>classes.has(k)},
      get textContent(){return text;},set textContent(v){writes++;text=v;},
      setAttribute(){},addEventListener(_,fn){n.click=fn;},
    };
    n.parentElement=n.parentNode={style:n.style,classList:n.classList};
    return n;
  };
  const nodes=Object.fromEntries([...ids,'hurtfx','focus','body'].map(id=>[id,node()]));
  const store={'pocketrealms.focusHud':saved};
  let maps=0;
  const env=vm.createContext({drawMini:()=>{maps++;},now:0,miniAt:0,SET:{},nodes,document:{body:nodes.body},ROOM:{},renderHearthVoice(){},time:0,
    localStorage:{getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}},
    P:{hp:100,maxHp:100,rally:0,fp:100,stam:100,food:90,warm:90,hurtFlash:0,dead:false}});
  const boot=take('function dimHud(','\n// The saved key')+
    take('\ntry{dimHud',"$('#bPhone')").replace(/try\{(dimHud\(.*?\);)\}catch\{\}/,'$1');
  vm.runInContext([
    'const focusButton=nodes.focus;let hudDimmed=false;',
    boot,
    take('let hudFp = -1','\n'),
    'const hudNodes=nodes;',
    take('function paintSurvivalBar','function paintVitals'),
    painter,
  ].join('\n'),env);
  const gate=take('  const hr = Math.max(0, P.hp / P.maxHp);','  { const ba = hudNodes.bAtk');
  const hurt=take('    const low = hr < 0.3','\n  }\n  const st = hudNodes.bStorm');
  return {
    ...nodes,P:env.P,store,
    tick:()=>vm.runInContext('{'+gate+hurt+'}',env),
    click:()=>nodes.focus.click(),
    writes:()=>writes,
    // One frame of the game loop's minimap line, a second after the last one.
    redraws:()=>{const before=maps;env.now+=1000;vm.runInContext(miniLine,env);return maps-before;},
    toggles:()=>toggles,
  };
}
const shows=(h,v)=>{
  assert.deepEqual(
    [h.hpBar.style['--fill'],h.hpBar.style['--rally'],h.hpNum.textContent,h.fpBar.style['--fill'],
      h.stBar.style['--fill'],h.foodBar.style['--fill'],h.warmBar.style['--fill']],v.text);
  assert.deepEqual(
    [h.pframe.classList.contains('mid'),h.pframe.classList.contains('low'),h.stBar.classList.contains('out'),
      h.foodShell.classList.contains('low'),h.warmShell.classList.contains('low')],v.flags);
};
const hurt={hp:20,rally:10,fp:40,stam:10,food:15.04,warm:5};
const hurtShown={text:['20%','30%','20/100','40%','10%','15%','5%'],flags:[false,true,true,true,true]};
const hale={hp:100,rally:0,fp:100,stam:100,food:90,warm:90};
const haleShown={text:['100%','0%','100/100','100%','100%','90%','90%'],flags:[false,false,false,false,false]};

// The old saved preference now means dimmed, and the choice toggles back.
const saved=load('1');
assert(saved.body.classList.contains('hudDim'));
saved.click();
assert(!saved.body.classList.contains('hudDim'));
assert.equal(saved.store['pocketrealms.focusHud'],'0');

// Vitals keep painting on every tick while dimmed.
const h=load('0');
h.tick();
shows(h,haleShown);
for(const [state,shown] of [[hurt,hurtShown],[hale,haleShown],[hurt,hurtShown]]){
  h.click();
  assert(h.body.classList.contains('hudDim'));
  assert.equal(h.store['pocketrealms.focusHud'],'1');
  Object.assign(h.P,state);
  h.tick();
  shows(h,shown);
  assert.equal(h.redraws(),1,'the minimap redraws while dimmed');
  assert.equal(h.hurtfx.style.opacity>0,state.hp<30);
  h.click();
  shows(h,shown);
}

// Visible precision and the middle health band.
h.P.food=15.06;h.P.hp=40;h.tick();
assert.equal(h.foodBar.style['--fill'],'15.1%');
assert(h.pframe.classList.contains('mid')&&!h.pframe.classList.contains('low'));
// Classes are written on first paint, then only when their own threshold is crossed.
const edge=load('0'),booted=edge.toggles();
edge.tick();
assert.equal(edge.toggles()-booted,5,'first paint sets mid, low, out, food and warm');
const paint=(state,flips,flags)=>{
  const before=edge.toggles();
  Object.assign(edge.P,state);
  edge.tick();
  assert.equal(edge.toggles()-before,flips,JSON.stringify(state));
  assert.deepEqual([edge.pframe.classList.contains('mid'),edge.pframe.classList.contains('low'),
    edge.foodShell.classList.contains('low'),edge.warmShell.classList.contains('low')],flags,JSON.stringify(state));
  for(let i=0;i<60;i++)edge.tick();
  assert.equal(edge.toggles()-before,flips,'no repeat writes');
};
paint({},0,[false,false,false,false]);
paint({food:20.01,warm:20.01},0,[false,false,false,false]);
paint({food:19.99,warm:19.99},2,[false,false,true,true]);
assert.equal(edge.foodBar.style['--fill'],'20%');
paint({food:20.01,warm:20.01},2,[false,false,false,false]);
assert.equal(edge.foodBar.style['--fill'],'20%','same width either side of the warning');
paint({hp:50},1,[true,false,false,false]);
paint({hp:25},0,[true,false,false,false]);
paint({hp:24.99},2,[false,true,false,false]);
paint({hp:25},2,[true,false,false,false]);
paint({hp:50.01},1,[false,false,false,false]);

// Natural regen writes the HP width once per visible tenth, not once per frame.
const regen=load('0');
let widths=0,width;
regen.hpBar.style={setProperty(k,v){if(k==='--fill'){widths++;width=v;}}};
const bar=(hp,maxHp=100)=>{Object.assign(regen.P,{hp,maxHp});regen.tick();return parseFloat(width);};
for(let i=0;i<54;i++){
  const hp=95+i/60;
  assert(Math.abs(bar(hp)-hp)<.101,'regen error at '+hp);
}
assert.equal(widths,10,'54 changing HP frames cross ten tenths');
assert.equal(regen.hpNum.textContent,'96/100','the numeral still rounds up');
for(const [hp,shown,max] of [[0,0],[.0001,.1],[.049,.1],[.151,.2],[24.99,25],[25,25],[50,50],[50.01,50],
  [99.94,99.9],[99.999999,99.9],[100,100],[105,105],[100.04,100.04/100*100],[1,.1,5000],[2,66.7,3]])
  assert.equal(bar(hp,max),shown,`width at ${hp}/${max||100}`);

// Rally and damage paint at once, dimmed or not.
const live=load('0'),hp=live.hpBar;
const painted=()=>[hp.style['--fill'],hp.style['--rally'],live.hpNum.textContent];
Object.assign(live.P,{hp:60,rally:10});live.tick();
assert.deepEqual(painted(),['60%','70%','60/100']);
Object.assign(live.P,{hp:60.01,rally:20});live.tick();
assert.deepEqual(painted(),['60%','80%','61/100'],'rally and numeral move inside one width step');
live.P.hp=20;live.tick();
assert.equal(hp.style['--fill'],'20%','damage paints on the next tick');
live.click();
for(let i=1;i<=60;i++){live.P.hp=20+i/60;live.tick();}
assert.equal(hp.style['--fill'],'21%','the dimmed bar stays live');
live.click();
assert.deepEqual(painted(),['21%','41%','21/100']);

// The caches mirror the DOM, so nothing else may clear or set these classes.
for(const name of ['ringReady','parryReady','ctr','fin','chg'])
  assert.equal(src.split(`'${name}'`).length,2,name+' has one writer');
assert.doesNotMatch(src,/(#|hudNodes\.)(pframe|bAtk|bCrouch)\b[^;\n]{0,4}\.(className\s*=|classList\.replace)/);

// Attack and Guard classes, with loosely typed combat answers. Every change shows on its first tick.
const combat=take('  { const ba = hudNodes.bAtk','    mountHud();')+'}';
const calls={},button=()=>{
  const on=new Set(),label={textContent:''};
  return {on,label,style:{setProperty(k,v){this[k]=v;}},setAttribute(){},insertAdjacentHTML(){},querySelector:()=>label,
    classList:{toggle(k,v){assert.equal(typeof v,'boolean',k);calls[k]=(calls[k]||0)+1;v?on.add(k):on.delete(k);},
      contains:k=>on.has(k)}};
};
const bAtk=button(),bCrouch=button(),flags={};
let held=null;
const world=vm.createContext({beat:tempo(),time:1,hudNodes:{bAtk,bCrouch},$:()=>bCrouch,document:{body:button()},
  P:{stance:'',stam:100,atkCd:0,dashT:0},BRAWL:{charge:0,threat:()=>flags.threat,finisherTarget:()=>flags.finisher},
  rivals:{fighting:false,ready:false,ring:{foe:{weapon:'fist'},wind:0,guardCd:0}},
  defence:{answer:()=>flags.answer,get cover(){return flags.cover},get precise(){return flags.precise}},
  curW:()=>({melee:true}),wepId:()=>'fist',fieldTiming:()=>true,canRaise:()=>flags.raise,guardCost:10,
  setTimeout:fn=>(held=fn,1),clearTimeout:()=>{held=null;},buzz(){},
  SKATE:{},BUS:{},CAB:{},MONO:{},sprintLock:false,childActive:()=>false});
vm.runInContext(take('function stanceBlocked()','function stanceUp()'),world);
const fight=()=>vm.runInContext(combat,world);
const expect=(want,why)=>{
  fight();
  assert.deepEqual([...['ringReady','ctr','fin','chg'].map(k=>bAtk.on.has(k)),bCrouch.on.has('parryReady')],
    want.map(Boolean),why);
};
expect([0,0,0,0,0],'first paint');
for(const k of ['ringReady','ctr','fin','chg','parryReady'])assert.equal(calls[k],1,k+' first paint');
world.beat.swing('fist',false);world.beat.land(1,'fist');fight();
assert.ok(bAtk.on.has('onBeat'),'show timing cue during contact');
world.time=1.21;fight();
assert.ok(!bAtk.on.has('onBeat'),'hide as soon as window closes');
world.beat.swing('fist',true);world.beat.press(2,'fist');world.beat.land(2,'fist');world.time=2;fight();
assert.ok(!bAtk.on.has('onBeat'),'no misleading cue after an early tap');
Object.assign(flags,{answer:{},finisher:{},raise:true,precise:1});world.BRAWL.charge=.5;
expect([1,0,1,1,1],'ready');
flags.threat={};expect([1,1,0,1,1],'counter appears');
flags.threat=null;expect([1,0,1,1,1],'counter removed');
world.BRAWL.charge=0;expect([1,0,1,0,1],'charge released');
assert.equal(bAtk.style['--chg'],'0.000');
flags.answer=null;expect([0,0,1,0,1],'answer lost');
flags.finisher=null;expect([0,0,0,0,1],'finisher lost');
assert.equal(bCrouch.label.textContent,'Parry');
flags.precise=0;expect([0,0,0,0,0],'parry readiness lost');
assert.equal(bCrouch.label.textContent,'Guard');
flags.raise=false;fight();
assert.equal(bCrouch.label.textContent,'Crouch');
const before=JSON.stringify(calls);
for(let i=0;i<60;i++)fight();
assert.equal(JSON.stringify(calls),before,'no repeat writes');

// A pending hold belongs to exploration. Joining cancels it before Parry takes over.
world.stanceDown();
world.rivals.fighting=true;
Object.assign(world.rivals,{ready:true});world.rivals.ring.wind=.3;
expect([1,0,0,0,1],'bout');
assert.equal(bCrouch.label.textContent,'Parry');
assert.equal(typeof held,'function');
vm.runInContext(take('if(rivals.fighting){cancelStance();', '    fieldLinks.reset();'),world);
assert.equal(held,null);
assert.equal(world.P.stance,'');
// A scripted pose change must not replace the live combat label either.
world.setStance('crawl');
fight();
assert.equal(bCrouch.label.textContent,'Parry');
world.rivals.ready=false;expect([0,0,0,0,0],'bout readiness lost');
world.rivals.fighting=false;fight();
assert.equal(bCrouch.label.textContent,'Crawl');
world.setStance('');
assert.equal(bCrouch.label.textContent,'Crouch');
console.log('hud vitals: ok');
