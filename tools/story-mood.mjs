import assert from 'node:assert/strict';
import {storyMood,forestBalance} from '../js/r3d/story-mood.js';
import {CHILD} from '../js/eclipse/childhood.js';
import {crossingNight,advanceStoryClock,solarTime} from '../js/eclipse/calendar.js';

const chapter={campaign:true,edition:1,step:0,child:{beat:0}};
const at=(time,extra={})=>storyMood({chapter,floor:1,time,...extra});
const rgb=hex=>[hex>>16,(hex>>8)&255,hex&255];
const luma=hex=>rgb(hex).reduce((n,v,c)=>n+v*[.2126,.7152,.0722][c],0);

// The title frame (no G.child yet) and the first playable frame agree.
assert.deepEqual(at(.58),at(.58,{frame:{}}));
assert.equal(at(.58).k,1);
assert.equal(storyMood({chapter:{campaign:true,step:5},floor:1,time:.5}).k,.75);

// Evening deepens smoothly, with a readable floor at every hour.
let last=at(.999);
for(let i=0;i<=1000;i++){
  const m=at(i%1000/1000);
  assert.ok(Math.abs(m.sunPower-last.sunPower)<.01,'no brightness jump, midnight included');
  if(i>580 && i<1000)assert.ok(m.sunPower<=last.sunPower+1e-9 && m.fill<=last.fill+1e-9);
  assert.ok(m.sunPower>=.7 && m.fill>=1.3 && luma(m.sky)>140 && m.near>=10 && m.far>=50);
  assert.ok(luma(m.horizon)<140);
  last=m;
}

const [r,,b]=rgb(at(.58).sun),[sr,,sb]=rgb(at(.58).sky);
assert.ok(r>b && sb>sr,'warm key, cool shadow fill');

// Rain dims the key but not the fill; winter snow keeps some of its own light.
assert.ok(at(.6,{rain:1}).sunPower<at(.6).sunPower);
assert.equal(at(.6,{rain:1}).fill,at(.6).fill);
assert.ok(at(.3,{frost:1}).k<1);

assert.deepEqual(at(.999),at(0),'midnight');
// Winter's earlier sunset still crosses midnight without a step.
assert.ok(Math.abs(at(solarTime(.9999,'Winter')).sunPower-at(solarTime(0,'Winter')).sunPower)<.01);
assert.ok(luma(at(.6,{rain:1}).cloud)<luma(at(.6).cloud)*.75,'rain still darkens the clouds');

// Every authored childhood beat, on the clock the game gives it.
// The frame flags mirror the G.child getter in game.js.
for(const mode of ['standard','hardcore'])for(const [i,beat] of CHILD.entries()){
  const f={campaign:true,edition:1,mode,step:0,child:{beat:i}},clock={day:1,t:.06};
  advanceStoryClock(clock,f,beat,.631,0,null);
  const frame={murk:crossingNight(beat),dawn:!!beat.graves};
  const mood=storyMood({chapter:f,frame,floor:1,time:solarTime(clock.t,clock.lightSeason)});
  const moonlit=!!beat.asElias&&(beat.chapterDay===1||!!beat.hunter);
  assert.equal(frame.murk,moonlit,`crossing night at beat ${i}`);
  assert.equal(!!mood,!moonlit&&!beat.graves,`beat ${i}`);
  if(mood)assert.equal(mood.k,1);
}
// Childhood ends into the storm, which keeps its own look. Calm returns at 75%.
const after={campaign:true,step:0,child:{done:true},dawn:{road:1}};
for(const step of [0,1])assert.equal(storyMood({chapter:{...after,step},floor:1,time:.69,storm:true}),null);
assert.equal(storyMood({chapter:{...after,step:2},floor:1,time:.044}).k,.75);

assert.deepEqual(at(.585),at(.585,{chapter:{...chapter,away:true}}),'quest detours keep the same light');
assert.ok(at(.31).sunPower>at(.585).sunPower,'midday is brighter than dusk');
const reuse={};
for(const t of [.02,.12,.31,.585,.68,.99]){
  assert.equal(storyMood({chapter,floor:1,time:t},reuse),reuse);
  assert.deepEqual(reuse,at(t));
}

// Scenes with their own look, and everything outside the early story, are untouched.
for(const extra of [{indoor:true},{studio:{}},{storm:true},{floor:2},{frame:{indoors:true}},{frame:{murk:true}},{frame:{dawn:true}}])
  assert.equal(at(.6,extra),null);
for(const other of [undefined,{},{campaign:true,step:6},{...chapter,done:true}])
  assert.equal(storyMood({chapter:other,floor:1,time:.6}),null);
assert.equal(JSON.stringify(chapter),'{"campaign":true,"edition":1,"step":0,"child":{"beat":0}}','save untouched');
// Story moonlight models faces: a firmer key, with the shaded side still lifted.
assert.ok(at(.8).sunPower>=.95 && at(.8).sunPower/at(.8).fill>.7);
assert.ok(at(.31).sunPower/at(.31).fill>1.25,'dimensional noon');

const out={};
const balance=(daylight,nightK,rain=0,city=0,frost=0)=>forestBalance(daylight,nightK,rain,city,frost,out);
assert.equal(balance(0,1),out,'reused, no per-frame object');
assert.ok(out.key>1.4 && out.fill>.8 && out.fill<.85 && out.moon===1,'open moonlight');
assert.deepEqual({...balance(0,1,0,1)},{moon:0,day:0,key:1,fill:1},'city lamps keep their balance');
assert.ok(balance(0,1,1).moon<=.25,'rain veils the moon');
assert.ok(balance(1,0).key>1 && out.fill<1 && out.moon===0,'day');
assert.deepEqual([balance(1,0,1).key,out.fill],[1,1],'rainy day unchanged');
let prior={...balance(0,1)};
for(let i=1;i<=100;i++){
  const next={...balance(i/100,1-i/100)};
  for(const k in next)assert.ok(Math.abs(next[k]-prior[k])<.02,'smooth '+k);
  prior=next;
}
console.log('story mood ok');
