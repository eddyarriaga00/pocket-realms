// The person who answers a storm choice stays to acknowledge the child.
// Synthetic in-memory saves only: node tools/storm-helper.mjs
import assert from 'node:assert/strict';
import {populate,tickHouse,houseActions,interact} from '../js/eclipse/household.js';
import {chapterLayout} from '../js/eclipse/interiors.js';

const create=()=>({campaign:true,dawn:{},step:1,edition:1,seen:{measure:true}});
const study={find:'keeperHome:study'};
const choices=[['help',7.4,3.6,'Daniel'],['warn',2.42,6.7,'Elena'],['search',10,7,'Amelia'],['freeze',7,8.6,'Lily']];
const dt=1/30;
function start(choice,x,z,delay=0){
  const f=create(),L=chapterLayout('keeperHome',f);
  populate(L,f);
  for(let i=0;i<delay/dt;i++)tickHouse(L,dt,7,9.2);
  const label=choice[0].toUpperCase()+choice.slice(1);
  // A routine can carry someone out of reach; stand beside them instead.
  if(choice==='warn'){const a=L.house.people.find(p=>p.name==='Elena');x=a.x;z=a.z}
  const action=houseActions(L,x,z,choice==='search'?study:null).find(a=>a.k===label);
  assert.ok(action,choice+' unavailable');
  interact(L,f,action);
  return {f,L,h:L.house,x,z};
}
function inFurniture(L,a){
  return L.pieces.find(([,u,v,w,d,o])=>!o.walk&&!o.wall&&
    Math.hypot(Math.max(0,Math.abs(u-a.x)-w/2),Math.max(0,Math.abs(v-a.z)-d/2))<.28);
}
// Run the room, checking every step for jumps, furniture and the player.
function run(s,seconds,player=()=>[s.x,s.z],seen={}){
  for(let i=0;i<seconds/dt;i++){
    const [x,z]=player(i*dt);
    const before=s.h.people.map(a=>({a,x:a.x,z:a.z,gap:Math.hypot(a.x-x,a.z-z)}));
    tickHouse(s.L,dt,x,z);
    for(const p of before){
      const a=p.a;
      if(!s.h.people.includes(a))continue;
      assert.ok(Math.hypot(a.x-p.x,a.z-p.z)<=2.5*dt+1e-6,a.name+' teleported');
      const hit=inFurniture(s.L,a);
      assert.ok(!hit,s.choice+' '+a.name+' clips '+hit?.[0]+' at '+a.x+','+a.z);
      const gap=Math.hypot(a.x-x,a.z-z);
      if(seen.still&&gap<.5&&gap<p.gap-1e-6)seen.through=a.name+' at '+a.x.toFixed(2)+','+a.z.toFixed(2);
      for(const b of s.h.people){
        const q=before.find(n=>n.a===b),now=Math.hypot(a.x-b.x,a.z-b.z);
        if(b!==a&&now<.5&&now<Math.hypot(p.x-q.x,p.z-q.z)-1e-6)seen.overlap=a.name+' into '+b.name;
      }
      if(a.work==='handOver')(seen.gesture??=new Set()).add(a.name);
    }
  }
  return seen;
}

for(const delay of [0,3,6,9,14,21])for(const [choice,x,z,name] of choices){
  const s=start(choice,x,z,delay);s.choice=choice;
  const helper=s.h.people.find(a=>a.name===name);
  const trust={...s.f.dawn.trust},memory=JSON.stringify(s.f.household);
  run(s,.5);
  assert.ok(helper.talking&&helper.facing,name+' acknowledges');
  assert.ok(!houseActions(s.L,helper.x,helper.z).some(a=>a.sub===name&&a.k==='Talk'));
  const seen=run(s,3,undefined,{still:true});
  assert.ok(s.h.people.includes(helper),name+' left too early');
  run(s,14,undefined,seen);
  assert.deepEqual([...seen.gesture??[]],[name],choice+' gesture at '+delay);
  assert.equal(seen.overlap,undefined,choice+' '+delay+' '+seen.overlap);
  assert.equal(seen.through,undefined,choice+' '+delay+' walks through the child: '+seen.through);
  assert.deepEqual(s.h.people.map(a=>a.name),['Elias'],choice+' departure at '+delay);
  assert.equal(s.h.departure,false);
  assert.deepEqual(s.f.dawn.trust,trust);
  assert.equal(JSON.stringify(s.f.household),memory);
}
// A newer line or a child who runs off releases the helper at once.
for(const [choice,x,z,name] of choices){
  let s=start(choice,x,z);s.choice=choice;
  run(s,.3);
  if(choice==='help')interact(s.L,s.f,houseActions(s.L,s.x,s.z,study).find(a=>a.k==='Talk'&&a.sub==='Elias')??{resident:'Elias'});
  else interact(s.L,s.f,{resident:'Elias'});
  run(s,.05);
  assert.equal(s.h.ack,null,choice+' superseded');
  assert.equal(s.h.speaker,'Elias');
  run(s,14);
  assert.deepEqual(s.h.people.map(a=>a.name),['Elias']);

  s=start(choice,x,z);s.choice=choice;
  run(s,.1);
  const helper=s.h.people.find(a=>a.name===name);
  const far=[[.6,.6],[13.4,.6],[.6,9.4],[13.4,9.4]].sort((a,b)=>
    Math.hypot(b[0]-helper.x,b[1]-helper.z)-Math.hypot(a[0]-helper.x,a[1]-helper.z))[0];
  assert.ok(Math.hypot(far[0]-helper.x,far[1]-helper.z)>s.h.ack.range);
  run(s,dt,()=>far);
  assert.equal(s.h.ack,null,choice+' held after the child ran off');
  assert.ok(helper.goAt<=s.h.time&&!helper.work&&!helper.facing&&!helper.talking,choice+' kept the gesture');
  run(s,14,t=>[Math.max(1.9,x-t*5),Math.min(8.9,z+t*5)]);
  assert.deepEqual(s.h.people.map(a=>a.name),['Elias'],choice+' after running off');
}
// Standing in the doorway never strands anyone.
{
  const s=start('freeze',7,8.6);s.choice='door';
  run(s,18,()=>[7,9.4]);
  assert.deepEqual(s.h.people.map(a=>a.name),['Elias']);
}
// A child pacing the room never pushes anyone into the furniture.
let stranded=[];
for(const delay of [0,6,14])for(const [choice,x,z] of choices)
for(const [cx,cz,rx,rz] of [[7,8,1.2,.8],[6.4,6.6,.6,1.8],[7.4,6.6,.6,1.8],[7,3.6,1.5,.3],[8.3,6.4,.4,1.5]]){
  const s=start(choice,x,z,delay);s.choice=choice+' pacing '+[delay,cx,cz];
  run(s,25,t=>[cx+rx*Math.sin(t*1.7),cz+rz*Math.cos(t*1.3)]);
  if(s.h.people.length>1)stranded.push(s.choice);
}
assert.deepEqual(stranded,[]);

// The natural Help position is already within reach before the table
// corner. Do not march back and forth trying to get past the child.
{
  const s=start('help',7,4);
  run(s,1.25);
  assert.equal(s.h.ack.person.work,'handOver');
  assert.equal(s.h.ack.person.gift,'wedge');
}

// Narrow gaps between the child, the table and the desk used to make
// someone turn back on alternate frames instead of reaching the door.
for(const [choice,x,z] of choices){
  for(const [px,pz] of [[6.52,3.95],[6.52,5.3],[8.22,7.55],[6.52,9.35]]){
    const s=start(choice,x,z,9);
    const roster=s.h.people.slice(1),reversals=new Map();
    for(let i=0;s.h.departure&&i<17/dt;i++){
      const before=roster.map(a=>a.yaw);
      tickHouse(s.L,dt,i<50?s.x:px,i<50?s.z:pz);
      roster.forEach((a,k)=>{
        if(Math.cos(a.yaw-before[k])<-.3)reversals.set(a,(reversals.get(a)||0)+1);
      });
    }
    assert.equal(s.h.departure,false,choice+' blocked at '+[px,pz]);
    for(const [a,times] of reversals)assert.ok(times<8,a.name+' keeps turning around');
  }
  // A partial save records the answer immediately but never the prop or
  // the transient actor. A restored visit must not replay the exchange.
  const s=start(choice,x,z);
  run(s,.65);
  const f=JSON.parse(JSON.stringify(s.f));
  assert.equal(f.household.response,choice);
  const room=chapterLayout('keeperHome',f);
  populate(room,f);
  assert.equal(room.house.ack,undefined);
  assert.deepEqual(room.house.people.map(a=>a.name),['Elias']);
  assert.deepEqual(f.dawn.trust,s.f.dawn.trust);
}
{
  const f={...create(),mode:'hardcore'},L=chapterLayout('keeperHome',f);
  populate(L,f);
  interact(L,f,houseActions(L,7,8.6)[0]);
  assert.equal(L.house.ack,undefined);
  assert.ok(L.house.people.slice(1).every(a=>Number.isFinite(a.goAt)));
}
console.log('Storm helpers, departures, interruptions and saved responses passed');
