// Node check: steady frames leave HUD classes alone; every transition still shows on its first tick.
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const take=(from,to)=>{
  const a=src.indexOf(from),b=src.indexOf(to,a+from.length);
  assert(a>=0&&b>a,'missing '+from);
  return src.slice(a,b);
};
const writes=[];
let comboQueries=0;
const node=name=>{
  const on=new Set(),child={textContent:'',style:{setProperty(){}}};
  const style={setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];},
    set animation(v){writes.push(name+' animation');}};
  return {name,on,child,style,offsetWidth:0,
    dataset:new Proxy({},{set(t,k,v){t[k]=String(v);return true;}}),
    querySelector:()=>{if(name==='combo')comboQueries++;return child;},setAttribute(){},removeAttribute(){},
    addEventListener(_,fn){this.click=fn;},
    get className(){return [...on].join(' ');},
    set className(v){writes.push(name+' className');on.clear();for(const k of v.split(' '))if(k)on.add(k);},
    classList:{
      toggle(k,v){assert.equal(typeof v,'boolean',k);writes.push(name+' '+k);v?on.add(k):on.delete(k);},
      add:k=>on.add(k),remove(k){if(k!=='pop')writes.push(name+' '+k);on.delete(k);},
      contains(){assert.fail('per-frame class read on '+name);}}};
};
const [bRide,styleBox,combo,bStorm,body,bDive]=['bRide','styleBox','combo','bStorm','body','bDive'].map(node);
const flags={style:null};
const P={x:0,y:0,riding:false,charge:0,hurtFlash:0,dead:false,pk:null,stats:{dive:null},inv:{}};
const env=vm.createContext({
  P,hudNodes:{bRide,styleBox,combo,bStorm,hurtfx:node('hurtfx'),hits:null},chain:{n:0,t:2.6},time:0,hr:1,
  compactProgress:false,BRAWL:{style:()=>flags.style},PARTY:{el:()=>null},
  started:true,FLOOR:1,G3:{indoor:false},childActive:()=>false,childRideOk:()=>true,carryingPail:()=>false,
  mareEarned:()=>true,stable:()=>[1],rideShown:true,
  document:{body,createElement:()=>bDive},$:()=>({appendChild(){}}),
  PK:{bail:()=>true,roofUnder:()=>0},WORK:{cur:null,roadside:()=>[]},T:16,
  banner(){},setMark(){},markOf:()=>null,toast(){},save(){},sfx(){},gainXP(){},cash:String,
});
vm.runInContext([
  take('function mountHud(){','function skateHud()'),
  take('let skyD = null;','const roofLists'),
  'function rock(){'+take('  const rock=!!P.pk?.rock;','  // the use button is contextual')+'}',
  'function style(){'+take('    const st = BRAWL.style(), sb','\n  }\n  if (city) { const mc')+'}',
  'function chainAndBurst(){'+take('  { const c = hudNodes.combo','  // the quick slot')+'}',
  'function tick(){mountHud();style();chainAndBurst();rock();diveTick();}',
].join('\n'),env);

const nodes=[bRide,styleBox,combo,bStorm,body,bDive];
const shown=()=>[bRide.on.has('on'),styleBox.on.has('on'),combo.on.has('on'),bStorm.on.has('ready'),
  body.on.has('gullRock'),bDive.on.has('on')].map(Number);
const step=(want,flips,why)=>{
  writes.length=0;
  env.tick();
  assert.deepEqual(shown(),want,why);
  assert.deepEqual(writes.filter(w=>!/ (className|animation)$/.test(w)).sort(),flips.map(i=>nodes[i].name+' '+['on','on','on','ready','gullRock','on'][i]).sort(),why);
  writes.length=0;
  for(let i=0;i<90;i++)env.tick();
  assert.deepEqual(writes,[],why+': repeated ticks');
  assert.deepEqual(shown(),want,why+': held');
};
const all=[0,1,2,3,4,5];
step([0,0,0,0,0,0],all,'first paint');

P.riding=true;step([1,0,0,0,0,0],[0],'mounted');
P.charge=100;step([1,0,0,1,0,0],[3],'burst ready');
env.chain.n=4;step([1,0,1,1,0,0],[2],'combo');
assert.equal(combo.className,'on');
const rewrites=()=>writes.filter(w=>/ (className|animation)$/.test(w));
env.chain.n=15;writes.length=0;env.tick();
assert.deepEqual(rewrites(),['combo className','combo animation','combo animation'],'a new count restarts the pulse once');
step([1,0,1,1,0,0],[],'second tier');
assert.equal(combo.className,'on t2');
// The countdown bar still moves every frame.
env.chain.t=1.3;env.tick();assert.equal(combo.child.style.width,'50%');
flags.style={n:5,r:[0,'C','#fff']};step([1,1,0,1,0,0],[1,2],'style box takes over');
flags.style=null;step([1,0,1,1,0,0],[1,2],'combo returns at the same count');
env.chain.n=30;step([1,0,1,1,0,0],[],'third tier');
assert.equal(combo.className,'on t3');
flags.style={n:5,r:[0,'C','#fff']};env.compactProgress=true;step([1,0,0,1,0,0],[2],'compact progress hides the style box and combo');
env.compactProgress=false;flags.style=null;env.chain.n=0;step([1,0,0,1,0,0],[],'combo ends');
env.chain.n=30;step([1,0,1,1,0,0],[2],'combo restarts');
env.chain.n=0;P.riding=false;P.charge=99;step([0,0,0,0,0,0],[0,2,3],'all off');

P.pk={rock:true};step([0,0,0,0,1,0],[4],'gull rock');
P.pk={mode:'fly',heli:true,alt:20};step([0,0,0,0,0,1],[4,5],'helicopter');
// Jumping hides the button at once, and the cache follows so the next flight shows it again.
writes.length=0;bDive.click({stopPropagation(){}});
assert(!bDive.on.has('on'));assert.deepEqual(writes,['bDive on']);
P.pk={mode:'glide'};step([0,0,0,0,0,0],[],'gliding');
P.pk=null;step([0,0,0,0,0,0],[],'landed');
P.pk={mode:'fly',heli:true,alt:20};step([0,0,0,0,0,1],[5],'next flight');
P.pk=null;step([0,0,0,0,0,0],[5],'left the aircraft');

// The bar follows the countdown and the burst fill follows charge below the ready mark, without class churn.
env.chain.n=5;env.chain.t=2.6;env.tick();
const queried=comboQueries;writes.length=0;
for(const t of [1.95,1.3,.65]){env.chain.t=t;env.tick();assert.equal(combo.child.style.width,t/2.6*100+'%');}
for(const charge of [10,40,99]){P.charge=charge;env.tick();assert.equal(bStorm.style['--c'],charge+'%');}
assert.deepEqual(writes,[]);
assert.equal(comboQueries,queried,'the bar is looked up once');

// The caches live as long as the page, so only these lines may reach the nodes.
for(const [ref,count] of [['hudNodes.bRide',1],['hudNodes.styleBox',3],['hudNodes.combo',1],['hudNodes.bStorm',1],['bDive.classList',1]])
  assert.equal(src.split(ref).length-1,count,'review the class cache: '+ref);
const js=new URL('../js/',import.meta.url);
for(const file of readdirSync(js).filter(f=>f.endsWith('.js')&&f!=='game.js'))
  assert.doesNotMatch(readFileSync(new URL(file,js),'utf8'),/(['"#])(bRide|bStorm|styleBox|bDive|combo|gullRock)\1|#(bRide|bStorm|styleBox|bDive|combo)\b/,file);
assert.equal(src.split("'gullRock'").length,2,'gullRock has one writer');
console.log('hud classes: ok');
