// Node check: Focus skips the hidden #pframe vitals and reveal syncs them.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const take=(from,to)=>{
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert(a>=0&&b>a,'missing '+from);
  return src.slice(a,b);
};
const ids='hpBar hpNum pframe fpBar stBar foodBar warmBar foodShell warmShell'.split(' ');
const painter=take('function paintVitals','// Room entry can pause');
const outside=src.replace(painter,'').replace(/hudNodes\.(food|warm)Shell=.*\n/g,'');
assert.doesNotMatch(outside,new RegExp(`hudNodes\\.(${ids.join('|')})\\b`),'another writer of a hidden vital');

// A fresh page with the given saved Focus value, run in source order so that
// touching a HUD binding during load throws instead of being swallowed.
function load(saved){
  let writes=0;
  const node=()=>{
    const classes=new Set();
    let text='';
    const n={
      style:new Proxy({setProperty(k,v){writes++;this[k]=v;}},{set(t,k,v){writes++;t[k]=v;return true;}}),
      classList:{toggle(k,on){writes++;on?classes.add(k):classes.delete(k);},contains:k=>classes.has(k)},
      get textContent(){return text;},set textContent(v){writes++;text=v;},
      setAttribute(){},addEventListener(_,fn){n.click=fn;},
    };
    n.parentElement=n.parentNode={style:n.style,classList:n.classList};
    return n;
  };
  const nodes=Object.fromEntries([...ids,'hurtfx','focus','body'].map(id=>[id,node()]));
  const store={'pocketrealms.focusHud':saved};
  const env=vm.createContext({nodes,document:{body:nodes.body},ROOM:{},renderHearthVoice(){},time:0,
    localStorage:{getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}},
    P:{hp:100,maxHp:100,rally:0,fp:100,stam:100,food:90,warm:90,hurtFlash:0,dead:false}});
  const boot=take('function focusHud(','\ntry{focusHud')+
    take('\ntry{focusHud',"$('#bPhone')").replace(/try\{(focusHud\(.*?\);)\}catch\{\}/,'$1');
  vm.runInContext([
    'const focusButton=nodes.focus;let hudFocused=false;',
    boot,
    take('let hudFp = -1','\n'),
    'const hudNodes=nodes;',
    take('function paintSurvivalBar','// Focus hides #pframe'),
    painter,
  ].join('\n'),env);
  const gate=take('  const hr = Math.max(0, P.hp / P.maxHp);','  { const ba = hudNodes.bAtk');
  const hurt=take('    const low = hr < 0.3','\n  }\n  const st = hudNodes.bStorm');
  return {
    ...nodes,P:env.P,store,
    tick:()=>vm.runInContext('{'+gate+hurt+'}',env),
    click:()=>nodes.focus.click(),
    writes:()=>writes,
  };
}
const shows=(h,v)=>{
  assert.deepEqual(
    [h.hpBar.style.width,h.hpBar.style['--rally'],h.hpNum.textContent,h.fpBar.style.width,
      h.stBar.style.width,h.foodBar.style.width,h.warmBar.style.width],v.text);
  assert.deepEqual(
    [h.pframe.classList.contains('mid'),h.pframe.classList.contains('low'),h.stBar.classList.contains('out'),
      h.foodShell.classList.contains('low'),h.warmShell.classList.contains('low')],v.flags);
};
const hurt={hp:20,rally:10,fp:40,stam:10,food:15.04,warm:5};
const hurtShown={text:['20%','30%','20/100','40%','10%','15%','5%'],flags:[false,true,true,true,true]};
const hale={hp:100,rally:0,fp:100,stam:100,food:90,warm:90};
const haleShown={text:['100%','0%','100/100','100%','100%','90%','90%'],flags:[false,false,false,false,false]};

// Reload with Focus saved on: reveal before any HUD tick.
const saved=load('1');
assert(saved.body.classList.contains('hudFocus'));
Object.assign(saved.P,hurt);
saved.click();
assert.equal(saved.store['pocketrealms.focusHud'],'0');
shows(saved,hurtShown);

// Repeated hide/reveal: hidden ticks write only the damage overlay.
const h=load('0');
h.tick();
shows(h,haleShown);
for(const [state,shown] of [[hurt,hurtShown],[hale,haleShown],[hurt,hurtShown]]){
  h.click();
  Object.assign(h.P,state);
  const before=h.writes();
  for(let i=0;i<72;i++)h.tick();
  assert.equal(h.writes()-before,1,'only the hurt overlay changes while hidden');
  assert.equal(h.hurtfx.style.opacity>0,state.hp<30);
  h.click();
  shows(h,shown);
}

// Visible precision and the middle health band.
h.P.food=15.06;h.P.hp=40;h.tick();
assert.equal(h.foodBar.style.width,'15.1%');
assert(h.pframe.classList.contains('mid')&&!h.pframe.classList.contains('low'));
console.log('hud vitals: ok');
