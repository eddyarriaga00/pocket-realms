import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clearingCache} from '../js/r3d/meadow.js';
import {woodWorld} from '../js/eclipse/woodland.js';
import {woodClutter} from '../js/eclipse/woodland-layout.js';
import {hollowClutter} from '../js/eclipse/hollow.js';
import {meadowClutter} from '../js/eclipse/meadow-layout.js';
import {wardClutter,clearingClutter,inWard,inClearing} from '../js/eclipse/forest.js';
import {outlandClutter} from '../js/eclipse/outlands.js';

let calls=0;
const tests=[woodClutter,hollowClutter,meadowClutter,wardClutter,clearingClutter,outlandClutter];
const cleared=clearingCache(tests.map(test=>o=>(calls++,test(o))));
const direct=(o,wanted)=>tests.some((test,i)=>wanted&1<<i&&test(o));

// Half-tile steps over the whole story ground, for every solid kind.
const objects=[];
for(let x=405;x<=480;x+=.5)for(let z=185;z<=300;z+=.5)
  objects.push({x:x*16,y:z*16,type:['tree','rock','bush','chest'][objects.length%4]});

// Outside the chapter nothing is tested or remembered.
for(const o of objects)assert.equal(cleared(o,0),false);
assert.equal(calls,0);

// Story ground, meadow, free roam, ward and back again, as a save can switch.
const contexts=[52,48,55,51,8,0,55,8,52];
for(const wanted of contexts)for(const o of objects)assert.equal(cleared(o,wanted),direct(o,wanted));
assert.ok(objects.some(o=>direct(o,55))&&objects.some(o=>!direct(o,55)));

// A second lap with a still or turning camera repeats no geometry.
calls=0;
for(const wanted of contexts)for(const o of objects)cleared(o,wanted);
assert.equal(calls,0);

// World building can move a trunk. Its old answer must not follow it.
const trunk={x:440.5*16,y:224*16,type:'tree'};
assert.equal(cleared(trunk,55),true);
trunk.x=300*16;trunk.y=100*16;
assert.equal(cleared(trunk,55),false);
assert.ok(calls>0);
// Run the renderer's own test order and chapter flags, so bits cannot drift.
const world3d=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const names=world3d.match(/const cleared=clearingCache\(\[([^\]]+)\]\)/)[1].split(',');
const byName={woodClutter,hollowClutter,meadowClutter,wardClutter,clearingClutter,outlandClutter};
const select=new Function('FL','G','inWard','woodWorld','inClearing',
  world3d.match(/const wardStreet=FL===1[\s\S]*?const clearings=[^;]+;/)[0]+'return clearings;');
assert.match(world3d,/if \(o\.gone\|\|cleared\(o,clearings\)\) return;/);
const live=clearingCache(names.map(name=>byName[name]));

// One save played through, with the same objects and a warm cache throughout.
const f={campaign:true,step:0,mode:'standard'};
const story=[
  {},{away:true},{away:false,step:8},{step:9,line:2},{line:null},{step:19},{done:true},
  {done:false,step:2},{mode:'hardcore'},{mode:'classic'},{mode:undefined},{campaign:false}
];
const seen=new Set();
let frame=0;
for(const [FL,chapter,change] of [...story.map(change=>[1,f,change]),[1,undefined],[2,f]]){
  if(change)Object.assign(f,change);
  const wanted=select(FL,{P:{stats:{lostForest:chapter}}},inWard,woodWorld,inClearing);
  const ward=FL===1&&inWard(chapter),glade=FL===1&&chapter?.campaign&&!chapter.done&&!ward;
  const wood=glade&&woodWorld(chapter),road=FL===1&&inClearing(chapter);
  seen.add(wanted);
  // The camera walks south between refills, so old and new objects mix.
  for(let step=0;step<8;step++,frame++){
    const pz=190+(frame*7)%100;
    for(const o of objects){
      if(Math.abs(o.y/16-pz)>18)continue;
      assert.equal(live(o,wanted),!!((wood&&(woodClutter(o)||hollowClutter(o)))||(glade&&meadowClutter(o))||
        (ward&&wardClutter(o))||(road&&(clearingClutter(o)||outlandClutter(o)))),JSON.stringify({chapter,o}));
    }
  }
}
assert.deepEqual([...seen].sort((a,b)=>a-b),[0,8,52,55]);
console.log('clearing cache matches direct tests for '+objects.length+' objects');
