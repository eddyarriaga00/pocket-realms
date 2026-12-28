import assert from 'node:assert/strict';
import {genWorld,FLOORS} from '../js/world.js';
import {CHILD} from '../js/eclipse/childhood.js';
import {chapterLayout,chapterDoor} from '../js/eclipse/interiors.js';
import {populate} from '../js/eclipse/household.js';
import {landmarks,borough,forestHit,forestQuery,clearingClutter,wardClutter,approach,keepOpen,schoolBench} from '../js/eclipse/forest.js';
import {stations} from '../js/eclipse/winter.js';

const world=genWorld(FLOORS[1].seed,1);
const hidden=world.objects.filter(clearingClutter);
for(const o of hidden){
  const x=Math.floor(o.x/16),z=Math.floor(o.y/16);
  assert.ok(forestQuery(x,x,z,z),'Unfiltered collision at '+[x,z]);
}
for(const beat of CHILD){
  for(const [x,z] of [...(beat.cps||[]),...(beat.at?[beat.at]:[])]){
    assert.ok(!forestHit(x,z,.25,false),'Blocked start at '+[x,z]+' for '+beat.title);
  }
  for(const [x,z] of [...(beat.pts||[]),...(beat.look||[]),...(beat.to?[beat.to]:[])]){
    for(const type of ['tree','rock','bush'])assert.ok(clearingClutter({x:x*16,y:z*16,type}),beat.title);
  }
}
for(const [x,z] of Object.values(stations)){
  for(let i=0;i<=12;i++){
    const [u,v]=approach(x,z,i/12);
    assert.ok(keepOpen(u,v,false),'Overgrown work path '+[x,z,i]);
  }
}
for(let z=210;z<215;z+=.125)for(const x of [415.45,416.5,417.55]){
  assert.ok(wardClutter({type:'tree',x:x*16,y:z*16}));
  assert.ok(!forestHit(x,z,.25,true),'Gate blocked');
}
const exam={campaign:true,edition:1,seasons:true,step:19};
assert.ok(forestHit(schoolBench.x,schoolBench.z,.25,true,exam));
assert.ok(!forestHit(schoolBench.x,schoolBench.z,.25,true,{...exam,seasons:false}));
console.log(hidden.length,'filtered outdoor props. Story targets, work paths and gate passed.');

// Flood on the same quarter-tile radius as walking. Each interaction must
// have a reachable position where it wins the nearest-fixture test.
function flood(start,inside,blocked,visit){
  const queue=[start],seen=new Set();
  for(let i=0;i<queue.length;i++){
    const [x,z]=queue[i],key=x+1024*z;
    if(seen.has(key)||!inside(x,z)||blocked(x,z))continue;
    seen.add(key);
    visit(x,z);
    queue.push([x+.125,z],[x-.125,z],[x,z+.125],[x,z-.125]);
  }
}
for(const town of [false,true]){
  const places=town?borough:landmarks;
  const missing=new Set(places.map(p=>p[0]));
  const buildings={keeperHome:'cottage',washHome:'arlen',herbHall:'infirmary',starHall:'college'};
  const player={stats:{lostForest:{...exam,step:town?19:1}}};
  flood(town?[416.5,193]:[440.5,202],
    (x,z)=>town?x>=413&&x<=420&&z>=192.5&&z<=215:x>=435&&x<=446&&z>=198&&z<=221,
    (x,z)=>forestHit(x,z,.25,town,exam),
    (x,z)=>{
      player.x=x*16;player.y=z*16;
      const door=chapterDoor(player,16,town);
      if(door)missing.delete(buildings[door.chapterRoom]);
      for(const [name,u,v] of places)if(!Object.values(buildings).includes(name)&&Math.hypot(x-u,z-v)<1.95)missing.delete(name);
    });
  assert.deepEqual([...missing],[]);
}
const distance=(x,z,[,u,v,w,d])=>Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(z-v)-d/2));
for(const [key,step] of [['keeperHome',1],['keeperHome',8],['washHome',9],['washHome',16],['herbHall',11],['starHall',21],['wardLab',21],['inkRoom',21],['nightRoom',21]]){
  const f={step,dawn:{visits:{mend:true,class:true}},seen:{},hall:{},seasons:true};
  const room=chapterLayout(key,f),pieces=room.pieces;
  populate(room,f);
  const missing=new Set(pieces.filter(p=>p[5].act));
  flood([7,9],(x,z)=>x>=.5&&x<=13.5&&z>=.5&&z<=9.5,
    (x,z)=>pieces.some(([,u,v,w,d])=>Math.abs(x-u)<w/2+.25&&Math.abs(z-v)<d/2+.25),
    (x,z)=>{
      let best,range=.9;
      for(const p of pieces)if(p[5].act&&distance(x,z,p)<range){best=p;range=distance(x,z,p)}
      missing.delete(best);
    });
  assert.deepEqual([...missing],[],key);
  for(const {name,route,seated} of room.house.people){
    if(seated)continue;
    route.forEach(([x,z],i)=>{
      const [u,v]=route[(i+1)%route.length];
      for(let j=0;j<=20;j++)for(const p of pieces){
        assert.ok(distance(x+(u-x)*j/20,z+(v-z)*j/20,p)>=.25,key+' '+name+' crosses '+p[0]);
      }
    });
  }
}
console.log('Landmarks and room fixtures reachable. Household and College routes clear.');
