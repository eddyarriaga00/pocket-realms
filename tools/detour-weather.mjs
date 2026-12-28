import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const grab=re=>{const m=game.match(re);assert.ok(m,String(re));return m[0]};
const source=[
  grab(/^function earlyTrail\([\s\S]*?^\}/m),grab(/^function earlyDetour\([\s\S]*?^\}/m),
  grab(/^const childActive=.*$/m),grab(/^function readWayside\([\s\S]*?^\}/m),grab(/^function toast\([\s\S]*?^\}/m),grab(/^function updateFront\([\s\S]*?^\}/m),
].join('\n');
// The same line the story resume runs to withdraw detour warnings.
const withdraw=grab(/for\(const line of document\.querySelectorAll\('#subs \.fieldWarning'\)\)line\.remove\(\);/);

function run(kind,forest={},scripted){
  let subs=[];
  const timers=[],cleared=new Set(),classes=new Set();
  const box={textContent:'',classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),
    toggle:(c,on)=>on?classes.add(c):classes.delete(c)}};
  const storm=kind==='Thunderstorm'||kind==='Blizzard';
  const clock={t:0,day:2,season:'Autumn',sceneWeather:scripted,front:{kind:'Clear',floor:1,slot:0,season:'Autumn',scene:scripted,day:2}};
  const stats={lostForest:{campaign:true,edition:1,mode:'standard',step:5,away:true,...forest}};
  const state=new Function('clock','P','FLOOR','frontAt','seasonOf','currentFront','chat','$','setTimeout','clearTimeout','SET','touchUI',
    'let toastT=0,trailNotice,readingAtRoad;'+source+
    ";readWayside('Elias taught me.',7000);const memory=toastT;updateFront(.1);return {memory,toastT,trailNotice}")(
    clock,{stats},1,()=>1,()=>'Autumn',()=>({kind,rain:storm?1:0,wind:0}),
    (name,msg,cls)=>subs.push({msg,cls,remove(){subs=subs.filter(l=>l!==this)}}),()=>box,
    (fn,ms)=>timers.push({fn,ms}),id=>cleared.add(id),{},true);
  // The memory still owns the toast, its full timer and its story-boundary mark.
  const kept=()=>{
    assert.deepEqual([box.textContent,classes.has('on'),timers.map(t=>t.ms)],['Elias taught me.',true,[7000]],kind);
    assert.deepEqual([state.toastT,state.trailNotice,cleared.has(state.memory)],[state.memory,state.memory,false],kind);
  };
  const resume=()=>new Function('document',withdraw)({querySelectorAll:()=>subs.filter(l=>l.cls.includes('fieldWarning'))});
  return {get subs(){return subs},get toast(){return box.textContent},kept,resume};
}

for(const kind of ['Thunderstorm','Blizzard']){
  for(const step of [0,5]){
    const out=run(kind,{step});
    out.kept();
    assert.equal(out.subs.length,1);
    assert.match(out.subs[0].msg,new RegExp(kind));
    assert.equal(out.subs[0].cls,'sys fieldWarning');
    out.resume();
    assert.equal(out.subs.length,0,'warning survived the resume');
  }
  for(const forest of [{away:false},{step:6},{mode:'hardcore'},{campaign:false},{done:true},{edition:0}]){
    const out=run(kind,forest);
    assert.equal(out.subs.length,1,JSON.stringify(forest));
    assert.equal(out.toast,out.subs[0].msg,'lost the toast: '+JSON.stringify(forest));
  }
  // A held childhood is not an active one: childActive() requires !away.
  const held=run(kind,{step:0,child:{}});
  held.kept();
  assert.equal(held.subs.length,1);
  // In a childhood scene the toast is the only warning.
  const child=run(kind,{away:false,step:0,child:{}});
  assert.equal(child.subs.length,0);
  assert.match(child.toast,new RegExp(kind));
  const scripted=run(kind,{},'Storm');
  assert.equal(scripted.subs.length,0);
  scripted.kept();
}
for(const kind of ['Snow','Mist','Rain','Showers','Breezy']){
  const out=run(kind);
  assert.equal(out.subs.length,1,kind);
  out.kept();
}
// At the spring evening front a second writer can replace the same memory
// before updateFront runs. Exercise that part of the clock in frame order.
const dusk=grab(/^  if \(!duskWarned[\s\S]*?^  \}/m);
const duskTick=new Function('P','$','toast','sfx',source.slice(0,source.indexOf('const childActive'))+'\n'+
  grab(/^function readingWayside\([\s\S]*?^\}/m)+
  'let duskWarned=false,readingAtRoad=8,toastT=8;const sunset=()=>.57;return t=>{const clock={t,day:2};'+dusk+'}');
for(const mode of ['standard','hardcore']){
  let reading=true, sounds=0;
  const notices=[];
  const P={stats:{lostForest:{campaign:true,edition:1,step:5,away:true,mode}}};
  const tick=duskTick(P,()=>({classList:{contains:()=>reading}}),line=>notices.push(line),()=>sounds++);
  tick(.53);
  assert.equal(sounds,mode==='standard'?0:1);
  reading=false;
  tick(.54);tick(.55);
  assert.equal(sounds,1);
  assert.deepEqual(notices,['Dusk is coming. Feed your fire.']);
}
console.log('detour weather ok');
