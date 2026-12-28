// Node check: skill button classes follow skill state, even when the countdown reads like the slot number.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const from=game.indexOf('  artBtns.forEach('),to=game.indexOf('  const xpBar=',from);
assert(from>=0&&to>from,'missing skill button loop');

const ARTS={comet:{name:'Comet',lvl:1,cd:5},whirl:{name:'Gale',lvl:3,cd:7},flurry:{name:'Sixfold',lvl:5,cd:11}};
// Every art starts with a numeric cooldown; saves neither store nor replace them.
const initial=new Function('return {'+/ cd: \{([^}]*)\}, art: null/.exec(game)[1]+'}')();
const ids=[...game.slice(game.indexOf('const ARTS = {'),game.indexOf('const ART_ICON')).matchAll(/^  (\w+): \{/gm)].map(m=>m[1]);
assert.deepEqual(initial,Object.fromEntries(ids.map(id=>[id,0])));
// The game's own countdown line.
const tick=new Function('P','dt',/^  for \(const k in P\.cd\) .*$/m.exec(game)[0]);

const P={lvl:5,slots:['comet','whirl','flurry'],cd:{comet:0,whirl:0,flurry:0}};
let toggles=0;
const button=()=>{
  const on=new Set(),span={},b={dataset:{},style:{setProperty(k,v){this[k]=v}},setAttribute(){},on,
    classList:{toggle:(k,v)=>{toggles++;v?on.add(k):on.delete(k)}},
    querySelector:s=>s==='span'?span:b.em};
  b.em={parentNode:b,textContent:''};
  return b;
};
const buttons=[button(),button(),button()];
const loop=new Function('artBtns','P','ARTS','artOpen','ART_ICON','UI_AC',game.slice(from,to));
const hud=()=>loop(buttons,P,ARTS,A=>P.lvl>=A.lvl,{},{});

const check=step=>{
  hud();
  buttons.forEach((b,i)=>{
    const id=P.slots[i],cd=P.cd[id],state=P.lvl<ARTS[id].lvl?'locked':cd>0?'cool':'ready';
    assert.deepEqual([...b.on],[state],step+' slot '+(i+1));
    assert.equal(b.style['--cd'],state==='locked'?'0%':(cd/ARTS[id].cd*100).toFixed(1)+'%',step+' sweep '+(i+1));
    assert.equal(b.em.textContent,String(state==='cool'?Math.ceil(cd):i+1),step+' label '+(i+1));
  });
};
const cool=(...cds)=>P.slots.forEach((id,i)=>P.cd[id]=cds[i]);

check('first frame');
// Countdown equal to the slot number, from ready and down to zero.
cool(.85,1.86,2.86);check('short');
cool(0,0,0);check('expired');
cool(3.75,.75,1.75);check('active');
P.slots=['whirl','flurry','comet'];check('swap');
for(const b of buttons){b.em.parentNode=null;b.em={parentNode:b,textContent:'1'};}
check('replaced labels');
P.lvl=1;check('relock');
P.lvl=5;check('unlock');
cool(0,0,0);check('ready again');

cool(1.8,.4,2.2);
for(let i=0;i<40;i++){check('countdown frame '+i);tick(P,1/16);}
check('counted down');
assert.deepEqual(P.slots.map(id=>P.cd[id]),[0,0,0]);

toggles=0;
for(let i=0;i<61;i++)hud();
assert.equal(toggles,0,'steady state leaves classes alone');
cool(1,0,0);
for(let i=0;i<61;i++)hud();
assert.equal(toggles,3,'one change toggles one button once');
P.lvl=1;cool(3,2,5);check('locked while cooling');
toggles=0;
for(let i=0;i<61;i++){tick(P,1/60);hud();}
check('steady locked');
assert.equal(toggles,0,'locked state leaves classes alone');

// A broken middle button must leave the first and third bindings intact.
const repair=game.slice(game.indexOf('function restoreArtSlots('),game.indexOf('let resumeCellarQuestion'));
const restore=new Function('ARTS',repair+';return restoreArtSlots;')(initial);
const defaults=['comet','whirl','flurry'];
for(const [saved,expected] of [
  [undefined,defaults],
  [['whirl',null,'comet'],['whirl','flurry','comet']],
  [['flurry','gone','whirl'],['flurry','comet','whirl']],
  [['whirl','comet'],['whirl','comet','flurry']],
  [['toString',{},['cross']],defaults],
  [['cross','flare','flurry'],['cross','flare','flurry']]
])assert.deepEqual(restore(saved,defaults),expected);
console.log('art-cooldown ok');
