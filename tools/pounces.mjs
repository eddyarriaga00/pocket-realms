// Run the production enemy loop with a flat arena and a deterministic target.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fieldGuard} from '../js/eclipse/field-guard.js';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const loop=source.match(/function updateEnemies\(dt\) \{[\s\S]*?\n\}/)[0];
const incoming=source.match(/function incomingRush\(e,n,contact\)\{[\s\S]*?\n\}/)[0];
for(const fps of [20,30,60,120])for(const kind of ['wolf','shade'])for(const play of ['stand','dodge','parry']){
  const dodge=play==='dodge',guard=play==='parry',defence=fieldGuard();
  const wolf=kind==='wolf',P={x:30,y:0,wep:'blade'},hits=[],sounds=[];
  const e={x:0,y:0,kind,t:0,hit:0,st:0,max:8,state:'stalk',fade:1};
  const step=runInNewContext(incoming+'\n'+loop+';updateEnemies',{
    defence,canGuard:()=>guard,foeDt:t=>t,
    burst(){},stop(){},float(){},buzz(){},
    P,enemies:[e],wanderers:()=>[],GREAT:{},parts:[],clock:{night:true},
    rand:a=>a,tires:()=>false,warded:()=>false,fogK:()=>0,
    nearFire:()=>false,wallAt:()=>false,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
    move:(m,x,y)=>{if(m.state==='lunge'){m.x+=x;m.y+=y}return true},
    wildHit:n=>hits.push(n),sfx:k=>sounds.push(k)
  });
  const tick=dt=>{
    defence.begin(dt);
    step(dt);
    if(guard&&defence.precise)defence.raise(P);
  };
  tick(1/fps);
  assert.equal(sounds[0],wolf?'wolfBreath':'shadeDraw');
  if(dodge)P.y=20;
  for(let i=0;i<fps;i++)tick(1/fps);
  assert.deepEqual(hits,dodge||guard?[]:[wolf?10:11]);
  if(guard){
    assert.equal(defence.answer(P),e);
    assert.ok(sounds.includes('bladeBind'));
  }
  if(dodge)assert.ok(Math.abs(e.x-(wolf?61.2:39))<1e-6);
  assert.ok(wolf?e.state==='recover':e.sr>0);
}
console.log('Wolf and shade windups, strikes, dodges, parries, recovery and travel passed at 20/30/60/120 Hz');
