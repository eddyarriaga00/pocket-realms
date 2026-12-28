import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const game=read('js/game.js'),css=read('css/eclipse.css'),options=read('css/options.css');
const cut=(from,to)=>{
  const a=game.indexOf(from),b=game.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return game.slice(a,b);
};

// Run the shipped scope tests, discovery call and banner queue together.
const source=[
  cut('function earlyTrail(f){','function endTrailNotices'),
  cut('function clearTrailDiscovery(){','// polygon shatter'),
  cut('const bannerQ = []','// A detour has a different forecast'),
].join('\n');
const call=cut('  list.push(k); const all','\n}\n\n/* ---------- morning fog');
function world(touchUI,f){
  const timers=new Map(),classes=new Set(),parts={small:{},b:{},span:{}};let id=0;
  const el={offsetWidth:0,querySelector:k=>parts[k],
    set className(v){classes.clear();for(const c of v.split(' '))if(c)classes.add(c)},
    get className(){return [...classes].join(' ')},
    classList:{remove:c=>classes.delete(c)},
    matches:s=>s.slice(1).split('.').every(c=>classes.has(c))};
  const api=new Function('touchUI','P','$','setTimeout','clearTimeout',source+`
    const FLOOR=1,FLOORS={1:{name:'Ground'}},log=[];
    const gainXP=n=>{log.push('xp '+n);return n+3},sfx=n=>log.push(n),checkFeats=()=>log.push('feats'),save=()=>log.push('save');
    function discover(found=2,name='The Lost Forest',total=16){
      const list=Array.from({length:found},(_,i)=>i),k=found,r={name},regions=()=>({length:total});${call}}
    return {discover,banner,clearTrailDiscovery,queue:bannerQ,log};`)(
    touchUI,{stats:{lostForest:f}},()=>el,
    (fn,ms)=>{timers.set(++id,{fn,ms});return id},k=>timers.delete(k));
  const tick=()=>{const [k,t]=timers.entries().next().value;timers.delete(k);t.fn()};
  return {...api,el,parts,timers,tick};
}
const early={campaign:true,edition:1,step:3,age:7,mode:'standard'};
const ward={...early,step:13,age:12};
for(const [touch,f,want] of [
  [true,early,'on placeDiscovery'],
  [true,{...early,away:true},'on trailDiscovery placeDiscovery'],
  [true,ward,'on placeDiscovery'],
  [true,{...ward,away:true},'on placeDiscovery'],
  [false,early,'on'],
  [false,{...early,away:true},'on trailDiscovery'],
  [true,{...early,mode:'hardcore'},'on'],
  [true,{...early,done:true},'on'],
  [true,{...early,edition:undefined},'on'],
  [true,{...early,step:14,age:13},'on'],
  [true,undefined,'on'],
]){
  const w=world(touch,f);w.discover();
  assert.equal(w.el.className,want,JSON.stringify([touch,f]));
  assert.deepEqual([w.parts.small.textContent,w.parts.b.textContent,w.parts.span.textContent],
    want.includes('placeDiscovery')?['DISCOVERED · 3/16','THE LOST FOREST','+33 XP']:
    ['DISCOVERED · 3 / 16','THE LOST FOREST','+30 XP']);
  assert.deepEqual([...w.timers.values()].map(t=>t.ms),[2400]);
}

// The last land still shows its XP on the story card; other layouts keep their line.
for(const [touch,sub] of [
  [true,'+33 XP'],
  [false,'Every land on Ground is on your map.'],
]){
  const last=world(touch,early);last.discover(15,'The Lost Forest',16);
  assert.equal(last.parts.span.textContent,sub);
  assert.equal(last.parts.small.textContent,touch?'MAP COMPLETE · 16/16':'DISCOVERED · 16 / 16');
  assert.deepEqual(last.log,['xp 30','quest','feats','save']);
}

// A discovery earned after rejoining waits its turn and arrives intact.
const late=world(true,{...early,away:true}),family=late.el;
late.banner('LEVEL UP','LEVEL 2','','level');
late.discover(2,'Detour land');
late.clearTrailDiscovery();
const returning={...ward,away:true};
const rejoined=world(true,returning);
rejoined.banner('LEVEL UP','LEVEL 2','','level');
rejoined.discover(2,'East Pine Hills');
returning.away=false;
rejoined.clearTrailDiscovery();
rejoined.tick();rejoined.tick();
assert.equal(rejoined.el.className,'on placeDiscovery');
assert.equal(rejoined.parts.b.textContent,'EAST PINE HILLS');
assert.equal(family.className,'on level');
assert.equal(late.queue.length,0);

// Only the exact class token marks a detour discovery.
const exact=world(true,early);
exact.banner('A','B');exact.banner('C','D','','trailDiscoveryNote');
exact.clearTrailDiscovery();
assert.equal(exact.queue.length,1);

// Rejoining drops detour discoveries only; story and unrelated notices stay queued.
const w=world(true,{...early,away:true});
w.discover();w.discover();w.banner('LEVEL','UP','','level');
w.clearTrailDiscovery();
assert.equal(w.el.className,'on level');
assert.equal(w.queue.length,0);
const kept=world(true,early);
kept.discover();kept.discover();kept.clearTrailDiscovery();
assert.equal(kept.el.className,'on placeDiscovery');
assert.equal(kept.queue.length,1);

// The card flows in the HUD column and the large-text toast no longer dodges it.
const [,off,rule]=css.match(/body\.r3d:not\(([^)]*)\):not\(:has\(#talk\.open\)\) #hud #noticeStack > #banner\.placeDiscovery \{([\s\S]*?)\n\}/);
assert.match(rule,/position:static;transform:none/);
assert.match(rule,/max-width:230px/);
assert.match(rule,/&:not\(\.on\),&::before,&::after \{display:none\}/);
assert.match(options,/body\.r3d\.largeText:has\(#banner\.on:not\(\.placeDiscovery\)\) #toast,/);
// The toast still dodges wherever the card's own selector switches off.
assert.ok(options.includes(`body.r3d.largeText:where(${off},:has(#talk.open)):has(#banner.on) #toast {`));
console.log('trail discovery ok');
